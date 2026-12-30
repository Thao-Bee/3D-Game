Shader "TuTien/VfxDecal"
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
        Tags { "RenderPipeline" = "UniversalPipeline" "Queue" = "Transparent" "RenderType" = "Transparent" "IgnoreProjector" = "True" }
        Pass
        {
            Name "Vfx"
            Tags { "LightMode" = "UniversalForward" }
            Blend One OneMinusSrcAlpha
            ZWrite Off
            ZTest LEqual
            Cull Off
            Offset -1, -1
            HLSLPROGRAM
            #pragma target 4.5
            #pragma vertex Vert
            #pragma fragment Frag
            #include "VfxDecal.hlsl"
            ENDHLSL
        }
    }
}
