using System.Collections.Generic;
using TuTien.Combat;
using TuTien.Puppet;
using TuTien.Vfx;
using Unity.Mathematics;
using UnityEngine;

namespace TuTien.Arena
{
    /// Nhân vật do người chơi điều khiển: di chuyển, chuỗi đòn, đệm phím, huỷ chiêu và cơ chế riêng từng người.
    public sealed class Fighter
    {
        struct Thread { public float4x4 Root; public float Left; public int Fx; }

        readonly ArenaBootstrap arena; readonly PuppetView view;
        public CharacterDef Def { get; private set; }
        public Vector3 Pos; public float Facing;
        public MoveDef Move { get; private set; }
        public float MoveTime { get; private set; }
        public float LinhLuc, KhiThe; public int HoaHau; float hoaHauLeft;
        public readonly Dictionary<string, float> Cooldowns = new Dictionary<string, float>();
        readonly List<Thread> threads = new List<Thread>();     // Kiếm Ty của Thẩm Vô Phong
        readonly Vector4[] endpointPairs = new Vector4[EndpointSpec.Capacity*2];
        VfxCastSpec castVisual;
        readonly Queue<string> script = new Queue<string>();    // combo đang tự diễn
        readonly List<string> keys = new List<string>();

        Swing swing; int hitsDone, chain; float chainLeft, dashTime = -1f, runPhase, runAmount, bufferLeft, attackHeld, skillHeld, plungeLeft;
        string buffer; Vector3 moveStart; bool heavySent, skillSent; Dummy target; Vector3 dashDir;

        public int ThreadCount => threads.Count;
        public bool Scripted => script.Count > 0;
        public string NextLabel => buffer ?? "";

        public Fighter(ArenaBootstrap a, Material mat) { arena = a; view = new PuppetView("Người chơi", mat); }

        public void Become(CharacterDef d)
        {
            Def = d; Move = null; castVisual=null; script.Clear(); buffer = null; chain = 0; plungeLeft = 0; dashTime = -1; ClearThreads(); HoaHau = 0; Cooldowns.Clear();
            LinhLuc = arena.Design.rules.linhLuc.@base; KhiThe = arena.Design.rules.khiThe.max;
            view.Dress(d.weapon, new float3(0.62f, 0.47f, 0.32f), arena.Primary(d.element));
            foreach(var recipe in arena.Library.Prewarm(d))if(recipe.Cast?.Gesture!=null){view.PrepareHandGesture();break;}
        }

        public void PlayCombo(ComboDef c) { script.Clear(); foreach (string s in c.seq) script.Enqueue(s); arena.PlaceForCombo(); }
        public void StopCombo() => script.Clear();

        /// Bậc hình ảnh: thông thạo công pháp, riêng Hạ Chước Hoa được Hoả Hầu đẩy lên thêm.
        int Tier => Def.element == "Hoả" ? math.max(arena.Mastery, HoaHau) : arena.Mastery;

        public void ReadInput()
        {
            if (ArenaInput.AttackDown) { Buffer("A"); attackHeld = 0; heavySent = false; script.Clear(); }
            if (ArenaInput.AttackHeld) { attackHeld += Time.unscaledDeltaTime; if (attackHeld > 0.24f && !heavySent) { Buffer("H"); heavySent = true; } }
            if (ArenaInput.HeavyDown) { Buffer("H"); script.Clear(); }
            if (ArenaInput.SkillDown) { skillHeld = 0; skillSent = false; script.Clear(); }
            if (ArenaInput.SkillHeld && !skillSent && (skillHeld += Time.unscaledDeltaTime) > 0.22f) { Buffer(HoldsSkill ? "E_HOLD" : "E"); skillSent = true; }
            if (ArenaInput.SkillUp && !skillSent) { Buffer("E"); skillSent = true; }
            if (ArenaInput.UltimateDown) { Buffer("Q"); script.Clear(); }
            if (ArenaInput.DashDown) { Buffer("D"); script.Clear(); }
        }

        bool HoldsSkill => Def.id == "tham_vo_phong";
        public void Buffer(string id) { buffer = id; bufferLeft = arena.Design.rules.inputBufferFrames / 60f; }

        public void Tick(float dt, float time)
        {
            var rules = arena.Design.rules;
            LinhLuc = math.min(rules.linhLuc.@base, LinhLuc + rules.linhLuc.regenPerSec * dt);
            keys.Clear(); keys.AddRange(Cooldowns.Keys);
            foreach (string k in keys) Cooldowns[k] = math.max(0f, Cooldowns[k] - dt);
            if (HoaHau > 0 && (hoaHauLeft -= dt) <= 0f) { HoaHau--; hoaHauLeft = 5f; }
            plungeLeft -= dt; chainLeft -= dt; if (chainLeft <= 0f && Move == null) chain = 0;
            for (int i = threads.Count - 1; i >= 0; i--) { var t = threads[i]; t.Left -= dt; threads[i] = t; if (t.Left <= 0f) threads.RemoveAt(i); }

            if (script.Count > 0 && buffer == null) Buffer(script.Peek());
            else if (script.Count > 0) bufferLeft = 1f;
            bufferLeft -= dt; if (bufferLeft <= 0f) buffer = null;
            if (buffer != null && Free) Start(buffer);

            float yaw = 0, lift = 0;
            if (dashTime >= 0f) TickDash(dt, rules.dash);
            else if (Move != null) TickMove(dt, out yaw, out lift);
            else TickRun(dt, time);
            var hand=Move!=null ? castVisual?.Gesture : null;
            if(hand!=null)view.ApplyGesturePose(hand,MoveTime);
            view.Apply(Pos,Facing,yaw,lift);
            view.RenderHandGesture(hand,MoveTime);
        }

        bool Free => dashTime >= 0f ? dashTime >= arena.Design.rules.dash.cancel / 60f : Move == null || MoveTime >= Move.Cancel || buffer == "D" && MoveTime > Move.Startup + Move.Active;

        void TickRun(float dt, float time)
        {
            Vector2 m = script.Count > 0 ? Vector2.zero : ArenaInput.Move; float speed = 0;
            if (m.sqrMagnitude > 0.02f)
            {
                float ang = Mathf.Atan2(m.x, m.y) * Mathf.Rad2Deg + arena.CameraYaw;
                Facing = Mathf.MoveTowardsAngle(Facing, ang, 900f * dt); speed = 6f * m.magnitude;
                Pos += Quaternion.Euler(0, ang, 0) * Vector3.forward * (speed * dt); Clamp();
            }
            runAmount = Mathf.MoveTowards(runAmount, speed / 6f, dt * 7f); runPhase += dt * 1.65f * runAmount;
            PuppetMotion.Run(view.Pose, runPhase, runAmount, time);
        }

        void TickDash(float dt, DashRule r)
        {
            dashTime += dt; float total = (r.startup + r.active + r.recovery) / 60f;
            if (dashTime < (r.startup + r.active) / 60f) { Pos += dashDir * (17f * dt); Clamp(); }
            PuppetMotion.Run(view.Pose, 0.25f, 1f, 0);
            if (dashTime >= total) dashTime = -1f;
        }

        void Clamp() { Pos.y = 0; float d = Pos.magnitude; if (d > 19f) Pos *= 19f / d; }

        void Start(string id)
        {
            if (script.Count > 0 && script.Peek() == id) script.Dequeue();
            buffer = null;
            if (id == "D")
            {
                Vector2 m = ArenaInput.Move;
                float ang = m.sqrMagnitude > 0.02f ? Mathf.Atan2(m.x, m.y) * Mathf.Rad2Deg + arena.CameraYaw : Facing;
                if (Scripted) ang = Facing + 75f; else Facing = ang;
                dashDir = Quaternion.Euler(0, ang, 0) * Vector3.forward; dashTime = 0; Move = null; arena.Play("Chung/dash", Pos, ang, 0); return;
            }
            if (id == "A") { id = Def.light[chain % Def.light.Length].id; }
            if (Def.id == "ha_chuoc_hoa" && id == "E" && plungeLeft > 0f) id = "E_HOLD";
            var move = Def.Find(id);
            if (move == null || !Pay(move)) return;
            if (id[0] == 'A') { chain = (System.Array.IndexOf(Def.light, move) + 1) % Def.light.Length; chainLeft = move.Total + 0.45f; }
            dashTime = -1; Move = move; MoveTime = 0; hitsDone = 0; swing = PuppetMotion.Classify(Def.id, move); moveStart = Pos; runAmount = 0;
            string key=Def.id+"/"+id;
            var targetRecipe=arena.Library.Get(key+"@target",Tier);
            castVisual=targetRecipe?.Cast;
            target=arena.Nearest(Pos,castVisual!=null&&castVisual.TargetRange>0?castVisual.TargetRange+.0001f:math.max(move.range+1.5f,5f));
            if(target!=null){var d=target.Pos-Pos;d.y=0;if(d.sqrMagnitude>.01f)Facing=Mathf.Atan2(d.x,d.z)*Mathf.Rad2Deg;}
            if (id == "E" && Def.id == "ha_chuoc_hoa") plungeLeft = move.Total + 1f;
            arena.Play(key,Pos,Facing,Tier);
            float fallback=castVisual!=null&&castVisual.FallbackDistance>0?castVisual.FallbackDistance:4f;
            Vector3 at=target!=null?target.Pos:Pos+Forward*fallback;
            int fx=arena.Play(key+"@target",at,Facing,Tier);
            if(castVisual!=null&&castVisual.FollowTarget&&target!=null)
                arena.Vfx.BindTarget(fx,target.View.Root,target.View.BodyAnchor());
            var spec=castVisual?.Endpoints;
            if(spec!=null){
                int n=math.min(threads.Count,math.clamp(spec.Limit,0,EndpointSpec.Capacity));
                var inv=math.inverse(float4x4.TRS((float3)at,quaternion.RotateY(math.radians(Facing)),1f));
                for(int i=0;i<n;i++){
                    var t=threads[i];var local=math.mul(inv,t.Root);
                    endpointPairs[2*i]=new float4(math.transform(local,spec.MarkerStart),1);
                    endpointPairs[2*i+1]=new float4(math.transform(local,spec.MarkerEnd),1);
                    if(spec.ConsumeOnHit)arena.Vfx.Stop(t.Fx);
                }
                arena.Vfx.BindEndpoints(fx,n>0?endpointPairs:null,n,math.distance((float3)Pos,(float3)at));
            }
        }

        Vector3 Forward => Quaternion.Euler(0, Facing, 0) * Vector3.forward;

        bool Pay(MoveDef m)
        {
            if (arena.FreeCast) return true;
            Cooldowns.TryGetValue(m.id, out float cd); float pool = math.max(1, m.charges) - 1;
            if (cd > pool * m.cooldown + 0.01f) { arena.Notice("Chưa hồi chiêu"); return false; }
            if (LinhLuc < m.linhLuc) { arena.Notice("Không đủ Linh lực"); return false; }
            if (m.id == "Q") { if (KhiThe < arena.Design.rules.khiThe.max) { arena.Notice("Khí thế chưa đầy"); return false; } KhiThe = 0; }
            LinhLuc -= m.linhLuc; if (m.cooldown > 0) Cooldowns[m.id] = cd + m.cooldown;
            return true;
        }

        void TickMove(float dt, out float yaw, out float lift)
        {
            MoveTime += dt;
            PuppetMotion.Attack(view.Pose, swing, Move, MoveTime, out yaw, out lift);
            if (swing == Swing.Dash) { Pos = moveStart + Forward * (Move.range * math.saturate((MoveTime - Move.Startup) / math.max(Move.Active, 0.02f))); Clamp(); }
            int hits = math.max(1, Move.hits);
            while (hitsDone < hits && MoveTime + (castVisual!=null && castVisual.FramePrecise ? .000001f : 0f) >= Move.Startup + Move.Active * hitsDone / hits) { Strike(hitsDone, hits); hitsDone++; }
            if (MoveTime >= Move.Total) { Move = null; chainLeft = 0.45f; }
        }

        void Strike(int index, int hits)
        {
            var m = Move; bool light = m.id[0] == 'A', any = false; float bonus = 1f + 0.12f * (Def.element == "Hoả" ? HoaHau : 0);
            Vector3 center = moveStart; HitArea area = m.Area();
            var style=castVisual;
            if(style!=null&&style.HitRadius>0){
                center=target!=null?target.Pos:moveStart+Forward*style.FallbackDistance;
                area=new HitArea(HitKind.Circle,style.HitRadius,360);
                bonus+=style.MarkerDamageBonus*threads.Count;
            }
            if(index==0&&style?.Endpoints!=null&&style.Endpoints.ConsumeOnHit)threads.Clear();
            else if (Def.id == "tham_vo_phong" && index == 0 && m.id == "Q") PopThreads(center);
            Quaternion inv = Quaternion.Inverse(Quaternion.Euler(0, Facing, 0));

            foreach (var d in arena.Dummies)
            {
                float extra = 0; bool detonate = Def.element == "Lôi" && index == 0 && d.Seeds > 0 && (m.id == "H" || m.id == "Q");
                if (detonate) extra = 0.25f * d.Seeds;
                else if (m.id == "H" && Def.element == "Lôi" || !area.Contains(inv * (d.Pos - center), Dummy.Body)) continue;
                any = true;
                float3 chest = (float3)d.Pos + new float3(0, 1.12f, 0); Vector3 away = d.Pos - Pos; away.y = 0; away = away.sqrMagnitude > 1e-3f ? away.normalized : Forward;
                float face = Mathf.Atan2(away.x, away.z) * Mathf.Rad2Deg;
                if (detonate) { arena.Vfx.Stop(d.SeedFx); d.Seeds = 0; d.SeedFx = 0; arena.Play("Lôi/marker_pop", chest, face, Tier); if (m.id == "Q") Refract(chest); }
                else if(style==null||!style.SuppressDefaultHit) arena.Play(Def.element + "/hit", chest - (float3)away * 0.25f, face, Tier);
                if (Def.element == "Lôi" && !detonate && m.id != "H") Seed(d);
                arena.Damage(d, Def.element, m, m.mv / hits * (bonus + extra), m.poise / hits, away, index == 0);
                if(style?.HitVisual!=null)d.ScheduleHitVisual(style.HitVisual);
                // Optional additional-hit recipe: this runs ONLY inside the resolved-hit branch.
                // The primary target already owns the cast visual. No character/skill-specific decision.
                if(style?.SecondaryHit!=null&&d!=target){
                    var hit=style.SecondaryHit;
                    int visual=arena.Vfx.Play(hit,float4x4.TRS((float3)d.Pos,quaternion.RotateY(math.radians(Facing)),1f),Tier);
                    if(hit.Cast?.FollowTarget==true)
                        arena.Vfx.BindTarget(visual,d.View.Root,d.View.BodyAnchor());
                }
            }
            if (light && index == 0 && Def.element == "Kim") AddThread();
            if (!any) return;
            arena.HitStop(m.hitstop / 60f / (hits > 2 ? 2f : 1f));
            var r = arena.Design.rules;
            if (light) { LinhLuc = math.min(r.linhLuc.@base, LinhLuc + r.linhLuc.perLightHit); KhiThe = math.min(r.khiThe.max, KhiThe + r.khiThe.perLightHit); }
            else if (m.id != "Q" && index == 0) KhiThe = math.min(r.khiThe.max, KhiThe + r.khiThe.perSkill);
            if (Def.element == "Hoả" && index == 0) { hoaHauLeft = 5f; hoaHits++; if (hoaHits >= 4) { hoaHits = 0; HoaHau = math.min(2, HoaHau + 1); } }
        }
        int hoaHits;

        void Seed(Dummy d)
        {
            int total = 0; foreach (var x in arena.Dummies) total += x.Seeds;
            if (total >= 6) return;
            d.Seeds++; d.SeedLeft = 10f; arena.Vfx.Stop(d.SeedFx);
            d.SeedFx = arena.Play("Lôi/marker", (float3)d.Pos + new float3(0.10f, 1.18f, -0.18f), Facing, Tier);
        }

        void Refract(float3 to)
        {
            float3 from = (float3)Pos + new float3(0.15f, 2.6f, 0.25f), d = to - from; float len = math.length(d);
            arena.Vfx.Play(arena.Library.Get("Lôi/refract", Tier), math.mul(float4x4.TRS(from, quaternion.LookRotationSafe(d / len, math.up()), 1f), float4x4.Scale(len)), Tier);
        }

        void AddThread()
        {
            if (threads.Count >= 12) { arena.Vfx.Stop(threads[0].Fx); threads.RemoveAt(0); }
            float k = threads.Count * 2.4f; var root = float4x4.TRS((float3)(Pos + Forward * 1.9f) + new float3(0, 0.55f + 0.5f * math.frac(k), 0), quaternion.RotateY(math.radians(Facing) + math.sin(k) * 1.1f), 1f);
            threads.Add(new Thread { Root = root, Left = 10f, Fx = arena.Vfx.Play(arena.Library.Get("Kim/marker", Tier), root, Tier) });
        }

        void PopThreads(Vector3 center)
        {
            foreach (var t in threads) { arena.Vfx.Stop(t.Fx); arena.Vfx.Play(arena.Library.Get("Kim/marker_pop", Tier), t.Root, Tier); }
            threads.Clear();
        }

        void ClearThreads() { foreach (var t in threads) arena.Vfx.Stop(t.Fx); threads.Clear(); }

        public void ResetState() { Become(Def); Pos = new Vector3(0, 0, -3.2f); Facing = 0; }
    }
}
