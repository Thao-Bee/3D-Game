// Vệt chém. Lưới là dải uv phẳng, shader uốn thành cung quanh nhân vật.
// P0: góc đầu, góc cuối (rad), bán kính trong, bán kính ngoài
// P1: phần đời dùng để quét, độ dài đuôi, tốc độ trôi vân, kiểu (0 Kim, 1 Hoả, 2 Lôi, 3 Thuỷ, 4 lực ép)
// P2: độ phồng khỏi mặt phẳng, độ sắc mép, độ rách, độ mảnh đuôi
#include "VfxCommon.hlsl"

struct V2F { float4 posCS : SV_POSITION; float4 uv : TEXCOORD0; float eye : TEXCOORD1; };

V2F Vert(VfxAppdata v)
{
    V2F o;
    float a = lerp(_P0.x, _P0.y, v.uv.x);
    float r = lerp(_P0.z, _P0.w, v.uv.y);
    r *= 1 + 0.10 * EaseOut(_T.x, 2);
    float3 p = float3(sin(a) * r, _P2.x * sin(v.uv.y * VFX_PI) * 0.35, cos(a) * r);
    float3 ws = mul(ObjectMatrix(), float4(p, 1)).xyz;
    o.posCS = TransformWorldToHClip(ws);
    o.uv = float4(v.uv.xy, a, r);
    o.eye = o.posCS.w;
    return o;
}

float4 Frag(V2F i) : SV_Target
{
    float u = i.uv.x, v = i.uv.y, t = _T.x;
    float trail = _P1.y;
    float head = EaseOut(t / max(_P1.x, 1e-3), 2.2) * (1 + trail * 0.35);
    float d = head - u;
    clip(d);
    float along = saturate(d / trail);
    float late = saturate((t - _P1.x) / max(1 - _P1.x, 1e-3));

    // Dải thu hẹp dần về đuôi và về hai đầu cung.
    float w = pow(saturate(1 - along), _P2.w) * smoothstep(0, 0.12, u) * sqrt(smoothstep(0, 0.22, 1 - u)) * sqrt(smoothstep(0, 0.16, along)) * lerp(1, 0.55, late);
    w = max(w, 0.02);
    float vv = saturate((v - (1 - w)) / w);
    clip(v - (1 - w));

    float arc = i.uv.z * i.uv.w;                       // chiều dài thật để vân không giãn
    float2 q = float2(arc * 0.16 - _T.y * _P1.z, v * 0.55 + _T.w);
    float4 n = NoiseTex(q);
    float4 n2 = NoiseTex(q * float2(2.7, 1.9) + 0.37);
    float edge = exp(-(1 - vv) * _P2.y);
    float nose = smoothstep(0.10, 0, along) * smoothstep(0, 0.012, d);
    float x, a;

    if (_P1.w < 0.5)            // Kim: mép dẫn mảnh như sợi, thân chỉ là ánh thép
    {
        float streak = pow(NoiseTex(float2(arc * 0.03, v * 3.1 + _T.w)).a, 3);
        float sheen = pow(vv, 2.5) * (0.35 + 0.65 * NoiseTex(float2(arc * 0.05, v * 2.0 + _T.w)).a);
        x = edge * 1.5 + nose * vv * 0.6 + streak * 0.4 * vv + sheen * 0.45;
        a = edge * sqrt(1 - along) + (streak * 0.6 + sheen * 0.55) * vv * (1 - along) + nose * vv * vv;
        a *= 1 - EaseIn(late, 0.8);
    }
    else if (_P1.w < 1.5)       // Hoả: lõi sáng, mép trong rách thành lưỡi lửa
    {
        float lick = n.r * 0.65 + n2.b * 0.35;
        float cut = along * 0.62 + (1 - vv) * 0.55 + late * 0.75 - 0.12;
        float body = smoothstep(cut - 0.02, cut + _P2.z, lick);
        float heat = saturate((lick - cut) * 1.7);
        x = 0.12 + heat * (1.05 - along * 0.45 - late * 0.4) * (0.45 + 0.55 * vv) + edge * 0.75 * (1 - along) * (1 - late);
        a = saturate(body + edge * (1 - along) * (1 - late));
    }
    else if (_P1.w < 2.5)       // Lôi: mép gãy khúc, chớp theo nấc
    {
        float jag = NoiseTex(float2(arc * 0.35, floor(_T.y * 40) * 0.173 + _T.w)).b;
        float line1 = smoothstep(0.10, 0.0, abs(vv - 0.80 - (jag - 0.5) * 0.35));
        float line2 = smoothstep(0.05, 0.0, abs(vv - 0.45 - (n2.r - 0.5) * 0.8));
        x = line1 * 1.6 + line2 * 0.8 + vv * 0.3;
        a = saturate(line1 + line2 * 0.6 + vv * vv * 0.25 + nose * vv) * (1 - along);
        a *= 1 - EaseIn(late, 0.7);
    }
    else if (_P1.w < 3.5)       // Thuỷ: dải lụa liền mạch, mép bọt
    {
        float flow = NoiseTex(float2(arc * 0.05 - _T.y * _P1.z * 0.6, v * 1.3 + _T.w)).r;
        float foam = smoothstep(0.55, 0.75, n2.g * 0.6 + vv * 0.45) * vv;
        float caustic = pow(saturate(1 - abs(flow - 0.5) * 7), 2);
        x = 0.35 + vv * 0.25 + caustic * 0.35 + foam * 0.9 + edge * 0.5;
        a = saturate(0.55 * smoothstep(0, 0.35, vv) + foam + edge) * smoothstep(1, 0.55, along);
        a *= 1 - EaseIn(late, 1.4);
    }
    else                        // lực ép không khí: gần như trong suốt
    {
        x = 0.5 + n.r * 0.4;
        a = pow(vv, 3) * 0.35 * (1 - along) * smoothstep(0.35, 0.7, n.r) * (1 - late);
    }
    a *= SoftFade(i.posCS, i.eye);
    return VfxOut(Ramp(x), a);
}
