using System.Collections.Generic;
using Unity.Mathematics;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;

namespace TuTien.Vfx
{
    /// Phát các công thức VFX. Mỗi lớp là một lệnh vẽ, mọi chuyển động nằm trong shader.
    /// Không tạo GameObject và không cấp phát bộ nhớ trong lúc đánh.
    public sealed class VfxSystem
    {
        struct Instance { public VfxRecipe Recipe; public float Time; public float4x4 Root; public float Seed; public int Mastery, Id; public Vector4[] EndpointPairs; public int EndpointCount; public float Reach;
            public Transform TargetRoot, TargetAnchor; public float4x4 BoundRoot; public float3 BoundPoint, EndpointTargetDelta;
            public bool HasTarget, TargetLocked;
        }

        static readonly int ColA = Shader.PropertyToID("_ColA"), ColB = Shader.PropertyToID("_ColB"), ColC = Shader.PropertyToID("_ColC"), T = Shader.PropertyToID("_T"), Fade = Shader.PropertyToID("_Fade");
        static readonly int P0 = Shader.PropertyToID("_P0"), P1 = Shader.PropertyToID("_P1"), P2 = Shader.PropertyToID("_P2"), P3 = Shader.PropertyToID("_P3");
        static readonly int NoiseId = Shader.PropertyToID("_VfxNoise"), LightPos = Shader.PropertyToID("_VfxLightPos"), LightCol = Shader.PropertyToID("_VfxLightCol"), WorldDim = Shader.PropertyToID("_VfxWorldDim");
        const int MaxLights = 8;

        readonly Shader[] shaders;                      // xếp theo thứ tự VfxShader
        readonly Dictionary<int, Mesh> meshes = new Dictionary<int, Mesh>();
        readonly Dictionary<int, Material> materials = new Dictionary<int, Material>();
        readonly List<Instance> playing = new List<Instance>(128);
        readonly Stack<Vector4[]> endpointPool=new Stack<Vector4[]>(8);
        readonly MaterialPropertyBlock block = new MaterialPropertyBlock();
        readonly Vector4[] lightPos = new Vector4[MaxLights], lightCol = new Vector4[MaxLights];
        readonly Texture2D noise;
        readonly ColorAdjustments grade;
        int nextId = 1; float seed = 0.11f;

        /// Nhân số hạt. 1 là mức cao nhất, dưới 0,5 thì bỏ luôn các lớp chi tiết.
        public float Density = 1f;
        public int DrawCalls { get; private set; }
        public int Particles { get; private set; }
        public int Playing => playing.Count;
        public float Shake { get; private set; }
        public float Dim { get; private set; }

        public VfxSystem(Shader[] shaders, Volume volume)
        {
            this.shaders = shaders;
            for(int i=0;i<8;i++)endpointPool.Push(new Vector4[EndpointSpec.Capacity*2]);
            noise = new Texture2D(VfxNoise.Size, VfxNoise.Size, TextureFormat.RGBA32, true, true) { name = "VfxNoise", wrapMode = TextureWrapMode.Repeat, filterMode = FilterMode.Trilinear, hideFlags = HideFlags.DontSave };
            noise.SetPixelData(VfxNoise.Build(), 0);
            noise.Apply(true, true);
            Shader.SetGlobalTexture(NoiseId, noise);
            if (volume != null)
            {
                var profile = volume.profile;           // bản sao riêng, không đụng tới file cấu hình
                if (!profile.TryGet(out grade)) grade = profile.Add<ColorAdjustments>();
                grade.active = true;
                grade.postExposure.overrideState = grade.saturation.overrideState = grade.contrast.overrideState = true;
            }
        }

        public void Dispose()
        {
            foreach (var m in meshes.Values) Object.Destroy(m);
            foreach (var m in materials.Values) Object.Destroy(m);
            Object.Destroy(noise);
            Clear(); endpointPool.Clear(); meshes.Clear(); materials.Clear();
            Shader.SetGlobalFloat(WorldDim, 0f);
        }

        public int Play(VfxRecipe recipe, float4x4 root, int mastery)
        {
            if (recipe == null) return 0;
            seed = math.frac(seed + 0.618034f);
            playing.Add(new Instance { Recipe = recipe, Root = root, BoundRoot=root, Seed = seed, Mastery = mastery, Id = nextId });
            return nextId++;
        }

        // Snapshot the live marker endpoints once, in target-local space. Each cast owns its binding.
        // Only the silk draw reads this array: no particle GameObjects or per-frame uploads per strand.
        public void BindEndpoints(int id, Vector4[] pins, int count, float reach)
        {
            for (int i=playing.Count-1;i>=0;i--) if (playing[i].Id==id)
            {
                var p=playing[i];
                if(p.EndpointPairs!=null)endpointPool.Push(p.EndpointPairs);
                p.EndpointPairs=null;p.EndpointCount=math.clamp(count,0,EndpointSpec.Capacity);p.Reach=reach;
                if(p.EndpointCount>0&&pins!=null){
                    p.EndpointPairs=endpointPool.Count>0?endpointPool.Pop():new Vector4[EndpointSpec.Capacity*2];
                    System.Array.Copy(pins,p.EndpointPairs,p.EndpointCount*2);
                }else p.EndpointCount=0;
                playing[i]=p; break;
            }
        }

        public void Stop(int id) { for (int i = playing.Count - 1; i >= 0; i--) if (playing[i].Id == id) { RemoveAt(i); return; } }

        // Follow a live object, but retain its original anchor-space endpoints. Latch once
        // at the recipe's configured impact time so decals never slide after contact.
        public void BindTarget(int id,Transform targetRoot,Transform targetAnchor)
        {
            for(int i=0;i<playing.Count;i++)if(playing[i].Id==id){
                var q=playing[i];q.TargetRoot=targetRoot;q.TargetAnchor=targetAnchor;q.HasTarget=targetRoot!=null;playing[i]=q;break;
            }
        }

        public void Move(int id, float4x4 root) { for (int i = 0; i < playing.Count; i++) if (playing[i].Id == id) { var p = playing[i]; p.Root = root; if(!p.HasTarget)p.BoundRoot=root; playing[i] = p; return; } }

        public void Clear()
        {
            foreach(var a in playing)if(a.EndpointPairs!=null)endpointPool.Push(a.EndpointPairs);
            playing.Clear();
        }
        void RemoveAt(int i) {
            if(playing[i].EndpointPairs!=null)endpointPool.Push(playing[i].EndpointPairs);
            playing[i]=playing[playing.Count-1];playing.RemoveAt(playing.Count-1);
        }

        /// Dựng sẵn lưới và vật liệu để lần tung chiêu đầu tiên không khựng.
        public void Prewarm(VfxRecipe r) {
            foreach (var l in r.Layers) { GetMesh(l.Shader,l.Mesh,l.Count);GetMaterial(l.Shader,l.Order); }
            var hit=r.Cast?.SecondaryHit;
            if(hit!=null&&hit!=r)Prewarm(hit);
        }

        public void Tick(float dt)
        {
            for (int i = playing.Count - 1; i >= 0; i--)
            {
                var p = playing[i]; p.Time += dt; playing[i] = p;
                if (p.Time >= p.Recipe.Duration) RemoveAt(i);
            }
        }

        public void Render(Camera cam)
        {
            DrawCalls = Particles = 0;
            float dim = 0, flash = 0, desat = 0, contrast = 0, shake = 0; int lights = 0;
            for (int i = 0; i < playing.Count; i++)
            {
                var p=playing[i];
                if(p.HasTarget&&!p.TargetLocked&&p.TargetRoot!=null){
                    p.BoundRoot=p.Root; p.BoundRoot.c3.xyz=p.TargetRoot.position;
                    var offset=p.Recipe.Cast.TargetPointOffset;
                    float3 expected=math.transform(p.BoundRoot,offset);
                    float3 anchor=p.TargetAnchor!=null&&p.TargetAnchor!=p.TargetRoot?(float3)p.TargetAnchor.position:expected;
                    p.BoundPoint=anchor-expected;
                    p.EndpointTargetDelta=math.transform(math.inverse(p.Root),anchor)-offset;
                    if(p.Time+.000001f>=p.Recipe.Cast.TargetLockTime)p.TargetLocked=true;
                    playing[i]=p;
                }
                var layers=p.Recipe.Layers;
                for(int k=0;k<layers.Count;k++){
                    var layer=layers[k];var root=p.HasTarget?p.BoundRoot:p.Root;
                    if(layer.EndpointCopies>0)root=p.Root;
                    else if(layer.UseTargetPoint&&p.HasTarget)root.c3.xyz+=p.BoundPoint;
                    if(!VfxEvaluator.Evaluate(layer,p.Time,root,p.Seed,p.Mastery,Density,out var d))continue;
                    if(layer.EndpointCopies>0){
                        d.P3.y=p.Reach>0?p.Reach:d.P3.y;d.P3.z=p.EndpointCount;
                        d.P3.w=(float)layer.EndpointBaseCount/layer.EndpointCopies;
                        d.Fade.y=math.min(layer.Count,layer.EndpointBaseCount+p.EndpointCount*layer.EndpointCopies);
                        if(p.EndpointCount>0)block.SetVectorArray("_VfxEndpointPairs",p.EndpointPairs);
                        block.SetVector("_VfxTargetDelta",(Vector4)new float4(p.EndpointTargetDelta,0));
                    }
                    // Count of bound endpoints is a cast snapshot even after the gameplay markers disappear.
                    if(layer.ResponseCountPerEndpoint>0){
                        int count=math.min(layer.Count,layer.ResponseBaseCount+p.EndpointCount*layer.ResponseCountPerEndpoint);
                        if(layer.Shader==VfxShader.Particle)count=math.max(1,(int)(count*Density));
                        d.Fade.y=count; d.Count=count;
                    }
                    if(layer.ResponseP3Z)d.P3.z=p.EndpointCount;
                    if(layer.ResponseP2WPerEndpoint!=0)d.P2.w*=1+p.EndpointCount*layer.ResponseP2WPerEndpoint;
                    Draw(d,layer.Count);
                }
                foreach(var l in p.Recipe.Lights){
                    if(p.Mastery<l.MinMastery)continue;
                    float e=VfxEvaluator.Envelope(p.Time-l.Delay,l.Life,l.Attack,l.Life*.7f);
                    if(e>0f)AddLight(math.transform(p.HasTarget?p.BoundRoot:p.Root,l.Pos),l.Color*e,l.Radius,ref lights);
                }
                foreach (var s in p.Recipe.Screens)
                {
                    float e = VfxEvaluator.Envelope(p.Time - s.Delay, s.Life, s.FadeIn, s.FadeOut);
                    dim = math.max(dim, s.Dim * e); flash = math.max(flash, s.Flash * e); desat = math.max(desat, s.Desaturate * e); contrast = math.max(contrast, s.Contrast * e);
                }
                foreach (var s in p.Recipe.Shakes) shake = math.max(shake, s.Strength * VfxEvaluator.Envelope(p.Time - s.Delay, s.Life, 0f, s.Life));
            }
            for (int i = lights; i < MaxLights; i++) { lightPos[i] = Vector4.zero; lightCol[i] = Vector4.zero; }
            Shader.SetGlobalVectorArray(LightPos, lightPos);
            Shader.SetGlobalVectorArray(LightCol, lightCol);
            Shader.SetGlobalFloat(WorldDim, dim);
            Dim = dim; Shake = shake;
            if (grade != null) { grade.postExposure.value = flash * 0.6f; grade.saturation.value = -100f * desat; grade.contrast.value = 35f * contrast; }
        }

        void AddLight(float3 pos, float3 col, float radius, ref int count)
        {
            int at = count;
            if (count < MaxLights) count++;
            else
            {
                // Đầy chỗ thì thay đèn yếu nhất
                float power = math.csum(col); at = -1;
                for (int i = 0; i < MaxLights; i++) { float w = lightCol[i].x + lightCol[i].y + lightCol[i].z; if (w < power) { power = w; at = i; } }
                if (at < 0) return;
            }
            lightPos[at] = new Vector4(pos.x, pos.y, pos.z, 1f / (radius * radius));
            lightCol[at] = new Vector4(col.x, col.y, col.z, 0);
        }

        void Draw(in VfxDraw d, int fullCount)
        {
            block.SetVector(ColA, d.ColA); block.SetVector(ColB, d.ColB); block.SetVector(ColC, d.ColC);
            block.SetVector(T, d.T); block.SetVector(Fade, d.Fade);
            block.SetVector(P0, d.P0); block.SetVector(P1, d.P1); block.SetVector(P2, d.P2); block.SetVector(P3, d.P3);
            float3 c = d.Matrix.c3.xyz;
            var rp = new RenderParams(GetMaterial(d.Shader, d.Order))
            {
                matProps = block, worldBounds = new Bounds(c, Vector3.one * (d.Bounds * 2f * math.max(1f, math.length(d.Matrix.c2.xyz)))),
                shadowCastingMode = d.Shader == VfxShader.Solid ? ShadowCastingMode.On : ShadowCastingMode.Off, receiveShadows = d.Shader == VfxShader.Solid,
            };
            Graphics.RenderMesh(rp, GetMesh(d.Shader, d.Mesh, d.Shader == VfxShader.Particle ? d.Count : fullCount), 0, (Matrix4x4)d.Matrix);
            DrawCalls++;
            if (d.Shader == VfxShader.Particle) Particles += d.Count;
        }

        Material GetMaterial(VfxShader s, int order)
        {
            int key = ((int)s << 8) | (order + 100);
            if (materials.TryGetValue(key, out var m)) return m;
            m = new Material(shaders[(int)s]) { name = "Vfx " + s + " " + order, hideFlags = HideFlags.DontSave };
            if (s != VfxShader.Solid) m.renderQueue = (int)RenderQueue.Transparent + order;
            return materials[key] = m;
        }

        Mesh GetMesh(VfxShader s, VfxMesh kind, int count)
        {
            bool swarm = s == VfxShader.Particle || s == VfxShader.Bolt || s == VfxShader.Solid;
            int bucket = swarm ? VfxGeometry.Bucket(count) : 1, key = ((int)s << 20) | ((int)kind << 12) | bucket;
            if (meshes.TryGetValue(key, out var m)) return m;
            return meshes[key] = ToMesh(VfxGeometry.Build(s, kind, bucket), "Vfx " + s + " " + kind + " " + bucket);
        }

        public static Mesh ToMesh(MeshData d, string name)
        {
            var m = new Mesh { name = name, hideFlags = HideFlags.DontSave, indexFormat = d.Pos.Count > 65000 ? IndexFormat.UInt32 : IndexFormat.UInt16 };
            var pos = new Vector3[d.Pos.Count]; var nrm = new Vector3[pos.Length]; var uv = new Vector4[pos.Length];
            for (int i = 0; i < pos.Length; i++) { pos[i] = d.Pos[i]; nrm[i] = d.Nrm[i]; uv[i] = d.Uv[i]; }
            m.SetVertices(pos); m.SetNormals(nrm); m.SetUVs(0, uv); m.SetTriangles(d.Idx, 0, true);
            m.UploadMeshData(true);
            return m;
        }
    }
}
