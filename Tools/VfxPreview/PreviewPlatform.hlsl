// Lớp thay thế thư viện URP khi xem trước ngoài Unity.
cbuffer VfxBlock : register(b0)
{
    float4x4 pv_O2W; float4x4 pv_VP; float4 pv_Cam; float4 pv_Screen; float4 pv_Misc; // Misc: x near, y far, z dim
    VFX_UNIFORMS
    float4 _VfxLightPos[8]; float4 _VfxLightCol[8];
    float4 pv_Blob[8];
};
#define _VfxWorldDim pv_Misc.z
Texture2D _VfxNoise : register(t0); SamplerState sNoise : register(s0);
Texture2D _Depth : register(t1);    SamplerState sDepth : register(s1);
Texture2D _Scene : register(t2);    SamplerState sScene : register(s2);
float4 NoiseTex(float2 uv)    { return _VfxNoise.Sample(sNoise, uv); }
float4 NoiseTexLod(float2 uv) { return _VfxNoise.SampleLevel(sNoise, uv, 0); }
float2 ScreenUV(float4 p)     { return p.xy / pv_Screen.xy; }
float SceneEyeDepth(float2 uv){ float z = _Depth.SampleLevel(sDepth, uv, 0).r * 2 - 1; float n = pv_Misc.x, f = pv_Misc.y; return 2 * n * f / (f + n - z * (f - n)); }
float3 SceneColor(float2 uv)  { return _Scene.SampleLevel(sScene, uv, 0).rgb; }
float3 CameraPos()            { return pv_Cam.xyz; }
float4x4 ObjectMatrix()       { return pv_O2W; }
float PixelSize(float eye)    { return 2 * eye / (pv_Misc.w * pv_Screen.y); }
float4 TransformWorldToHClip(float3 p) { return mul(pv_VP, float4(p, 1)); }
float PreviewShadow(float3 ws)
{
    float s = 1; if (ws.y > 0.05) return 1;
    for (int i = 0; i < 8; i++) { float2 d = ws.xz - pv_Blob[i].xz + float2(-0.30, 0.22); s *= 1 - pv_Blob[i].w * 0.75 * smoothstep(0.65, 0.05, length(d)); }
    return s;
}
