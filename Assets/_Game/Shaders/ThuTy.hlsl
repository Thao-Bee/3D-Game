// Original 3D silk, swept membranes, layered scars. Signed coverage; no glow billboard.
#ifndef TUTIEN_THUTY
#define TUTIEN_THUTY
#include "ThuTyCutGeometry.hlsl"
float4 _VfxEndpointPairs[24];
float4 _VfxTargetDelta;
float KHash(float id){return frac(id*.61803398875+.193);}
float KFrame(){return _T.y*_P0.x;}  // local frame; authored frame rate
float KGlobalFrame(){return KFrame()+_P2.z;}
float KLife(){return max(1,_T.z*_P0.x);}
float KIgnite(){return _P0.y;} float KTension(){return _P0.z;} float KCinch(){return _P0.w;}
float KCutOnset(float pair,float k){return _P2.w*(fmod(pair,2.0)+k);}
void KtEnds(float id,out float3 a,out float3 b){
    a=0;b=0;int k=(int)(id+.1);float reach=clamp(_P3.y,.25,10);
    int baseCount=(int)(_P3.w+.5);
    if(k>=baseCount){int extra=k-baseCount; if(extra<(int)_P3.z){a=_VfxEndpointPairs[extra*2].xyz;b=_VfxEndpointPairs[extra*2+1].xyz;}return;}
    float h=Hash1(id*4.13+1.2),g=Hash1(id*3.27+9.0),j=Hash1(id*2.17+17.4),family=fmod(id,4.0);
    // Four diagonally crossing families around the target, with staggered hanging points.
    float w=lerp(1.76,3.75,h);
    if(family<.5){a=float3(-w,.65+2.25*g,-reach*(.96-.32*j));b=float3(w*.79,.65+1.95*j,1.32+.48*g);}
    else if(family<1.5){a=float3(w,.62+1.85*j,-reach*(.91-.37*g));b=float3(-w*.92,.57+1.97*g,1+.64*j);}
    else if(family<2.5){a=float3(-3.25,.5+2.65*h,-reach*(.52-.22*j));b=float3(3.35,.7+2.1*g,.7+.83*j);}
    else {a=float3(w,.5+2.05*h,-reach*(.4-.14*g));b=float3(-3.45,.85+2.2*j,.57+.64*h);}
}
float KPull(float id,float f){return smoothstep(KTension()+.3+KHash(id)*.32,KCinch(),f);}
float3 KtSilk(float u,float id,float f,float companion,float3 a,float3 b){
    float h=KHash(id),j=KHash(id+17),v=sin(saturate(u)*VFX_PI);
    float loose=1-smoothstep(KIgnite(),KTension(),f);
    float t=KPull(id,f);
    float3 focus=float3(0,1.14,.07)+_VfxTargetDelta.xyz;
    float3 sag=float3((h-.5)*.16,-lerp(.38,.78,j),.08*(j-.5))*v*loose;
    // Both ends slide toward the same living point; each cord remains straight
    // after tension. Different travel easing gives a sweeping lattice, not hoops.
    float sign=fmod(id,4)<2?1:-1;
    float pa=saturate(t+.12*sin(VFX_PI*t)*(h-.45));
    float pb=saturate(t-.16*sin(VFX_PI*t)*(j-.40));
    float3 av=a-focus,bv=b-focus;
    float rotate=sign*.19*sin(VFX_PI*t);
    av.xz=mul(Rot2(rotate),av.xz);bv.xz=mul(Rot2(rotate),bv.xz);
    float3 A=focus+av*pow(saturate(1-pa),.75);
    float3 B=focus+bv*pow(saturate(1-pb),.90);
    float3 p=lerp(A,B,u)+sag;
    return p+float3((.5-h)*.018,.035+.018*v,.015*sin(u*VFX_TAU+id))*companion*(1-t);
}
float KPeak(){return max(1,_P0.y);} float KBreak(){return max(KPeak()+1,_P0.z);} float KRecoil(){return max(KBreak()+2,_P0.w);}
float KMarkerBoost(){return 1+.016*max(0,_P3.z);}
float3 KtScar(float u,float id,float f,out float width,out float vis,out float profile){
    float pair=floor(id/3),k=fmod(id,3.0),h=KHash(pair+1),j=KHash(pair+10);
    float onset=KCutOnset(pair,k),time=f-onset,age=max(0,time);
    float cap=KPeak(),br=KBreak(),tail=KRecoil();
    float primary=step(pair,2.5)*step(k,.5);
    float sign=fmod(pair,2)<.5?1:-1;
    // Snap extension at the next authored frame; then rotate, drift and contract continuously.
    float drive=saturate(f/cap),recoil=smoothstep(cap,tail,f);
    float turn=sign*(.28+.14*j)*smoothstep(0,tail*.79,f);
    float a=KtCutAngle(pair)+turn;
    if(_P3.x<.7)a+=(_T.w-.5)*.82; // deterministic variation for compact secondary recipe
    float z=KtCutDepth(pair)+sign*.19*recoil;
    float3 dir=normalize(float3(cos(a+.052*(k-1)),sin(a+.052*(k-1)),z));
    float3 side=normalize(cross(dir,float3(.2,.43,1)));
    float meter=max(.10,_P3.x),boost=KMarkerBoost();
    // Keep the vertical cuts inside the game/side/top frame at maximum marker charge.
    // Marker count adds geometry and width rather than unbounded vertical length.
    float lenBoost=1+.006*max(0,_P3.z);
    float primaryLen=pair<.5?1.64:1.47;
    float extraScale=pair>=6 ? lerp(.81,.68,saturate(abs(z))) : 1;
    float len=KtCutLength(pair)*(1-.17*k)*1.34*meter*lenBoost*lerp(1.39,primaryLen,primary)*extraScale;
    float snap=lerp(.83,1.03,drive)*lerp(1,.66,recoil);
    float3 chest=float3(0,1.20,.07);
    float3 center=chest+float3((h-.5)*.80,(j-.5)*.62,.05+(h-.5)*.78)*meter+
                  side*(k-1)*(.085+.045*j)*meter;
    center+=(dir*sign*(.075+.040*h)+side*(.030+.032*j))*age*meter*boost;
    float d=u*2-1;
    float reveal=saturate(time+.83);
    float q=d*len*(d<0?.57+.15*j:.88+.12*h)*snap;
    float bend=(.018+.03*k)*sin(VFX_PI*u)*meter;
    float3 pos=center+dir*q+side*bend;
    // After the split starts, the two outer pieces recoil independently. The shader
    // hides the continuous joints using the same deterministic fissure coordinates.
    float ga=.24+.10*KHash(id+14),gb=.66+.12*KHash(id+29);
    float fracture=smoothstep(br-.48,tail*.83,f);
    float lobeA=1-smoothstep(ga-.026,ga+.026,u),lobeB=smoothstep(gb-.026,gb+.026,u);
    float loose=(lobeA+lobeB);
    pos+=(dir*(lobeB-lobeA)*(.24+.17*j)+side*(lobeB*sign-lobeA)*(.115+.09*h)+
          float3(0,-.19*loose,0))*fracture*meter;
    // Asymmetric tapered piercing head; a broad section only near the center, sharp tips.
    float shape=saturate(1-abs(d));
    float movingWaist=.58+.08*sign*recoil;
    float belly=pow(saturate(sin(VFX_PI*saturate(u))),.48)*(.76+.24*exp(-abs(u-movingWaist)*5));
    profile=shape*.34+belly*.66;
    float dissipate=smoothstep(cap+.20,tail*.87,f);
    float halfW=k==0?(pair<2.5?.151:pair>=6?.079:.068):k==1?.035:.023;
    width=halfW*meter*boost*(.075+.925*profile)*lerp(.91,1.06,drive)*lerp(1,.13,dissipate);
    vis=step(-.03,time)*reveal*(1-smoothstep(br+1,tail+.40+.20*k,f))*(k==0?.98:k==1?.86:.70);
    return pos;
}
float3 KtPos(float u,float id,float f,float companion,float3 a,float3 b){return KtSilk(u,id,f,companion,a,b);}
V2F ThuTyVert(VfxAppdata v){
    V2F o=(V2F)0;float u=v.uv.x,vertId=v.uv.z;
    float mode=_P1.x;
    if(mode>7.5 && mode<8.5){
        float id=vertId,f=KGlobalFrame();float3 a,b;
        KtEnds(id,a,b);
        float lag=.72+.65*KHash(id+8);
        float lagF=max(KTension(),f-lag);
        float3 p=lerp(KtPos(u,id,lagF,0,a,b),KtPos(u,id,f,0,a,b),v.uv.y);
        float e=smoothstep(_P2.z,_P2.z+1,f)*(1-smoothstep(KCinch()-.7,_P2.y-1.1,f));
        o.posCS=TransformWorldToHClip(mul(ObjectMatrix(),float4(p,1)).xyz);
        o.uv=float4(u,v.uv.y,e,KHash(id));o.d=float3(id,1,2);o.primitiveId=vertId;return o;
    }
    float3 p,q;float halfW,exposure,profile;float f=KFrame();float scar=step(6.5,mode);
    float kind=scar;
    if(mode>8.5){
        // A first burst of splinters follows the blade's swept tangent; at the authored
        // break frame the rest are born from the actual cut and fly outward in 3D.
        float pairs=6+ceil(max(0,_P3.z)/3);
        float pair=fmod(vertId,pairs),cut=pair*3;
        float h=Hash1(vertId*6.29+3.17),j=Hash1(vertId*3.07+9.1),k=Hash1(vertId*7.17+4.13);
        float initial=step(fmod(vertId,3),.5);
        float born=lerp(KBreak()+j*1.65,KCutOnset(pair,0)+h*.9,initial);
        float age=f-born;
        float start=.19+.62*h,w,vi,pro;
        float3 apex=KtScar(start,cut,born,w,vi,pro);
        float3 ahead=KtScar(start+.024,cut,born,w,vi,pro);
        float3 along=normalize(ahead-apex+1e-5);
        float sg=start>.5?1:-1;
        float3 axis=normalize(along*sg*.78+normalize(cross(along,float3(.31,.43,1)))*(j-.5)*1.24+float3(0,(k-.32)*.51,(h-.5)*.36));
        axis=normalize(float3(axis.x,axis.y*.70,axis.z));
        float d=max(0,age);
        float boost=1+.012*max(0,_P3.z);
        float len=(.11+.53*k*k)*boost*(1-smoothstep(1,KRecoil(),d));
        float3 pc=apex+axis*d*(.085+.135*j)*boost+float3(0,-.015*d*d,0);
        p=pc+axis*(u-.5)*len;q=p+axis*.08;
        halfW=(.014+.014*h)*lerp(1,.44,smoothstep(2,KRecoil(),d))*(.18+.82*pow(saturate(sin(VFX_PI*u)),.56));
        exposure=step(0,age)*(1-smoothstep(2,KRecoil()+.4,d))*(.71+.28*k);
        profile=.72;kind=3;
    }else if(scar<.5){
        float id=floor(vertId*.5),companion=fmod(vertId,2),h=KHash(id),a0=KPull(id,f);
        float3 a,b;KtEnds(id,a,b);
        p=KtPos(u,id,f,companion,a,b);q=KtPos(u+.012,id,f,companion,a,b);
        float ignition=smoothstep(KIgnite(),KTension(),f);
        // Crest travels in from BOTH anchored ends; ends remain pinned during charge.
        float k=abs(u-.5),travel=lerp(.45,0,saturate((f-KIgnite())/max(1,KCinch()-KIgnite())));
        float dfront=(k-travel)/.070; float front=exp(-dfront*dfront)*smoothstep(KIgnite()-.4,KIgnite()+.8,f);
        float tail=lerp(.19,.66,ignition)+front*.42;
        float fade=1-smoothstep(_P2.x+.2,_P2.y-.4,f);
        exposure=(companion>.5?.39:1)*saturate(tail)*fade;
        halfW=(companion>.5?.0050:.0134)*(1+.54*front)*(1-.34*smoothstep(KCinch()-1.2,_P2.y-1.7,f))*(.83+.31*h);
        profile=front;
    }else{
        float w,a,b; p=KtScar(u,vertId,f,halfW,exposure,profile);q=KtScar(u+.012,vertId,f,w,a,b);
    }
    float4x4 m=ObjectMatrix();float3 wp=mul(m,float4(p,1)).xyz,wq=mul(m,float4(q,1)).xyz;
    float4 clipP=TransformWorldToHClip(wp),clipQ=TransformWorldToHClip(wq);
#ifndef VFX_PREVIEW
    float2 res=_ScreenParams.xy;
#else
    float2 res=float2(1920,1080);
#endif
    float2 t=(clipQ.xy/max(.001,clipQ.w)-clipP.xy/max(.001,clipP.w))*res;
    float2 n=float2(-t.y,t.x)*rsqrt(max(dot(t,t),1e-8));
    float wpix=halfW/max(PixelSize(clipP.w),.00001);
    // The raster is padded by a pixel; physical thickness is resolved analytically.
    float raster=max(wpix+1.10,1.36);
    clipP.xy+=n*(v.uv.y*2-1)*(raster*2/res)*clipP.w;
    o.posCS=clipP;
    o.uv=float4(u,v.uv.y*2-1,exposure,profile);o.d=float3(vertId,min(1,wpix/.70),kind);o.ribbonPx=float2((v.uv.y*2-1)*raster,wpix);o.primitiveId=vertId;
    return o;
}
// Exact box-filtered strip coverage preserves subpixel strand energy without serration.
float KStripCoverage(float d,float w,float a){return saturate((w+a-d)/(2*a))-saturate((-w+a-d)/(2*a));}
float4 ThuTyFrag(V2F i){
    // Constant per primitive, never feed an interpolated float into floor/fmod.
    i.d.x=floor(i.d.x+.5);
    i.d.x=floor(i.primitiveId+.5);
    float u=i.uv.x,t=min(u,1-u);
    if(i.d.z>1.5 && i.d.z<2.5){
        float v=i.uv.y;
        // Thin swept bands: no wide additive flare. Break up the trailing edge along each strand.
        float ribbon=pow(saturate(v),6.0)*smoothstep(0,.12,t)*(1-smoothstep(.91,1,v));
        float striation=lerp(.18,1,pow(saturate(.5+.5*sin(u*49+i.uv.w*17)),2.1));
        float a=saturate(ribbon*i.uv.z*striation*lerp(.12,.24,step(.65,i.uv.w)));
        return float4(_ColB.rgb*.75*a,a);
    }
    float sd=i.ribbonPx.x, w=max(0,i.ribbonPx.y);
    float aa=clamp(.53*fwidth(sd),.45,.88), c=abs(sd);
    float edge=KStripCoverage(c,w,aa);
    float inner=KStripCoverage(c,w*(i.d.z>.5&&i.d.z<1.5?.205:i.d.z>2.5?.265:.325),aa);
    float core=saturate(inner/max(.001,edge));
    float tip=smoothstep(0,.06,t);
    if(i.d.z>.5)tip*=smoothstep(0,.15,t)*lerp(.46,1,i.uv.w);
    float3 gold=lerp(_ColC.rgb,_ColB.rgb,i.d.z>.5?.94:lerp(.82,1,i.uv.w));
    float3 white=_ColA.rgb*lerp(.65,.94,i.d.z>.5?1:i.uv.w);
    float coverage=1;
    if(i.d.z>.5 && i.d.z<1.5){
        float pair=floor(i.d.x/3),k=fmod(i.d.x,3),onset=KCutOnset(pair,k);
        float age=KFrame()-onset;
        float dir=fmod(pair,2)<.5?u:1-u;
        float head=saturate(.82+age*.94);
        coverage=smoothstep(dir-.095,dir+.03,head);
        float f=KFrame(),breakAge=smoothstep(KBreak()-.90,KRecoil()*.79,f);
        coverage*=smoothstep(0,.075+breakAge*.15,min(u,1-u));
        // Two continuous, growing longitudinal separation gaps. No dither/no random pixel holes.
        // The pieces are still welded at F22; separation starts at the authored break frame.
        float ga=.24+.10*KHash(i.d.x+14),gb=.66+.12*KHash(i.d.x+29);
        float gw=breakAge*(.075+.055*KHash(i.d.x+3));
        float qside=clamp(sd/max(w,.001),-1,1);
        // Chisel fractures are cut on an oblique, chipped edge rather than a
        // perpendicular rectangular mask. Both edges are analytic and AA filtered.
        float jag=(abs(qside+.28)-.55)*(.014+.010*KHash(i.d.x+8));
        float slope=(KHash(i.d.x+8)>.5?1:-1)*(.022+.020*KHash(i.d.x+18));
        float d1=u-ga+qside*slope+jag, d2=u-gb-qside*slope*.70-jag*.67;
        float gu=max(fwidth(d1)*.57,.002), gv=max(fwidth(d2)*.57,.002);
        float g1=KStripCoverage(abs(d1),gw,gu),g2=KStripCoverage(abs(d2),gw*.76,gv);
        coverage*=1-saturate(max(g1,g2));
        // Faceted pigment profile across the real ribbon: ivory center, warm gold shoulder,
        // dark metallic outside bevel. Subtle traveling glint, not broad additive glow.
        float crossSection=saturate(c/max(w,.001));
        float bevel=smoothstep(.62,1,crossSection);
        float crest=exp(-abs(dir-saturate(.28+age*.18))*7);
        gold=lerp(gold,_ColA.rgb*.78,.17*(1-crossSection)+.11*crest);
        gold=lerp(gold,_ColC.rgb,bevel*.55);
        gold*=.93+.10*crest;
        white=lerp(white*.96,gold*.97,breakAge*.70);
        white=lerp(white,_ColA.rgb*1.03,exp(-abs(dir-head)*15)*saturate(1-age*.22));
    }
    if(i.d.z<.5)white*=1+.10*i.uv.w;
    if(i.d.z>2.5){gold=_ColB.rgb;white=_ColA.rgb*.90;tip=smoothstep(0,.21,t);}
    float a=saturate(edge*tip*i.uv.z*_Fade.x*coverage);
    return float4(lerp(gold,white,core)*a,a);
}
#endif
