// Dựng danh sách lệnh vẽ của một chiêu bằng đúng mã nguồn trong Assets, để render.py vẽ ra ảnh hoặc video.
// Cách dùng: VfxPreview <repo> <thư mục ra> <mã chiêu> <thông thạo> <fps> [giây kết thúc]
using System; using System.Collections.Generic; using System.IO; using System.Text.Json;
using TuTien.Combat; using TuTien.Puppet; using TuTien.Vfx; using Unity.Mathematics;

namespace UnityEngine { public class PropertyAttribute : Attribute { } }

static class Program
{
    static readonly Dictionary<string, int> ids = new(); static readonly List<object> meshes = new();
    static int MeshId(string key, Func<MeshData> build)
    {
        if (ids.TryGetValue(key, out int i)) return i;
        var m = build(); var v = new List<float>();
        for (int k = 0; k < m.Pos.Count; k++) { var p = m.Pos[k]; var n = m.Nrm[k]; var u = m.Uv[k]; v.AddRange(new[] { p.x, p.y, p.z, n.x, n.y, n.z, u.x, u.y, u.z, u.w }); }
        meshes.Add(new { v, i = m.Idx }); return ids[key] = meshes.Count - 1;
    }
    static float[] F(float4 v) => new[] { v.x, v.y, v.z, v.w };
    static float[] F(float4x4 m) { var l = new List<float>(); l.AddRange(F(m.c0)); l.AddRange(F(m.c1)); l.AddRange(F(m.c2)); l.AddRange(F(m.c3)); return l.ToArray(); }

    static void Main(string[] a)
    {
        string repo = a[0], dir = a[1], id = a[2]; int mastery = int.Parse(a[3]); float fps = float.Parse(a[4]);
        var opt = new JsonSerializerOptions { IncludeFields = true };
        var design = JsonSerializer.Deserialize<DesignFile>(File.ReadAllText(repo + "/Assets/_Game/Data/tutien-design.json"), opt);
        Directory.CreateDirectory(dir);
        if (id == "noise") { File.WriteAllBytes(dir + "/noise.raw", VfxNoise.Build()); return; }
        if (id == "list")
        {
            var lib0 = new VfxLibrary(design);
            foreach (var c in design.characters) foreach (var r in lib0.Prewarm(c)) Console.WriteLine($"{r.Id,-28} lớp {r.Layers.Count,3}  hạt {r.ParticleCount,5}  dài {r.Duration:0.00}s");
            return;
        }
        var lib = new VfxLibrary(design); var playing = new List<(VfxRecipe r, float t0, float4x4 root, float seed)>();
        void Play(string key, float t, float3 pos, float yaw = 0, float3? scale = null) { var r = lib.Get(key, mastery); if (r != null) playing.Add((r, t, float4x4.TRS(pos, quaternion.RotateY(yaw), scale ?? 1f), playing.Count * 0.37f + 0.11f)); }
        CharacterDef who = null; MoveDef move = null;
        foreach (var c in design.characters) if (id.StartsWith(c.id + "/")) { who = c; move = c.Find(id.Split('/')[1]); }
        float end = a.Length > 5 ? float.Parse(a[5]) : 0;
        var dummies = new List<float3>();
        Swing swing = Swing.Idle;
        if (move != null)
        {
            swing = PuppetMotion.Classify(who.id, move);
            float reach = math.clamp(move.range * 0.75f, 1.8f, 6f);
            if (move.id == "E") reach = who.id == "tham_vo_phong" ? 4.5f : move.range * 0.8f;
            dummies.Add(new float3(0, 0, reach)); dummies.Add(new float3(-1.9f, 0, reach + 1.4f)); dummies.Add(new float3(2.1f, 0, reach + 0.9f));
            Play(id, 0, 0); Play(id + "@target", 0, dummies[0]);
            for (int h = 0; h < Math.Max(1, move.hits); h++)
                for (int k = 0; k < dummies.Count; k++)
                {
                    if (!move.Area().Contains(dummies[k], 0.35f) && id != "tham_vo_phong/E") continue;
                    float at = move.Startup + move.Active * h / Math.Max(1, move.hits) + 0.01f;
                    if (move.id != "H" || who.element != "Lôi") Play(who.element + "/hit", at, dummies[k] + new float3(0, 1.1f, -0.25f));
                    if (h == 0 && who.element == "Lôi") { Play("Lôi/marker", move.id == "H" ? -1 : at, dummies[k] + new float3(0.12f, 1.15f, -0.2f)); if (move.id == "H" || move.id == "Q") Play("Lôi/marker_pop", move.Startup + 0.03f + k * 0.02f, dummies[k] + new float3(0, 1.15f, 0)); }
                    if (h == 0 && id == "luc_kinh_trap/Q") { var from = new float3(0.15f, 2.4f, 0.25f); var to = dummies[k] + new float3(0, 1.2f, 0) - from; float len = math.length(to); playing.Add((lib.Get("Lôi/refract", mastery), move.Startup + 0.033f, math.mul(float4x4.TRS(from, quaternion.LookRotation(to / len, math.up()), 1f), float4x4.Scale(len)), 0.3f * k)); }
                }
            if (who.element == "Kim" && move.id[0] == 'A') Play("Kim/marker", move.Startup, new float3(0, 0.9f, 1.8f));
        }
        else Play(id, 0, new float3(0, 1.2f, 0));
        if (end <= 0) { end = 0; foreach (var p in playing) if (!p.r.Id.EndsWith("/marker")) end = math.max(end, p.t0 + p.r.Duration); if (move != null) end = math.max(end, move.Total); }

        var body = PuppetRig.Body(who?.weapon ?? "Kiếm"); var dummyBody = PuppetRig.Body(""); var pose = new Pose(); var joints = new float4x4[(int)Joint.Count];
        float3 wood = new(0.62f, 0.47f, 0.32f), dark = new(0.20f, 0.15f, 0.12f), steel = new(0.55f, 0.57f, 0.62f), straw = new(0.36f, 0.31f, 0.27f);
        float3 accent = who == null ? 1 : Element.Hex(Array.Find(design.elements, e => e.id == who.element).primary);
        using var w = new StreamWriter(dir + "/frames.jsonl");
        int n = (int)math.ceil(end * fps);
        for (int f = 0; f < n; f++)
        {
            float t = f / fps; var draws = new List<object>();
            void Solid(PartMesh pm, float4x4 m, float3 col, float gloss, float3 emi, float rim, float flash = 0)
                => draws.Add(new { s = "Solid", m = MeshId("part" + pm, () => PuppetRig.Mesh(pm)), o = 0, M = F(m), A = F(new float4(emi, rim)), B = F(new float4(col, gloss)), C = F(new float4(col * 0.45f, 0)), T = F(new float4(0, t, 1, 0.3f)), D = F(new float4(1, 1, 1, 0)), P0 = new float[4], P1 = new float[4], P2 = F(new float4(0, 0, flash, 0)), P3 = new float[4] });
            float yaw = 0, lift = 0; float3 root = 0;
            if (move != null && t < move.Total) PuppetMotion.Attack(pose, swing, move, t, out yaw, out lift); else PuppetMotion.Idle(pose, t);
            if (swing == Swing.Dash) root.z = move.range * math.saturate((t - move.Startup) / math.max(move.Active, 0.02f));
            if (who != null)
            {
                PuppetRig.Solve(pose, joints); var R = float4x4.TRS(root + new float3(0, lift, 0), quaternion.RotateY(math.radians(yaw)), 1f);
                foreach (var p in body) Solid(p.Mesh, math.mul(R, PuppetRig.PartMatrix(p, joints)), p.Paint == 0 ? wood : p.Paint == 1 ? accent * 0.35f + 0.05f : steel, p.Paint == 2 ? 0.9f : 0.3f, accent, p.Paint == 1 ? 0.8f : 0.15f);
            }
            foreach (var d in dummies)
            {
                float hitT = t - move.Startup; float fl = hitT > 0 ? math.exp(-hitT * 7) : 0;
                PuppetMotion.React(pose, t + d.x, fl, 0); PuppetRig.Solve(pose, joints); var R = float4x4.TRS(d, quaternion.RotateY(math.PI), 1f);
                foreach (var p in dummyBody) Solid(p.Mesh, math.mul(R, PuppetRig.PartMatrix(p, joints)), p.Paint == 0 ? straw : dark, 0.1f, 0.3f, 0.1f, hitT > 0 && hitT < 0.05f ? 0.8f : 0);
            }
            var lights = new List<object>(); float dim = 0, flash = 0, desat = 0, contrast = 0, shake = 0;
            foreach (var (r, t0, rootM, seed) in playing)
            {
                float lt = t - t0; if (lt < 0) continue;
                foreach (var l in r.Layers)
                {
                    if (!VfxEvaluator.Evaluate(l, lt, rootM, seed, mastery, 1f, out var d)) continue;
                    int b = l.Shader == VfxShader.Particle || l.Shader == VfxShader.Bolt || l.Shader == VfxShader.Solid ? VfxGeometry.Bucket(l.Count) : 1; var layer = l;
                    draws.Add(new { s = l.Shader.ToString(), m = MeshId($"{l.Shader}/{l.Mesh}/{b}", () => VfxGeometry.Build(layer.Shader, layer.Mesh, b)), o = d.Order, M = F(d.Matrix), A = F(d.ColA), B = F(d.ColB), C = F(d.ColC), T = F(d.T), D = F(d.Fade), P0 = F(d.P0), P1 = F(d.P1), P2 = F(d.P2), P3 = F(d.P3) });
                }
                foreach (var l in r.Lights) { float e = VfxEvaluator.Envelope(lt - l.Delay, l.Life, 0.02f, l.Life * 0.7f); if (e > 0) lights.Add(new { p = F(new float4(math.transform(rootM, l.Pos), 1 / (l.Radius * l.Radius))), c = F(new float4(l.Color * e, 0)) }); }
                foreach (var s in r.Screens) { float e = VfxEvaluator.Envelope(lt - s.Delay, s.Life, s.FadeIn, s.FadeOut); dim = math.max(dim, s.Dim * e); flash += s.Flash * e; desat = math.max(desat, s.Desaturate * e); contrast = math.max(contrast, s.Contrast * e); }
                foreach (var s in r.Shakes) shake = math.max(shake, s.Strength * VfxEvaluator.Envelope(lt - s.Delay, s.Life, 0, s.Life));
            }
            var blobs = new List<object> { F(new float4(root, 1 - math.saturate(lift / 4))) }; foreach (var d in dummies) blobs.Add(F(new float4(d, 1)));
            w.WriteLine(JsonSerializer.Serialize(new { t, draws, lights, blobs, dim, flash, desat, contrast, shake }));
        }
        File.WriteAllText(dir + "/meshes.json", JsonSerializer.Serialize(meshes));
        Console.WriteLine($"{id}: {n} khung hình");
    }
}
