using System.Collections.Generic;
using TuTien.Vfx;
using Unity.Mathematics;
using UnityEngine;

namespace TuTien.Puppet
{
    /// Hiển thị con rối: mỗi bộ phận một MeshRenderer, vị trí lấy từ PuppetRig.
    public sealed class PuppetView
    {
        static readonly Dictionary<PartMesh, Mesh> Meshes = new Dictionary<PartMesh, Mesh>();
        static readonly int ColA = Shader.PropertyToID("_ColA"), ColB = Shader.PropertyToID("_ColB"), ColC = Shader.PropertyToID("_ColC"), P2 = Shader.PropertyToID("_P2");

        public readonly Transform Root;
        public readonly Pose Pose = new Pose();
        readonly float4x4[] joints = new float4x4[(int)Joint.Count];
        readonly Material material;
        List<Part> parts; readonly List<MeshRenderer> renderers = new List<MeshRenderer>();
        readonly MaterialPropertyBlock block = new MaterialPropertyBlock();
        Color wood, accent; float lastFlash = -1f;

        public PuppetView(string name, Material material) { Root = new GameObject(name).transform; this.material = material; }

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.SubsystemRegistration)]
        static void ResetStatics() => Meshes.Clear();

        public void Dress(string weapon, float3 woodColor, float3 accentColor)
        {
            for (int i = Root.childCount - 1; i >= 0; i--) Object.Destroy(Root.GetChild(i).gameObject);
            gestureFingers=null; renderers.Clear(); parts = PuppetRig.Body(weapon);
            wood = new Color(woodColor.x, woodColor.y, woodColor.z); accent = new Color(accentColor.x, accentColor.y, accentColor.z);
            foreach (var p in parts)
            {
                if (!Meshes.TryGetValue(p.Mesh, out var mesh) || mesh == null) Meshes[p.Mesh] = mesh = VfxSystem.ToMesh(PuppetRig.Mesh(p.Mesh), "Puppet " + p.Mesh);
                var go = new GameObject(p.Joint + " " + p.Mesh); go.transform.SetParent(Root, false);
                go.AddComponent<MeshFilter>().sharedMesh = mesh;
                var r = go.AddComponent<MeshRenderer>(); r.sharedMaterial = material; renderers.Add(r);
            }
            lastFlash = -1f; SetFlash(0f);
        }

        public void SetFlash(float flash)
        {
            if (Mathf.Abs(flash - lastFlash) < 0.01f) return;
            lastFlash = flash;
            for (int i = 0; i < parts.Count; i++)
            {
                int paint = parts[i].Paint;
                Color c = paint == 0 ? wood : paint == 1 ? accent * 0.35f + new Color(0.05f, 0.05f, 0.05f) : new Color(0.55f, 0.57f, 0.62f);
                block.SetVector(ColA, new Vector4(accent.r, accent.g, accent.b, paint == 1 ? 0.8f : 0.15f));
                block.SetVector(ColB, new Vector4(c.r, c.g, c.b, paint == 2 ? 0.9f : 0.3f));
                block.SetVector(ColC, new Vector4(c.r * 0.45f, c.g * 0.45f, c.b * 0.45f, 0));
                block.SetVector(P2, new Vector4(0, 0, flash, 0));
                renderers[i].SetPropertyBlock(block);
            }
        }

        Transform[] gestureFingers;
        // Existing chest mesh is an animated spatial anchor; no new object allocated per cast.
        public Transform BodyAnchor()
        {
            for(int i=0;parts!=null&&i<parts.Count;i++)if(parts[i].Joint==Joint.Spine&&parts[i].Mesh==PartMesh.Chest)return renderers[i].transform;
            return Root;
        }

        public void PrepareHandGesture()
        {
            if(gestureFingers!=null)return;
            gestureFingers=new Transform[2];
            for(int k=0;k<2;k++){
                var go=new GameObject("Hand gesture digit "+k);
                gestureFingers[k]=go.transform;gestureFingers[k].SetParent(Root,false);
                go.AddComponent<MeshFilter>().sharedMesh=Meshes[PartMesh.Limb];
                var mr=go.AddComponent<MeshRenderer>();mr.sharedMaterial=material;
                var b=new MaterialPropertyBlock();b.SetVector(ColA,new Vector4(accent.r,accent.g,accent.b,.12f));
                b.SetVector(ColB,new Vector4(wood.r,wood.g,wood.b,.3f));
                b.SetVector(ColC,new Vector4(wood.r*.4f,wood.g*.4f,wood.b*.4f,0));mr.SetPropertyBlock(b);go.SetActive(false);
            }
        }
        public void ApplyGesturePose(HandGestureSpec g,float time)
        {
            if(g==null)return;
            float blend=math.smoothstep(0,g.BlendIn,time)*(1-math.smoothstep(g.ReleaseStart,g.ReleaseEnd,time));
            int arm=(int)(g.Left?Joint.ArmL:Joint.ArmR),fore=(int)(g.Left?Joint.ForeL:Joint.ForeR);
            Pose.E[arm]=math.lerp(Pose.E[arm],g.ArmEuler,blend);
            Pose.E[fore]=math.lerp(Pose.E[fore],g.ForeEuler,blend);
            if(g.PoseOtherArm){
                int a=(int)(g.Left?Joint.ArmR:Joint.ArmL),f=(int)(g.Left?Joint.ForeR:Joint.ForeL),h=(int)(g.Left?Joint.HandR:Joint.HandL);
                Pose.E[a]=math.lerp(Pose.E[a],g.OtherArmEuler,blend);
                Pose.E[f]=math.lerp(Pose.E[f],g.OtherForeEuler,blend);
                Pose.E[h]=math.lerp(Pose.E[h],g.OtherHandEuler,blend);
            }
        }
        public void RenderHandGesture(HandGestureSpec g,float time)
        {
            if(gestureFingers==null)return;
            bool show=g!=null&&time<g.ReleaseEnd;
            for(int k=0;k<2;k++){
                var tr=gestureFingers[k];if(tr.gameObject.activeSelf!=show)tr.gameObject.SetActive(show);
                if(!show)continue;
                var j=joints[(int)(g.Left?Joint.HandL:Joint.HandR)];var qr=new quaternion(j);
                float spread=math.lerp(g.OpenAngle,g.ClosedAngle,math.smoothstep(g.CloseStart,g.CloseEnd,time));
                float sign=k==0?-1f:1f;
                tr.localPosition=math.transform(j,g.FingerAnchor+new float3(sign*g.FingerSpacing,0,0));
                tr.localRotation=math.mul(qr,quaternion.EulerZXY(math.radians(new float3(g.BendAngle,0,sign*spread))));
                tr.localScale=new Vector3(g.FingerWidth,g.FingerLength*(k==0?.94f:1.06f),g.FingerWidth);
            }
        }

        public void Show(bool on) { if (Root.gameObject.activeSelf != on) Root.gameObject.SetActive(on); }

        /// yaw, lift: phần xoay và nhấc thêm do động tác, không đổi vị trí logic.
        public void Apply(Vector3 pos, float facing, float yaw = 0, float lift = 0)
        {
            Root.SetPositionAndRotation(pos + Vector3.up * lift, Quaternion.Euler(0, facing + yaw, 0));
            PuppetRig.Solve(Pose, joints);
            for (int i = 0; i < parts.Count; i++)
            {
                var p = parts[i]; var j = joints[(int)p.Joint]; var t = renderers[i].transform;
                t.localPosition = math.transform(j, p.Pos);
                t.localRotation = math.mul(new quaternion(j), quaternion.EulerZXY(math.radians(p.Euler)));
                t.localScale = p.Scale;
            }
        }
    }
}
