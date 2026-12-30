// Đồ nghề dựng chiêu dùng chung: nhiễu, dải, hạt, quầng sáng, đá. Mọi thứ tính theo thời gian tuyệt đối.
import * as T from '../vendor/three.module.js';
export { T };
export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), U = v => ({ value: v }), C = x => new T.Color(x), PI = Math.PI, TAU = PI * 2;
export const kep = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), tron = (a, b, k) => a + (b - a) * k;
export const S = (a, b, x) => { const k = kep((x - a) / (b - a)); return k * k * (3 - 2 * k); }; // lên mượt
export const E = (a, b, c, d, t) => S(a, b, t) * (1 - S(c, d, t)); // lên rồi xuống
export const ra = k => 1 - (1 - kep(k)) ** 3, vao = k => kep(k) ** 3, k01 = (a, b, x) => kep((x - a) / (b - a));
export const NHIEU = `
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n3(p);p=p*2.03+7.1;a*=.5;}return s;}
float nut(vec3 p){vec3 i=floor(p),f=fract(p);float a=9.,b=9.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 g=vec3(x,y,z),o=vec3(h31(i+g),h31(i+g+17.3),h31(i+g+41.7));float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return b-a;}
`;
const VAR = 'varying vec2 vUv;varying vec3 vW,vN;';
export const VS = VAR + `void main(){vUv=uv;vec4 p=vec4(position,1.);vec3 nn=normal;
#ifdef USE_INSTANCING
p=instanceMatrix*p;nn=mat3(instanceMatrix)*nn;
#endif
vec4 w=modelMatrix*p;vW=w.xyz;vN=normalize(mat3(modelMatrix)*nn);gl_Position=projectionMatrix*viewMatrix*w;}`;
/** Vật liệu shader: fs viết thân main, gán vec4 o. */
export function vl(fs, u = {}, { cong = false, vs = VS, dau = '', ...o } = {}) {
  const kieu = v => Array.isArray(v) ? `float #[${v.length}]` : v?.isVector2 ? 'vec2 #' : v?.isVector4 ? 'vec4 #' : v?.isColor || v?.isVector3 ? 'vec3 #' : v?.isTexture ? 'sampler2D #' : 'float #';
  const khai = ma => Object.entries(u).filter(([k]) => !new RegExp(`uniform[^;]*\\b${k}\\b`).test(ma)).map(([k, v]) => `uniform ${kieu(v.value).replace('#', k)};`).join('');
  dau += khai(dau); vs = khai(vs) + vs;
  return new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: T.DoubleSide, forceSinglePass: true, blending: cong ? T.AdditiveBlending : T.NormalBlending, ...o, vertexShader: (/n3\(|fb\(/.test(vs) && !vs.includes('h31(vec3') ? NHIEU : '') + vs,
    fragmentShader: `${VAR}${NHIEU}${dau}\nvoid main(){vec4 o;vec3 N=normalize(vN),E=normalize(cameraPosition-vW);if(dot(N,E)<0.)N=-N;float F=pow(1.-max(dot(N,E),0.),2.5);\n${fs}\nif(o.a<.003)discard;gl_FragColor=o;\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` });
}
export const luoi = (cha, g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.frustumCulled = false; cha.add(o); return o; };
export const ran = (mau, kim = .1, nham = .7, o = {}) => new T.MeshStandardMaterial({ color: mau, metalness: kim, roughness: nham, ...o });
/** Dải luôn quay mặt về camera. dat(diem[], rong(k), mat) với diem là mảng Vector3 dài n. */
export function dai(cha, n, m) {
  const g = new T.BufferGeometry(), p = new Float32Array(n * 6), uv = new Float32Array(n * 4), nn = new Float32Array(n * 6), id = [];
  for (let i = 0; i < n; i++) { uv.set([i / (n - 1), 0, i / (n - 1), 1], i * 4); if (i < n - 1) { const a = i * 2; id.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  g.setAttribute('position', new T.BufferAttribute(p, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('normal', new T.BufferAttribute(nn, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(id);
  const o = luoi(cha, g, m), d = V(), e = V(), s = V();
  o.dat = (q, rong, mat) => { for (let i = 0; i < n; i++) { d.copy(q[Math.min(n - 1, i + 1)]).sub(q[Math.max(0, i - 1)]); e.copy(mat).sub(q[i]).normalize(); s.crossVectors(d, e); const l = s.length(); if (l > 1e-6) s.multiplyScalar(1 / l); const w = rong(i / (n - 1)); p.set([q[i].x - s.x * w, q[i].y - s.y * w, q[i].z - s.z * w, q[i].x + s.x * w, q[i].y + s.y * w, q[i].z + s.z * w], i * 6); nn.set([e.x, e.y, e.z, e.x, e.y, e.z], i * 6); } g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; };
  return o;
}
/** Ống động theo đường tâm. dat(diem[], banKinh(k)). */
export function ong(cha, n, m, canh = 10) {
  const g = new T.BufferGeometry(), k = canh + 1, p = new Float32Array(n * k * 3), nn = new Float32Array(n * k * 3), uv = [], id = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { uv.push(i / (n - 1), j / canh); if (i < n - 1 && j < canh) { const a = i * k + j; id.push(a, a + 1, a + k, a + 1, a + k + 1, a + k); } }
  g.setAttribute('position', new T.BufferAttribute(p, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('normal', new T.BufferAttribute(nn, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(id);
  const o = luoi(cha, g, m), d = V(), a = V(), b = V(), q = V();
  o.dat = (D, bk) => { a.set(1, .31, .2).normalize(); for (let i = 0; i < n; i++) { d.copy(D[Math.min(n - 1, i + 1)]).sub(D[Math.max(0, i - 1)]); if (d.lengthSq() < 1e-10) d.set(0, 1, 0); d.normalize(); a.addScaledVector(d, -a.dot(d)); if (a.lengthSq() < 1e-6) a.set(d.y, -d.x, .01); a.normalize(); b.crossVectors(d, a); const r = bk(i / (n - 1)); for (let j = 0; j < k; j++) { const h = j / canh * TAU, c = Math.cos(h), s = Math.sin(h), e = (i * k + j) * 3; q.set(a.x * c + b.x * s, a.y * c + b.y * s, a.z * c + b.z * s); nn[e] = q.x; nn[e + 1] = q.y; nn[e + 2] = q.z; p[e] = D[i].x + q.x * r; p[e + 1] = D[i].y + q.y * r; p[e + 2] = D[i].z + q.z * r; } } g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; };
  return o;
}
/** Hạt tròn mềm. dat(f): f(i, ghi) gọi ghi(x,y,z,co,mo,mau) mỗi hạt. */
export function hat(cha, n, { mau = 0xffffff, cong = true } = {}) {
  const g = new T.BufferGeometry(), p = new Float32Array(n * 3), a = new Float32Array(n * 2), c = new Float32Array(n * 3), m0 = C(mau);
  for (const [k, v, s] of [['position', p, 3], ['aA', a, 2], ['aC', c, 3]]) g.setAttribute(k, new T.BufferAttribute(v, s).setUsage(T.DynamicDrawUsage));
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: cong ? T.AdditiveBlending : T.NormalBlending, uniforms: {}, vertexShader: 'attribute vec2 aA;attribute vec3 aC;varying float vA;varying vec3 vC;void main(){vA=aA.y;vC=aC;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=aA.x*780./max(.5,-p.z);gl_Position=projectionMatrix*p;if(vA<.004)gl_Position=vec4(2.,2.,2.,1.);}', fragmentShader: 'varying float vA;varying vec3 vC;void main(){float d=length(gl_PointCoord-.5)*2.;float k=exp(-d*d*3.4)-.034;if(k<=0.)discard;gl_FragColor=vec4(vC,vA*k);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
  const o = new T.Points(g, m); o.frustumCulled = false; cha.add(o);
  o.dat = f => { for (let i = 0; i < n; i++) { a[i * 2 + 1] = 0; f(i, (x, y, z, co, mo, mu) => { p[i * 3] = x; p[i * 3 + 1] = y; p[i * 3 + 2] = z; a[i * 2] = co; a[i * 2 + 1] = mo; const q = mu || m0; c[i * 3] = q.r; c[i * 3 + 1] = q.g; c[i * 3 + 2] = q.b; }); } for (const k of ['position', 'aA', 'aC']) g.attributes[k].needsUpdate = true; };
  return o;
}
/** Khói, bụi, sương: tấm mềm quay về camera, gộp một lượt vẽ. dat(camera, f(i, ghi(x,y,z,co,mo,xoay))). */
export function khoi(cha, n, mau, { cong = false, sang = 1 } = {}) {
  const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = n;
  const p = new Float32Array(n * 4), a = new Float32Array(n * 3); g.setAttribute('aP', new T.InstancedBufferAttribute(p, 4).setUsage(T.DynamicDrawUsage)); g.setAttribute('aQ', new T.InstancedBufferAttribute(a, 3).setUsage(T.DynamicDrawUsage));
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: cong ? T.AdditiveBlending : T.NormalBlending, uniforms: { uC: U(C(mau)), uS: U(sang) }, vertexShader: 'attribute vec4 aP;attribute vec3 aQ;varying vec2 q;varying vec2 z;void main(){q=position.xy;z=aQ.xz;float c=cos(aQ.y),s=sin(aQ.y);vec4 p=viewMatrix*modelMatrix*vec4(aP.xyz,1.);p.xy+=mat2(c,s,-s,c)*q*aP.w;gl_Position=projectionMatrix*p;if(z.x<.004)gl_Position=vec4(2.,2.,2.,1.);}', fragmentShader: NHIEU + 'uniform vec3 uC;uniform float uS;varying vec2 q,z;void main(){float r=length(q);float n=fb(vec3(q*1.9,z.y));float k=smoothstep(1.,.15,r+(n-.47)*1.1);if(k*z.x<.004)discard;gl_FragColor=vec4(uC*uS*(.62+.75*n+.18*q.y),k*z.x);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
  const o = new T.Mesh(g, m); o.frustumCulled = false; cha.add(o);
  o.dat = f => { for (let i = 0; i < n; i++) { a[i * 3] = 0; f(i, (x, y, z, co, mo, xo = 0) => { p.set([x, y, z, co], i * 4); a.set([mo, xo, i * 3.7], i * 3); }); } g.attributes.aP.needsUpdate = g.attributes.aQ.needsUpdate = true; };
  return o;
}
/** Vệt sáng mềm trên sàn. */
export function quang(cha, mau, r) { const o = luoi(cha, new T.PlaneGeometry(2, 2), vl('float d=length(vUv-.5)*2.;o=vec4(uC,uA*pow(max(0.,1.-d),2.2));', { uC: U(C(mau)), uA: U(0) }, { cong: true }), 0, .02, 0); o.rotation.x = -PI / 2; o.scale.setScalar(r); o.a = o.material.uniforms.uA; return o; }
/** Cục đá: khối đa diện bóp méo, mặt phẳng. */
export function da(rng, x = 1, y = 1, z = 1, chi = 1) { const g = new T.IcosahedronGeometry(1, chi), p = g.attributes.position, h = new Map(), v = V(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = v.toArray().map(q => q.toFixed(3)).join(); if (!h.has(k)) h.set(k, .72 + .5 * rng()); v.multiplyScalar(h.get(k)); p.setXYZ(i, v.x * x, v.y * y, v.z * z); } g.computeVertexNormals(); return g; }
/** Nhiều bản của một lưới. dat(i, viTri, xoay(Euler|Quaternion), co(số|Vector3)). */
export function nhieu(cha, g, m, n) { const o = new T.InstancedMesh(g, m, n), M = new T.Matrix4(), q = new T.Quaternion(), s = V(), z0 = new T.Matrix4().makeScale(0, 0, 0); o.frustumCulled = false; for (let i = 0; i < n; i++) o.setMatrixAt(i, z0); cha.add(o); o.dat = (i, p, r, c = 1) => { if (r?.isEuler) q.setFromEuler(r); else if (r) q.copy(r); else q.identity(); c?.isVector3 ? s.copy(c) : s.setScalar(c); o.setMatrixAt(i, M.compose(p, q, s)); o.instanceMatrix.needsUpdate = true; }; return o; }
/** Nối theo đường Catmull thành n điểm. */
export function cong(ds, n, khep = false) { const c = new T.CatmullRomCurve3(ds, khep, 'centripetal'); return Array.from({ length: n }, (_, i) => c.getPoint(i / (n - 1))); }
/** Tia sét gãy khúc giữa hai điểm, đổi dáng theo pha. */
export function set(a, b, n, lech, pha, h) { const r = i => { const x = Math.sin(i * 127.1 + pha * 311.7 + h * 74.7) * 43758.5; return x - Math.floor(x) - .5; }, d = V().subVectors(b, a), l = d.length(), u = V(d.z, .3 * l, -d.x).normalize(), w = V().crossVectors(d, u).normalize(); return Array.from({ length: n }, (_, i) => { const k = i / (n - 1), e = Math.sin(k * PI) ** .6 * lech * l; return V().copy(a).addScaledVector(d, k).addScaledVector(u, (r(i) + .5 * r(i * 7)) * e).addScaledVector(w, (r(i + 91) + .5 * r(i * 5 + 3)) * e); }); }
/** Vật liệu nước: sâu tối, vien sáng, vân chảy theo trục u của uv. */
export const nuoc = (u = {}, them = '') => vl(`float k=fb(vec3(vUv.x*uL-t*uT,vUv.y*5.,t*.4));float g=fb(vec3(vUv.x*uL*2.2-t*uT*1.7,vUv.y*9.,3.));vec3 c=mix(uD,uM,smoothstep(.25,.7,k)+F*.35);c+=uB*(smoothstep(.62,.78,g)*.55+F*.75);float sp=pow(max(dot(reflect(-E,normalize(N+.6*(vec3(k,g,k)-.47))),normalize(vec3(-.5,.8,.4))),0.),26.);c+=uB*sp*1.1;o=vec4(c,uA*(.5+.4*F+.3*k));${them}`, { t: U(0), uA: U(1), uL: U(6), uT: U(1.6), uD: U(C(0x06274d)), uM: U(C(0x2b7fc4)), uB: U(C(0xbfe6ff)), ...u }, { dau: 'uniform float t,uA,uL,uT;uniform vec3 uD,uM,uB;' });
/** Nền tối dần bằng cách hạ scene.background; sân tập tự hạ theo trời, núi, sương. */
export function nen(scene) { const g = scene.background?.isColor ? scene.background.clone() : null, d = C(0); return { dat: (mau, k) => { if (g) scene.background.copy(g).lerp(d.set(mau), k); }, tra: () => g && scene.background.copy(g) }; }
/* Sợi thẳng, căng: dải mảnh luôn quay về máy quay, dày ít nhất vài điểm ảnh nên không bao giờ rối.
   dat(i, a, b, {w:bề rộng, s:sáng nền, g:sáng khi loé, ph:pha loé, k0, k1:đoạn hiện, tr:0 vàng..1 trắng, nh:nhọn hai đầu, uon:V, kc:tâm uốn 0..1, kw:bề rộng uốn})
   u.quet: hai dải sáng quét qua thế giới (dx, dz, vị trí, rộng); u.doc: tốc độ đốm chạy dọc sợi. */
export function to(cha, n, { mau = 0xd9a93c, sang = 0xffe9a8, cong = false, px = 1.5 } = {}) {
  const N = 14, p = [], id = []; for (let i = 0; i <= N; i++) { p.push(i / N, -1, 0, i / N, 1, 0); if (i < N) { const b = i * 2; id.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } }
  const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(id); g.instanceCount = n; const A = {}; for (const [k, z] of [['iA', 3], ['iB', 3], ['iC', 4], ['iD', 4], ['iE', 3], ['iF', 2]]) { A[k] = new T.InstancedBufferAttribute(new Float32Array(n * z), z).setUsage(T.DynamicDrawUsage); g.setAttribute(k, A[k]); }
  const u = { t: U(0), doc: U(.55), quet: U([new T.Vector4(1, 0, 99, .5), new T.Vector4(1, 0, 99, .5)]), mau: U(C(mau)), sang: U(C(sang)), cao: U(720), px: U(px) };
  const m = new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: T.DoubleSide, blending: cong ? T.AdditiveBlending : T.NormalBlending, vertexShader: `attribute vec3 iA,iB,iE;attribute vec4 iC,iD;attribute vec2 iF;uniform float cao,px;varying float x,y,L_;varying vec4 c_,d_;varying vec3 w_;varying float mo;
    vec3 P(float k){vec3 q=mix(iA,iB,k);float l=length(iB-iA);float z=(k-iF.x)*l/max(iF.y,.001);return q+iE*exp(-z*z)*smoothstep(0.,.06,k)*smoothstep(1.,.94,k);}
    void main(){float k=mix(iD.x,iD.y,position.x);x=position.x;y=position.y;c_=iC;d_=iD;L_=length(iB-iA);vec3 q=P(k);w_=q;vec4 a=projectionMatrix*modelViewMatrix*vec4(q,1.),b=projectionMatrix*modelViewMatrix*vec4(P(k+.02),1.);vec2 e=(b.xy/max(b.w,.01)-a.xy/max(a.w,.01))*vec2(1.7778,1.);vec2 n=normalize(vec2(-e.y,e.x)+1e-6);float nh=mix(1.,pow(max(sin(position.x*3.14159),0.),.7),iD.w);float mpx=2.*px/cao;float that=iC.x*nh*projectionMatrix[1][1]/max(a.w,.01);float r=max(that,mpx*step(.0001,iC.x)*mix(1.,.55,iD.w*(1.-nh)));mo=clamp(that/mpx,.30,1.);a.xy+=n*vec2(1./1.7778,1.)*r*position.y*a.w;if(iC.x<=0.||iD.y<=iD.x||iC.y+iC.z<=0.)a=vec4(2.,2.,2.,1.);gl_Position=a;}`,
    fragmentShader: `uniform float t,doc;uniform vec4 quet[2];uniform vec3 mau,sang;varying float x,y,L_;varying vec4 c_,d_;varying vec3 w_;varying float mo;void main(){float k=mix(d_.x,d_.y,x);float f=fract(k*.8-t*doc+c_.w);float l=exp(-pow((f-.5)*9.,2.));for(int i=0;i<2;i++){float z=(dot(w_.xz,quet[i].xy)-quet[i].z)/quet[i].w;l+=exp(-z*z);}float d=abs(y);float loi=exp(-d*d*7.),bien=exp(-d*d*2.2)*smoothstep(1.,.7,d);float s=c_.y+c_.z*l;vec3 c=mix(mau,sang,clamp(l*c_.z+.35*loi,0.,1.));c=mix(c,vec3(1.,.985,.94),d_.z*loi+.35*loi*min(l*c_.z,1.));gl_FragColor=vec4(c*(.7+.6*min(s,1.3)),min(1.,s)*bien*mix(mo,1.,d_.z*.5));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` });
  const o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 7; cha.add(o); o.u = u;
  o.dat = (i, a, b, q = {}) => { A.iA.setXYZ(i, a.x, a.y, a.z); A.iB.setXYZ(i, b.x, b.y, b.z); A.iC.setXYZW(i, q.w ?? .012, q.s ?? .3, q.g ?? 0, q.ph ?? 0); A.iD.setXYZW(i, q.k0 ?? 0, q.k1 ?? 1, q.tr ?? 0, q.nh ?? 0); const e = q.uon; A.iE.setXYZ(i, e ? e.x : 0, e ? e.y : 0, e ? e.z : 0); A.iF.setXY(i, q.kc ?? .5, q.kw ?? 3); for (const k in A) A[k].needsUpdate = true; };
  o.an = i => { A.iC.setXYZW(i, 0, 0, 0, 0); A.iC.needsUpdate = true; }; return o;
}
export function kiem(cha, { dai: L = 1.5, w = .05, mau = 0xdfe4ee, vien = 0xc9a75a } = {}) { const k = new T.Group(); cha.add(k); const n = 12, p = [], id = []; for (let i = 0; i <= n; i++) { const u = i / n, y = u * L, r = w * (u > .88 ? (1 - u) / .12 : 1 - .15 * u); p.push(-r, y, 0, 0, y, .016, r, y, 0, 0, y, -.016); if (i < n) for (let j = 0; j < 4; j++) { const a = i * 4 + j, b = i * 4 + (j + 1) % 4; id.push(a, b, a + 4, b, b + 4, a + 4); } } const g0 = new T.BufferGeometry(); g0.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g0.setIndex(id); const g = g0.toNonIndexed(); g.computeVertexNormals(); k.thep = ran(mau, .95, .18, { side: T.DoubleSide, emissive: 0xffd98a, emissiveIntensity: .08 }); luoi(k, g, k.thep).castShadow = true; luoi(k, new T.BoxGeometry(.26, .045, .06), ran(vien, .9, .3)); luoi(k, new T.CylinderGeometry(.028, .03, .34, 10), ran(0x2a2630, .2, .6), 0, -.18, 0); const v = luoi(k, new T.TorusGeometry(.045, .013, 8, 16), ran(vien, .9, .3), 0, -.38, 0); return k; }
