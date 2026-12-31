// Ánh sáng, sương, bóng đổ và hoạ tiết dùng chung cho mọi vật trong thế giới.
import * as T from 'three';
import { hAo, mat, N, KT } from './dia-hinh.js';
import { rng } from './nen.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
export const U = { // tham số chung, mọi vật liệu cùng trỏ vào
  uSun: { value: V(.4, .7, .3) }, uNang: { value: V(1, 1, 1) }, uTroiA: { value: V() }, uDatA: { value: V() }, uChan: { value: V() }, uDinh: { value: V() }, uXa: { value: V() }, uMay: { value: V() }, uQuang: { value: V() },
  uT: { value: 0 }, uDem: { value: 0 }, uVu: { value: 0 }, uSuongDay: { value: 1 }, uNg: { value: V() }, uGio: { value: 1 },
  tHat: { value: null }, tDa: { value: null }, tDaM: { value: null }, tDat: { value: null }, tH: { value: null }, tM: { value: null },
  tBG: { value: null }, tBX: { value: null }, mBG: { value: new T.Matrix4() }, mBX: { value: new T.Matrix4() }, uBong: { value: 1 },
  uDen: { value: Array.from({ length: 10 }, () => new T.Vector4(0, -999, 0, 1)) }, uSoDen: { value: 0 }, uDenM: { value: V(1., .55, .2) } };

export const CHUNG = `precision highp float; precision highp sampler2DShadow;
uniform vec3 uSun,uNang,uTroiA,uDatA,uChan,uDinh,uXa,uMay,uQuang,uNg,uDenM;uniform float uT,uDem,uVu,uSuongDay,uGio,uBong;
uniform sampler2D tHat,tDa,tDaM,tDat,tH,tM;uniform sampler2DShadow tBG,tBX;uniform mat4 mBG,mBX;uniform vec4 uDen[10];uniform int uSoDen;
float hatN(vec2 p){return texture(tHat,p).r;}
vec2 caoDat(vec2 p){return texture(tH,(p+${KT / 2}.+.5)/${N}.).rg;}
vec4 matNa(vec2 p){return texture(tM,(p+${KT / 2}.+.5)/${N}.);}
vec3 phapDat(vec2 p){float e=1.;return normalize(vec3(caoDat(p-vec2(e,0)).r-caoDat(p+vec2(e,0)).r,2.*e,caoDat(p-vec2(0,e)).r-caoDat(p+vec2(0,e)).r));}
/* màu cỏ theo chỗ: dùng cho cả mặt đất lẫn ngọn cỏ để hai thứ liền nhau */
vec3 mauCo(vec2 p,vec4 m){float a=texture(tHat,p*.0037).r,b=texture(tHat,p*.017+.3).g;vec3 c=mix(vec3(.270,.335,.060),vec3(.395,.375,.072),smoothstep(.32,.68,a*.7+b*.3));c=mix(c,vec3(.215,.390,.085),smoothstep(.5,.72,b)*.5);c=mix(c,vec3(.120,.270,.075),m.b*.85);c=mix(c,vec3(.200,.250,.085),m.a*.8);return c;}
float bongAt(vec3 P,float d,vec3 Nn){float r=1.;vec4 q=mBG*vec4(P+Nn*.07,1.);vec3 k=q.xyz*.5+.5;
 float vien=max(abs(q.x),abs(q.y));if(vien<.98&&k.z<1.){vec2 e=vec2(.7/2048.);float s=texture(tBG,k+vec3(e.x,e.y*.4,0))+texture(tBG,k+vec3(-e.x*.4,e.y,0))+texture(tBG,k+vec3(-e.x,-e.y*.4,0))+texture(tBG,k+vec3(e.x*.4,-e.y,0));r=s*.25;}else vien=1.;
 float w=smoothstep(.86,.98,vien);if(w>0.){vec4 g=mBX*vec4(P+Nn*.8,1.);vec3 u=g.xyz*.5+.5;float x=max(abs(g.x),abs(g.y))<.995&&u.z<1.?texture(tBX,u):1.;r=mix(r,x,w);}return mix(1.,r,uBong);}
vec3 denLong(vec3 P,vec3 Nn){vec3 s=vec3(0);for(int i=0;i<uSoDen;i++){vec3 d=uDen[i].xyz-P;float l=length(d),R=uDen[i].w,f=max(0.,1.-l/R);s+=uDenM*f*f*(.35+.65*max(0.,dot(Nn,d/max(l,.01))))*(4.2/(1.+l*l*.045));}return s*uDem;}
/* alb: màu tuyến tính, ao: độ hở trời, xg: ánh xuyên qua lá */
vec3 chieuSang(vec3 alb,vec3 Nn,vec3 P,float ao,float xg){float d=distance(P,cameraPosition),nl=dot(Nn,uSun),b=bongAt(P,d,Nn);
 float t=smoothstep(-.04,.62,nl);vec3 E=normalize(cameraPosition-P);
 vec3 a=mix(uDatA,uTroiA,Nn.y*.5+.5)*ao;float xuyen=xg*(.35*max(0.,.5-nl*.5)+.9*pow(max(0.,dot(-E,uSun)),4.));
 vec3 L=a+uNang*b*(t+xuyen);float vienS=pow(1.-max(0.,dot(E,Nn)),4.)*.16*ao;return alb*L+alb*denLong(P,Nn)+uTroiA*vienS*(.3+.7*step(.0,Nn.y));}
/* sương: xa thì ngả màu trời, thấp thì chìm vào biển mây; đêm có Hắc Vụ ngoài vùng đèn đá */
float hatVu(vec3 P){return texture(tHat,P.xz*.006+vec2(uT*.0011,-uT*.0007)).r*.6+texture(tHat,P.xz*.021-vec2(uT*.0018,0.)+P.y*.01).g*.4;}
vec3 mauTroi(vec3 d){float h=max(d.y,0.);vec3 c=mix(uChan,uDinh,1.-exp(-h*3.6));float m=max(0.,dot(d,uSun));c+=uQuang*(pow(m,5.)*.22*exp(-h*2.)+pow(m,60.)*.35);return c;}
vec3 suong(vec3 c,vec3 P){vec3 v=P-cameraPosition;float d=length(v);vec3 r=v/max(d,.001);
 float f=1.-exp(-pow(d/470.,1.2)*uSuongDay);vec3 mx=mix(uXa,uChan,smoothstep(150.,1500.,d));mx+=uQuang*pow(max(0.,dot(r,uSun)),5.)*.22;
 float H=9.,k0=.055,ya=max(cameraPosition.y,-60.)+32.,yb=max(P.y,-70.)+32.,dy=yb-ya;float I=abs(dy)<.05?exp(-ya/H):H*(exp(-ya/H)-exp(-yb/H))/dy;
 float g=1.-exp(-k0*I*d*uSuongDay*(.75+.5*texture(tHat,P.xz*.0021+uT*.0004).r));c=mix(c,mx,f);c=mix(c,uMay+uQuang*pow(max(0.,dot(r,uSun)),4.)*.18,g);
 if(uVu>.01){float an=0.;for(int i=0;i<uSoDen;i++)an=max(an,1.-smoothstep(.55,1.,distance(P,uDen[i].xyz)/(uDen[i].w*1.25)));float n=hatVu(P);float cd=max(0.,P.y-max(0.,caoDat(P.xz).r));float vu=smoothstep(.22,.58,n+.10*sin(uT*.13+P.x*.02))*exp(-cd*.10)*exp(-max(0.,P.y-30.)*.05);vu=max(vu,.55*smoothstep(60.,260.,d)*exp(-max(0.,P.y-10.)*.03));vu*=smoothstep(3.,26.,d)*(1.-an);c=mix(c,vec3(.010,.005,.018)+vec3(.034,.014,.052)*smoothstep(.35,.75,n),vu*uVu*.95);}
 return c;}
`;
export const moi = []; // mọi vật liệu có bóng, để đổi sang bản vẽ bóng
/** Vật liệu chuẩn. vs phải đặt vW (thế giới) và vN; fs đặt o. Phần vẽ bóng dùng lại vs, fs chỉ chạy tới #ifdef BONG. */
export function vl({ vs, fs, u = {}, side = T.FrontSide, trong = false, cong = false, bong = true, ghi = !trong, defines = {}, bongVs }) {
  const uni = { ...U, ...u }, V0 = `out vec3 vW;out vec3 vN;out vec2 vUv;\n${CHUNG}`, F0 = `in vec3 vW;in vec3 vN;in vec2 vUv;layout(location=0) out highp vec4 o;\n${CHUNG}`;
  const m = new T.ShaderMaterial({ glslVersion: T.GLSL3, uniforms: uni, vertexShader: V0 + vs, fragmentShader: F0 + fs, side, transparent: trong || cong, depthWrite: ghi, defines: { ...defines }, blending: cong ? T.AdditiveBlending : trong ? T.CustomBlending : T.NoBlending });
  if (trong && !cong) { m.blendSrc = T.OneFactor; m.blendDst = T.OneMinusSrcAlphaFactor; } // màu nhân sẵn độ đục
  if (bong) { m.bong = new T.ShaderMaterial({ glslVersion: T.GLSL3, uniforms: uni, vertexShader: V0 + (bongVs || vs), fragmentShader: F0 + fs, side: side === T.FrontSide ? T.FrontSide : T.DoubleSide, defines: { ...defines, BONG: 1 } }); }
  return m;
}
export const VS_THUONG = `void main(){vec4 p=vec4(position,1.);vec3 n=normal;
#ifdef USE_INSTANCING
p=instanceMatrix*p;mat3 im=mat3(instanceMatrix);n=im*(n/vec3(dot(im[0],im[0]),dot(im[1],im[1]),dot(im[2],im[2])));
#endif
p=modelMatrix*p;vW=p.xyz;vN=normalize(mat3(modelMatrix)*n);vUv=uv;gl_Position=projectionMatrix*viewMatrix*p;}`;

// ---- Hoạ tiết vẽ bằng máy đồ hoạ lúc mở trang
const HAM = `precision highp float;in vec2 vUv;layout(location=0) out highp vec4 o;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}vec2 h2(vec2 p){return vec2(h1(p),h1(p+17.7));}vec3 h3(vec2 p){return vec3(h1(p),h1(p+17.7),h1(p+41.3));}
float vn(vec2 p,float k){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h1(mod(i,k)),h1(mod(i+vec2(1,0),k)),f.x),mix(h1(mod(i+vec2(0,1),k)),h1(mod(i+vec2(1,1),k)),f.x),f.y);}
float fb(vec2 p,float k,int n){float s=0.,a=.5,t=0.;for(int i=0;i<n;i++){s+=a*vn(p*k,k);t+=a;a*=.5;k*=2.;p+=.137;}return s/t;}
/* ô đá đẽo: mỗi ô Voronoi là một mặt phẳng nghiêng riêng. xy: hướng nghiêng, z: độ cao, w: khoảng cách tới khe */
vec4 deo(vec2 p,float k,float ng){p*=k;vec2 i=floor(p),f=p-i;float a=9.,b=9.;vec2 ca,ra_;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),c=mod(i+g,k),r=g+h2(c+ng)*.9+.05-f;float d=dot(r,r);if(d<a){b=a;a=d;ca=c;ra_=r;}else if(d<b)b=d;}vec3 q=h3(ca+ng+3.);vec2 n=(q.xy-.5)*2.;return vec4(n,q.z*.6+dot(n,-ra_)*.8,sqrt(b)-sqrt(a));}
`;
export function taoHoaTiet(R) {
  const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), sc = new T.Scene(), q = new T.Mesh(new T.PlaneGeometry(2, 2)); sc.add(q);
  const nuong = (w, h, fs, u = {}, lap = true, kieu = T.UnsignedByteType) => { const rt = new T.WebGLRenderTarget(w, h, { type: kieu, depthBuffer: false, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, wrapS: lap ? T.RepeatWrapping : T.ClampToEdgeWrapping, wrapT: lap ? T.RepeatWrapping : T.ClampToEdgeWrapping, anisotropy: 4 });
    q.material = new T.ShaderMaterial({ glslVersion: T.GLSL3, uniforms: u, vertexShader: 'out vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: HAM + fs, blending: T.NoBlending, depthTest: false }); R.setRenderTarget(rt); R.render(sc, cam); R.setRenderTarget(null); q.material.dispose(); return rt.texture; };
  U.tHat.value = nuong(512, 512, `void main(){float a=fb(vUv,4.,6),b=fb(vUv+.37,8.,5),c=1.-deo(vUv,8.,3.).w,d=fb(vUv+.71,32.,3);o=vec4(smoothstep(.2,.8,a),smoothstep(.2,.8,b),c,d);}`);
  // đá: R,G độ nghiêng; B khe nứt; A sáng tối nét cọ
  const cao = nuong(1024, 1024, `void main(){vec2 w=vec2(fb(vUv,6.,3),fb(vUv+.5,6.,3))-.5;vec2 p=vUv+w*.05;vec4 a=deo(p,3.,1.),b=deo(p+w*.02,7.,7.),c=deo(p+.21,17.,13.);float l=fb(vUv*vec2(1.,1.),24.,4),s=fb(vUv+.3,64.,2);
   float khe=min(mix(.25,1.,smoothstep(.0,.035,a.w+.05*(l-.35))),mix(.72,1.,smoothstep(.0,.05,b.w)));float h=a.z*1.15+b.z*.55+c.z*.13+l*.16+s*.05-(1.-smoothstep(0.,.03,a.w))*.10-(1.-smoothstep(0.,.05,b.w))*.05;
   float mau=.55+.24*(h1(floor(a.xy*91.))-.5)+.2*(b.z-.5)+.30*(l-.5)+.1*(s-.5);o=vec4(h*.4+.2,khe,mau,smoothstep(.0,.18,a.w));}`, {}, true, T.HalfFloatType);
  U.tDa.value = nuong(1024, 1024, `uniform sampler2D c;void main(){vec2 e=vec2(1./1024.,0.);float x=texture(c,vUv+e.xy).r-texture(c,vUv-e.xy).r,y=texture(c,vUv+e.yx).r-texture(c,vUv-e.yx).r;vec2 E=e*4.;float X=texture(c,vUv+E.xy).r-texture(c,vUv-E.xy).r,Y=texture(c,vUv+E.yx).r-texture(c,vUv-E.yx).r;vec4 q=texture(c,vUv);vec2 g=vec2(x,y)*26.*.5+vec2(X,Y)*9.;float loi=q.r-(texture(c,vUv+E.xy*2.).r+texture(c,vUv-E.xy*2.).r+texture(c,vUv+E.yx*2.).r+texture(c,vUv-E.yx*2.).r)*.25;o=vec4(clamp(g*.5+.5,0.,1.),q.g,clamp(q.b+loi*3.2,0.,1.));}`, { c: { value: cao } });
  // đất: nét cọ và sỏi
  U.tDat.value = nuong(512, 512, `void main(){float a=fb(vUv,16.,4),b=fb(vUv*1.+.2,48.,3);vec4 s=deo(vUv,26.,5.);float soi=smoothstep(.62,.9,h1(floor(s.xy*77.)))*smoothstep(.02,.16,s.w);o=vec4(a,b,soi,s.z);}`);
  // bốn đám mây tích: RG hướng mặt, B độ dày, A độ đục
  U.tMay = { value: nuong(1024, 1024, `void main(){vec2 u=vUv*2.,c=floor(u),p=fract(u);float g=c.x+c.y*2.;p.x=(p.x-.5)*2.;p.y=p.y*2.-.62;vec2 w=vec2(fb(vUv,10.,5),fb(vUv+.4,10.,5))-.5;p+=w*.17;float ss=0.;vec2 gg=vec2(0.);float day=0.;
   for(int i=0;i<64;i++){vec3 r=h3(vec2(float(i),g*7.+1.));vec3 r2=h3(vec2(float(i)+99.,g*5.+2.));float x=(r.x-.5)*1.5;float dinh=(.62+.3*sin(g*2.+x*3.))*(1.-x*x*1.55);float y=-.40+r.y*r.y*max(0.,dinh)*1.25;float R=(.10+.17*r2.x)*(1.-.45*abs(x));vec2 d=p-vec2(x,y);float l=dot(d,d)/(R*R);if(l<1.){float z=(1.-l)*(1.-l)*R*2.2;ss+=z;gg+=-4.*(1.-l)*d/R*2.2;day+=1.-l;}}
   float ria=fb(vUv+.23,22.,4)-.5;float a=smoothstep(.015,.16,ss+ria*.16)*smoothstep(-.62,-.22,p.y+ria*.2);vec2 v2=vec2(fb(vUv+.004,18.,4)-fb(vUv-.004,18.,4),fb(vUv+vec2(.31,.304),18.,4)-fb(vUv+vec2(.31,.296),18.,4));vec3 nn=normalize(vec3(-gg*.42-v2*6.,1.));vec2 e=smoothstep(vec2(0.),vec2(.04),min(fract(u),1.-fract(u)));a*=e.x*e.y;o=vec4(nn.xy*.5+.5,clamp(day*.22,0.,1.),a);}`, {}, false) };
  // địa hình
  const th = new T.DataTexture(hAo(), N, N, T.RGFormat, T.FloatType); th.minFilter = th.magFilter = R.extensions.has('OES_texture_float_linear') ? T.LinearFilter : T.NearestFilter; th.needsUpdate = true; U.tH.value = th;
  const tm = new T.DataTexture(mat.co, N, N, T.RGBAFormat); tm.minFilter = tm.magFilter = T.LinearFilter; tm.needsUpdate = true; U.tM.value = tm;
  U.tLa = { value: veLa() };
}
/** Tấm lá 2x2: lá tròn, hoa, kim tùng, trúc. R sáng tối, A hình. */
function veLa() { const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'), r = rng(5); g.clearRect(0, 0, 1024, 1024);
  const o = (k, ve, n, R) => { g.save(); g.beginPath(); g.rect(k % 2 * 512, (k >> 1) * 512, 512, 512); g.clip(); g.translate(k % 2 * 512 + 256, (k >> 1) * 512 + 256); for (let i = 0; i < n; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * R, s = 105 + 150 * Math.min(1, i / n * .85 + r() * .25) | 0; g.save(); g.translate(Math.cos(a) * d, Math.sin(a) * d); g.fillStyle = g.strokeStyle = `rgb(${s},${s},${s})`; ve(a, d / R, r); g.restore(); } g.restore(); };
  const la = (l, w) => { g.beginPath(); g.moveTo(0, -l); g.quadraticCurveTo(w, -l * .1, 0, l); g.quadraticCurveTo(-w, -l * .1, 0, -l); g.fill(); };
  o(0, (a, d, r) => { g.rotate(a + 1.57 + (r() - .5) * 1.8); la(38 + 16 * r(), 34); }, 95, 196);
  o(1, (a, d, r) => { g.rotate(r() * 6.28); const s = 17 + 10 * r(); for (let i = 0; i < 5; i++) { g.rotate(1.2566); g.beginPath(); g.ellipse(0, -s * .8, s * .55, s * .8, 0, 0, 7); g.fill(); } }, 105, 200);
  o(2, (a, d, r) => { g.lineWidth = 5; for (let i = 0; i < 15; i++) { const t = -1.5 + 3 * i / 14 + (r() - .5) * .2; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(t) * 62, -Math.cos(t) * 62); g.stroke(); } }, 60, 178);
  o(3, (a, d, r) => { g.rotate(2.6 + (r() - .5) * 1.5); la(62 + 22 * r(), 15); }, 80, 175);
  const t = new T.CanvasTexture(c); t.colorSpace = T.NoColorSpace; t.anisotropy = 4; t.premultiplyAlpha = false; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; // tô lại màu nền trong suốt để rìa lá không viền đen
  const d = g.getImageData(0, 0, 1024, 1024); for (let i = 0; i < d.data.length; i += 4) if (d.data[i + 3] < 8) { d.data[i] = d.data[i + 1] = d.data[i + 2] = 150; } g.putImageData(d, 0, 0); const dt = new T.DataTexture(new Uint8Array(d.data.buffer), 1024, 1024, T.RGBAFormat); dt.generateMipmaps = true; dt.minFilter = T.LinearMipmapLinearFilter; dt.magFilter = T.LinearFilter; dt.anisotropy = 4; dt.needsUpdate = true; return dt; }
