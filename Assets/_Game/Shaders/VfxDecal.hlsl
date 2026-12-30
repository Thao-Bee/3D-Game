// Hiệu ứng nằm trên mặt đất, vẽ bằng công thức cực nên nét ở mọi khoảng cách.
// P0: kiểu, tốc độ quay, số cạnh, độ dày nét
// P1: tham số từng kiểu     P2: phần đời hiện dần, mốc tắt dần
// Kiểu 0 trận đồ (vành, phù văn, bát quái), 1 sóng chấn vành, 2 vết nứt có nham thạch,
//      3 quầng hoặc vết cháy, 4 vết cắt thẳng, 5 bóng quạ lửa, 6 xoáy hút
#include "VfxCommon.hlsl"

struct V2F { float4 posCS : SV_POSITION; float2 p : TEXCOORD0; float eye : TEXCOORD1; };

V2F Vert(VfxAppdata v)
{
    V2F o;
    float3 ws = mul(ObjectMatrix(), float4(v.pos, 1)).xyz;
    o.posCS = TransformWorldToHClip(ws);
    o.p = v.uv.xy * 2 - 1;
    o.eye = o.posCS.w;
    return o;
}

float Ring(float r, float c, float w, float aa) { return smoothstep(w + aa, w, abs(r - c)); }

// Một quẻ: ba vạch, mỗi vạch liền hoặc đứt theo bit
float Trigram(float2 q, float bits, float aa)
{
    float row = floor(q.y * 3);
    if (q.y < 0 || q.y >= 1 || abs(q.x) > 1) return 0;
    float fy = frac(q.y * 3);
    float bit = fmod(floor(bits / exp2(row)), 2);
    float bar = smoothstep(0.18, 0.26, fy) * smoothstep(0.82, 0.74, fy);
    return bar * (bit > 0.5 ? 1 : smoothstep(0.10, 0.16, abs(q.x)));
}

float Rune(float2 q, float id)      // chữ phù giả: nét ngang dọc chọn theo hạt giống
{
    float2 g = floor(q * float2(3, 4)), f = frac(q * float2(3, 4)) - 0.5;
    float h = Hash1(id * 7.3 + g.x * 3.1 + g.y * 11.7);
    float s = 0;
    if (h > 0.35) s = max(s, smoothstep(0.22, 0.12, abs(f.y)));
    if (h < 0.55) s = max(s, smoothstep(0.22, 0.12, abs(f.x)));
    float2 b = step(0, q) * step(q, 1);
    return s * b.x * b.y;
}

float2 PolarCell(float2 p, float rot, float n, out float id)
{
    float a = atan2(p.x, p.y) / VFX_TAU + rot;
    float s = a * n;
    id = floor(s) - n * floor(floor(s) / n);
    return float2(frac(s), length(p));
}

float4 Frag(V2F i) : SV_Target
{
    float2 p = i.p; float r = length(p), t = _T.x;
    clip(1 - r);
    float aa = max(fwidth(r), 1e-4) * 1.2;
    float fade = smoothstep(0, max(_P2.x, 1e-3), t) * (1 - smoothstep(_P2.y, 1, t));
    float x = 0, a = 0;
    float ang = atan2(p.x, p.y);

    if (_P0.x < 0.5)
    {
        // Trận đồ mở từ tâm ra
        float open = EaseOut(t / max(_P2.x, 1e-3), 3);
        float rot = _T.y * _P0.y, w = _P0.w, id;
        float s = Ring(r, 0.965, w, aa) + Ring(r, 0.80, w * 0.6, aa) + Ring(r, 0.52, w * 0.6, aa) + Ring(r, 0.485, w * 0.4, aa);
        float2 c = PolarCell(p, rot, 36, id);
        s += Rune(float2((c.x - 0.15) / 0.7, (c.y - 0.83) / 0.105), id + _T.w * 50) * 0.8;
        c = PolarCell(p, -rot * 0.6, 8, id);
        s += Trigram(float2((c.x - 0.5) * 3.2, (c.y - 0.57) / 0.17), id, aa);
        // Đa giác sao lồng nhau
        float n = _P0.z;
        for (int k = 0; k < 2; k++)
        {
            float aa2 = ang + rot * (k == 0 ? 3.0 : -3.0) + k * VFX_PI / n;
            float sec = VFX_TAU / n;
            float da = aa2 - sec * floor(aa2 / sec) - sec * 0.5;
            float e = r * cos(da);
            s += Ring(e, 0.475 * cos(sec * 0.5), w * 0.5, aa) * step(r, 0.485);
        }
        s += Ring(r, 0.12, w * 0.6, aa);
        float sweep = pow(frac(ang / VFX_TAU - _T.y * 0.35), 5) * smoothstep(0.5, 0.95, r);
        float glow = pow(saturate(1 - abs(r - 0.88) * 5), 2) * 0.12 + pow(saturate(1 - r), 3) * 0.10;
        float reveal = smoothstep(open + 0.02, open - 0.04, r);
        x = 0.45 + s * (0.5 + sweep) + Band(r, open, 0.06) * 1.2;
        a = (saturate(s) + glow * (1 + sweep * 2) + Band(r, open, 0.05) * (1 - step(0.99, open))) * reveal;
    }
    else if (_P0.x < 1.5)
    {
        // Sóng chấn: vành lan ra, mép ngoài sáng hơn tâm
        float R = EaseOut(t, _P1.x), w = lerp(_P0.w, _P0.w * 0.35, t);
        float n = NoiseTex(float2(ang / VFX_TAU * 3, r * 0.5 - _T.y * 0.4 + _T.w)).r;
        float o = smoothstep(R + aa, R - aa * 2, r);
        float tail = saturate(1 - (R - r) / w);
        a = o * pow(tail, 1.6) * lerp(1, smoothstep(0.25, 0.7, n + tail * 0.35), _P1.y) * (1 - EaseIn(t, 1.6));
        x = pow(tail, 5) * 1.35 + tail * 0.35 + n * 0.15;
        fade = 1;
    }
    else if (_P0.x < 2.5)
    {
        // Vết nứt: đường gãy toả tâm, nguội dần từ mép vào
        float spread = EaseOut(t / max(_P2.x, 1e-3), 3);
        float n = _P0.z, warp = (NoiseTex(p * 0.35 + _T.w).r - 0.5) * 1.6 + (NoiseTex(p * 1.1 + _T.w).a - 0.5) * 0.5;
        float s = (ang + warp * (0.25 + r)) / VFX_TAU * n;
        float cid = floor(s), f = abs(frac(s) - 0.5) * 2 * r * VFX_TAU / n * 0.5;
        float len = spread * (0.45 + 0.55 * Hash1(cid - n * floor(cid / n) + _T.w * 9));
        float w = _P0.w * saturate(1 - r / max(len, 1e-3));
        float crack = smoothstep(w, w * 0.35, abs(f - 0.0)) * step(r, len);
        float cell = NoiseTex(p * 0.8 + _T.w * 3).g;
        float side = smoothstep(0.10, 0.02, abs(cell - 0.5)) * smoothstep(len * 0.6, 0, r) * 0.7;
        float heat = saturate(1.15 - smoothstep(0.15, 0.95, t) * 1.2 - r * 0.35);
        x = (crack + side) * heat * 1.3;
        a = saturate(crack + side + pow(saturate(1 - r / max(spread, 1e-3)), 2) * _P1.x);
        a *= 1;
    }
    else if (_P0.x < 3.5)
    {
        float n = NoiseTex(p * 0.45 + _T.w).r;
        a = pow(saturate(1 - r), 1.5) * lerp(1, smoothstep(0.2, 0.7, n + (1 - r) * 0.4), _P1.x);
        x = (_P1.y > 0) ? saturate(n * 1.3 * (1 - t * _P1.y)) * (1 - r) * 1.6 : a;
    }
    else if (_P0.x < 4.5)
    {
        // Vết cắt trên đất dọc trục Z
        float grow = EaseOut(t / max(_P2.x, 1e-3), 3);
        float l = (p.y + 1) * 0.5;
        float w = _P0.w * sin(saturate(l) * VFX_PI) * (0.7 + 0.6 * NoiseTex(float2(l * 1.7, _T.w)).a);
        float d = abs(p.x + (NoiseTex(float2(l * 0.6, _T.w + 0.3)).r - 0.5) * _P1.x);
        float core = smoothstep(w, w * 0.25, d);
        a = (core + exp(-d * 9) * 0.25) * step(l, grow) * smoothstep(0, 0.05, l);
        x = core * (1.5 - t * 1.3) + 0.2;
    }
    else if (_P0.x < 5.5)
    {
        // Bóng Kim Ô: thân, đầu và đôi cánh xoè, ba chân
        float2 q = float2(abs(p.x), p.y);
        float flap = EaseOut(t / max(_P2.x, 1e-3), 2.5);
        float wing = q.y - (0.42 * sin(saturate(q.x) * 2.4) * flap - 0.08);
        float feather = 0.10 * abs(frac(q.x * 9) - 0.5) + 0.05;
        float wd = 0.34 * (1 - q.x) + feather;
        float m = smoothstep(0.02, 0, wing) * smoothstep(-wd - 0.02, -wd, wing) * step(q.x, 0.92 * flap);
        m = max(m, smoothstep(1, 0.9, length(q / float2(0.13, 0.36))));
        m = max(m, smoothstep(1, 0.88, length((p - float2(0, 0.42)) / float2(0.09, 0.11))));
        m = max(m, smoothstep(0.02, 0.012, abs(q.x - 0.10 - (-q.y - 0.3) * 0.3)) * step(-0.62, q.y) * step(q.y, -0.25));
        m = max(m, smoothstep(0.018, 0.01, q.x) * step(-0.68, p.y) * step(p.y, -0.25));
        float n = NoiseTex(p * 0.6 - float2(0, _T.y * 0.35)).r;
        float burn = smoothstep(t * 1.1 - 0.15, t * 1.1 + 0.1, n + (1 - r) * 0.2);
        a = m * burn; x = 0.12 + n * 0.62 * (1 - t * 0.6) + Band(n + (1 - r) * 0.2, t * 1.1, 0.07) * 0.8;
    }
    else
    {
        // Xoáy hút: cánh tay xoắn chảy vào tâm
        float sp = ang / VFX_TAU * _P0.z + log(r + 0.05) * _P1.x + _T.y * _P0.y;
        float arm = pow(0.5 + 0.5 * sin(sp * VFX_TAU), 3);
        float n = NoiseTex(float2(sp * 0.25, r * 0.6 + _T.y * 0.3)).r;
        a = arm * n * smoothstep(1, 0.6, r) * smoothstep(0.02, 0.2, r);
        x = a * 1.8;
    }
    a *= fade;
    clip(a - 0.002);
    return VfxOut(Ramp(x), a);
}
