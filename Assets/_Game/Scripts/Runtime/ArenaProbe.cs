using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Text;
using UnityEngine;

namespace TuTien.Arena
{
    /// Tự diễn mọi chiêu để chụp ảnh và đo thời gian khung hình. Chỉ thức dậy khi chạy với tham số -sanThuDo <thư mục ra>. Thêm -chiChup thì bỏ phần đo.
    [DefaultExecutionOrder(-100)]
    public sealed class ArenaProbe : MonoBehaviour
    {
        static string output; static bool picturesOnly;
        ArenaBootstrap arena; int errors; readonly StringBuilder csv = new StringBuilder("nhanVat,he,chieu,mau,nenGpu,gpuTrungVi,gpuP95,gpuMax,cpuTrungVi,cpuP95,hatMax,lenhVeMax\n");
        readonly FrameTiming[] timing = new FrameTiming[1];

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot()
        {
            var args = System.Environment.GetCommandLineArgs(); int i = System.Array.IndexOf(args, "-sanThuDo");
            if (i < 0 || i + 1 >= args.Length) return;
            output = args[i + 1]; picturesOnly = System.Array.IndexOf(args, "-chiChup") >= 0; Directory.CreateDirectory(output); new GameObject("Đo tự động").AddComponent<ArenaProbe>();
        }

        void OnEnable() => Application.logMessageReceived += Count;
        void OnDisable() => Application.logMessageReceived -= Count;
        void Count(string msg, string stack, LogType t) { if (t != LogType.Log && t != LogType.Warning) errors++; }

        IEnumerator Start()
        {
            arena = FindFirstObjectByType<ArenaBootstrap>(); var hud = arena.GetComponent<ArenaHud>();
            Application.runInBackground = true; QualitySettings.vSyncCount = 0; Application.targetFrameRate = -1;
            Debug.Log("[Do] " + SystemInfo.graphicsDeviceName + ", " + SystemInfo.graphicsDeviceType + ", " + Screen.width + "x" + Screen.height + ", mức " + QualitySettings.names[QualitySettings.GetQualityLevel()]);
            for (int i = 0; i < 60; i++) yield return null;
            if (!Application.isEditor) yield return Shoot("bang-dieu-khien.png");
            hud.enabled = false;
            for (int c = 0; c < arena.Roster.Count; c++)
            {
                arena.Select(c); var def = arena.Roster[c]; var ids = new List<string>();
                foreach (var m in def.light) ids.Add(m.id); foreach (var m in def.moves) ids.Add(m.id);
                if (!Application.isEditor) foreach (string id in ids) yield return Pictures(c, id);
                arena.Paused = false; arena.SetCameraYaw(0f);
                if (!picturesOnly) foreach (string id in ids) yield return Measure(c, id);
            }
            if (!picturesOnly) File.WriteAllText(Path.Combine(output, Application.isEditor ? "do-editor.csv" : "do.csv"), csv.ToString(), new UTF8Encoding(true));
            Debug.Log("[Do] XONG, lỗi trong Console: " + errors);
#if UNITY_EDITOR
            UnityEditor.EditorApplication.Exit(errors == 0 ? 0 : 1);
#else
            Application.Quit(errors == 0 ? 0 : 1);
#endif
        }

        /// Đặt sân về trạng thái đầu, chưa ra chiêu.
        void Prepare(int c, string id)
        {
            arena.ResetAll(); arena.Select(c); arena.PlaceForCombo();
            // Lôi: Quy Sao chỉ nổ khi bia đã mang Lôi Chủng
            if (arena.Roster[c].element == "Lôi" && (id == "H" || id == "Q")) foreach (var d in arena.Dummies) { d.Seeds = 2; d.SeedLeft = 10f; }
        }

        IEnumerator Pictures(int c, string id)
        {
            arena.Paused = true; Prepare(c, id); arena.SetCameraYaw(-38f); var m = arena.Roster[c].Find(id);
            for (int i = 0; i < 45; i++) yield return null;         // máy quay về chỗ cũ
            arena.Player.Buffer(id);
            float s = m.startup, a = m.active; int k = 0; float[] at = { s * 0.6f, s + 1, s + a * 0.5f + 2, s + a + 4, s + a + 14, s + a + 30 };
            for (int f = 0; f < 600 && k < at.Length; f++)
            {
                float before = arena.Clock; arena.StepFrame(); yield return null;
                frames = f == 0 ? 0 : frames; if (arena.Clock > before) frames++;
                if (frames >= at[k]) { yield return Shoot(arena.Roster[c].id + "_" + id + "_" + k + ".png"); k++; }
            }
        }
        int frames;

        IEnumerator Shoot(string name)
        {
            yield return new WaitForEndOfFrame();
            var t = ScreenCapture.CaptureScreenshotAsTexture(); File.WriteAllBytes(Path.Combine(output, name), t.EncodeToPNG()); Destroy(t);
        }

        IEnumerator Measure(int c, string id)
        {
            arena.ResetAll(); var idle = new List<float>(); var gpu = new List<float>(); var cpu = new List<float>(); int hat = 0, ve = 0;
            for (float t = 0; t < 0.8f; t += Time.unscaledDeltaTime) { yield return null; if (t > 0.3f) Sample(idle, null); }
            Prepare(c, id); arena.Player.Buffer(id); float span = arena.Roster[c].Find(id).Total + 0.8f;
            for (float t = 0; t < span; t += Time.unscaledDeltaTime) { yield return null; Sample(gpu, cpu); hat = Mathf.Max(hat, arena.Vfx.Particles); ve = Mathf.Max(ve, arena.Vfx.DrawCalls); }
            string F(float v) => v.ToString("0.00", System.Globalization.CultureInfo.InvariantCulture);
            var d = arena.Roster[c];
            csv.Append(d.id + "," + d.element + "," + id + "," + gpu.Count + "," + F(At(idle, 0.5f)) + "," + F(At(gpu, 0.5f)) + "," + F(At(gpu, 0.95f)) + "," + F(At(gpu, 1f)) + "," + F(At(cpu, 0.5f)) + "," + F(At(cpu, 0.95f)) + "," + hat + "," + ve + "\n");
        }

        void Sample(List<float> gpu, List<float> cpu)
        {
            FrameTimingManager.CaptureFrameTimings(); if (FrameTimingManager.GetLatestTimings(1, timing) == 0) return;
            if (timing[0].gpuFrameTime > 0) gpu.Add((float)timing[0].gpuFrameTime);
            cpu?.Add((float)(timing[0].cpuMainThreadFrameTime + timing[0].cpuRenderThreadFrameTime));
        }

        static float At(List<float> v, float q) { if (v.Count == 0) return -1f; v.Sort(); return v[Mathf.Clamp(Mathf.CeilToInt(q * v.Count) - 1, 0, v.Count - 1)]; }
    }
}
