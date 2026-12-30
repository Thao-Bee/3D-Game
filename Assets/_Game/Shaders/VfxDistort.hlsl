// Khúc xạ không khí. Tấm vuông luôn quay về máy quay.
// P0: kiểu (0 vành sóng, 1 hơi nóng, 2 hút vào tâm), độ mạnh, bề rộng vành, độ viền sáng
#include "VfxCommon.hlsl"

struct V2F { float4 posCS : SV_POSITION; float2 p : TEXCOORD0; float eye : TEXCOORD1; };

V2F Vert(VfxAppdata v)
{
    V2F o;
    float4x4 m = ObjectMatrix();
    float3 c = mul(m, float4(0, 0, 0, 1)).xyz;
    float s = length(mul((float3x3)m, float3(1, 0, 0)));
    float3 f = normalize(CameraPos() - c);
    float3 r = normalize(cross(float3(0, 1, 0), f)), u = cross(f, r);
    o.p = v.uv.xy * 2 - 1;
    o.posCS = TransformWorldToHClip(c + (r * o.p.x + u * o.p.y) * s);
    o.eye = o.posCS.w;
    return o;
}

float4 Frag(V2F i) : SV_Target
{
    float r = length(i.p), t = _T.x;
    clip(1 - r);
    float2 dir = i.p / max(r, 1e-3);
    float k; float2 off;
    if (_P0.x < 0.5)
    {
        float R = EaseOut(t, 3) * (1 - _P0.z);
        k = Band(r, R, _P0.z); k = k * k * (1 - t);
        off = dir * k;
    }
    else if (_P0.x < 1.5)
    {
        float2 n = NoiseTex(i.p * 0.4 - float2(0, _T.y * 0.5)).ra - 0.5;
        k = pow(1 - r, 1.2) * sin(saturate(t) * VFX_PI);
        off = n * k * 2;
    }
    else
    {
        k = pow(1 - r, 2) * sin(saturate(t) * VFX_PI);
        off = -dir * k + float2(-dir.y, dir.x) * k * 0.8;
    }
    float2 uv = ScreenUV(i.posCS);
    off *= _P0.y / max(i.eye * 0.12, 0.4);
    // Chặn mềm độ lệch, rồi tách màu theo một lượng nhỏ cố định: lệch nhiều cũng không ra sọc cầu vồng
    float len = length(off);
    off *= 0.045 / (0.045 + len);
    float2 ca = off / max(length(off), 1e-5) * min(length(off) * 0.05, 0.0008);
    // Không kéo hình của vật đứng trước lớp méo vào nền phía sau nó
    if (SceneEyeDepth(saturate(uv + off)) < i.eye - 0.3) { off = 0; ca = 0; }
    float3 col = float3(SceneColor(saturate(uv + off + ca)).r, SceneColor(saturate(uv + off)).g, SceneColor(saturate(uv + off - ca)).b);
    col += _ColB.rgb * k * _P0.w * _Fade.z;
    float a = saturate(k * 12) * smoothstep(1, 0.9, r) * _Fade.x;
    return float4(col * a, a);
}
