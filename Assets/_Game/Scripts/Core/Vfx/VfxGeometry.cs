using System;
using System.Collections.Generic;
using Unity.Mathematics;

namespace TuTien.Vfx
{
    /// Dữ liệu lưới thuần, không phụ thuộc Unity, để công cụ xem trước dùng chung.
    public sealed class MeshData
    {
        public readonly List<float3> Pos = new List<float3>();
        public readonly List<float3> Nrm = new List<float3>();
        public readonly List<float4> Uv = new List<float4>();
        public readonly List<int> Idx = new List<int>();

        public int V(float3 p, float3 n, float4 uv) { Pos.Add(p); Nrm.Add(n); Uv.Add(uv); return Pos.Count - 1; }
        public void Tri(int a, int b, int c) { Idx.Add(a); Idx.Add(b); Idx.Add(c); }

        /// Tam giác phẳng, tự quay mặt ra xa gốc.
        public void Facet(float3 a, float3 b, float3 c, float3 center)
        {
            float3 n = math.normalizesafe(math.cross(b - a, c - a), new float3(0, 1, 0));
            if (math.dot(n, (a + b + c) / 3f - center) < 0f) { n = -n; var t = b; b = c; c = t; }
            Tri(V(a, n, default), V(b, n, default), V(c, n, default));
        }
    }

    public static class VfxGeometry
    {
        public const int BoltSegments = 40;
        static readonly int[] Buckets = { 1, 8, 32, 96, 256, 640, 1400 };

        /// Làm tròn số bản sao lên cỡ lưới có sẵn, để số lưới luôn nhỏ và cố định.
        public static int Bucket(int count)
        {
            foreach (int b in Buckets) if (count <= b) return b;
            return Buckets[Buckets.Length - 1];
        }

        public static VfxMesh Resolve(VfxShader s, VfxMesh m)
        {
            if (m != VfxMesh.Auto) return m;
            return s == VfxShader.Decal || s == VfxShader.Distort ? VfxMesh.Quad : VfxMesh.Auto;
        }

        public static MeshData Build(VfxShader shader, VfxMesh mesh, int bucket)
        {
            switch (shader)
            {
                case VfxShader.Slash: return Strip(72, 6);
                case VfxShader.Particle: return Quads(bucket);
                case VfxShader.Bolt: return Ribbons(bucket);
                case VfxShader.Decal:
                case VfxShader.Distort: return GroundQuad();
                case VfxShader.Surface: return mesh == VfxMesh.Cylinder ? Cylinder(48, 24) : Sphere(48, 32);
                default: return Swarm(mesh, bucket);
            }
        }

        public static MeshData Strip(int nu, int nv)
        {
            var m = new MeshData();
            for (int i = 0; i <= nu; i++)
                for (int j = 0; j <= nv; j++)
                    m.V(new float3((float)i / nu, 0, (float)j / nv), new float3(0, 1, 0), new float4((float)i / nu, (float)j / nv, 0, 0));
            Grid(m, nu, nv, 0);
            return m;
        }

        static void Grid(MeshData m, int nu, int nv, int start)
        {
            int w = nv + 1;
            for (int i = 0; i < nu; i++)
                for (int j = 0; j < nv; j++)
                {
                    int a = start + i * w + j;
                    m.Tri(a, a + 1, a + w + 1); m.Tri(a, a + w + 1, a + w);
                }
        }

        static MeshData Quads(int n)
        {
            var m = new MeshData();
            for (int k = 0; k < n; k++)
            {
                int a = m.V(0, new float3(0, 1, 0), new float4(0, 0, k, 0));
                m.V(0, new float3(0, 1, 0), new float4(1, 0, k, 0));
                m.V(0, new float3(0, 1, 0), new float4(1, 1, k, 0));
                m.V(0, new float3(0, 1, 0), new float4(0, 1, k, 0));
                m.Tri(a, a + 1, a + 2); m.Tri(a, a + 2, a + 3);
            }
            return m;
        }

        static MeshData Ribbons(int n)
        {
            var m = new MeshData();
            for (int k = 0; k < n; k++)
            {
                int start = m.Pos.Count;
                for (int i = 0; i <= BoltSegments; i++)
                    for (int j = 0; j < 2; j++)
                        m.V(0, new float3(0, 1, 0), new float4((float)i / BoltSegments, j, k, 0));
                Grid(m, BoltSegments, 1, start);
            }
            return m;
        }

        static MeshData GroundQuad()
        {
            var m = new MeshData(); var up = new float3(0, 1, 0);
            m.V(new float3(-1, 0, -1), up, new float4(0, 0, 0, 0)); m.V(new float3(1, 0, -1), up, new float4(1, 0, 0, 0));
            m.V(new float3(1, 0, 1), up, new float4(1, 1, 0, 0)); m.V(new float3(-1, 0, 1), up, new float4(0, 1, 0, 0));
            m.Tri(0, 2, 1); m.Tri(0, 3, 2);
            return m;
        }

        public static MeshData Sphere(int nu, int nv)
        {
            var m = new MeshData();
            for (int i = 0; i <= nu; i++)
                for (int j = 0; j <= nv; j++)
                {
                    float a = (float)i / nu * math.PI * 2f, b = (float)j / nv * math.PI;
                    var p = new float3(math.sin(b) * math.cos(a), -math.cos(b), math.sin(b) * math.sin(a));
                    m.V(p, p, new float4((float)i / nu, (float)j / nv, 0, 0));
                }
            Grid(m, nu, nv, 0);
            return m;
        }

        /// Trụ hở bán kính 1, cao 1. uv.w = 1 báo shader dùng bán kính đáy và đỉnh.
        public static MeshData Cylinder(int nu, int nv)
        {
            var m = new MeshData();
            for (int i = 0; i <= nu; i++)
                for (int j = 0; j <= nv; j++)
                {
                    float a = (float)i / nu * math.PI * 2f; var n = new float3(math.cos(a), 0, math.sin(a));
                    m.V(new float3(n.x, (float)j / nv, n.z), n, new float4((float)i / nu, (float)j / nv, 0, 1));
                }
            Grid(m, nu, nv, 0);
            return m;
        }

        public static MeshData Solid(VfxMesh kind)
        {
            var m = new MeshData();
            if (kind == VfxMesh.Sword)
            {
                // Lưỡi kiếm thoi dọc +Z, dài 1, kèm chắn tay và chuôi
                float w = 0.045f, h = 0.012f;
                var tip = new float3(0, 0, 0.78f);
                float3[] b = { new float3(-w, 0, 0), new float3(0, h, 0), new float3(w, 0, 0), new float3(0, -h, 0) };
                float3[] c = { new float3(-w * .8f, 0, .66f), new float3(0, h, .66f), new float3(w * .8f, 0, .66f), new float3(0, -h, .66f) };
                for (int i = 0; i < 4; i++)
                {
                    int j = (i + 1) & 3; var o = new float3(0, 0, .35f);
                    m.Facet(b[i], b[j], c[j], (b[i] + c[j]) * .5f * new float3(0, 0, 1)); m.Facet(b[i], c[j], c[i], (b[i] + c[j]) * .5f * new float3(0, 0, 1));
                    m.Facet(c[i], c[j], tip, o);
                }
                Box(m, new float3(0, 0, -0.01f), new float3(0.09f, 0.022f, 0.018f));
                Box(m, new float3(0, 0, -0.12f), new float3(0.016f, 0.016f, 0.10f));
            }
            else if (kind == VfxMesh.Rock || kind == VfxMesh.Auto) Rock(m);
            else
            {
                // Gai năm cạnh gãy, mọc theo +Y
                const int n = 5;
                for (int i = 0; i < n; i++)
                {
                    float3 P(int k, float y, float r) { float a = (k % n) / (float)n * math.PI * 2f; return new float3(math.cos(a) * r * (0.8f + 0.4f * ((k % n) & 1)), y, math.sin(a) * r); }
                    var lean = new float3(0.05f, 0, 0.02f); var tip = new float3(0.10f, 1f, 0.04f);
                    float3 a0 = P(i, -0.1f, .20f), a1 = P(i + 1, -0.1f, .20f), b0 = P(i, .55f, .13f) + lean, b1 = P(i + 1, .55f, .13f) + lean;
                    var o = new float3(0.02f, .3f, 0);
                    m.Facet(a0, a1, b1, o); m.Facet(a0, b1, b0, o); m.Facet(b0, b1, tip, o);
                }
            }
            return m;
        }

        public static void Box(MeshData m, float3 c, float3 h)
        {
            float3 P(int i) => c + h * new float3((i & 1) * 2 - 1, (i & 2) - 1, ((i >> 2) & 1) * 2 - 1);
            int[] f = { 0, 1, 3, 2, 4, 5, 7, 6, 0, 1, 5, 4, 2, 3, 7, 6, 0, 2, 6, 4, 1, 3, 7, 5 };
            for (int i = 0; i < 24; i += 4)
            {
                m.Facet(P(f[i]), P(f[i + 1]), P(f[i + 2]), c);
                m.Facet(P(f[i]), P(f[i + 2]), P(f[i + 3]), c);
            }
        }

        static void Rock(MeshData m)
        {
            // Khối hai mươi mặt bị bóp méo, giữ mặt phẳng để bắt sáng như đá vỡ
            float t = (1f + math.sqrt(5f)) * 0.5f;
            float3[] v = { new float3(-1,t,0), new float3(1,t,0), new float3(-1,-t,0), new float3(1,-t,0), new float3(0,-1,t), new float3(0,1,t),
                           new float3(0,-1,-t), new float3(0,1,-t), new float3(t,0,-1), new float3(t,0,1), new float3(-t,0,-1), new float3(-t,0,1) };
            int[] f = { 0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1 };
            var rng = new Unity.Mathematics.Random(77);
            for (int i = 0; i < v.Length; i++) v[i] = math.normalize(v[i]) * rng.NextFloat(0.34f, 0.60f) * new float3(1f, 0.8f, 0.9f);
            for (int i = 0; i < f.Length; i += 3) m.Facet(v[f[i]], v[f[i + 1]], v[f[i + 2]], 0);
        }

        static MeshData Swarm(VfxMesh kind, int copies)
        {
            var one = Solid(kind);
            if (copies <= 1) return one;
            var m = new MeshData();
            for (int k = 0; k < copies; k++)
            {
                int s = m.Pos.Count;
                for (int i = 0; i < one.Pos.Count; i++) m.V(one.Pos[i], one.Nrm[i], new float4(one.Uv[i].xy, k, 0));
                foreach (int i in one.Idx) m.Idx.Add(s + i);
            }
            return m;
        }
    }

    /// Ảnh nhiễu lặp được, sinh lúc khởi động. R: mây, G: ô tế bào, B: sống nhọn, A: vân mịn.
    public static class VfxNoise
    {
        public const int Size = 256;

        public static byte[] Build()
        {
            const int n = Size;
            var ch = new float[4][];
            for (int c = 0; c < 4; c++) ch[c] = new float[n * n];
            var pts = new float2[64];
            var rng = new Unity.Mathematics.Random(20261230);
            for (int i = 0; i < 64; i++) pts[i] = new float2(i % 8, i / 8) + rng.NextFloat2(0.1f, 0.9f);

            for (int y = 0; y < n; y++)
                for (int x = 0; x < n; x++)
                {
                    var p = new float2(x, y) / n; int k = y * n + x;
                    float f = 0, r = 0, h = 0, amp = 0.5f; int fr = 4;
                    for (int o = 0; o < 5; o++)
                    {
                        float s = noise.pnoise(p * fr + o * 17.3f, new float2(fr, fr));
                        f += s * amp; r += (1f - math.abs(s) * 1.6f) * amp;
                        if (o >= 2) h += s * amp * 3f;
                        amp *= 0.5f; fr *= 2;
                    }
                    ch[0][k] = f; ch[2][k] = r; ch[3][k] = h;
                    var q = p * 8f; var c = (int2)math.floor(q); float d1 = 9f;
                    for (int j = -1; j <= 1; j++)
                        for (int i = -1; i <= 1; i++)
                        {
                            var g = c + new int2(i, j); var w = new int2((g.x + 8) & 7, (g.y + 8) & 7);
                            var pt = pts[w.y * 8 + w.x] - w + g;
                            d1 = math.min(d1, math.distance(q, pt));
                        }
                    ch[1][k] = d1;
                }

            // Trải đều từng kênh về 0..1 để ngưỡng trong shader có nghĩa như nhau
            var data = new byte[n * n * 4];
            for (int c = 0; c < 4; c++)
            {
                float lo = float.MaxValue, hi = float.MinValue;
                foreach (float v in ch[c]) { lo = math.min(lo, v); hi = math.max(hi, v); }
                for (int i = 0; i < n * n; i++)
                {
                    float v = (ch[c][i] - lo) / (hi - lo);
                    data[i * 4 + c] = (byte)math.round(255f * math.saturate(v));
                }
            }
            return data;
        }
    }
}
