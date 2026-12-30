using TuTien.Combat;
using Unity.Mathematics;

namespace TuTien.Vfx
{
    /// Thẩm Vô Phong. Hệ Kim: đường thẳng, sợi mảnh, loé rồi đứng yên. Không dùng quầng sáng rộng.
    static class RecipesKim
    {
        static readonly Fx F = Fx.Kim;
        static readonly float3 Lamp = new float3(1.5f, 1.05f, 0.42f);
        static readonly float3 Steel = new float3(0.42f, 0.40f, 0.34f);

        static VfxLayer Line(float delay, float life, float3 from, float3 to, float width, float glow = 1.6f)
        {
            var l = F.Bolt(delay, life, from, to, width, 0, 1, 0, 0);
            l.P2 = new float4(0.12f, 0, 0.25f, 3.5f); l.Glow = glow; l.Order = 27; return l;
        }

        static VfxLayer Thin(VfxLayer s) { s.P2 = new float4(0.1f, 26f, 0.2f, 0.35f); s.P1 = new float4(0.36f, 1.4f, 0.6f, 0); s.Glow = 2.0f; s.Life += 0.05f; return s; }

        public static VfxRecipe Build(string id, MoveDef m, int mastery)
        {
            var r = new VfxRecipe(id);
            float s = m != null ? m.Startup : 0f;
            switch (id)
            {
                case "tham_vo_phong/A1": Light(r, s, Thin(F.Slash(s - 0.03f, 0.26f, -95, 85, 0.6f, 2.6f, 24, 0, 1.05f, -20))); break;
                case "tham_vo_phong/A2": Light(r, s, Thin(F.Slash(s - 0.03f, 0.26f, 95, -85, 0.6f, 2.6f, -20, 0, 1.05f, -20))); break;
                case "tham_vo_phong/A3":
                    r.Add(F.Star(s - 0.07f, 0.12f, new float3(0.2f, 1.2f, 0.8f), 0.45f));
                    r.Add(Line(s - 0.01f, 0.22f, new float3(0, 1.2f, 0.4f), new float3(0, 1.2f, 3.6f), 0.07f));
                    r.Add(Line(s + 0.02f, 0.18f, new float3(0.10f, 1.32f, 0.9f), new float3(0.04f, 1.22f, 3.2f), 0.03f));
                    r.Add(Line(s + 0.02f, 0.18f, new float3(-0.12f, 1.10f, 0.9f), new float3(-0.04f, 1.18f, 3.2f), 0.03f));
                    r.Add(F.Warp(s, 0.16f, new float3(0, 1.2f, 2.4f), 0.9f));
                    r.Add(F.Sparks(s + 0.02f, 0.4f, 28, new float3(0, 1.2f, 2.6f), 11, 0.028f, 0.22f));
                    break;
                case "tham_vo_phong/A4":
                    Light(r, s, Thin(F.Slash(s - 0.04f, 0.24f, -180, 180, 0.8f, 2.8f, 9, 0, 1.1f, -7)));
                    r.Add(Thin(F.Slash(s + 0.06f, 0.28f, -140, 220, 0.8f, 2.9f, -12, 0, 1.25f)));
                    r.Add(F.Ring(s, 0.35f, 3.0f, 0.10f, 0.4f));
                    break;
                case "tham_vo_phong/A5":
                    r.Add(F.Star(s - 0.10f, 0.16f, new float3(0.1f, 2.6f, 0.1f), 0.7f));
                    r.Add(Thin(F.Slash(s - 0.03f, 0.34f, 125, -35, 0.7f, 3.5f, 90, 0, 1.2f)));
                    r.Add(Thin(F.Slash(s, 0.30f, 120, -35, 1.4f, 3.2f, 84, 0, 1.2f)));
                    r.Add(GroundCut(s + 0.03f, 0.9f, new float3(0, 0, 2.6f), 0, 2.4f));
                    r.Add(F.Sparks(s + 0.03f, 0.55f, 60, new float3(0, 0.2f, 2.8f), 10, 0.03f, 1.1f));
                    r.Add(Fx.Bui.Smoke(s + 0.04f, 0.8f, 10, new float3(0, 0.1f, 2.8f), 0.5f, 2.2f, 0.8f, 0.7f, 0.5f));
                    r.Add(F.Warp(s + 0.02f, 0.25f, new float3(0, 0.8f, 2.4f), 2.2f));
                    r.Light(s, 0.18f, new float3(0, 1, 2), Lamp * 3, 6).Shake(s + 0.02f, 0.2f, 0.35f);
                    break;
                case "tham_vo_phong/H":
                    r.Add(F.Gather(0, s, 32, new float3(0.3f, 1.15f, 0.7f), 1.6f, 0.018f));
                    r.Add(F.Star(s - 0.10f, 0.18f, new float3(0.2f, 1.2f, 0.9f), 0.9f));
                    r.Add(Line(s, 0.42f, new float3(0, 1.2f, 0.3f), new float3(0, 1.2f, 7.2f), 0.13f, 2.4f));
                    r.Add(Line(s + 0.05f, 0.75f, new float3(0, 1.2f, 0.3f), new float3(0, 1.2f, 7.0f), 0.022f, 1.2f));
                    r.Add(GroundCut(s + 0.02f, 1.1f, new float3(0, 0, 3.6f), 0, 3.4f));
                    for (int i = 0; i < 3; i++) r.Add(F.Warp(s + 0.015f * i, 0.24f, new float3(0, 1.2f, 1.8f + i * 1.9f), 0.8f + 0.25f * i, 0.08f));
                    r.Add(F.Sparks(s + 0.03f, 0.55f, 80, new float3(0, 1.2f, 5.6f), 16, 0.03f, 0.18f));
                    r.Light(s, 0.2f, new float3(0, 1.2f, 3), Lamp * 5, 8).Shake(s, 0.2f, 0.45f);
                    break;
                case "tham_vo_phong/E":
                    r.Add(F.Star(s - 0.12f, 0.2f, new float3(0.25f, 1.35f, 0.5f), 0.6f));
                    break;
                case "tham_vo_phong/E@target":
                {
                    var web = Web(0.06f, s + 0.02f, 30, 4.4f, 1.0f); web.P2 = new float4(0.10f, 0.25f, 0.97f, 3); web.Glow = 1.8f;
                    r.Add(web);
                    r.Add(F.Star(s, 0.16f, new float3(0, 1.1f, 0), 1.5f, 2.2f));
                    var cuts = F.Cuts(s + 0.05f, 0.42f, 14, new float3(0, 1.1f, 0), 2.1f, 0.25f, 0.06f, 0.9f); cuts.Glow = 2.2f;
                    r.Add(cuts);
                    r.Add(F.Warp(s + 0.04f, 0.28f, new float3(0, 1.1f, 0), 2.6f, 0.10f));
                    r.Add(F.Burst(s + 0.05f, 0.5f, 70, new float3(0, 1.1f, 0), 11, 0.028f, 1, 5));
                    r.Add(GoldDust(s + 0.12f, 1.3f, 90, 1.6f, 2.2f));
                    r.Add(GroundCut(s + 0.05f, 1.2f, 0, 35, 2.0f)).Add(GroundCut(s + 0.07f, 1.2f, 0, -50, 1.8f)).Add(GroundCut(s + 0.09f, 1.2f, 0, 100, 1.6f));
                    r.Light(s, 0.3f, new float3(0, 1.4f, 0), Lamp * 6, 9).Shake(s + 0.05f, 0.25f, 0.5f);
                    break;
                }
                case "tham_vo_phong/E_HOLD":
                    r.Add(Web(s - 0.05f, 2.6f, 26, 4.6f, 0));
                    r.Add(F.Circle(s - 0.12f, 1.4f, 4.8f, 0.03f, 6, 0.004f));
                    r.Add(F.Burst(s, 0.4f, 36, new float3(0, 1.1f, 0), 9, 0.022f, 1));
                    break;
                case "tham_vo_phong/Q": Ultimate(r, s); break;

                case "Kim/hit":
                    r.Add(F.Star(0, 0.12f, 0, 0.8f, 1.8f));
                    r.Add(F.Sparks(0, 0.38f, 34, 0, 12, 0.026f, 0.35f));
                    { var c = F.Cuts(0.01f, 0.22f, 2, 0, 0.9f, 0.05f, 0.04f, 0.6f); c.Glow = 1.8f; r.Add(c); }
                    r.Light(0, 0.1f, 0, Lamp * 2.5f, 4);
                    break;
                case "Kim/marker":     // Kiếm Ty treo lại: gần như vô hình, chỉ loé khi ánh sáng chạy dọc sợi
                {
                    var l = Line(0, 10f, new float3(-1.5f, 0.15f, 0), new float3(1.5f, 0.5f, 0), 0.016f, 1f);
                    l.Opacity = 0.30f; l.P2 = new float4(0.008f, 0, 0.9f, 1.6f); r.Add(l);
                    break;
                }
                case "Kim/marker_pop":
                {
                    var l = Line(0, 0.28f, new float3(-2.2f, 0.1f, 0), new float3(2.2f, 0.6f, 0), 0.07f, 2.2f); l.P2.x = 0; r.Add(l);
                    r.Add(F.Burst(0.02f, 0.45f, 14, new float3(0, 0.4f, 0), 4, 0.022f, 1, 4));
                    break;
                }
                default: return null;
            }
            if (mastery >= 1 && m != null && (id.EndsWith("A1") || id.EndsWith("A2") || id.EndsWith("A3") || id.EndsWith("A5")))
            {
                // Canh Kim Luyện Phong Quyết, bán thành: thêm một tia kiếm khí bay 4 m
                var qi = Thin(F.Slash(s + 0.02f, 0.34f, -48, 48, 0.9f, 1.6f, id.EndsWith("A5") ? 90 : 12, 0, 1.1f));
                qi.P1 = new float4(0.05f, 1.4f, 0.3f, 0); qi.PosTo = new float3(0, 0, 4f); qi.MoveEase = Ease.Out; qi.Glow = 1.8f;
                r.Add(qi);
            }
            if (mastery >= 2 && id == "Kim/hit")
            {
                // Đại thành: vết cắt trắng treo lại rồi nổ sau một giây
                var hang = F.Cuts(0.05f, 1.0f, 1, 0, 0.8f, 0, 0.022f, 0.6f); hang.P2 = new float4(0.05f, 0, 0.9f, 3); r.Add(hang);
                r.Add(F.Star(1.0f, 0.2f, 0, 1.2f, 2f)).Add(F.Burst(1.0f, 0.45f, 40, 0, 9, 0.026f, 1, 5));
            }
            return r;
        }

        static void Light(VfxRecipe r, float s, VfxLayer slash)
        {
            r.Add(F.Star(s - 0.08f, 0.12f, new float3(math.sign(slash.P0.x) * 0.7f, 1.3f, 0.5f), 0.35f));
            r.Add(slash);
            var echo = Thin(Fx.Kim.Slash(slash.Delay + 0.03f, slash.Life, math.degrees(slash.P0.x), math.degrees(slash.P0.y), slash.P0.z + 0.35f, slash.P0.w - 0.28f, slash.Euler.z, 0, slash.Pos.y + 0.03f, slash.Euler.x));
            echo.Glow = 0.7f; echo.Opacity = 0.6f; r.Add(echo);
            r.Add(F.Sparks(s + 0.01f, 0.3f, 12, new float3(0, 1.1f, 2.1f), 7, 0.02f, 0.7f));
            r.Light(s - 0.02f, 0.09f, new float3(0, 1.3f, 1.6f), Lamp * 1.4f, 4);
        }

        static VfxLayer GroundCut(float delay, float life, float3 pos, float yaw, float half)
        {
            var l = F.Crack(delay, life, pos, half, 0, 0.012f);
            l.P0.x = 4; l.P1 = new float4(0.03f, 0, 0, 0); l.Euler = new float3(0, yaw, 0); l.Glow = 1.5f; l.P2 = new float4(0.12f, 0.45f, 0, 0); return l;
        }

        static VfxLayer Web(float delay, float life, int count, float radius, float converge)
        {
            var l = F.Bolt(delay, life, 0, new float3(radius, 0.04f, converge), 0.022f, 0, count, 0, 0);
            l.P0 = new float4(radius, 0.04f, converge, 0); l.P1 = new float4(3, 0.022f, 0, 0); l.P2 = new float4(0.05f, 0.18f, 0.8f, 2.5f); l.Bounds = radius + 1; l.Name = "web"; return l;
        }

        static VfxLayer GoldDust(float delay, float life, int count, float radius, float height)
        {
            var l = F.Embers(delay, life, count, new float3(0, 0.3f, 0), radius, 0, 0.022f);
            l.P0 = new float4(5, radius, height, 0.35f); l.P1 = new float4(0.15f, 0, 0, 1); l.P2 = new float4(1.4f, 1.2f, 0.05f, 0.022f); return l;
        }

        static void Ultimate(VfxRecipe r, float s)
        {
            const float R = 12f;
            r.Screen(new VfxScreen { Delay = 0.05f, Life = s + 0.18f, FadeIn = 0.25f, FadeOut = 0.05f, Dim = 0.72f, Desaturate = 0.15f });
            var seal = F.Circle(0.05f, s + 0.15f, R, 0.02f, 8, 0.0014f); seal.Opacity = 0.32f; seal.Glow = 0.8f; r.Add(seal);
            // Ba lớp sợi đan dần, lớp sau dày hơn lớp trước
            var a = Web(0.10f, s - 0.12f, 90, R * 0.55f, 0); a.P2 = new float4(0.10f, 0.6f, 0.985f, 2.5f); a.P1.y = 0.018f;
            var b = Web(0.22f, s - 0.24f, 250, R * 0.8f, 0); b.P2 = a.P2; b.P1.y = 0.022f; b.Order = 23;
            var c = Web(0.34f, s - 0.36f, 380, R, 0); c.P2 = a.P2; c.P1.y = 0.026f; c.Order = 22; c.MinMastery = 0; c.Glow = 1.2f;
            r.Add(a).Add(b).Add(c);
            r.Add(F.Gather(0.1f, s - 0.15f, 220, new float3(0, 1.2f, 0), 5f, 0.018f));
            // Búng tay: sợi biến mất cùng lúc, im lặng 6 khung hình
            r.Add(F.Star(s - 0.02f, 0.16f, new float3(0.35f, 1.45f, 0.25f), 0.8f, 2f));
            float hit = s + 0.10f;
            r.Screen(new VfxScreen { Delay = hit, Life = 0.30f, FadeOut = 0.26f, Flash = 0.9f, Contrast = 0.35f });
            var k1 = F.Cuts(hit, 0.50f, 90, new float3(0, 1.8f, 0), 4.2f, 7.5f, 0.07f, 0.35f); k1.Glow = 2.6f; k1.P2 = new float4(0.06f, 0.45f, 0.5f, 3);
            var k2 = F.Cuts(hit + 0.12f, 0.65f, 90, new float3(0, 2.4f, 0), 6.5f, 6f, 0.05f, 0.3f); k2.Glow = 2.2f; k2.P2 = new float4(0.05f, 0.5f, 0.45f, 3); k2.Order = 32;
            r.Add(k1).Add(k2);
            for (int i = 0; i < 12; i++)
            {
                float an = i * 2.399f, d = 2.2f + (i * 1.7f) % 7.5f;
                r.Add(GroundCut(hit + 0.02f * i, 2.0f, new float3(math.sin(an) * d, 0.002f * i, math.cos(an) * d), i * 47f, 2.2f + (i % 3)));
            }
            r.Add(F.Ring(hit, 0.6f, R, 0.12f, 0.3f)).Add(F.Warp(hit, 0.45f, new float3(0, 1.5f, 0), 9f, 0.14f));
            r.Add(F.Debris(hit + 0.02f, 2.2f, 60, 0, VfxMesh.Rock, 1, 9f, 6.5f, 2.2f, 0.26f, Steel * 0.5f));
            r.Add(F.Burst(hit, 0.7f, 420, new float3(0, 1.4f, 0), 20, 0.034f, 1, 7));
            r.Add(GoldDust(hit + 0.15f, 2.6f, 620, R * 0.85f, 6f));
            r.Add(Fx.Bui.Smoke(hit + 0.05f, 1.8f, 60, new float3(0, 0.2f, 0), 8f, 1.6f, 0.7f, 1.6f, 0.45f));
            r.Light(0.1f, s, new float3(0, 3, 0), F.Body * 1.6f, 14).Light(hit, 0.45f, new float3(0, 3, 0), Lamp * 9, 20);
            r.Shake(hit, 0.55f, 0.9f);
        }
    }
}
