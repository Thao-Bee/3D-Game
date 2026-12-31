// Núi Lửa Phun: nhảy bổ xuống, đất nứt sáng, miệng núi lửa bằng đá vỏ xoè như cánh hoa, nung đỏ, nguội dần, rồi gân đỏ hồng ăn mòn từng tảng.
// Mọi thứ dựng trong nhóm `goc` đặt ở tâm miệng núi lửa. Góc: 0 = phía trước người đánh (+Z), 90 = +X. Độ dài tính theo người cao 1,75 rồi nhân `co`.
import * as T from '../../../vendor/three.module.js';
import { bam_ } from '../../../ban-mau/san-choi/san.js';
const PI = Math.PI, DO = PI / 180, KM = 1.1314, KC = 1.62;                                     // tỉ lệ ở góc mẫu, ở bản chơi
const DEN = [.64, 6.1, 1.25], RB = 8;                                                          // đèn trên cao (dò từ bóng đổ trong mẫu), nửa bề rộng bản đồ bóng
// Cánh vỏ: góc, r gốc, góc mũi, r mũi, cao, rộng, dày, giây bắt đầu tan, xoắn
const CANH = [
  [22, 2.35, 17, 3.70, 2.10, 2.05, .56, 5.0, .10], [41, 2.50, 40, 3.12, 1.60, 1.22, .62, 4.60, 0, .08], [64, 2.50, 63, 3.42, 1.50, 1.45, .72, 5.05, 0, .5, .16], [79, 2.85, 80, 3.12, .72, .42, .2, 4.0, 0], [91, 2.40, 84, 3.74, 1.46, 1.55, .38, 4.4, -.1],
  [101, 2.15, 100, 3.32, 1.32, .85, .26, 4.4, 0], [107, 2.05, 109, 2.95, .92, .42, .2, 3.8, 0],
  [-5, 2.05, -9, 2.90, 1.05, .95, .3, 4.15, 0], [-27, 2.0, -31, 2.88, 1.24, 1.25, .42, 4.9, 0, .4], [-48, 1.95, -52, 3.45, 1.22, 1.15, .3, 4.8, 0], [-68, 1.90, -70, 2.95, 1.42, 1.15, .32, 4.0, 0], [-86, 1.75, -88, 2.95, 1.28, 1.05, .3, 4.05, 0], [-98, 1.75, -101, 2.30, .82, .42, .2, 3.9, 0]];
// Tảng trong: góc, r, rộng, cao, dày, ngả, giây tan
const TANG = [[-97, 1.62, 1.05, .62, .42, .5, 2.95], [-128, 1.42, 1.35, .55, .42, .45, 3.05], [172, 1.52, 1.55, .66, .55, .4, 3.0], [137, 1.80, 1.15, .95, .6, .2, 2.8], [93, 1.92, .6, .95, .42, .15, 2.75], [-38, 1.62, .95, .62, .3, -.2, 3.2], [18, 1.75, .8, .5, .34, .7, 3.35], [62, 1.8, .85, .62, .36, .6, 3.15], [-12, 1.62, .7, .42, .3, .8, 3.3], [-66, 1.62, .7, .7, .34, .5, 3.4], [44, 2.0, .7, .8, .34, .5, 3.5], [115, 2.1, .6, .55, .4, .4, 3.1], [43, 2.98, .46, .2, .2, -.3, 4.4, 1], [77, 2.96, .3, .22, .16, -.4, 4.2, 1], [54, 2.95, .34, .42, .10, -.6, 4.5, 1], [28, 1.9, .55, 1.15, .22, .75, 3.6], [52, 2.0, .5, 1.0, .2, .8, 3.7], [5, 1.85, .5, .95, .2, .8, 3.5], [76, 2.05, .45, 1.1, .24, .65, 3.3], [-22, 1.85, .55, 1.0, .2, .75, 3.45], [-80, 1.5, .5, .9, .2, .7, 3.1], [150, 1.35, .6, .7, .2, .8, 2.9],
  [35, 2.78, .78, .74, .46, .45, 4.75], [49, 2.86, .72, .52, .44, .6, 4.6], [58, 2.84, .82, .82, .5, .38, 5.05], [71, 2.95, .74, .80, .46, .5, 5.1], [27, 2.72, .62, .55, .38, .55, 4.95], [81, 2.86, .5, .55, .36, .55, 4.5], [-18, 2.2, .6, .6, .4, .5, 4.4], [-58, 2.1, .6, .75, .4, .45, 4.2]];
const NB = 66, NM = 84, NR = CANH.length + TANG.length + NB + NM;

// ---------------------------------------------------------------- hình đá
/** Gom mặt phẳng: mỗi mặt có pháp tuyến riêng để cạnh sắc. */
function gom() {
  const p = [], n = [], k = [], a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
  return { tam(A, B, C, i, trong, ea, eb, ec) { a.set(...A); b.set(...B).sub(a); c.set(...C).sub(a); b.cross(c); if (b.lengthSq() < 1e-10) return; b.normalize(); for (const [q, e] of [[A, ea], [B, eb], [C, ec]]) { p.push(...q); n.push(b.x, b.y, b.z); k.push(i, trong, e); } },
    hinh() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('k', new T.Float32BufferAttribute(k, 3)); return g; } };
}
/** Cánh vỏ cong: mặt cắt lưỡi liềm chạy dọc một đường cong ngả ra, lưng nhiều múi, lòng lõm. Gốc toạ độ ở chân. */
function canhVo(G, i, w, dr, h, day, lech, hg, tu) {
  const M = 9, xN = [-1, -.62, -.18, .3, .7, 1], xT = [.70, .30, -.12, -.58], R = (a, b) => bam_(a + i * 13, b + hg) - .5, vong = [], jn = xN.map((_, j) => [R(j, 1) * .22, R(j, 2) * .5]);
  for (let s = 0; s <= M; s++) { const u = s / M, v = 1 - u, by = -.32, bz = -.42, cy = .10 * h, cz = dr * .72 + .12, y = v * v * by + 2 * u * v * cy + u * u * h, z = v * v * bz + 2 * u * v * cz + u * u * dr; let ty = 2 * v * (cy - by) + 2 * u * (h - cy), tz = 2 * v * (cz - bz) + 2 * u * (dr - cz); const l = Math.hypot(ty, tz); ty /= l; tz /= l;
    const W = w * .5 * (.80 + .32 * Math.sin(PI * Math.min(1, u * 1.35))) * Math.pow(1 - Math.pow(u, 2.1 + 3 * tu) * (1 - .3 * tu), .72 - .3 * tu), D = day * (1 - .72 * u) * (s === M ? .02 : 1), x0 = lech * u * u, bac = .10 * day * ((s * 5 + i) % 3 - 1);
    const f = (x, o, j, q) => { const X = x * W + R(s * 7 + j, 3) * .10 * W, c = -x * x * W * .42 + o + R(s * 5 + j, 5) * .22 * D; return [x0 + X, y - tz * c + (Math.abs(x) === 1 ? (R(s, 6 + x) * .20 - .10 * (bam_(s + i * 11, 12 + x) > .66)) * w * v : 0), z + ty * c]; };
    vong.push([...xN.map((x, j) => f(x + (Math.abs(x) < 1 ? jn[j][0] : 0), Math.abs(x) < 1 ? D * (1.05 - .55 * x * x + jn[j][1] * .8) + bac : D * .12, j)), ...xT.map((x, j) => f(x, -D * (.02 + .34 * (bam_(j + i * 5, 77) - .3)) + ((s + j) % 3 - 1) * .05 * D, j + 9))]); }
  const n = vong[0].length, e = j => j === 0 || j === 5 ? 1 : 0;
  for (let s = 0; s < M; s++) for (let j = 0; j < n; j++) { const q = (j + 1) % n, A = vong[s][j], B = vong[s][q], C = vong[s + 1][q], D = vong[s + 1][j], t = j >= 5 ? 1 : 0, m = s === M - 1 ? 1 : 0; if ((s + j) & 1) { G.tam(A, C, B, i, t, e(j), Math.max(m, e(q)), e(q)); G.tam(A, D, C, i, t, e(j), Math.max(m, e(j)), Math.max(m, e(q))); } else { G.tam(A, D, B, i, t, e(j), Math.max(m, e(j)), e(q)); G.tam(B, D, C, i, t, e(q), Math.max(m, e(j)), Math.max(m, e(q))); } }
}
/** Tảng cắt lát: hộp bị nhiều mặt phẳng xén, mặt nào hướng về `nong` là mặt nung. uon: bẻ cong thành vỏ. */
function daCat(G, i, sx, sy, sz, lat, nong, uon, hg) {
  const x = sx / 2, y = sy / 2, z = sz / 2, v = [[-x, -y, -z], [x, -y, -z], [x, y, -z], [-x, y, -z], [-x, -y, z], [x, -y, z], [x, y, z], [-x, y, z]]; let M = [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [2, 3, 7, 6], [1, 2, 6, 5], [0, 4, 7, 3]].map(f => f.map(q => v[q].slice()));
  for (let c = 0; c < lat; c++) { const a = bam_(i * 3 + c, hg) * 6.283, b = (bam_(i * 3 + c, hg + 1) - .5) * 1.7, N = [Math.cos(a) * Math.cos(b), Math.sin(a) * Math.cos(b), Math.sin(b)], d = (Math.abs(N[0]) * x + Math.abs(N[1]) * y + Math.abs(N[2]) * z) * (.52 + .26 * bam_(i * 3 + c, hg + 2)), k = p => p[0] * N[0] + p[1] * N[1] + p[2] * N[2] - d, moi = [], ra = [];
    for (const f of M) { const o = []; for (let q = 0; q < f.length; q++) { const A = f[q], B = f[(q + 1) % f.length], ka = k(A), kb = k(B); if (ka <= 0) o.push(A); if (ka * kb < 0) { const t = ka / (ka - kb), P = A.map((w, r) => w + (B[r] - w) * t); o.push(P); moi.push(P); } } if (o.length > 2) ra.push(o); }
    if (moi.length > 2) { const C = [0, 1, 2].map(r => moi.reduce((s, p) => s + p[r], 0) / moi.length), U = moi[0].map((w, r) => w - C[r]), l = Math.hypot(...U) || 1, u = U.map(w => w / l), V = [N[1] * u[2] - N[2] * u[1], N[2] * u[0] - N[0] * u[2], N[0] * u[1] - N[1] * u[0]], g = p => Math.atan2(p.reduce((s, w, r) => s + (w - C[r]) * V[r], 0), p.reduce((s, w, r) => s + (w - C[r]) * u[r], 0)); ra.push(moi.sort((A, B) => g(A) - g(B))); } M = ra; }
  const be = p => uon ? [p[0], p[1], p[2] - uon * p[0] * p[0] - uon * .7 * p[1] * p[1]] : p, tb = (A, B) => A.map((w, r) => (w + B[r]) / 2), chia = (A, B, C, t, n) => { if (n) { const a = tb(A, B), b = tb(B, C), c = tb(C, A); chia(A, a, c, t, n - 1); chia(a, B, b, t, n - 1); chia(c, b, C, t, n - 1); chia(a, b, c, t, n - 1); } else G.tam(be(A), be(B), be(C), i, t, 0, 0, 0); };
  for (const f of M) { const A = f[0], B = f[1], C = f[2], a = B.map((w, r) => w - A[r]), b = C.map((w, r) => w - A[r]), n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], l = Math.hypot(...n) || 1, t = (n[0] * nong[0] + n[1] * nong[1] + n[2] * nong[2]) / l > .35 ? 1 : 0; for (let q = 1; q < f.length - 1; q++) chia(A, f[q], f[q + 1], t, uon ? 2 : 0); }
}

// ---------------------------------------------------------------- shader
const BIEN = `attribute vec3 k;uniform sampler2D D;uniform vec3 den;varying vec3 vL,vP,vNo;varying vec4 vQ;varying vec3 vK;
  vec3 dat(out vec3 n){int i=int(k.x+.5);vec4 a=texelFetch(D,ivec2(0,i),0),b=texelFetch(D,ivec2(1,i),0),c=texelFetch(D,ivec2(2,i),0);vQ=texelFetch(D,ivec2(3,i),0);mat3 m=mat3(a.xyz,b.xyz,c.xyz);n=normalize(m*(normal/vec3(dot(a.xyz,a.xyz),dot(b.xyz,b.xyz),dot(c.xyz,c.xyz))));vL=position+vec3(k.x*1.37,k.x*.61,k.x*.29);vK=k;return m*position+vec3(a.w,b.w,c.w);}`;
const AN = `float nh(vec3 p,float s){return texture2D(N,p.xy*s+p.z*s*.73).r*.55+texture2D(N,p.zy*s*1.7+p.x*s*.4+.37).a*.45;}`;   // ngưỡng ăn mòn

export default {
  ten: 'Núi Lửa Phun', moTa: 'Nhảy bổ vào giữa đám địch, đập đất cho miệng núi lửa bằng đá nung bung ra.', tuDo: 1.25, het: 7.2, tam: 15, khung: [.56],
  canh: { o: .8341, xoay: 1.71233, a: [.34, .34, .345], b: [.235, .235, .24], ke: 0, van: .3, loang: 0, gan: 13, xa: 34, suong: [.030, .030, .029], sangO: [0, 9], sangTam: 1.15, sangBk: 17, sangRia: .3, troiDuoi: [.030, .030, .029], troiTren: [.030, .030, .029], hat: 1, bong: .5, quang: 1.25, nguong: .50, vien: .40, den: 1.05, denMau: [1, 1, 1] },
  mau: { canh: { a: [.250, .250, .250], b: [.165, .165, .165], sangO: [.9, 4.9], sangTam: 1.1, sangBk: 8.8, sangRia: .04 }, video: 'V01', t0: 5.767, dai: [0, 6], che: [], dich: [], dich_: [0, 3.7554], nguoi: [.33, .33, .33], may: () => ({ p: [5.1, 4.2378, 7.5237], n: [2.3869, 2.1117, 5.176], fov: 60 }) },
  dung(san) {
    const { kho, scene } = san, { V, S, kep, tron, ra, hat, vet } = kho, P = V(), Q = V(), H = V(), goc = new T.Group(); scene.add(goc);
    // ---- lưới đá
    const G = gom(), R = []; let i = 0;
    for (const [g, rb, gm, rm, h, w, d, tan, x, tu = 0, quay = 0] of CANH) { canhVo(G, i, w, rm - rb, h, d, Math.sin((gm - g) * DO) * rm + x, 7, tu); R.push({ kieu: 0, quay, g: g * DO, r: rb, tan, i: i++ }); }
    for (const [g, r, w, h, d, nga, tan, ngoai = 0] of TANG) { daCat(G, i, w, h * 1.3, d, 7, ngoai ? [.35, .6, .7] : [0, .5, -.8], 0, 31); R.push({ kieu: 1, ngoai, g: g * DO, r, h, nga, tan, i: i++ }); }
    for (let j = 0; j < NB; j++) { const b = q => bam_(j, 200 + q), to = j < 6, vua = j < 40, c = to ? .55 + .38 * b(0) : vua ? .22 + .34 * b(0) : .10 + .14 * b(0), vo = j % 3 === 0; daCat(G, i, c, c * (.8 + .7 * b(1)), c * (vo ? .16 : .3 + .35 * b(2)), 5, [0, 0, -1], vo ? .55 / c : 0, 57);
      R.push({ kieu: 2, i: i++, c, to, g: b(3) * 2 * PI, r: (to ? 1.0 : .35) + 1.0 * b(4), vr: to ? 1.4 + 2.0 * b(5) : .5 + 3.6 * b(5) ** 2, vy: (to ? 10.5 : 7.5) + 5.5 * b(6), t0: .035 + .07 * b(7), x: [b(8) * 6, b(9) * 6, b(10) * 6], wx: (b(11) - .5) * 7, wy: (b(12) - .5) * 6 }); }
    // mảnh nung chen đầy lòng miệng lúc nổ, rồi chìm
    for (let j = 0; j < NM; j++) { const b = q => bam_(j, 300 + q), c = .14 + .34 * b(0) ** 1.6; daCat(G, i, c * 1.15, c * (.7 + .6 * b(1)), c * (.35 + .4 * b(2)), 4, [.3, .7, .6], 0, 83); R.push({ kieu: 3, i: i++, c, g: (b(3) * 250 - 120) * DO + (j % 5 === 0 ? PI : 0), r: .35 + 1.75 * Math.sqrt(b(4)), y: .12 + .55 * b(5) ** 1.5, t0: .055 + .035 * b(6), t1: .34 + .28 * b(7), x: [(b(8) - .5) * 1.5, b(9) * 6.3, (b(10) - .5) * 1.4] }); }
    // một tảng rơi nằm lại phía sau
    { const q = R[CANH.length + TANG.length]; Object.assign(q, { g: 172 * DO, r: 1.6, vr: 3.0, vy: 11, nam: 1.18, x: [.2, .6, 0], wx: 1.4, wy: 1.0, tan: 3.15 }); }
    const hinh = G.hinh(), dl = new Float32Array(NR * 16), tex = new T.DataTexture(dl, 4, NR, T.RGBAFormat, T.FloatType); tex.minFilter = tex.magFilter = T.NearestFilter;
    const uD = { N: { value: kho.N }, D: { value: tex }, den: { value: V(...DEN) }, nong: { value: 0 }, lua: { value: 0 }, mat: { value: V() }, nen: kho.nen, tr: { value: 0 } };
    const da = new T.Mesh(hinh, new T.ShaderMaterial({ uniforms: uD, side: T.DoubleSide, vertexShader: BIEN + `void main(){vec3 n,p=dat(n);vP=p;vNo=n;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
      fragmentShader: `uniform sampler2D N;uniform vec3 den,mat;uniform float nong,lua,nen,tr;varying vec3 vL,vP,vNo;varying vec4 vQ;varying vec3 vK;${AN}
      void main(){float e=nh(vL,.42);if(e<vQ.x)discard;vec3 n=normalize(vNo),E=normalize(mat-vP);if(!gl_FrontFacing)n=-n;
        float a=texture2D(N,vL.xy*.55+vL.z*.4).r,v=texture2D(N,vL.xz*.33+vL.y*.21).g,b=texture2D(N,vL.yx*1.1+vL.z*.8).g,h=texture2D(N,vL.xy*.27+vL.z*.2).r*1.2+a*.45+b*.12+texture2D(N,vL.xy*1.3+vL.z*.9).b*.05;
        vec3 px=dFdx(vP),py=dFdy(vP),r1=cross(py,n),r2=cross(n,px);float dt=dot(px,r1);vec3 g=sign(dt)*(dFdx(h)*r1+dFdy(h)*r2);vec3 m=normalize((abs(dt)+1e-12)*n-(.075+.09*vK.y)*g);
        vec3 l=den-vP;float dl=length(l);l/=dl;float da=.15+.17*a+.05*b;da*=1.-.35*smoothstep(.55,.9,v);
        float ra=texture2D(N,vL.xy*.8+vL.z*.9+.2).g*.6+texture2D(N,vL.xz*1.6+vL.y).b*.4;da*=mix(.95+.12*a,(.45+.95*smoothstep(.25,.7,a))*(.55+.9*ra),vK.y);vec3 c=vec3(.98,1.02,1.12)*(1.-.45*vK.y)*da*(.30+1.05*max(0.,dot(m,l)))*nen;c+=vec3(.55,.60,.70)*pow(max(0.,dot(m,normalize(l+E))),18.)*.16;
        vec3 o=vec3(0.,.45,0.)-vP;float d=length(o);o/=d;float hu=max(0.,dot(m,o)*.8+.2)*(.35+.65*vK.y);vec3 lm=mix(vec3(1.,.105,.028),vec3(1.08,.45,.01),smoothstep(.35,1.,nong));
        float gan=pow(v,2.2);vec3 cam=lm*hu*(.20+.75*smoothstep(.2,.75,a)+.75*ra)*1.35/(1.+d*d*.14)*(1.-.35*smoothstep(.8,1.9,vP.y));c+=cam*(nong*2.1+lua*1.15)*(1.-.7*gan*smoothstep(.2,.7,nong));
        c+=vK.y*vec3(1.,.45,.01)*nong*nong*(.14+1.1*a*a)*smoothstep(3.6,1.2,d);c=mix(c,min(c,vec3(1.45)),step(.01,nong));
        c+=pow(vK.z,5.)*(vec3(1.,.30,.05)*(nong*.35*b+lua*.12)+vec3(.05));
        c+=mix(vec3(1.,.11,.03),vec3(1.2,.47,.01),smoothstep(.3,.9,vQ.y))*vQ.y*vK.y*(.35+1.0*a)*(1.-.6*gan)+vec3(1.,.10,.03)*vQ.y*(1.-vK.y)*(.05+.5*pow(b,4.));c+=vec3(1.,.40,.20)*(nong*.045+lua*.015);
        float w=max(fwidth(e),.0015),t1=step(.001,vQ.x),k=(e-vQ.x)/w,i2=(e-vQ.x);float n8=texture2D(N,vL.xy*.62+vL.z*.51+.17).r+.35*texture2D(N,vL.yz*1.5+vL.x*.6).r,n9=abs(n8-.66)/max(fwidth(n8),.002),s=t1*(exp(-k*k*.45)+exp(-n9*n9*.6)*smoothstep(.11,.02,i2)*.8*step(0.,i2));
        c=mix(c,c*.30,t1*smoothstep(.16,.03,i2));c+=vec3(.55,.012,.05)*t1*smoothstep(.09,.0,i2)*.35+vec3(2.0,.09,.24)*s*2.7+vec3(1.4,1.1,1.1)*pow(min(1.,s),4.);gl_FragColor=vec4(clamp(c,0.,4.),1.);}` })); da.frustumCulled = false; da.renderOrder = 6; goc.add(da);
    // ---- vệt nhoè dọc của đá đang trồi: cùng lưới, nhiều bản lệch cao, mờ dần
    const gN = new T.InstancedBufferGeometry(); for (const n of ['position', 'normal', 'k']) gN.setAttribute(n, hinh.attributes[n]); gN.instanceCount = 6; const uN = { ...uD, keo: { value: 0 }, mo: { value: 0 } };
    const nhoe = new T.Mesh(gN, new T.ShaderMaterial({ uniforms: uN, transparent: true, depthWrite: false, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, vertexShader: BIEN + `uniform float keo;varying float mk;void main(){vec3 n,p=dat(n);float q=float(gl_InstanceID)/5.;mk=1.-q;p.y+=(q-.25)*keo*step(-20.,p.y);if(k.x>${CANH.length + TANG.length - .5})p.y=-60.;vP=p;vNo=n;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`, fragmentShader: `uniform sampler2D N;uniform float mo;varying vec3 vL,vP,vNo;varying vec4 vQ;varying vec3 vK;varying float mk;void main(){float s=texture2D(N,vec2(vP.x*.9+vP.z*.7,vP.y*.06)).r,a=mo*(.35+.65*mk)*smoothstep(.2,.7,s+.2);gl_FragColor=vec4(vec3(.17,.165,.165)*a*(.4+.9*s),a);}` })); nhoe.frustumCulled = false; nhoe.renderOrder = 13; goc.add(nhoe);
    // ---- bóng đổ: chiếu cùng lưới từ đèn xuống sàn vào một bản đồ
    const rt = new T.WebGLRenderTarget(1024, 1024, { depthBuffer: false }), sB = new T.Scene(), mB = new T.Mesh(hinh, new T.ShaderMaterial({ uniforms: uD, side: T.DoubleSide, depthTest: false, depthWrite: false, vertexShader: BIEN + `void main(){vec3 n,p=dat(n);p.y=clamp(p.y,0.,5.4);vP=p;vNo=n;vec3 g=den+(p-den)*(den.y/(den.y-p.y));gl_Position=vec4(g.x/${RB}.,g.z/${RB}.,0.,1.);}`, fragmentShader: `uniform sampler2D N;varying vec3 vL,vP,vNo;varying vec4 vQ;varying vec3 vK;${AN}void main(){if(nh(vL,.42)<vQ.x)discard;gl_FragColor=vec4(1.);}` })), cB = new T.OrthographicCamera(-1, 1, 1, -1, -1, 1); mB.frustumCulled = false; sB.add(mB);
    // ---- mặt đất: bóng, tro trắng, khe gạch hắt đỏ, đáy cháy nứt, dung nham loang
    const uM = { N: { value: kho.N }, B: { value: rt.texture }, t: { value: 0 }, bong: { value: 0 }, tro: { value: 0 }, khe: { value: 0 }, day: { value: 0 }, dayN: { value: 0 }, no: { value: 0 }, loa: { value: 0 }, soi: { value: 0 }, o: { value: .8341 }, xoay: { value: 1.71233 }, nen: kho.nen, nong: { value: 0 } };
    const dat = new T.Mesh(kho.NAM, new T.ShaderMaterial({ uniforms: uM, transparent: true, depthWrite: false, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, vertexShader: 'varying vec2 p;varying vec3 w;void main(){p=position.xz*9.;vec4 q=modelMatrix*vec4(p.x,0.,p.y,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
      fragmentShader: `varying vec2 p;varying vec3 w;uniform sampler2D N,B;uniform float t,bong,tro,khe,day,dayN,no,loa,soi,o,xoay,nen,nong;
      float bd(vec2 q){vec2 u=q/${RB * 2}.+.5;return texture2D(B,u).r*step(abs(q.x),${RB}.)*step(abs(q.y),${RB}.);}
      void main(){float r=length(p),g=atan(p.x,p.y);if(r>9.)discard;vec3 c=vec3(0.);float a=0.;
        float mo_=.03+.05*smoothstep(2.5,5.5,r),b=0.;for(int i=0;i<6;i++){float q=float(i)*1.047;b+=bd(p+mo_*vec2(cos(q),sin(q))*(.5+.5*float(i&1)));}b=b/6.*bong*smoothstep(8.,6.,r);
        float n1=texture2D(N,p*.055+.31).r,n2=texture2D(N,p*.19+.6).a,h=texture2D(N,p*1.05).b,h2=texture2D(N,p*.62).g,v=texture2D(N,w.xz*.42).g;
        // tro bụi trắng
        float ht=.5+.5*cos(g-2.45),m=smoothstep(.54,.82,n1*.5+n2*.45+.44*ht-.17)*mix(1.,.45+.55*smoothstep(.8,1.8,r),min(1.,day))*smoothstep(5.6,3.2,r);float tr=m*(.42+1.1*smoothstep(.30,.80,h*.5+h2*.3+texture2D(N,p*2.3+.3).b*.3))*tro;
        c+=vec3(.47,.47,.475)*tr*nen*(1.-.92*b);a=max(a,tr*.55);a=1.-(1.-a)*(1.-.74*b);
        // khe gạch và gờ đá bắt sáng đỏ
        float s=sin(xoay),k=cos(xoay);vec2 q=mat2(k,s,-s,k)*w.xz/o,f=abs(fract(q)-.5),fw=max(fwidth(q),vec2(.004));float ke=max(smoothstep(.022+fw.x,.008,f.x),smoothstep(.022+fw.y,.008,f.y)),xa=1./(1.+r*r*.05)*smoothstep(8.5,4.,r);
        vec2 hd=p/max(r,.01)*.016,hw=w.xz;float h0=texture2D(N,hw*.55).g*.6+texture2D(N,hw*1.3).r*.4,h1=texture2D(N,(hw-hd)*.55).g*.6+texture2D(N,(hw-hd)*1.3).r*.4,go=clamp((h0-h1)*6.,-1.,1.),gs=pow(max(0.,go),1.6);a=1.-(1.-a)*(1.-.35*ke)*(1.-.30*pow(v,3.))*(1.-.22*h);c+=(vec3(1.,.13,.06)*ke*(.25+.75*n2)*.34+vec3(1.,.02,.03)*gs*.95)*khe*xa*(1.-.35*m);
        // ánh nung nhuộm đỏ nền
        if(nong>.003){vec2 iq=floor(q+.5);float ob=.68+.32*step(.5,fract((iq.x+iq.y)*.5))+.35*(texture2D(N,w.xz*.31).r-.5)+.5*(h2-.4)*h;c+=(vec3(1.,.010,.05)*exp(-r*r*.016)*.36+vec3(1.,.17,.04)*exp(-r*r*.11)*.78)*ob*nong*nong*(.80+.32*go+.12*(h2-.4))*(1.-.45*ke)*(.25+.75*smoothstep(.9,2.3,r))*(1.-.55*b)*mix(1.,.35+.95*smoothstep(.35,.62,texture2D(N,p/max(r,.01)*.55+r*.02).r),smoothstep(2.4,3.6,r))*smoothstep(9.,5.5,r);}
        // đáy cháy đen, vết nứt nung
        if(day+dayN>.003){float dn=smoothstep(1.75,.7,r+(n2-.5)*.7+.25*(texture2D(N,p*.8+.1).r-.5)),d2=smoothstep(1.0,.35,r+(texture2D(N,p*.45+.3).r-.5)*1.1);a=1.-(1.-a)*(1.-(.26*dn+.30*d2)*day);
        float n=texture2D(N,p*.30+.12).g,nn=texture2D(N,p*.62+.4).g;float vt=smoothstep(.70,.95,n)*.9+smoothstep(.78,1.,nn)*.55;c+=vec3(1.,.14,.10)*vt*smoothstep(2.0,.9,r)*dayN*(.5+.5*n1)+vec3(1.,.20,.12)*exp(-r*r*26.)*dayN*.7;}
        // chớp nứt toả tia lúc đập
        if(no>.003){vec2 dd=p/max(r,.01);float j=texture2D(N,p*.42+dd*.16+.1).g,j2=texture2D(N,p*.30+dd*.10+.55).r,R=1.55;float z=smoothstep(.36,.56,j*.50+j2*.62+.07*cos(2.*(g-.75))-abs(r-.92)*.30)*smoothstep(R,R*.82,r)*smoothstep(.30,.60,r);c+=(vec3(1.5,.40,.14)*z+vec3(1.6,1.15,.7)*pow(z,3.)*1.3+vec3(.8,.10,.06)*exp(-pow((r-1.)/.75,2.))*.75)*no;}
        // dung nham loang rồi rách thành sợi
        if(loa+soi>.003){vec2 u=p*.17+vec2(.13,.52)-p/max(r,.01)*t*.05;vec2 le=(texture2D(N,p*.35-t*.1).ra-.5)*.10;float y=texture2D(N,u+le).r,y2=texture2D(N,u*2.6+le*2.).g,y3=texture2D(N,u*1.25+le*1.4+.4).g;
          float R=2.7+t*11.,mk=smoothstep(R,R*.62,r)*smoothstep(.9,2.,r);float hg=pow(.5+.5*cos(g-1.95),5.),h3=pow(.5+.5*cos(g+.25),7.),h4=pow(.5+.5*cos(g-.62),12.),hh=.34*hg+.26*h3+.10*h4-.08;c+=(vec3(1.05,.27,.03)*exp(-pow((r-3.1)/.75,2.))*(h4*1.1+.35*hg+.35*h3)*(.55+.9*y2)+vec3(1.5,.66,.10)*exp(-r*r*.55)*(.5+.8*y))*loa;float z=mk*smoothstep(.34,.70,(y*.62+y2*.42+hh)*(.72+.5*texture2D(N,p/max(r,.01)*.8+r*.05).r))*(.55+.75*y3)*loa*1.2*(1.+.6*hg)*(1.-.9*smoothstep(-.45,-.9,cos(g)));c+=vec3(1.4,.20,.06)*smoothstep(.10,.5,z)*.95+vec3(1.7,1.15,.62)*smoothstep(.38,.85,z)*1.25;
          float r3=2.8+t*3.4,ms=exp(-pow((r-r3)/(.45+t),2.))*smoothstep(.40,.56,y*.8+hh*1.6+.08);float zz=ms*smoothstep(.56,.86,y3*.75+y2*.3+hh*.5)*2.4;c+=(vec3(1.5,.16,.10)*zz+vec3(1.5,.8,.6)*zz*zz*1.5)*soi+vec3(1.,.12,.07)*ms*pow(y2,1.5)*soi*.9;}
        gl_FragColor=vec4(c,a);}` })); dat.frustumCulled = false; dat.renderOrder = 2; dat.position.y = .025; goc.add(dat);
    dat.onBeforeRender = r => { const c = r.getRenderTarget(), m = r.getClearColor(new T.Color()), al = r.getClearAlpha(), au = r.autoClear; r.autoClear = true; r.setRenderTarget(rt); r.setClearColor(0, 0); r.render(sB, cB); r.setClearColor(m, al); r.autoClear = au; r.setRenderTarget(c); };
    // ---- lửa liếm và khói đen: nhiều tấm quay về máy, đứng trên các tảng
    const NL = 84, gL = new T.InstancedBufferGeometry(); gL.setAttribute('position', new T.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); gL.setIndex([0, 1, 2, 0, 2, 3]); const aP = new T.InstancedBufferAttribute(new Float32Array(NL * 4), 4), aQ = new T.InstancedBufferAttribute(new Float32Array(NL * 4), 4); for (const [n, a] of [['iP', aP], ['iQ', aQ]]) { a.setUsage(T.DynamicDrawUsage); gL.setAttribute(n, a); } let nL = 0;
    const uL = { N: { value: kho.N }, t: { value: 0 } }, lua = new T.Mesh(gL, new T.ShaderMaterial({ uniforms: uL, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
      vertexShader: 'attribute vec4 iP,iQ;varying vec2 q;varying vec4 k;void main(){q=position.xy;k=iQ;vec4 v=modelViewMatrix*vec4(iP.xyz,1.);vec3 u=normalize(mix((viewMatrix*vec4(0.,1.,0.,0.)).xyz,vec3(0.,1.,0.),.35));float s=length(modelMatrix[0].xyz);v.xyz+=(vec3(1.,0.,0.)*q.x*iP.w+u*q.y*iQ.x)*s;v.z+=.25*s;gl_Position=projectionMatrix*v;}',
      fragmentShader: `uniform sampler2D N;uniform float t;varying vec2 q;varying vec4 k;void main(){float y=q.y,x=q.x;
        if(k.w>.5){vec2 w=(texture2D(N,vec2(x*.2+k.y,y*.2-t*.5)).ra-.5)*.5;float n=texture2D(N,vec2(x*.42+k.y,y*.30-t*1.2)+w*.3).r,m=smoothstep(.30,.62,n*.8+.75-length(vec2(x,y*2.-.8)))*k.z;gl_FragColor=vec4(vec3(.035,.028,.028)*m*(.4+n)+vec3(.5,.05,.02)*m*pow(1.-y,4.)*.5,m*.9);return;}
        if(k.w<-.5){vec2 u=vec2(x,y*2.-1.);float m1=texture2D(N,u*vec2(.26,.17)+k.y+vec2(t*.3,-t*.5)).r,m2=texture2D(N,u*vec2(.5,.30)-k.y*.7-vec2(0.,t*.8)).g,d=m1*.75+m2*.55-.10-length(u)*.62+(k.z-1.)*.8;float a=smoothstep(.06,.11,d);if(a<.01)discard;vec3 c=mix(vec3(1.4,.26,.12),vec3(2.1,.85,.42),smoothstep(.08,.20,d));c=mix(c,vec3(2.8,2.1,1.5),smoothstep(.18,.34,d));gl_FragColor=vec4(c*a,a*.9);return;}
        float w=texture2D(N,vec2(x*.23+k.y,y*.30-t*.95)).r-.5;x+=w*1.5*y;float n=texture2D(N,vec2(x*.42+k.y*1.7,y*.36-t*1.05)).g,n2=texture2D(N,vec2(x*1.1+k.y,y*.70-t*1.9)).r;
        float d=n*1.0+n2*.60-.19-y*.78-abs(x)*(.50+.4*y)-smoothstep(.12,.0,y)*.35;d+=(k.z-1.)*.75;float a=smoothstep(.08,.16,d);if(a<.01)discard;float c1=smoothstep(.12,.32,d),c2=smoothstep(.26,.52,d);
        vec3 c=mix(vec3(1.25,.27,.05),vec3(2.0,.95,.30),c1);c=mix(c,vec3(2.7,2.1,1.35),c2);gl_FragColor=vec4(c*a*1.15,a*.8);}` })); lua.frustumCulled = false; lua.renderOrder = 14; goc.add(lua);
    const lu = (x, y, z, w, h, g, m, khoi = 0) => { if (nL >= NL || m < .02) return; aP.setXYZW(nL, x, y, z, w); aQ.setXYZW(nL++, h, g, m, khoi === 2 ? -1 : khoi); };
    // ---- rìu
    const riu = new T.Group(), mR = new T.MeshStandardMaterial({ color: 0x4a4a4c, roughness: .6, metalness: .2, flatShading: true }), can = new T.Mesh(new T.CylinderGeometry(.03, .035, 1.9, 8), mR); riu.add(can);
    for (const s of [-1, 1]) { const h = new T.Shape(); h.moveTo(.02, -.10); h.lineTo(.30, -.34); h.lineTo(.52, -.12); h.lineTo(.52, .16); h.lineTo(.28, .32); h.lineTo(.02, .10); const m = new T.Mesh(new T.ExtrudeGeometry(h, { depth: .05, bevelEnabled: false }).translate(0, 0, -.025), mR); m.position.y = .68; m.rotation.y = s > 0 ? 0 : PI; riu.add(m); }
    const mauGo = kho.denGo.color.clone();
    // ---- đặt ma trận từng tảng
    const m4 = new T.Matrix4(), q4 = new T.Quaternion(), eu = new T.Euler(0, 0, 0, 'YXZ'), s3 = V();
    const ghi = (i, x, y, z, sx, sy, sz, e, ho) => { m4.compose(P.set(x, y, z), q4.setFromEuler(eu), s3.set(sx, sy, sz)); const a = m4.elements, o = i * 16; for (let c = 0; c < 3; c++) { dl[o + c * 4] = a[c * 4]; dl[o + c * 4 + 1] = a[c * 4 + 1]; dl[o + c * 4 + 2] = a[c * 4 + 2]; dl[o + c * 4 + 3] = a[12 + c]; } dl[o + 12] = e; dl[o + 13] = ho; };
    const cham = c => c.mau ? .05 : .55, an = () => { goc.visible = false; riu.visible = false; kho.denGo.color.copy(mauGo); };
    const cach = c => c.mau ? 2.234 : 2.55 * KC, zN = c => c.mau ? 1.5216 : Math.max(0, c.xa - cach(c));
    return { an,
      bam(c) { const t = c.luc + cham(c), bk = 4.2 * KC; for (const e of san.dich) { const r = Math.hypot(e.x - c.tx, e.z - c.tz); if (r > bk) continue; const g = r < .4 ? c.og : Math.atan2(e.x - c.tx, e.z - c.tz); san.trung(e, { choang: t + .02 + r * .006, hat: t + .10 + r * .012, goc: g, xa: 2.6 + (bk - r) * .75, cao: 1.75, mau: V(1.5, .45, .10), chop: [t + .10, t + .45] }); } },
      may: t => ({ xa: 3.4 * S(.2, .6, t) * (1 - S(4.6, 6.2, t)), cao: 1.1 * S(.2, .6, t) * (1 - S(4.6, 6.2, t)), toi: 2.2 * S(.5, 1, t) * (1 - S(4.6, 6.2, t)) }),
      nguoi(t, c) {
        const T0 = cham(c), z1 = zN(c); let y, z;
        const dam = S(T0 - .06, T0 + .01, t), dung = c.mau ? S(1.0, 1.3, t) : S(T0 + .35, T0 + .62, t);
        if (c.mau) { const k = kep(t / T0); y = .75 * (1 - k * k); z = z1 - .35 * (1 - k); if (t > .3) y += .28 * (1 - S(1.0, 1.25, t)) * S(.3, .4, t); }
        else { const k = kep((t - .10) / (T0 - .10)), q = k * .55 + .45 * k * k; y = 3.1 * 4 * k * (1 - k) * (.75 + .5 * k); z = z1 * q; }
        const bay = (t < T0 ? S(.06, .2, c.mau ? 1 : t) : 0), nen = c.mau ? 0 : S(0, .08, t) * (1 - S(.1, .16, t));
        return { y, z, ps: { y: -.32 * dam * (1 - dung) - .2 * nen, cui: tron(tron(.15, -.42, bay), .85, dam) * (1 - dung) + .04 + .3 * nen, vaiP: [tron(tron(-.6, -2.95, bay), -1.05, dam) * (1 - dung) - .9 * dung, .12, 0], khuyuP: tron(.45, .15, dam) + 1.3 * dung, vaiT: [tron(tron(-.6, -2.8, bay), -1.0, dam) * (1 - dung) - .15 * dung, .16, 0], khuyuT: tron(.5, .2, dam), duiP: tron(-.9 * bay, -1.15, dam) * (1 - dung), goiP: tron(1.3 * bay, 1.5, dam) * (1 - dung), duiT: tron(.35 * bay, -.2, dam) * (1 - dung), goiT: tron(1.2 * bay, 1.35, dam) * (1 - dung) } };
      },
      ve(t, c) {
        let b = t - cham(c); if (!c.mau && b > 1.6) b = 1.6 + (b - 1.6) * 1.5; const co = c.mau ? KM : KC, e = n => Math.exp(-n), j = san.ng.j; goc.visible = true; goc.position.set(c.tx, 0, c.tz); goc.rotation.y = c.og; goc.scale.setScalar(co); if (t < 1.24) c.daDat = 1; else if (!c.daDat) { c.daDat = 1; san.cho(c, 0, 0, zN(c), P); san.st.x = P.x; san.st.z = P.z; } goc.updateMatrixWorld(true);
        const W = (x, y, z, o) => o.set(x, y, z).applyMatrix4(goc.matrixWorld);
        // rìu: trong tay lúc bổ, vác vai khi đứng dậy
        const tay = b < (c.mau ? 1.05 : .42), hR = 1 - S(5.6, 6, t) * (c.mau ? 0 : 1), cha = tay ? j.tayP : j.hong; if (riu.parent !== cha) cha.add(riu); riu.visible = hR > .02; riu.scale.setScalar(hR * 1.2); if (tay) { riu.position.set(.1, -.1, .55); riu.rotation.set(PI / 2 - .25, 0, PI / 2 * 0); } else { riu.position.set(-.30, .83, .02); riu.rotation.set(0, .25, -PI / 2 + .12); }
        // nhịp nóng: loá lúc nổ, vàng cam, đỏ, rồi chỉ còn ánh lửa
        const nong = b < .075 ? 0 : S(.075, .105, b) * (.10 + .92 * (1 - S(.30, .84, b))) * (1 - S(.9, 1.6, b)), luaM = S(.35, .8, b) * (1 - S(3.3, 4.35, b)) * (.94 + .06 * Math.sin(t * 17)), het = 1 - S(5.85, 6.3, b);
        uD.nong.value = nong; uD.lua.value = luaM; uD.tr.value = t; goc.worldToLocal(uD.mat.value.copy(san.camera.position));
        // từng tảng
        for (const o of R) { const s = Math.sin(o.g), k = Math.cos(o.g); let tan = o.tan === undefined ? 0 : S(0, 1, (b - o.tan) / .95) * 1.03 * (b > o.tan ? 1 : 0); if (tan > 0) tan = .12 + tan * .85;
          if (o.kieu === 0) { const tr = .025 + .02 * bam_(o.i, 5), q = kep((b - tr) / .075), nay = 1 - Math.pow(1 - q, 2.2), n = b - tr - .075, lo = n > 0 ? .10 * Math.exp(-n * 9) * Math.sin(n * 26) : 0; eu.set(-.42 * (1 - S(.04, .17, b)) + lo, o.g + o.quay, 0); if (b <= tr || tan > .98) { eu.set(0, 0, 0); ghi(o.i, 0, -50, 0, .001, .001, .001, 2, 0); } else ghi(o.i, o.r * s * tron(.75, 1, nay), -.7 * (1 - nay), o.r * k * tron(.75, 1, nay), tron(.7, 1, nay), tron(.55, 1, nay) + lo * .8, tron(.6, 1, nay), tan, 0); }
          else if (o.kieu === 1) { const tr = .045 + .025 * bam_(o.i, 5), q = kep((b - tr) / .08), nay = q * (2 - q); eu.set(o.nga * nay, o.g, (bam_(o.i, 8) - .5) * .5); if (b <= tr || tan > .98) ghi(o.i, 0, -50, 0, .001, .001, .001, 2, 0); else ghi(o.i, o.r * s, o.h * .38 * nay - .5 * (1 - nay), o.r * k, 1, nay, 1, tan, o.ngoai * (nong * .40 + luaM * .50)); }
          else if (o.kieu === 3) { const q = kep((b - o.t0) / .05), h = S(o.t1, o.t1 + .22, b); eu.set(o.x[0], o.x[1] + .5 * h, o.x[2]); if (q <= 0 || h >= 1) { eu.set(0, 0, 0); ghi(o.i, 0, -50, 0, .001, .001, .001, 2, 0); } else ghi(o.i, o.r * s, o.y + .5 * (1 - (o.r / 2.2)) * Math.sin(Math.min(1, b * 3) * PI) - .45 * h - .4 * (1 - q), o.r * k, 1 - .3 * h, 1 - .3 * h, 1 - .3 * h, 0, Math.min(1, nong * 1.25)); }
          else { const u = b - o.t0, gv = 25; let y = .1 + o.vy * u - gv * .5 * u * u, r = o.r + o.vr * u, w = u, sc = kep(u / .035); if (o.nam && u > .001) { const v1 = (o.vy + Math.sqrt(o.vy ** 2 + 2 * gv * .1)) / gv; if (u > v1) { y = .16; r = o.r + o.vr * v1; w = v1 + .12 * (1 - Math.exp(-(u - v1) * 9)); } } else sc *= S(-.1, .25, y); const keo = o.nam || o.to ? 0 : Math.exp(-u * 9) * (1 - S(.12, .3, u)); w *= 1 - .8 * keo; eu.set(o.x[0] + o.wx * w, o.x[1] + o.wy * w, o.x[2]); if (u <= 0 || sc < .02 || y < -.2 || tan > .98) { eu.set(0, 0, 0); ghi(o.i, 0, -50, 0, .001, .001, .001, 2, 0); } else ghi(o.i, r * s, y, r * k, sc * (1 - .25 * keo), sc * (1 + 2.0 * keo), sc * (1 - .25 * keo), tan, Math.min(1, nong * 1.1) * (.35 + .65 * bam_(o.i, 9)) + .12 * S(.4, .8, b) * (1 - S(1.2, 3, b))); } }
        for (const o of R) if (o.kieu < 2 && o.tan && b > o.tan && b < o.tan + .95) { const m = Math.sin((b - o.tan) / .95 * PI); hat(W((o.r + .3) * Math.sin(o.g), .55, (o.r + .3) * Math.cos(o.g), P), (o.kieu ? .9 : 1.6) * co, H.set(1, .05, .13), (o.kieu ? .15 : .27) * m, 1); }
        tex.needsUpdate = true; nhoe.visible = b > .02 && b < .17; uN.keo.value = 1.5 * (1 - S(.05, .17, b)); uN.mo.value = .85 * S(.02, .05, b) * (1 - S(.10, .17, b));
        // đất
        const U = uM; U.t.value = Math.max(0, b); U.bong.value = S(.05, .12, b) * (1 - .55 * S(.12, .2, b) * (1 - S(.45, .8, b))); U.tro.value = S(.10, .25, b) * (1 - .55 * S(5.2, 6.4, b)) * (c.mau ? 1 : het); U.khe.value = Math.max(1.5 * S(.085, .125, b) * (1 - S(.35, .8, b)), .42 * luaM + .12 * S(.3, .6, b) * (1 - S(3.6, 4.4, b))); U.day.value = S(.08, .2, b) * (1 - S(3.5, 4.5, b)); U.dayN.value = S(.15, .3, b) * (1.1 - .6 * S(.6, 1.2, b)) * (1 - S(3.2, 4.2, b)); U.no.value = S(-.035, -.012, b) * (1 - S(.10, .17, b)) * 1.3; U.loa.value = S(.085, .108, b) * (1 - S(.17, .31, b)); U.soi.value = S(.18, .26, b) * (1 - S(.42, .66, b)); U.nong.value = nong;
        nL = 0; uL.t.value = t;
        // khói đen và vệt đất hất lên trước khi loé
        if (b > .02 && b < .30) for (let i = 0; i < 12; i++) { const g = i / 12 * 6.283, r = 1.0 + 1.0 * bam_(i, 90), m = S(.02, .06, b) * (1 - S(.11, .19, b)); lu(r * Math.sin(g), -.1, r * Math.cos(g), .9, 1.5 + 6 * b, bam_(i, 91), m, 1); }
        if (b > .03 && b < .14) for (let i = 0; i < 60; i++) { const g = bam_(i, 95) * 6.283, r = .4 + 2.0 * bam_(i, 96), y = (b - .03) * 16 * (.4 + .6 * bam_(i, 97)); W(r * Math.sin(g), y, r * Math.cos(g), P); W(r * Math.sin(g) * 1.04, y + .55, r * Math.cos(g) * 1.04, Q); vet(P, Q, .05, H.set(.30, .29, .30), .30 * (1 - S(.09, .14, b)), 1); }
        // than nóng lộ qua khói đúng lúc đá trồi, rồi lưỡi lửa cam vọt cao
        if (b > .0 && b < .16) for (let i = 0; i < 16; i++) { const g = ((i & 1 ? 104 : -14) + 78 * (bam_(i, 161) - .5)) * DO, r = 1.0 + .55 * bam_(i, 162); lu(r * Math.sin(g), .02 + (.15 + .5 * bam_(i, 163)) * S(0, .07, b), r * Math.cos(g), .26 + .26 * bam_(i, 165), .32 + .30 * bam_(i, 166), bam_(i, 164) * 7, S(.0, .03, b) * (1 - S(.10, .15, b)) * .93, 2); }
        if (b > .10 && b < .36) for (let i = 0; i < 9; i++) { const g = bam_(i, 171) * 6.283, r = .9 * bam_(i, 172); lu(r * Math.sin(g), .9 + 5 * (b - .1), r * Math.cos(g), .34 + .25 * bam_(i, 173), 1.7 + bam_(i, 174), bam_(i, 175) * 7, .74 * S(.10, .13, b) * (1 - .5 * S(.2, .36, b))); }
        // lửa liếm: nhóm trái, trước, phải mạnh yếu lệch nhau, quét qua lại
        if (b > .12 && b < 4.6) for (let i = 0; i < 40; i++) { const u = i / 40, g = tron(-105, 112, u) * DO, r = 1.62 + .85 * bam_(i, 101), qu = .5 + .5 * Math.sin(b * 1.6 + 2.2 * Math.sin(g * 1.3 + .8) + i * .7), tri = S(1.4, 2.6, b) * Math.exp(-((g + .35) ** 2) / .5), m = S(.12, .5, b) * (1 - S(3.2, 4.5, b + .5 * bam_(i, 102))) * (.62 + .42 * qu + .35 * tri); const w = .42 + .36 * bam_(i, 103); lu(r * Math.sin(g), .10 + .42 * (r - 1.6), r * Math.cos(g), w * (1 + .15 * tri), (.76 + .62 * bam_(i, 104)) * (.6 + .5 * qu + .3 * tri), bam_(i, 105) * 7, m); }
        aP.needsUpdate = aQ.needsUpdate = true; gL.instanceCount = nL;
        const CAM = H.set(1.4, .55, .14);
        // tia phun giữa miệng
        if (b > .12 && b < .75) for (let i = 0; i < 46; i++) { const u = b - .12 - .16 * bam_(i, 111); if (u < 0) continue; const g = bam_(i, 112) * 6.283, vr = .3 + 1.6 * bam_(i, 113), vy = 5 + 7 * bam_(i, 114), f = (u, o) => W((.15 + vr * u) * Math.sin(g), .2 + vy * u - 6 * u * u, (.15 + vr * u) * Math.cos(g), o); f(u, Q); f(Math.max(0, u - .035), P); if (i % 6 === 0 && b > .3) { P.y = Q.y - 2.2; vet(P, Q, .03, V(1.0, .07, .03), .8 * (1 - S(.4, .6, b)), 2); } else vet(P, Q, .045 + .05 * bam_(i, 115), V(1.6, .75, .22), 1.6 * (1 - S(.4, .7, b)) * (.4 + bam_(i, 116))); }
        H.set(1.4, .55, .14);
        // lõi trắng vọt lên thành gai
        if (b > .13 && b < .36) for (let i = 0; i < 22; i++) { const g = bam_(i, 151) * 6.283, l = (.5 + 1.5 * bam_(i, 152)) * S(.12, .2, b), n = .18 + .5 * bam_(i, 153); W(.12 * Math.sin(g), .1, .12 * Math.cos(g), P); W(l * n * Math.sin(g), .15 + l * 1.15, l * n * Math.cos(g), Q); vet(Q, P, .09 + .08 * bam_(i, 154), H.set(2.0, 1.1, .35), 1.5 * (1 - S(.22, .36, b))); }
        H.set(1.4, .55, .14);
        // tàn lửa bay cao rồi rơi lả tả
        for (let i = 0; i < 90; i++) { const u = b - .16 - .10 * bam_(i, 121), L = .55 + 1.4 * bam_(i, 122) ** 2; if (u < 0 || u > L) continue; const g = bam_(i, 123) * 6.283, vr = .5 + 5.5 * bam_(i, 124) ** 1.7, vy = 1 + 8 * bam_(i, 125), f = (u, o) => W((.6 + vr * ra(u * .9)) * Math.sin(g), Math.max(.04, .4 + vy * u - 4.2 * u * u), (.6 + vr * ra(u * .9)) * Math.cos(g), o); f(u, Q); f(u - .022 - .02 * (i % 5 === 0), P); const m = 1.9 * (1 - S(.6, 1, u / L)); vet(P, Q, i % 9 === 0 ? .10 : .034, CAM, m); if (i % 2) hat(Q, .20, V(1.2, .35, .08), .22 * m, 1); }
        // tàn lửa lác đác suốt lúc còn cháy
        if (b > .8 && b < 4.4) for (let i = 0; i < 26; i++) { const u = (b * (.5 + .3 * bam_(i, 131)) + bam_(i, 132)) % 1, g = (bam_(i, 133) * 215 - 105) * DO, r = 1.7 + .7 * bam_(i, 134), m = Math.sin(u * PI) * (1 - S(3.5, 4.4, b)); W(r * Math.sin(g) + .2 * Math.sin(u * 9 + i), .3 + 1.7 * u, r * Math.cos(g), Q); hat(Q, .024, CAM, 1.5 * m); }
        // quầng và đèn hắt
        if (b > .1 && b < .6) { const m = 1 - S(.2, .55, b); hat(W(0, .9, 0, P), 1.5 * co, V(2.2, 1.2, .35), .40 * m * S(.1, .15, b), 1); }
        san.hau.sac = .0004 + .0011 * nong;
        san.toi = Math.max(san.toi, (c.mau ? 1.45 : 1.15) * Math.min(1, nong));
        const no = b > .1 ? e((b - .1) * 5) : 0; if (b > -.01 && b < .12) hat(W(0, .2, 0, P), 2.6 * co, V(1, .12, .06), .32 * S(-.01, .03, b) * (1 - S(.05, .12, b)), 1);
        if (b > .1) { hat(W(0, .7, 0, P), 6.2 * co, V(1, .17, .035), .40 * nong * (c.mau ? 1 : .6), 1); if (nong > .1) for (let i = 0; i < 4; i++) { const g = (-95 + i * 65) * DO; hat(W(2.6 * Math.sin(g), .7, 2.6 * Math.cos(g), P), 1.7 * co, V(1.1, .26, .05), .34 * nong, 1); }; hat(W(2.6 * Math.sin(1.75), .2, 2.6 * Math.cos(1.75), P), 1.5 * co, V(1.3, .7, .3), .55 * S(.1, .14, b) * (1 - S(.2, .32, b)), 1);
          san.sang(W(0, 1.4, 0, P).x, P.y, P.z, V(1, .02, .02), 2.6 * Math.max(nong, 0) + .55 * luaM, 5.5 * co); W(1.6, .5, 2.2, P); san.sang(P.x, P.y, P.z, V(1, .20, .05), 3.0 * nong, 1.6 * co);
          W(.2, 1.2, .1, P); kho.denGo.position.copy(P); kho.denGo.color.setRGB(1, .26, .05); kho.denGo.intensity = (34 * nong + 15 * luaM) * co * (c.mau ? 1 : .22); }
        const r0 = b > 0 ? e(b * 5) : 0; san.rung.x += .16 * r0 * Math.sin(b * 74); san.rung.y += .20 * r0 * Math.cos(b * 63); if (b > .02) san.hau.mo = Math.max(san.hau.mo, .035 * e(Math.abs(b - .08) * 14)); if (!c.mau) san.toi = Math.max(san.toi, .12 * S(0, .4, t) * (1 - S(4.4, 6, t)));
      } };
  } };
