using System.Collections.Generic;
using TuTien.Vfx;
using Unity.Mathematics;

namespace TuTien.Puppet
{
    public enum Joint { Hips, Spine, Head, ArmR, ForeR, HandR, ArmL, ForeL, HandL, LegR, ShinR, LegL, ShinL, Count }
    public enum PartMesh { Limb, Ball, Chest, Pelvis, Head, Blade, Spear }

    public readonly struct Part
    {
        public readonly Joint Joint; public readonly PartMesh Mesh; public readonly float3 Pos, Scale; public readonly float3 Euler; public readonly int Paint;
        /// Paint: 0 gỗ sáng, 1 khớp màu linh căn, 2 vũ khí
        public Part(Joint j, PartMesh m, float3 pos, float3 scale, int paint, float3 euler = default) { Joint = j; Mesh = m; Pos = pos; Scale = scale; Paint = paint; Euler = euler; }
    }

    public sealed class Pose
    {
        public float3 Root;                                       // dời hông
        public readonly float3[] E = new float3[(int)Joint.Count]; // góc Euler từng khớp (độ)

        public Pose Set(Joint j, float x, float y = 0, float z = 0) { E[(int)j] = new float3(x, y, z); return this; }
        public Pose At(float x, float y, float z) { Root = new float3(x, y, z); return this; }
        public void Copy(Pose o) { Root = o.Root; for (int i = 0; i < E.Length; i++) E[i] = o.E[i]; }
        public void Lerp(Pose a, Pose b, float t) { Root = math.lerp(a.Root, b.Root, t); for (int i = 0; i < E.Length; i++) E[i] = math.lerp(a.E[i], b.E[i], t); }
    }

    /// Con rối khớp cầu cao khoảng 1,75 m, mặt quay về +Z.
    public static class PuppetRig
    {
        static readonly Joint[] Parent = { Joint.Count, Joint.Hips, Joint.Spine, Joint.Spine, Joint.ArmR, Joint.ForeR, Joint.Spine, Joint.ArmL, Joint.ForeL, Joint.Hips, Joint.LegR, Joint.Hips, Joint.LegL };
        static readonly float3[] Offset =
        {
            new float3(0, 0.94f, 0), new float3(0, 0.10f, 0), new float3(0, 0.46f, 0),
            new float3(0.20f, 0.37f, 0), new float3(0, -0.28f, 0), new float3(0, -0.26f, 0),
            new float3(-0.20f, 0.37f, 0), new float3(0, -0.28f, 0), new float3(0, -0.26f, 0),
            new float3(0.09f, -0.04f, 0), new float3(0, -0.43f, 0), new float3(-0.09f, -0.04f, 0), new float3(0, -0.43f, 0),
        };

        public static List<Part> Body(string weapon)
        {
            var l = new List<Part>
            {
                new Part(Joint.Hips, PartMesh.Pelvis, new float3(0, 0, 0), new float3(0.15f, 0.12f, 0.11f), 0),
                new Part(Joint.Spine, PartMesh.Ball, new float3(0, 0.05f, 0), 0.085f, 1),
                new Part(Joint.Spine, PartMesh.Chest, new float3(0, 0.24f, 0), new float3(0.185f, 0.19f, 0.12f), 0),
                new Part(Joint.Head, PartMesh.Ball, new float3(0, 0.0f, 0), 0.045f, 1),
                new Part(Joint.Head, PartMesh.Head, new float3(0, 0.15f, 0.01f), new float3(0.095f, 0.13f, 0.11f), 0),
            };
            foreach (int s in new[] { 0, 1 })
            {
                Joint a = s == 0 ? Joint.ArmR : Joint.ArmL, f = a + 1, h = a + 2, g = s == 0 ? Joint.LegR : Joint.LegL, k = g + 1;
                l.Add(new Part(a, PartMesh.Ball, 0, 0.062f, 1)); l.Add(new Part(a, PartMesh.Limb, new float3(0, -0.03f, 0), new float3(0.050f, 0.22f, 0.050f), 0));
                l.Add(new Part(f, PartMesh.Ball, 0, 0.043f, 1)); l.Add(new Part(f, PartMesh.Limb, new float3(0, -0.03f, 0), new float3(0.042f, 0.20f, 0.042f), 0));
                l.Add(new Part(h, PartMesh.Ball, new float3(0, -0.02f, 0), new float3(0.040f, 0.055f, 0.045f), 0));
                l.Add(new Part(g, PartMesh.Ball, 0, 0.070f, 1)); l.Add(new Part(g, PartMesh.Limb, new float3(0, -0.04f, 0), new float3(0.072f, 0.36f, 0.072f), 0));
                l.Add(new Part(k, PartMesh.Ball, 0, 0.053f, 1)); l.Add(new Part(k, PartMesh.Limb, new float3(0, -0.03f, 0), new float3(0.053f, 0.36f, 0.053f), 0));
                l.Add(new Part(k, PartMesh.Ball, new float3(0, -0.43f, 0.055f), new float3(0.048f, 0.036f, 0.115f), 0));
            }
            if (weapon == "Thương") l.Add(new Part(Joint.HandR, PartMesh.Spear, new float3(0, -0.03f, 0), 1f, 2));
            else if (weapon == "Kiếm" || weapon == "Đao") l.Add(new Part(Joint.HandR, PartMesh.Blade, new float3(0, -0.03f, 0.06f), weapon == "Đao" ? new float3(1.5f, 1.2f, 1.45f) : 1.35f, 2));
            return l;
        }

        /// Ma trận từng khớp trong hệ toạ độ nhân vật.
        public static void Solve(Pose p, float4x4[] joints)
        {
            for (int i = 0; i < (int)Joint.Count; i++)
            {
                float3 off = Offset[i] + (i == 0 ? p.Root : 0f);
                var m = float4x4.TRS(off, quaternion.EulerZXY(math.radians(p.E[i])), 1f);
                joints[i] = Parent[i] == Joint.Count ? m : math.mul(joints[(int)Parent[i]], m);
            }
        }

        public static float4x4 PartMatrix(in Part part, float4x4[] joints) => math.mul(joints[(int)part.Joint], VfxEvaluator.Trs(part.Pos, part.Euler, part.Scale));

        public static MeshData Mesh(PartMesh m)
        {
            switch (m)
            {
                case PartMesh.Limb: return Lathe(16, 0, -1, new float2(0.0f, 0.55f), new float2(0.08f, 0.92f), new float2(0.3f, 1.08f), new float2(0.7f, 0.86f), new float2(0.95f, 0.62f), new float2(1f, 0.3f));
                case PartMesh.Chest: return Lathe(20, -1, 2, new float2(0f, 0.35f), new float2(0.08f, 0.62f), new float2(0.35f, 0.80f), new float2(0.68f, 1.0f), new float2(0.88f, 0.86f), new float2(1f, 0.32f));
                case PartMesh.Pelvis: return Lathe(20, -1, 2, new float2(0f, 0.3f), new float2(0.2f, 0.85f), new float2(0.55f, 1f), new float2(0.85f, 0.75f), new float2(1f, 0.3f));
                case PartMesh.Head: return Lathe(20, -1, 2, new float2(0f, 0.18f), new float2(0.10f, 0.50f), new float2(0.35f, 0.82f), new float2(0.65f, 1f), new float2(0.88f, 0.75f), new float2(1f, 0.15f));
                case PartMesh.Blade: return VfxGeometry.Solid(VfxMesh.Sword);
                case PartMesh.Spear:
                {
                    var s = new MeshData();
                    VfxGeometry.Box(s, new float3(0, 0, 0.35f), new float3(0.014f, 0.014f, 1.05f));
                    VfxGeometry.Box(s, new float3(0, 0, 1.40f), new float3(0.034f, 0.034f, 0.03f));
                    float3 tip = new float3(0, 0, 1.86f), a = new float3(-0.055f, 0, 1.52f), b = new float3(0.055f, 0, 1.52f), u = new float3(0, 0.016f, 1.50f), d = new float3(0, -0.016f, 1.50f), q = new float3(0, 0, 1.42f), c = new float3(0, 0, 1.55f);
                    s.Facet(a, u, tip, c); s.Facet(u, b, tip, c); s.Facet(b, d, tip, c); s.Facet(d, a, tip, c); s.Facet(a, u, q, c); s.Facet(u, b, q, c); s.Facet(b, d, q, c); s.Facet(d, a, q, c);
                    return s;
                }
                default: return VfxGeometry.Sphere(16, 12);
            }
        }

        static MeshData Lathe(int n, float y0, float len, params float2[] profile)
        {
            var m = new MeshData(); int rows = profile.Length;
            for (int i = 0; i <= n; i++)
            {
                float a = (float)i / n * math.PI * 2f; var d = new float3(math.cos(a), 0, math.sin(a));
                for (int j = 0; j < rows; j++)
                {
                    float2 p = profile[j], q0 = profile[math.max(j - 1, 0)], q1 = profile[math.min(j + 1, rows - 1)];
                    float slope = (q1.y - q0.y) / math.max((q1.x - q0.x) * math.abs(len), 1e-3f) * math.sign(len);
                    m.V(d * p.y + new float3(0, y0 + p.x * len, 0), math.normalize(d - new float3(0, slope, 0)), new float4((float)i / n, p.x, 0, 0));
                }
            }
            for (int i = 0; i < n; i++)
                for (int j = 0; j < rows - 1; j++) { int a = i * rows + j; m.Tri(a, a + 1, a + rows + 1); m.Tri(a, a + rows + 1, a + rows); }
            return m;
        }
    }
}
