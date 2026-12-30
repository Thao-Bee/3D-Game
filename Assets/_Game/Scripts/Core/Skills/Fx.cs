using TuTien.Combat;
using Unity.Mathematics;

namespace TuTien.Vfx
{
    /// Bảng màu và các khối dựng sẵn. Mỗi hàm trả về một lớp, công thức chiêu chỉnh tiếp bằng khởi tạo đối tượng.
    public sealed class Fx
    {
        public readonly float3 Hot, Body, Dark;
        public Fx(float3 hot, float3 body, float3 dark) { Hot = hot; Body = body; Dark = dark; }

        public static readonly Fx Kim = new Fx(new float3(1.9f, 1.75f, 1.35f), Element.Hex("#FFD36A") * 1.1f, Element.Hex("#C9A227") * 0.35f);
        public static readonly Fx Hoa = new Fx(new float3(2.9f, 1.75f, 0.62f), new float3(1.75f, 0.34f, 0.035f), Element.Hex("#8E1B0A") * 0.8f);
        public static readonly Fx HoaTrang = new Fx(new float3(3.2f, 2.7f, 1.9f), new float3(2.1f, 0.85f, 0.14f), new float3(0.75f, 0.09f, 0.01f));
        public static readonly Fx Loi = new Fx(new float3(1.7f, 1.35f, 3.0f), new float3(0.62f, 0.24f, 2.0f), Element.Hex("#3A1A8C") * 0.9f);
        public static readonly Fx Khoi = new Fx(new float3(0.24f, 0.19f, 0.16f), new float3(0.075f, 0.058f, 0.05f), new float3(0.012f, 0.010f, 0.010f));
        public static readonly Fx Bui = new Fx(new float3(0.55f, 0.50f, 0.42f), new float3(0.28f, 0.25f, 0.21f), new float3(0.08f, 0.07f, 0.06f));

        T4 C(float a, float b, float alpha) => new T4 { A = new float4(Hot, a), B = new float4(Body, b), C = new float4(Dark, alpha) };
        struct T4 { public float4 A, B, C; }

        VfxLayer Paint(VfxLayer l, float a = 0, float b = 0, float alpha = 0)
        {
            var c = C(a, b, alpha); l.ColA = c.A; l.ColB = c.B; l.ColC = c.C; return l;
        }

        /// Góc tính bằng độ, 0 là trước mặt, dương là bên phải. roll nghiêng mặt phẳng chém.
        public VfxLayer Slash(float delay, float life, float from, float to, float r0, float r1, float roll, float style, float height = 1.1f, float pitch = 0)
            => Paint(new VfxLayer
            {
                Name = "slash", Shader = VfxShader.Slash, Delay = delay, Life = life, Pos = new float3(0, height, 0), Euler = new float3(pitch, 0, roll),
                P0 = new float4(math.radians(from), math.radians(to), r0, r1), P1 = new float4(0.35f, 1.0f, 0.9f, style), P2 = new float4(0.4f, 14f, 0.22f, 0.55f), Order = 20,
            });

        public VfxLayer Sparks(float delay, float life, int count, float3 pos, float speed, float size = 0.035f, float cone = 0.5f, float gravity = 6f)
            => Paint(new VfxLayer
            {
                Name = "sparks", Shader = VfxShader.Particle, Count = count, Delay = delay, Life = life, Pos = pos,
                P0 = new float4(3, 0.15f, 0, 0.05f), P1 = new float4(speed, 0, 0, 1), P2 = new float4(gravity, 2.6f, 0, size), P3 = new float4(1, 0.35f, 0, 0.35f), Order = 30,
            }, 0, cone);

        public VfxLayer Burst(float delay, float life, int count, float3 pos, float speed, float size, float style, float gravity = 0f, float drag = 3f)
            => Paint(new VfxLayer
            {
                Name = "burst", Shader = VfxShader.Particle, Count = count, Delay = delay, Life = life, Pos = pos,
                P0 = new float4(0, 0.2f, 0, 0.08f), P1 = new float4(speed, 0, 0, 0.9f), P2 = new float4(gravity, drag, 0.05f, size), P3 = new float4(style, style < 1.5f && style > 0.5f ? 0.3f : 0, 0, 0.4f), Order = 30,
            });

        /// Hạt bị hút vào tâm trong lúc vận khí.
        public VfxLayer Gather(float delay, float life, int count, float3 pos, float radius, float size, float style = 1)
            => Paint(new VfxLayer
            {
                Name = "gather", Shader = VfxShader.Particle, Count = count, Delay = delay, Life = life, Pos = pos,
                P0 = new float4(0, radius, radius * 0.8f, 0.7f), P1 = new float4(-radius * 2.4f, 0, 0.6f, 0.2f), P2 = new float4(0, 0.4f, 0, size), P3 = new float4(style, 0.18f, 0, 0.5f), Order = 28,
            });

        public VfxLayer Embers(float delay, float life, int count, float3 pos, float radius, float up, float size = 0.05f)
            => Paint(new VfxLayer
            {
                Name = "embers", Shader = VfxShader.Particle, Count = count, Delay = delay, Life = life, Pos = pos,
                P0 = new float4(2, radius, 0, 0.55f), P1 = new float4(0.4f, up, 0.3f, 1), P2 = new float4(-0.6f, 0.8f, 0.18f, size), P3 = new float4(2, 0, 0, 0.5f), Order = 31, Detail = true,
            });

        public VfxLayer Glow(float delay, float life, float3 pos, float size, float strength = 1)
            => Paint(new VfxLayer
            {
                Name = "glow", Shader = VfxShader.Particle, Count = 1, Delay = delay, Life = life, Pos = pos, Glow = strength,
                P0 = new float4(0, 0, 0, 0), P2 = new float4(0, 1, 0, size), P3 = new float4(0, 0, 2, 1), Order = 26, Soft = 0.6f,
            });

        public VfxLayer Star(float delay, float life, float3 pos, float size, float strength = 1.4f)
        {
            var l = Glow(delay, life, pos, size, strength); l.Name = "star"; l.P3.x = 7; l.Order = 34; l.Soft = 0; return l;
        }

        public VfxLayer Smoke(float delay, float life, int count, float3 pos, float radius, float speed, float up, float size, float alpha = 0.8f)
            => Paint(new VfxLayer
            {
                Name = "smoke", Shader = VfxShader.Particle, Count = count, Delay = delay, Life = life, Pos = pos,
                P0 = new float4(1, radius, radius * 0.3f, 0.2f), P1 = new float4(speed, up, 0, 0.8f), P2 = new float4(0, 2.2f, 0.1f, size), P3 = new float4(3, 0, 1, 0.55f), Order = 5, Soft = 0.7f,
            }, 0, 0, alpha);

        /// Cụm lửa cuộn. speed toả ngang, up bốc lên.
        public VfxLayer Fire(float delay, float life, int count, float3 pos, float radius, float speed, float up, float size, float alpha = 0.35f)
            => Paint(new VfxLayer
            {
                Name = "fire", Shader = VfxShader.Particle, Count = count, Delay = delay, Life = life, Pos = pos, Glow = 1.15f,
                P0 = new float4(0, radius, 0, 0.18f), P1 = new float4(speed, up, 0, 0.8f), P2 = new float4(0, 3.2f, 0.08f, size), P3 = new float4(8, 0, 1, 0.5f), Order = 14, Soft = 0.5f,
            }, 0, 0, alpha);

        public VfxLayer Ring(float delay, float life, float radius, float width = 0.45f, float ragged = 1, float y = 0.04f)
            => Paint(new VfxLayer
            {
                Name = "ring", Shader = VfxShader.Decal, Delay = delay, Life = life, Pos = new float3(0, y, 0), Scale = radius, ScaleTo = 1f,
                P0 = new float4(1, 0, 0, width), P1 = new float4(3, ragged, 0, 0), P2 = new float4(0.05f, 0.6f, 0, 0), Order = 3, Bounds = radius,
            });

        public VfxLayer Crack(float delay, float life, float3 pos, float radius, float branches = 9, float width = 0.03f)
            => Paint(new VfxLayer
            {
                Name = "crack", Shader = VfxShader.Decal, Delay = delay, Life = life, Pos = pos + new float3(0, 0.03f, 0), Scale = radius,
                P0 = new float4(2, 0, branches, width), P1 = new float4(0.25f, 0, 0, 0), P2 = new float4(0.06f, 0.75f, 0, 0), Order = 1, Bounds = radius,
            }, 0, 0, 0.85f);

        /// char 1: nền cháy, nguội dần. char 0: quầng sáng.
        public VfxLayer Ground(float delay, float life, float3 pos, float radius, float strength = 1, float alpha = 0, float cool = 0)
            => Paint(new VfxLayer
            {
                Name = "ground", Shader = VfxShader.Decal, Delay = delay, Life = life, Pos = pos + new float3(0, 0.02f, 0), Scale = radius, Glow = strength,
                P0 = new float4(3, 0, 0, 0), P1 = new float4(alpha > 0 ? 1 : 0, cool, 0, 0), P2 = new float4(0.05f, 0.5f, 0, 0), Order = 0, Bounds = radius,
            }, 0, 0, alpha);

        public VfxLayer Circle(float delay, float life, float radius, float spin = 0.05f, float sides = 4, float width = 0.006f)
            => Paint(new VfxLayer
            {
                Name = "circle", Shader = VfxShader.Decal, Delay = delay, Life = life, Pos = new float3(0, 0.05f, 0), Scale = radius,
                P0 = new float4(0, spin, sides, width), P2 = new float4(0.3f, 0.8f, 0, 0), Order = 2, Bounds = radius,
            });

        public VfxLayer Bolt(float delay, float life, float3 from, float3 to, float width, float jag, int count = 1, float branch = 1.5f, float hz = 30)
            => Paint(new VfxLayer
            {
                Name = "bolt", Shader = VfxShader.Bolt, Count = count, Delay = delay, Life = life, Pos = from,
                P0 = new float4(to - from, branch), P1 = new float4(0, width, jag, hz), P2 = new float4(0, 0, 0.35f, 2), Order = 24, Bounds = math.length(to - from) + 2,
            });

        public VfxLayer Arcs(float delay, float life, int count, float3 pos, float radius, float width = 0.03f, float hz = 24)
            => Paint(new VfxLayer
            {
                Name = "arcs", Shader = VfxShader.Bolt, Count = count, Delay = delay, Life = life, Pos = pos,
                P0 = new float4(radius, 1.3f, 0, 0), P1 = new float4(2, width, radius * 0.22f, hz), P2 = new float4(0, 0.3f, 0.7f, 2), Order = 25, Bounds = radius + 1,
            });

        public VfxLayer GroundBolts(float delay, float life, int count, float r0, float r1, float width = 0.05f, float jag = 0.35f)
            => Paint(new VfxLayer
            {
                Name = "groundbolts", Shader = VfxShader.Bolt, Count = count, Delay = delay, Life = life,
                P0 = new float4(r0, r1, 0.6f, 0), P1 = new float4(1, width, jag, 28), P2 = new float4(0.12f, 0.15f, 0.3f, 2), Order = 24, Bounds = r1 + 1,
            });

        public VfxLayer Cuts(float delay, float life, int count, float3 pos, float half, float spread, float width = 0.05f, float flat = 0.8f)
            => Paint(new VfxLayer
            {
                Name = "cuts", Shader = VfxShader.Bolt, Count = count, Delay = delay, Life = life, Pos = pos,
                P0 = new float4(half, spread, flat, 0), P1 = new float4(5, width, 0, 0), P2 = new float4(0.10f, 0.25f, 0.45f, 3), Order = 33, Bounds = half + spread + 1,
            });

        public VfxLayer Swirl(float delay, float life, int count, float3 pos, float r0, float r1, float height, float turns, float speed, float width)
            => Paint(new VfxLayer
            {
                Name = "swirl", Shader = VfxShader.Bolt, Count = count, Delay = delay, Life = life, Pos = pos,
                P0 = new float4(r0, r1, height, turns), P1 = new float4(4, width, 0.05f, 0), P2 = new float4(0.25f, 0.2f, 0.65f, 1), P3 = new float4(speed, 1, 0, 0), Order = 22, Bounds = math.max(r1, height) + 1,
            });

        public VfxLayer Orb(float delay, float life, float3 pos, float radius, float style, float bump = 0.15f, float cut0 = 0, float cut1 = 0, float tile = 1.2f)
            => Paint(new VfxLayer
            {
                Name = "orb", Shader = VfxShader.Surface, Mesh = VfxMesh.Sphere, Delay = delay, Life = life, Pos = pos, Scale = radius,
                P0 = new float4(tile, tile, 0.06f, 0.16f), P1 = new float4(bump, 2.5f, cut0, cut1), P2 = new float4(0, 0, 1, style), Order = 12, Bounds = radius * 1.5f,
            });

        public VfxLayer Column(float delay, float life, float3 pos, float r0, float r1, float height, float style, float scrollV = -1.2f, float cut0 = 0.3f, float cut1 = 0.75f, float twist = 0.3f)
            => Paint(new VfxLayer
            {
                Name = "column", Shader = VfxShader.Surface, Mesh = VfxMesh.Cylinder, Delay = delay, Life = life, Pos = pos, Scale = new float3(1, height, 1),
                P0 = new float4(2, height * 0.12f + 0.5f, 0.15f, scrollV), P1 = new float4(0.25f, 2, cut0, cut1), P2 = new float4(0.05f, 0.45f, 2, style), P3 = new float4(r0, r1, 0.7f, twist), Order = 11, Bounds = height,
            });

        /// Đá, gai, kiếm. kind: 1 văng, 2 mọc, 3 mưa, 4 lơ lửng.
        public VfxLayer Debris(float delay, float life, int count, float3 pos, VfxMesh mesh, float kind, float radius, float height, float speed, float size, float3 color, float glow = 0)
            => new VfxLayer
            {
                Name = "debris", Shader = VfxShader.Solid, Mesh = mesh, Count = math.max(2, count), Delay = delay, Life = life, Pos = pos,
                ColA = new float4(Body, glow), ColB = new float4(color, 0.15f), ColC = new float4(color * 0.35f, 0),
                P0 = new float4(kind, radius, height, 0.05f), P1 = new float4(speed, size, 1, 0.5f), Bounds = radius + height + 3,
            };

        public VfxLayer Warp(float delay, float life, float3 pos, float size, float strength = 0.06f, float kind = 0, float width = 0.22f)
            => Paint(new VfxLayer
            {
                Name = "warp", Shader = VfxShader.Distort, Delay = delay, Life = life, Pos = pos, Scale = size, P0 = new float4(kind, strength, width, 0.003f), Order = -20, Bounds = size, Detail = true,
            });
    }
}
