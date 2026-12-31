// Sân chơi thử nhiều chiêu: một người chơi, một đám địch, máy xoay 360 độ. Mỗi chiêu là một tệp riêng, xem CHIEU ở cuối.
// Chiêu xuất { ten, tuDo, het, dung(san) } và dung trả về { bam(c), ve(t, c), nguoi(t, c), may(t) }.
//   c = { ox, oz, og, tx, tz, xa }: chỗ đứng, hướng lúc bấm, tâm đám địch trong tầm và khoảng cách tới đó.
import * as T from '../../vendor/three.module.js';
import { dung } from '../thien-am-khanh/chieu.js';

const PI = Math.PI;
export const bam_ = (a, b = 0) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };   // số ngẫu nhiên cố định theo cặp số

export function taoSan({ renderer, CHIEU }) {
  const W = dung({ renderer }), { scene, camera, kho } = W, { V, S, E, kep, tron, ra, MAU, hat, vet } = kho;
  const giu = new Set([kho.troi, kho.dat, kho.G1]);
  for (const o of [...scene.children]) if (!o.isLight && !giu.has(o) && !(o.geometry?.isInstancedBufferGeometry && (o.renderOrder === 30 || o.renderOrder === 31))) scene.remove(o);   // cất đồ của bản chép phim
  scene.traverse(o => { if (o.isDirectionalLight) o.intensity = 2.9; if (o.isHemisphereLight) o.intensity = 2.1; }); kho.G1.visible = false; kho.uK.nang.value = .22;
  const P = V(), Q = V(), D = V(), den = { n: 0 };

  // ---- Người và địch
  const ng = kho.nguoiAo(0x3d7486, 0x2a3640); ng.root.scale.setScalar(.88); ng.root.rotation.order = 'YXZ';
  const dich = [[-2.3, 8], [.5, 8.9], [3, 7.8], [-4.2, 11.4], [-1.5, 12.3], [2, 11.8], [4.9, 11.9], [-3.4, 15.4], [4, 15.8], [.3, 16.6, 1.9]].map(([x, z, k = 1], i) => {
    const m = kho.nguoiAo(k > 1 ? 0x4a2420 : 0x6d3029, 0x2e1c1a); m.root.scale.setScalar(.86 * k); m.root.rotation.order = 'YXZ';
    return { i, m, x, z, k, lon: k > 1, g: i * 1.7, xoay: bam_(i, 3) * 1.4 - .7, r: null, lx: 0, lz: 0, ly: 0, la: 0, moi: -9 }; });
  const vlBong = kho.vl('float d=length(vUv-.5)*2.;o=vec4(0.,0.,0.,.62*pow(max(0.,1.-d),1.4));'), bongDat = [ng, ...dich.map(e => e.m)].map(m => [m, kho.luoi(kho.NAM, vlBong, scene, 1)]);
  // vỏ băng: cụm tinh thể nhọn quanh địch
  const hinhBang = (() => { const ds = []; for (let i = 0; i < 9; i++) { const h = .9 + 1.3 * bam_(i, 1), g = new T.ConeGeometry(.22 + .16 * bam_(i, 2), h, 5, 1).toNonIndexed(), a = i * 2.4, n = .15 + .45 * bam_(i, 4), b = .12 + .34 * bam_(i, 5); g.translate(0, h / 2, 0); g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(n * Math.cos(a), 0, -n * Math.sin(a)))); g.translate(b * Math.sin(a), -.05, b * Math.cos(a)); g.computeVertexNormals(); ds.push(g); }
    const n = ds.reduce((s, g) => s + g.attributes.position.count, 0), p = new Float32Array(n * 3), m = new Float32Array(n * 3); let k = 0; for (const g of ds) { p.set(g.attributes.position.array, k); m.set(g.attributes.normal.array, k); k += g.attributes.position.count * 3; } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(m, 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(n * 2), 2)); return g; })();
  const vlBang = kho.vl(`vec3 E=normalize(cameraPosition-vW),n=normalize(vN);float d=abs(dot(E,n)),F=pow(1.-d,1.8);float a=texture2D(N,vW.xy*.5+vW.z*.3).g,b=texture2D(N,vL.xy*.7+vL.z*.4).r;vec3 c=mix(vec3(.05,.20,.36),vec3(.42,.72,.90),pow(max(0.,dot(n,normalize(vec3(-.4,.7,.4)))),1.5)*.8+b*.25)+vec3(.55,.85,1.05)*(F*.7+pow(a,3.)*.9);o=vec4(c,.50+.4*F);`, {}, { side: T.FrontSide });
  // địch nứt sáng rồi rã thành hạt: chèn vào vật liệu có sẵn
  for (const e of dich) { const u = e.u = { uN: { value: kho.N }, uChay: { value: 0 }, uTan: { value: 0 }, uMau: { value: V(1, 1, 1) } }, ds = new Set(); e.m.root.traverse(o => { if (o.isMesh) for (const m of [].concat(o.material)) ds.add(m); });
    for (const m of ds) { m.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.vertexShader = 'varying vec3 vOb;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvOb=(modelMatrix*vec4(position,1.)).xyz-modelMatrix[3].xyz+position*.2;'); s.fragmentShader = 'varying vec3 vOb;uniform sampler2D uN;uniform float uChay,uTan;uniform vec3 uMau;\n' + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\nvec2 qA=vOb.xy*.42+vOb.z*.27;float tA=texture2D(uN,qA*1.7).r*.6+texture2D(uN,qA*4.1+.3).b*.4;if(uTan>.001&&tA<uTan*1.15)discard;diffuseColor.rgb*=1.-.75*min(1.,uChay);').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nif(uChay>.003||uTan>.001){float vA=texture2D(uN,qA*1.25+.1).g;totalEmissiveRadiance+=uMau*(uChay*(.10+4.6*pow(vA,3.2)))+uMau*2.2*smoothstep(.13,.0,tA-uTan*1.15)*step(.001,uTan);}'); }; m.customProgramCacheKey = () => 'dich-nut'; } }
  for (const e of dich) { e.bang = kho.luoi(hinhBang, vlBang, scene, 7); e.bang.visible = false; }

  // ---- Kho nổ dùng chung: tấm quay về máy, vệt loang trên đất, mảnh văng
  const no = Array.from({ length: 16 }, (_, i) => { const o = kho.tamMay(kho.vlNo(), 12 + i * .5, true), m = kho.vlNo(); o.geometry = new T.PlaneGeometry(2, 1.12).translate(0, .5, 0); m.uniforms.dat.value = 0; for (const q of [o.material, m]) q.uniforms.doi.value = 1; return { o, l: kho.luoi(kho.NAM, m, scene, 5) }; }); let nNo = 0;
  /** b: giây từ lúc nổ, L: đời sống, w: cỡ mét, mau: màu thân, g: số hạt giống giữ hình ổn định. */
  function noTai(x, z, w, b, L, mau, g, manh = 16) {
    const k = b / L; if (b <= 0 || k >= 1.3 || nNo >= no.length) return; const { o, l } = no[nNo++], u = o.material.uniforms, v = l.material.uniforms; o.visible = l.visible = true; o.position.set(x, 0, z); o.scale.set(w, w * 1.7 * tron(.5, 1, ra(k * 2)), 1); l.position.set(x, .07, z); l.scale.set(w * 1.15, 1, w * 1.15);
    u.t.value = b * 1.1; u.no_.value = tron(.25, .92, ra(b / .16)); u.nguoi.value = S(.12, .7, k); u.tan_.value = tron(-.35, .75, S(.25, 1.25, k)); u.mo.value = 1 - S(.8, 1.28, k); for (const q of ['t', 'no_', 'nguoi', 'tan_']) v[q].value = u[q].value; v.mo.value = u.mo.value * .9; for (const q of [u, v]) { q.g0.value = g * .371; q.nhuom.value.copy(mau); }
    const s = Math.exp(-b * 6); hat(P.set(x, .8, z), w * 1.9, D.copy(mau).multiplyScalar(.36), .5 * s, 1); sang(x, 1.2, z, mau, 2.4 * s, w * 1.5);
    for (let i = 0; i < manh; i++) { const c = b / (L * (.5 + .5 * bam_(g, i))); if (c >= 1) continue; const a = bam_(i, g + 7) * 6.283, y = .15 + .85 * bam_(i, g + 3), h = Math.sqrt(1 - y * y * .8), d = w * (.6 + 1.1 * bam_(i, g + 9)) * (.2 + 1.2 * ra(c)); D.set(Math.cos(a) * h, y, Math.sin(a) * h); P.set(x, .2, z).addScaledVector(D, d); P.y -= w * .7 * c * c; if (P.y < .04) continue; Q.copy(P).addScaledVector(D, w * .16 * (1.2 - c)); vet(P, Q, .022 * w * (.6 + .9 * bam_(i, g)), mau, 1.1 * (1 - c * c)); }
  }
  /** Đèn hắt lên đất, tối đa sáu cái mỗi khung. */
  const sang = (x, y, z, m, k, b) => { if (k > .02 && den.n < 6) kho.datDen(1 + den.n++, x, y, z, m, k, b); };
  /** Toạ độ cục bộ của lần ra chiêu (z là phía trước) đổi ra thế giới. */
  const cho = (c, x, y, z, o = V()) => { const k = Math.cos(c.og), s = Math.sin(c.og); return o.set(c.ox + x * k + z * s, y, c.oz - x * s + z * k); };
  const veCho = (c, x, z) => { const dx = x - c.ox, dz = z - c.oz, k = Math.cos(c.og), s = Math.sin(c.og); return [dx * k - dz * s, dx * s + dz * k]; };

  const st = { x: 0, z: 0, g: 0, toc: 0, buoc: 0, may: -.32, chuc: .24, xa: 9, tt: 0, dung: 0, sau: -1, nhom: [] };
  // ---- Sàn ca-rô và nền trơn cho các hiệu ứng có cảnh riêng (C.canh). Đèn hắt dùng chung với sàn cũ.
  const vec = a => new T.Vector3(...a), CANH0 = { o: 1, xoay: 0, a: [.055, .058, .060], b: [.030, .032, .034], ke: 0, suong: [.02, .02, .022], gan: 14, xa: 60, sangTam: 1, sangBk: 16, sangRia: .25, sangO: [0, 0], lech: [0, 0], van: 0, loang: 0, troiDuoi: [.02, .02, .022], troiTren: [.02, .02, .022], hat: 1, bong: .12, quang: .42, nguong: .62, vien: .5, den: 1, denMau: [1, 1, 1] };
  const uC = { o: { value: 1 }, xoay: { value: 0 }, a: { value: V() }, b: { value: V() }, ke: { value: 0 }, van: { value: 0 }, loang: { value: 0 }, sangO: { value: new T.Vector2() }, lech: { value: new T.Vector2() }, suong: { value: V() }, gan: { value: 1 }, xa: { value: 1 }, sangTam: { value: 1 }, sangBk: { value: 1 }, sangRia: { value: 1 }, hat: { value: 1 }, bong: { value: 0 }, nen: kho.nen, dP: kho.dP, dM: kho.dM, dB: kho.dB, N: { value: kho.N } }, nD = kho.dB.value.length;
  const caro = kho.luoi(new T.PlaneGeometry(1400, 1400).rotateX(-PI / 2), new T.ShaderMaterial({ uniforms: uC, vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}', fragmentShader: `varying vec3 w;uniform sampler2D N;uniform vec2 sangO,lech;uniform float o,xoay,ke,van,loang,gan,xa,sangTam,sangBk,sangRia,hat,bong,nen;uniform vec3 a,b,suong,dP[${nD}],dM[${nD}];uniform float dB[${nD}];
    void main(){float x=length(w-cameraPosition),r=length(w.xz-sangO),s=sin(xoay),k=cos(xoay);vec2 p=mat2(k,s,-s,k)*(w.xz-lech)/o,f=max(fwidth(p),vec2(1e-4)),q=abs(fract(p*.5)-.5)*2.-.5,h=clamp(q*2./f*.5,-1.,1.);float m=.5+.5*h.x*h.y;m=mix(m,.5,smoothstep(.35,1.1,max(f.x,f.y)));vec3 c=mix(a,b,m);vec2 e=abs(fract(p)-.5);c*=1.-ke*smoothstep(1.5,.2,min(e.x/f.x,e.y/f.y))*smoothstep(.5,.1,max(f.x,f.y));c*=.96+.08*texture2D(N,w.xz*.23).r;vec2 iq=floor(p+.5),vq=p*.37+fract(sin(iq*mat2(12.9,78.2,39.3,11.1))*437.5);float cao=texture2D(N,vq).r*.55+texture2D(N,vq*2.7).g*.3+texture2D(N,vq*7.1).b*.15,gd=(texture2D(N,vq+vec2(.004,.003)).r-texture2D(N,vq).r)*5.+(texture2D(N,vq*2.7+vec2(.006,.004)).g-texture2D(N,vq*2.7).g)*2.4;c*=1.+van*((cao-.45)*1.3+gd);c*=1.+loang*(fract(sin(dot(iq,vec2(41.3,17.7)))*813.1)-.5);
      vec3 L=vec3(mix(sangRia,sangTam,exp(-r*r/(sangBk*sangBk))))*nen,G=vec3(0.),E=normalize(cameraPosition-w);for(int i=0;i<${nD};i++){vec3 d=dP[i]-w;float q=dot(d,d)/(dB[i]*dB[i]),z=1./(1.+q*2.4+q*q*3.);vec3 l=normalize(d);L+=dM[i]*(.35+.65*max(0.,l.y))*z*hat;G+=dM[i]*pow(max(0.,normalize(l+E).y),24.)*z;}
      c=c*L+G*bong*.12*(1.+van*(gd*3.+(cao-.45)*2.));c=mix(c,suong*nen,smoothstep(gan,xa,x));gl_FragColor=vec4(c,1.);}` }), scene, -5), nenC = kho.luoi(new T.SphereGeometry(690, 24, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { d: { value: V() }, t: { value: V() }, nen: kho.nen }, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;uniform vec3 d,t;uniform float nen;void main(){gl_FragColor=vec4(mix(d,t,smoothstep(0.,.45,normalize(p).y))*nen,1.);}' }), scene, -10);
  caro.visible = nenC.visible = false; const dl = []; scene.traverse(o => { if (o.isDirectionalLight || o.isHemisphereLight) dl.push([o, o.intensity, o.color.clone()]); }); let canhDang = null;
  /** Đổi cảnh: null = sàn cũ (đất chiều hoặc đá tối), hoặc bảng số như CANH0. */
  function datCanh(k) { if (k === canhDang) return; canhDang = k; caro.visible = nenC.visible = !!k; kho.dat.visible = kho.troi.visible = !k; const q = { ...CANH0, ...(k || {}) }; for (const n in uC) if (n in CANH0) { const v = q[n]; if (Array.isArray(v)) uC[n].value.set(...v); else uC[n].value = v; } nenC.material.uniforms.d.value.set(...q.troiDuoi); nenC.material.uniforms.t.value.set(...q.troiTren); kho.hq.quang.value = q.quang; kho.hq.nguong.value = q.nguong; kho.hq.vien.value = q.vien; for (const [o, i, m] of dl) { o.intensity = i * q.den; if (k) o.color.setRGB(...q.denMau); else o.color.copy(m); } }
  const san = { dauKhung: [], sauDang: [], T, W, kho, scene, camera, st, ng, dich, cho, veCho, noTai, sang, rung: V(), hau: { mo: 0, sac: .0004 }, toi: 0 };
  const chieu = CHIEU.map(C => ({ C, m: C.dung(san), t: -1, c: null })); chieu.forEach(q => q.m.an?.());
  /** Nạp thêm chiêu lúc đang chạy. Trả về số thứ tự. */
  const them = C => { chieu.push({ C, m: C.dung(san), t: -1, c: null }); chieu.at(-1).m.an?.(); return chieu.length - 1; };
  /** Bật chế độ soi mẫu của một chiêu: chỗ đứng địch và máy quay lấy từ C.mau. null = chơi thường. */
  let mauDang = null, canhGoc = null; const datMau = C => { if (canhGoc) { datCanh(canhGoc); canhGoc = null; } mauDang = C?.mau || null; if (mauDang?.canh) { canhGoc = C.canh; datCanh({ ...C.canh, ...mauDang.canh }); } dich.forEach((e, i) => { const p = mauDang ? mauDang.dich?.[i] : null; e.x0 ??= [e.x, e.z]; e.tat = !!mauDang && !p; [e.x, e.z] = p || e.x0; }); nhuomNguoi(ng, mauDang?.nguoi); for (const e of dich) nhuomNguoi(e.m, mauDang?.dichMau); };
  /** Nhuộm một màu cho hình nhân lúc soi mẫu, giữ đậm nhạt giữa các phần. */
  function nhuomNguoi(m, k) { m.root.traverse(o => { if (o.isMesh) for (const v of [].concat(o.material)) { if (!v.color) continue; v.userData.goc ??= v.color.clone(); const g = v.userData.goc, l = .55 + .9 * (g.r * .3 + g.g * .59 + g.b * .11); if (k) v.color.setRGB(k[0] * l, k[1] * l, k[2] * l); else v.color.copy(g); } }); }

  /** Địch trúng: r = { choang?, bang?, hat, goc, xa, cao, mau } với các mốc là giờ của sân (st.tt). Tên lớn không bay mà khuỵu gối. */
  san.trung = (e, r) => { if (e.tat) return; e.r = { xa: 4.6, cao: 1, mau: MAU.lam, ...r }; e.cho = true; e.lx = e.dx || 0; e.lz = e.dz || 0; e.ly = e.dy || 0; e.la = e.da || 0; e.moi = st.tt; };

  const tuDo = q => (mauDang && mauDang === q.C.mau && mauDang.tuDo) || q.C.tuDo;   // lúc soi mẫu, động tác có thể chạy dài hơn
  function raChieu(i) {
    const s = st.sau >= 0 ? chieu[st.sau] : null; if (!chieu[i] || (s && s.t >= 0 && s.t < tuDo(s))) return false;
    const q = chieu[i], c = { ox: st.x, oz: st.z, og: st.g, tx: 0, tz: 0, xa: 0 }; let n = 0; for (const e of dich) if (!e.tat && Math.hypot(e.x - st.x, e.z - st.z) < q.C.tam) { c.tx += e.x; c.tz += e.z; n++; }
    if (n) { c.tx /= n; c.tz /= n; if (Math.hypot(c.tx - st.x, c.tz - st.z) > .5) c.og = Math.atan2(c.tx - st.x, c.tz - st.z); } else { c.tx = st.x + 9 * Math.sin(st.g); c.tz = st.z + 9 * Math.cos(st.g); }
    if (mauDang?.dich_) { [c.tx, c.tz] = mauDang.dich_; c.og = Math.atan2(c.tx - st.x, c.tz - st.z); } c.mau = !!mauDang;
    c.xa = Math.hypot(c.tx - st.x, c.tz - st.z); c.luc = st.tt; st.g = c.og; st.toc = 0; st.sau = i; q.t = 0; q.c = c; q.m.bam(c); return true;
  }
  function buocDi(dt, dx = 0, dz = 0) {
    if (st.dung > 0) { st.dung -= dt; dt *= .08; } st.tt += dt;
    for (const q of chieu) if (q.t >= 0) { const c = q.t; q.t += dt; for (const k of q.C.khung || []) if (c < k && q.t >= k) st.dung = .065; if (q.t > q.C.het) { q.t = -1; q.m.an?.(); } }
    const s = st.sau >= 0 ? chieu[st.sau] : null, khoa = s && s.t >= 0 && s.t < tuDo(s), l = Math.hypot(dx, dz), m = khoa || !l ? 0 : 5.2; st.toc += (m - st.toc) * Math.min(1, dt * 12);
    if (m) { const h = Math.atan2(dx, dz) + st.may; let d = (h - st.g) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; st.g += d * Math.min(1, dt * 14); }
    if (!khoa && st.toc > .05) { st.x = kep(st.x + Math.sin(st.g) * st.toc * dt, -40, 40); st.z = kep(st.z + Math.cos(st.g) * st.toc * dt, -40, 34); st.buoc += st.toc * dt * 2.3; }
  }

  const DUNG = th => ({ cui: .10 + .03 * th, vaiP: [-.95, .2, 0], khuyuP: 1.0, vaiT: [-.7, .3, 0], khuyuT: 1.2, duiP: -.28, goiP: .35, duiT: .25, goiT: .25 });
  function dich_(e) {
    const { m, k, lon } = e, t = st.tt, g = m.root, r = e.r; let x = e.x, z = e.z, y = 0, rx = 0, ry = Math.atan2(st.x - e.x, st.z - e.z), ps = DUNG(Math.sin(t * 2 + e.g)), chay = 0, ra_ = 0; e.bang.visible = false; e.an = 0;
    if (r) {
      const t0 = Math.min(r.choang ?? 1e9, r.bang ?? 1e9, r.hut?.t ?? 1e9, r.hat), a = t - t0, h = t - r.hat, dx = Math.sin(r.goc), dz = Math.cos(r.goc);
      for (const p of r.chop || []) if (t > p) chay = Math.max(chay, Math.exp(-(t - p) * 3.2)); if (r.tanH != null) { ra_ = S(r.tanH, r.tanH + .8, t); chay = Math.max(chay, S(r.tanH - .5, r.tanH, t) * 1.2); }
      if (a >= 0) {
        ry = r.goc + PI; let lui = .7 * ra(a / .2) * (r.bang != null ? .3 : 1);
        if (h < 0) { const q = ra(a / .09), s = r.bang != null ? 0 : Math.sin(a * 48) * .05 * Math.exp(-a * 3); ps = { cui: -.42 * q + s, cuiDau: -.35 * q, van: s * 3 + (r.bang != null ? e.xoay * .4 : 0), vaiP: [-1.7 * q, .9, 0], khuyuP: r.bang != null ? .9 : 1.7, vaiT: [-1.7 * q, .9, 0], khuyuT: r.bang != null ? 1.2 : 1.7, duiP: -.45 * q, goiP: .5, duiT: .3, goiT: .5 }; }
        else if (lon) { const q = ra(h / .35), v = S(2.6, 3.2, h); lui += 1.2 * q; ps = { y: -.42 * q * (1 - v), cui: tron(.75 * q, .1, v), cuiDau: .5 * q * (1 - v), vaiP: [-.5, .5 * q, 0], khuyuP: .3, vaiT: [-.4, .6 * q, 0], khuyuT: .3, duiP: -1.25 * q * (1 - v), goiP: 1.9 * q * (1 - v), duiT: .25 * q * (1 - v), goiT: 1.5 * q * (1 - v) }; }
        else { const B = .78 * Math.sqrt(r.cao), q = kep(h / B), v = S(2.5, 3.1, h); lui += r.xa * (1 - (1 - q) ** 1.6) * (1 + .1 * e.xoay) + .5 * ra((h - B) / .4); y = Math.max(0, 4 * 1.05 * r.cao * q * (1 - q)) + (h > B ? .22 * Math.abs(Math.sin(Math.min(1, (h - B) / .26) * PI)) : 0);
          rx = -tron(0, PI / 2, S(0, .85, q)) * (1 - v); y += .16 * S(.6, 1, q) * (1 - v); const w = 1 - q; ps = { cui: tron(-.5, 0, q), van: e.xoay * w, vaiP: [-2.2 + .8 * q, .9, 0], khuyuP: .4, vaiT: [-1.9 + .5 * q, 1.1, 0], khuyuT: .5, duiP: -.7 * w, goiP: .8 * w + .1, duiT: -.2 * w, goiT: .9 * w + .1 }; if (v > 0) ps = { cui: .5 * (1 - v), vaiP: [-.95 * v, .2, 0], khuyuP: 1, vaiT: [-.7 * v, .3, 0], khuyuT: 1.2 }; }
        // bị hút: nhấc khỏi đất, xoay lộn, trôi nhanh dần vào tâm rồi mới bị hất ra
        if (r.hut) { const k = kep((t - r.hut.t) / (r.hat - r.hut.t)), q = k * k * .82 * (h > 0 ? 1 - ra(h / .5) : 1); x = tron(x, r.hut.x, q); z = tron(z, r.hut.z, q); if (h < 0) { lui = 0; y = (.25 + 1.1 * k + .12 * Math.sin(t * 9 + e.g)) * S(0, .25, a) * (lon ? .35 : 1); rx = -(.5 + .9 * k) * S(0, .3, a) * (lon ? .4 : 1); ry += e.xoay * k * 2; ps = { cui: -.5, van: Math.sin(t * 7 + e.g) * .4, vaiP: [-2.4, .9, 0], khuyuP: .5, vaiT: [-2.2, 1.1, 0], khuyuT: .6, duiP: -.6 + .3 * Math.sin(t * 11 + e.g), goiP: .8, duiT: .2 - .3 * Math.sin(t * 11 + e.g), goiT: .9 }; } }
        const tan = S(3.3, 3.9, h); lui *= 1 - tan; x += dx * lui; z += dz * lui; if (h > 4) e.r = null;
        if (r.tanH != null && t > r.tanH + .82) { x = e.x; z = e.z; y = rx = 0; ry = Math.atan2(st.x - x, st.z - z); ps = DUNG(0); ra_ = 1 - S(3.2, 3.9, h); chay = .7 * S(3.1, 3.4, h) * (1 - S(3.6, 4, h)); }
        e.an = ra_;
        if (r.bang != null && h < 0) { e.bang.visible = true; const q = ra(a / .16); e.bang.position.set(x, 0, z); e.bang.rotation.y = e.g; e.bang.scale.set(k * (.7 + .3 * q), k * q * 1.05, k * (.7 + .3 * q)); }
        for (const b0 of [r.choang, r.bang, r.hat]) { const b = t - (b0 ?? 1e9); if (b <= 0 || b >= .3) continue; P.set(x, y + 1.05 * k, z); hat(P, 1.5 * k, r.mau, .55 * (1 - b / .3) ** 2, 1); for (let u = 0; u < 7; u++) { const w = u * .9 + e.i, c = 1.5 * k * ra(b / .3); D.set(Math.cos(w) * Math.cos(w * 3), Math.sin(w), Math.cos(w) * Math.sin(w * 3)); Q.copy(P).addScaledVector(D, c); vet(V().copy(P).addScaledVector(D, c * .5), Q, .035 * k, MAU.trang, 1 - b / .3); } }
        if (r.tanH == null && h > (lon ? .1 : .9) && h < 2.5) for (let u = 0; u < 5; u++) { const w = t * 4.5 + u * 1.257, c = .34 * k; if (lon) P.set(x, 1.72 * k, z); else P.set(x + dx * 1.5, .75, z + dz * 1.5); P.x += Math.cos(w) * c; P.z += Math.sin(w) * c; hat(P, .055 * k, V(.75, .85, 1.4), 1.4 * S(2.5, 2.1, h) + .01); }
      }
    }
    // trúng chiêu mới khi đang nằm: trượt êm từ chỗ cũ chứ không nhảy hình
    const n = Math.exp(-(t - e.moi) * 9); if (n > .01 && r) { x += (e.lx) * n; z += (e.lz) * n; y += e.ly * n; rx += e.la * n; }
    if (r && ra_ > .01 && ra_ < 1 && t < r.tanH + 1.1) for (let i = 0; i < 30; i++) { const b = (t - r.tanH - .5 * bam_(i, e.i + 60)) / .75; if (b <= 0 || b >= 1) continue; const w = bam_(i, 61) * 6.283, l = bam_(i, e.i + 62) * 1.75 * k, c = Math.cos(rx), s = Math.sin(rx); P.set(x + Math.sin(ry) * l * s + .3 * k * Math.cos(w) * (1 + 2 * b), y + l * c + .15 + 1.5 * b * b, z + Math.cos(ry) * l * s + .3 * k * Math.sin(w) * (1 + 2 * b)); hat(P, .045 * k, r.mau, 2 * (1 - b)); }
    e.u.uChay.value = chay; e.u.uTan.value = ra_; if (r) e.u.uMau.value.copy(r.mau);
    e.dx = x - e.x; e.dz = z - e.z; e.dy = y; e.da = rx; g.position.set(x, y, z); g.rotation.set(rx, ry, 0); m.pose(ps);
  }

  function capNhat() {
    kho.dau(); nNo = 0; den.n = 0; for (const q of no) q.o.visible = q.l.visible = false; san.rung.set(0, 0, 0); san.hau.mo = 0; san.hau.sac = .0004; san.toi = 0; for (const f of san.dauKhung) f(); kho.xanh.value = 0; kho.denGo.intensity = kho.denTran.intensity = 0; kho.hau.tam.set(.5, .55);
    const ch = st.toc / 5.2, b = st.buoc, th = Math.sin(st.tt * 1.8);
    let ps = { cui: .05 + .16 * ch + .015 * th, vaiP: [tron(-.15, Math.sin(b) * .8, ch), .16, 0], khuyuP: .35 + .6 * ch, vaiT: [tron(-.15, -Math.sin(b) * .8, ch), .16, 0], khuyuT: .35 + .6 * ch, duiP: -Math.sin(b) * .75 * ch, goiP: (.3 + .6 * Math.max(0, Math.cos(b))) * ch, duiT: Math.sin(b) * .75 * ch, goiT: (.3 + .6 * Math.max(0, -Math.cos(b))) * ch }, y = 0, zt = 0;
    const s = st.sau >= 0 ? chieu[st.sau] : null; for (const q of chieu) if (q.t >= 0) q.m.ve(q.t, q.c);
    if (s && s.t >= 0 && s.t < tuDo(s) + .2) { const n = s.m.nguoi(s.t, s.c), k = s.t < tuDo(s) ? 1 : 1 - (s.t - tuDo(s)) / .2; y = (n.y || 0) * k; zt = n.z || 0; ps = s.t < tuDo(s) ? n.ps : tronDang(ps, n.ps, k); if (s.t < tuDo(s)) { cho(s.c, 0, 0, zt, P); st.x = P.x; st.z = P.z; } }
    ng.root.rotation.set(0, st.g, 0); ng.root.position.set(st.x, y, st.z); ng.pose(ps); ng.vay.rotation.x = .12 * ch + (y > .1 ? .25 : 0);
    ng.root.visible = !(mauDang?.anNguoi); dich.forEach(dich_); for (const e of dich) { e.m.root.visible = !e.tat; if (e.tat) e.bang.visible = false; } for (const f of san.sauDang) f(); kho.nen.value = 1 - .55 * san.toi; kho.hau.mo = san.hau.mo; kho.hau.sac = san.hau.sac;
    kho.datDen(7, st.x + 3, 14, st.z + 6, V(.80, .74, .80), .85 * (1 - .6 * san.toi) * (1 - .8 * kho.phong.value) * (canhDang ? 0 : 1), 30); W.rung.copy(san.rung);
    for (const [m, o] of bongDat) { const q = m.root.position, k = m.root.scale.x, h = 1 / (1 + q.y * .35); o.position.set(q.x, .045, q.z); o.scale.setScalar(.85 * k * h + .15 * q.y); } dich.forEach((e, i) => bongDat[i + 1][1].scale.multiplyScalar(1 - .98 * e.an)); kho.cuoi();
  }
  /** Trộn hai dáng, để dứt chiêu không giật. */
  function tronDang(a, b, k) { const o = {}; for (const n of new Set([...Object.keys(a), ...Object.keys(b)])) { const x = a[n], y = b[n]; o[n] = Array.isArray(x ?? y) ? [0, 1, 2].map(i => tron(x?.[i] || 0, y?.[i] || 0, k)) : tron(x || 0, y || 0, k); } return o; }
  san.tronDang = tronDang;

  function may() {
    if (mauDang) { const q = chieu.find(q => q.C.mau === mauDang), m = mauDang.may(q && q.t >= 0 ? q.t : 0); camera.up.set(0, 1, 0); if (camera.fov !== m.fov) { camera.fov = m.fov; camera.updateProjectionMatrix(); } camera.position.set(...m.p); camera.lookAt(...m.n); if (m.lan) camera.rotateZ(m.lan); if (mauDang.rung) camera.position.add(W.rung); return; }
    if (camera.fov !== fovChoi) { camera.fov = fovChoi; camera.updateProjectionMatrix(); } const s = st.sau >= 0 ? chieu[st.sau] : null, n = s && s.t >= 0 ? s.m.may(s.t) : {}, lg = n.toi || 0, og = s?.c?.og || 0, xa = st.xa + (n.xa || 0), cp = Math.cos(st.chuc), sp = Math.sin(st.chuc), p = ng.root.position, cao = 2.05 + p.y * .22 + (n.cao || 0), lx = Math.sin(og) * lg, lz = Math.cos(og) * lg;
    camera.up.set(0, 1, 0); D.set(-Math.sin(st.may) * cp, sp, -Math.cos(st.may) * cp); camera.position.set(p.x + lx, cao, p.z + lz).addScaledVector(D, xa); camera.position.y = Math.max(.4, camera.position.y); Q.set(p.x + lx, cao + .9 * cp, p.z + lz).addScaledVector(D, -4); camera.lookAt(Q); camera.position.add(W.rung);
  }
  function co(w, h) { W.co(w, h); fovChoi = w / h > 1.3 ? 56 : 74; camera.fov = fovChoi; camera.updateProjectionMatrix(); } let fovChoi = 56;
  /** Đưa mọi thứ về lúc chưa bấm gì, dùng khi chụp. */
  const dauLai = () => { Object.assign(st, { x: 0, z: 0, g: 0, toc: 0, tt: 0, dung: 0, sau: -1 }); for (const e of dich) Object.assign(e, { r: null, dx: 0, dz: 0, dy: 0, da: 0, moi: -9 }); for (const q of chieu) { q.t = -1; q.m.an?.(); } };
  const bien = () => { capNhat(); may(); camera.updateMatrixWorld(true); renderer.compile(scene, camera); };
  /** Kiểu sàn: 0 đất hoang chiều tà, 1 sàn đá tối. */
  const phong = (v, k = 1) => { kho.phong.value += (v - kho.phong.value) * k; };
  return { st, san, them, datCanh, datMau, phong, chieu, dich, raChieu, buocDi, ve() { capNhat(); may(); W.xuat(); }, co, dauLai, bien };
}
