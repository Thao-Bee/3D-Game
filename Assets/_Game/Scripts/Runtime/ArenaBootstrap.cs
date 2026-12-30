using System.Collections.Generic;
using System.IO;
using TuTien.Combat;
using TuTien.Vfx;
using Unity.Mathematics;
using UnityEngine;
using UnityEngine.Rendering;

namespace TuTien.Arena
{
    /// Điểm vào duy nhất của sân thử. Tự dựng sàn, con rối, bia tập từ mã nguồn nên cảnh gần như trống.
    public sealed class ArenaBootstrap : MonoBehaviour
    {
        [SerializeField] TextAsset design;
        [Tooltip("Xếp đúng thứ tự: Slash, Particle, Bolt, Decal, Surface, Solid, Distort")]
        [SerializeField] Shader[] vfxShaders;
        [SerializeField] Camera cam;
        [SerializeField] Volume volume;

        public DesignFile Design { get; private set; }
        public VfxLibrary Library { get; private set; }
        public VfxSystem Vfx { get; private set; }
        public Fighter Player { get; private set; }
        public readonly List<Dummy> Dummies = new List<Dummy>();
        public readonly List<CharacterDef> Roster = new List<CharacterDef>();

        [System.NonSerialized] public int Mastery;
        [System.NonSerialized] public bool FreeCast = true, Paused;
        [System.NonSerialized] public float Speed = 1f;
        public float CameraYaw { get; private set; }
        public string NoticeText { get; private set; } = ""; public float NoticeLeft { get; private set; }
        public float DamageTotal { get; private set; } public float CombatTime { get; private set; } public int HitCount { get; private set; }

        public struct Number { public Vector3 Pos; public string Text; public Color Color; public float Age; public bool Big; }
        public readonly List<Number> Numbers = new List<Number>(64);

        static readonly Vector3[] Spots = { new Vector3(0, 0, 0), new Vector3(-2.3f, 0, 1.4f), new Vector3(2.4f, 0, 1.0f), new Vector3(0.3f, 0, 3.4f), new Vector3(-4.6f, 0, 3.6f), new Vector3(4.8f, 0, 3.4f), new Vector3(-2.0f, 0, 5.8f), new Vector3(2.6f, 0, 6.0f) };
        Material solid; Mesh ground; float clock, stop, camPitch = 20f, camDist = 6.4f, camZoom, lastHit = -99f; Vector3 camFocus; bool step;

        public float Clock => clock;
        /// Dừng sân rồi tiến đúng một khung hình 1/60 giây.
        public void StepFrame() { Paused = true; step = true; }

        public void SetCameraYaw(float deg) => CameraYaw = deg;

        void Awake()
        {
            Design = JsonUtility.FromJson<DesignFile>(design.text);
            Library = new VfxLibrary(Design);
            Vfx = new VfxSystem(vfxShaders, volume);
            foreach (string id in VfxLibrary.Ready) foreach (var c in Design.characters) if (c.id == id) Roster.Add(c);
            solid = new Material(vfxShaders[(int)VfxShader.Solid]) { hideFlags = HideFlags.DontSave };
            BuildGround();
            Player = new Fighter(this, solid);
            SetDummies(3); Select(0); Player.ResetState();
            camFocus = Player.Pos + Vector3.up * 1.2f;
            foreach (var c in Roster) foreach (var r in Library.Prewarm(c)) Vfx.Prewarm(r);
        }

        void OnDestroy() { Vfx?.Dispose(); if (solid != null) Destroy(solid); if (ground != null) Destroy(ground); Cursor.lockState = CursorLockMode.None; }

        void BuildGround()
        {
            var go = new GameObject("Sàn đấu"); ground = new Mesh { name = "Sàn đấu", hideFlags = HideFlags.DontSave };
            const float s = 60f;
            ground.SetVertices(new[] { new Vector3(-s, 0, -s), new Vector3(s, 0, -s), new Vector3(s, 0, s), new Vector3(-s, 0, s) });
            ground.SetNormals(new[] { Vector3.up, Vector3.up, Vector3.up, Vector3.up });
            ground.SetUVs(0, new Vector4[4]); ground.SetTriangles(new[] { 0, 2, 1, 0, 3, 2 }, 0);
            go.AddComponent<MeshFilter>().sharedMesh = ground;
            var r = go.AddComponent<MeshRenderer>(); r.sharedMaterial = solid; r.shadowCastingMode = ShadowCastingMode.Off;
            var b = new MaterialPropertyBlock();
            b.SetVector("_ColA", Vector4.zero); b.SetVector("_ColB", new Vector4(0.040f, 0.043f, 0.052f, 0.2f)); b.SetVector("_ColC", new Vector4(0.007f, 0.008f, 0.012f, 0)); b.SetVector("_P2", new Vector4(0, 0, 0, 1));
            r.SetPropertyBlock(b);
        }

        public float3 Primary(string element) { foreach (var e in Design.elements) if (e.id == element) return Element.Hex(e.primary); return 1f; }

        public void Select(int i) { if (i < 0 || i >= Roster.Count) return; Player.Become(Roster[i]); Notice(Roster[i].name + ", hệ " + Roster[i].element); }

        public void SetDummies(int n)
        {
            foreach (var d in Dummies) { Vfx.Stop(d.SeedFx); Destroy(d.View.Root.gameObject); }
            Dummies.Clear();
            for (int i = 0; i < math.min(n, Spots.Length); i++) Dummies.Add(new Dummy(Spots[i], solid));
        }

        public void MarkAll(string element) { foreach (var d in Dummies) { d.Mark = element; d.MarkUnits = Design.rules.mark.maxUnits; d.MarkTime = element.Length > 0 ? Design.rules.mark.strongSeconds : 0; } }

        public void ResetAll() { Vfx.Clear(); foreach (var d in Dummies) d.ResetState(); Player.ResetState(); DamageTotal = 0; HitCount = 0; CombatTime = 0; Numbers.Clear(); stop = 0; }

        /// Đặt người chơi về khoảng cách đẹp trước khi tự diễn combo.
        public void PlaceForCombo() { Player.Pos = new Vector3(0, 0, -2.3f); Player.Facing = 0; }

        public Dummy Nearest(Vector3 p, float range)
        {
            Dummy best = null; float bd = range * range;
            foreach (var d in Dummies) { float s = (d.Pos - p).sqrMagnitude; if (s < bd) { bd = s; best = d; } }
            return best;
        }

        public int Play(string id, float3 pos, float yawDeg, int tier) => Vfx.Play(Library.Get(id, tier), float4x4.TRS(pos, quaternion.RotateY(math.radians(yawDeg)), 1f), tier);
        public void HitStop(float seconds) => stop = math.max(stop, seconds);
        public void Notice(string s) { NoticeText = s; NoticeLeft = 1.6f; }

        /// Sát thương theo luật trong bản thiết kế: hệ số chiêu, phản ứng linh căn, phá thế.
        public void Damage(Dummy d, string element, MoveDef m, float mvPercent, float poise, Vector3 away, bool applies)
        {
            const float Attack = 1000f; float mul = 1f; var rules = Design.rules; ReactionDef hit = null;
            if (applies && m.gauge > 0f && d.CanApply(rules.mark))
            {
                hit = Element.FindReaction(Design.reactions, d.Mark, element);
                if (hit != null)
                {
                    mul = hit.dmgMul; poise += hit.poiseBonus; d.MarkUnits -= hit.markConsumed;
                    if (hit.markConsumed <= 0f) d.MarkTime = rules.mark.strongSeconds;
                    if (d.MarkUnits <= 0f) { d.Mark = ""; d.MarkUnits = 0; }
                    Player.KhiThe = math.min(rules.khiThe.max, Player.KhiThe + rules.khiThe.perReaction);
                    float3 c = Primary(element); AddNumber(d.Pos + Vector3.up * 2.35f, hit.name, new Color(c.x, c.y, c.z).gamma, true);
                }
                else { d.Mark = element; d.MarkUnits = math.min(rules.mark.maxUnits, math.max(d.MarkUnits, m.gauge)); d.MarkTime = m.gauge > 1f ? rules.mark.strongSeconds : rules.mark.weakSeconds; }
            }
            bool wasBroken = d.Vulnerable; if (wasBroken) mul *= rules.poise.breakDmgMul;
            d.AddPoise(poise, rules.poise);
            if (!wasBroken && d.Vulnerable) AddNumber(d.Pos + Vector3.up * 2.6f, "PHÁ THẾ", new Color(1f, 0.85f, 0.4f), true);
            float dmg = Attack * mvPercent / 100f * mul; d.Knock(away, 1.2f + poise * 0.08f);
            if (clock - lastHit > 4f) { DamageTotal = 0; HitCount = 0; CombatTime = 0; }
            lastHit = clock; DamageTotal += dmg; HitCount++;
            float3 e = Primary(element); AddNumber(d.Pos + new Vector3(UnityEngine.Random.Range(-0.35f, 0.35f), 1.75f, 0), Mathf.RoundToInt(dmg).ToString(), Color.Lerp(Color.white, new Color(e.x, e.y, e.z).gamma, 0.55f), mvPercent > 120f);
        }

        void AddNumber(Vector3 p, string s, Color c, bool big) { if (Numbers.Count > 60) Numbers.RemoveAt(0); Numbers.Add(new Number { Pos = p, Text = s, Color = c, Big = big }); }

        void Update()
        {
            Hotkeys(); Player.ReadInput();
            // Khoá bước tối đa để một khung hình khựng không làm trượt qua điểm va chạm
            float real = Mathf.Min(Time.unscaledDeltaTime, 1f / 20f), dt = Paused ? 0f : real * Speed;
            if (step) { dt = 1f / 60f; step = false; }
            float world = dt;
            if (stop > 0f) { float used = math.min(stop, dt); stop -= used; world = dt - used; }
            clock += world; if (clock - lastHit < 4f) CombatTime += world;
            Player.Tick(world, clock);
            foreach (var d in Dummies) d.Tick(world, clock);
            Vfx.Tick(world);
            for (int i = Numbers.Count - 1; i >= 0; i--) { var n = Numbers[i]; n.Age += dt; n.Pos += Vector3.up * (dt * 0.9f); Numbers[i] = n; if (n.Age > 0.9f) Numbers.RemoveAt(i); }
            NoticeLeft -= real;
            Vfx.Render(cam); TickCamera(real);
        }

        void Hotkeys()
        {
            int digit = ArenaInput.Digit;
            if (digit >= 1 && digit <= 3) Select(digit - 1); else if (digit >= 4) PlayCombo(digit - 4);
            if (ArenaInput.CursorToggle) Cursor.lockState = Cursor.lockState == CursorLockMode.Locked ? CursorLockMode.None : CursorLockMode.Locked;
            if (ArenaInput.Pause) Paused = !Paused;
            if (ArenaInput.StepFrame) StepFrame();
            if (ArenaInput.Slower) Speed = Mathf.Max(0.1f, Speed * 0.5f);
            if (ArenaInput.Faster) Speed = Mathf.Min(2f, Speed * 2f);
            if (ArenaInput.Reset) ResetAll();
            if (ArenaInput.Capture) { Directory.CreateDirectory("Captures"); string f = "Captures/" + System.DateTime.Now.ToString("yyyyMMdd-HHmmss") + ".png"; ScreenCapture.CaptureScreenshot(f, 2); Notice("Đã lưu " + f); }
        }

        public void PlayCombo(int i) { if (i < Player.Def.combos.Length) { Player.PlayCombo(Player.Def.combos[i]); Notice("Combo " + Player.Def.combos[i].name); } }

        void TickCamera(float dt)
        {
            Vector2 look = ArenaInput.Look; CameraYaw += look.x; camPitch = Mathf.Clamp(camPitch - look.y, 4f, 70f);
            camDist = Mathf.Clamp(camDist - ArenaInput.Zoom * 0.5f, 3f, 16f);
            bool ult = Player.Move != null && Player.Move.id == "Q"; camZoom = Mathf.Lerp(camZoom, ult ? 1f : 0f, 1f - Mathf.Exp(-(ult ? 5f : 2.5f) * dt));
            camFocus = Vector3.Lerp(camFocus, Player.Pos + Vector3.up * Mathf.Lerp(1.25f, 3.2f, camZoom), 1f - Mathf.Exp(-10f * dt));
            var rot = Quaternion.Euler(Mathf.Lerp(camPitch, Mathf.Min(camPitch, 13f), camZoom), CameraYaw, 0); var t = cam.transform;
            var p = camFocus - rot * Vector3.forward * (camDist + 8.5f * camZoom); p.y = Mathf.Max(p.y, 0.4f);
            float s = Vfx.Shake * 0.22f, k = Time.unscaledTime * 31f;
            p += rot * new Vector3(Mathf.PerlinNoise(k, 0.3f) - 0.5f, Mathf.PerlinNoise(0.7f, k) - 0.5f, 0) * (s * 2f);
            t.SetPositionAndRotation(p, rot * Quaternion.Euler(0, 0, (Mathf.PerlinNoise(k, 9f) - 0.5f) * s * 6f));
            cam.backgroundColor = Color.Lerp(new Color(0.007f, 0.009f, 0.017f).gamma, new Color(0.003f, 0.004f, 0.007f).gamma, Vfx.Dim);
        }
    }
}
