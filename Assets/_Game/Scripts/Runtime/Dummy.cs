using TuTien.Combat;
using TuTien.Puppet;
using TuTien.Vfx;
using Unity.Mathematics;
using UnityEngine;

namespace TuTien.Arena
{
    /// Bia tập: nhận sát thương, giữ ấn linh căn, có thanh phá thế, không chết.
    public sealed class Dummy
    {
        public const float Body = 0.35f;
        public readonly PuppetView View;
        public readonly Vector3 Home;
        public Vector3 Pos; Vector3 vel;
        public string Mark = ""; public float MarkUnits, MarkTime;
        public float Poise, Broken; float poiseDelay, flinch, flash, kneel, visualDelay;
        HitVisualSpec pendingVisual;
        public int Seeds, SeedFx; public float SeedLeft;               // Lôi Chủng của Lục Kinh Trập
        int applyCount; float applyTimer;

        public Dummy(Vector3 home, Material mat) { Home = Pos = home; View = new PuppetView("Bia tập", mat); View.Dress("", new float3(0.36f, 0.31f, 0.27f), new float3(0.30f, 0.26f, 0.22f)); }

        public bool Vulnerable => Broken > 0f;

        /// Luật phủ ấn: cứ mỗi vài đòn hoặc sau một khoảng nghỉ mới được phủ một lần.
        public bool CanApply(MarkRule r)
        {
            bool ok = applyTimer <= 0f || applyCount >= r.applyEveryHits;
            if (ok) { applyCount = 0; applyTimer = r.applyResetSeconds; }
            applyCount++;
            return ok;
        }

        public void AddPoise(float v, PoiseRule r)
        {
            if (Broken > 0f) return;
            Poise += v; poiseDelay = r.regenDelay;
            if (Poise >= r.max) { Poise = 0; Broken = r.breakSeconds; }
        }

        public void Knock(Vector3 dir, float power) { vel += dir * power; flinch = 1f; flash = 1f; }
        public void ScheduleHitVisual(HitVisualSpec spec)
        {
            if(spec==null)return;
            flash=spec.InitialFlash; flinch=spec.InitialFlinch;pendingVisual=spec;visualDelay=spec.Delay;
        }

        public void Tick(float dt, float time)
        {
            applyTimer -= dt; flinch *= math.exp(-6f * dt); flash = math.max(0f, flash - dt / 0.08f);
            if(pendingVisual!=null&&dt>0f){
                visualDelay-=dt;
                if(visualDelay<=.00001f){ flinch=math.max(flinch,pendingVisual.DelayedFlinch);flash=math.max(flash,pendingVisual.DelayedFlash);pendingVisual=null; }
            }
            if (Mark.Length > 0 && (MarkTime -= dt) <= 0f) { Mark = ""; MarkUnits = 0; }
            if (Seeds > 0 && (SeedLeft -= dt) <= 0f) Seeds = 0;
            if (Broken > 0f) Broken -= dt; else if ((poiseDelay -= dt) <= 0f) Poise = math.max(0f, Poise - 25f * dt);
            kneel = Mathf.MoveTowards(kneel, Broken > 0f ? 1f : 0f, dt * 4f);
            vel += (Home - Pos) * (6f * dt); vel *= math.exp(-5f * dt); Pos += vel * dt; Pos.y = 0f;
            PuppetMotion.React(View.Pose, time + Home.x, flinch * 0.9f, kneel);
            View.SetFlash(flash); View.Apply(Pos, 180f);
        }

        public void ResetState() { Mark = ""; MarkUnits = 0; Poise = 0; Broken = 0; Seeds = 0; Pos = Home; vel = Vector3.zero; visualDelay=0f; pendingVisual=null; }
    }
}
