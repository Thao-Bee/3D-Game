// Thiên Âm Khánh: bốn người lập trận gọi khánh lên, hai người bay tới gõ, sóng âm lan ra và nổ dọc chiến trường.
// Bài chép theo nhịp và máy quay của một đoạn phim mẫu. Mọi hình vẽ là tự làm (ve.js).
// Trục thế giới: Y lên, mặt khánh nhìn về +Z, sóng âm đi về +Z. Đơn vị mét, người cao 1,8.
import * as T from '../../vendor/three.module.js';
import { mannequin } from '../../bo-khung/world.js';
import * as VE from './ve.js';

const PI = Math.PI, TAU = PI * 2, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), U = value => ({ value });
const kep = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const k01 = (a, b, x) => kep((x - a) / (b - a));
const S = (a, b, x) => { const k = k01(a, b, x); return k * k * (3 - 2 * k); };      // lên dần từ a tới b
const E = (a, b, c, d, x) => S(a, b, x) * (1 - S(c, d, x));                          // lên a-b, xuống c-d
const ra = k => 1 - (1 - kep(k)) ** 3;                                               // nhanh rồi chậm
const tron = (a, b, k) => a + (b - a) * k;
/** Nội suy bảng [khung, giá trị...] theo khung. */
function bang(B, f) {
  if (f <= B[0][0]) return B[0].slice(1);
  for (let i = 1; i < B.length; i++) if (f <= B[i][0]) { const k = (f - B[i - 1][0]) / (B[i][0] - B[i - 1][0]); return B[i].slice(1).map((v, j) => tron(B[i - 1][j + 1], v, k)); }
  return B.at(-1).slice(1);
}

// ---- Nhịp. "Khung" luôn là số khung của đoạn mẫu (25 khung/giây), gồm năm cảnh quay nối nhau.
export const CANH = [
  { ten: 'Lập trận, gọi khánh', a: 18, b: 72 }, { ten: 'Khánh hiện', a: 84, b: 94 }, { ten: 'Hai người vung chuỳ', a: 143, b: 169 },
  { ten: 'Gõ khánh', a: 169, b: 190 }, { ten: 'Sóng âm nổ', a: 190, b: 319 }];
{ let t = 0; for (const c of CANH) { c.t = t; t += (c.b - c.a) / 25; } }
export const GIAY = CANH.reduce((s, c) => s + (c.b - c.a) / 25, 0), NHIP = CANH.map(c => [c.t, c.ten]);
export function khungMau(t) { let i = CANH.length - 1; while (i && t < CANH[i].t - 1e-6) i--; return { canh: i, f: Math.min(CANH[i].b - .001, CANH[i].a + (t - CANH[i].t) * 25) }; }

const CAO = 40, RK = 6, FOV = 50;                                                    // độ cao tâm khánh, bán kính khánh
const MAU = { trang: V(.82, .92, 1.05), lam: V(.38, .58, 1.25), tim: V(.42, .34, 1.0), oai: V(.70, .68, 1.12), ngoc: V(.10, 1.05, 1.20), cam: V(1.5, .42, .12), vang: V(1.3, 1.0, .38) };
// Sóng âm: khung lúc vòng quét qua máy quay, số nét, độ đậm
const SONG = [[211, 1, .85], [222, 1, 1], [233, 1, 1], [246, 1, .75], [262, 1, .28]];
// Vụ nổ: khung bắt đầu, ngang màn hình (0-1), dọc màn hình của chân nổ, bề ngang so với màn hình, cao hơn đất?, đời sống (khung)
const NO = [[193.5, .62, .80, .42, 0, 17], [198, .10, .86, .62, 0, 11], [203, .42, .70, .22, 0, 16], [208.5, .67, .70, .26, 0, 16], [213, .72, .79, .36, 0, 9], [213.5, .42, .65, .2, 0, 13], [219, .66, .70, .2, 0, 12], [224, .50, .69, .21, 0, 14], [225, .56, .30, .2, 1, 9], [228.5, .16, .74, .28, 0, 9], [229.5, .55, .34, .16, 1, 10], [233.5, .84, .77, .42, 0, 9], [238, .62, .67, .17, 0, 15], [242, .50, .36, .22, 1, 15], [248, .38, .70, .32, 0, 16], [257, .64, .64, .12, 0, 13], [266.5, .34, .27, .25, 1, 44], [267, .70, .25, .25, 1, 44], [271.5, .46, .735, .72, 0, 62]];
// Bóng thú và quỷ: loại ô (4 thú gai, 5 thú đuôi dài, 6 quỷ), khung nhìn, ngang, dọc chân, cao so với màn hình, bay?
const THU = [[4, 214, .555, .70, .30, 0], [5, 226, .17, .72, .36, 0], [4, 227, .86, .84, 1.0, 0], [5, 236, .30, .76, .42, 0], [4, 243, .70, .74, .30, 0], [4, 256, .515, .70, .19, 0], [4, 256, .315, .69, .14, 0], [4, 257, .72, .69, .16, 0], [5, 264, .05, .80, .75, 0], [4, 272, .15, .78, .62, 0], [4, 290, .90, .74, .40, 0], [6, 270, .355, .365, .37, 1], [6, 270, .735, .365, .37, 1]];

export function dung({ renderer }) {
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(FOV, 16 / 9, .1, 900), r = VE.rng(20261231), R = (a, b) => a + (b - a) * r();
  const N = VE.nhieu(), P = V(), Q = V(), D = V(), huongMay = [];
  let K = { canh: 0, f: 18 };

  // ================= Vật liệu chung =================
  // Màu ra là "nhân sẵn": rgb cộng vào nền, a che nền. a = 0 là cộng sáng thuần.
  const PM = { transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor };
  const DINH = 'varying vec2 vUv;varying vec3 vW,vN,vL;void main(){vUv=uv;vL=position;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}';
  const kieu = v => v?.isTexture ? 'sampler2D' : v?.isVector2 ? 'vec2' : v?.isVector3 ? 'vec3' : 'float';
  const vl = (than, u = {}, o = {}) => {
    u = { N: U(N), ...u };
    return new T.ShaderMaterial({ ...PM, uniforms: u, vertexShader: DINH, fragmentShader: 'varying vec2 vUv;varying vec3 vW,vN,vL;' + Object.entries(u).map(([n, v]) => `uniform ${kieu(v.value)} ${n};`).join('') + `void main(){vec4 o=vec4(0.);${than}\ngl_FragColor=o;}`, ...o });
  };
  const DAC = { transparent: false, depthWrite: true, side: T.FrontSide, blending: T.NoBlending };
  const luoi = (hinh, m, cha = scene, thuTu = 0) => { const o = new T.Mesh(hinh, m); o.frustumCulled = false; o.renderOrder = thuTu; cha.add(o); return o; };
  const TAM = new T.PlaneGeometry(2, 2), NAM = new T.PlaneGeometry(2, 2).rotateX(-PI / 2);
  /** Tấm luôn quay về máy. dung = true: chỉ xoay quanh trục đứng. */
  const tamMay = (m, thuTu, dung = false) => { const o = luoi(TAM, m, scene, thuTu); huongMay.push([o, dung]); return o; };

  // ================= Trời và đất =================
  const xanh = U(0), nen = U(1), phong = U(0);                                                                 // không khí ngả ngọc khi nổ
  const troi = luoi(new T.SphereGeometry(700, 32, 20), vl(`
    vec3 d=normalize(vL);float h=max(d.y,0.);vec2 u=d.xz/(h+.16);
    vec2 w=texture2D(N,u*.05+3.1).ra-.5;float m=texture2D(N,u*vec2(.075,.12)+w*.16).r,m2=texture2D(N,u*.21+w*.2+.4).a;float c=smoothstep(.36,.68,m*.72+m2*.34);
    float trai=smoothstep(.55,-.75,d.x),chan=exp(-h*5.5);
    vec3 toi=mix(vec3(.13,.12,.125),vec3(.20,.155,.14),trai),sang=mix(vec3(.33,.27,.25),vec3(.82,.47,.29),trai);
    vec3 k=mix(sang*(.55+.6*chan),toi,c);k=mix(k,mix(vec3(.36,.27,.23),vec3(.62,.39,.27),trai),chan*.66);
    float g=atan(d.x,d.z)/6.2832;float nui=.018+.075*texture2D(N,vec2(g*3.,.13)).r+.02*texture2D(N,vec2(g*13.,.57)).a;k=mix(k,mix(vec3(.21,.165,.15),k,.45),smoothstep(nui+.003,nui-.003,d.y));
    k=mix(k,vec3(.03,.17,.21)+k*vec3(.35,.75,.85),xanh*(.35+.65*smoothstep(-.8,.4,d.x)));k=mix(k,mix(vec3(.085,.097,.108),vec3(.030,.033,.040),smoothstep(0.,.5,d.y)),phong);o=vec4(k*nen,1.);`, { xanh, nen, phong }, { ...DAC, side: T.BackSide, depthWrite: false }), scene, -10);
  const SD = 8, den = Array.from({ length: SD }, () => ({ p: V(), m: V(), b: 1 })), dP = U(den.map(d => d.p)), dM = U(den.map(d => d.m)), dB = U(den.map(d => d.b));
  const dat = luoi(new T.PlaneGeometry(1400, 1400, 1, 1).rotateX(-PI / 2), new T.ShaderMaterial({ uniforms: { N: U(N), dP, dM, dB, xanh, nen, phong, gan: U(0) }, vertexShader: DINH, fragmentShader: `varying vec2 vUv;varying vec3 vW,vN,vL;uniform sampler2D N;uniform vec3 dP[${SD}],dM[${SD}];uniform float dB[${SD}],xanh,gan,nen,phong;
    float cao(vec2 p){return texture2D(N,p*.031).r*1.5+texture2D(N,p*.11+.3).a*.62+texture2D(N,p*.37).r*.24+texture2D(N,p*.55).b*.035*gan;}
    void main(){vec2 p=vW.xz;float x=length(vW-cameraPosition),e=max(.05,x*.0035),h=cao(p);vec3 n=normalize(vec3(h-cao(p+vec2(e,0.)),e*mix(1.5,.62,gan),h-cao(p+vec2(0.,e))));
      float mau=texture2D(N,p*.019+.7).r,soi=texture2D(N,p*.6).b;vec3 c=mix(vec3(.150,.112,.105),vec3(.235,.178,.160),mau)*(.72+.5*soi);c*=.55+.75*smoothstep(.6,1.6,h);
      vec3 b=vec3(0.);if(phong>.01){vec2 o=abs(fract(p/1.35+.5)-.5)*1.35,id=floor(p/1.35+.5);float k=min(o.x,o.y),w=.016+x*.0012,ke=smoothstep(w,w*.35,k)*smoothstep(90.,20.,x),v=texture2D(N,id*.137+.2).r;
        n=normalize(mix(n,normalize(vec3((texture2D(N,p*.16).ra-.5)*.34+(v-.5)*.05,1.).xzy),phong));c=mix(c,vec3(.115,.130,.138)*(.62+.5*texture2D(N,p*.13).r+.35*(v-.5)+.22*soi)*(1.-.72*ke),phong);}
      vec3 E=normalize(cameraPosition-vW);vec3 L=vec3(.34,.29,.33)+vec3(.95,.66,.52)*max(0.,dot(n,normalize(vec3(-.62,.40,-.5))))*mix(.85,.62,gan);L=mix(L,vec3(1.0,1.12,1.18)*(.55+1.0*exp(-x*x*.0022)),phong);L*=nen;
      for(int i=0;i<${SD};i++){vec3 d=dP[i]-vW;float q=dot(d,d)/(dB[i]*dB[i]);vec3 l=normalize(d);float r=1./(1.+q*2.4+q*q*3.);L+=dM[i]*(.35+.65*max(0.,dot(n,l)))*r;b+=dM[i]*pow(max(0.,dot(n,normalize(l+E))),22.)*r;}
      c*=L*1.25;c+=b*.16*phong;float s=smoothstep(26.,330.,x);c=mix(c,mix(mix(vec3(.36,.255,.205),vec3(.07,.20,.24),xanh*.85),vec3(.085,.097,.108)*nen,phong),s*mix(.9,1.,phong));gl_FragColor=vec4(c,1.);}` }));
  // đá vụn quanh trận
  { const g = new T.IcosahedronGeometry(1, 1), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const k = .78 + .34 * Math.abs(Math.sin(a.getX(i) * 5.1 + a.getY(i) * 3.7 + a.getZ(i) * 4.3)); a.setXYZ(i, a.getX(i) * k, a.getY(i) * k * .7, a.getZ(i) * k); } g.computeVertexNormals();
    const da = new T.InstancedMesh(g, new T.MeshStandardMaterial({ color: 0x35261f, roughness: .95, flatShading: true }), 520), m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(); da.frustumCulled = false;
    for (let i = 0; i < 520; i++) { const xa = r() < .75, b = xa ? R(4.9, 13) : R(.6, 5), g_ = R(0, TAU), c = (xa ? R(.03, .22) * (r() < .1 ? 2 : 1) : R(.02, .07)); e.set(R(0, 3), R(0, 6), R(0, 3)); m.compose(P.set(b * Math.cos(g_), c * .2, b * Math.sin(g_)), q.setFromEuler(e), Q.set(c * R(.7, 1.4), c, c * R(.7, 1.3))); da.setMatrixAt(i, m); } scene.add(da); scene.userData.da = da; }

  const nangChieu = new T.DirectionalLight(0xffb890, 2.2); nangChieu.position.set(-6, 5, -5); scene.add(nangChieu, nangChieu.target, new T.HemisphereLight(0xa9aec8, 0x6a4a3c, 1.5));
  const denTran = new T.PointLight(0x7fa8ff, 0, 16, 1.1), denGo = new T.PointLight(0x9fc4ff, 0, 40, .9); scene.add(denTran, denGo);

  // ================= Hạt và vệt =================
  const thuocTinh = (g, ds, n) => Object.fromEntries(ds.map(([ten, k]) => { const a = new T.InstancedBufferAttribute(new Float32Array(n * k), k).setUsage(T.DynamicDrawUsage); g.setAttribute(ten, a); return [ten, a]; }));
  const VUONG = () => { const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; };
  // Vệt: thoi sáng thuôn hai đầu, kéo từ đuôi a tới mũi b. kieu 1 = tấm có sọc, 2 = đoạn thẳng đều bề rộng để nối thành đường dài.
  const VMAX = 1600, vetG = new T.InstancedBufferGeometry(); vetG.setAttribute('position', new T.Float32BufferAttribute([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0], 3)); vetG.setIndex([0, 1, 2, 0, 2, 3]);
  const vA = thuocTinh(vetG, [['iA', 3], ['iB', 3], ['iC', 4], ['iW', 2]], VMAX); let nv = 0;
  luoi(vetG, new T.ShaderMaterial({ ...PM, uniforms: {}, vertexShader: 'attribute vec3 iA,iB;attribute vec4 iC;attribute vec2 iW;varying vec2 q;varying vec4 c;varying float s;void main(){q=position.xy;c=iC;s=iW.y;vec4 a=modelViewMatrix*vec4(iA,1.),b=modelViewMatrix*vec4(iB,1.);if(a.z>-.2||b.z>-.2){gl_Position=vec4(2.,2.,2.,1.);return;}vec4 v=mix(a,b,q.x);vec3 n=normalize(cross(b.xyz-a.xyz,v.xyz));v.xyz+=n*q.y*max(iW.x,-v.z*.0011);gl_Position=projectionMatrix*v;}',
    fragmentShader: 'varying vec2 q;varying vec4 c;varying float s;void main(){float y=abs(q.y),x=q.x;if(s>1.5){float k=(1.-y)*(1.-y);vec3 o=(c.rgb*k+vec3(.6)*k*k*k)*c.a;gl_FragColor=vec4(o,k*c.a*.25);return;}float w=s<.5?smoothstep(0.,.75,x)*sqrt(max(0.,1.-smoothstep(.86,1.,x))):smoothstep(0.,.25,x)*smoothstep(1.,.7,x);float k=smoothstep(w,w*.25,y)*step(.001,w);if(s>.5)k*=.35+.65*smoothstep(-.2,.5,sin(q.y*16.));float l=smoothstep(.5,0.,y/max(w,.01))*x;vec3 o=c.rgb*c.a*k*(.55+x*.5)+vec3(.75)*l*l*c.a*k*(s<.5?.8:.25);if(o.r+o.g+o.b<.004)discard;gl_FragColor=vec4(o,k*c.a*.3);}' }), scene, 30);
  const vet = (a, b, w, m, mo, soc = 0) => { if (nv >= VMAX || mo <= .004) return; const i = nv++; vA.iA.setXYZ(i, a.x, a.y, a.z); vA.iB.setXYZ(i, b.x, b.y, b.z); vA.iC.setXYZW(i, m.x, m.y, m.z, mo); vA.iW.setXY(i, w, soc); };
  // Đốm và quầng: iS = cỡ, độ mềm (0 đốm tròn sắc, 1 quầng rộng)
  const HMAX = 1000, hatG = VUONG(), hA = thuocTinh(hatG, [['iP', 3], ['iS', 2], ['iC', 4]], HMAX); let nh = 0;
  luoi(hatG, new T.ShaderMaterial({ ...PM, uniforms: {}, vertexShader: 'attribute vec3 iP;attribute vec2 iS;attribute vec4 iC;varying vec2 q;varying vec4 c;varying float s;void main(){q=position.xy;c=iC;s=iS.y;vec4 v=modelViewMatrix*vec4(iP,1.);v.xy+=q*iS.x;gl_Position=projectionMatrix*v;}', fragmentShader: 'varying vec2 q;varying vec4 c;varying float s;void main(){float d=max(0.,1.-length(q));float k=mix(smoothstep(0.,.45,d),d*d*(3.-2.*d)*d,s);gl_FragColor=vec4(c.rgb*c.a*k,0.);}' }), scene, 31);
  const hat = (p, co, m, mo, mem = 0) => { if (nh >= HMAX || mo <= .004) return; const i = nh++; hA.iP.setXYZ(i, p.x, p.y, p.z); hA.iS.setXY(i, co, mem); hA.iC.setXYZW(i, m.x, m.y, m.z, mo); };
  // Bóng hình: người chạy, thú, quỷ, chim. iS = rộng, cao, ô, độ tối; iC = màu áo + độ hiện
  const BMAX = 200, denBong = { p: U(V()), m: U(V()) }, vlBong = new T.ShaderMaterial({ ...PM, depthWrite: false, uniforms: { N: U(N), m: U(VE.bongHinh()), xanh, dp: denBong.p, dm: denBong.m }, vertexShader: 'attribute vec3 iP;attribute vec4 iS,iC;varying vec2 q,v2;varying vec4 c,w;varying float x,bb;void main(){q=position.xy;c=iC;bb=iS.w;vec3 r=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0]));w=vec4(iP+r*q.x*iS.x+vec3(0.,(q.y+1.)*iS.y,0.),1.);float o=mod(iS.z,4.),h=floor(iS.z/4.);v2=vec2((o+q.x*.5+.5)/4.,1.-(h+.5-q.y*.5)/2.);vec4 v=viewMatrix*w;x=-v.z;gl_Position=projectionMatrix*v;}',
    fragmentShader: 'varying vec2 q,v2;varying vec4 c,w;varying float x,bb;uniform sampler2D m,N;uniform float xanh;uniform vec3 dp,dm;void main(){vec3 a=texture2D(m,v2).rgb;float k=smoothstep(.35,.65,a.r)*c.a*mix(1.,smoothstep(-.98,-.35,q.y),max(bb,0.));if(k<.01)discard;float v=smoothstep(.98,.55,a.g);vec3 e=vec3(dFdx(a.g),dFdy(a.g),0.);vec3 z=c.rgb*(a.b*1.15+.10);if(bb>.5){float l=texture2D(N,q*.33+c.rg*9.).r,l2=texture2D(N,q*vec2(1.3,.8)).b;z=mix(vec3(.055,.045,.05),vec3(.36,.25,.19),smoothstep(.30,.75,l*.55+a.b*.5+q.y*.16)*(.35+.9*l2));}vec3 d=dp-w.xyz;float g=1./(1.+dot(d,d)/900.);z+=dm*g*(v*.34*(1.-.75*max(bb,0.))+a.b*.10);z+=vec3(.40,.22,.13)*v*.35*(1.-xanh);z=mix(z,mix(vec3(.38,.27,.21),vec3(.06,.22,.26),xanh),smoothstep(35.,300.,x)*.62*step(-.5,bb));gl_FragColor=vec4(z*k,k);}' });
  const lopBong = [9, 30.5].map(tt => { const g = VUONG(), a = thuocTinh(g, [['iP', 3], ['iS', 4], ['iC', 4]], BMAX); luoi(g, vlBong, scene, tt); return { g, a, n: 0 }; });
  /** bụi = 1: chân tan vào bụi, viền ít bắt sáng (thú lớn). */
  const bong = (p, w, h, o, m, mo = 1, lop = 0, buiChan = 0) => { const L = lopBong[lop]; if (L.n >= BMAX || mo <= .01) return; const i = L.n++; L.a.iP.setXYZ(i, p.x, p.y, p.z); L.a.iS.setXYZW(i, w, h, o, buiChan); L.a.iC.setXYZW(i, m.x, m.y, m.z, mo); };

  // ================= Pháp trận =================
  const G1 = new T.Group(); scene.add(G1);
  const tran = luoi(NAM, vl(`
    vec2 p=(vUv-.5)*2.;float r=length(p),g=atan(p.y,p.x)/6.2832;vec2 a=texture2D(m,(p*.94)*.5+.5).rg;float n=texture2D(N,p*1.3).r,n2=texture2D(N,p*3.1+t*.02).a,e=texture2D(N,p*.8+(n-.5)*.25+t*.03).g;
    float hien=smoothstep(mo_-.18,mo_+.02,1.-abs(fract(g+.12+n*.10)*2.-1.)*.55-r*.38);                       // nét hiện dần như đang viết
    float song=.10+.95*smoothstep(.30,.72,n2)*(.55+.7*n);float mep=smoothstep(1.,.93,r);
    vec3 c=mix(vec3(.38,.50,1.0),vec3(.55,.78,1.1),smoothstep(.8,.15,r));
    o.rgb=(c*a.r*1.05+c*vec3(.55,.70,.95)*a.g*.6)*hien*song*mo*mep;
    float suong=smoothstep(1.02,.2,r)*(.35+.9*n)*suongMo*1.35;o.rgb+=mix(vec3(.15,.11,.36),vec3(.11,.33,.62),smoothstep(-.05,.62,n2)*xong)*suong*(.55+1.1*pow(e,2.));o.a=.25*suong;`,
    { m: U(VE.trapTran()), t: U(0), mo: U(0), mo_: U(1), suongMo: U(0), xong: U(0) }), G1, 2); tran.position.y = .05; tran.scale.setScalar(5.15);
  const mXoay = VE.xoayNho(), vlXoay = () => vl('vec2 p=vUv-.5;float c=cos(g),s=sin(g);vec2 q=mat2(c,s,-s,c)*p,q2=mat2(c,-s,s,c)*p;vec2 a=texture2D(m,q+.5).rg;float b=texture2D(m,q2*1.25+.5).r;float r=length(p)*2.;o.rgb=(vec3(.50,.70,1.05)*(a.r*.8+b*.4)+vec3(.20,.32,.80)*a.g*.7+vec3(.14,.26,.62)*pow(max(0.,1.-r),2.))*mo*smoothstep(1.,.86,r);', { m: U(mXoay), g: U(0), mo: U(0) });
  const chan = [], VT = 4.2; for (let i = 0; i < 4; i++) { const o = luoi(NAM, vlXoay(), G1, 3); o.position.set(VT * Math.sin(i * PI / 2), .08, VT * Math.cos(i * PI / 2)); o.scale.setScalar(1.05); chan.push({ o, a: 18 - 4, q: 1 }); }
  for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * TAU + (i % 2 ? .1 : -.1), b = i % 2 ? 2.95 : 3.3, o = luoi(NAM, vlXoay(), G1, 3); o.position.set(b * Math.sin(a), .07, b * Math.cos(a)); o.scale.setScalar(R(.36, .5)); chan.push({ o, a: 20 + i * 1.6, q: .85 }); }
  const mBua = VE.netBua(), bua = Array.from({ length: 5 }, (_, i) => { const o = luoi(NAM, vl('vec2 a=texture2D(m,vUv).rg;o.rgb=(vec3(.72,.80,1.2)*a.r+vec3(.2,.26,.8)*a.g*.6)*mo;', { m: U(mBua), mo: U(0) }), G1, 4), a = i * 1.27 + 2.6; return { o, a, b: R(4.9, 5.4), c: R(.75, 1.25), q: R(-1, 1), a0: 52 + i * 2.2 }; });

  /** Đĩa năng lượng: khói và sợi điện lan ra từ tâm. Dùng cho lửa trận, cú gõ và lưới điện quanh khánh. */
  const vlNang = () => vl(`
    vec2 p=(vUv-.5)*2.;float r=length(p);if(r>1.)discard;vec2 h=p/max(r,.001);float g=atan(p.y,p.x)/6.2832;
    vec2 w=(texture2D(N,vec2(g*3.,r*.55-t*.35)).ra-.5)*.8,w2=texture2D(N,p*.55*tile+t*.05).ar-.5;
    float bien=Rn*(1.+.30*w.x+.16*w2.y);float ngoai=smoothstep(bien,bien*(1.-.22*mem),r),trong=mix(1.,smoothstep(Rt*.55,Rt*1.25,r+w.y*Rt*.7),step(.001,Rt));
    vec2 u=p*tile-h*t*.22;float s=texture2D(N,u*.62+w2*.34).r*.6+texture2D(N,u*1.35+w2*.5).a*.4,tia=texture2D(N,vec2(g*9.,r*.35-t*.5)).r;
    float e=texture2D(N,u*.50+w2*.42).g,e2=texture2D(N,u*1.05+w2*.6+.37).g;
    float q=ngoai*trong*mix(1.,smoothstep(.02,.42,r+ (s-.5)*.12)*.8+.2,ho),K=smoothstep(.30,.78,s*.7+tia*.38)*q*khoi+day*q*(.42+.55*tia+.35*s),F=(pow(e,3.4)*1.25+pow(e2,4.)*.6)*q*soi;F+=exp(-pow((r-bien*.94)/(.035+.05*Rn),2.))*soi*(.25+.9*e2)*trong*ria;
    o.rgb=(mau*(K*.62+F*.9)+vec3(.36,.42,.44)*(K*K*.55+F*F*.35))*mo;o.a=min(1.,K*.80+F*.15)*mo;`, { t: U(0), Rn: U(.5), Rt: U(0), khoi: U(1), day: U(0), ho: U(0), ria: U(1), soi: U(0), mem: U(1), tile: U(1), mo: U(0), mau: U(MAU.lam.clone()) });
  const lua = luoi(NAM, vlNang(), G1, 5); lua.position.y = .35; lua.scale.setScalar(6);
  const go = luoi(TAM, vlNang(), scene, 20); go.scale.setScalar(21);
  const luoiDien = luoi(TAM, vlNang(), scene, 6); luoiDien.position.set(0, CAO - 4, 8); luoiDien.scale.set(120, 60, 1);
  const khoiMay = tamMay(vlNang(), 25);                                                 // khói tạt qua ống kính lúc vung chuỳ

  // ================= Khánh =================
  const DEN_KHANH = `vec3 E=normalize(cameraPosition-vW),n=normalize(vN);if(dot(n,E)<0.)n=-n;float F=pow(1.-max(0.,dot(n,E)),2.6);`;
  const uK = { m: U(VE.matKhanh()), sang: U(1), go: U(0), hien: U(1), nang: U(1) };
  const matK = vl(`vec2 p=vL.xy/${RK.toFixed(1)};float r=length(p);vec2 lech=(texture2D(N,p*1.1).ra-.5)*.034+(texture2D(N,p*4.).ra-.5)*.010;vec3 a=texture2D(m,(p+lech*smoothstep(.29,.36,r))*.5+.5).rgb;a.g=texture2D(m,p*.5+.5).g;${DEN_KHANH}
    float n1=texture2D(N,p*1.7).r,n2=texture2D(N,p*5.5).b,n3=texture2D(N,p*9.).b;
    vec3 c=mix(vec3(.080,.060,.105),vec3(.225,.155,.195),n1)*(.62+.6*n2);                                       // đồng tối ngả tím
    c*=.45+.75*smoothstep(.35,1.,r);c+=nang*vec3(1.15,.60,.32)*pow(max(0.,dot(n,normalize(vec3(.95,.18,.12)))),3.)*(.35+.9*n2);c+=vec3(.20,.20,.62)*pow(max(0.,dot(n,normalize(vec3(-.85,-.35,.1)))),2.);c+=vec3(.08,.07,.18)*F;
    c+=vec3(.20,.26,1.2)*smoothstep(.72,.95,n3)*smoothstep(-.1,-.95,p.y+ (n1-.5)*.6)*1.3;                       // bụi sáng xanh dưới mép
    float hep=.18+1.05*smoothstep(.28,.70,texture2D(N,p*2.3).a)*(.45+.9*texture2D(N,p*7.).b);c+=(vec3(.66,.82,1.08)*a.r*1.0+vec3(.14,.22,.62)*a.b*.55)*hep*sang*(1.+go*.7);
    float v=smoothstep(.292,.284,r);if(v>0.){float h0=a.g,hx=texture2D(m,p*.5+.5+vec2(.0016,0.)).g,hy=texture2D(m,p*.5+.5+vec2(0.,.0016)).g;vec3 k=normalize(vec3((h0-hx)*3.2,(h0-hy)*3.2,1.));float d=max(0.,dot(k,normalize(vec3(-.45,.65,.62)))),b=pow(d,14.);vec3 y=vec3(.80,.64,.25)*(.10+1.15*d*(.25+.75*h0))+vec3(1.1,.95,.5)*b*.9;y+=vec3(1.0,.85,.4)*smoothstep(.055,.03,r)*.9;y*=(.75+.4*n2);c=mix(c,y*(1.+go*.8),v);}
    c+=vec3(1.,.82,.3)*exp(-pow((r-.30)/.05,2.))*(.16+.4*go)*texture2D(N,p*2.).a;
    float quang=pow(max(0.,1.-r/.75),1.5)*pow(texture2D(N,vec2(atan(p.y,p.x)/6.2832*8.,.2)).r,3.)*1.3*sang;c+=vec3(.55,.66,1.0)*quang*step(.29,r);
    o=vec4(c*hien,hien);`, uK, { depthWrite: true, side: T.DoubleSide });
  const khungK = vl(`${DEN_KHANH}float a=texture2D(N,vUv*vec2(2.,1.)).g,b=texture2D(N,vL.xy*.21).r,b2=texture2D(N,vL.xy*.9).b;float b3=texture2D(N,vec2(vL.x*.9+vL.y*.4,vL.y*.22)).g;vec3 c=mix(vec3(.030,.026,.075),vec3(.11,.09,.22),b)*(.3+1.1*b2);c+=vec3(.26,.34,1.0)*pow(b3,2.2)*.75+vec3(.12,.12,.34)*F+vec3(.55,.28,.18)*pow(max(0.,dot(n,normalize(vec3(.8,.5,.1)))),3.)*.5;c*=.75+.9*go;o=vec4(c*hien,hien);`, uK, { depthWrite: true });
  const longK = vl(`vec2 p=vL.xy/6.;float r=length(p);float n=texture2D(N,p*1.3).r,b=texture2D(N,p*3.7).b;vec3 c=vec3(.045,.022,.075)*(.5+n)+vec3(.25,.22,.95)*pow(smoothstep(.55,.95,b),2.)*(.35+1.2*n)+vec3(.35,.18,.40)*smoothstep(.86,.95,r)*.7;o=vec4(c*hien,hien);`, uK, { depthWrite: true });
  const hinhMat = new T.LatheGeometry([[0, 1.05], [1.6, 1.02], [3.4, .86], [4.8, .56], [5.55, .22], [5.9, -.12], [6, -.45], [5.95, -.8], [5.75, -1.05]].map(([a, b]) => new T.Vector2(a, b)), 96); hinhMat.rotateX(PI / 2);
  const hinhLong = new T.LatheGeometry([[5.76, -1.05], [5.5, -.9], [5.25, -.5], [4, .1], [2, .38], [0, .45]].map(([a, b]) => new T.Vector2(a, b)), 64); hinhLong.rotateX(PI / 2);
  const ongCong = (ds, b, b1 = b) => { const c = new T.CatmullRomCurve3(ds.map(a => V(...a))), g = new T.TubeGeometry(c, 28, 1, 10), p = g.attributes.position, o = V(); for (let i = 0; i <= 28; i++) { c.getPointAt(i / 28, o); const w = tron(b, b1, i / 28); for (let j = 0; j <= 10; j++) { const k = i * 11 + j; p.setXYZ(k, o.x + (p.getX(k) - o.x) * w, o.y + (p.getY(k) - o.y) * w, o.z + (p.getZ(k) - o.z) * w); } } return g; };
  const bo = []; for (const s of [-1, 1]) { bo.push(ongCong([[s * 4.6, -3.7, -.6], [s * 5.0, -4.9, -.4], [s * 5.4, -6.2, -.1], [s * 6.1, -7.3, 0]], .42, .62), ongCong([[s * .45, 5.7, -.5], [s * .8, 6.3, -.5], [s * 1.0, 7.0, -.5], [s * 1.3, 8.0, -.5]], .52, .04), ongCong([[s * 5.9, .5, -.6], [s * 4.6, 1.2, -3.2], [s * 1.8, 1.8, -5.0], [0, 1.9, -5.3]], .4, .32), ongCong([[s * 5.9, .5, -.6], [s * 4.8, -1.4, -2.8], [s * 1.8, -2.4, -4.4], [0, -2.6, -4.7]], .34, .3)); }
  bo.push(ongCong([[-6.1, -7.25, 0], [-3, -6.85, .1], [0, -7.0, .15], [3, -6.85, .1], [6.1, -7.25, 0]], .5)); bo.push(ongCong([[-5.6, -6.3, -.1], [-3, -5.85, 0], [0, -6.0, 0], [3, -5.85, 0], [5.6, -6.3, -.1]], .16));
  const taoKhanh = () => { const g = new T.Group(); luoi(hinhMat, matK, g, 1); luoi(hinhLong, longK, g, 1); for (const b of bo) luoi(b, khungK, g, 1); scene.add(g); return g; };
  const khanh = taoKhanh(), khanhXa = [-106, -53, 53, 106, 159].map(x => { const g = taoKhanh(); g.position.set(x, CAO, R(-4, 4)); return g; });
  // các ấn vàng của phe khác ở hậu cảnh
  const anXa = []; for (let i = 0; i < 9; i++) { const o = luoi(TAM, vl(`vec2 p=(vUv-.5)*2.*vec2(1.7,1.);float r=length(p);float a=texture2D(m,clamp(p*.40,-.5,.5)*.58+.5).g*smoothstep(.62,.6,r);vec2 k=abs(vUv-.5)*2.;float v=smoothstep(.965,.985,max(k.x,k.y));o.rgb=vec3(1.1,.62,.24)*((a-.44)*2.4*step(.44,a)+exp(-pow((r-.62)/.03,2.))*.9+exp(-r*r*7.)*.18)+vec3(1.1,.36,.12)*v*.65+vec3(.30,.13,.06)*.35;o.rgb*=.85;`, { m: uK.m }), scene, -2); o.position.set((i - 4) * 27 + R(-3, 3), CAO - R(6, 9), -R(95, 130)); o.scale.set(8.4, 4.9, 1); anXa.push(o); }

  // ================= Người =================
  function nguoiAo(ao, khop) {
    const m = mannequin(ao, khop), vai = new T.MeshStandardMaterial({ color: ao, roughness: .85, side: T.DoubleSide }), toc = new T.MeshStandardMaterial({ color: 0x0b0a0c, roughness: .7 });
    const vay = new T.Mesh(new T.LatheGeometry([[.2, .2], [.24, .02], [.27, -.3], [.33, -.7], [.42, -.95]].map(a => new T.Vector2(...a)), 40), vai); { const a = vay.geometry.attributes.position; for (let i = 0; i < a.count; i++) { const g = Math.atan2(a.getX(i), a.getZ(i)), k = 1 + .13 * Math.sin(g * 9) * kep(-a.getY(i)); a.setX(i, a.getX(i) * k); a.setZ(i, a.getZ(i) * k); } vay.geometry.computeVertexNormals(); } m.j.hong.add(vay);
    const da = new T.MeshStandardMaterial({ color: 0xc08a6c, roughness: .75 }); m.j.co.children.forEach(o => { o.material = da; }); for (const k of ['P', 'T']) m.j['tay' + k].children.forEach(o => { o.material = da; });
    const co_ = new T.Mesh(new T.CylinderGeometry(.10, .19, .16, 16), new T.MeshStandardMaterial({ color: 0xd8d4cc, roughness: .8 })); co_.position.y = .80; m.j.hong.add(co_);
    const dai = new T.Mesh(new T.CylinderGeometry(.235, .25, .11, 18), new T.MeshStandardMaterial({ color: 0x8a5a3c, roughness: .6 })); dai.position.y = .2; m.j.hong.add(dai);
    for (const k of ['P', 'T']) { const tay = new T.Mesh(new T.ConeGeometry(.17, .42, 14, 1, true), vai); tay.position.y = -.17; m.j['khuyu' + k].add(tay); }
    const dau = new T.Mesh(new T.SphereGeometry(.18, 16, 12, 0, TAU, 0, PI * .62), toc); dau.position.set(0, .26, -.02); dau.scale.set(1, 1.2, 1.05); dau.rotation.x = -.62; m.j.co.add(dau); const nh_ = new T.Mesh(new T.SphereGeometry(.118, 14, 10), new T.MeshStandardMaterial({ color: 0x6e1c1a, roughness: .5 })); nh_.position.set(0, .14, .07); nh_.scale.set(1, .85, 1); m.j.co.add(nh_); const bui = new T.Mesh(new T.SphereGeometry(.075, 10, 8), toc); bui.position.set(0, .5, -.06); m.j.co.add(bui); const duoi = new T.Mesh(new T.CapsuleGeometry(.07, .42, 4, 8), toc); duoi.position.set(0, -.02, -.19); m.j.co.add(duoi);
    m.root.scale.setScalar(.8); scene.add(m.root); m.vay = vay; return m;
  }
  const lapTran = [0, 1, 2, 3].map(i => { const m = nguoiAo(0x4d5652, 0x2b2f2e), a = i * PI / 2; m.root.position.set(VT * Math.sin(a), 0, VT * Math.cos(a)); m.root.rotation.y = a + PI; return m; });
  const vlChuy = new T.MeshStandardMaterial({ color: 0x2b2f78, emissive: 0x1a2090, emissiveIntensity: .45, roughness: .45 });
  const goKhanh = [-1, 1].map(s => { const m = nguoiAo(0x2c5664, 0x2a3640), c = new T.Group(); const can = new T.Mesh(new T.CylinderGeometry(.035, .05, 3.0, 8), vlChuy); can.position.y = .55; const cau = new T.Mesh(new T.IcosahedronGeometry(.24, 2), vlChuy); cau.position.y = 2.1; const co = new T.Mesh(new T.CylinderGeometry(.13, .06, .3, 8), vlChuy); co.position.y = 1.85; c.add(can, cau, co); c.position.set(0, 2.0, .3); m.root.add(c); return { m, c, s }; });

  // ================= Vụ nổ =================
  const vlNo = () => vl(`
    vec2 p=dat>.5?vec2((vUv.x-.5)*2.,vUv.y*1.12-.05):(vUv-.5)*2.;vec2 w=texture2D(N,p*.42+g0+t*.05).ra-.5;
    float s=texture2D(N,p*.55+w*.30+g0*2.-p*t*.20).r*.62+texture2D(N,p*1.5+w*.4+g0).a*.38,e=texture2D(N,p*.62+w*.45+g0*3.-p*t*.25).g,e2=texture2D(N,p*1.6+w*.6-p*t*.3).g;
    float r=length(p*vec2(1.,dat>.5?1.45:1.));float tia=texture2D(N,vec2(atan(p.y,p.x)*1.9099,r*.25-t*.4)).r;
    float bien=no_*(.36+.60*s+.34*(tia-.5));float day=dat>.5?smoothstep(0.,.10,p.y+(s-.5)*.22-.02+.05*(1.-r)):1.;float d=bien-r;
    float khoi=smoothstep(0.,.20,d)*day,nong=smoothstep(nguoi*.8+.0,nguoi*.8+.36,d+(s-.5)*.9*(.4+nguoi));
    float tan=smoothstep(tan_-.12,tan_+.16,s*.7+e*.35);
    vec3 c=mix(vec3(.01,.16,.26),vec3(.05,.50,.68),smoothstep(.02,.42,d*.6+(s-.5)*1.1+(e-.4)*.25));c+=vec3(.22,.70,.76)*(pow(e,3.4)*.8+pow(e2,3.6)*.55)*(.5+1.5*nguoi);
    c=mix(c,vec3(1.05,1.35,1.42),nong*(1.-.6*S_(.35,1.,nguoi)));
    c=mix(c,vec3(c.b*1.35,c.b*c.b*.62,c.b*c.b*.30),lua);c=mix(c,nhuom*c.b*(.30+.85*c.b)+vec3(.75,.75,.6)*pow(min(c.b,1.2),5.)*.2+vec3(c.r*.45),doi);float k=khoi*tan*mo;float mepTrai=smoothstep(1.,.86,abs(p.x));k*=mepTrai*smoothstep(1.05,.9,vUv.y);o=vec4(c*k,k*mix(.95,.55,nguoi));`.replace('S_', 'smoothstep'), { t: U(0), no_: U(0), nguoi: U(0), tan_: U(-1), mo: U(0), dat: U(1), lua: U(0), doi: U(0), nhuom: U(V(1, 1, 1)), g0: U(0) });
  const chayXa = Array.from({ length: 7 }, (_, i) => { const o = tamMay(vlNo(), 7, true); o.geometry = new T.PlaneGeometry(2, 1.12).translate(0, .5, 0); o.material.uniforms.lua.value = 1; o.material.uniforms.g0.value = i * .29 + .1; return o; });
  const no = NO.map((q, i) => { const o = tamMay(vlNo(), 12 + i, true); o.material.uniforms.dat.value = q[4] ? 0 : 1; o.material.uniforms.g0.value = i * .371; if (q[4]) o.material.depthTest = false; o.geometry = q[4] ? TAM : new T.PlaneGeometry(2, 1.12).translate(0, .5, 0);
    const n = q[5] > 50 ? 190 : q[3] > .3 ? 74 : 42; return { q, o, p: V(), w: 1, manh: Array.from({ length: n }, () => { const a = R(0, TAU), c = q[4] ? R(-1, 1) : R(.08, 1); return { d: V(Math.cos(a) * Math.sqrt(1 - c * c * .9), c, Math.sin(a) * .8), v: R(.5, 1.9), l: R(.05, .16), t: R(.4, 1), w: R(.6, 1.6), s: r() }; }) }; });

  // Màn nước phun: mảnh sáng tối toả từ chân nổ, che nền chứ không chỉ cộng sáng
  const phun = tamMay(vl(`vec2 p=(vUv-vec2(.5,.36))*2.;float r=length(p*vec2(.92,1.)),g=atan(p.x,p.y)/6.2832;vec2 w=texture2D(N,p*.8+t*.3).ra-.5;
    float a=texture2D(N,vec2(g*7.+w.x*.10,r*.95-t*1.5)).r,b=texture2D(N,vec2(g*19.+w.y*.12,r*2.1-t*2.4)).a,c=texture2D(N,p*1.5+w*.6-p*t*.6).r,d=texture2D(N,p*3.4+w*.4-p*t).b;
    float m=smoothstep(Rn,Rn*.35,r+(c-.5)*.55+w.x*.3)*smoothstep(-.42,-.18,p.y+ (c-.5)*.2);float x=a*.42+c*.40+b*.28;
    vec3 k=mix(vec3(.02,.075,.14),vec3(.03,.36,.50),smoothstep(.38,.58,x));k=mix(k,vec3(.12,.78,.86),smoothstep(.56,.70,x+ (d-.5)*.35));k+=vec3(.75,.95,1.)*smoothstep(.70,.86,b*.55+d*.5+.10*(1.-r))*1.1;
    k*=.55+.9*smoothstep(.95,.1,r);k=mix(k,vec3(.05,.17,.42)*(.4+1.5*c),smoothstep(.25,.8,r)*.45);o=vec4(k*m*mo*nen,m*mo*.86);`, { nen: U(1), t: U(0), Rn: U(.5), mo: U(0) }), 11);
  const suongDat = luoi(NAM, vl(`vec2 p=(vUv-.5)*2.;vec2 w=texture2D(N,p*vec2(1.6,.6)+t*.2).ra-.5;float n=texture2D(N,vW.xz*.035+w*.3+vec2(0.,-t*.5)).r,e=texture2D(N,vW.xz*.05+w*.35-vec2(0.,t*.6)).g;float m=smoothstep(1.,.25,length(p)+(n-.5)*.5);o.rgb=(vec3(.05,.27,.60)*(.35+1.5*n)*1.35+vec3(.30,.85,1.)*pow(e,3.)*1.2+vec3(.4,.8,.9)*pow(max(0.,1.-length(p*vec2(1.3,2.4)-vec2(0.,-.9))),2.)*sang)*m*mo;o.a=m*mo*.6*n;`, { t: U(0), mo: U(0), sang: U(0) }), scene, 10.5);

  // ================= Vòng sóng âm =================
  const vlSong = () => vl(`
    vec2 p=(vUv-.5)*2.5;float r=length(p),g=atan(p.y,p.x)/6.2832;if(r>1.22)discard;
    float a=texture2D(N,vec2(g*3.+g0,g0+.05*t)).r-.5,b=texture2D(N,vec2(g*7.+g0,.7+.08*t)).a-.5,c=abs(texture2D(N,vec2(g*4.+.2,g0*2.)).r-.5);
    float R0=1.+.10*a+.055*b-.03*c;vec3 C=vec3(0.);float day=.5+.9*smoothstep(.2,.7,texture2D(N,vec2(g*5.,g0+.3)).a);
    for(int i=0;i<3;i++){if(float(i)>=so)break;float x=(r-(R0-.040*float(i)))/(rong*(1.+.7*float(i)));float l=exp(-x*x)+.16*exp(-abs(x)*.8);C+=l*mix(vec3(.80,.86,1.12),i==1?vec3(.50,.95,1.12):vec3(.72,.56,1.12),.45+.12*float(i))*day*(1.-.22*float(i));}
    float soi=texture2D(N,vec2(g*9.+b*.6,r*.42-t*.12)).g,trong=smoothstep(.45,1.,r)*step(r,R0+.01);C+=vec3(.42,.38,.95)*trong*(pow(soi,2.4)*.95+.10);
    o.rgb=C*mo;o.a=trong*.08*mo;`, { t: U(0), so: U(1), rong: U(.010), mo: U(0), g0: U(0) });
  const song = SONG.map((q, i) => { const o = luoi(TAM, vlSong(), scene, 26); o.material.depthTest = false; o.material.uniforms.so.value = q[1]; o.material.uniforms.g0.value = i * .43 + .1; o.scale.setScalar(14 * 1.25); return { q, o }; });

  // ================= Máy quay mẫu =================
  // Cảnh 1: khung, góc quay quanh trận (độ), góc nhìn xuống (độ), khoảng cách
  const MAY1 = [[18, -27, 45, 11.4], [22, -21, 50, 11.4], [30, -10, 64, 11.7], [40, -2, 77, 11.7], [44, 0, 81, 11.7], [50, 16, 86, 11.8], [55, 28, 88, 11.8], [60, 45, 89, 11.9], [65, 60, 89.5, 11.9], [72, 80, 89.8, 11.9]];
  const mayZ = f => bang([[190, 190], [193.5, 228], [230, 282], [268, 334], [276, 341], [319, 357]], f)[0], NGUA = 5 * PI / 180, CAO5 = 5;
  const huong = V(), tamMau = V();
  function mayMau({ canh, f } = K, c = camera) {
    const g = PI / 180; c.up.set(0, 1, 0);
    if (canh === 0) { const [a, e, d] = bang(MAY1, f), x = Math.sin(a * g), z = Math.cos(a * g); c.position.set(d * Math.cos(e * g) * x, d * Math.sin(e * g), d * Math.cos(e * g) * z); c.up.set(-x, 0, -z); tamMau.set(-x * .45, 0, -z * .45); c.position.add(tamMau); c.lookAt(tamMau); return; }
    let z, y, x = 0, p = NGUA;
    if (canh === 1) { z = tron(15.2, 23.5, ra((f - 84) / 13)); y = CAO - 2.5; x = -.15; }
    if (canh === 2) { const k = k01(143, 169, f); c.position.set(.1, CAO + .15 - .1 * k, 1.1 + .5 * k); c.lookAt(.1 + .2 * k, CAO + .25, 20); c.rotateZ(.05 - .06 * k); return; }
    if (canh === 3) { const [d, dy, dx] = bang([[169, 12.2, -1.7, .35], [172, 13.4, -1.9, .1], [178, 15.6, -2.4, .4], [184, 18.9, -3.1, -.4], [190, 23.5, -3.8, -.5]], f); z = d; y = CAO + dy; x = dx; }
    if (canh === 4) { z = mayZ(f); y = CAO5 + .25 * Math.sin(f * .37); x = .5 * Math.sin(f * .11); }
    c.position.set(x, y, z); c.rotation.set(p, 0, canh === 4 ? .006 * Math.sin(f * .21) : 0);
  }
  // Đổi vị trí trên màn hình mẫu của cảnh 5 ra toạ độ thế giới (vật chạm đất), để đặt nổ và thú đúng chỗ.
  const mayTam = new T.PerspectiveCamera(FOV, 16 / 9, .1, 900);
  function chamDat(f, x, y) { mayMau({ canh: 4, f }, mayTam); mayTam.updateMatrixWorld(true); huong.set(x * 2 - 1, 1 - y * 2, .5).unproject(mayTam).sub(mayTam.position).normalize(); const d = huong.y < -.012 ? -mayTam.position.y / huong.y : 90; return { p: mayTam.position.clone().addScaledVector(huong, d), d: d * -huong.z }; }
  const RONG = d => 2 * d * Math.tan(FOV * PI / 360) * 16 / 9;
  for (const n of no) { const [f, x, y, w, bay] = n.q; if (bay) { const d = f > 260 ? 52 : 40; mayMau({ canh: 4, f: f + 3 }, mayTam); mayTam.updateMatrixWorld(true); huong.set(x * 2 - 1, 1 - y * 2, .5).unproject(mayTam).sub(mayTam.position); n.p.copy(mayTam.position).addScaledVector(huong, d / -huong.z); n.w = w * RONG(d) / 2; } else { const c = chamDat(f + 2.5, x, y); n.p.copy(c.p); n.p.y = 0; n.w = w * RONG(c.d) / 2; } }
  const thu = THU.map(([o, f, x, y, h, bay]) => { const c = bay ? null : chamDat(f, x, y), q = { o, p: V(), h: 1 }; if (bay) { mayMau({ canh: 4, f }, mayTam); mayTam.updateMatrixWorld(true); huong.set(x * 2 - 1, 1 - y * 2, .5).unproject(mayTam).sub(mayTam.position); q.p.copy(mayTam.position).addScaledVector(huong, 40 / -huong.z); q.h = h * RONG(40) * 9 / 16; q.bay = 1; } else { q.p.copy(c.p); q.h = h * RONG(c.d) * 9 / 16; } return q; });

  // ================= Bảng ngẫu nhiên định sẵn =================
  const saoBang = Array.from({ length: 190 }, () => ({ x: R(-1, 1), z: R(0, 1), k: r(), v: R(.7, 1.5), l: R(6, 19), n: R(-.22, .22), do_: r() < .42, w: R(.10, .24) }));
  const quanBay = Array.from({ length: 120 }, () => ({ x: R(-1, 1), y: R(0, 1), z: R(0, 1), c: R(.7, 1.3), g: R(0, TAU), o: r() < .55 ? 7 : r() < .5 ? 6 : 1 + (r() * 3 | 0) }));
  const linh = Array.from({ length: 84 }, (_, i) => ({ x: R(-1, 1) * (i < 42 ? 15 : 34), z: i < 42 ? R(303, 340) : R(215, 300), o: i % 4, h: R(1.65, 1.95), m: [V(.22, .22, .23), V(.17, .045, .05), V(.08, .08, .11), V(.28, .26, .25)][r() * 4 | 0], v: R(.02, .05) }));
  const kiem = Array.from({ length: 30 }, (_, i) => ({ x: R(-.85, .85), y: R(.02, .85), f: R(184, 204), z: R(20, 46), l: R(2.5, 6), w: R(.12, .26), s: r() < .35 ? 1 : 0 }));
  const bayQua = Array.from({ length: 74 }, () => ({ a: R(0, TAU), b: R(2.2, 9), f: R(192, 300), l: R(1.0, 3.2), w: R(.03, .10), s: r() < .3 ? 1 : 0, m: r() < .85 ? MAU.ngoc : MAU.cam }));
  const bui = Array.from({ length: 230 }, () => ({ a: R(0, TAU), b: 5 * Math.sqrt(r()), y: R(.05, 1.4), v: R(.2, 1), c: R(.012, .034), g: r() })), buiGo = Array.from({ length: 150 }, () => ({ a: R(0, TAU), b: R(.35, 1.1), v: R(.5, 1.25), z: R(.3, 4), c: R(.03, .075), g: r() }));

  function datDen(i, x, y, z, m, k, b) { den[i].p.set(x, y, z); den[i].m.copy(m).multiplyScalar(k); dB.value[i] = b; }

  // ================= Cập nhật theo thời gian =================
  const rung = V(), hq = { quang: U(.42), nguong: U(.62), vien: U(.5), sangMax: U(1) }, hau = { mo: 0, tam: new T.Vector2(.5, .5), sac: 0 }; let trongMau = true;
  function capNhat(t) {
    K = khungMau(t); const { canh, f } = K; nv = nh = 0; for (const L of lopBong) L.n = 0; for (const d of den) d.m.set(0, 0, 0); rung.set(0, 0, 0);
    const c1 = canh === 0, c5 = canh === 4, tren = canh > 0 && canh < 4;
    G1.visible = c1; for (const m of lapTran) m.root.visible = c1; scene.userData.da.visible = c1; dat.material.uniforms.gan.value = c1 ? 1 : 0;
    // không khí ngả ngọc
    xanh.value = c5 ? kep(bang([[190, 0], [194, .25], [197, .8], [203, .55], [210, .65], [217, .8], [224, .5], [246, .75], [252, .35], [262, .2], [269, .28], [280, .42], [319, .40]], f)[0]) : 0;
    denTran.intensity = 0; denGo.intensity = 0;

    // ---- Cảnh 1: lập trận
    if (c1) {
      const u = tran.material.uniforms, tl = f / 25; u.t.value = tl; u.mo.value = S(24, 44, f) * tron(1, .78, S(60, 66, f)); u.mo_.value = tron(1.05, -.02, S(24, 52, f)); u.suongMo.value = tron(.42, 1.05, S(20, 44, f)) * tron(1, .8, S(62, 71, f)); u.xong.value = S(26, 46, f); tran.rotation.y = -(f - 44) * .006;
      chan.forEach((q, i) => { const k = S(q.a, q.a + 5, f) * (i > 3 ? 1.5 : 1), v = q.o.material.uniforms; v.g.value = f * .085 * (i % 2 ? 1 : -1) + i; v.mo.value = k * q.q * (.9 + .15 * Math.sin(f * .6 + i)); });
      for (const q of bua) { const k = (f - q.a0) / 17, o = q.o; o.visible = k > 0 && k < 1; if (!o.visible) continue; const a = q.a + .55 * k * Math.sign(q.q), b = q.b + 1.1 * ra(k); o.position.set(b * Math.cos(a), .3 + .8 * k, b * Math.sin(a)); o.rotation.y = -a + q.q; o.scale.setScalar(q.c * (.7 + .4 * k)); o.material.uniforms.mo.value = E(0, .2, .6, 1, k) * 1.1; }
      { const l = lua.material.uniforms, a = f - 57; lua.visible = a > 0; if (a > 0) { l.t.value = a * .045; l.Rn.value = tron(.12, .74, k01(0, 11, a)); l.Rt.value = tron(0, .52, S(5, 14, a)); l.khoi.value = tron(1.15, .30, S(5, 13, a)); l.soi.value = tron(1.1, 1.2, S(5, 12, a)); l.tile.value = 1.15; l.mo.value = tron(1.25, .9, S(8, 14, a)); l.mau.value.set(.30, .58, 1.2); } }
      for (const q of bui) { const k = (q.g + f * .012 * q.v) % 1, a = q.a + f * .01; hat(P.set(q.b * Math.cos(a), q.y * k * 1.6 + .08, q.b * Math.sin(a)), q.c, q.g < .5 ? MAU.trang : MAU.lam, 1.5 * Math.sin(k * PI) * S(16, 30, f)); }
      lapTran.forEach((m, i) => { const k = S(26, 40, f), h = .06 * Math.sin(f * .2 + i); m.pose({ cui: .10 + .1 * k, vaiP: [-.75 - .55 * k + h, .15, 0], khuyuP: 1.35 - .35 * k, vaiT: [-.7 - .55 * k - h, .15, 0], khuyuT: 1.4 - .3 * k, duiP: -.15, goiP: .2, duiT: .12, goiT: .1 }); });
      const s = tron(.35, 1.1, S(30, 48, f)) * (1 + .8 * E(57, 61, 66, 72, f)); datDen(0, 0, 1.2, 0, V(.55, .85, 2.0), s * 1.15, 3.6); datDen(1, 0, .8, 0, V(.42, .30, 1.3), .55 * S(18, 26, f), 5.5); for (let i = 0; i < 4; i++) { const p = lapTran[i].root.position; datDen(2 + i, p.x, .5, p.z, V(.6, .85, 2.0), .85, 1.15); } denTran.position.set(0, 1.0, 0); denTran.intensity = 6 + 9 * s;
    }
    // ---- Khánh: chui lên từ trận, rồi treo trên trời
    khanh.visible = !(canh === 2 && trongMau) && (!c1 || f > 57.5); for (const g of khanhXa) g.visible = c5; for (const o of anXa) o.visible = tren && canh !== 2; uK.hien.value = 1; uK.go.value = 0; uK.sang.value = 1;
    if (c1) { const k = k01(58, 72, f), s = tron(.09, .24, k ** 1.3); khanh.position.set(.1, tron(.4, 12.2, k ** 2.6), -.1); khanh.scale.setScalar(s); khanh.rotation.set(PI / 2 + .30 * Math.sin(k * 3.1), 0, 0, 'YXZ'); khanh.rotation.y = 1.0 + k * 1.1; uK.hien.value = S(58, 64, f); uK.sang.value = 1.3; }
    else { khanh.position.set(0, CAO + (canh === 1 ? 1.2 * (1 - ra((f - 84) / 8)) : 0), 0); khanh.scale.setScalar(1); khanh.rotation.set(canh === 1 ? .22 * (1 - ra((f - 84) / 7)) : 0, 0, 0); if (canh === 3) { const a = f - 173; uK.go.value = a > 0 ? Math.exp(-a / 5) : 0; if (a > 0) khanh.rotation.x = -.05 * Math.exp(-a / 6) * Math.cos(a * 1.5); uK.sang.value = 1.12; } }

    // ---- Cảnh 3 và 4: hai người gõ khánh
    for (const { m, c, s } of goKhanh) {
      m.root.visible = canh === 2 || (canh === 3 && f < 187); if (!m.root.visible) continue;
      const len = S(143, 149, f), vung = canh === 3 ? 1 : ra((f - 157) / 9) * S(156, 159, f), tr = s > 0;     // s>0 ở bên trái màn hình vì máy nhìn về +Z
      m.root.position.set(canh === 3 ? s * .8 : s * tron(.95, .82, k01(143, 168, f)), CAO - 1.15 - (tr ? .14 : -.05) + .12 * Math.sin((f - 143) * .12), canh === 3 ? 2.1 : tron(6.4, 5.15, ra((f - 143) / 16)) - .1 * vung);
      m.root.rotation.set(-.10 + .22 * vung, PI + (tr ? -.25 : .3), (tr ? .42 : -.10) * (1 - .35 * vung), 'YXZ');
      m.pose({ cui: -.15 + .5 * vung, van: (tr ? .5 : -.55) * (1 - 1.6 * vung), cuiDau: .38, vaiP: [tron(tr ? -1.1 : -2.75, -1.0, vung), tron(tr ? .7 : .75, .3, vung), 0], khuyuP: tron(.45, .25, vung), vaiT: [tron(tr ? -2.75 : -1.2, -1.0, vung), tron(tr ? .75 : .6, .25, vung), 0], khuyuT: tron(.45, .3, vung), duiP: .45, goiP: .75, duiT: .15 - .3 * vung, goiT: .55 }); m.vay.rotation.x = .28; m.vay.scale.set(1.05, 1, 1.2);
      c.rotation.set(0, 0, 0); c.position.set(0, tron(2.42, 1.2, vung), tron(.12, .62, vung)); const h = tr ? 1 : -1; c.rotation.order = 'YXZ'; c.rotation.y = h * .75 * vung; c.rotation.z = h * (PI / 2 - .12 - 1.3 * (1 - len) + .45 * vung);
    }
    { const o = khoiMay, u = o.material.uniforms, k = canh === 2 ? S(158, 168, f) : 0; o.visible = k > 0; if (k > 0) { o.position.set(.1, CAO + .1, 4.6); o.scale.setScalar(4.4); u.t.value = f * .05; u.Rn.value = 1; u.Rt.value = .34; u.khoi.value = 1.5; u.day.value = .22; u.soi.value = .35; u.tile.value = .9; u.mo.value = k * .9; u.mau.value.set(.42, .58, .85); } }

    // ---- Cảnh 4: cú gõ bung ra
    { const a = f - 172.6, u = go.material.uniforms; go.visible = canh === 3 && a > 0; if (go.visible) { go.position.set(0, CAO, 2.4); u.t.value = a * .05 + .3; u.Rn.value = (4.6 + 2.0 * ra(a / 1.6) + .42 * a) / 21; u.Rt.value = kep((a - 6) * .55, .001, 7) / 21; u.khoi.value = tron(1.0, .34, S(2, 11, a)); u.ho.value = 1; u.ria.value = .16; u.day.value = tron(.80, 0, S(1.6, 8.5, a)); u.soi.value = tron(.5, 2.0, S(1.5, 6, a)); u.mem.value = tron(1.5, .5, S(0, 6, a)); u.tile.value = 2.7; u.mo.value = 1.05 * S(0, .7, a) * (1 - S(17, 26, a) * .5); u.mau.value.set(tron(.42, .38, S(2, 9, a)), tron(.66, .50, S(2, 9, a)), tron(.92, 1.05, S(2, 9, a)));
      hat(P.set(0, CAO, 3), 12, MAU.trang, .22 * Math.exp(-a / 2.6), 1); denGo.position.set(0, CAO - 1, 7); denGo.intensity = 30 * Math.exp(-a / 5);
      for (const q of buiGo) { const b = 1.8 + (q.v * 8.5) * (1 - Math.exp(-a / 7)); hat(P.set(b * Math.cos(q.a), CAO + b * Math.sin(q.a), 2.6 + q.z), q.c, MAU.trang, 1.5 * S(2, 5, a) * (.4 + .6 * Math.sin(a * .9 + q.g * 20) ** 2)); }
      const s = Math.exp(-a / 5); rung.set(.10 * s * Math.sin(a * 2.7), .08 * s * Math.cos(a * 2.2), 0); } }
    { const u = luoiDien.material.uniforms, k = c5 ? 1 - S(194, 236, f) : 0; luoiDien.visible = k > 0; if (k > 0) { u.t.value = (f - 190) * .03; u.Rn.value = 1; u.Rt.value = 0; u.khoi.value = .22; u.soi.value = 1.05; u.tile.value = 1.7; u.mem.value = 3; u.mo.value = .34 * k; u.mau.value.copy(MAU.tim); } }

    // ---- Cảnh 5: sóng âm quét qua, nổ nối nhau
    const zM = c5 ? mayZ(f) : 0; denBong.m.value.set(0, 0, 0);
    song.forEach(({ q, o }) => { const d = (q[0] - f) * 2.45 + .4, u = o.material.uniforms; o.visible = c5 && d > .6 && d < 175; if (!o.visible) return; o.position.set(0, CAO5 + 3.2, zM - d); u.t.value = f * .05; u.mo.value = q[2] * S(130, 45, d) * .78; u.rong.value = tron(.0085, .012, S(50, 12, d)); });
    no.forEach((n, i) => {
      const { q, o } = n, a = f - q[0], L = q[5], k = a / L; o.visible = c5 && a > 0 && k < 1.35 && n.p.z < zM - 1; if (!o.visible) return;
      const u = o.material.uniforms, to = q[3] > .4 && L > 40; o.position.copy(n.p); const nr = ra(a / (to ? 9 : 4.5)); o.scale.set(n.w * 1.3, n.w * (q[4] ? 1.3 : 1.6) * tron(.55, 1, ra(a / 8)), 1);
      u.t.value = a * .045; u.no_.value = tron(.28, .92, nr) * (1 + .12 * k); u.nguoi.value = to ? S(12, 38, a) * .95 : S(.22, .8, k); u.tan_.value = tron(-.35, .72, to ? S(.35, 1.5, k) : S(.3, 1.3, k)); u.mo.value = S(0, .8, a) * (1 - S(.75, 1.33, k));
      const s = Math.exp(-a / (to ? 26 : L * .42)); P.copy(n.p); P.y += n.w * .3; hat(P, n.w * (to ? 1.7 : 2.7), V(.03, .36, .42), (to ? .30 : .42) * s + .10 * (1 - k01(1, 1.3, k)), 1); hat(P, n.w * 1.2, MAU.ngoc, .16 * s, 1);
      const j = i % SD; if (den[j].m.lengthSq() < s) datDen(j, n.p.x, 1.6 + n.w * .15, n.p.z, V(.5, 2.7, 3.1), 1.5 * s, n.w * 1.15 + 2);
      if (s > .25 && denBong.m.value.y < s) { denBong.p.value.copy(P); denBong.m.value.set(.10, .85, .98).multiplyScalar(s * 1.1); }
      const co = n.w; for (const m of n.manh) { const z = a / (L * m.t * (to ? .62 : .95)); if (z <= 0 || z >= 1) continue; const e = 1 - (1 - z) ** 2.2, b = co * m.v * (.25 + 1.55 * e), h = co * m.l * (1.35 - z) * 1.5; P.copy(n.p).addScaledVector(m.d, b); P.y -= co * .5 * z * z * (q[4] ? 1 : .7); Q.copy(P).addScaledVector(m.d, h); Q.y -= h * .35 * z; if (P.y < .05 && !q[4]) continue; vet(P, Q, co * (to ? .0042 : .011) * m.w, m.s < .8 ? MAU.ngoc : MAU.trang, (to ? .5 : 1.1) * (1 - z ** 3), m.s > .9 ? 1 : 0); }
    });
    { const a = f - 270, u = phun.material.uniforms, q = no.at(-1); phun.visible = c5 && a > 0; if (phun.visible) { phun.position.copy(q.p); phun.position.y += q.w * .28; phun.scale.set(q.w * 1.75, q.w * 1.45, 1); u.t.value = a * .02; u.Rn.value = tron(.45, 1.12, ra(a / 9)); u.mo.value = S(-1, 3, a) * tron(1, .85, S(30, 48, a)); u.nen.value = tron(.5, 1, S(2, 13, a)); } const v = suongDat.material.uniforms, k = S(6, 26, a); suongDat.visible = c5 && k > 0; if (k > 0) { suongDat.position.set(q.p.x, .35, q.p.z + 15 * k); suongDat.scale.set(q.w * 2.1 * tron(.5, 1, k), 1, tron(5, 25, k)); v.t.value = a * .02; v.mo.value = k; v.sang.value = 1.4 * E(6, 13, 18, 42, a); } }
    if (c5) { // mặt nước sáng lan dưới chân lính ở vụ nổ cuối
      const s = S(276, 296, f); if (s > 0) { datDen(6, no.at(-1).p.x - 9, 2.5, no.at(-1).p.z + 5, V(.35, 1.9, 2.4), 1.7 * s, 21); datDen(7, no.at(-1).p.x + 9, 2.5, no.at(-1).p.z + 7, V(.35, 1.6, 2.6), 1.7 * s, 21); }
      for (const q of thu) { const x = zM - q.p.z; if (x < 2.5) continue; const m = q.bay ? S(2.5, 9, x) : S(5, 15, x) * (1 - .85 * S(55, 120, x)); P.copy(q.p); if (q.bay) P.y += .5 * Math.sin(f * .35 + q.p.x) - (f - 270) * .02; else P.y -= q.h * .03; bong(P, q.h * .5, q.h * .5, q.o, V(.12, .095, .09), m, q.bay ? 1 : 0, q.bay ? -1 : 1); }
      for (const q of linh) { const z = q.z + (f - 190) * q.v, x = zM - z; if (x < 2) continue; bong(P.set(q.x + .1 * Math.sin(f * .3 + q.x), -.05, z), q.h * .5, q.h * .5, q.o, q.m, S(2, 5, x), 1); }
      for (const q of kiem) { const a = (f - q.f) / 12; if (a < 0 || a > 1) continue; const cao_ = q.z * .5; P.set(q.x * q.z * .8 * (1 + .25 * a), CAO5 + cao_ * (1.2 * (1 - a) + q.y * .4) - 1.5, zM - q.z); if (P.y < .2) continue; D.set(q.x * .9, 1, .15).normalize(); Q.copy(P).addScaledVector(D, q.l); vet(Q, P, q.w, MAU.ngoc, 1.15 * E(0, .15, .8, 1, a), q.s); }
      for (const q of bayQua) { const a = f - q.f, z = zM - 60 + a * 4.4; if (a < 0 || z > zM - 1) continue; P.set(q.b * Math.cos(q.a), CAO5 + 2.4 + q.b * .7 * Math.sin(q.a), z); if (P.y < .4) continue; D.set(q.s ? 1.1 : .25 * Math.cos(q.a), q.s ? .08 : .25 * Math.sin(q.a), .55).normalize(); Q.copy(P).addScaledVector(D, q.l); vet(P, Q, q.w * (q.s ? 1.7 : 1), q.m, .95 * S(0, 4, a), q.s); }
    }
    for (const o of chayXa) o.visible = !c1;
    // ---- Nền chiến trường: sao băng hai phe và quân bay
    if (!c1) {
      const sau = c5, zN = canh === 2 ? 12 : c5 ? zM - 26 : -12, dai = canh === 2 ? 75 : c5 ? 150 : 95, chieu = canh === 2 ? 1 : -1, cao = c5 ? 62 : CAO + 34, nenY = c5 ? 0 : CAO - 26;
      for (const q of saoBang) { const k = (q.k + f * .0125 * q.v) % 1, z = zN + chieu * dai * q.z, xa = Math.abs(z - (c5 ? zM : 10)), y = tron(cao, nenY, k), x = q.x * (18 + xa * .8) + q.n * (y - nenY); P.set(x, y, z); D.set(-q.n + q.x * (c5 ? 1.7 : canh === 2 ? .3 : -.75), 1, c5 ? -.35 : .1).normalize(); Q.copy(P).addScaledVector(D, q.l * (c5 ? .85 : .6)); vet(Q, P, q.w * (c5 ? 1.15 : .8), q.do_ ? MAU.cam : V(.22, .62, 1.15), .82 * E(0, .1, .85, 1, k)); }
      for (const q of quanBay) { const z = zN + chieu * (8 + dai * .8 * q.z), xa = Math.abs(z - (c5 ? zM : 10)); P.set(q.x * (6 + xa * .82) + Math.sin(f * .05 + q.g), (c5 ? 6 : CAO - 6) + q.y * xa * .42 + .4 * Math.sin(f * .12 + q.g), z); if (canh > 0 && canh < 4 && canh !== 2 && Math.hypot(P.x, P.y - CAO) < 8) continue; const h = q.c * (q.o === 7 ? 1.9 : q.o === 6 ? 2.9 : 2.3); bong(P, h * .5, h * .5 * (q.o === 7 ? .8 + .25 * Math.sin(f * .7 + q.g) : 1), q.o, V(.13, .10, .095), .92); }
      chayXa.forEach((o, i) => { const k = (f * .017 + i * .37) % 1, u = o.material.uniforms, xa = c5 ? 105 : 120; o.position.set((c5 ? 0 : 0) + (i - 3) * xa * .27 + 8 * Math.sin(i * 3 + Math.floor(f * .017 + i * .37)), c5 ? 0 : CAO - 16, (c5 ? zM : 10) + chieu * (xa + 8 * Math.sin(i * 5))); o.scale.set(11, 9.5, 1); u.t.value = f * .03; u.no_.value = tron(.35, .95, ra(k * 2.5)); u.nguoi.value = k * .9; u.tan_.value = tron(-.3, .7, k); u.mo.value = 1 - S(.7, 1, k); });
    }
    hau.mo = c1 ? E(64, 71, 72, 73, f) * .05 : canh === 1 ? .05 * (1 - S(84, 90, f)) + .012 : canh === 2 ? .012 + .05 * S(158, 163, f) : canh === 3 ? .010 + .035 * E(172.5, 173.5, 175, 180, f) : bang([[190, .03], [196, .07], [240, .07], [252, .06], [262, .075], [272, .075], [284, .035], [319, .04]], f)[0];
    hau.sac = c5 ? .0022 : .0006; hau.tam.set(.5, canh === 4 ? .47 : .54);
    for (const a of [vA, hA, ...lopBong.map(L => L.a)]) for (const k in a) a[k].needsUpdate = true; vetG.instanceCount = nv; hatG.instanceCount = nh; for (const L of lopBong) L.g.instanceCount = L.n;
  }

  // ================= Hậu kỳ: nhoè toả tâm, quầng sáng nhiều tầng, sáng quá thì ngả trắng =================
  const phu = new T.Mesh(TAM), canhPhu = new T.Scene(), mayPhu = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); phu.frustumCulled = false; canhPhu.add(phu);
  const pm = (fs, u) => new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: u, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 v;' + fs });
  const RT = (w, h, o = {}) => new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, depthBuffer: false, ...o }), TANG = 6; let goc, toa, X = [], Y = [];
  const mToa = pm('uniform sampler2D m;uniform float k,s;uniform vec2 c;void main(){vec2 d=(v-c)*k;float j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))/16.;vec3 a=vec3(0.);for(int i=0;i<16;i++){float q=float(i)/16.+j;vec2 u=v-d*q;a+=min(vec3(texture2D(m,u-(v-c)*s).r,texture2D(m,u).g,texture2D(m,u+(v-c)*s).b),6.);}gl_FragColor=vec4(a/16.,1.);}', { m: U(null), k: U(0), s: U(0), c: U(hau.tam) });
  const mLoc = pm('uniform sampler2D m;uniform vec2 p;uniform float ng;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++)c+=min(texture2D(m,v+p*(vec2(i&1,i>>1)-.5)).rgb,4.);c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(ng,ng+.78,l),1.);}', { ng: hq.nguong, m: U(null), p: U(new T.Vector2()) });
  const mMo = pm('uniform sampler2D m;uniform vec2 p;void main(){vec3 c=texture2D(m,v).rgb*.2;float w[4];w[0]=.176;w[1]=.121;w[2]=.065;w[3]=.038;for(int i=0;i<4;i++){float d=float(i)*1.6+1.2;c+=(texture2D(m,v+p*d).rgb+texture2D(m,v-p*d).rgb)*w[i];}gl_FragColor=vec4(c,1.);}', { m: U(null), p: U(new T.Vector2()) });
  const mKet = pm(`uniform sampler2D m,${Array.from({ length: TANG }, (_, i) => 'b' + i)};uniform float quang,vien;void main(){vec3 c=texture2D(m,v).rgb;vec3 b=texture2D(b0,v).rgb*.24+texture2D(b1,v).rgb*.26+texture2D(b2,v).rgb*.24+texture2D(b3,v).rgb*.20+texture2D(b4,v).rgb*.13+texture2D(b5,v).rgb*.06;c+=b*quang;float l=max(c.r,max(c.g,c.b));vec3 e=.55+.45*(1.-exp(-(c-.55)/.62));c=mix(c,e,step(.55,c));c=mix(c,vec3(1.),smoothstep(1.6,4.5,l)*.55);vec2 q=(v-.5)*vec2(1.05,1.);c*=1.-smoothstep(.12,.62,dot(q,q))*vien;c=pow(max(c,0.),vec3(1.0));gl_FragColor=vec4(min(c,1.),1.);}`, { quang: hq.quang, vien: hq.vien, m: U(null), ...Object.fromEntries(Array.from({ length: TANG }, (_, i) => ['b' + i, U(null)])) });
  const ve = (m, rt) => { phu.material = m; renderer.setRenderTarget(rt); renderer.render(canhPhu, mayPhu); };
  function co(w, h) {
    goc?.dispose(); toa?.dispose(); [...X, ...Y].forEach(q => q.dispose()); goc = RT(w, h, { depthBuffer: true, samples: 4 }); toa = RT(w, h); X = []; Y = [];
    for (let i = 0; i < TANG; i++) { const a = Math.max(2, w >> (i + 1)), b = Math.max(2, h >> (i + 1)); X.push(RT(a, b)); Y.push(RT(a, b)); }
    camera.aspect = w / h; camera.fov = w / h > 1.5 ? FOV : FOV * 1.2; camera.updateProjectionMatrix();
  }
  const quat = new T.Quaternion(), eul = new T.Euler();
  function xuat() {
    camera.updateMatrixWorld(true); eul.setFromQuaternion(camera.quaternion, 'YXZ'); quat.setFromEuler(eul.set(0, eul.y, 0)); for (const [o, dung] of huongMay) o.quaternion.copy(dung ? quat : camera.quaternion);
    troi.position.copy(camera.position); renderer.setRenderTarget(goc); renderer.render(scene, camera);
    mToa.uniforms.m.value = goc.texture; mToa.uniforms.k.value = trongMau ? hau.mo * .48 : hau.mo * .2; mToa.uniforms.s.value = hau.sac; ve(mToa, toa);
    mLoc.uniforms.m.value = toa.texture; mLoc.uniforms.p.value.set(1 / toa.width, 1 / toa.height); ve(mLoc, X[0]);
    for (let i = 0; i < TANG; i++) { mMo.uniforms.m.value = (i ? X[i - 1] : X[0]).texture; mMo.uniforms.p.value.set(1 / X[i].width, 0); ve(mMo, Y[i]); mMo.uniforms.m.value = Y[i].texture; mMo.uniforms.p.value.set(0, 1 / X[i].height); ve(mMo, X[i]); mKet.uniforms['b' + i].value = X[i].texture; }
    mKet.uniforms.m.value = toa.texture; ve(mKet, null);
  }
  /** Tâm và khoảng cách hợp lý khi người xem tự xoay máy ở từng cảnh. */
  const xoayQuanh = () => K.canh === 0 ? { tam: V(0, .8, 0), r: 12 } : K.canh < 4 ? { tam: V(0, CAO, 0), r: 24 } : { tam: V(0, 6, mayZ(K.f) - 34), r: 46 };
  // Đồ nghề cho bản góc người chơi (../san-choi): dùng lại vật liệu và hậu kỳ, không chạy nhịp phim.
  const kho = { V, S, E, kep, tron, ra, MAU, luoi, tamMay, NAM, TAM, vl, vlNang, vlNo, vlSong, vet, hat, nguoiAo, taoKhanh, vlChuy, G1, tran, chan, lua, uK, denGo, denTran, hau, hq, dP, dM, dB, xanh, nen, phong, N, datDen, troi, dat,
    dau: () => { nv = nh = 0; for (const L of lopBong) L.n = 0; for (const d of den) d.m.set(0, 0, 0); },
    cuoi: () => { for (const a of [vA, hA]) for (const k in a) a[k].needsUpdate = true; vetG.instanceCount = nv; hatG.instanceCount = nh; } };
  return { kho, scene, camera, capNhat, xuat, co, rung, mayMau: () => mayMau(), xoayQuanh, theoMau: v => { trongMau = v; } };
}
