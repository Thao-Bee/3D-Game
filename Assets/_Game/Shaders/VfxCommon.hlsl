// Phần dùng chung cho mọi shader VFX.
// Toàn bộ chuyển động được tính trong shader từ thời gian của chiêu, CPU không mô phỏng hạt nào.
// VFX_PREVIEW: biến thể dùng cho công cụ xem trước ngoài Unity (Tools/VfxPreview).
#ifndef TUTIEN_VFX_COMMON
#define TUTIEN_VFX_COMMON

#define VFX_UNIFORMS \
    float4 _ColA;    /* rgb: lõi nóng (HDR)   a: tham số phụ của từng shader */ \
    float4 _ColB;    /* rgb: thân             a: tham số phụ */ \
    float4 _ColC;    /* rgb: viền tối         a: độ đục, 0 = cộng sáng, 1 = che nền */ \
    float4 _T;       /* x: tiến trình 0..1    y: giây   z: thời lượng   w: hạt giống */ \
    float4 _Fade;    /* x: độ hiện  y: số bản sao  z: cường độ sáng  w: hạt mềm (m) */ \
    float4 _P0; float4 _P1; float4 _P2; float4 _P3;

#ifdef VFX_PREVIEW
    #include "PreviewPlatform.hlsl"
#else
    #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
    #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/DeclareDepthTexture.hlsl"
    #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/DeclareOpaqueTexture.hlsl"
    VFX_UNIFORMS
    TEXTURE2D(_VfxNoise); SAMPLER(sampler_VfxNoise);
    float4 _VfxLightPos[8];   // xyz: vị trí, w: 1 / bán kính^2
    float4 _VfxLightCol[8];   // rgb: màu đã nhân cường độ
    float  _VfxWorldDim;      // 0 = bình thường, 1 = cảnh tối hẳn

    float4 NoiseTex(float2 uv)             { return SAMPLE_TEXTURE2D(_VfxNoise, sampler_VfxNoise, uv); }
    float4 NoiseTexLod(float2 uv)          { return SAMPLE_TEXTURE2D_LOD(_VfxNoise, sampler_VfxNoise, uv, 0); }
    float2 ScreenUV(float4 posCS)          { return GetNormalizedScreenSpaceUV(posCS); }
    float  SceneEyeDepth(float2 uv)        { return LinearEyeDepth(SampleSceneDepth(uv), _ZBufferParams); }
    float3 SceneColor(float2 uv)           { return SampleSceneColor(uv); }
    float3 CameraPos()                     { return GetCameraPositionWS(); }
    float4x4 ObjectMatrix()                { return GetObjectToWorldMatrix(); }
    float  PixelSize(float eye)            { return 2 * eye / (abs(UNITY_MATRIX_P._m11) * _ScreenParams.y); }
#endif

struct VfxAppdata
{
    float3 pos : POSITION;
    float3 nrm : NORMAL;
    float4 uv  : TEXCOORD0;   // xy: uv của hình, z: chỉ số bản sao, w: tham số hình
};

#define VFX_PI 3.14159265
#define VFX_TAU 6.2831853

float Hash1(float n)  { return frac(sin(n * 127.1 + 3.17) * 43758.5453); }
float3 Hash3(float n) { return float3(Hash1(n), Hash1(n + 17.31), Hash1(n + 41.77)); }

float VNoise(float x, float seed)
{
    float i = floor(x), f = frac(x);
    f = f * f * (3 - 2 * f);
    return lerp(Hash1(i + seed), Hash1(i + 1 + seed), f) * 2 - 1;
}

float2x2 Rot2(float a) { float s = sin(a), c = cos(a); return float2x2(c, -s, s, c); }
float EaseOut(float x, float p) { return 1 - pow(saturate(1 - x), p); }
float EaseIn(float x, float p)  { return pow(saturate(x), p); }
float Band(float x, float c, float w) { return saturate(1 - abs(x - c) / max(w, 1e-4)); }

// Dải ba màu: tối -> thân -> lõi nóng. x > 1 đẩy lõi sáng thêm để ăn bloom.
float3 Ramp(float x)
{
    float3 c = lerp(_ColC.rgb, _ColB.rgb, smoothstep(0.0, 0.5, x));
    c = lerp(c, _ColA.rgb, smoothstep(0.5, 1.0, x));
    return c * (1 + max(x - 1, 0) * 1.5);
}

float SoftFade(float4 posCS, float eyeDepth)
{
    if (_Fade.w <= 0) return 1;
    return saturate((SceneEyeDepth(ScreenUV(posCS)) - eyeDepth) / _Fade.w);
}

// Trộn nhân sẵn alpha: cùng một kiểu blend cho cả lửa cộng sáng lẫn khói che nền.
float4 VfxOut(float3 col, float a)
{
    a = saturate(a) * _Fade.x;
    return float4(col * a * _Fade.z, a * _ColC.a);
}

float3 VfxPointLights(float3 posWS, float3 nrm)
{
    float3 sum = 0;
    for (int i = 0; i < 8; i++)
    {
        float3 d = _VfxLightPos[i].xyz - posWS;
        float d2 = dot(d, d);
        float att = saturate(1 - d2 * _VfxLightPos[i].w);
        float ndl = saturate(dot(nrm, d * rsqrt(d2 + 1e-4)) * 0.7 + 0.3);
        sum += _VfxLightCol[i].rgb * (att * att * ndl);
    }
    return sum;
}
#endif
