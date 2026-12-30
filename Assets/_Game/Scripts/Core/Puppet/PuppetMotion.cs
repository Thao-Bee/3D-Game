using TuTien.Combat;
using Unity.Mathematics;

namespace TuTien.Puppet
{
    public enum Swing { Idle, SweepR, SweepL, Thrust, Spin, Overhead, Uppercut, Cross, Cast, Sheathe, Dash, Plunge, Call }

    /// Chuyển động tính bằng công thức từ khung hình của chiêu, nên luôn khớp với VFX và vùng đánh.
    public static class PuppetMotion
    {
        static Pose P() => new Pose();

        static readonly Pose Guard = P().At(0, -0.05f, 0).Set(Joint.Hips, 0, 25).Set(Joint.Spine, 6, -18).Set(Joint.Head, -4, -8)
            .Set(Joint.ArmR, -28, 0, 14).Set(Joint.ForeR, -62).Set(Joint.HandR, 30).Set(Joint.ArmL, 10, 0, -16).Set(Joint.ForeL, -38)
            .Set(Joint.LegR, 14, 0, 6).Set(Joint.ShinR, 16).Set(Joint.LegL, -18, 0, -6).Set(Joint.ShinL, 22);
        static readonly Pose WindL = P().At(0, -0.12f, -0.06f).Set(Joint.Hips, 0, -35).Set(Joint.Spine, 10, -48).Set(Joint.Head, 0, 55)
            .Set(Joint.ArmR, -78, -62, 0).Set(Joint.ForeR, -50).Set(Joint.HandR, 45, 0, 0).Set(Joint.ArmL, -10, 0, -30).Set(Joint.ForeL, -60)
            .Set(Joint.LegR, -26, 0, 4).Set(Joint.ShinR, 40).Set(Joint.LegL, 22, 0, -8).Set(Joint.ShinL, 24);
        static readonly Pose EndR = P().At(0, -0.14f, 0.12f).Set(Joint.Hips, 0, 32).Set(Joint.Spine, 12, 42).Set(Joint.Head, 0, -45)
            .Set(Joint.ArmR, -84, 48, 0).Set(Joint.ForeR, -8).Set(Joint.HandR, 78).Set(Joint.ArmL, 22, 0, -42).Set(Joint.ForeL, -30)
            .Set(Joint.LegR, 26, 0, 6).Set(Joint.ShinR, 20).Set(Joint.LegL, -34, 0, -6).Set(Joint.ShinL, 42);
        static readonly Pose BackThrust = P().At(0, -0.14f, -0.12f).Set(Joint.Hips, 0, 55).Set(Joint.Spine, 4, 20).Set(Joint.Head, 0, -65)
            .Set(Joint.ArmR, 42, 0, 12).Set(Joint.ForeR, -112).Set(Joint.HandR, 70).Set(Joint.ArmL, -72, 20, -8).Set(Joint.ForeL, -20)
            .Set(Joint.LegR, 20, 0, 6).Set(Joint.ShinR, 36).Set(Joint.LegL, -28, 0, -6).Set(Joint.ShinL, 22);
        static readonly Pose FrontThrust = P().At(0, -0.22f, 0.34f).Set(Joint.Hips, 6, -30).Set(Joint.Spine, 12, -28).Set(Joint.Head, -10, 50)
            .Set(Joint.ArmR, -92, 44, 0).Set(Joint.ForeR, -4).Set(Joint.HandR, 92).Set(Joint.ArmL, 38, 0, -28).Set(Joint.ForeL, -24)
            .Set(Joint.LegR, -58, 0, 4).Set(Joint.ShinR, 56).Set(Joint.LegL, 42, 0, -4).Set(Joint.ShinL, 14);
        static readonly Pose High = P().At(0, 0.02f, -0.06f).Set(Joint.Hips, -6, 8).Set(Joint.Spine, -16, 6).Set(Joint.Head, -6)
            .Set(Joint.ArmR, -192, 0, -6).Set(Joint.ForeR, -40).Set(Joint.HandR, 40).Set(Joint.ArmL, -178, 0, 10).Set(Joint.ForeL, -48)
            .Set(Joint.LegR, 12, 0, 5).Set(Joint.ShinR, 12).Set(Joint.LegL, -22, 0, -5).Set(Joint.ShinL, 30);
        static readonly Pose Low = P().At(0, -0.30f, 0.22f).Set(Joint.Hips, 14, 0).Set(Joint.Spine, 34, 0).Set(Joint.Head, -30)
            .Set(Joint.ArmR, -74, 0, -8).Set(Joint.ForeR, -6).Set(Joint.HandR, 62).Set(Joint.ArmL, -62, 0, 8).Set(Joint.ForeL, -14)
            .Set(Joint.LegR, 24, 0, 6).Set(Joint.ShinR, 46).Set(Joint.LegL, -66, 0, -6).Set(Joint.ShinL, 76);
        static readonly Pose LowBack = P().At(0, -0.26f, -0.04f).Set(Joint.Hips, 8, 30).Set(Joint.Spine, 24, 22).Set(Joint.Head, -18, -40)
            .Set(Joint.ArmR, 24, 0, 16).Set(Joint.ForeR, -22).Set(Joint.HandR, 40).Set(Joint.ArmL, -40, 0, -14).Set(Joint.ForeL, -50)
            .Set(Joint.LegR, 6, 0, 8).Set(Joint.ShinR, 52).Set(Joint.LegL, -52, 0, -8).Set(Joint.ShinL, 56);
        static readonly Pose Calm = P().At(0, 0, 0).Set(Joint.Hips, 0, 0).Set(Joint.Spine, -4).Set(Joint.Head, 6)
            .Set(Joint.ArmR, -58, -20, 6).Set(Joint.ForeR, -78).Set(Joint.HandR, 35).Set(Joint.ArmL, -52, 24, -6).Set(Joint.ForeL, -84)
            .Set(Joint.LegR, 2, 0, 3).Set(Joint.ShinR, 4).Set(Joint.LegL, -4, 0, -3).Set(Joint.ShinL, 6);
        static readonly Pose Snap = P().At(0, 0.01f, 0).Set(Joint.Hips, 0, 60).Set(Joint.Spine, -6, 30).Set(Joint.Head, 8, 18)
            .Set(Joint.ArmR, -96, 26, 0).Set(Joint.ForeR, -58).Set(Joint.HandR, 30).Set(Joint.ArmL, 16, 0, -10).Set(Joint.ForeL, -20)
            .Set(Joint.LegR, 6, 0, 3).Set(Joint.ShinR, 4).Set(Joint.LegL, -8, 0, -3).Set(Joint.ShinL, 8);
        static readonly Pose Raise = P().At(0, 0.03f, 0).Set(Joint.Hips, -4, 0).Set(Joint.Spine, -12).Set(Joint.Head, -24)
            .Set(Joint.ArmR, -172, 0, -10).Set(Joint.ForeR, -10).Set(Joint.HandR, -72).Set(Joint.ArmL, 14, 0, -34).Set(Joint.ForeL, -26)
            .Set(Joint.LegR, 8, 0, 8).Set(Joint.ShinR, 6).Set(Joint.LegL, -12, 0, -8).Set(Joint.ShinL, 14);
        static readonly Pose Sheath = P().At(0, -0.03f, 0).Set(Joint.Hips, 0, 24).Set(Joint.Spine, 4, -34).Set(Joint.Head, 4, 12)
            .Set(Joint.ArmR, -42, -58, 0).Set(Joint.ForeR, -72).Set(Joint.HandR, 150).Set(Joint.ArmL, 6, 0, -16).Set(Joint.ForeL, -64)
            .Set(Joint.LegR, 10, 0, 4).Set(Joint.ShinR, 8).Set(Joint.LegL, -12, 0, -4).Set(Joint.ShinL, 14);
        static readonly Pose RunA = P().At(0, -0.05f, 0).Set(Joint.Hips, 10).Set(Joint.Spine, 12).Set(Joint.Head, -14)
            .Set(Joint.ArmR, 34, 0, 10).Set(Joint.ForeR, -54).Set(Joint.HandR, 20).Set(Joint.ArmL, -42, 0, -8).Set(Joint.ForeL, -70)
            .Set(Joint.LegR, -52).Set(Joint.ShinR, 46).Set(Joint.LegL, 34).Set(Joint.ShinL, 48);
        static readonly Pose RunB = P().At(0, -0.05f, 0).Set(Joint.Hips, 10).Set(Joint.Spine, 12).Set(Joint.Head, -14)
            .Set(Joint.ArmR, -34, 0, 10).Set(Joint.ForeR, -60).Set(Joint.HandR, 30).Set(Joint.ArmL, 38, 0, -8).Set(Joint.ForeL, -50)
            .Set(Joint.LegR, 34).Set(Joint.ShinR, 48).Set(Joint.LegL, -52).Set(Joint.ShinL, 46);
        static readonly Pose Hurt = P().At(0, -0.08f, -0.10f).Set(Joint.Hips, -14).Set(Joint.Spine, -22, 10).Set(Joint.Head, 20)
            .Set(Joint.ArmR, -36, 0, 34).Set(Joint.ForeR, -30).Set(Joint.ArmL, -42, 0, -36).Set(Joint.ForeL, -34)
            .Set(Joint.LegR, -12, 0, 6).Set(Joint.ShinR, 26).Set(Joint.LegL, 14, 0, -6).Set(Joint.ShinL, 20);
        static readonly Pose Kneel = P().At(0, -0.44f, 0).Set(Joint.Hips, 12).Set(Joint.Spine, 30).Set(Joint.Head, 24)
            .Set(Joint.ArmR, -22, 0, 10).Set(Joint.ForeR, -10).Set(Joint.ArmL, -26, 0, -10).Set(Joint.ForeL, -12)
            .Set(Joint.LegR, 6, 0, 6).Set(Joint.ShinR, 88).Set(Joint.LegL, -84, 0, -6).Set(Joint.ShinL, 80);

        public static Swing Classify(string character, MoveDef m)
        {
            if (m.id == "Q") return character == "tham_vo_phong" ? Swing.Cast : Swing.Call;
            if (character == "luc_kinh_trap" && m.id == "H") return Swing.Sheathe;
            string s = (m.motion + " " + m.shape).ToLowerInvariant();
            if (s.Contains("nhảy bổ") || m.name == "Lạc Nhật") return Swing.Plunge;
            if (s.Contains("bổ") || s.Contains("đập") || s.Contains("xuống")) return Swing.Overhead;
            if (s.Contains("hất") || s.Contains("cung lên")) return Swing.Uppercut;
            if (s.Contains("chéo") || s.Contains("chữ x")) return Swing.Cross;
            if (s.Contains("lao") || s.Contains("lướt chém") || m.name == "Nhất Thiểm") return Swing.Dash;
            if (s.Contains("xoay") || s.Contains("vòng 360")) return Swing.Spin;
            if (s.Contains("đâm") || s.Contains("đường thẳng")) return Swing.Thrust;
            if (m.id.StartsWith("E")) return Swing.Cast;
            return s.Contains("ngược") || s.Contains("phải") ? Swing.SweepL : Swing.SweepR;
        }

        static readonly Pose tmpA = P(), tmpB = P();

        static void Keys(Pose o, float t, float t1, Pose a, float t2, Pose b, float t3, float end)
        {
            if (t < t1) o.Lerp(Guard, a, Smooth(t / math.max(t1, 1e-3f)));
            else if (t < t2) o.Copy(a);
            else if (t < t3) { float k = (t - t2) / math.max(t3 - t2, 1e-3f); o.Lerp(a, b, 1 - (1 - k) * (1 - k)); }
            else { float hold = t3 + (end - t3) * 0.35f; o.Lerp(b, Guard, Smooth((t - hold) / math.max(end - hold, 1e-3f))); }
        }

        static float Smooth(float x) { x = math.saturate(x); return x * x * (3 - 2 * x); }

        /// yaw: góc xoay thêm của cả người (độ). lift: nhấc khỏi mặt đất (m).
        public static void Attack(Pose o, Swing kind, MoveDef m, float t, out float yaw, out float lift)
        {
            yaw = 0; lift = 0;
            float s = m.Startup, a = m.Active, end = m.Total, w = s * 0.55f, hit = s + math.max(a, 0.05f);
            switch (kind)
            {
                case Swing.SweepR: Keys(o, t, w, WindL, s - 0.04f, EndR, hit, end); break;
                case Swing.SweepL: Keys(o, t, w, EndR, s - 0.04f, WindL, hit, end); break;
                case Swing.Thrust:
                    if (m.hits > 1 && t > s && t < s + a) { float k = math.frac((t - s) / a * m.hits); o.Lerp(BackThrust, FrontThrust, math.sin(k * math.PI)); }
                    else Keys(o, t, w, BackThrust, s - 0.04f, FrontThrust, hit, end);
                    break;
                case Swing.Spin: Keys(o, t, w, WindL, s - 0.04f, EndR, hit + 0.05f, end); yaw = 360f * (m.hits > 1 ? 2 : 1) * Smooth((t - s + 0.06f) / (a + 0.16f)); break;
                case Swing.Overhead: Keys(o, t, w, High, s - 0.04f, Low, hit, end); break;
                case Swing.Uppercut: Keys(o, t, w, LowBack, s - 0.04f, High, hit, end); lift = 0.35f * math.sin(math.saturate((t - s) / 0.4f) * math.PI); break;
                case Swing.Cross:
                    if (t < s + a * 0.5f) Keys(o, t, w, WindL, s - 0.03f, EndR, s + a * 0.5f, end); else Keys(o, t, 0, EndR, s + a * 0.5f, WindL, hit, end);
                    break;
                case Swing.Cast: Keys(o, t, w * 0.6f, Calm, s - 0.06f, Snap, s + 0.04f, end); break;
                case Swing.Sheathe: Keys(o, t, s * 0.35f, EndR, s * 0.4f, Sheath, s - 0.05f, end); break;
                case Swing.Dash: Keys(o, t, w, LowBack, s - 0.02f, FrontThrust, s + 0.05f, end); break;
                case Swing.Plunge: Keys(o, t, w, High, s - 0.05f, Low, s + 0.02f, end); lift = 3.4f * (t < s - 0.05f ? Smooth(t / math.max(s - 0.05f, 0.01f)) : 1 - math.saturate((t - s + 0.05f) / 0.06f)); break;
                case Swing.Call:
                    Keys(o, t, s * 0.3f, Raise, s - 0.05f, Raise, s + a * 0.6f, end); lift = HoverLift(t, s, a); break;
                default: o.Copy(Guard); break;
            }
        }

        static float HoverLift(float t, float s, float a) => 0.25f * Smooth(t / math.max(s * 0.6f, 0.01f)) * (1 - Smooth((t - s - a * 0.4f) / 0.3f));

        public static void Idle(Pose o, float time)
        {
            o.Copy(Guard); float b = math.sin(time * 2.1f);
            o.Root.y += b * 0.008f; o.E[(int)Joint.Spine].x += b * 1.2f; o.E[(int)Joint.ArmR].x += b * 1.5f; o.E[(int)Joint.ArmL].x -= b * 1.5f;
        }

        public static void Stand(Pose o, float time)
        {
            for (int i = 0; i < o.E.Length; i++) o.E[i] = 0; o.Root = 0; float b = math.sin(time * 1.7f);
            o.Set(Joint.ArmR, 2 + b, 0, 9).Set(Joint.ArmL, 2 - b, 0, -9).Set(Joint.ForeR, -10).Set(Joint.ForeL, -10).Set(Joint.LegR, 0, 0, 3).Set(Joint.LegL, 0, 0, -3).Set(Joint.Spine, b);
        }

        /// phase: pha chạy (vòng). amount: 0 đứng, 1 chạy hết tốc.
        public static void Run(Pose o, float phase, float amount, float time)
        {
            Idle(tmpA, time); tmpB.Lerp(RunA, RunB, 0.5f + 0.5f * math.sin(phase * math.PI * 2)); tmpB.Root.y += 0.04f * math.abs(math.cos(phase * math.PI * 2));
            o.Lerp(tmpA, tmpB, math.saturate(amount));
        }

        /// flinch 0..1 giật lùi, broken 0..1 quỵ vì bị phá thế.
        public static void React(Pose o, float time, float flinch, float broken)
        {
            Stand(tmpA, time); tmpB.Lerp(tmpA, Kneel, Smooth(broken)); o.Lerp(tmpB, Hurt, math.saturate(flinch));
        }
    }
}
