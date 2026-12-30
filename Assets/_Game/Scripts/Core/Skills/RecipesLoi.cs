using TuTien.Combat;
using Unity.Mathematics;

namespace TuTien.Vfx
{
    /// Lục Kinh Trập. Hệ Lôi: hiện trọn trong một hai khung hình rồi mất. Không có đoạn mọc dần.
    static class RecipesLoi
    {
        static readonly Fx F = Fx.Loi;
        static readonly Fx White = new Fx(new float3(3.6f, 3.2f, 4.8f), new float3(1.0f, 0.5f, 3.0f), Fx.Loi.Body * 0.5f);

        public static VfxRecipe Build(string id, MoveDef m, int mastery)
        {
            var r = new VfxRecipe(id);
            float s = m != null ? m.Startup : 0f;
            switch (id)
            {
                case "luc_kinh_trap/A1": Cut(r, s, -100, 80, 0.5f, 2.6f, 24); break;
                case "luc_kinh_trap/A2": Cut(r, s, 100, -80, 0.5f, 2.6f, -26); break;
                case "luc_kinh_trap/A3": Cut(r, s, -80, 75, 0.6f, 2.8f, 42); Cut(r, s + 0.05f, 80, -75, 0.6f, 2.8f, -42); r.Shake(s, 0.12f, 0.15f); break;
                case "luc_kinh_trap/A4":
                    Cut(r, s, -70, 70, 0.8f, 3.0f, -6, 4.2f);
                    r.Add(F.Bolt(s, 0.20f, new float3(0, 0.9f, 0), new float3(0, 1.1f, 5f), 0.12f, 0.28f, 6, 1.4f, 40));
                    r.Add(F.Warp(s, 0.18f, new float3(0, 1.1f, 3f), 2f, 0.09f)); r.Shake(s, 0.14f, 0.25f);
                    if (mastery >= 1) Strike(r, s + 0.12f, new float3(0, 0, 4.4f), 0.55f);     // Ngũ Lôi, bán thành: gọi sét nhỏ
                    break;
                case "luc_kinh_trap/H":
                {
                    // Tra đao: đường sáng thu dần về vỏ, "cạch", im ba khung hình rồi mới nổ
                    r.Add(F.Arcs(0, s - 0.06f, 5, new float3(-0.25f, 1.0f, 0.1f), 0.45f, 0.018f));
                    r.Add(F.Gather(0.05f, s - 0.10f, 40, new float3(-0.25f, 1.0f, 0.1f), 1.8f, 0.02f));
                    r.Add(White.Star(s - 0.06f, 0.14f, new float3(-0.28f, 1.0f, 0.15f), 1.0f, 1.6f));
                    r.Screen(new VfxScreen { Delay = s - 0.05f, Life = 0.05f, Dim = 0.55f });
                    r.Add(F.GroundBolts(s, 0.35f, 12, 0.4f, 3.4f, 0.035f, 0.4f)).Add(F.Ring(s, 0.35f, 3.6f, 0.12f, 0.6f));
                    r.Light(s, 0.2f, new float3(0, 1.2f, 0), F.Body * 0.7f * 6, 9).Shake(s, 0.25f, 0.4f);
                    break;
                }
                case "luc_kinh_trap/E": Flash(r, s, m.range); break;
                case "luc_kinh_trap/Q": Heaven(r, s, mastery); break;

                case "Lôi/hit":
                    r.Add(F.Star(0, 0.10f, 0, 0.7f, 1.6f)).Add(F.Arcs(0, 0.22f, 6, 0, 0.55f, 0.025f, 40)).Add(F.Sparks(0, 0.3f, 18, 0, 9, 0.022f, 0.9f));
                    r.Light(0, 0.1f, 0, F.Body * 0.7f * 3, 4);
                    break;
                case "Lôi/marker":      // Lôi Chủng dính trên người, nhấp nháy
                {
                    var g = F.Burst(0, 10f, 1, 0, 0, 0.10f, 2); g.P0 = 0; g.P2 = new float4(0, 1, 0, 0.12f); g.P3 = new float4(2, 0, 2, 1); r.Add(g);
                    r.Add(F.Arcs(0, 10f, 2, 0, 0.14f, 0.010f, 14));
                    break;
                }
                case "Lôi/marker_pop":
                {
                    // Sét nổ từ trong ra trên từng mục tiêu
                    r.Add(White.Star(0, 0.12f, 0, 1.6f, 1.1f)).Add(F.Glow(0, 0.18f, 0, 2.2f, 0.5f));
                    var rad = F.Arcs(0, 0.30f, 9, 0, 1.15f, 0.05f, 45); rad.ScaleTo = 1.5f; r.Add(rad);
                    for (int i = 0; i < 4; i++)
                    {
                        float a = i * 1.7f; r.Add(F.Bolt(0.01f * i, 0.22f, 0, new float3(math.sin(a) * 2.0f, 1.2f - i * 0.5f, math.cos(a) * 2.0f), 0.06f, 0.4f, 3, 0.8f, 40));
                    }
                    var g = F.GroundBolts(0.02f, 0.35f, 10, 0.2f, 2.6f, 0.035f); g.Pos = new float3(0, -1.1f, 0); r.Add(g);
                    r.Add(F.Burst(0, 0.45f, 70, 0, 12, 0.03f, 1, 4)).Add(F.Warp(0, 0.22f, 0, 2.2f, 0.11f));
                    r.Add(Fx.Khoi.Smoke(0.15f, 1.0f, 6, 0, 0.3f, 0.4f, 1.1f, 0.55f, 0.35f));
                    var scar = F.Crack(0.02f, 2.4f, new float3(0, -1.12f, 0), 1.7f, 11, 0.018f); r.Add(scar);
                    r.Light(0, 0.22f, 0, F.Body * 0.7f * 9, 8).Shake(0, 0.25f, 0.45f);
                    break;
                }
                case "Lôi/refract":     // Sét bẻ khúc từ thân đao tới một mục tiêu, dài 1 theo +Z, hệ thống kéo giãn
                {
                    var b = White.Bolt(0, 0.30f, 0, new float3(0, 0, 1), 0.20f, 0.07f, 8, 0.22f, 45); b.Bounds = 40; r.Add(b);
                    break;
                }
                default: return null;
            }
            if (mastery >= 2 && (id.EndsWith("/H") || id.EndsWith("/Q")))
            {
                // Đại thành: năm lá bùa sáng lần lượt quanh vai
                for (int i = 0; i < 5; i++)
                {
                    float a = math.radians(-60 + i * 30); var p = new float3(math.sin(a) * 1.1f, 1.9f + math.cos(a) * 0.35f, -0.25f);
                    r.Add(White.Star(0.05f + i * 0.07f, 0.5f, p, 0.40f)).Add(F.Arcs(0.05f + i * 0.07f, s, 2, p, 0.13f, 0.012f));
                }
            }
            return r;
        }

        static void Cut(VfxRecipe r, float s, float from, float to, float r0, float r1, float roll, float forward = 0)
        {
            var a = F.Slash(s - 0.01f, 0.20f, from, to, r0, r1, roll, 2, 1.15f, Pitch(roll)); a.P1 = new float4(0.12f, 1.8f, 0.5f, 2); a.P2 = new float4(0.1f, 24, 0.2f, 0.30f); a.Glow = 1.6f; a.Pos.z = forward; r.Add(a);
            var b = White.Slash(s - 0.01f, 0.09f, from, to, r1 - 0.35f, r1, roll, 0, 1.15f, Pitch(roll)); b.P1 = new float4(0.1f, 1.8f, 0.5f, 0); b.P2 = new float4(0, 40, 0.2f, 0.4f); b.Glow = 1.4f; b.Pos.z = forward; r.Add(b);
            r.Add(F.Arcs(s, 0.24f, 4, new float3(0, 1.1f, r1 * 0.6f + forward), 0.7f, 0.016f, 40)).Add(F.Sparks(s, 0.28f, 14, new float3(0, 1.1f, r1 * 0.7f + forward), 9, 0.02f, 0.8f));
            r.Light(s - 0.01f, 0.08f, new float3(0, 1.3f, 1.6f + forward), F.Body * 0.7f * 3, 5);
        }

        /// Ngả mặt chém về phía máy quay sau lưng để thấy được bề mặt vệt.
        static float Pitch(float roll) => math.abs(roll) < 35 ? -20 : -8;

        static void Strike(VfxRecipe r, float t, float3 at, float k)
        {
            var top = at + new float3(0.8f, 11f, 0.5f);
            r.Add(White.Bolt(t, 0.26f, top, at, 0.20f * k + 0.04f, 0.7f, 8, 2.6f, 36)).Add(F.GroundBolts(t, 0.35f, 9, 0.1f, 2.6f * k + 0.8f, 0.03f));
            var scar = F.Crack(t, 2.2f, at, 1.8f * k + 0.5f, 10, 0.02f); r.Add(scar);
            var l = r.Layers; l[l.Count - 2].Pos = at;
            r.Add(F.Glow(t, 0.16f, at + new float3(0, 0.4f, 0), 2.4f * k + 0.8f, 1.4f)).Add(F.Burst(t, 0.45f, (int)(60 * k), at + new float3(0, 0.2f, 0), 9, 0.026f, 1, 7));
            r.Light(t, 0.18f, at + new float3(0, 1.5f, 0), F.Body * 0.7f * 8 * (k + 0.4f), 10).Shake(t + 0.03f, 0.2f, 0.35f * k + 0.15f);
        }

        static void Flash(VfxRecipe r, float s, float len)
        {
            r.Add(F.Arcs(0, s, 6, new float3(0, 0.7f, 0), 0.8f, 0.02f)).Add(F.Ground(0, s + 0.05f, 0, 1.6f, 1.5f));
            // Một đường sét nối hai điểm, hiện trọn vẹn ngay khung hình đầu
            r.Add(White.Bolt(s, 0.20f, new float3(0, 0.9f, 0), new float3(0, 1.0f, len), 0.24f, 0.42f, 8, 2.2f, 40));
            r.Add(F.Bolt(s, 0.34f, new float3(0, 0.6f, 0), new float3(0, 0.7f, len), 0.09f, 0.75f, 8, 1.8f, 26));
            r.Add(F.Bolt(s + 0.02f, 0.30f, new float3(0, 1.5f, 0), new float3(0, 1.4f, len), 0.07f, 0.8f, 8, 1.8f, 30));
            r.Add(F.Warp(s, 0.2f, new float3(0, 1, len * 0.5f), 4.5f, 0.10f));
            r.Screen(new VfxScreen { Delay = s, Life = 0.10f, FadeOut = 0.08f, Flash = 0.35f, Contrast = 0.2f });
            // Vết chém hiện trễ tám khung hình
            float cut = s + 8f / 60f;
            for (int i = 0; i < 4; i++)
            {
                var c = White.Cuts(cut + 0.012f * i, 0.32f, 3, new float3(0, 1.1f, len * (i + 0.7f) / 4.4f), 1.9f, 0.3f, 0.06f, 0.5f); c.Glow = 1.5f; r.Add(c);
            }
            r.Add(F.Burst(cut, 0.4f, 80, new float3(0, 1.1f, len * 0.5f), 10, 0.024f, 1, 4));
            var end = new float3(0, 0, len);
            r.Add(F.Crack(s, 2.2f, 0, 1.2f, 9, 0.022f)).Add(F.Crack(s, 2.2f, end, 1.6f, 9, 0.022f));
            var gb = F.GroundBolts(s, 0.35f, 10, 0.2f, 2.8f, 0.03f); gb.Pos = end; r.Add(gb);
            r.Add(Fx.Khoi.Smoke(s + 0.1f, 0.8f, 5, end + new float3(0, 0.1f, 0), 0.3f, 0.4f, 0.8f, 0.5f, 0.35f));
            r.Light(s, 0.2f, new float3(0, 1.2f, 1), F.Body * 0.7f * 7, 8).Light(s, 0.28f, end + new float3(0, 1.2f, 0), F.Body * 0.7f * 9, 9).Shake(s, 0.22f, 0.45f);
        }

        static void Heaven(VfxRecipe r, float s, int mastery)
        {
            const float H = 13f; var tip = new float3(0.15f, 2.45f, 0.25f);
            r.Screen(new VfxScreen { Delay = 0.1f, Life = s - 0.1f, FadeIn = 0.8f, Dim = 0.86f, Desaturate = 0.25f });
            // Vực mây ngược trên đầu
            var ink = new Fx(new float3(0.55f, 0.45f, 0.95f), new float3(0.10f, 0.09f, 0.17f), new float3(0.012f, 0.011f, 0.022f));
            for (int i = 0; i < 3; i++)
            {
                var c = ink.Ground(0.1f + i * 0.08f, s + 1.3f, new float3(0, H - i * 1.5f, 0), 17f - i * 4.5f, 1, 0.95f); c.P0 = new float4(6, 0.30f + 0.16f * i, 3 + i, 0); c.P1 = new float4(0.8f, 0, 0, 0); c.P2 = new float4(0.35f, 0.82f, 0, 0); c.Order = -6 + i; c.Name = "cloud"; r.Add(c);
            }
            var puff = ink.Smoke(0.1f, s + 1.2f, 110, new float3(0, H - 0.5f, 0), 12f, -1.2f, 0, 5f, 0.95f); puff.P0.w = 0.45f; puff.P1 = new float4(-1.6f, 0, 2.6f, 0.5f); puff.P2.y = 0.3f; puff.Soft = 0; puff.Order = -7; r.Add(puff);
            for (int i = 0; i < 6; i++)     // chớp trong mây
            {
                float a = i * 2.2f, d = 3 + i; var p = new float3(math.sin(a) * d, H - 1, math.cos(a) * d);
                r.Add(F.Arcs(0.35f + i * 0.17f, 0.16f, 7, p, 2.4f, 0.06f, 36)); r.Light(0.35f + i * 0.17f, 0.12f, p - new float3(0, 3, 0), F.Body * 0.7f * 5, 15);
            }
            r.Add(F.Swirl(0.2f, s - 0.2f, 20, 0, 5.5f, 9f, H - 1, 0.7f, 3.5f, 0.05f)).Add(F.Circle(0.15f, s + 0.5f, 6f, 0.08f, 5, 0.004f));
            r.Add(F.Gather(0.2f, s - 0.2f, 200, tip, 5f, 0.028f)).Add(F.Arcs(0.3f, s - 0.3f, 10, new float3(0, 1.3f, 0), 1.2f, 0.022f));
            var charge = White.Glow(0.3f, s - 0.3f, tip, 0.2f, 1.4f); charge.P2.w = 0.9f; charge.FadeIn = 1.0f; r.Add(charge);
            // Cột sét rơi xuống mũi đao
            r.Screen(new VfxScreen { Delay = s, Life = 0.20f, FadeOut = 0.12f, Desaturate = 0.9f, Contrast = 0.5f });
            var main = White.Bolt(s, 0.34f, new float3(0, H, 0), tip, 0.42f, 0.9f, 8, 5f, 34); main.Glow = 0.8f; r.Add(main);
            r.Add(F.Bolt(s, 0.42f, new float3(0.6f, H, 0.4f), tip, 0.28f, 1.3f, 8, 4f, 26)).Add(F.Bolt(s + 0.02f, 0.40f, new float3(-0.7f, H, -0.3f), tip, 0.24f, 1.5f, 8, 4f, 30));
            var core = F.Column(s, 0.22f, new float3(0, 1.5f, 0.2f), 0.5f, 0.9f, H, 5, -4f); core.Opacity = 0.35f; r.Add(core);
            r.Add(White.Star(s, 0.3f, tip, 3.0f, 0.6f)).Add(F.Glow(s, 0.4f, tip, 4f, 0.25f));
            r.Add(F.GroundBolts(s + 0.03f, 0.55f, 30, 0.6f, 14f, 0.10f, 0.9f)).Add(F.GroundBolts(s + 0.10f, 0.5f, 24, 0.6f, 9f, 0.05f, 0.7f));
            r.Add(F.Ring(s + 0.02f, 0.5f, 14f, 0.12f, 0.7f)).Add(F.Crack(s + 0.02f, 3.6f, 0, 6.5f, 13, 0.018f)).Add(F.Warp(s, 0.4f, tip, 9f, 0.16f));
            r.Add(F.Burst(s, 0.8f, 420, tip, 22, 0.045f, 1, 8)).Add(F.Arcs(s + 0.1f, 1.4f, 10, new float3(0, 1.3f, 0), 1.6f, 0.03f));
            r.Add(Fx.Loi.Debris(s + 0.02f, 1.8f, 32, 0, VfxMesh.Rock, 1, 2f, 7f, 5f, 0.22f, new float3(0.10f, 0.09f, 0.13f), 0.3f));
            r.Add(Fx.Khoi.Smoke(s + 0.2f, 2.0f, 26, new float3(0, 0.3f, 0), 2.5f, 1.6f, 1.6f, 1.6f, 0.5f));
            // Mây rách, một vạt nắng rọi xuống
            var sunray = new Fx(new float3(1.5f, 1.25f, 0.85f), new float3(0.8f, 0.62f, 0.36f), new float3(0.3f, 0.2f, 0.1f));
            var ray = sunray.Column(s + 0.7f, 1.8f, new float3(1.5f, 0, 2f), 2.6f, 1.2f, H + 2, 5, -0.05f); ray.Opacity = 0.11f; ray.FadeIn = 0.6f; ray.FadeOut = 0.7f; ray.P0 = new float4(7f, 0.22f, 0.02f, 0.03f); ray.P1.x = 0; ray.P2.x = 0.45f; ray.P2.y = 0.35f; ray.Euler = new float3(8, 0, 10); r.Add(ray);
            r.Light(0.3f, s - 0.3f, tip, F.Body * 0.7f * 2.5f, 10).Light(s, 0.5f, tip + new float3(0, 1, 0), F.Body * 4f, 22).Shake(s + 4f / 60f, 0.7f, 1.2f);
        }
    }
}
