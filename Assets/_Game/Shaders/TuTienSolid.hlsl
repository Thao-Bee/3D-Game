// Vật thể đặc: con rối, vũ khí, đá, mảnh vỡ, sàn.
// ColA: màu phát sáng viền (a: độ mạnh)   ColB: màu nền (a: độ bóng)   ColC: màu khe tối
// P0: kiểu bay (0 đứng yên, 1 bắn toả rồi rơi, 2 mọc từ đất, 3 mưa xuống, 4 lơ lửng xoay), bán kính, cao, phần đời lệch pha
// P1: tốc độ, cỡ, độ lệch cỡ, độ nghiêng (rad)
// P2: tan rã (0..1), nứt sáng (0..1), loé trắng (0..1), vân sàn (1 = sàn đá)
#include "VfxCommon.hlsl"
#ifndef VFX_PREVIEW
    #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
#endif

struct V2F { float4 posCS : SV_POSITION; float3 ws : TEXCOORD0; float3 n : TEXCOORD1; float3 os : TEXCOORD2; };

float3x3 RotAxis(float3 k, float a)
{
    float s = sin(a), c = cos(a), d = 1 - c;
    return float3x3(c + k.x * k.x * d, k.x * k.y * d - k.z * s, k.x * k.z * d + k.y * s,
                    k.y * k.x * d + k.z * s, c + k.y * k.y * d, k.y * k.z * d - k.x * s,
                    k.z * k.x * d - k.y * s, k.z * k.y * d + k.x * s, c + k.z * k.z * d);
}

void Swarm(inout float3 p, inout float3 n, float id)
{
    float seed = id * 2.13 + _T.w * 57.1;
    float3 h = Hash3(seed), g = Hash3(seed + 9.1);
    float size = _P1.y * lerp(1, 0.35 + 1.3 * h.z, _P1.z);
    float t0 = Hash1(seed + 3) * _P0.w * _T.z, s = _T.y - t0;
    float ang = (id + h.x * 0.7) / max(_Fade.y, 1) * VFX_TAU;
    float3 rad = float3(sin(ang), 0, cos(ang)), c = 0;
    float3x3 R = RotAxis(normalize(g * 2 - 1 + 1e-3), h.x * 6);
    if (id >= _Fade.y || s < 0) { p = 0; return; }

    if (_P0.x < 1.5)            // mảnh văng theo đường đạn, nảy nhẹ rồi nằm yên
    {
        float3 v = rad * _P1.x * (0.35 + 0.8 * h.y) + float3(0, _P0.z * (0.4 + 0.8 * g.y), 0);
        float G = 16, tl = 2 * v.y / G + 0.05, st = min(s, tl);
        c = rad * _P0.y * (0.3 + 0.7 * g.x) + v * st; c.y -= 0.5 * G * st * st;
        c.y = max(c.y, 0) + size * 0.2;
        R = mul(RotAxis(normalize(g * 2 - 1 + 1e-3), st * 9), R);
        size *= 1 - smoothstep(0.75, 1, _T.x);
    }
    else if (_P0.x < 2.5)       // gai, phiến đá bật lên
    {
        float up = EaseOut(s / 0.12, 3) * (1 - EaseIn((_T.x - 0.8) / 0.2, 2));
        R = mul(RotAxis(float3(rad.z, 0, -rad.x), _P1.w * (0.7 + 0.6 * h.y)), RotAxis(float3(0, 1, 0), h.x * 6));
        c = rad * _P0.y * lerp(1, 0.4 + 0.7 * h.y, _P1.z); c.y = (up - 1) * size * 1.2;
    }
    else if (_P0.x < 3.5)       // rơi từ trời xuống
    {
        float f = saturate(s * _P1.x / max(_P0.z, 0.1));
        c = rad * _P0.y * sqrt(h.y); c.y = _P0.z * (1 - f);
        R = RotAxis(float3(1, 0, 0), _P1.w * (g.x - 0.5));
        size *= 1 - smoothstep(0.85, 1, _T.x);
    }
    else                        // lơ lửng quanh thân
    {
        float a2 = ang + _T.y * _P1.x;
        c = float3(sin(a2), 0, cos(a2)) * _P0.y; c.y = _P0.z * (0.6 + 0.8 * h.y) + sin(_T.y * 2 + h.x * 9) * 0.12;
        R = mul(RotAxis(float3(0, 1, 0), _T.y * (h.y - 0.5) * 2), R);
        size *= EaseOut(s / 0.35, 3) * (1 - smoothstep(0.85, 1, _T.x));
    }
    p = mul(R, p) * size + c;
    n = mul(R, n);
}

V2F VertBase(VfxAppdata v)
{
    V2F o;
    float3 p = v.pos, n = v.nrm;
    if (_P0.x > 0.5) Swarm(p, n, v.uv.z);
    float4x4 m = ObjectMatrix();
    o.ws = mul(m, float4(p, 1)).xyz;
    o.n = normalize(mul((float3x3)m, n) + 1e-6);
    o.os = v.pos;
    o.posCS = TransformWorldToHClip(o.ws);
    return o;
}
V2F Vert(VfxAppdata v) { return VertBase(v); }

void DissolveClip(float3 os)
{
    float n = NoiseTex(os.xy * 0.6 + os.z * 0.37 + _T.w).r;
    clip(n - _P2.x * 1.05 + 0.001);
}

float4 Frag(V2F i) : SV_Target
{
    float3 N = normalize(i.n), V = normalize(CameraPos() - i.ws);
    float3 base = _ColB.rgb, emis = 0;
    if (_P2.w > 0.5)            // sàn đá: phiến lớn, khe tối, vành đồng tâm
    {
        float r = length(i.ws.xz);
        float2 g = i.ws.xz / 2.5; float2 id = floor(g), f = abs(frac(g) - 0.5);
        float seam = smoothstep(0.485, 0.5, max(f.x, f.y));
        float n = NoiseTex(i.ws.xz * 0.06).r, n2 = NoiseTex(i.ws.xz * 0.31).a;
        base *= 0.72 + 0.30 * n + 0.22 * n2 + 0.12 * Hash1(id.x * 3.1 + id.y * 17.3);
        float rings = smoothstep(0.06, 0.03, abs(r - 6)) + smoothstep(0.06, 0.03, abs(r - 12)) + smoothstep(0.10, 0.06, abs(r - 18));
        base = lerp(base, _ColC.rgb, saturate(seam * 0.8 + rings * 0.7));
    }
    else
    {
        DissolveClip(i.os);
        float n = NoiseTex(i.os.xy * 0.45 + i.os.z * 0.3 + _T.w).r;
        base = lerp(_ColC.rgb, base, 0.55 + 0.6 * n);
        float edge = smoothstep(0.10, 0, n - _P2.x) * step(0.001, _P2.x);
        float vein = smoothstep(0.07, 0.0, abs(NoiseTex(i.os.xz * 0.5 + i.os.y * 0.4 + _T.w).b - 0.62)) * _P2.y;
        emis += _ColA.rgb * (edge * 2 + vein * 2.2) * _Fade.z;
    }

#ifdef VFX_PREVIEW
    float3 Ld = normalize(float3(0.45, 0.75, -0.35)), Lc = float3(1.15, 1.02, 0.86);
    float shadow = PreviewShadow(i.ws);
    float3 amb = lerp(float3(0.07, 0.07, 0.09), float3(0.15, 0.19, 0.30), N.y * 0.5 + 0.5);
#else
    Light L = GetMainLight(TransformWorldToShadowCoord(i.ws));
    float3 Ld = L.direction, Lc = L.color;
    float shadow = L.shadowAttenuation;
    float3 amb = SampleSH(N);
#endif
    float dim = 1 - _VfxWorldDim;
    float ndl = saturate(dot(N, Ld)) * shadow;
    float3 H = normalize(Ld + V);
    float gloss = _ColB.a;
    float spec = pow(saturate(dot(N, H)), lerp(8, 90, gloss)) * gloss * 1.6 * shadow;
    float3 col = base * (Lc * ndl + amb) * dim + Lc * spec * dim;
    // Sàn tối nhưng vẫn phải ăn màu của chiêu, nên đèn VFX được nhân bù trên sàn
    col += base * VfxPointLights(i.ws, N) * (_P2.w > 0.5 ? 1.8 : 1);
    float rim = pow(1 - saturate(dot(N, V)), 3);
    if (_P2.w < 0.5) emis += _ColA.rgb * rim * _ColA.a * _Fade.z;
    col += emis;
    col = lerp(col, _ColA.rgb * 0.6 + 0.7, _P2.z * 0.75);
    if (_P2.w > 0.5)            // mép sàn tan vào nền trời
    {
        float r = length(i.ws.xz);
        col = lerp(col, lerp(float3(0.007, 0.009, 0.017), float3(0.003, 0.004, 0.007), _VfxWorldDim), smoothstep(22, 44, r));
    }
    return float4(col, 1);
}

float4 FragDepth(V2F i) : SV_Target   { if (_P2.w < 0.5) DissolveClip(i.os); return i.posCS.z; }
float4 FragNormals(V2F i) : SV_Target { if (_P2.w < 0.5) DissolveClip(i.os); return float4(normalize(i.n), 0); }
