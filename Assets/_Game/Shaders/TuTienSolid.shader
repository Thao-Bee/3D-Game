Shader "TuTien/Solid"
{
    Properties
    {
        _ColA ("Lõi", Vector) = (1,1,1,0)
        _ColB ("Thân", Vector) = (.5,.5,.5,0)
        _ColC ("Viền tối", Vector) = (0,0,0,0)
        _T ("Thời gian", Vector) = (0,0,1,0)
        _Fade ("Hiện / số lượng / sáng / mềm", Vector) = (1,1,1,0)
        _P0 ("P0", Vector) = (0,0,0,0)
        _P1 ("P1", Vector) = (0,0,0,0)
        _P2 ("P2", Vector) = (0,0,0,0)
        _P3 ("P3", Vector) = (0,0,0,0)
    }
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "Queue" = "Geometry" "RenderType" = "Opaque" }
        Pass
        {
            Name "Forward"
            Tags { "LightMode" = "UniversalForward" }
            ZWrite On Cull Off
            HLSLPROGRAM
            #pragma target 4.5
            #pragma vertex Vert
            #pragma fragment Frag
            #pragma multi_compile _ _MAIN_LIGHT_SHADOWS _MAIN_LIGHT_SHADOWS_CASCADE
            #pragma multi_compile_fragment _ _SHADOWS_SOFT _SHADOWS_SOFT_LOW _SHADOWS_SOFT_MEDIUM _SHADOWS_SOFT_HIGH
            #include "TuTienSolid.hlsl"
            ENDHLSL
        }
        Pass
        {
            Name "ShadowCaster"
            Tags { "LightMode" = "ShadowCaster" }
            ZWrite On ColorMask 0 Cull Off
            HLSLPROGRAM
            #pragma target 4.5
            #pragma vertex VertShadow
            #pragma fragment FragDepth
            #include "TuTienSolid.hlsl"
            float3 _LightDirection;
            V2F VertShadow(VfxAppdata v)
            {
                V2F o = VertBase(v);
                o.posCS = ApplyShadowClamping(TransformWorldToHClip(ApplyShadowBias(o.ws, o.n, _LightDirection)));
                return o;
            }
            ENDHLSL
        }
        Pass
        {
            Name "DepthOnly"
            Tags { "LightMode" = "DepthOnly" }
            ZWrite On ColorMask R Cull Off
            HLSLPROGRAM
            #pragma target 4.5
            #pragma vertex Vert
            #pragma fragment FragDepth
            #include "TuTienSolid.hlsl"
            ENDHLSL
        }
        Pass
        {
            Name "DepthNormals"
            Tags { "LightMode" = "DepthNormals" }
            ZWrite On Cull Off
            HLSLPROGRAM
            #pragma target 4.5
            #pragma vertex Vert
            #pragma fragment FragNormals
            #include "TuTienSolid.hlsl"
            ENDHLSL
        }
    }
}
