// V03 Băng Tinh Nổ: tảng băng rơi xuống đầu địch, chớp tím, tinh thể tím xanh đâm toả như nhím, mây băng nở che hết rồi vỡ thành từng mảng.
import * as T from '../../../vendor/three.module.js';
import { bam_ } from '../../../ban-mau/san-choi/san.js';
const PI = Math.PI, TAU = PI * 2, CO = .8, NO = .3, TRUNG = .62;                       // cỡ ở bản chơi; giây nổ trong mẫu; giây trúng ở bản chơi
// Tinh thể đo từ khung mẫu: gốc x, gốc z (so với tâm), hướng, độ nâng, dài, rộng, xoay mặt, loại (0 xanh, 1 nhạt, 2 tím hồng)
const BANG = [[-3.055, -1.304, 4.213, 1.047, 6.157, 1.988, .1, 0], [-4.859, -.596, 3.297, .838, 4.504, 2.408, -.35, 0], [-2.375, -2.223, 3.205, 1.117, 5.7, 1.443, 0, 0], [-1.939, -1.898, 3.742, 1.257, 2.949, .993, .2, 1], [-.713, -2.809, 3.007, 1.117, 4.767, .934, .2, 0], [-.875, -2.972, 3.109, 1.117, 3.223, .666, -.2, 1], [-.096, -2.8, 3.293, 1.047, 3.287, .817, .2, 1], [1.203, -2.384, 2.778, 1.117, 4.176, .867, .2, 0], [.936, -2.067, 2.627, 1.047, 2.813, .81, -.1, 1], [.164, -.863, 2.836, 1.047, 2.158, .595, .1, 0], [3.07, -2.1, 2.309, 1.117, 3.56, .917, .3, 0], [3.766, -1.947, 2.22, 1.047, 2.499, .876, .1, 1], [1.693, -.949, 2.359, .977, 1.831, .562, 0, 1], [4.547, -1.774, 1.992, 1.047, 3.058, .991, .3, 0], [3.466, -.202, 1.768, 1.117, 2.841, .841, 0, 1], [4.131, 2.661, 2.118, .768, 5.997, 3.366, .75, 0], [3.661, 2.026, 1.29, 1.257, 4.445, 1.816, .35, 0], [2.776, 1.263, 1.194, 1.047, 3.07, 1.043, .1, 1], [1.246, 2.262, 1.963, .733, 1.889, .59, .1, 1], [1.342, 2.75, 1.733, .663, 1.826, .573, .2, 1], [1.145, 3.419, 1.677, .559, 1.77, .704, .2, 1], [-4.481, .967, 4.778, .838, 3.539, 1.738, -.25, 0], [-3.578, 3.009, 5.425, 1.047, 3.054, 1.339, -.5, 0], [1.556, 4.375, .46, 1.187, 2.248, 1.26, .6, 0], [-.714, 3.002, 5.794, .14, 2.204, .866, .5, 2], [-1.586, .109, 4.457, 1.047, 2.65, .596, .2, 0], [-2.049, 1.912, 3.75, .663, 1.317, .54, .2, 2], [-1.202, 2.532, 2.109, .873, 1.951, 1.048, -.2, 2], [-1.623, 3.191, 3.174, .785, 1.093, .457, .3, 2], [-.964, 3.364, 2.165, .698, 1.038, .523, .2, 2], [-.393, 4.066, 1.97, .436, 1.161, .51, .3, 2], [1.124, 3.382, 1.811, .524, 1.047, .439, .3, 2], [-1.925, 2.455, 3.268, .873, .913, .367, .3, 2], [.106, 4.317, 3.603, .349, .702, .447, .3, 2]];
const mayMau = t => { const k = Math.min(1, Math.max(0, t / .16)), q = 1 - (1 - k) ** 2, L = (a, b) => a + (b - a) * q, p = [L(-3.315, -3.136), L(8.272, 8.476), L(8.454, 8.12)], ya = .352, pi = L(-.82, -.839); return { p, n: [p[0] + Math.sin(ya) * Math.cos(pi), p[1] + Math.sin(pi), p[2] - Math.cos(ya) * Math.cos(pi)], fov: 61.7, lan: L(.086, .081) }; };
export default {
  ten: 'V03 Băng Tinh Nổ', moTa: 'Gọi tảng băng rơi xuống đám địch: tinh thể tím xanh đâm toả ra như nhím, rồi hoá thành mây băng và tuyết.', tuDo: 1.25, het: 6.7, tam: 22, khung: [TRUNG],
  canh: { o: 1, a: [.42, .42, .42], b: [.25, .25, .25], ke: 0, van: .35, loang: .12, sangO: [-3, 3], sangTam: 1, sangBk: 15, sangRia: .3, gan: 14, xa: 60, suong: [.07, .08, .10], troiDuoi: [.05, .055, .07], troiTren: [.02, .022, .03], hat: .6, bong: .2, quang: .5, nguong: .62, vien: .3, den: 1, denMau: [.8, .88, 1] },
  mau: { video: 'V03', t0: 52.6, dai: [0, 6.4], che: [], dich: [[.13, .07]], dich_: [.13, .07], anNguoi: true, dichMau: [.35, .55, .75], may: mayMau },
  dung };

// ---- Vân mây tự tính: R khối cục rách mép, G mảng cọ sáng tối, B gợn sóng, A mây thưa
function vanMay() {
  const S = 512, D = new Uint8Array(S * S * 4), lop = (s, P) => { const a = Float32Array.from({ length: P * P }, (_, i) => bam_(i * .37 + s, s * 1.7 + 3)); return (x, y) => { x = (x % 1 + 1) % 1 * P; y = (y % 1 + 1) % 1 * P; const i = x | 0, j = y | 0; let f = x - i, k = y - j; f = f * f * (3 - 2 * f); k = k * k * (3 - 2 * k); const I = (i + 1) % P, J = (j + 1) % P; return (a[j * P + i] * (1 - f) + a[j * P + I] * f) * (1 - k) + (a[J * P + i] * (1 - f) + a[J * P + I] * f) * k; }; };
  const F = (s, ps, g = .55) => { const L = ps.map((p, i) => lop(s + i * 13, p)); let z = 0, w = 1; for (const _ of ps) { z += w; w *= g; } return (x, y) => { let v = 0, w = 1; for (const f of L) { v += f(x, y) * w; w *= g; } return v / z; }; };
  const a = F(1, [5, 10, 20, 40, 80, 160], .62), b = F(21, [4, 8, 16]), c = F(41, [4, 8, 16]), d = F(61, [6, 12, 24, 48, 96], .6), e = F(81, [7, 14, 28]), kep = v => v < 0 ? 0 : v > 255 ? 255 : v;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const u = x / S, v = y / S, i = (y * S + x) * 4, wx = b(u, v) - .5, wy = c(u, v) - .5, r = a(u + wx * .28, v + wy * .28), g = 1 - Math.abs(d(u + wx * .5 + r * .08, v + wy * .5) * 2 - 1) ** .8, m = d(u + wy * .4 + .3, v + wx * .4 + .1);
    D[i] = kep(((r - .5) * 2.1 + .5) * 255); D[i + 1] = kep(((m - .5) * 2.4 + .5) * 255); D[i + 2] = kep((.5 + .5 * Math.sin((e(u, v) * 9 + r * 2) * TAU)) * 255); D[i + 3] = kep((g - .35) * 1.6 * 255); }
  const t = new T.DataTexture(D, S, S); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
}
// ---- Bốn kiểu tuyết sáu cánh trong một tờ 2×2
function vanTuyet() {
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, S, S); g.strokeStyle = g.fillStyle = '#fff'; g.lineCap = 'round';
  for (let k = 0; k < 4; k++) { g.save(); g.translate(128 + 256 * (k % 2), 128 + 256 * (k >> 1)); const duong = (...p) => { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
    for (let i = 0; i < 6; i++) { g.save(); g.rotate(i * PI / 3); if (k === 3) { g.beginPath(); g.moveTo(0, -14); g.lineTo(50, -21); g.lineTo(108, 0); g.lineTo(50, 21); g.lineTo(0, 14); g.fill(); } else { g.lineWidth = [11, 9, 12][k]; duong(0, 0, 108, 0); g.lineWidth = [9, 7, 9][k]; for (const [r, l] of [[[44, 26], [72, 28]], [[36, 20], [62, 34], [88, 18]], [[62, 36]]][k]) for (const s of [-1, 1]) duong(r, 0, r + l * .6, s * l); if (k === 1) duong(34, 0, 17, 29.4); if (k === 2) { g.beginPath(); g.moveTo(16, 0); g.lineTo(34, 12); g.lineTo(50, 0); g.lineTo(34, -12); g.fill(); } } g.restore(); } g.restore(); }
  const t = new T.CanvasTexture(c); t.anisotropy = 4; return t;
}
// ---- Lưới tinh thể: lưỡi băng 6 góc dẹt, mỗi sống núi có một dải vát hẹp, mặt phẳng từng miếng
function luoiBang(DS) {
  const P = [], N = [], A = [], G = [], X = new T.Vector3(), Y = new T.Vector3(), Z = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), n = new T.Vector3(), m = new T.Vector3();
  DS.forEach(([bx, bz, f, th, L, w, xm, k], id) => {
    Y.set(Math.sin(f) * Math.cos(th), Math.sin(th), Math.cos(f) * Math.cos(th)); X.set(0, 1, 0).cross(Y); if (X.lengthSq() < .01) X.set(1, 0, 0); X.normalize(); Z.crossVectors(Y, X); X.applyAxisAngle(Y, xm); Z.applyAxisAngle(Y, xm);
    const g = 6, goc = Array.from({ length: g }, (_, i) => (i + .5) / g * TAU + (bam_(i, id) - .5) * .5), nh = k === 2 ? .3 : .13, sau = Math.min(1.2, L * .25), D = L + sau, tang = [[0, .5], [.2, .82], [.42, 1], [.68, .7], [.87, .33], [1, 0]], lech = (bam_(id, 5) - .5) * .5 * w * .5, bv = Math.min(.05, w * .035);
    const dinh = (t, i, ben) => { const [y0, r0] = tang[t], q = r0 * w * .5 * (1 + nh * (bam_(i + t * 7, id + 11) - .5) * 2), y = y0 * D - sau + (t > 0 && t < 5 ? (bam_(i * 3 + t, id + 23) - .5) * D * .10 : 0), h = goc[i], cx = Math.cos(h), cz = Math.sin(h) * (k === 2 ? .7 : .42), bw = bv * Math.min(1, r0 * 3) * ben, tx = -Math.sin(h), tz = Math.cos(h); return new T.Vector3().addScaledVector(X, cx * q + tx * bw + lech * y0 * y0).addScaledVector(Z, cz * q + tz * bw * .8).addScaledVector(Y, y); };
    const tam = (u, v, w_, e) => { a.subVectors(v, u); b.subVectors(w_, u); n.crossVectors(a, b); if (n.lengthSq() < 1e-10) return; n.normalize(); m.copy(u).add(v).add(w_).multiplyScalar(1 / 3); c.copy(Y).multiplyScalar(m.dot(Y)); if (m.sub(c).dot(n) < 0) { n.negate(); [v, w_] = [w_, v]; } const mr = bam_(P.length * .013, id); for (const q of [u, v, w_]) { P.push(q.x, q.y, q.z); N.push(n.x, n.y, n.z); A.push(e, Math.max(0, (q.dot(Y) + sau) / D), k, mr); G.push(bx, .12, bz, id); } };
    for (let t = 0; t < 5; t++) for (let i = 0; i < g; i++) { const j = (i + 1) % g, p0 = dinh(t, i, 1), p1 = dinh(t, j, -1), q0 = dinh(t + 1, i, 1), q1 = dinh(t + 1, j, -1); if ((i + t + id) % 2) { tam(p0, p1, q1, 0); tam(p0, q1, q0, 0); } else { tam(p0, p1, q0, 0); tam(p1, q1, q0, 0); } const r0 = dinh(t, i, -1), r1 = dinh(t + 1, i, -1); tam(r0, p0, q0, 1); tam(r0, q0, r1, 1); }
  });
  const g = new T.BufferGeometry(); for (const [n_, d, s] of [['position', P, 3], ['normal', N, 3], ['aA', A, 4], ['aG', G, 4]]) g.setAttribute(n_, new T.Float32BufferAttribute(d, s)); return g;
}
const PHA = { transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor };
const QUAY = 'vec3 R=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),U=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);';

function dung(san) {
  const { kho, scene, dich, camera } = san, { V, S, E, kep, tron, ra, hat, vet } = kho, P = V(), Q = V(), D = V(), U = value => ({ value });
  const LAM = V(.45, .75, 1.6), TIM = V(.75, .45, 1.6), TRANG = V(1.1, 1.2, 1.5), mMay = vanMay(), mTuyet = vanTuyet();
  // ---- Tinh thể
  const uB = { N: U(kho.N), huong: U(new T.Matrix3()), tam: U(V()), co: U(1), t: U(0), tan_: U(0), loe: U(0), rieng: U(0) };
  const vlB = () => new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { ...uB }, vertexShader: `attribute vec4 aA,aG;uniform vec3 tam;uniform mat3 huong;uniform float co,t,rieng;varying vec4 vA;varying vec3 vW,vN,vL,vG;float bam(float x){return fract(sin(x*127.1)*43758.5);}
    void main(){float b=t-.02*bam(aG.w+.3)-.012*length(aG.xz)*.6,k=clamp(b/.10,0.,1.),s=1.-pow(1.-k,3.);s*=1.+.05*smoothstep(0.,.25,b)-.05*smoothstep(.5,2.,b)+.012*sin(t*90.+aG.w*5.)*exp(-max(b,0.)*9.);if(rieng>.5)s=1.;vec3 p=aG.xyz+position*s;vL=position;vA=aA;vG=p;vec4 w=vec4(tam+(huong*p)*co,1.);if(rieng>.5)w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normal;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `uniform sampler2D N;uniform mat3 huong;uniform float t,tan_,loe,rieng;varying vec4 vA;varying vec3 vW,vN,vL,vG;
    void main(){vec3 E=normalize((cameraPosition-vW)*huong),n=normalize(vN);float y=vA.y,e=vA.x;
      float g1=texture2D(N,vec2(dot(vL,vec3(.31,.05,.27)),dot(vL,vec3(.03,.10,.04)))+vA.w*.0).g,g2=texture2D(N,vL.xy*.55+vL.z*.4).r,q=g1*.42+g2*.33+y*.42+e*.10;
      if(tan_>0.&&q<tan_*1.25)discard;float vien=tan_>0.?smoothstep(.14,.0,q-tan_*1.25):0.;
      vec3 L=normalize(vec3(0.,2.6,0.)-vG);if(rieng>.5)L=vec3(-.6,.5,.6);float k=dot(n,L)*.62+dot(n,normalize(vec3(-.55,.6,.1)))*.38+(vA.w-.5)*.22;
      float a=smoothstep(-.35,.05,k),b=smoothstep(.15,.65,k),F=pow(1.-abs(dot(E,n)),3.);
      vec3 toi=vec3(.15,.12,.40),than=vec3(.36,.45,1.15),sang=vec3(.62,.74,1.6);
      if(vA.z>.5&&vA.z<1.5){toi=vec3(.34,.30,.72);than=vec3(.62,.62,1.35);sang=vec3(.88,.92,1.7);}if(vA.z>1.5){toi=vec3(.34,.20,.62);than=vec3(.72,.52,1.30);sang=vec3(1.15,.95,1.7);}
      vec3 c=mix(mix(toi,than,a),sang,b);c=mix(c,c*vec3(.62,.60,.95),smoothstep(.55,1.,y)*.75);
      c+=vec3(.12,.12,.35)*pow(g1,3.)*(.4+a)+vec3(.22,.20,.62)*F;
      vec3 ce=mix(vec3(.95,.45,1.25),vec3(1.25,1.15,2.0),smoothstep(-.3,.3,k));c=mix(c,ce,e*.85);
      float goc=exp(-max(vG.y,0.)*.75)*exp(-length(vG.xz)*.10);c+=vec3(.75,1.0,1.2)*goc*(1.1+loe)*(rieng>.5?0.:1.);
      if(rieng>.5)c=mix(vec3(.10,.16,.75),vec3(.40,.62,1.7),b*.7+a*.3)+ce*e*.5;
      c+=vec3(.55,1.0,1.5)*vien*1.3+vec3(.25,.45,.7)*smoothstep(0.,.5,tan_);gl_FragColor=vec4(c,1.);}` });
  const bang = new T.Mesh(luoiBang(BANG), vlB()); bang.frustumCulled = false; bang.renderOrder = 5; scene.add(bang);
  const roi = new T.Mesh(luoiBang([[0, 0, 0, PI / 2 - .001, 9, 2.3, .3, 0]]), vlB()); roi.material.uniforms.rieng = U(1); roi.frustumCulled = false; roi.renderOrder = 6; roi.rotation.order = 'YXZ'; scene.add(roi);
  // ---- Kho tấm vẽ theo lô: mây, gai sáng, tuyết
  const lo = (n, ten, vl, thu) => { const g = new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(2, 2)), A = {}; for (const [k, s] of Object.entries(ten)) g.setAttribute(k, A[k] = new T.InstancedBufferAttribute(new Float32Array(n * s), s).setUsage(T.DynamicDrawUsage)); const o = new T.Mesh(g, new T.ShaderMaterial({ ...PHA, ...vl })); o.frustumCulled = false; o.renderOrder = thu; scene.add(o); let i = 0; return { o, dau() { i = 0; }, them(...v) { if (i >= n) return; let j = 0; for (const k in A) A[k].array.set(v[j++], i * A[k].itemSize); i++; }, cuoi() { g.instanceCount = i; o.visible = i > 0; for (const k in A) A[k].needsUpdate = true; } }; };
  const vlMay = () => ({ uniforms: { m: U(mMay), t: U(0), loi: U(V()), sangLoi: U(0), tam: U(V()), co: U(1) }, vertexShader: `attribute vec4 iP,iM;attribute vec3 iS;varying vec2 p;varying vec4 vM;varying vec3 vW;void main(){${QUAY}p=position.xy;vM=iM;float s=sin(iS.x),c=cos(iS.x);vec2 q=mat2(c,s,-s,c)*p*iP.w;vec3 w=iS.y<.5?vec3(q.x,iS.z*q.y,q.y):R*q.x+U*q.y;w+=iP.xyz;vW=w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
    fragmentShader: `uniform sampler2D m;uniform float t,sangLoi,co;uniform vec3 loi,tam;varying vec2 p;varying vec4 vM;varying vec3 vW;
    void main(){float r=length(p);vec2 u=p*.20+vec2(vM.x*.317,vM.x*.731);vec4 a=texture2D(m,u),b=texture2D(m,u*2.9+.37);float h=a.r*.68+b.r*.32,f=h*.95+.75*(1.-smoothstep(.15,1.,r))-vM.y,w=fwidth(f);
      float k=smoothstep(0.,w*1.6+.004,f)*step(r,1.);if(k<=.002)discard;
      float v=a.g*.55+b.g*.30+a.a*.15+(vM.z-1.)*.34+f*.10;
      vec3 c=mix(vec3(.46,.48,1.18),vec3(.70,.76,1.5),smoothstep(.40,.47,v)*.75+smoothstep(.2,.8,v)*.25);c=mix(c,vec3(.80,1.12,1.65),smoothstep(.62,.69,v));c=mix(c,vec3(1.12,1.45,1.9),smoothstep(.86,.98,v+.10*b.b*a.a));
      c*=1.-.22*smoothstep(.52,.36,b.g)*smoothstep(1.4,1.9,vM.z);c+=vec3(.35,.38,.45)*smoothstep(.72,.95,b.b)*smoothstep(.45,.75,a.a)*.5;
      vec3 d=(vW-loi)/co;float g=exp(-dot(d,d)/7.);c+=vec3(1.0,1.15,1.3)*g*sangLoi;c+=vec3(.25,.4,.5)*exp(-dot(vW-tam,vW-tam)/(co*co*20.))*sangLoi;
      gl_FragColor=vec4(c*k*vM.w,k*vM.w);}` });
  const mayNam = lo(80, { iP: 4, iM: 4, iS: 3 }, vlMay(), 7), mayDung = lo(60, { iP: 4, iM: 4, iS: 3 }, vlMay(), 9);
  const gai = lo(90, { iA: 3, iB: 3, iC: 4, iW: 1 }, { uniforms: {}, vertexShader: 'attribute vec3 iA,iB;attribute vec4 iC;attribute float iW;varying vec2 p;varying vec4 vC;void main(){p=position.xy;vC=iC;vec3 c=mix(iA,iB,p.y*.5+.5),x=normalize(cross(iB-iA,cameraPosition-c));gl_Position=projectionMatrix*viewMatrix*vec4(c+x*p.x*iW,1.);}', fragmentShader: 'varying vec2 p;varying vec4 vC;void main(){float u=p.y*.5+.5,w=min(u/.22,(1.-u)/.78),x=abs(p.x);w=max(w,.001);float k=smoothstep(w*.38,w*.22,x),q=pow(max(0.,1.-x/w),2.2);gl_FragColor=vec4((vec3(1.7,1.6,2.)*k+vC.rgb*q)*vC.a,k*vC.a*.8);}' }, 22);
  const tuyet = lo(110, { iP: 4, iS: 3, iC: 4 }, { uniforms: { m: U(mTuyet) }, vertexShader: `attribute vec4 iP,iC;attribute vec3 iS;varying vec2 v;varying vec4 vC;void main(){${QUAY}vec2 p=position.xy;vC=iC;v=(p*.5+.5+vec2(mod(iS.y,2.),floor(iS.y*.5)))*.5;float s=sin(iS.x),c=cos(iS.x);p=mat2(c,s,-s,c)*p*iP.w;p.x*=iS.z;gl_Position=projectionMatrix*viewMatrix*vec4(iP.xyz+R*p.x+U*p.y,1.);}`, fragmentShader: 'uniform sampler2D m;varying vec2 v;varying vec4 vC;void main(){float a=texture2D(m,v).r;gl_FragColor=vec4(vC.rgb*a*vC.a,a*vC.a*.7);}' }, 21);
  // khói xanh mờ bay lên phía trên lúc tan
  const khoi = lo(26, { iP: 4, iM: 4 }, { uniforms: { m: U(kho.N) }, vertexShader: `attribute vec4 iP,iM;varying vec2 p;varying vec4 vM;void main(){${QUAY}p=position.xy;vM=iM;gl_Position=projectionMatrix*viewMatrix*vec4(iP.xyz+(R*p.x+U*p.y)*iP.w,1.);}`, fragmentShader: 'uniform sampler2D m;varying vec2 p;varying vec4 vM;void main(){vec4 a=texture2D(m,p*.17+vM.x),b=texture2D(m,p*.4+vM.x*1.7+.2);float k=smoothstep(1.,.2,length(p))*smoothstep(.42,.95,a.r*.6+b.r*.4+vM.y);gl_FragColor=vec4(vec3(.22,.36,.72)*k*vM.w,k*.25*vM.w);}' }, 20);
  const LO = [mayNam, mayDung, gai, tuyet, khoi];
  // ---- Bố trí mây (đơn vị mẫu, so với tâm): lớp 0 tím nhạt ngoài cùng, 1 trắng tím, 2 xanh băng
  const NAM = [], DUNG_ = []; for (let i = 0; i < 13; i++) { const g = i / 13 * TAU + .2 * bam_(i, 1); NAM.push({ x: 4.5 * Math.cos(g), z: 4.4 * Math.sin(g) - .7, y: .05 + .012 * i, w: 2.9 + 1.1 * bam_(i, 2), l: .55 + .35 * bam_(i, 3), hien: .27 + .05 * bam_(i, 4), tan: 4.2 + .9 * bam_(i, 5), s: i + 1 }); }
  for (let i = 0; i < 11; i++) { const g = i / 11 * TAU + .5, r = 3.3 + .9 * bam_(i, 11); NAM.push({ x: r * Math.cos(g), z: r * Math.sin(g) - .5, y: .28 + .03 * i, w: 2.3 + .9 * bam_(i, 12), l: 1.1 + .4 * bam_(i, 13), hien: .30 + .06 * bam_(i, 14), tan: 4.6 + .8 * bam_(i, 15), s: i + 31 }); }
  for (let i = 0; i < 9; i++) { const g = i * 2.4, r = 2.4 * Math.sqrt(i / 9); NAM.push({ x: r * Math.cos(g), z: r * Math.sin(g) - .2, y: .65 + .03 * i, w: 2.4 + .7 * bam_(i, 22), l: 1.75 + .3 * bam_(i, 23), hien: .29, tan: 4.9 + .8 * bam_(i, 25), s: i + 61 }); }
  for (let i = 0; i < 30; i++) { const g = i * 2.4 + .7, q = i / 30, r = 4.6 * Math.sqrt(q); DUNG_.push({ x: r * Math.cos(g), z: r * Math.sin(g) - .4, y: tron(1.7, .55, q) + .4 * bam_(i, 41), w: 1.7 + .9 * bam_(i, 42), l: tron(1.95, 1.3, q) - .35 * bam_(i, 43), hien: 3.15 + .35 * bam_(i, 44), tan: 4.5 + 1.0 * bam_(i, 45), s: i + 91 }); }
  // đuôi sáng: các chùm gai [hướng, độ nâng, dài, số gai]
  const CHUM = [[-1.35, .02, 10, 7], [1.75, .06, 6.5, 6], [1.35, -.16, 6.5, 7], [-.25, -.24, 6, 5], [.45, -.22, 6, 6], [-2.3, .75, 6, 5], [2.4, .8, 6, 5], [-2.9, 1.0, 5.5, 5], [2.9, 1.15, 5.5, 6], [-1.7, .9, 5, 4], [1.6, .75, 5, 4], [0, 1.45, 5, 6]];
  let bo = null; san.sauDang.push(() => { if (bo) for (const e of bo) e.m.root.visible = false; bo = null; });
  const an = () => { bang.visible = roi.visible = false; for (const q of LO) q.o.visible = false; };
  // giờ của mẫu theo giờ bấm: bản chơi có động tác vung tay và rút ngắn đoạn đứng yên
  const gio = (t, mau) => mau ? t : t < TRUNG ? NO * (t / TRUNG) : t < TRUNG + .9 ? NO + t - TRUNG : t < TRUNG + 1.3 ? NO + .9 + (t - TRUNG - .9) * 4.5 : NO + 2.7 + (t - TRUNG - 1.3);
  return { an,
    bam(c) { if (c.mau) return; for (const e of dich) { const r = Math.hypot(e.x - c.tx, e.z - c.tz); if (r > 7 * CO) continue; san.trung(e, { bang: c.luc + TRUNG + .01 + r * .012, hat: c.luc + TRUNG + 1.55 + r * .02, goc: r < .3 ? c.og : Math.atan2(e.x - c.tx, e.z - c.tz), xa: 3.6, cao: 1.1, mau: V(.55, .75, 1.5), chop: [c.luc + TRUNG] }); } },
    may: t => ({ xa: 5 * S(.1, .7, t) * (1 - S(4.6, 5.8, t)) - .7 * (t > TRUNG ? Math.exp(-(t - TRUNG) * 6) : 0), cao: 1.5 * S(.2, .8, t) * (1 - S(4.6, 5.8, t)), toi: 3.5 * S(.2, .9, t) * (1 - S(4.6, 5.8, t)) }),
    nguoi(t) { const n = S(0, .24, t), d = S(.42, .56, t), v = 1 - S(.95, 1.25, t); return { y: .10 * n * (1 - d), z: .2 * d * v, ps: { y: -.22 * d * v, cui: (-.22 * n * (1 - d) + .55 * d) * v, cuiDau: (-.35 * n * (1 - d) - .2 * d) * v, vaiP: [tron(-2.75 * n, -1.2, d) * v, tron(.35, .2, d) * v, 0], khuyuP: tron(.45, .12, d), vaiT: [tron(-2.5 * n, -1.05, d) * v, tron(.4, .25, d) * v, 0], khuyuT: tron(.6, .15, d), duiP: -.75 * d * v, goiP: 1.0 * d * v, duiT: .35 * d * v, goiT: .5 * d * v } }; },
    ve(t0, c) {
      const mau = c.mau, t = gio(t0, mau), co = mau ? 1 : CO, x = c.tx, z = c.tz, a = t - NO, cs = Math.cos(mau ? 0 : c.og + PI), sn = Math.sin(mau ? 0 : c.og + PI), cho = (px, py, pz, o) => o.set(x + (px * cs + pz * sn) * co, py * co, z + (-px * sn + pz * cs) * co); for (const q of LO) q.dau();
      // tảng băng rơi thẳng xuống
      { const k = kep((t - .06) / .10); roi.visible = t > .06 && t < .185; if (roi.visible) { roi.scale.setScalar(co); cho(0, tron(13, 1.9, k) + 9, 0, roi.position); roi.rotation.set(PI, .4, 0); } }
      if (t > .17 && t < NO) { hat(cho(0, 2.5, 0, P), .8 * co, TRANG, 1.3, 1); hat(P, .3 * co, TRANG, 1.6, 0); }
      // chớp tím quanh chân, hai tai sáng dựng lên
      if (t > .215 && t < .36) { const k = kep((t - .215) / .05), m = 1 - S(.31, .36, t); for (let i = 0; i < 11; i++) { const g = i / 11 * TAU + bam_(i, 71) * .5, r = tron(.8, 1.9, k) * (.85 + .3 * bam_(i, 72)), to = Math.cos(g - .1) > .2 ? 1 : .55; cho(r * Math.sin(g), .45, r * Math.cos(g), P); hat(P, .95 * to * co, TIM, 1.8 * m, 1); hat(P, .42 * to * co, TRANG, 1.6 * m, 0); } for (let i = 0; i < 9; i++) { const g = (i % 2 ? .28 : -.42) + .22 * (bam_(i, 73) - .5), l = (2.2 + 1.6 * bam_(i, 74)) * k; cho(0, 1.9, 0, P); cho(l * Math.sin(g), 1.9 + l * Math.cos(g), 0, Q); gai.them([P.x, P.y, P.z], [Q.x, Q.y, Q.z], [.9, .6, 2, m], [.34 * co]); } san.sang(x, 1, z, TIM, 1.6 * m, 4 * co); }
      // tinh thể
      bang.visible = a > -.01 && t < 3.75; if (bang.visible) { uB.tam.value.set(x, 0, z); uB.t.value = a + .03; uB.co.value = co; uB.tan_.value = kep((t - 2.92) / .8); uB.loe.value = 1.6 * Math.exp(-Math.max(0, a) * 5) + .15 * Math.sin(t * 2.4); uB.huong.value.set(cs, 0, sn, 0, 1, 0, -sn, 0, cs); }
      if (a > 0) {
        const s = Math.exp(-a * 7), nen = Math.exp(-a * 1.1), day = 1 - S(5.0, 6.0, t);
        for (const [q, l] of [[mayNam, NAM], [mayDung, DUNG_]]) { const ds = l.map(m => { const h = t - m.hien; if (h <= 0) return null; const no = q === mayNam ? ra(h / .16) : ra(h / .6), tan = S(m.tan - .5, m.tan + 1.15, t), e = tron(1.35, .66, no) + 1.05 * tan; if (e > 1.68) return null; const r = q === mayNam ? tron(.6, 1, no) * (1 + .012 * a) : 1; cho(m.x * r, m.y + (q === mayDung ? .12 * h : 0), m.z * r, P); return [P.x, P.y, P.z, m.w * tron(.7, 1, no) * co, m.s, e, m.l, 1, m.s * 1.7, q === mayNam ? 0 : 1, .06 * (bam_(m.s, 9) - .5), P.distanceToSquared(camera.position)]; }).filter(Boolean); if (q === mayDung) ds.sort((u, v) => v[11] - u[11]); for (const d of ds) q.them(d.slice(0, 4), d.slice(4, 8), d.slice(8, 11)); const u = q.o.material.uniforms; cho(-1.4, .8, 4.6, u.loi.value); u.tam.value.set(x, .8, z); u.co.value = co; u.t.value = t; u.sangLoi.value = (1.0 + 1.2 * s) * day; }
        // lõi loá
        cho(-1.2, .9, 4.4, P); hat(P, 5.2 * co, V(.75, .95, 1.25), (.55 + .5 * s) * day, 1); cho(0, 1.6, 0, P); hat(P, 6.5 * co, V(.45, .75, 1.2), (.35 + .9 * s) * day, 1); if (a < .3) { hat(P, 3.6 * co, TRANG, 2.0 * (1 - a / .3), 1); }
        // gai sáng bắn toả
        if (a < .34) { const k = ra(a / .07), m = 1 - S(.12, .34, a); CHUM.forEach(([g, n, L, sl], i) => { for (let j = 0; j < sl; j++) { const g1 = g + .22 * (bam_(j, i + 80) - .5), n1 = n + .2 * (bam_(j, i + 81) - .5), l = L * (.55 + .5 * bam_(j, i + 82)) * k, d = .8 + 2.5 * S(.08, .3, a), h = Math.cos(n1); cho(d * Math.sin(g1) * h, 1.9 + d * Math.sin(n1), d * Math.cos(g1) * h, P); cho((d + l) * Math.sin(g1) * h, Math.max(.1, 1.9 + (d + l) * Math.sin(n1)), (d + l) * Math.cos(g1) * h, Q); gai.them([P.x, P.y, P.z], [Q.x, Q.y, Q.z], [.7, .55, 2, 1.1 * m], [(.16 + .30 * bam_(j, i + 83)) * m * co]); } }); }
        // tia lửa băng văng xa
        for (let i = 0; i < 34; i++) { const L = .35 + .6 * bam_(i, 91), k = a / L; if (k >= 1) continue; const g = bam_(i, 92) * TAU, n = .15 + 1.2 * bam_(i, 93), v = 5 + 7 * bam_(i, 94), l = v * ra(k) * .9, l2 = l + .7 * (1 - k); cho(l * Math.sin(g) * Math.cos(n), 1 + l * Math.sin(n) - 3 * k * k, l * Math.cos(g) * Math.cos(n), P); cho(l2 * Math.sin(g) * Math.cos(n), 1 + l2 * Math.sin(n) - 3 * k * k, l2 * Math.cos(g) * Math.cos(n), Q); if (P.y > 0) vet(P, Q, .07 * co, i % 3 ? TRANG : LAM, 1.3 * (1 - k)); }
        san.sang(x, 2, z, V(.55, .75, 1.5), (.5 + 2 * s) * day, 9 * co); san.rung.x += .14 * s * Math.sin(a * 80); san.rung.y += .12 * s * Math.cos(a * 66); san.hau.mo = Math.max(san.hau.mo, .05 * Math.exp(-a * 9) + (mau ? .02 * (1 - S(.4, 2.6, a)) : 0)); san.toi = Math.max(san.toi, .22 * S(0, .2, a) * (1 - S(2.6, 3.4, a)));
        // tuyết sáu cánh: lơ lửng giữa tinh thể rồi bay lên
        for (let i = 0; i < 74; i++) { const h = t - (i < 26 ? .5 + 1.2 * bam_(i, 101) : 2.7 + .9 * bam_(i, 101)), L = i < 26 ? 3.2 + 2 * bam_(i, 102) : 2 + 1 * bam_(i, 102); if (h <= 0 || h >= L) continue; const g = bam_(i, 103) * TAU, r = 1.8 + 3.7 * Math.sqrt(bam_(i, 104)), y = .7 + 1.8 * bam_(i, 105) + (i < 26 ? .22 : .62) * h, m = S(0, .15, h) * (1 - S(L - .8, L, h)), k = i % 6 === 0; cho(r * Math.cos(g + h * .06), y, r * Math.sin(g + h * .06), P); tuyet.them([P.x, P.y, P.z, (.12 + .15 * bam_(i, 106)) * co], [bam_(i, 107) * 6 + h * (bam_(i, 108) - .5) * 1.6, i % 4, 1], k ? [1.0, .75, 1.7, .8 * m] : [1.5, 1.7, 2.1, m]); if (i % 4 === 3) hat(P, .6 * co, LAM, .45 * m, 1); }
        if (t > 3.1) for (let i = 0; i < 22; i++) { const h = t - 3.1 - .6 * bam_(i, 111), L = 2 + .9 * bam_(i, 112); if (h <= 0 || h >= L) continue; const g = i / 22 * TAU, r = 3.6 + 1.8 * bam_(i, 113); cho(r * Math.cos(g), 1.1 + 1.2 * bam_(i, 114) + .55 * h, r * Math.sin(g), P); khoi.them([P.x, P.y, P.z, (1.3 + .5 * h) * co], [i * .37, 0, 0, S(0, .5, h) * (1 - S(L - 1.1, L, h)) * .9]); }
      }
      if (mau && a > .05) bo = [dich[0]];
      for (const q of LO) q.cuoi();
    } };
}
