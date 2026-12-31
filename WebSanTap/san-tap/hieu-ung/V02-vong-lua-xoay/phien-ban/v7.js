// Vòng Lửa Xoáy. Xoay thương: mỗi vòng bật ra một vành gió trắng, một mâm lưỡi lửa và lửa vụn; vòng cuối lửa dồn thành ngọn rồi nổ.
// Góc mẫu viết bằng giây video (T0 = lúc bấm), bản chơi có bảng nhịp riêng, dùng chung mọi lớp hình.
import * as T from '../../../vendor/three.module.js';
import { bam_ } from '../../../ban-mau/san-choi/san.js';
const SC = '\n#define SC(v) mix(v,.55-.62*log(max(vec3(.10),1.-((v)-.55)/.45)),step(.55,v))\n';   // phép ngược của máy nén sáng cuối: viết màu như thấy trên hình
const PI = Math.PI, DO_ = PI / 180, T0 = 94.8, O = 1.165, FOV = 43.16;
const khoa = (t, a) => { if (t <= a[0][0]) return a[0][1]; for (let i = 1; i < a.length; i++) if (t < a[i][0]) { const k = (t - a[i - 1][0]) / (a[i][0] - a[i - 1][0]); return a[i - 1][1] + (a[i][1] - a[i - 1][1]) * k; } return a.at(-1)[1]; };
// giây, máy x, y, z, chúi, lệch ngang: dò từ góc ô sàn trong mẫu
const MAY = [[94.8,-0.125,10.781,-20.562,0.3679,-0.0004],[94.9,-0.114,10.799,-20.553,0.3685,0.0],[95.0,-0.115,10.794,-20.551,0.3684,-0.0001],[95.1,-0.106,10.808,-20.55,0.369,0.0004],[95.2,-0.097,10.825,-20.541,0.3696,0.0007],[95.3,-0.084,10.844,-20.528,0.3703,0.0012],[95.4,-0.074,10.865,-20.514,0.3711,0.0017],[95.6,-0.061,10.885,-20.497,0.372,0.0022],[95.8,-0.053,10.899,-20.477,0.3726,0.0026],[95.9,-0.067,10.88,-20.491,0.3717,0.0021],[96.0,-0.083,10.871,-20.497,0.3713,0.0015],[96.2,-0.073,10.883,-20.482,0.3718,0.002],[96.4,-0.057,10.894,-20.475,0.3721,0.0026],[96.6,-0.05,10.897,-20.468,0.3723,0.0028],[96.8,-0.057,10.897,-20.47,0.3721,0.0026],[97.0,-0.068,10.882,-20.472,0.3714,0.0023],[97.2,-0.079,10.869,-20.488,0.3705,0.0019],[97.4,-0.104,10.892,-20.488,0.3712,0.001],[97.6,-0.102,10.899,-20.486,0.3714,0.0011],[97.8,-0.095,10.914,-20.479,0.3718,0.0014],[98.0,-0.094,10.916,-20.476,0.3719,0.0014],[98.2,-0.107,10.9,-20.484,0.3711,0.001],[98.4,-0.126,10.922,-20.472,0.3719,0.0001],[98.6,-0.152,10.914,-20.472,0.3716,-0.0007],[98.8,-0.176,10.911,-20.475,0.3716,-0.0015],[99.0,-0.17,10.939,-20.463,0.3726,-0.0013],[99.2,-0.154,10.967,-20.448,0.3735,-0.0007],[99.4,-0.174,10.963,-20.449,0.3734,-0.0013],[99.6,-0.193,10.943,-20.468,0.3724,-0.002],[99.8,-0.221,10.98,-20.451,0.3737,-0.0028],[100.0,-0.261,10.993,-20.449,0.3742,-0.0042],[100.2,-0.281,10.997,-20.44,0.3745,-0.0049],[100.4,-0.293,11.01,-20.427,0.3751,-0.0052],[100.6,-0.303,11.035,-20.408,0.3763,-0.0056],[100.8,-0.318,11.066,-20.383,0.3777,-0.0061]];
const mayMau = t => { const s = t + T0, v = i => khoa(s, MAY.map(k => [k[0], k[i]])), p = [v(1), v(2), v(3)], th = v(4), ya = v(5); return { p, n: [p[0] - Math.sin(ya) * Math.cos(th), p[1] - Math.sin(th), p[2] + Math.cos(th) * Math.cos(ya)], fov: FOV, lan: 0 }; };
const BIA = [1.81, .78, 6.22];                                                            // cọc bia trong mẫu
// Mỗi vòng: [giây bắt đầu, cỡ, có mâm ngoài, bán kính đầu của vành trắng, nghiêng x, nghiêng z]
const VONG_M = [[94.89, 1, 1, 3.33, .0, .0], [95.385, 1, 1, 3.33, .02, .01], [95.895, 1, 1, 3.33, -.01, .02], [96.425, 1, 1, 3.33, .02, -.01], [96.955, 1, 1, 3.33, .0, .02], [97.10, 1, 0, 3.9, .0, .0]];
const VONG_C = [[.10, 1, 1, 3.0, .10, .07], [.37, 1.3, 1, 3.1, -.09, .08], [.64, 1.75, 1, 3.1, .05, -.07]];
// Nhát chớp: [giây, góc trên màn hình (độ, dương = phải cao), dài m, mạnh]
const CHOP_M = [[94.955, 0, 3.3, 1], [95.455, 10, 3.0, 1], [95.945, -13, 3.0, 1], [96.455, -16, 3.0, 1], [96.965, 3, 3.3, 1], [97.165, -22, 3.6, .9], [97.415, -5, 3.6, 1], [97.60, 24, 3.3, .8], [97.80, 29, 3.4, .9], [98.02, 30, 3.5, 1], [98.24, 22, 3.2, .8], [98.42, -9, 3.6, 1], [98.66, 16, 3.5, .9], [98.86, 0, 3.7, 1], [99.06, 15, 3.6, 1], [99.27, -20, 3.4, 1], [99.44, -11, 3.6, 1], [99.68, 27, 3.4, 1], [99.88, -28, 3.4, 1]];
const CHOP_C = [[1.18, 14, 5.2, 1.2], [1.34, -24, 4.4, 1], [1.52, 32, 4.4, 1], [1.72, -8, 4.6, 1], [1.94, 20, 4, .9]];
export default {
  ten: 'Vòng Lửa Xoáy', moTa: 'Xoay thương ba vòng, lửa quét rộng dần quanh mình, rồi dồn lên mũi thương và bổ xuống đám địch.', tuDo: 1.75, het: 6.1, tam: 24, khung: [1.2],
  canh: { o: O, xoay: 0, a: [.142, .164, .196], b: [.026, .033, .042], suong: [.006, .008, .012], gan: 16, xa: 78, sangTam: 1.2, sangRia: .7, sangBk: 12, sangO: [0, 0], lech: [1.0466 * O, -.2387 * O], ke: 0, van: .5, loang: .25, troiDuoi: [.004, .004, .006], troiTren: [.002, .002, .004], hat: 1, bong: .25, quang: .30, nguong: .66, vien: .3, den: .8, denMau: [.9, .9, 1] },
  mau: { video: 'V02', t0: T0, dai: [0, 5.9], che: [], dich: [], dich_: [0, 8], tuDo: 6, nguoi: [1.0, 1.0, 1.03], may: mayMau, canh: { sangTam: 1, sangRia: .52, sangBk: 6, sangO: [0, -1], van: .35 } },
  dung };

function dung(san) {
  const { kho, scene, dich } = san, { V, S, kep, tron, ra, hat, vet, N } = kho, U = v => ({ value: v }), P = V(), Q = V(), D = V(), A = V();
  const goc = new T.Group(); scene.add(goc);
  const CAM = V(1, .30, .05), GAN = 'float gan_=smoothstep(1.6,4.2,distance(vW,cameraPosition));';   // khoét khi sát ống kính

  // Tấm quay về máy nhưng độ sâu kéo gần máy `keo` mét: chân lửa không bị sàn cắt ngang
  const KEO = { vertexShader: 'uniform float keo;varying vec2 vUv;varying vec3 vW,vN,vL;void main(){vUv=uv;vL=position;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=vec3(0.,1.,0.);vec4 e=viewMatrix*w;gl_Position=projectionMatrix*e;vec4 g=projectionMatrix*vec4(e.xy,min(e.z+keo,-.2),1.);gl_Position.z=g.z/g.w*gl_Position.w;}' };
  // ================= Hình: dải vòng nón. y tính theo hàm của v để có khối cong
  const dai = (r0, r1, y, na = 144, nv = 8) => { const p = [], u = [], x = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= na; i++) { const f = i / na * 2 * PI, v = j / nv, r = r0 + (r1 - r0) * v; p.push(Math.sin(f) * r, y(v, f), Math.cos(f) * r); u.push(i / na, v); } for (let j = 0; j < nv; j++) for (let i = 0; i < na; i++) { const a = j * (na + 1) + i, b = a + na + 1; x.push(a, a + 1, b, b, a + 1, b + 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setAttribute('normal', new T.Float32BufferAttribute(p.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setIndex(x); return g; };

  // ================= Mâm lưỡi lửa: bốn lưỡi khuyết đồng tâm; mép ngoài sắc, phía trong toả; giữa các lưỡi là đỏ sẫm trong
  const vlMam = c => kho.vl(SC + `${GAN}float d=fract(vUv.x-dau),v=vUv.y;if(d>dai_)discard;float k=1.-d/dai_;
    float w0=(texture2D(N,vec2(vUv.x*2.+g0,.3)).r-.5)*.03;float nh=0.,qg=0.;vec4 C=vec4(${c.c.join(',')}),W=vec4(${c.w.join(',')}),H=vec4(${c.h.join(',')});
    for(int i=0;i<4;i++){float e=clamp((d-H[i])/(dai_-H[i]),0.,1.);if(d<H[i])continue;float m=smoothstep(0.,.10,e)*(1.-e),x=C[i]+w0-v;float w=max(W[i]*(.25+.75*smoothstep(0.,.16,e)*pow(1.-e,.6)),fwidth(v)*1.6);
      float fw=fwidth(v);float loi=smoothstep(-.006-fw,.004+fw*.3,x)*smoothstep(w,w*.35,x);nh+=loi*(.35+.65*m)*(.45+.55*smoothstep(1.,.35,e));qg+=step(0.,x)*exp(-x/(W[i]*3.2))*(m*1.15+.12)+step(x,0.)*exp(x*45.)*m*.5;}
    float s1=texture2D(N,vec2(vUv.x*2.+g0,v*3.1)).g,s2=texture2D(N,vec2(vUv.x*5.-t*.4,v*6.+g0)).r;float soi=s1*.6+s2*.4;
    float an=smoothstep(tan_-.05,tan_+.08,soi*.75+.25*k);qg*=.75+.5*soi;
    float dy=day_*(.5+.5*cos(vUv.x*6.283))*smoothstep(.15,.35,d)*smoothstep(0.,.2,v)*smoothstep(1.,.8,v)*(.35+.9*smoothstep(.35,.65,texture2D(N,vec2(vUv.x*2.+g0,v*2.2)).r));float T_=clamp(dy+nh*nong*1.7+qg*nong*(.70+.6*pow(k,3.)),0.,1.6);
    vec3 c=mix(vec3(.34,.018,.012),vec3(.95,.17,.05),smoothstep(.05,.36,T_));c=mix(c,vec3(1.,.52,.12),smoothstep(.34,.66,T_));c=mix(c,vec3(1.,.86,.38),smoothstep(.62,.95,T_));c=mix(c,vec3(1.,.98,.78),smoothstep(.95,1.3,T_));
    float nen=smoothstep(0.,.12,v)*smoothstep(1.,.93,v)*pow(k,.6)*smoothstep(0.,.06,d);
    float a=max(clamp(nh*1.3,0.,1.),max(clamp(qg*.95+.34,0.,.95)*nen,smoothstep(.08,.45,dy)*.94))*an*mo*gan_;o=vec4(SC(c)*a*(1.+.7*smoothstep(.6,1.2,T_)),a*.86);`, { dau: U(0), dai_: U(.5), nong: U(1), tan_: U(0), mo: U(1), t: U(0), g0: U(0), day_: U(0) });
  const CN = { c: ['.40', '.60', '.78', '.965'], w: ['.045', '.05', '.07', '.105'], h: ['.045', '.02', '.035', '.0'] }, CT = { c: ['.32', '.50', '.70', '.95'], w: ['.05', '.05', '.07', '.12'], h: ['.0', '.03', '.015', '.04'] };
  const hNgoai = dai(2.9, 5.15, v => .55 + .20 * v * v), hTrong = dai(1.15, 3.15, v => .42 + .26 * v * v), hCung = dai(4.45, 5.25, v => .95 + .12 * v), hTuong = dai(1, 1.045, v => v, 144, 6), hTuong2 = dai(.955, .985, v => v * .8 + .05, 144, 6), hSoi = dai(.95, 1.08, v => .03 + .10 * (1 - v), 144, 3);

  // ================= Vành gió trắng: nét cọ chạy vòng, mặt trước dày, tan bằng ăn mòn thành sợi
  const vlGio = () => kho.vl(SC + `${GAN}float u=vUv.x,v=vUv.y;float y=v+.10*sin(u*6.283+g0*9.)+.03*sin(u*18.8+g0*5.);
    float a=texture2D(N,vec2(u*2.+g0-t*.10,y*.55+g0)).r,b=texture2D(N,vec2(u*3.+g0*2.-t*.2,y*1.9)).g,c=texture2D(N,vec2(u*4.-g0,y*4.2+.2)).r;
    float n=(a*.50+b*.18+c*.32-.5)*1.55+.5;float truoc=.5+.5*cos((u-.5-lech)*6.283),cao=.30+.62*texture2D(N,vec2(u*2.+g0*3.,.37)).r;
    float m=n+.30*truoc-.14+.18*smoothstep(.5,.0,abs(v-.40))-.55*smoothstep(cao,cao+.5,v)-.30*smoothstep(.20*a+.05,0.,v);
    m-=.20*smoothstep(.46,.70,texture2D(N,vec2(u*3.+g0*2.3,v*.9+.5)).r)*(1.2-truoc)+.26*smoothstep(.55,.25,texture2D(N,vec2(u*4.+g0,v*3.3+.13)).b);
    m-=soi_*(.62*smoothstep(.62,.36,texture2D(N,vec2(u*1.+g0*1.7,.61)).r)+.30*(1.-truoc)+.22*abs(v-.5));
    float an=smoothstep(e_-.02,e_+.045,m),day=smoothstep(e_,e_+.24,m);
    vec3 k=mix(vec3(.56,.50,.43),vec3(.93,.89,.81),day*(.45+.55*truoc)+.25*c);k=mix(k,vec3(1.,.91,.76),nong*truoc*day*.8);
    float al=an*mix(.34,.93,day)*mix(.66,1.,truoc)*mo*gan_;o=vec4(SC(k)*al,al);`, { e_: U(0), nong: U(0), mo: U(1), t: U(0), g0: U(0), lech: U(0), soi_: U(0) });

  // ================= Vệt ám sát đất
  const am = kho.luoi(new T.PlaneGeometry(13, 13).rotateX(-PI / 2), kho.vl(`float r=length(vL.xz),f=atan(vL.x,vL.z)/6.28318;float n=texture2D(N,vec2(f*2.+r*.12,r*.16)).r*.6+texture2D(N,vL.xz*.13).g*.4;float m=smoothstep(2.2,3.8,r)*smoothstep(5.9,4.6,r);o.a=smoothstep(tan_,tan_+.22,n*m+.06*m)*mo;`, { tan_: U(.3), mo: U(0) }), goc, 1); am.position.y = .02;

  const vong = Array.from({ length: 6 }, (_, i) => { const g = new T.Group(); goc.add(g); const n = kho.luoi(hNgoai, vlMam(CN), g, 5 + i * .02), tr = kho.luoi(hTrong, vlMam(CT), g, 5.5), cu = kho.luoi(hCung, vlMam({ c: ['.30', '.44', '.78', '.96'], w: ['.05', '.04', '.13', '.12'], h: ['.1', '.06', '.0', '.02'] }), g, 6), mG = vlGio(), t1 = kho.luoi(hTuong, mG, g, 8.5), t2 = kho.luoi(hTuong2, vlGio(), g, 4.5), so = kho.luoi(hSoi, vlGio(), g, 4); for (const o of [n, tr, cu, t1, t2, so]) o.material.uniforms.g0.value = i * .37 + .13; t2.material.uniforms.g0.value += .5; so.material.uniforms.g0.value += .21; cu.rotation.set(-.15, 0, .02); tr.position.set(.10 + .12 * (i % 3), .05, .22); tr.rotation.set(.03, 0, -.03 + .03 * (i % 3)); n.position.set(-.12, 0, -.1); return { g, n, tr, cu, t1, t2, so }; });

  // ================= Lửa vụn: một lưới nhiều bản, mỗi bản là một mảng lửa quay về máy
  const SL = 420, gV = new T.InstancedBufferGeometry(); gV.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); gV.setIndex([0, 1, 2, 0, 2, 3]);
  const aV = ['a0', 'a1', 'a2'].map(n => { const a = new T.InstancedBufferAttribute(new Float32Array(SL * 4), 4); a.setUsage(T.DynamicDrawUsage); gV.setAttribute(n, a); return a; }); let nV = 0;
  const vun = new T.Mesh(gV, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: { N: U(N) },
    vertexShader: `attribute vec4 a0,a1,a2;varying vec2 p;varying vec4 k,h;varying float gan_;void main(){p=position.xy;k=a1;h=a2;vec4 c=viewMatrix*modelMatrix*vec4(a0.xyz,1.);vec4 e=viewMatrix*modelMatrix*vec4(a0.xyz+vec3(cos(a1.x),a2.w,-sin(a1.x))*.2,1.);vec2 d=normalize(e.xy-c.xy+vec2(1e-5,0.));vec2 q=p*vec2(a1.y,1.)*a0.w;c.xy+=d*q.x+vec2(-d.y,d.x)*q.y;gan_=smoothstep(1.4,4.,-c.z);gl_Position=projectionMatrix*c;vec4 g=projectionMatrix*vec4(c.xy,min(c.z+a0.w*2.6,-.2),1.);gl_Position.z=g.z/g.w*gl_Position.w;}`,
    fragmentShader: SC + `varying vec2 p;varying vec4 k,h;varying float gan_;uniform sampler2D N;void main(){float r=length(p*vec2(1.,1.12));if(r>1.)discard;vec2 s=vec2(fract(k.w*7.31),fract(k.w*3.17));vec2 q=p*vec2(.105*k.y,.165);vec2 b=texture2D(N,q*.9+s.yx).ra-.5;float n=texture2D(N,q+s+b*.22).r*.60+texture2D(N,vec2(q.x*1.3,q.y*2.6)+s*1.7+b*.35).r*.40;
      float m=(1.-r*r)*.46+(n-.5)*2.7-.24-k.z;float an=smoothstep(0.,.20,m);if(an<.01)discard;float d=clamp(m*.80+h.x-.70+(texture2D(N,q*2.3+s.yx+b*.3).r-.5)*.38,0.,1.2);
      vec3 re=mix(vec3(.78,.09,.02),vec3(.80,.20,.42),h.y);vec3 c=mix(re,vec3(1.,.38,.08),smoothstep(.0,.12,d));c=mix(c,vec3(1.,.60,.22),smoothstep(.12,.42,d));c=mix(c,mix(vec3(1.,.87,.60),vec3(1.,.90,.84),h.y),smoothstep(.42,.84,d));
      float a=an*h.z*gan_;gl_FragColor=vec4(SC(c)*a*(1.+.35*smoothstep(.5,.9,d)),a*mix(.35,.92,smoothstep(.0,.35,d)));}` })); vun.frustumCulled = false; vun.renderOrder = 8; goc.add(vun);
  /** xoay: hướng dài của mảng (trong mặt sàn), doc: độ chúi lên, an: ăn mòn (âm = đầy, 1 = hết), nong 0..1, tim: viền hồng tím. */
  const them = (x, y, z, co, xoay, dai_, an, g, nong, tim, mo = 1, doc = 0) => { if (nV >= SL || an > 1.05 || mo < .02) return; const i = nV++ * 4; aV[0].array.set([x, y, z, co], i); aV[1].array.set([xoay, dai_, an, g], i); aV[2].array.set([nong, tim, mo, doc], i); };

  // ================= Lửa lớn: vân sợi cong toả từ gốc, mép rách, chóp đỏ. Ba tấm lệch sâu
  const vlNgon = () => kho.vl(SC + `${GAN}vec2 p=(vUv-vec2(.5,.36))*vec2(2.,1.7);float r=length(p),f=atan(p.x,p.y);vec2 dx=vec2(sin(huong),cos(huong));
    vec2 w=texture2D(N,p*.35+vec2(g0,-t*.35)).ra-.5;float vo=texture2D(N,vec2(f*.32+g0+floor(nhip)*.37,t*.22+g0)).r*.62+texture2D(N,vec2(f*.95+g0*3.+floor(nhip)*.21,t*.5)).r*.38;
    float R=(.40+1.25*pow(max(vo-.14,0.),1.35))*(.86+.28*cos(f-huong*.4))*no_;
    float cs=cos(r*.9*xo+huong),sn=sin(r*.9*xo+huong);vec2 q=mat2(cs,-sn,sn,cs)*(p+w*.34);
    float s1=texture2D(N,vec2(q.x*1.15+g0,q.y*.26-t*.9)).r,s2=texture2D(N,vec2(q.x*3.4,q.y*.55-t*1.4+g0)).g,s3=texture2D(N,vec2(q.x*2.1+.4,q.y*.8-t*1.1)).r;float soi=s1*.45+s2*.20+s3*.35;
    float m=(R-r)*1.8+(soi-.5)*1.25*smoothstep(.10,.6,r)+.10-tan_*(1.+.5*p.y);float an=smoothstep(0.,.05,m);if(an<.01)discard;
    float d=clamp(m*.62+(soi-.5)*.75+.42*smoothstep(.70,.0,r)+.17-.24*smoothstep(.25,.8,p.y),0.,1.2);
    vec3 c=mix(vec3(.60,.03,.012),vec3(.95,.20,.04),smoothstep(.02,.24,d));c=mix(c,vec3(1.,.47,.10),smoothstep(.22,.44,d));c=mix(c,vec3(1.,.70,.25),smoothstep(.42,.68,d));c=mix(c,vec3(1.,.93,.60),smoothstep(.72,1.05,d));
    float a=an*mo*gan_*smoothstep(1.,.9,max(abs(vUv.x-.5),abs(vUv.y-.5))*2.);o=vec4(SC(c)*a*mix(.55,1.,smoothstep(.0,.3,d)),a*mix(.25,.95,smoothstep(.02,.38,d)));`, { t: U(0), g0: U(0), huong: U(0), no_: U(1), xo: U(1), tan_: U(0), mo: U(1), nhip: U(0), keo: U(2) }, KEO);
  const ngon = [0, 1, 2].map(i => { const o = kho.tamMay(vlNgon(), 9 + i * .3); o.material.uniforms.g0.value = i * .413 + .07; return o; });
  // ================= Chớp thoi
  const thoi = [0, 1].map(i => kho.tamMay(kho.vl(SC + `vec2 p=(vUv-.5)*2.;float cs=cos(goc_),sn=sin(goc_);p=mat2(cs,-sn,sn,cs)*p;float x=abs(p.x),w=.085*pow(max(0.,1.-x/dai_),1.35)*beo;float y=abs(p.y)/max(w,.0006);float n=.8+.4*texture2D(N,vec2(p.x*.7,goc_+p.y*2.)).g;
    float l=smoothstep(1.,.25,y)*step(x,dai_),g=exp(-y*y*.10)*step(x,dai_)*smoothstep(1.,.5,x/dai_);vec3 c=mix(vec3(1.,.36,.06),vec3(1.,.90,.50),smoothstep(.15,.75,l*n*manh*(1.2-x)));c=mix(c,vec3(1.,1.,.90),smoothstep(.62,1.05,l*manh*(1.2-x)));
    float q=pow(max(0.,1.-length(p*vec2(.95,1.5))),2.2);float g2=exp(-abs(p.y)*9.)*pow(max(0.,1.-x/dai_),1.2);o.rgb=(SC(c)*l+vec3(1.,.36,.05)*g*.42+vec3(1.05,.42,.06)*g2*1.1+vec3(1.,.40,.07)*q*.8)*min(manh,1.);o.a=l*.9*min(manh,1.);`, { goc_: U(0), dai_: U(.9), beo: U(1), manh: U(0), keo: U(2) }, KEO), 12 + i));
  // ================= Quầng riêng: cam đỏ, rìa đỏ sẫm
  const quang = [0, 1, 2].map(i => kho.tamMay(kho.vl(`float r=length(vUv-.5)*2.;float a=pow(max(0.,1.-r),2.);o.rgb=(vec3(.42,.085,.008)*a+vec3(.55,.20,.03)*a*a*.7)*mo;`, { mo: U(0), keo: U(4) }, KEO), 3));
  // quầng bám theo vành: vòng sáng cam mềm, đúng hình vành chứ không phải một đốm tròn
  const quangV = kho.luoi(new T.PlaneGeometry(20, 20).rotateX(-PI / 2), kho.vl(`float r=length(vL.xz),x=r-bk;float a=exp(-x*x/(x>0.?1.7:1.1))*smoothstep(10.,6.,r)*(.75+.25*cos(atan(vL.x,vL.z)-3.14));o.rgb=(vec3(.56,.105,.010)*a+vec3(.42,.16,.02)*a*a)*mo;`, { mo: U(0), bk: U(4) }), goc, 3.5); quangV.position.y = .5;

  // ================= Thương, cọc bia
  const thuong = new T.Group(); scene.add(thuong); { const m = kho.vl('float d=.35+.65*max(0.,dot(normalize(vN),normalize(vec3(.4,.8,-.4))));vec3 c=mix(vec3(.10,.085,.085),vec3(.55,.56,.60),step(.80,vL.z));o=vec4(c*d+vec3(1.,.38,.08)*nong*smoothstep(-.2,1.6,vL.z)*(.4+.8*texture2D(N,vL.zx*.8).r),1.);', { nong: U(0) }, { depthWrite: true, transparent: false, blending: 0 }); thuong.userData.m = m;
    const can = new T.CylinderGeometry(.022, .026, 2.3, 8).rotateX(PI / 2).translate(0, 0, -.30), luoi_ = new T.CylinderGeometry(0, .085, .62, 4).scale(1, 1, .28).rotateX(PI / 2).translate(0, 0, 1.15), vanh = new T.TorusGeometry(.07, .025, 6, 14).translate(0, 0, .84); for (const h of [can, luoi_, vanh]) kho.luoi(h, m, thuong, 0); }
  const bia = kho.luoi(new T.CapsuleGeometry(.275, .76, 8, 20), kho.vl('float d=.55+.45*dot(normalize(vN),normalize(vec3(.2,.8,-.5)));o=vec4(vec3(.40,.41,.43)*d+vec3(.5,.2,.05)*nong,1.);', { nong: U(0) }, { depthWrite: true, transparent: false, blending: 0 }), goc, 0); bia.position.set(...BIA);
  const cat = []; san.ng.root.traverse(o => { if (o.isMesh && (o === san.ng.vay || o.geometry.type === 'ConeGeometry' || o.material.color?.getHex() === 0x0b0a0c)) cat.push(o); }); const datAo = v => { for (const o of cat) o.visible = v; };

  // ---- góc xoay của người và thương. Chiều xoay: phải → trước máy → trái
  const xoayN = (s, M) => M ? khoa(s, [[94.8, -1.9], [94.89, -2.4], [94.95, -3.4], [97.1, -3.4 - 2 * PI * 4.1], [97.32, -10 * PI]]) : khoa(s, [[0, 0], [.08, .9], [.92, .9 - 2 * PI * 3.143]]);
  let gio_ = -1, C_ = null;
  san.sauDang.push(() => { if (gio_ < 0) return; const M = C_.mau, s = M ? gio_ + T0 : gio_, r = san.ng.root, x = xoayN(s, M); if (M ? s < 97.32 : s < .92) r.rotation.y += x;
    const y = r.position.y, f = r.rotation.y; if (M) { const d = s > 97.32; D.set(Math.sin(f + (d ? 1.9 : .2)), d ? -.55 : .0, Math.cos(f + (d ? 1.9 : .2))).normalize(); thuong.position.set(r.position.x + (d ? .55 : 0), d ? .65 : 1.0, r.position.z).addScaledVector(D, .4); }
    else { const n = S(.80, .95, s) * (1 - S(1.07, 1.17, s)), h = S(1.07, 1.17, s); D.set(Math.sin(f), 0, Math.cos(f)); const e = tron(tron(.0, 1.35, n), -.25, h); D.multiplyScalar(Math.cos(e)); D.y = Math.sin(e); thuong.position.set(r.position.x, y + 1.05 + .45 * n, r.position.z).addScaledVector(D, .55 + .25 * h).add(P.set(-Math.cos(f) * .22, 0, Math.sin(f) * .22)); }
    thuong.quaternion.setFromUnitVectors(P.set(0, 0, 1), D); });

  const an = () => { goc.visible = thuong.visible = false; for (const o of [...ngon, ...thoi, ...quang]) o.visible = false; datAo(true); gio_ = -1; };
  return { an,
    bam(c) { if (c.mau) return; const M = V(1, .42, .10); for (const e of dich) { if (e.tat) continue; const dx = e.x - c.ox, dz = e.z - c.oz, q = Math.hypot(dx, dz), gan = Math.hypot(e.x - c.tx, e.z - c.tz); if (q > 10.5 && gan > 5.5) continue; const l = c.luc + (q < 10.5 ? .74 + .008 * q : 1.2); san.trung(e, { choang: l, hat: c.luc + 1.22 + .03 * gan, goc: Math.atan2(dx, dz), xa: 4.2, cao: 1.25, mau: M, chop: [l, c.luc + 1.22, c.luc + 1.36, c.luc + 1.54] }); } },
    may: t => ({ xa: 2.6 * S(.05, .5, t) * (1 - S(2.0, 2.8, t)), cao: .5 * S(.05, .5, t) * (1 - S(2.0, 2.8, t)), toi: 3.0 * S(.9, 1.2, t) * (1 - S(2.0, 2.7, t)) }),
    nguoi(t, c) {
      if (c.mau) { const s = t + T0, d = S(97.22, 97.36, s), w = Math.sin(s * 11), k = 1 - d; return { ps: { y: -.10 * k * (.6 + .4 * w), cui: .42 * k * (.7 + .4 * w), vaiP: [-1.15 * k, .1 * k + .02, 0], khuyuP: .35 * k + .12, vaiT: [-1.0 * k, .12 * k + .02, 0], khuyuT: .4 * k + .12, duiP: -.55 * k, goiP: .75 * k, duiT: .35 * k, goiT: .5 * k } }; }
      const v = S(.02, .12, t) * (1 - S(.84, .95, t)), n = S(.80, .95, t) * (1 - S(1.07, 1.16, t)), h = S(1.07, 1.16, t) * (1 - S(1.5, 1.75, t));
      return { y: .55 * n * (1 - .2 * n), ps: { y: -.16 * v - .22 * h, cui: .34 * v - .28 * n + .62 * h, vaiP: [-1.35 * v - 2.75 * n - 1.25 * h, .15, 0], khuyuP: .25 + .1 * n, vaiT: [-1.1 * v - 2.6 * n - 1.05 * h, .15, 0], khuyuT: .45, duiP: -.55 * v - .5 * n - .95 * h, goiP: .8 * v + .9 * n + 1.1 * h, duiT: .4 * v + .2 * n + .5 * h, goiT: .5 * v + .7 * n + .5 * h } }; },
    ve(t, c) {
      const M = c.mau, s = M ? t + T0 : t; gio_ = t; C_ = c; goc.visible = true; goc.position.set(c.ox, 0, c.oz); goc.rotation.y = c.og; goc.updateMatrixWorld(true); datAo(!M);
      const L = (x, y, z, o) => o.set(x, y, z).applyMatrix4(goc.matrixWorld), H = (x, y, z, w, m, k, me = 1) => hat(L(x, y, z, P), w, m, k, me), SG = (x, y, z, m, k, r) => { L(x, y, z, P); san.sang(P.x, P.y, P.z, m, k, r); };
      nV = 0; let sangV = 0, bkV = 3.6; bia.visible = M; thuong.visible = M || t < 1.8;
      const VG = M ? VONG_M : VONG_C, nhanh = M ? 1 : 1.35;
      // ---------- từng vòng xoay
      vong.forEach((o, i) => {
        const q = VG[i], a = q ? (s - q[0]) * nhanh : -1; o.g.visible = a > 0 && a < 1.25; if (!o.g.visible) return; const [, co, ngoai, R0] = q; o.g.scale.set(co, 1 + (co - 1) * .5, co); o.g.rotation.set(q[4], 0, q[5]); const cuoi = M && i > 3;
        { const e = khoa(a, [[0, .36], [.05, .29], [.2, .30], [.32, .42], [.45, .55], [.7, .66], [1.1, .80]]), R = khoa(a, [[0, R0], [.10, R0 + .1], [.23, Math.max(4.0, R0)], [.43, 4.75], [.7, 5.1], [1.2, 5.25]]), h = khoa(a, [[0, 1.35], [.12, 1.35], [.3, .95], [.45, .5], [.7, .30]]);
          for (const [m, k, g] of [[o.t1, 1, 0], [o.t2, .92, .06]]) { m.visible = a < (k < 1 ? .5 : .85); m.scale.set(R, h * k, R); const u = m.material.uniforms; u.e_.value = e + g; u.t.value = a; u.soi_.value = S(.22, .5, a); u.nong.value = S(.03, .15, a) * (1 - S(.3, .5, a)) * (M ? 1 : .5); u.mo.value = khoa(a, [[0, .75], [.03, 1], [.6, 1], [.85, 0]]) * (k < 1 ? .8 : 1); }
          { o.so.visible = a > .25; o.so.scale.set(R * 1.02, 1, R * 1.02); const u = o.so.material.uniforms; u.e_.value = khoa(a, [[.25, .65], [.45, M && i < 5 ? .58 : .46], [.8, M && i < 5 ? .66 : .62], [1.2, .82]]); u.t.value = a * .3; u.soi_.value = 1; u.mo.value = .8 * S(.25, .4, a) * (1 - S(1.0, 1.25, a)); u.lech.value = -.06; } }
        const dat = (m, hien, dau, dl, nong, tn, mo) => { m.visible = !!hien; if (!hien) return; const u = m.material.uniforms; u.dau.value = dau / 360; u.dai_.value = dl / 360; u.nong.value = nong * (M ? 1 : .74); u.tan_.value = tn; u.mo.value = mo; u.t.value = a; };
        o.tr.material.uniforms.day_.value = .85 * S(.25, .42, a) * (1 - S(.62, .95, a)); const dut = M && i > 3 ? S(97.24, 97.44, s) : 0;
        dat(o.n, ngoai && a < .62, khoa(a, [[0, -130], [.03, -182], [.10, -205], [.2, -262], [.32, -345], [.5, -430], [.62, -470]]), khoa(a, [[0, 70], [.03, 150], [.12, 220], [.3, 270]]), khoa(a, [[0, 1.1], [.2, 1.0], [.35, .62], [.62, .35]]), khoa(a, [[.15, .0], [.4, .42], [.62, .85]]), 1);
        dat(o.tr, a > .08 && a < .98, khoa(a, [[.08, -150], [.2, -190], [.32, -235], [.43, -272], [.6, -335], [.8, -440], [.98, -500]]), khoa(a, [[.08, 40], [.2, 170], [.42, 330], [.9, 358]]), khoa(a, [[.08, .9], [.3, 1.05], [.45, .95], [.6, .62], [.95, .40]]), khoa(a, [[.55, .0], [.8, .42], [.98, .9]]) + dut, 1);
        dat(o.cu, ngoai && a > .2 && a < 1.0, khoa(a, [[.2, -235], [.32, -300], [.45, -360], [.7, -455], [1, -540]]), khoa(a, [[.2, 20], [.4, 130], [1, 150]]), khoa(a, [[.2, .62], [.5, .40], [.7, .32], [1, .22]]), khoa(a, [[.7, 0], [1, .8]]) + dut, .95);
        const n = khoa(a, [[0, .5], [.06, 1], [.25, 1], [.45, .55], [.8, 0]]) * (cuoi ? .8 : 1); sangV = Math.max(sangV, n); if (n > .3) bkV = Math.max(bkV, 3.6 * co);
        // lửa vụn theo vành: mỗi mảng có giờ hiện, tan riêng
        const sl = M ? (i === 5 ? 34 : 72) : 46; for (let j = 0; j < sl; j++) { const g = i * 97 + j, f = j / sl * 2 * PI + bam_(g, 1) * .35, b0 = .02 + .12 * bam_(g, 2), dl = .40 + .42 * bam_(g, 3) ** 1.3, u = (a - b0) / dl; if (u <= 0 || u >= 1) continue; const ro = khoa(a, [[0, R0 + .25], [.25, 4.15], [.5, 4.75], [1, 5.1]]) * co + (bam_(g, 4) - .45) * 1.3 * co, ff = f - a * .55, lon = bam_(g, 5); const w = (.42 + .50 * lon * lon) * (.7 + .5 * S(0, .25, u)); them(Math.sin(ff) * ro, .30 + .75 * bam_(g, 6) + .5 * u, Math.cos(ff) * ro, w * (1 + (co - 1) * .35), ff + PI + (bam_(g, 7) - .5) * .9, 1.35 + .8 * bam_(g, 8), khoa(u, [[0, .5], [.15, .08], [.4, .22], [.7, .60], [1, 1.0]]), bam_(g, 9) * 9 + Math.floor(a * 15) * .013, khoa(u, [[0, 1.05], [.35, 1.12], [.6, .95], [1, .7]]), bam_(g, 10) > .5 ? .95 : .25, 1, (bam_(g, 11) - .3) * .8); }
        // vài lưỡi lửa lớn văng ra ngoài lúc mở vòng
        if (ngoai) for (let j = 0; j < 5; j++) { const g = i * 31 + j + 700, u = (a - .02 - .03 * j) / .40; if (u <= 0 || u >= 1) continue; const [f0, r0, x0, w, dl] = [[3.05, 4.75, 2.42, .74, 2.5], [2.55, 4.5, 2.15, .55, 2.0], [4.55, 4.7, 3.0, .60, 1.7], [4.0, 4.7, 3.35, .50, 1.7], [5.6, 4.6, 4.6, .5, 1.6]][j], dx = i * 1.1, f = f0 + dx - u * .10, r = (r0 + .5 * ra(u)) * co; them(Math.sin(f) * r, .35, Math.cos(f) * r, i && M ? w * .72 : w * 1.15, x0 + dx, dl, khoa(u, [[0, .2], [.3, -.08], [.6, .22], [1, .95]]), g * .37, .85, .1); }
      });
      // ---------- than còn cháy quanh vòng, thưa dần
      if (M ? s > 97.1 : t > .9) { const b = M ? s - 97.1 : (t - .9) * 1.6; for (let j = 0; j < 58; j++) { const het = .35 + 1.75 * bam_(j, 71) ** 1.2, u = b / het; if (u >= 1) continue; const f = bam_(j, 72) * 2 * PI - b * .12, r = (4.0 + 1.0 * bam_(j, 73)) * (M ? 1 : 1.55); them(Math.sin(f) * r, .15 + .5 * bam_(j, 74) + .25 * u, Math.cos(f) * r, .24 + .28 * bam_(j, 75), f + PI / 2, 1.3, .10 + .75 * u ** 1.5 + .10 * Math.sin(s * 9 + j), bam_(j, 76) * 9 + Math.floor(s * 12) * .011, .92, .15 * bam_(j, 77)); } }
      { const u = am.material.uniforms; am.visible = true; am.scale.setScalar(M ? 1 : 1.6); u.mo.value = .72 * (M ? S(95.0, 95.5, s) * (1 - S(98.4, 99.4, s)) : S(.3, .7, t) * (1 - S(1.6, 2.8, t))); u.tan_.value = .22; }
      // ---------- ngọn lửa lớn: góc mẫu bọc cọc bia; bản chơi tụ trên mũi thương rồi bổ xuống đích
      let co = 0, cx = BIA[0], cy = 1.35, cz = BIA[2], tn = 0, b0 = 0;
      if (M) { co = khoa(s, [[97.08, 0], [97.2, .72], [97.35, .95], [98.9, .98], [99.5, 1.0], [99.8, 1.02], [100.1, 1.1]]); tn = khoa(s, [[97.08, .4], [97.25, 0], [99.45, .02], [99.75, .14], [99.95, .30], [100.12, .62], [100.3, 1.2]]); b0 = 97.08; }
      else { b0 = .78; const g = S(1.08, 1.2, t); co = khoa(t, [[.78, .05], [.98, .42], [1.08, .46], [1.16, .5], [1.24, 1.12], [1.5, 1.2], [2.6, 1.05]]); tn = khoa(t, [[.78, .45], [.9, .05], [1.9, .05], [2.3, .4], [2.65, 1.2]]); cx = 0; cy = tron(3.1, 1.6, g); cz = tron(.35, c.xa, g); }
      const chay = co > .01 && tn < 1.15; ngon.forEach((o, i) => { o.visible = chay; if (!chay) return; const u = o.material.uniforms, w = co * [3.9, 3.3, 3.0][i]; L(cx + [0, -.55, .65][i] * co * (M ? 1 : 1.2), cy + [.55, .1, -.1][i] * co, cz + [.5, -.35, -.1][i], o.position); if (M) { const l = S(99.3, 100, s); o.position.x += [.9, 1.1, -.2][i] * l; o.position.y += [.7, .5, -.4][i] * l; } o.scale.set(w, w * [.92, .85, .8][i], 1); const k = Math.floor((s - b0) / .21), hh = (bam_(k, 3 + i) - .5) * 1.5 + [0, .8, -.8][i]; u.huong.value = hh; u.xo.value = bam_(k, 9 + i) > .5 ? 1 : -1; u.t.value = s * .8 + i * 3; u.tan_.value = tn + .10 * ((s - b0) / .21 % 1); u.nhip.value = k + i * 5; u.keo.value = M ? 5 : 2.2; u.no_.value = [1, .8, .78][i]; u.mo.value = 1; });
      if (chay || (M && s < 100.6 && s > 97.1)) for (let j = 0; j < 34; j++) { const dl = .35 + .35 * bam_(j, 81), k = Math.floor((s - b0) / dl + bam_(j, 82)), u = ((s - b0) / dl + bam_(j, 82)) % 1, g = j * 13 + k; if (tn > .5 && bam_(g, 83) < (tn - .5) * 1.3) continue; const f = bam_(g, 84) * 2 * PI, r = co * (1.1 + 1.6 * bam_(g, 85)) * (.7 + .5 * u); them(cx + Math.cos(f) * r, cy + Math.sin(f) * r * .75 + .5 * u, cz + (bam_(g, 86) - .5) * 1.6, co * (.28 + .42 * bam_(g, 87)), bam_(g, 88) * 6, 1.4, khoa(u, [[0, .5], [.2, .05], [.6, .3], [1, .9]]), g * .731, .62, bam_(g, 89) > .85 ? .8 : 0, 1, bam_(g, 90) * 2 - .6); }
      // ---------- lửa vỡ thành mảnh bay lên
      { const b = M ? s - 99.72 : t - 2.15; if (b > 0 && b < 1.2) for (let j = 0; j < 72; j++) { const chan = j % 4 === 0, u = (b - .3 * bam_(j, 91)) / (.35 + (chan ? .5 : .45) * bam_(j, 92)); if (u <= 0 || u >= 1) continue; const f = bam_(j, 93) * 2 * PI, r = (chan ? .75 : 2.0) * Math.sqrt(bam_(j, 94)) * (1 + .3 * u); them(cx + Math.cos(f) * r + (chan ? -.1 : 1.0), (chan ? .75 : cy + 1.1) + Math.sin(f) * r * .8 + (chan ? .3 : 1.5) * u, cz + (bam_(j, 95) - .5), .26 + .36 * bam_(j, 96), bam_(j, 97) * 6, 1.6, .02 + .8 * u, j * .61, .85, chan ? .8 : .1, 1, bam_(j, 98) * 2 - .5); } }
      // ---------- chớp thoi
      { let m = 0; for (const o of thoi) o.visible = false; let nT = 0; for (const [b, g, dl, k] of (M ? CHOP_M : CHOP_C)) { const a = s - b + (M ? .035 : 0); if (a < 0 || a > .24 || nT > 1) continue; const o = thoi[nT++], u = o.material.uniforms; o.visible = true; L(cx, M ? BIA[1] + .15 : cy, cz - .5, o.position); if (M) L(BIA[0], .98, BIA[2] - .5, o.position); o.scale.setScalar(dl * 1.25); u.goc_.value = g * DO_; u.dai_.value = khoa(a, [[0, .45], [.04, .95], [.24, .9]]); u.beo.value = khoa(a, [[0, 1.0], [.05, 1.15], [.12, .6], [.24, .14]]); u.manh.value = khoa(a, [[0, .7], [.03, 1.25], [.1, 1], [.18, .7], [.24, .0]]) * k; m = Math.max(m, (1 - a / .24) * k);
          if (M && s < 97.1) for (let j = 0; j < 9; j++) { const uu = a / .24 * (.8 + .4 * bam_(j, 5)); if (uu < 1) them(BIA[0] + (bam_(j, b) - .5) * 2.4, 1.1 + 1.1 * bam_(j, b + 1) + .5 * uu, BIA[2], .32 + .4 * bam_(j, 7), bam_(j, 8) * 6, 1.3, .02 + .7 * uu * uu, j * .77 + b, .8, j % 3 ? 0 : .8, 1, .7); } }
        bia.material.uniforms.nong.value = .3 * m;
        // quầng và đèn hắt sàn
        const ng = chay ? co * (1 - S(.1, .9, tn)) : 0, kb = M ? 1 : .75; [[0, .7, -.4, 7.2 * bkV / 3.6, sangV * .62], [cx, cy + .3, cz, 5.6 * Math.max(.6, co), (ng * .62 + m * .5)], [cx * .5, 3.2, cz * .6, 11, M ? sangV * .12 + ng * .10 + m * .16 : 0]].forEach(([x, y, z, w, k], i) => { const o = quang[i]; o.visible = k > .01; L(x, y, z, o.position); o.scale.setScalar(w); o.material.uniforms.mo.value = k * kb; });
        quangV.visible = sangV > .02; quangV.material.uniforms.mo.value = sangV * .8; quangV.material.uniforms.bk.value = Math.min(4.3, bkV * 1.1); quangV.scale.setScalar(M ? 1 : Math.max(1, bkV / 3.6));
        const DD = V(1, .26, .06); if (sangV > .02) for (const f of [0, 2.1, 4.2]) SG(Math.sin(f) * bkV * .8, .9, Math.cos(f) * bkV * .8, DD, 1.0 * sangV, 3.4 * bkV / 3.6); if (ng + m > .02) SG(cx, 1.2, cz, DD, 1.5 * ng + 1.3 * m, 4.2); }
      if (M && s > 99.7) for (let j = 0; j < 22; j++) { const u = (s - 99.7 - .5 * bam_(j, 101)) / (.8 + .8 * bam_(j, 102)); if (u > 0 && u < 1) H(cx + (bam_(j, 103) - .5) * 5, 1.6 + 2.6 * bam_(j, 104) + 2.6 * u, cz + (bam_(j, 105) - .5) * 2, .06 + .06 * bam_(j, 106), V(1.3, .32, .06), 1.8 * (1 - u ** 4), .1); }
      // ---------- tàn
      { if (M && s > 95 && s < 100.4) for (let j = 0; j < 40; j++) { const dl = .6 + .9 * bam_(j, 61), x = (s - 95 - .8 * bam_(j, 62)) / dl, k = Math.floor(x), u = x - k, g = j + k * 77; if (k < 0) continue; const cuoi = s - u * dl > 97.3, f = bam_(g, 63) * 2 * PI, r = cuoi ? 1.2 + 2.6 * bam_(g, 64) : 3.6 + 2.0 * bam_(g, 64) + .8 * u; if (cuoi && j > 26) continue; them((cuoi ? cx : 0) + Math.sin(f) * r, (cuoi ? 1 : .3) + 1.6 * bam_(g, 65) + 1.1 * u, (cuoi ? cz : 0) + Math.cos(f) * r * (cuoi ? .4 : 1), .12 + .10 * bam_(g, 66), bam_(g, 67) * 6, 1.5, -.05 + .8 * u * u, g * .53, .66, .1, 1, bam_(g, 68) * 3 - 1); }
        const n = M ? 34 : 90, b1 = M ? s - 94.95 : t - .12; for (let j = 0; j < n; j++) { const dl = .7 + 1.3 * bam_(j, 51), k = Math.floor((b1 - 2 * bam_(j, 52)) / dl), u = (b1 - 2 * bam_(j, 52)) / dl - k; if (k < 0 || (M ? s - u * dl > 99.9 : t - u * dl > 2.3)) continue; if (M && s > 98.3 && j > 8) continue; const g = j + k * 131, sau = M ? s - u * dl > 97.2 && j % 3 : t - u * dl > 1.2 && j % 2, f = bam_(g, 53) * 2 * PI, r = (sau ? .6 + 2.4 * bam_(g, 54) : 3.4 + 2.6 * bam_(g, 54) + 1.0 * u) * (M || sau ? 1 : 1.5); H((sau ? cx : 0) + Math.sin(f) * r, .3 + (sau ? 2.6 : 1.5) * bam_(g, 55) + (sau ? 2.4 : 1.6) * u * bam_(g, 56), (sau ? cz : 0) + Math.cos(f) * r * (sau ? .5 : 1), .05 + .075 * bam_(g, 57) ** 2, V(1.3, .30, .06), 1.6 * (1 - u ** 3), .15); } }
      gV.instanceCount = nV; for (const a of aV) a.needsUpdate = true; vun.visible = nV > 0;
      thuong.userData.m.uniforms.nong.value = M ? 0 : S(.05, .2, t) * (1 - S(1.3, 1.7, t));
      if (!M) { const k = 1.1 * Math.exp(-Math.max(0, t - 1.2) * 6) * (t > 1.2 ? 1 : 0) + .35 * Math.exp(-Math.max(0, t - .66) * 9) * (t > .66 ? 1 : 0); san.rung.x += .09 * k * Math.sin(t * 71); san.rung.y += .09 * k * Math.cos(t * 63); }
    } };
}
