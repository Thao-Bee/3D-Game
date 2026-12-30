// Dải mảnh hướng về máy quay: tia sét, sợi kiếm, vết cắt, dải xoáy.
// P1: kiểu, bề rộng (m), biên độ gãy khúc, số lần đổi dáng mỗi giây
// P2: phần đời để mọc ra, độ lệch pha giữa các dải, mốc bắt đầu tắt, độ gắt của lõi
// Kiểu 0 đánh từ gốc tới P0.xyz, dải 1.. là nhánh (P0.w: độ dài nhánh)
// Kiểu 1 toả trên mặt đất: P0 = r đầu, r cuối, độ nảy, -
// Kiểu 2 hồ quang quanh cầu: P0 = bán kính, độ dài cung
// Kiểu 3 sợi giăng trong vòm: P0 = bán kính, độ cao tối thiểu, hội tụ (0..1), -
// Kiểu 4 dải xoáy quanh trục Y: P0 = r đáy, r đỉnh, cao, số vòng; P3.x tốc độ quay, P3.y mũ độ cao
// Kiểu 5 vết cắt chồng thành sao: P0 = nửa dài, độ lệch tâm, dẹt theo Y
#include "VfxCommon.hlsl"

struct V2F { float4 posCS : SV_POSITION; float4 uv : TEXCOORD0; float3 d : TEXCOORD1; nointerpolation float primitiveId : TEXCOORD2; noperspective float2 ribbonPx : TEXCOORD3; };

#include "ThuTy.hlsl"

float3 Jag(float u, float seed, float amp)
{
    float s = seed + (_P1.w > 0 ? floor(_T.y * _P1.w) * 13.7 : 0);
    float3 o = float3(VNoise(u * 5, s), VNoise(u * 5, s + 31), VNoise(u * 5, s + 67));
    o += 0.5 * float3(VNoise(u * 13, s + 5), VNoise(u * 13, s + 37), VNoise(u * 13, s + 71));
    o += 0.25 * float3(VNoise(u * 31, s + 9), VNoise(u * 31, s + 41), VNoise(u * 31, s + 79));
    return o * amp * saturate(u * 6) ;
}

float3 Path(float u, float id, float seed)
{
    float3 h = Hash3(seed), g = Hash3(seed + 11.3);
    float amp = _P1.z;
    if (_P1.x < 0.5)
    {
        float base = _T.w * 77.7;
        float len = length(_P0.xyz);
        if (id < 0.5) return _P0.xyz * u + Jag(u, base, amp) * saturate((1 - u) * 6);
        float u0 = 0.12 + 0.75 * h.x;
        float3 start = _P0.xyz * u0 + Jag(u0, base, amp) * saturate((1 - u0) * 6);
        float3 dir = normalize(_P0.xyz / max(len, 1e-3) * 0.7 + (g * 2 - 1) * 1.1);
        return start + dir * u * _P0.w * (0.4 + h.y) + Jag(u, seed, amp * 0.6);
    }
    if (_P1.x < 1.5)
    {
        float a = (id + h.x * 0.8) / max(_Fade.y, 1) * VFX_TAU;
        float r = lerp(_P0.x, lerp(_P0.x, _P0.y, 0.45 + 0.55 * h.y), u);
        float3 j = Jag(u, seed, amp);
        return float3(sin(a) * r, 0.05 + abs(j.y) * _P0.z, cos(a) * r) + float3(j.x, 0, j.z);
    }
    if (_P1.x < 2.5)
    {
        float s = seed + floor(_T.y * max(_P1.w, 1)) * 5.3;
        float3 ax = normalize(Hash3(s) * 2 - 1 + 1e-3);
        float3 b = normalize(cross(ax, float3(0.3, 0.8, 0.5)));
        float3 c = cross(ax, b);
        float an = (u - 0.5) * _P0.y;
        return (b * cos(an) + c * sin(an)) * _P0.x + Jag(u, seed, amp) * saturate((1 - u) * 6);
    }
    if (_P1.x < 3.5)
    {
        float a0 = h.x * VFX_TAU, a1 = a0 + 1.6 + h.y * 2.6;
        float y0 = lerp(_P0.y, 1, g.x * g.x), y1 = lerp(_P0.y, 1, g.y * g.y);
        float3 p0 = float3(cos(a0) * sqrt(1 - y0 * y0), y0, sin(a0) * sqrt(1 - y0 * y0));
        float3 p1 = float3(cos(a1) * sqrt(1 - y1 * y1), y1, sin(a1) * sqrt(1 - y1 * y1));
        return lerp(p0, p1, u) * _P0.x * (1 - _P0.z * EaseIn(_T.x, 3));
    }
    if (_P1.x < 4.5)
    {
        float a = id / max(_Fade.y, 1) * VFX_TAU + u * _P0.w * VFX_TAU - _T.y * _P3.x + h.x;
        float r = lerp(_P0.x, _P0.y, pow(u, max(_P3.y, 0.1))) * (0.8 + 0.4 * h.y);
        return float3(sin(a) * r, u * _P0.z, cos(a) * r) + Jag(u, seed, amp);
    }
    float3 dir = normalize((h * 2 - 1) * float3(1, max(_P0.z, 0.05), 1));
    float3 off = (g * 2 - 1) * _P0.y * float3(1, _P0.z, 1);
    return off + dir * (u - 0.5) * 2 * _P0.x * (0.6 + 0.6 * h.z);
}

V2F Vert(VfxAppdata v)
{
    V2F o = (V2F)0;
    float id = v.uv.z, u = v.uv.x;
    if (id >= _Fade.y) { o.posCS = float4(2, 2, 2, 1); return o; }
    if (_P1.x >= 5.5) return ThuTyVert(v);
    float seed = id * 3.71 + _T.w * 77.7;
    float4x4 m = ObjectMatrix();
    float e = 0.012;
    float3 p = mul(m, float4(Path(u, id, seed), 1)).xyz;
    float3 q = mul(m, float4(Path(u + e, id, seed), 1)).xyz;
    float3 dir = normalize(q - p + 1e-5);
    float3 side = normalize(cross(dir, CameraPos() - p) + 1e-6);
    float w = _P1.y;
    if (_P1.x < 0.5 && id > 0.5) w *= 0.45;
    // Sợi mảnh hơn hai điểm ảnh thì giữ đúng hai điểm ảnh và giảm độ sáng, tránh răng cưa
    float minW = PixelSize(TransformWorldToHClip(p).w) * 1.6;
    float thin = saturate(w / minW);
    w = max(w, minW);
    p += side * (v.uv.y * 2 - 1) * w;
    o.posCS = TransformWorldToHClip(p);
    float delay = Hash1(seed + 5) * _P2.y;
    if (_P1.x > 2.5 && _P1.x < 3.5) delay = id / max(_Fade.y, 1) * _P2.y;
    o.uv = float4(u, v.uv.y * 2 - 1, delay, Hash1(seed + 9));
    o.d = float3(id, o.posCS.w, thin);
    return o;
}

float4 Frag(V2F i) : SV_Target
{
    if (_P1.x >= 5.5) return ThuTyFrag(i);
    float t = _T.x - i.uv.z;
    clip(t);
    float grow = _P2.x > 0 ? saturate(t / _P2.x) : 1;
    float u = i.uv.x;
    clip(grow * 1.001 - u);
    float c = abs(i.uv.y);
    float core = smoothstep(0.30, 0.05, c * _P2.w * 0.5);
    float halo = pow(saturate(1 - c), 2.5);
    float fade = 1 - smoothstep(_P2.z, 1, _T.x);
    float tip = _P1.x > 4.5 || (_P1.x > 2.5 && _P1.x < 3.5) ? smoothstep(0, 0.25, u) * smoothstep(1, 0.75, u) : saturate((1 - u) * 5);
    float flick = _P1.w > 0 ? 0.65 + 0.35 * Hash1(floor(_T.y * _P1.w) + i.d.x) : 1;
    float glint = 1;
    if (_P1.x > 2.5 && _P1.x < 3.5)     // sợi kiếm: ánh sáng chạy dọc sợi như máy quay lướt qua
        glint = 0.25 + 1.6 * pow(saturate(sin(u * 5 - _T.y * 7 + i.uv.w * 30)), 10) + smoothstep(0.12, 0, t) * 1.5;
    if (_P1.x > 3.5 && _P1.x < 4.5)
        glint = smoothstep(0.35, 0.7, NoiseTex(float2(u * 1.5 - _T.y * 0.8, i.uv.w + c * 0.12)).r) * 1.4;
    float a = (core + halo * 0.45) * fade * tip * flick * glint * i.d.z;
    return VfxOut(Ramp(core * lerp(0.80, 1.35, i.d.z) + halo * 0.38), a);
}
