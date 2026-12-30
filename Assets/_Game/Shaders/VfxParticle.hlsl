// Hạt không trạng thái: vị trí mỗi hạt là hàm của (chỉ số, thời gian), không cần mô phỏng.
// P0: hình phát (0 cầu, 1 vành, 2 đĩa, 3 nón +Z, 4 đường +Z, 5 cột), bán kính, bán kính trong hoặc dài, phần đời dùng để phát
// P1: tốc độ toả, tốc độ lên, tốc độ xoáy, độ ngẫu nhiên
// P2: trọng lực, lực cản, nhiễu loạn, cỡ hạt
// P3: kiểu hạt, độ kéo dài theo vận tốc, đổi cỡ theo đời (0 nhỏ dần, 1 lớn dần, 2 giữ), tỉ lệ đời tối thiểu
// ColA.a: tốc độ dọc +Z     ColB.a: góc nón (rad)
#include "VfxCommon.hlsl"

struct V2F { float4 posCS : SV_POSITION; float4 uv : TEXCOORD0; float4 d : TEXCOORD1; float eye : TEXCOORD2; };

V2F Vert(VfxAppdata v)
{
    V2F o = (V2F)0;
    float id = v.uv.z;
    float seed = id * 1.618 + _T.w * 91.7;
    float3 h = Hash3(seed), g = Hash3(seed + 7.7), k = Hash3(seed + 23.1);
    float birth = k.x * _P0.w * _T.z;
    float life = max((_T.z - birth) * lerp(_P3.w, 1, k.y), 1e-3);
    float s = _T.y - birth;
    float pt = s / life;
    if (id >= _Fade.y || s < 0 || pt >= 1) { o.posCS = float4(2, 2, 2, 1); return o; }

    float ang = h.x * VFX_TAU, r = _P0.y;
    float3 dir, p;
    float ct = h.y * 2 - 1, st = sqrt(saturate(1 - ct * ct));
    float3 sph = float3(st * cos(ang), ct, st * sin(ang));
    if (_P0.x < 0.5)      { dir = sph; p = sph * lerp(_P0.z, r, pow(h.z, 0.333)); }
    else if (_P0.x < 1.5) { dir = float3(cos(ang), 0, sin(ang)); p = dir * lerp(_P0.z, r, h.z); }
    else if (_P0.x < 2.5) { dir = float3(cos(ang), 0, sin(ang)); p = dir * r * sqrt(h.y); }
    else if (_P0.x < 3.5) { float c = _ColB.a * sqrt(h.y); dir = float3(cos(ang) * sin(c), sin(ang) * sin(c), cos(c)); p = dir * r * h.z; }
    else if (_P0.x < 4.5) { dir = float3(cos(ang), sin(ang), 0); p = dir * r * h.y + float3(0, 0, h.z * _P0.z); }
    else if(_P0.x<5.5)    { dir = float3(cos(ang), 0, sin(ang)); p = dir * r * sqrt(h.y) + float3(0, h.z * _P0.z, 0); }
    else { // center-weighted cylinder; broad central density, sparse tails
        dir=float3(cos(ang),0,sin(ang));
        float rad=r*pow(saturate(h.y),1.62);
        p=dir*rad+float3(0,pow(h.z,1.28)*_P0.z*(1-.48*rad/max(r,.001)),0);
    }

    float rnd = lerp(1, 0.25 + 1.5 * g.x, saturate(_P1.w));
    float3 tang = float3(-dir.z, 0, dir.x);
    float3 vel = dir * _P1.x * rnd + float3(0, _P1.y * rnd, 0) + tang * _P1.z + float3(0, 0, _ColA.a * rnd);
    vel += (g - 0.5) * _P1.w * length(_P1.xy) * 0.4;

    float4x4 m = ObjectMatrix();
    float3 velW = mul((float3x3)m, vel);
    float drag = max(_P2.y, 1e-3);
    float ex = exp(-drag * s);
    float3 ws = mul(m, float4(p, 1)).xyz + velW * ((1 - ex) / drag);
    ws.y -= 0.5 * _P2.x * s * s;
    float3 tb = float3(sin(s * 3.1 + g.x * 40), sin(s * 2.3 + g.y * 40), sin(s * 2.7 + g.z * 40));
    ws += tb * _P2.z * saturate(s * 2);
    float3 velNow = velW * ex + float3(0, -_P2.x * s, 0) + tb.yzx * _P2.z;

    float size = _P2.w * lerp(0.45, 1.4, k.z * k.z);
    if(_P0.x>=5.5)size*=lerp(.50,1.54,pow(g.z,2.2));
    if(_P3.x>8.5&&_P3.x<10.5)size=_P2.w*(_P3.x>9.5 ? .94 : (pt<.334?lerp(.86,1.12,pt/.334):lerp(1.12,.47,saturate((pt-.334)/.666))));
    if (_P3.z < 0.5)      size *= pow(1 - pt, 0.6) * smoothstep(0, 0.06, pt);
    else if (_P3.z < 1.5) size *= lerp(0.35, 1.0, EaseOut(pt, 2.5));
    if (ws.y < 0.03 && _P2.x > 0) { ws.y = 0.03; velNow *= 0.05; }

    float3 toCam = normalize(CameraPos() - ws);
    if(_P3.x>8.5&&_P3.x<10.5)ws+=toCam*.23; // anchor at chest, flare sits just on visible surface
    float3 right, up;
    float sp = length(velNow);
    if (_P3.y < -.05) // Thu Ty dust: a vertical fleck in side view, a point from overhead
    {
        float3 rx=cross(float3(0,1,0),toCam); float l2=dot(rx,rx);
        right=normalize(l2>.0001 ? rx : cross(float3(0,0,1),toCam));
        up=normalize(cross(toCam,right))*(1+abs(_P3.y)*sp*saturate(l2*4));
    }
    else if (_P3.y > 0 && sp > 1e-3)
    {
        up = velNow / sp;
        right = normalize(cross(up, toCam) + 1e-5);
        up *= 1 + _P3.y * sp;
    }
    else
    {
        right = normalize(cross(float3(0, 1, 0), toCam));
        up = cross(toCam, right);
        float2x2 rr = Rot2(g.y * VFX_TAU + (g.z - 0.5) * s * 5);
        float3 r2 = right * rr[0].x + up * rr[0].y;
        up = right * rr[1].x + up * rr[1].y;
        right = r2;
        if (_P3.x > 3.5 && _P3.x < 5.5) right *= cos(s * (3 + 6 * g.x) + g.y * 9);   // lá, mảnh: lật trong gió
    }
    float2 c = v.uv.xy * 2 - 1;
    ws += (right * c.x + up * c.y) * size;
    o.posCS = TransformWorldToHClip(ws);
    o.uv = float4(c, pt, g.x);
    o.d = float4(k, 0);
    o.eye = o.posCS.w;
    return o;
}

float4 Frag(V2F i) : SV_Target
{
    float2 c = i.uv.xy; float pt = i.uv.z, rnd = i.uv.w;
    float r = length(c), x, a;
    if (_P3.x < 0.5)                 // quầng mềm
    {
        a = pow(saturate(1 - r), 2.2); x = a * 1.1; a *= 1 - pt;
    }
    else if (_P3.x < 1.5)            // tia lửa kéo dài
    {
        float l = saturate(1 - abs(c.x)) ; float e = saturate(1 - abs(c.y));
        a = pow(l, 3) * sqrt(e); x = pow(l, 5) * 1.6 * (1 - pt * 0.6); a *= 1 - pt * pt;
    }
    else if (_P3.x < 2.5)            // tàn lửa: chấm nhỏ có quầng, nhấp nháy
    {
        a = smoothstep(0.35, 0.15, r) + pow(saturate(1 - r), 3) * 0.5;
        x = lerp(1.4, 0.3, pt); a *= (1 - pt) * (0.65 + 0.35 * sin(i.uv.z * 60 + rnd * 50));
    }
    else if (_P3.x < 3.5)            // khói, bụi: nhiễu bào mòn, có sáng tối giả khối
    {
        float2 q = c * 0.16 + i.d.xy + pt * 0.05;
        float n = NoiseTex(q).r * 0.65 + NoiseTex(q * 2.3).r * 0.35;
        float dens = saturate(1 - r * r) * 1.25;
        a = smoothstep(0.30 + pt * 0.35, 0.75 + pt * 0.3, n * 0.75 + dens * 0.5) * saturate((1 - r) * 3);
        float lit = saturate(0.45 + c.y * 0.3 + (n - 0.5) * 1.1);
        x = lit * lerp(1.0, 0.55, pt) ;
        a *= smoothstep(0, 0.08, pt) * (1 - pt);
    }
    else if (_P3.x < 4.5)            // lá, lông vũ
    {
        float w = 0.42 * sin(saturate(c.y * 0.5 + 0.5) * VFX_PI);
        float barb = 0.8 + 0.2 * sin((c.y + abs(c.x)) * 26);
        a = smoothstep(w, w - 0.08, abs(c.x)) * barb;
        x = 0.45 + 0.6 * smoothstep(0.09, 0, abs(c.x)) + 0.3 * c.y;
        a *= 1 - smoothstep(0.7, 1, pt);
    }
    else if (_P3.x < 5.5)            // mảnh sắc cạnh
    {
        float s = abs(c.x) * 1.7 + abs(c.y);
        a = smoothstep(1, 0.92, s); x = 0.4 + 0.8 * step(0, c.x) * rnd + smoothstep(0.8, 1, s) * 0.5;
        a *= 1 - smoothstep(0.6, 1, pt);
    }
    else if (_P3.x < 6.5)            // giọt nước
    {
        a = smoothstep(0.7, 0.55, r); x = 0.35 + smoothstep(0.35, 0.65, r) * 0.5 + step(length(c - float2(-0.2, 0.25)), 0.16);
        a *= 1 - pt * pt;
    }
    else if(_P3.x>8.5&&_P3.x<10.5){
        // Faceted 4-point star plus smaller diagonal points. No broad glow.
        float2 z=abs(c);
        float2 d=abs(mul(Rot2(.785398),c));
        float steadyMode=step(9.5,_P3.x);
        float slender=lerp(.69,1,steadyMode);
        float a0=max((1-smoothstep(.0,.09*slender*(1-z.x)+.003,z.y))*saturate(1-z.x),
                     (1-smoothstep(.0,.105*slender*(1-z.y)+.003,z.x))*saturate(1-z.y));
        float a1=max((1-smoothstep(.0,.056*slender*(1-d.x)+.002,d.y))*saturate(1-1.7*d.x),
                     (1-smoothstep(.0,.056*slender*(1-d.y)+.002,d.x))*saturate(1-1.7*d.y));
        float center=1-smoothstep(lerp(.032,.052,steadyMode),lerp(.078,.11,steadyMode),r);
        a=saturate(max(a0,max(a1*.76,center)))*(steadyMode>.5 ? 1 : 1-smoothstep(.48,1,pt));
        // Only the needle nucleus is ivory-hot. The long prongs retain golden edges.
        x=steadyMode>.5?lerp(.84,1.18,saturate(center+a0*.7)):lerp(.66,1.10,saturate(center+.44*a0));
    }
    else if (_P3.x > 7.5)            // cụm lửa: nhiễu cuộn bị bào mòn, nguội từ mép vào lõi
    {
        float2 q = c * float2(0.24, 0.15) + i.d.xy;
        float n = NoiseTex(q + float2(0, pt * 0.10)).r * 0.5 + NoiseTex(q * 2.3 - float2(0, pt * 0.16)).b * 0.5;
        float dens = saturate(1 - r * r);
        float cut = lerp(0.18, 0.95, pow(pt, 0.8));
        float h = n * 0.95 + dens * 0.45 - 0.22;
        a = smoothstep(cut, cut + 0.20, h) * saturate((1 - r) * 4);
        x = saturate((h - cut) * 1.7) * lerp(1.15, 0.7, pt) + 0.08;
        a *= smoothstep(0, 0.04, pt);
    }
    else                             // sao loé bốn cánh
    {
        float s = pow(saturate(1 - abs(c.x)), 14) * saturate(1 - abs(c.y)) + pow(saturate(1 - abs(c.y)), 14) * saturate(1 - abs(c.x));
        a = saturate(s + pow(saturate(1 - r), 5)); x = a * 1.5; a *= sin(pt * VFX_PI);
    }
    a *= SoftFade(i.posCS, i.eye);
    clip(a - 0.002);
    return VfxOut(Ramp(x), a);
}
