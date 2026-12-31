// Ánh sáng, bóng, sương và hoạ tiết dùng chung. Hướng tới cảm giác phim: nắng xiên, lá trong, đá có ảnh thật.
import * as T from 'three';
import { hAo, mat, N, NUA, B } from './dia-hinh.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
export const U = {
  uSun: { value: V(.78, .55, -.42) }, uNang: { value: V(1, 1, 1) }, uTroiA: { value: V() }, uDatA: { value: V() }, uChan: { value: V() }, uDinh: { value: V() }, uXa: { value: V() }, uMay: { value: V() }, uQuang: { value: V() },
  uT: { value: 0 }, uDem: { value: 0 }, uSuongDay: { value: 1 }, uNg: { value: V() }, uGio: { value: 1 },
  tHat: { value: null }, tDaL: { value: null }, tDaN: { value: null }, tDat: { value: null }, tLa: { value: null }, tH: { value: null }, tM: { value: null },
  tBG: { value: null }, tBX: { value: null }, mBG: { value: new T.Matrix4() }, mBX: { value: new T.Matrix4() }, uBong: { value: 1 },
  uDen: { value: Array.from({ length: 8 }, () => new T.Vector4(0, -999, 0, 1)) }, uSoDen: { value: 0 } };
export const CHUNG = `precision highp float; precision highp sampler2DShadow;
uniform vec3 uSun,uNang,uTroiA,uDatA,uChan,uDinh,uXa,uMay,uQuang,uNg;uniform float uT,uDem,uSuongDay,uGio,uBong;
uniform sampler2D tHat,tDaL,tDaN,tDat,tH,tM;uniform sampler2DShadow tBG,tBX;uniform mat4 mBG,mBX;uniform vec4 uDen[8];uniform int uSoDen;
vec2 uvDat(vec2 p){return ((p+${NUA}.)/${B}+.5)/${N}.;}
vec2 caoDat(vec2 p){return texture(tH,uvDat(p)).rg;}vec4 matNa(vec2 p){return texture(tM,uvDat(p));}
vec3 phapDat(vec2 p){float e=.5;return normalize(vec3(caoDat(p-vec2(e,0)).r-caoDat(p+vec2(e,0)).r,2.*e,caoDat(p-vec2(0,e)).r-caoDat(p+vec2(0,e)).r));}
vec3 mauCo(vec2 p,vec4 m){float a=texture(tHat,p*.011).r,b=texture(tHat,p*.043+.3).g;vec3 c=mix(vec3(.066,.100,.024),vec3(.145,.165,.044),smoothstep(.3,.7,a*.6+b*.4));return mix(c,vec3(.032,.066,.018),m.b*.75);}
float bongAt(vec3 P,vec3 Nn){float r=1.;vec4 q=mBG*vec4(P+Nn*.06,1.);vec3 k=q.xyz*.5+.5;
 float vien=max(abs(q.x),abs(q.y));if(vien<.98&&k.z<1.){vec2 e=vec2(.8/2048.);r=.25*(texture(tBG,k+vec3(e.x,e.y*.4,0))+texture(tBG,k+vec3(-e.x*.4,e.y,0))+texture(tBG,k+vec3(-e.x,-e.y*.4,0))+texture(tBG,k+vec3(e.x*.4,-e.y,0)));}else vien=1.;
 float w=smoothstep(.84,.98,vien);{vec4 g=mBX*vec4(P+Nn*.45,1.);vec3 u=g.xyz*.5+.5;float x=max(abs(g.x),abs(g.y))<.995&&u.z<1.?texture(tBX,u):1.;r=mix(min(r,x),x,w);}return mix(1.,r,uBong);}
vec3 denLong(vec3 P,vec3 Nn){vec3 s=vec3(0);for(int i=0;i<uSoDen;i++){vec3 d=uDen[i].xyz-P;float l=length(d),w=uDen[i].w,f=max(0.,1.-l/abs(w));f*=sqrt(w<0.?max(uDem,.40):uDem);s+=vec3(1.,.50,.17)*f*f*(.35+.65*max(0.,dot(Nn,d/max(l,.01))))*(3.6/(1.+l*l*.10));}return s;}
/* alb tuyến tính; ao độ hở trời; xg ánh xuyên lá; bg độ bóng 0..1 */
vec3 chieuSang(vec3 alb,vec3 Nn,vec3 P,float ao,float xg,float bg){float nl=dot(Nn,uSun),b=bongAt(P,Nn);vec3 E=normalize(cameraPosition-P);
 vec3 a=mix(uDatA,uTroiA,Nn.y*.5+.5)*ao;float t=max(0.,mix(nl,nl*.72+.28,xg));float x=xg*(.42*max(0.,-nl*.6+.4)+1.15*pow(max(0.,dot(-E,uSun)),5.));
 vec3 c=alb*(a+uNang*b*t)+alb*vec3(.98,1.12,.50)*uNang*b*x*.75+alb*denLong(P,Nn);
 vec3 h=normalize(E+uSun);float F=.04+.96*pow(1.-max(0.,dot(E,h)),5.);float m=mix(6.,90.,bg);c+=uNang*b*max(0.,nl)*F*pow(max(0.,dot(Nn,h)),m)*(m+8.)*.04*bg*ao;c+=uTroiA*bg*ao*(.03+.35*pow(1.-max(0.,dot(E,Nn)),5.))*.5;return c;}
vec3 mauTroi(vec3 d){float h=max(d.y,0.);vec3 c=mix(uChan,uDinh,1.-exp(-h*3.2));float m=max(0.,dot(d,uSun));return c+uQuang*(pow(m,5.)*.26*exp(-h*1.4)+pow(m,40.)*.4);}
/* sương phim: xa ngả trắng lam, hướng nắng ngả vàng; hơi nước đọng trên hồ dưới và chân thác */
vec3 suong(vec3 c,vec3 P){vec3 v=P-cameraPosition;float d=length(v);vec3 r=v/max(d,.001);float mt=max(0.,dot(r,uSun));
 float f=1.-exp(-pow(d/640.,1.35)*uSuongDay);vec3 mx=mix(uXa,uChan,smoothstep(150.,1100.,d))+uQuang*(pow(mt,4.)*.24+.01);
 float H=5.,k0=.013,ya=max(cameraPosition.y,-11.)+11.,yb=max(P.y,-11.)+11.,dy=yb-ya;float I=abs(dy)<.05?exp(-ya/H):H*(exp(-ya/H)-exp(-yb/H))/dy;
 float n=texture(tHat,P.xz*.013+vec2(uT*.0021,-uT*.0013)).r;float g=1.-exp(-k0*I*d*uSuongDay*(.35+1.2*n));c=mix(c,mx,f);return mix(c,uMay*.80+uQuang*pow(mt,3.)*.3,g*.85);}
/* đá: ảnh chụp chiếu ba mặt. trả về pháp tuyến trong n, độ khe trong khe */
vec3 daAnh(vec3 P,inout vec3 n,float w,float k,out float khe){vec3 b=pow(abs(n),vec3(4.));b/=b.x+b.y+b.z;vec3 q=P+w*37.;float gan=exp(-distance(P,cameraPosition)*.018);
 vec4 x=texture(tDaL,q.zy*.085*k),y=texture(tDaN,q.xz*.12*k),z=texture(tDaL,q.xy*.085*k),t=x*b.x+y*b.y+z*b.z;vec4 X=texture(tDaN,q.zy*.37*k),Z=texture(tDaN,q.xy*.37*k),d=mix(Z,X,step(b.z,b.x));vec4 L=texture(tDaL,(b.x>b.z?q.zy:q.xy)*.023*k+.3);
 vec2 g=(t.xy-.5)*2.,e=(d.xy-.5)*2.,l=(L.xy-.5)*2.;vec2 s=g*.72+e*.55*gan+l*.6*(1.-b.y);n=normalize(n-(vec3(0,s.y,s.x)*b.x+vec3(s.x,s.y,0)*b.z+vec3(s.x,0,s.y)*b.y));
 khe=t.b*mix(1.,d.b*1.5,.6*gan)*mix(1.,L.b*1.5,.5);khe=clamp(khe*1.7,0.,1.3);return vec3(t.a*.62+d.a*.38,L.a,d.a);}
`;
/** Vật liệu chuẩn. vs đặt vW (thế giới) và vN; fs đặt o. Bản vẽ bóng dùng lại, fs chỉ chạy tới #ifdef BONG. */
export function vl({ vs, fs, u = {}, side = T.FrontSide, trong = false, cong = false, bong = true, ghi = !trong, defines = {} }) {
  const uni = { ...U, ...u }, V0 = `out vec3 vW;out vec3 vN;out vec2 vUv;\n${CHUNG}`, F0 = `in vec3 vW;in vec3 vN;in vec2 vUv;layout(location=0) out highp vec4 o;\n${CHUNG}`;
  const m = new T.ShaderMaterial({ glslVersion: T.GLSL3, uniforms: uni, vertexShader: V0 + vs, fragmentShader: F0 + fs, side, transparent: trong || cong, depthWrite: ghi, defines: { ...defines }, blending: cong ? T.AdditiveBlending : trong ? T.CustomBlending : T.NoBlending });
  if (trong && !cong) { m.blendSrc = T.OneFactor; m.blendDst = T.OneMinusSrcAlphaFactor; }
  if (bong) m.bong = new T.ShaderMaterial({ glslVersion: T.GLSL3, uniforms: uni, vertexShader: V0 + vs, fragmentShader: F0 + fs, side: T.DoubleSide, defines: { ...defines, BONG: 1 } });
  return m; }
export const VS_THUONG = `void main(){vec4 p=vec4(position,1.);vec3 n=normal;
#ifdef USE_INSTANCING
p=instanceMatrix*p;mat3 im=mat3(instanceMatrix);n=im*(n/vec3(dot(im[0],im[0]),dot(im[1],im[1]),dot(im[2],im[2])));
#endif
p=modelMatrix*p;vW=p.xyz;vN=normalize(mat3(modelMatrix)*n);vUv=uv;gl_Position=projectionMatrix*viewMatrix*p;}`;
export const vlDa = vl({ vs: 'in vec4 cM;out vec4 vC;' + VS_THUONG.replace('vUv=uv;', 'vUv=uv;vC=cM;'), fs: `in vec4 vC;void main(){
#ifdef BONG
 o=vec4(1.);
#else
 vec3 n0=normalize(vN),n=n0;float khe;vec3 k=daAnh(vW,n,vC.w,1.,khe);float lon=texture(tHat,vW.xz*.021+vW.y*.017).r,no=texture(tHat,vW.xz*.09+vW.y*.05).g;
 vec3 a=mix(vec3(.060,.062,.058),vec3(.30,.285,.25),smoothstep(.10,.95,k.x*.65+k.y*.35));a=mix(a,a*vec3(1.10,.95,.76),smoothstep(.5,.8,lon)*.6);a=mix(a,a*vec3(.72,.80,.84),smoothstep(.5,.3,lon)*.6);
 float vet=texture(tHat,vec2((vW.x+vW.z)*.11,vW.y*.012)).b;a*=mix(1.,.55,smoothstep(.55,.85,vet)*(1.-abs(n0.y)));a*=vC.rgb;
 float reu=smoothstep(.30,.72,n0.y*.75+n.y*.25+.55*(no-.5)+.30*(lon-.5)+.20*(k.x-.5));vec3 mr=mix(vec3(.020,.034,.009),vec3(.092,.125,.034),texture(tDat,vW.xz*.19+vW.y*.13).r*.6+texture(tDat,vW.xz*.55).r*.4)*(.45+.95*lon);if(vC.w<-.5)reu*=smoothstep(.40,.85,no)*.6;a=mix(a,mr,reu*.92);
 float chan=smoothstep(0.,1.,vUv.y);a=chieuSang(a*mix(.35,1.05,khe),n,vW,min(1.,khe)*mix(.5,1.,chan)*(.55+.45*smoothstep(-.4,.5,n0.y)),reu*.25,.10*(1.-reu));o=vec4(suong(a,vW),1.);
#endif
}` });
// ---- Nhiễu nướng bằng máy đồ hoạ; ảnh đá, đất, lá tải từ thư mục hinh
const HAM = `precision highp float;in vec2 vUv;layout(location=0) out highp vec4 o;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}vec2 h2(vec2 p){return vec2(h1(p),h1(p+17.7));}
float vn(vec2 p,float k){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h1(mod(i,k)),h1(mod(i+vec2(1,0),k)),f.x),mix(h1(mod(i+vec2(0,1),k)),h1(mod(i+vec2(1,1),k)),f.x),f.y);}
float fb(vec2 p,float k,int n){float s=0.,a=.5,t=0.;for(int i=0;i<n;i++){s+=a*vn(p*k,k);t+=a;a*=.5;k*=2.;p+=.137;}return s/t;}
float o1(vec2 p,float k){p*=k;vec2 i=floor(p),f=p-i;float a=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),r=g+h2(mod(i+g,k))-f;a=min(a,dot(r,r));}return sqrt(a);}`;
export async function taoHoaTiet(R) {
  const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), sc = new T.Scene(), q = new T.Mesh(new T.PlaneGeometry(2, 2)); sc.add(q); const rt = new T.WebGLRenderTarget(512, 512, { depthBuffer: false, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, anisotropy: 4 });
  q.material = new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: 'out vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: HAM + 'void main(){o=vec4(smoothstep(.2,.8,fb(vUv,4.,6)),smoothstep(.2,.8,fb(vUv+.37,8.,5)),1.-min(1.,o1(vUv+.02*fb(vUv,16.,3),14.)*1.2),fb(vUv+.71,32.,3));}', blending: T.NoBlending, depthTest: false }); R.setRenderTarget(rt); R.render(sc, cam); R.setRenderTarget(null); q.material.dispose(); U.tHat.value = rt.texture;
  const anh = async (ten, lap) => { const b = await (await fetch(new URL(`./hinh/${ten}.webp`, import.meta.url))).blob(), i = await createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none', imageOrientation: 'flipY' }), t = new T.Texture(i); t.flipY = false; t.premultiplyAlpha = false; t.colorSpace = T.NoColorSpace; t.wrapS = t.wrapT = lap ? T.RepeatWrapping : T.ClampToEdgeWrapping; t.anisotropy = 6; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.needsUpdate = true; return t; };
  [U.tDaL.value, U.tDaN.value, U.tDat.value, U.tLa.value] = await Promise.all([anh('da-lon', 1), anh('da-min', 1), anh('dat', 1), anh('la', 0)]);
  const th = new T.DataTexture(hAo(), N, N, T.RGFormat, T.FloatType); th.minFilter = th.magFilter = R.extensions.has('OES_texture_float_linear') ? T.LinearFilter : T.NearestFilter; th.needsUpdate = true; U.tH.value = th;
  const tm = new T.DataTexture(mat.co, N, N, T.RGBAFormat); tm.minFilter = tm.magFilter = T.LinearFilter; tm.needsUpdate = true; U.tM.value = tm; }
