using System;
using System.Collections.Generic;
using Unity.Mathematics;

namespace TuTien.Vfx
{
    public enum VfxShader { Slash, Particle, Bolt, Decal, Surface, Solid, Distort }

    /// Lưới dùng chung. Hạt, dải và đàn vật thể chọn cỡ lưới theo Count.
    public enum VfxMesh { Auto, Quad, Sphere, Cylinder, Sword, Rock, Spike }

    public enum Ease { Linear, Out, In, InOut }

    /// Một lớp hình ảnh. Mọi thứ ngoài các trường này đều do shader tự tính theo thời gian.
    public sealed class VfxLayer
    {
        public string Name;
        public VfxShader Shader;
        public VfxMesh Mesh;
        public int Count = 1;
        public float Delay, Life = 1f;

        public float3 Pos, PosTo, Euler, EulerTo;
        public float3 Scale = 1f, ScaleTo = 1f;
        public Ease MoveEase = Ease.Linear, ScaleEase = Ease.Out;

        public float4 ColA, ColB, ColC;
        public float Glow = 1f, Opacity = 1f, Soft, FadeIn, FadeOut;
        public float4 P0, P1, P2, P3;
        // Optional geometry copies per captured world-space endpoint pair. Shader consumes _VfxEndpointPairs.
        // P3.y = cast reach in meters; P3.z = bound pair count; P3.x/w remain recipe-owned.
        public int EndpointCopies, EndpointBaseCount;
        // Persist the captured endpoint count into later non-endpoint layers. Optional response:
        // count, a recipe-selected uniform (P3.z) and particle diameter (P2.w).
        public int ResponseBaseCount, ResponseCountPerEndpoint;
        public float ResponseP2WPerEndpoint;
        public bool ResponseP3Z;
        // Centered layers may follow the actual solved chest instead of the ground root.
        public bool UseTargetPoint;

        /// Cộng vào hàng đợi vẽ. Số lớn vẽ sau, nằm trên.
        public int Order;
        /// Tầng thông thạo thấp nhất mới hiện lớp này (0 sơ thành, 1 bán thành, 2 đại thành).
        public int MinMastery;
        /// Lớp bị bỏ đầu tiên khi hạ chất lượng.
        public bool Detail;
        /// Bán kính bao để loại khỏi khung nhìn.
        public float Bounds = 6f;

        public float End => Delay + Life;
    }

    public struct VfxLight { public float Delay, Life, Radius, Attack; public float3 Pos, Color; public int MinMastery; }
    public struct VfxShake { public float Delay, Life, Strength; }

    /// Hiệu ứng toàn cảnh: tối nền, rút màu, loé trắng.
    public struct VfxScreen { public float Delay, Life, FadeIn, FadeOut, Dim, Desaturate, Flash, Contrast; }

    public sealed class EndpointSpec
    {
        public const int Capacity = 12;
        public float3 MarkerStart, MarkerEnd;
        public int Limit = Capacity;
        public bool ConsumeOnHit;
    }

    // Timings are seconds. Generic two-digit pose; hand side, joint targets, angle/size
    // and blend windows are selected by each recipe, not by a character/skill-name test.
    public sealed class HandGestureSpec
    {
        public bool Left = true;
        public float3 ArmEuler, ForeEuler, FingerAnchor = new float3(0,-.055f,.013f);
        public float FingerSpacing=.0125f, FingerWidth=.012f, FingerLength=.10f;
        public float OpenAngle=27, ClosedAngle=3, BendAngle=-10;
        public float BlendIn, CloseStart, CloseEnd, ReleaseStart, ReleaseEnd;
        // Optional pose on the other, non-gesturing arm (e.g. keep a held prop out of the cast).
        public bool PoseOtherArm;
        public float3 OtherArmEuler, OtherForeEuler, OtherHandEuler;
    }
    public sealed class HitVisualSpec
    {
        public float Delay, InitialFlash=1, InitialFlinch=1, DelayedFlash, DelayedFlinch;
    }
    public sealed class VfxCastSpec
    {
        public float TargetRange, FallbackDistance, HitRadius, MarkerDamageBonus;
        public bool SuppressDefaultHit, FramePrecise, FollowTarget;
        public float TargetLockTime;
        public float3 TargetPointOffset;
        public EndpointSpec Endpoints;
        public HandGestureSpec Gesture;
        public HitVisualSpec HitVisual;
        // An optional small recipe for each resolved additional hit, never for a miss.
        // Its own delay, target follow and lock are authored as recipe metadata.
        public VfxRecipe SecondaryHit;
    }

    public sealed class VfxRecipe
    {
        public readonly string Id;
        public readonly List<VfxLayer> Layers = new List<VfxLayer>();
        public readonly List<VfxLight> Lights = new List<VfxLight>();
        public readonly List<VfxShake> Shakes = new List<VfxShake>();
        public readonly List<VfxScreen> Screens = new List<VfxScreen>();
        public float Duration;
        public VfxCastSpec Cast;

        public VfxRecipe(string id) { Id = id; }

        public VfxRecipe Add(VfxLayer l)
        {
            Layers.Add(l);
            Duration = math.max(Duration, l.End);
            return this;
        }
        public VfxRecipe Light(float delay, float life, float3 pos, float3 color, float radius, int minMastery = 0, float attack = .02f)
        {
            Lights.Add(new VfxLight { Delay = delay, Life = life, Pos = pos, Color = color, Radius = radius, MinMastery = minMastery, Attack=attack });
            return this;
        }
        public VfxRecipe Shake(float delay, float life, float strength)
        {
            Shakes.Add(new VfxShake { Delay = delay, Life = life, Strength = strength });
            return this;
        }
        public VfxRecipe Screen(VfxScreen s) { Screens.Add(s); Duration = math.max(Duration, s.Delay + s.Life); return this; }

        public int ParticleCount
        {
            get { int n = 0; foreach (var l in Layers) if (l.Shader == VfxShader.Particle) n += l.Count; return n; }
        }
    }

    /// Dữ liệu một lệnh vẽ, đã sẵn sàng nạp vào shader.
    public struct VfxDraw
    {
        public float4x4 Matrix;
        public float4 ColA, ColB, ColC, T, Fade, P0, P1, P2, P3;
        public VfxShader Shader;
        public VfxMesh Mesh;
        public int Count, Order;
        public float Bounds;
    }

    public static class VfxEvaluator
    {
        public static float Apply(Ease e, float x)
        {
            x = math.saturate(x);
            switch (e)
            {
                case Ease.Out: return 1f - (1f - x) * (1f - x) * (1f - x);
                case Ease.In: return x * x * x;
                case Ease.InOut: return x * x * (3f - 2f * x);
                default: return x;
            }
        }

        /// Lực của một đoạn tăng rồi giảm, dùng cho đèn, rung và màn hình.
        public static float Envelope(float t, float life, float fadeIn, float fadeOut)
        {
            if (t < 0f || t >= life) return 0f;
            float a = fadeIn > 0f ? math.saturate(t / fadeIn) : 1f;
            float b = fadeOut > 0f ? math.saturate((life - t) / fadeOut) : 1f;
            return math.min(a, b);
        }

        public static float4x4 Trs(float3 pos, float3 eulerDeg, float3 scale)
            => float4x4.TRS(pos, quaternion.EulerZXY(math.radians(eulerDeg)), scale);

        /// time: giây từ lúc phát. density: nhân số hạt theo mức chất lượng.
        public static bool Evaluate(VfxLayer l, float time, in float4x4 root, float seed, int mastery, float density, out VfxDraw d)
        {
            d = default;
            if (mastery < l.MinMastery) return false;
            if (density < 0.5f && l.Detail) return false;
            float s = time - l.Delay;
            if (s < 0f || s >= l.Life) return false;
            float t = s / l.Life;

            float opacity = l.Opacity * Envelope(s, l.Life, l.FadeIn, l.FadeOut);
            if (opacity <= 0.001f && (l.FadeIn > 0f || l.FadeOut > 0f)) return false;

            float me = Apply(l.MoveEase, t);
            float3 scale = math.lerp(l.Scale, l.Scale * l.ScaleTo, Apply(l.ScaleEase, t));
            d.Matrix = math.mul(root, Trs(l.Pos + l.PosTo * me, l.Euler + l.EulerTo * t, scale));
            int count = l.Count;
            if (l.Shader == VfxShader.Particle) count = math.max(1, (int)(l.Count * density));
            d.ColA = l.ColA; d.ColB = l.ColB; d.ColC = l.ColC;
            d.T = new float4(t, s, l.Life, math.frac(seed + l.Order * 0.137f + l.Delay * 0.71f));
            d.Fade = new float4(opacity, count, l.Glow, l.Soft);
            d.P0 = l.P0; d.P1 = l.P1; d.P2 = l.P2; d.P3 = l.P3;
            d.Shader = l.Shader; d.Mesh = l.Mesh; d.Count = count; d.Order = l.Order;
            d.Bounds = l.Bounds;
            return true;
        }
    }
}
