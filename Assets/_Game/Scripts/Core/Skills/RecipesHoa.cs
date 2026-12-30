using TuTien.Combat;
using Unity.Mathematics;

namespace TuTien.Vfx
{
    /// Hạ Chước Hoa. Hệ Hoả: bốc lên, liếm quanh, nén rồi nổ. Thông thạo càng cao lửa càng trắng và càng gọn.
    static class RecipesHoa
    {
        static readonly float3 Ash = new float3(0.09f, 0.07f, 0.065f);

        public static VfxRecipe Build(string id, MoveDef m, int mastery)
        {
            var F = mastery >= 1 ? Fx.HoaTrang : Fx.Hoa;
            if (mastery == 1) F = new Fx(Fx.Hoa.Hot * 1.1f, new float3(1.9f, 0.62f, 0.07f), Fx.Hoa.Dark);
            var r = new VfxRecipe(id);
            float s = m != null ? m.Startup : 0f;
            switch (id)
            {
                case "ha_chuoc_hoa/A1":
                    r.Add(F.Gather(0, s, 18, new float3(0, 1.2f, 1.5f), 0.9f, 0.03f, 2));
                    Thrust(r, F, s, 0, 3.8f, 1f); r.Shake(s, 0.1f, 0.12f);
                    break;
                case "ha_chuoc_hoa/A2":
                    Flame(r, F, F.Slash(s - 0.03f, 0.44f, -100, 95, 0.8f, 3.4f, -18, 1, 1.0f, -17), s, 3.0f);
                    break;
                case "ha_chuoc_hoa/A3":
                    for (int i = 0; i < 3; i++) Thrust(r, F, s + i * 0.066f, (i - 1) * 9f, 3.8f, 0.75f);
                    r.Shake(s, 0.25f, 0.15f);
                    break;
                case "ha_chuoc_hoa/A4":
                    Flame(r, F, F.Slash(s - 0.03f, 0.50f, -40, 135, 0.8f, 3.4f, 90, 1, 1.0f), s, 2.0f);
                    r.Add(F.Embers(s + 0.03f, 0.9f, 60, new float3(0, 0.8f, 2.2f), 0.6f, 5.5f, 0.05f));
                    { var c = F.Column(s + 0.02f, 0.5f, new float3(0, 0, 2.4f), 0.55f, 0.25f, 3.4f, 1, -2.2f, 0.32f, 0.85f); r.Add(c); }
                    r.Shake(s, 0.15f, 0.25f);
                    break;
                case "ha_chuoc_hoa/A5":
                    Flame(r, F, F.Slash(s - 0.04f, 0.50f, 150, -40, 0.9f, 3.9f, 90, 1, 1.3f), s, 2.8f);
                    Slam(r, F, s + 0.03f, new float3(0, 0, 3.0f), 2.6f, 0.6f);
                    break;
                case "ha_chuoc_hoa/H": FeatherSpear(r, F, s); break;
                case "ha_chuoc_hoa/E": Dash(r, F, s, m); break;
                case "ha_chuoc_hoa/E_HOLD": SunFall(r, F, s); break;
                case "ha_chuoc_hoa/Q": Eclipse(r, F, s, mastery); break;

                case "Hoả/hit":
                    r.Add(F.Glow(0, 0.16f, 0, 1.3f, 1.5f));
                    r.Add(F.Fire(0, 0.42f, 12, 0, 0.15f, 3.0f, 1.2f, 0.52f));
                    r.Add(F.Sparks(0, 0.5f, 36, 0, 10, 0.04f, 0.75f));
                    r.Add(F.Embers(0.03f, 0.9f, 18, 0, 0.4f, 1.8f, 0.035f));
                    r.Add(Fx.Khoi.Smoke(0.08f, 0.7f, 5, 0, 0.2f, 0.8f, 1.2f, 0.5f, 0.45f));
                    r.Light(0, 0.2f, 0, F.Body * 0.55f * 3, 5);
                    break;
                case "Hoả/marker":
                    r.Add(F.Embers(0, 3f, 22, 0, 0.35f, 1.3f, 0.03f));
                    break;
                default: return null;
            }
            return r;
        }

        static void Thrust(VfxRecipe r, Fx F, float s, float yaw, float len, float k)
        {
            var c = F.Column(s - 0.01f, 0.34f, new float3(0, 1.2f, 0.5f), 0.10f * k, 0.55f * k, len - 0.3f, 1, -2.4f, 0.30f, 0.95f);
            c.Euler = new float3(90, yaw, 0); c.P1.x = 0.35f; c.P2 = new float4(0.1f, 0.35f, 2, 1); r.Add(c);
            float3 dir = math.mul(quaternion.RotateY(math.radians(yaw)), new float3(0, 0, 1));
            var b = F.Bolt(s - 0.01f, 0.18f, new float3(0, 1.2f, 0) + dir * 0.4f, new float3(0, 1.2f, 0) + dir * (len + 0.2f), 0.11f * k, 0.03f, 1, 0, 0);
            b.P2 = new float4(0.15f, 0, 0.3f, 2); b.Glow = 1.5f; r.Add(b);
            r.Add(F.Sparks(s, 0.45f, (int)(26 * k), new float3(0, 1.2f, 0) + dir * (len * 0.8f), 9, 0.035f, 0.45f, 3));
            r.Add(F.Embers(s + 0.04f, 0.8f, (int)(16 * k), new float3(0, 1.1f, 0) + dir * (len * 0.6f), 0.6f, 1.5f, 0.032f));
            r.Light(s, 0.16f, dir * 2 + new float3(0, 1.2f, 0), F.Body * 0.55f * 2.5f, 5);
        }

        static void Flame(VfxRecipe r, Fx F, VfxLayer slash, float s, float reach)
        {
            slash.Glow = 1.25f; slash.P1 = new float4(0.38f, 1.7f, 1.1f, 1); slash.P2 = new float4(0.6f, 16, 0.26f, 0.30f);
            var tongues = F.Fire(s, 0.5f, 26, new float3(0, slash.Pos.y, reach * 0.62f), reach * 0.38f, 1.6f, 1.6f, 0.5f, 0.2f); r.Add(tongues);
            r.Add(slash);
            var inner = F.Slash(slash.Delay + 0.03f, slash.Life * 1.15f, math.degrees(slash.P0.x), math.degrees(slash.P0.y), slash.P0.z, slash.P0.w * 0.92f, slash.Euler.z + 7, 1, slash.Pos.y - 0.12f, slash.Euler.x);
            inner.Opacity = 0.65f; inner.ColC.w = 0.35f; inner.Order = 18; r.Add(inner);
            r.Add(F.Sparks(s, 0.5f, 34, new float3(0, slash.Pos.y, reach * 0.6f), 8, 0.035f, 1.0f, 2));
            r.Add(F.Embers(s + 0.02f, 1.0f, 40, new float3(0, slash.Pos.y - 0.2f, reach * 0.6f), reach * 0.5f, 1.8f, 0.035f));
            r.Add(F.Warp(s + 0.02f, 0.5f, new float3(0, 1.4f, reach * 0.7f), 1.8f, 0.035f, 1));
            r.Light(s - 0.02f, 0.3f, new float3(0, 1.4f, reach * 0.6f), F.Body * 0.55f * 3f, 7);
        }

        static void Slam(VfxRecipe r, Fx F, float t, float3 at, float radius, float power)
        {
            var ring = F.Ring(t, 0.55f, radius * 1.35f, 0.20f); ring.Pos += at; ring.Glow = 1.0f; r.Add(ring);
            r.Add(F.Crack(t, 3.4f, at, radius * 0.95f, 9, 0.035f));
            r.Add(Fx.Hoa.Ground(t, 3.6f, at, radius * 1.1f, 1.2f, 0.85f, 1.1f));
            r.Add(F.Fire(t, 0.75f, 26 + (int)(16 * power), at + new float3(0, 0.3f, 0), radius * 0.3f, radius * 2.4f, 2.6f, 0.45f + radius * 0.16f, 0.5f));
            // Vạt lửa bật lên theo vành
            var wall = F.Column(t + 0.02f, 0.55f, at, radius * 0.55f, radius * 1.05f, radius * 0.75f, 1, -1.6f, 0.34f, 0.95f); wall.ScaleTo = new float3(1.35f, 1.1f, 1.35f); r.Add(wall);
            r.Add(F.Burst(t, 0.65f, (int)(90 * power + 40), at + new float3(0, 0.3f, 0), 11 * power + 5, 0.045f, 1, 8));
            r.Add(F.Embers(t + 0.05f, 1.6f, (int)(110 * power), at, radius, 2.6f, 0.04f));
            r.Add(Fx.Hoa.Debris(t, 1.5f, (int)(22 * power + 6), at, VfxMesh.Rock, 1, radius * 0.5f, 5.5f, 3.2f, 0.20f, Ash, 0.4f));
            r.Add(Fx.Khoi.Smoke(t + 0.08f, 1.3f, 22, at + new float3(0, 0.3f, 0), radius * 0.7f, 1.8f, 1.6f, 1.2f * power + 0.5f, 0.7f));
            r.Add(F.Warp(t, 0.35f, at + new float3(0, 0.6f, 0), radius * 1.6f, 0.12f));
            r.Light(t, 0.6f, at + new float3(0, 1.2f, 0), F.Body * 0.55f * (3.5f + 2.5f * power), radius * 3.2f).Shake(t, 0.3f + power * 0.2f, 0.4f + power * 0.4f);
        }

        static VfxLayer Feathers(Fx F, float delay, float life, int count, float3 pos, float radius, float speed, float size = 0.11f)
        {
            var l = F.Burst(delay, life, count, pos, speed, size, 4, 0.7f, 2.4f); l.P0 = new float4(0, radius, 0, 0.25f); l.P2.z = 0.25f; l.P3 = new float4(4, 0, 0, 0.6f); l.Name = "feathers"; return l;
        }

        static void FeatherSpear(VfxRecipe r, Fx F, float s)
        {
            r.Add(F.Gather(0, s, 60, new float3(0.2f, 1.25f, 0.6f), 1.8f, 0.035f, 2));
            r.Add(Feathers(F, s * 0.4f, s * 0.7f, 20, new float3(0.1f, 1.25f, 0.4f), 0.7f, 0.3f));
            const float fly = 0.26f, len = 7.5f;
            var body = F.Column(s, fly + 0.05f, new float3(0, 1.2f, 2.2f), 0.16f, 0.62f, 2.8f, 1, 2.6f, 0.22f, 0.45f);
            body.Euler = new float3(-90, 0, 0); body.PosTo = new float3(0, 0, len); r.Add(body);
            var core = F.Bolt(s, fly + 0.03f, new float3(0, 1.2f, 0.2f), new float3(0, 1.2f, 2.6f), 0.13f, 0.02f, 1, 0, 0); core.PosTo = new float3(0, 0, len); core.Glow = 2.2f; core.P2.z = 0.9f; r.Add(core);
            for (int i = 0; i < 4; i++)
            {
                float d = s + fly * (i + 0.3f) / 4f; var at = new float3(0, 1.2f, 1.4f + len * i / 4f);
                r.Add(Feathers(F, d, 0.8f, 14, at, 0.35f, 2.2f));
                r.Add(F.Embers(d, 0.8f, 18, at, 0.3f, 1.2f, 0.035f));
            }
            float hit = s + fly; var end = new float3(0, 1.1f, 2.4f + len * 0.85f);
            r.Add(F.Fire(hit, 0.65f, 34, end, 0.3f, 6.5f, 1.4f, 0.85f, 0.45f));
            for (int i = 0; i < 5; i++)     // đoá lửa năm cánh
            {
                var p = F.Slash(hit, 0.5f, -60, 60, 0.3f, 2.3f, i * 72, 1, end.y, -10); p.Pos = end - new float3(0, 0, 0.7f); p.P1 = new float4(0.3f, 1.3f, 1.2f, 1); r.Add(p);
            }
            r.Add(F.Burst(hit, 0.6f, 90, end, 12, 0.045f, 1, 6)).Add(Feathers(F, hit, 1.4f, 40, end, 0.4f, 5f, 0.13f));
            r.Add(F.Warp(hit, 0.35f, end, 3f, 0.12f)).Add(Fx.Khoi.Smoke(hit + 0.1f, 1.1f, 14, end, 0.6f, 1.6f, 1.4f, 1.0f, 0.6f));
            r.Light(s, fly, new float3(0, 1.3f, 4), F.Body * 0.55f * 4, 8).Light(hit, 0.45f, end, F.Body * 0.55f * 9, 10).Shake(hit, 0.3f, 0.55f);
        }

        static VfxLayer Wing(Fx F, float delay, float life, float side, float3 pos, float size)
        {
            var l = F.Slash(delay, life, side * 20, side * 150, 0.25f, size, side * 38, 1, pos.y, -18);
            l.Pos = pos; l.P1 = new float4(0.45f, 1.7f, 1.3f, 1); l.P2 = new float4(1.4f, 9, 0.3f, 0.35f); l.Glow = 1.35f; l.Name = "wing"; l.Bounds = 9; return l;
        }

        static void Dash(VfxRecipe r, Fx F, float s, MoveDef m)
        {
            float len = m.range, act = m.Active;
            r.Add(F.Gather(0, s, 40, new float3(0, 1, 0), 1.4f, 0.035f, 2));
            for (int side = -1; side <= 1; side += 2)
            {
                var w = Wing(F, s * 0.3f, act + 0.45f, side, new float3(side * 0.15f, 1.35f, -0.1f), 2.7f); w.PosTo = new float3(0, 0.1f, len); w.MoveEase = Ease.Out; r.Add(w);
                var w2 = Wing(F, s * 0.3f + 0.03f, act + 0.40f, side, new float3(side * 0.12f, 1.2f, -0.2f), 2.0f); w2.PosTo = w.PosTo; w2.MoveEase = Ease.Out; w2.Euler.z = side * 14; w2.Opacity = 0.8f; r.Add(w2);
            }
            var crow = F.Ground(s, 1.5f, new float3(0, 0.02f, len * 0.5f), 3.3f, 1.3f, 0.35f); crow.P0.x = 5; crow.P2 = new float4(0.18f, 0.75f, 0, 0); crow.Name = "crow"; r.Add(crow);
            var trail = F.Column(s, act + 0.25f, new float3(0, 1.1f, 0.2f), 0.5f, 0.12f, len, 1, 1.5f, 0.28f, 0.95f); trail.Euler = new float3(90, 0, 0); r.Add(trail);
            for (int i = 0; i < 4; i++) r.Add(F.Embers(s + act * i / 4, 1.1f, 24, new float3(0, 0.5f, len * (i + 0.5f) / 4), 0.6f, 1.6f, 0.035f));
            r.Add(Feathers(F, s + act * 0.4f, 1.3f, 36, new float3(0, 1.4f, len * 0.75f), 0.8f, 2.5f, 0.12f));
            float hit = s + act; var end = new float3(0, 0, len);
            r.Add(F.Column(hit - 0.03f, 0.75f, end, 0.75f, 0.45f, 6f, 1, -2.4f, 0.30f, 0.85f, 0.8f));
            r.Add(F.Column(hit - 0.03f, 0.35f, end, 0.32f, 0.22f, 6.5f, 5, -3f));
            var ring = F.Ring(hit, 0.45f, 2.6f, 0.4f); ring.Pos += end; r.Add(ring);
            r.Add(F.Embers(hit, 1.3f, 70, end, 0.7f, 6f, 0.045f)).Add(F.Warp(hit, 0.3f, end + new float3(0, 1.4f, 0), 2.6f, 0.10f));
            r.Light(s, act + 0.1f, new float3(0, 1.5f, len * 0.5f), F.Body * 0.55f * 5, 9).Light(hit, 0.6f, end + new float3(0, 2, 0), F.Body * 0.55f * 8, 10).Shake(hit, 0.25f, 0.5f);
        }

        static void SunFall(VfxRecipe r, Fx F, float s)
        {
            var sun = F.Orb(0, s + 0.02f, new float3(0, 4.6f, -0.9f), 1.1f, 2, 0.05f); sun.Scale = 0.15f; sun.ScaleTo = 7.5f; sun.Glow = 1.2f; sun.FadeOut = 0.04f; r.Add(sun);
            r.Add(F.Glow(0, s + 0.05f, new float3(0, 4.6f, -0.9f), 3.2f, 0.8f));
            var fall = F.Bolt(s - 0.05f, 0.34f, new float3(0, 7.5f, 0), new float3(0, 0, 0), 0.20f, 0.02f, 1, 0, 0); fall.P2 = new float4(0.16f, 0, 0.3f, 1.5f); fall.Glow = 1.0f; r.Add(fall);
            var pillar = F.Column(s - 0.02f, 0.5f, 0, 1.1f, 0.35f, 7f, 1, 1.6f, 0.36f, 0.95f); pillar.ColC.w = 0.8f; pillar.Glow = 0.8f; r.Add(pillar);
            Slam(r, F, s + 0.02f, 0, 5f, 1.4f);
            var second = F.Ring(s + 0.10f, 0.6f, 6.2f, 0.16f, 0.5f); second.Glow = 0.9f; r.Add(second);
            r.Screen(new VfxScreen { Delay = s, Life = 0.14f, FadeOut = 0.12f, Flash = 0.5f });
        }

        static void Eclipse(VfxRecipe r, Fx F, float s, int mastery)
        {
            float R = mastery >= 2 ? 13f : 11f, squeeze = s - 0.36f, dark = s - 0.17f;
            var at = new float3(0, 4.9f, 0.4f); var white = new Fx(new float3(4, 3.8f, 3.3f), new float3(3f, 2.6f, 1.9f), new float3(1.2f, 0.7f, 0.3f));
            r.Screen(new VfxScreen { Delay = 0.1f, Life = s - 0.1f, FadeIn = 0.7f, Dim = 0.88f, Desaturate = 0.1f });
            // Mặt trời hình thành
            var sun = F.Orb(0.05f, squeeze - 0.05f, at, 0.25f, 2, 0.06f); sun.ScaleTo = 10f; sun.ScaleEase = Ease.InOut; sun.Glow = 1.15f; r.Add(sun);
            var corona = F.Orb(0.15f, squeeze - 0.15f, at, 0.36f, 1, 0.5f, 0.42f, 0.36f, 1.1f); corona.ScaleTo = 8.3f; corona.ScaleEase = Ease.InOut; corona.Order = 11; corona.Glow = 1.2f; r.Add(corona);
            r.Add(F.Glow(0.1f, s - 0.4f, at, 7f, 0.55f));
            r.Add(F.Gather(0.05f, squeeze, 260, at, 6.5f, 0.05f)).Add(F.Gather(0.1f, squeeze, 160, at, 8f, 0.06f, 2));
            r.Add(F.Circle(0.1f, s, 6.5f, 0.05f, 6, 0.004f)).Add(F.Swirl(0.2f, squeeze, 14, new float3(0, 0.2f, 0), 6f, 1.6f, 5f, 0.6f, 2.2f, 0.05f));
            // Nén lại rồi hoá thành chấm đen viền trắng, im lặng 10 khung hình
            var shrink = F.Orb(squeeze, dark - squeeze + 0.02f, at, 2.5f, 2, 0.05f); shrink.ScaleTo = 0.22f; shrink.ScaleEase = Ease.In; shrink.Glow = 1.7f; r.Add(shrink);
            r.Add(F.Warp(squeeze, s - squeeze, at, 7f, 0.16f, 2));
            var hole = white.Orb(dark, s - dark, at, 0.62f, 3, 0.0f); hole.ScaleTo = 0.8f; hole.Order = 36; hole.Glow = 1.5f; hole.P1.y = 1; r.Add(hole);
            r.Add(white.Glow(dark, s - dark, at, 1.9f, 0.7f));
            // Nổ: vành trắng đi trước, cầu lửa cuộn theo sau, khói đen đuổi cùng
            r.Screen(new VfxScreen { Delay = s, Life = 0.20f, FadeOut = 0.19f, Flash = 1.0f });
            var w = white.Ring(s, 0.55f, R * 1.35f, 0.14f, 0.3f, 0.08f); w.Glow = 0.45f; r.Add(w);
            var halo = white.Ring(s, 0.5f, R * 1.15f, 0.10f, 0.2f); halo.Pos = at; halo.Glow = 0.8f; r.Add(halo);
            var ball = F.Orb(s, 0.95f, at - new float3(0, 2.2f, 0), R * 0.22f, 1, 0.24f, 0.26f, 0.92f, 1.3f); ball.ScaleTo = 3.0f; ball.Glow = 0.75f; ball.ColC.w = 0.95f; ball.Order = 13; r.Add(ball);
            var ball2 = F.Orb(s + 0.05f, 1.2f, at - new float3(0, 2.0f, 0), R * 0.24f, 1, 0.30f, 0.36f, 0.97f, 1.0f); ball2.ScaleTo = 3.2f; ball2.Glow = 0.7f; ball2.ColC.w = 0.95f; ball2.Order = 9; ball2.Life = 0.8f; r.Add(ball2);
            r.Add(F.Fire(s + 0.08f, 1.35f, 110, at - new float3(0, 2.6f, 0), R * 0.35f, R * 0.9f, 3.5f, 2.6f, 0.92f)).Add(F.Fire(s + 0.3f, 1.5f, 50, new float3(0, 1.5f, 0), 1.6f, 1.2f, 9f, 2.0f, 0.92f));
            Slam(r, F, s, 0, R * 0.8f, 2.2f);
            r.Add(F.Burst(s, 1.0f, 640, at - new float3(0, 2, 0), 26, 0.07f, 1, 9)).Add(F.Embers(s + 0.2f, 3.0f, 560, 0, R, 3.2f, 0.05f)).Add(Feathers(F, s + 0.1f, 2.6f, 120, at, 2f, 12f, 0.16f));
            r.Add(Fx.Khoi.Smoke(s + 0.22f, 2.6f, 90, new float3(0, 0.8f, 0), R * 0.5f, 3.4f, 2.4f, 3.0f, 0.85f)).Add(Fx.Khoi.Smoke(s + 0.35f, 3.0f, 50, new float3(0, 1f, 0), 1.6f, 0.5f, 6.5f, 2.6f, 0.9f));
            r.Add(F.Warp(s, 0.6f, at - new float3(0, 2, 0), R * 1.1f, 0.2f));
            r.Light(0.1f, s - 0.3f, at, F.Body * 0.55f * 7, 22).Light(s, 1.0f, new float3(0, 3.5f, 0), F.Body * 2.4f, 26).Shake(s, 0.9f, 1.3f);
        }
    }
}
