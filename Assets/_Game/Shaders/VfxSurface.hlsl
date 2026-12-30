// Khối năng lượng trên cầu hoặc trụ: mặt trời, quả cầu lửa, cột lửa, mây xoáy.
// P0: lặp vân u, lặp vân v, trôi u, trôi v
// P1: biên độ phồng, mũ fresnel, ngưỡng rách đầu, ngưỡng rách cuối
// P2: mờ đáy, mờ đỉnh, tốc độ phồng, kiểu
// P3: bán kính đáy, bán kính đỉnh, mũ thân, xoắn (chỉ dùng cho trụ, uv.w = 1)
// Kiểu 0 khí mỏng viền sáng, 1 lửa, 2 mặt trời, 3 nhật thực (lõi đen viền trắng), 4 mây khói, 5 cột sáng
#include "VfxCommon.hlsl"

struct V2F { float4 posCS : SV_POSITION; float4 uv : TEXCOORD0; float3 ws : TEXCOORD1; float3 n : TEXCOORD2; float3 os : TEXCOORD3; };

V2F Vert(VfxAppdata v)
{
    V2F o;
    float3 p = v.pos, n = v.nrm;
    float2 uv = v.uv.xy;
    if (v.uv.w > 0.5)
    {
        float r = lerp(_P3.x, _P3.y, pow(saturate(uv.y), max(_P3.z, 0.05)));
        p.xz *= r;
        uv.x += uv.y * _P3.w;
    }
    float2 q = uv * _P0.xy + _P0.zw * _T.y + _T.w;
    float d = NoiseTexLod(q * 0.5 + _T.y * _P2.z * 0.05).r - 0.5 + 0.5 * (NoiseTexLod(q * 1.3).b - 0.5);
    float pole = v.uv.w > 0.5 ? 1 : smoothstep(0, 0.12, uv.y) * smoothstep(1, 0.88, uv.y);
    p += n * d * _P1.x * pole;
    float4x4 m = ObjectMatrix();
    o.ws = mul(m, float4(p, 1)).xyz;
    o.n = normalize(mul((float3x3)m, n));
    o.posCS = TransformWorldToHClip(o.ws);
    o.uv = float4(v.uv.xy, uv.x, o.posCS.w);
    o.os = v.pos;
    return o;
}

// Vân lấy theo ba mặt để cầu không lộ đường nối và cực
float3 TriNoise(float3 p, float3 n, float2 mv)
{
    float3 w = pow(abs(n), 3); w /= w.x + w.y + w.z;
    return NoiseTex(p.zy + mv).rgb * w.x + NoiseTex(p.xz + mv).rgb * w.y + NoiseTex(p.xy + mv).rgb * w.z;
}

float4 Frag(V2F i) : SV_Target
{
    float3 V = normalize(CameraPos() - i.ws);
    float ndv = abs(dot(normalize(i.n), V));
    float fres = pow(1 - ndv, _P1.y);
    float t = _T.x, x, a;
    float3 n; float2 q;
    bool tube = _P3.x + _P3.y > 0.001;
    if (tube) { q = float2(i.uv.z, i.uv.y) * _P0.xy + _P0.zw * _T.y + _T.w; n = NoiseTex(q).rgb * 0.6 + NoiseTex(q * 2.1 + 0.3).rgb * 0.4; }
    else { float2 mv = _P0.zw * _T.y + _T.w; n = TriNoise(i.os * _P0.x * 0.5, i.os, mv) * 0.6 + TriNoise(i.os * _P0.x * 1.15, i.os, mv * 1.7) * 0.4; }
    float cut = lerp(_P1.z, _P1.w, t);
    float vfade = 1;
    if (tube) vfade = smoothstep(0, max(_P2.x, 1e-3), i.uv.y) * smoothstep(1, 1 - max(_P2.y, 1e-3), i.uv.y);

    if (_P2.w < 0.5)
    {
        a = fres * (0.35 + smoothstep(cut, cut + 0.3, n.r)) ;
        x = fres * 0.8 + n.b * 0.5;
    }
    else if (_P2.w < 1.5)
    {
        float hot = n.r * 0.7 + (1 - n.g) * 0.3 + (tube ? (1 - i.uv.y) * 0.35 - 0.1 : 0);
        a = smoothstep(cut, cut + 0.10, hot);
        x = saturate((hot - cut) * 2.4) * 1.25 * lerp(1, 0.55, t) + ndv * 0.15;
    }
    else if (_P2.w < 2.5)
    {
        float cell = 1 - n.g, fil = pow(n.b, 2);
        a = saturate(ndv * 4);
        x = 0.08 + cell * cell * 0.62 + smoothstep(0.35, 0.8, n.r) * 0.32 + fil * 0.25 + fres * 0.55;
    }
    else if (_P2.w < 3.5)
    {
        float rim = smoothstep(0.55, 0.12, ndv) * smoothstep(0.0, 0.05, ndv);
        return float4(_ColA.rgb * rim * _Fade.z * (0.75 + n.b * 0.6), 1) * _Fade.x;
    }
    else if (_P2.w < 4.5)
    {
        float dens = n.r * 0.7 + n.b * 0.3;
        a = smoothstep(cut, cut + 0.22, dens) * smoothstep(0.0, 0.35, ndv);
        x = saturate(dens * 1.3 - 0.25 + dot(normalize(i.n), float3(0.3, 0.6, 0.2)) * 0.25);
    }
    else
    {
        float beam = pow(ndv, 1.4);
        a = beam * (0.55 + 0.75 * n.b) * (1 - smoothstep(0.35, 1, t));
        x = beam * 1.5;
    }
    // Vách lửa sát ống kính tan đi, để máy quay lọt vào trong không bị phủ màu cả màn hình
    a *= vfade * SoftFade(i.posCS, i.uv.w) * smoothstep(1.0, 4.5, i.uv.w);
    clip(a - 0.002);
    return VfxOut(Ramp(x), a);
}
