#ifndef TUTIEN_CUT_GEOMETRY
#define TUTIEN_CUT_GEOMETRY
float KtCutAngle(float pair){return pair>=5 ? frac(pair*.381966+.21)*6.283185 : pair==0?.31:pair==1?2.24:pair==2?1.32:pair==3?-.30:2.93;}
float KtCutDepth(float pair){return pair>=5 ? (frac(pair*.618034+.27)*2-1)*1.08 : pair==0?.63:pair==1?-.91:pair==2?.32:pair==3?-1.20:.96;}
float KtCutLength(float pair){return pair>=5 ? 1.35+frac(pair*.618034+.11)*.64 : pair==0?2.35:pair==1?2.03:pair==2?1.52:pair==3?1.72:1.10;}
float KtFloorAngle(float pair){float a=KtCutAngle(pair),z=KtCutDepth(pair);return atan2(cos(a),z);}
float KtFloorLength(float pair){return KtCutLength(pair)/2.55;}
#endif
