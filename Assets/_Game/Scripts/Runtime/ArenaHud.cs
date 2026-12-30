using TuTien.Combat;
using UnityEngine;

namespace TuTien.Arena
{
    /// Bảng điều chỉnh của sân thử. Dùng IMGUI vì đây là công cụ nội bộ, giao diện game thật sẽ làm riêng.
    [RequireComponent(typeof(ArenaBootstrap))]
    public sealed class ArenaHud : MonoBehaviour
    {
        static readonly string[] MasteryNames = { "Sơ thành", "Bán thành", "Đại thành" };
        static readonly string[] Marks = { "", "Kim", "Mộc", "Thuỷ", "Hoả", "Thổ" };
        static readonly string[] MarkLabels = { "Xoá", "Kim", "Mộc", "Thuỷ", "Hoả", "Thổ" };
        static readonly string[] QualityNames = { "Cao", "Vừa", "Thấp" };
        static readonly float[] QualityValues = { 1f, 0.5f, 0.25f };

        ArenaBootstrap arena; GUIStyle label, small, title, number, center, wrap; bool visible = true;
        float fpsAvg = 60f, cpuMs, gpuMs; readonly FrameTiming[] timing = new FrameTiming[1];

        void Awake() => arena = GetComponent<ArenaBootstrap>();

        void Update()
        {
            if (ArenaInput.HudToggle) visible = !visible;
            fpsAvg = Mathf.Lerp(fpsAvg, 1f / Mathf.Max(Time.unscaledDeltaTime, 1e-4f), 0.05f);
            FrameTimingManager.CaptureFrameTimings();
            if (FrameTimingManager.GetLatestTimings(1, timing) > 0) { cpuMs = Mathf.Lerp(cpuMs, (float)timing[0].cpuFrameTime, 0.1f); gpuMs = Mathf.Lerp(gpuMs, (float)timing[0].gpuFrameTime, 0.1f); }
        }

        void Styles()
        {
            if (label != null) return;
            label = new GUIStyle(GUI.skin.label) { fontSize = 13, wordWrap = true }; small = new GUIStyle(label) { fontSize = 11 }; small.normal.textColor = new Color(0.75f, 0.78f, 0.85f);
            title = new GUIStyle(label) { fontSize = 17, fontStyle = FontStyle.Bold }; number = new GUIStyle(label) { fontSize = 19, fontStyle = FontStyle.Bold, alignment = TextAnchor.MiddleCenter, wordWrap = false }; center = new GUIStyle(label) { alignment = TextAnchor.MiddleCenter }; wrap = new GUIStyle(GUI.skin.button) { fontSize = 12, wordWrap = true };
        }

        void OnGUI()
        {
            if (arena.Player == null) return;
            Styles();
            float k = Mathf.Max(1f, Screen.height / 900f); GUI.matrix = Matrix4x4.Scale(new Vector3(k, k, 1)); float w = Screen.width / k, h = Screen.height / k;
            DrawWorld(k);
            if (!visible) return;
            LeftPanel(h); RightPanel(w); SkillBar(w, h);
            if (arena.NoticeLeft > 0f) GUI.Label(new Rect(w / 2 - 200, h * 0.2f, 400, 30), arena.NoticeText, center);
        }

        void DrawWorld(float k)
        {
            var cam = Camera.main; if (cam == null) return;
            foreach (var n in arena.Numbers)
            {
                Vector3 s = cam.WorldToScreenPoint(n.Pos); if (s.z < 0) continue;
                float a = Mathf.Clamp01((0.9f - n.Age) * 3f); number.fontSize = n.Big ? 25 : 18; var r = new Rect(s.x / k - 80, (Screen.height - s.y) / k - 15, 160, 32);
                number.normal.textColor = new Color(0, 0, 0, a * 0.8f); r.x += 1.5f; r.y += 1.5f; GUI.Label(r, n.Text, number); r.x -= 1.5f; r.y -= 1.5f;
                var c = n.Color; c.a = a; number.normal.textColor = c; GUI.Label(r, n.Text, number);
            }
            if (!visible) return;
            foreach (var d in arena.Dummies)
            {
                Vector3 s = cam.WorldToScreenPoint(d.Pos + Vector3.up * 2.0f); if (s.z < 0) continue;
                float x = s.x / k - 35, y = (Screen.height - s.y) / k; Bar(new Rect(x, y, 70, 5), d.Broken > 0 ? 1f : d.Poise / arena.Design.rules.poise.max, d.Broken > 0 ? new Color(1f, 0.8f, 0.3f) : new Color(0.8f, 0.8f, 0.85f));
                string t = d.Mark.Length > 0 ? "Ấn " + d.Mark : ""; if (d.Seeds > 0) t += (t.Length > 0 ? ", " : "") + "Lôi Chủng " + d.Seeds;
                if (t.Length > 0) GUI.Label(new Rect(x - 40, y - 20, 150, 20), t, center);
            }
        }

        static void Bar(Rect r, float v, Color c)
        {
            var old = GUI.color; GUI.color = new Color(0, 0, 0, 0.55f); GUI.DrawTexture(r, Texture2D.whiteTexture); GUI.color = c; r.width *= Mathf.Clamp01(v); GUI.DrawTexture(r, Texture2D.whiteTexture); GUI.color = old;
        }

        void LeftPanel(float h)
        {
            GUILayout.BeginArea(new Rect(12, 12, 290, h - 24), GUI.skin.box);
            var p = arena.Player; GUILayout.Label(p.Def.name, title); GUILayout.Label("Hệ " + p.Def.element + ". " + p.Def.role, label); GUILayout.Label(p.Def.mechanic, small);
            GUILayout.Space(4); GUILayout.BeginHorizontal();
            for (int i = 0; i < arena.Roster.Count; i++) if (GUILayout.Button((i + 1) + ". " + arena.Roster[i].element)) arena.Select(i);
            GUILayout.EndHorizontal();
            GUILayout.Label("Thông thạo công pháp", label); arena.Mastery = GUILayout.Toolbar(arena.Mastery, MasteryNames);
            GUILayout.Label("Tự diễn combo (phím 4, 5, 6)", label); GUILayout.BeginHorizontal();
            for (int i = 0; i < p.Def.combos.Length; i++) if (GUILayout.Button(p.Def.combos[i].name)) arena.PlayCombo(i);
            GUILayout.EndHorizontal();
            GUILayout.Label("Xem từng chiêu", label); GUILayout.BeginHorizontal(); int n = 0;
            foreach (var m in p.Def.light) { if (GUILayout.Button(m.id)) p.Buffer(m.id); n++; }
            GUILayout.EndHorizontal(); GUILayout.BeginHorizontal();
            foreach (var m in p.Def.moves) if (GUILayout.Button(m.name, wrap, GUILayout.Width(272f / p.Def.moves.Length), GUILayout.Height(38))) p.Buffer(m.id);
            GUILayout.EndHorizontal();
            GUILayout.Label("Ấn có sẵn trên bia, để thử phản ứng", label); int mk = GUILayout.SelectionGrid(-1, MarkLabels, 6); if (mk >= 0) arena.MarkAll(Marks[mk]);
            GUILayout.Label("Số bia", label); int dm = GUILayout.SelectionGrid(-1, new[] { "0", "1", "3", "8" }, 4); if (dm >= 0) arena.SetDummies(new[] { 0, 1, 3, 8 }[dm]);
            GUILayout.Label("Mật độ hạt", label); int q = System.Array.IndexOf(QualityValues, arena.Vfx.Density); int nq = GUILayout.Toolbar(q, QualityNames); if (nq != q && nq >= 0) arena.Vfx.Density = QualityValues[nq];
            GUILayout.Label("Tốc độ " + arena.Speed.ToString("0.00") + (arena.Paused ? ", đang dừng" : ""), label); arena.Speed = GUILayout.HorizontalSlider(arena.Speed, 0.05f, 2f);
            arena.FreeCast = GUILayout.Toggle(arena.FreeCast, " Bỏ hồi chiêu và tiêu hao");
            GUILayout.Space(4);
            GUILayout.Label("WASD chạy, Space lướt, J hoặc chuột trái đánh, giữ để ra đòn nặng (hoặc F), E, giữ E, Q\nTab khoá chuột, chuột phải xoay máy quay, lăn để kéo xa\nP dừng, O từng khung hình, [ ] tốc độ, R làm lại, F12 chụp, F1 ẩn bảng", small);
            GUILayout.EndArea();
        }

        void RightPanel(float w)
        {
            GUILayout.BeginArea(new Rect(w - 222, 12, 210, 178), GUI.skin.box);
            GUILayout.Label(fpsAvg.ToString("0") + " khung hình/giây", title);
            GUILayout.Label("CPU " + cpuMs.ToString("0.0") + " ms, GPU " + (gpuMs > 0 ? gpuMs.ToString("0.0") + " ms" : "chưa đo được"), label);
            GUILayout.Label("Lệnh vẽ VFX " + arena.Vfx.DrawCalls + ", hạt " + arena.Vfx.Particles, label);
            float dps = arena.CombatTime > 0.2f ? arena.DamageTotal / arena.CombatTime : 0;
            GUILayout.Label("Tổng sát thương " + arena.DamageTotal.ToString("0") + "\nMỗi giây " + dps.ToString("0") + "\nSố đòn trúng " + arena.HitCount, label);
            GUILayout.EndArea();
        }

        void SkillBar(float w, float h)
        {
            var p = arena.Player; var r = arena.Design.rules; float x = w / 2 - 170, y = h - 74;
            Bar(new Rect(x, y, 340, 7), p.LinhLuc / r.linhLuc.@base, new Color(0.35f, 0.75f, 1f)); Bar(new Rect(x, y + 10, 340, 5), p.KhiThe / r.khiThe.max, new Color(1f, 0.8f, 0.35f));
            string mech = p.Def.element == "Kim" ? "Kiếm Ty " + p.ThreadCount + "/12" : p.Def.element == "Hoả" ? "Hoả Hầu " + new[] { "đỏ", "vàng", "trắng" }[p.HoaHau] : "";
            GUI.Label(new Rect(x, y + 17, 340, 20), "Linh lực " + p.LinhLuc.ToString("0") + "   Khí thế " + p.KhiThe.ToString("0") + "   " + mech, center);
            string mv = p.Move == null ? "" : p.Move.id + " " + p.Move.Label + ", khung hình " + Mathf.FloorToInt(p.MoveTime * 60f) + "/" + (p.Move.startup + p.Move.active + p.Move.recovery) + (p.MoveTime >= p.Move.Cancel ? ", nối được" : "");
            GUI.Label(new Rect(x - 60, y + 36, 460, 20), mv, center);
        }
    }
}
