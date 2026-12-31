// Thiên Âm Khánh, bản vào game: một cú liền mạch, máy xoay 360 độ nên mọi lớp là khối hoặc tự quay về máy. Bấm nút là trận mở dưới chân,
// khánh trồi lên trước mặt, người chơi nhảy gõ, ba đợt sóng âm quét hình quạt: choáng, hất tung, nổ.
import * as T from '../../vendor/three.module.js';
import { dung } from './chieu.js';

// ---- Số liệu chiêu, đơn vị giây và mét. Chỉnh cảm giác đánh ở đây.
export const CHIEU = { khanhLen: [.16, .62], nhay: .56, go: 1.02, dat: 1.42, tuDo: 1.75, khanhTan: [1.75, 2.4], het: 5.4, dot: [0, .24, .48], tocDo: 21, tam: 22, goc: 34 * Math.PI / 180, khungHinh: .07 };
const KH = { y: 4.7, z: 3.3, s: .31 }, NHAY = 3.0;

export function choi({ renderer }) {
  const W = dung({ renderer }), { scene, camera, kho } = W, { V, S, E, kep, tron, ra, MAU, hat, vet } = kho, C = CHIEU, PI = Math.PI;
  for (const o of scene.children) if (!o.isLight) o.visible = false;                    // cất hết đồ của bản chép phim
  for (const o of [kho.troi, kho.dat, kho.G1]) o.visible = true; scene.children.forEach(o => { if (o.geometry?.isInstancedBufferGeometry && o.renderOrder >= 30 && o.renderOrder <= 31 && o.renderOrder !== 30.5) o.visible = true; });
  scene.traverse(o => { if (o.isDirectionalLight) o.intensity = 2.9; if (o.isHemisphereLight) o.intensity = 2.1; }); camera.far = 900; const nho = (o, ...a) => { scene.add(o); return o; };
  const P = V(), Q = V(), D = V();
  let sinh = 9; const R = (a, b) => { sinh = (sinh * 16807) % 2147483647; return a + (b - a) * sinh / 2147483647; };

  // ---- Người
  const ng = kho.nguoiAo(0x3d7486, 0x2a3640); ng.root.scale.setScalar(.88); ng.root.rotation.order = 'YXZ';
  const chuy = new T.Group(), can = new T.Mesh(new T.CylinderGeometry(.032, .045, 2.0, 10), kho.vlChuy), cau = new T.Mesh(new T.IcosahedronGeometry(.23, 2), kho.vlChuy); can.position.y = .85; cau.position.y = 1.9; chuy.add(can, cau); ng.root.add(chuy);
  const dich = [[-2.3, 8], [.5, 8.9], [3, 7.8], [-4.2, 11.4], [-1.5, 12.3], [2, 11.8], [4.9, 11.9], [-3.4, 15.4], [4, 15.8], [.3, 16.6, 1.9]].map(([x, z, k = 1]) => {
    const m = kho.nguoiAo(k > 1 ? 0x4a2420 : 0x6d3029, 0x2e1c1a); m.root.scale.setScalar(.86 * k); m.root.rotation.order = 'YXZ'; return { m, x, z, k, g: R(0, 6), xoay: R(-.7, .7), trung: null, moc: 0 }; });

  const vlBong = kho.vl('float d=length(vUv-.5)*2.;o=vec4(0.,0.,0.,.62*pow(max(0.,1.-d),1.4));'), bongDat = [ng, ...dich.map(e => e.m)].map(m => [m, kho.luoi(kho.NAM, vlBong, scene, 1)]);   // bóng đổ dưới chân

  // ---- Khánh và phép
  const khanh = kho.taoKhanh(); khanh.scale.setScalar(KH.s); khanh.rotation.order = 'YXZ';
  { const [mat, long] = khanh.children; long.visible = false; for (const i of [4, 5, 8, 9]) khanh.children[i].visible = false; const sau = new T.Mesh(mat.geometry, mat.material); sau.rotation.y = PI; sau.renderOrder = 1; mat.scale.z = sau.scale.z = .62; khanh.add(sau); } kho.uK.nang.value = .22;   // hai mặt đều có sen, bỏ quai sau
  const go = kho.tamMay(kho.vlNang(), 20); go.material.uniforms.mau.value.set(.36, .52, 1.05);
  // Sóng âm: chỏm cầu nở ra từ người gõ, mép răng cưa. Là mặt cong thật nên nhìn bên hông hay từ trên đều ra hình.
  const chom = new T.SphereGeometry(1, 72, 26, 0, PI * 2, 0, C.goc).rotateX(PI / 2);
  const song = C.dot.map((_, i) => kho.luoi(chom, kho.vl(`float q=acos(clamp(vL.z,-1.,1.))/goc,g=atan(vL.y,vL.x)/6.2832;vec3 E=normalize(cameraPosition-vW),n=normalize(vN);float F=pow(1.-abs(dot(E,n)),2.);
    float a=texture2D(N,vec2(g*3.+g0,g0)).r-.5,b=texture2D(N,vec2(g*8.+g0,.7+.1*t)).a-.5;float bien=.93+.13*a+.07*b;if(q>bien+.07)discard;float day=.55+.9*smoothstep(.2,.7,texture2D(N,vec2(g*5.,g0+.3)).a);
    float x=(bien-q)/.022,x2=(bien-.075-q)/.03;float net=(exp(-x*x)+.16*exp(-abs(x)*.5))*day+exp(-x2*x2)*.35*(1.-day*.4);
    float soi=texture2D(N,vec2(g*10.+b*.5,q*.45-t*.3)).g,may=texture2D(N,vL.xy*1.3+t*.1).g;vec3 c=mix(vec3(.80,.86,1.15),vec3(.70,.55,1.12),.4)*net*1.15+vec3(.36,.36,1.)*(pow(soi,2.3)*.55*smoothstep(.15,1.,q)+pow(may,3.)*.35+.02)+vec3(.45,.50,1.1)*F*.42*(.4+soi);
    float gan=smoothstep(1.5,9.,length(cameraPosition-vW));o.rgb=c*mo*mix(.12,1.,gan);o.a=(net*.35+.05*soi)*mo*gan;`, { t: { value: 0 }, g0: { value: i * .43 + .1 }, goc: { value: C.goc }, mo: { value: 0 } }), scene, 26));
  // Vệt sóng hình quạt chạy trên đất: cho người chơi thấy rõ tầm và lúc trúng
  const quatDat = kho.luoi(kho.NAM, kho.vl(`vec2 p=(vUv-.5)*2.*L;float r=length(p),g=abs(atan(p.x,-p.y));float n=texture2D(N,vW.xz*.09).r,n2=texture2D(N,vW.xz*.23+t*.1).g;
    float q=smoothstep(goc,goc-.10,g+(n-.5)*.10)*smoothstep(1.5,4.,r)*smoothstep(tam,tam-5.,r);float s=0.,v=0.;
    vec3 dd=d;for(int i=0;i<3;i++){float a=i==0?dd.x:i==1?dd.y:dd.z;if(a<0.)continue;float x=a-r+(n-.5)*1.1;s+=exp(-x*x*3.5)*(1.-a/tam*.45);v+=step(0.,x)*exp(-x*.42)*(.25+1.3*pow(n2,2.2));}
    float bien=smoothstep(.022,.0,abs(g-goc+.03))*.5*bao;vec3 c=vec3(.45,.66,1.25)*s*.95+vec3(.12,.26,.72)*v*.62+vec3(.3,.42,1.)*bien*(.3+n);o.rgb=c*q*mo;o.a=min(.5,v*.22)*q*mo;`,
    { t: { value: 0 }, L: { value: 30 }, goc: { value: C.goc }, tam: { value: C.tam }, d: { value: V(-1, -1, -1) }, bao: { value: 0 }, mo: { value: 0 } }), scene, 4); quatDat.scale.set(30, 1, 30);
  const man = kho.luoi(new T.CylinderGeometry(1, 1, 1, 72, 1, true).translate(0, .5, 0), kho.vl(`float h=clamp(vUv.y,0.,.999);float a=texture2D(N,vec2(vUv.x*6.,h*.22-t*.35)).r,b=texture2D(N,vec2(vUv.x*17.,h*.3-t*.6)).g;float k=pow(1.-h,1.7)*smoothstep(.30,.75,a*.6+b*.55)+exp(-h*14.)*.6;o.rgb=smoothstep(1.,.8,h)*(vec3(.22,.40,1.05)*k+vec3(.5,.7,1.)*pow(b,3.)*(1.-h)*.5)*mo;`, { t: { value: 0 }, mo: { value: 0 } }), scene, 6);
  const loang = dich.map((e, i) => { const m = kho.vlNo(); m.uniforms.dat.value = 0; m.uniforms.g0.value = i * .37 + .2; return kho.luoi(kho.NAM, m, scene, 5); });
  const no = dich.map((e, i) => { const o = kho.tamMay(kho.vlNo(), 12 + i, true); o.geometry = new T.PlaneGeometry(2, 1.12).translate(0, .5, 0); o.material.uniforms.g0.value = i * .371; return { o, manh: Array.from({ length: e.k > 1 ? 34 : 16 }, () => ({ a: R(0, 6.28), c: R(.15, 1), v: R(.6, 1.7), t: R(.5, 1), w: R(.6, 1.5) })) }; });
  const bui = Array.from({ length: 110 }, () => ({ a: R(0, 6.28), b: R(.3, 3), v: R(.4, 1.3), g: R(0, 1), c: R(.012, .03) }));

  // ---- Trạng thái: người chơi đi lại, chiêu chạy theo đồng hồ riêng từ lúc bấm
  const st = { x: 0, z: 0, g: 0, toc: 0, buoc: 0, t: -1, ox: 0, oz: 0, og: 0, may: -.32, chuc: .24, xa: 9, tt: 0 };
  const cho = (x, y, z, o = P) => { const c = Math.cos(st.og), s = Math.sin(st.og); return o.set(st.ox + x * c + z * s, y, st.oz - x * s + z * c); };
  const veCho = (x, z) => { const dx = x - st.ox, dz = z - st.oz, c = Math.cos(st.og), s = Math.sin(st.og); return [dx * c - dz * s, dx * s + dz * c]; };
  function ra_() {                                                                      // bấm nút
    if (st.t >= 0 && st.t < C.tuDo) return false;
    let nx = 0, nz = 0; for (const e of dich) { const dx = e.x - st.x, dz = e.z - st.z, l = Math.hypot(dx, dz); if (l < C.tam && l > .1) { nx += dx / l; nz += dz / l; } }   // tự quay về phía đám địch trong tầm; máy quay đứng yên
    st.t = 0; if (nx || nz) st.g = Math.atan2(nx, nz); st.og = st.g; st.ox = st.x; st.oz = st.z; st.toc = 0;
    for (const e of dich) { const [x, z] = veCho(e.x, e.z), r = Math.hypot(x, z); e.trung = z > 0 && r < C.tam && Math.abs(Math.atan2(x, z)) < C.goc ? C.go + Math.max(0, r - KH.z) / C.tocDo : null; e.moc = Math.atan2(x, z) + st.og; }
    return true;
  }
  /** Khựng một nhịp đúng lúc gõ để đòn có lực. */
  const nen = t => t < C.go ? t : t < C.go + C.khungHinh ? C.go + (t - C.go) * .08 : t - C.khungHinh * .92;

  function buocDi(dt, dx, dz) {
    st.tt += dt; if (st.t >= 0) { st.t += dt; if (nen(st.t) > C.het) st.t = -1; }
    const khoa = st.t >= 0 && st.t < C.tuDo, l = Math.hypot(dx, dz), m = khoa || !l ? 0 : 5.2; st.toc += (m - st.toc) * Math.min(1, dt * 12);
    if (m) { const h = Math.atan2(dx, dz) + st.may; let d = (h - st.g) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; st.g += d * Math.min(1, dt * 14); }
    if (!khoa && st.toc > .05) { st.x = kep(st.x + Math.sin(st.g) * st.toc * dt, -40, 40); st.z = kep(st.z + Math.cos(st.g) * st.toc * dt, -40, 34); st.buoc += st.toc * dt * 2.3; }
  }

  function dich_(e, i, t) {
    const { m, k } = e, r = m.root, a = e.trung == null ? -1 : t - e.trung, lon = k > 1; r.position.set(e.x, 0, e.z); r.rotation.set(0, Math.atan2(st.x - e.x, st.z - e.z), 0);
    const th = Math.sin(st.tt * 2 + e.g); let ps = { cui: .10 + .03 * th, vaiP: [-.95, .2, 0], khuyuP: 1.0, vaiT: [-.7, .3, 0], khuyuT: 1.2, duiP: -.28, goiP: .35, duiT: .25, goiT: .25 };
    if (a >= 0) {
      const d1 = C.dot[1], d2 = C.dot[2], dx = Math.sin(e.moc), dz = Math.cos(e.moc); let lui = .7 * ra(a / .2), cao = 0;
      r.rotation.y = e.moc + PI;
      if (a < d1 || (lon && a < d2)) { const s = Math.sin(a * 48) * .05 * Math.exp(-a * 3), q = ra(a / .09); ps = { cui: -.42 * q + s, cuiDau: -.35 * q, van: s * 3, vaiP: [-1.7 * q, .9, 0], khuyuP: 1.7, vaiT: [-1.7 * q, .9, 0], khuyuT: 1.7, duiP: -.45 * q, goiP: .5, duiT: .3, goiT: .5 }; if (lon && a > d1) lui += .9 * ra((a - d1) / .2); }   // choáng, ôm đầu
      else if (lon) { const q = ra((a - d2) / .35), v = S(2.6, 3.2, a); lui = 1.6 + 1.2 * q; ps = { y: -.42 * q * (1 - v), cui: tron(.75 * q, .1, v), cuiDau: .5 * q * (1 - v), vaiP: [-.5, .5 * q, 0], khuyuP: .3, vaiT: [-.4, .6 * q, 0], khuyuT: .3, duiP: -1.25 * q * (1 - v), goiP: 1.9 * q * (1 - v), duiT: .25 * q * (1 - v), goiT: 1.5 * q * (1 - v) }; }   // tên lớn khuỵu gối
      else { const b = a - d1, B = .78, q = kep(b / B), v = S(2.5, 3.1, a); lui = .7 + 4.6 * (1 - (1 - q) ** 1.6) * (1 + .1 * e.xoay) + .5 * ra((b - B) / .4); cao = Math.max(0, 5.4 * b * (1 - b / B)) + (b > B ? .22 * Math.abs(Math.sin(Math.min(1, (b - B) / .26) * PI)) : 0);
        r.rotation.x = -tron(0, PI / 2, S(0, .85, q)) * (1 - v); cao += .16 * S(.6, 1, q) * (1 - v); const w = 1 - q; ps = { cui: tron(-.5, 0, q) , van: e.xoay * w, vaiP: [-2.2 + .8 * q, .9, 0], khuyuP: .4, vaiT: [-1.9 + .5 * q, 1.1, 0], khuyuT: .5, duiP: -.7 * w, goiP: .8 * w + .1, duiT: -.2 * w, goiT: .9 * w + .1 }; if (v > 0) ps = { cui: .5 * (1 - v), vaiP: [-.95 * v, .2, 0], khuyuP: 1, vaiT: [-.7 * v, .3, 0], khuyuT: 1.2 }; }   // hất tung rồi ngã
      const tan = S(3.4, 4.0, a); lui *= 1 - tan; r.position.x += dx * lui; r.position.z += dz * lui; r.position.y = cao;
      // chớp ở người đúng lúc từng đợt tới, sao choáng quay trên đầu
      C.dot.forEach((d, j) => { const b = a - d; if (b > 0 && b < .3 && (j < 2 || lon)) { P.copy(r.position); P.y += 1.05 * k; hat(P, 1.5 * k, V(.45, .62, 1.2), .8 * (1 - b / .3) ** 2, 1); for (let u = 0; u < 7; u++) { const w = u * .9 + i, c = 1.5 * k * ra(b / .3); D.set(Math.cos(w), Math.sin(w), 0); Q.copy(P).addScaledVector(D, c); vet(P.clone().addScaledVector(D, c * .5), Q, .035 * k, MAU.trang, 1 - b / .3); } } });
      if (a > (lon ? d2 : 1.1) && a < 2.7) for (let u = 0; u < 5; u++) { const w = st.tt * 4.5 + u * 1.257, c = .34 * k; D.set(Math.cos(w) * c, 0, Math.sin(w) * c); if (lon) { P.copy(r.position); P.y += 1.72 * k; } else { P.copy(r.position); P.x += dx * 1.5; P.z += dz * 1.5; P.y = .75; } P.add(D); hat(P, .055 * k, V(.75, .85, 1.4), 1.4 * S(2.7, 2.3, a) + .01); }
    }
    m.pose(ps);
    // nổ ở đợt ba
    const { o, manh } = no[i], b = a - C.dot[2], L = lon ? .95 : .62, z = b / L; const lg = loang[i]; o.visible = lg.visible = a > 0 && b > 0 && z < 1.3; if (!o.visible) return;
    const u = o.material.uniforms, w = lon ? 4.4 : 2.7, ox = e.x + Math.sin(e.moc) * (lon ? 2.6 : 2.6), oz = e.z + Math.cos(e.moc) * 2.6; o.position.set(ox, 0, oz); o.scale.set(w, w * 1.7 * tron(.6, 1, ra(z * 2)), 1);
    u.t.value = b * 1.1; u.no_.value = tron(.25, .92, ra(b / .16)); u.nguoi.value = S(.12, .7, z); u.tan_.value = tron(-.35, .75, S(.25, 1.25, z)); u.mo.value = 1 - S(.8, 1.28, z);
    { const v = lg.material.uniforms; for (const k of ['t', 'no_', 'nguoi', 'tan_']) v[k].value = u[k].value; v.mo.value = u.mo.value * .9; lg.position.set(ox, .07, oz); lg.scale.set(w * 1.15, 1, w * 1.15); }
    const s = Math.exp(-b * 6); P.set(ox, .8, oz); hat(P, w * 1.9, V(.05, .34, .45), .5 * s, 1); if (i % 2 === 0 || lon) kho.datDen(1 + (i % 6), ox, 1.2, oz, V(.5, 2.3, 3.0), 1.2 * s, w * 1.5);
    for (const q of manh) { const c = b / (L * q.t); if (c >= 1) continue; const l = w * q.v * (.2 + 1.2 * ra(c)), hz = Math.sqrt(1 - q.c * q.c * .8); D.set(Math.cos(q.a) * hz, q.c, Math.sin(q.a) * hz); P.set(ox, .2, oz).addScaledVector(D, l); P.y -= w * .7 * c * c; if (P.y < .04) continue; Q.copy(P).addScaledVector(D, w * .16 * (1.2 - c)); vet(P, Q, .022 * w * q.w, MAU.ngoc, 1.1 * (1 - c * c)); }
  }

  function capNhat() {
    kho.dau(); const t = st.t < 0 ? -1 : nen(st.t), co = t >= 0, r = ng.root; W.rung.set(0, 0, 0); kho.xanh.value = 0; kho.denGo.intensity = kho.denTran.intensity = 0;
    kho.hau.sac = .0004; kho.hau.mo = 0; kho.hau.tam.set(.5, .55);
    P.set(ng.root.position.x + 3, 14, ng.root.position.z + 6); kho.datDen(7, P.x, P.y, P.z, V(.80, .74, .80), .85, 30);
    // người chơi
    let y = 0, zt = 0, ps; const ch = st.toc / 5.2, b = st.buoc, th = Math.sin(st.tt * 1.8);
    ps = { cui: .05 + .16 * ch + .015 * th, vaiP: [tron(-.15, Math.sin(b) * .8, ch), .16, 0], khuyuP: .35 + .6 * ch, vaiT: [tron(-.15, -Math.sin(b) * .8, ch), .16, 0], khuyuT: .35 + .6 * ch, duiP: -Math.sin(b) * .75 * ch, goiP: (.3 + .6 * Math.max(0, Math.cos(b))) * ch, duiT: Math.sin(b) * .75 * ch, goiT: (.3 + .6 * Math.max(0, -Math.cos(b))) * ch };
    chuy.visible = false;
    if (co && t < C.tuDo + .15) {
      const goi = S(0, .22, t), nh = kep((t - C.nhay) / (C.go - C.nhay)), roi = kep((t - C.go - .06) / (C.dat - C.go - .06)), len = t >= C.nhay; y = len ? NHAY * (1 - (1 - nh) ** 2.2) * (1 - roi ** 2) : 0; zt = len ? .85 * nh * (1 - roi * .5) : 0;
      const vg = S(C.go - .11, C.go + .02, t), nhun = E(C.nhay - .14, C.nhay - .04, C.nhay, C.nhay + .06, t) + E(C.dat - .02, C.dat + .05, C.dat + .12, C.tuDo + .1, t), ve = S(C.dat, C.tuDo + .1, t);
      if (!len) ps = { y: -.24 * nhun, cui: .05 - .12 * goi + .45 * nhun, cuiDau: -.12 * goi, vaiP: [tron(-.15, -2.0, goi), .55 * goi + .1, 0], khuyuP: .35, vaiT: [tron(-.15, -2.0, goi), .55 * goi + .1, 0], khuyuT: .35, duiP: -.5 * nhun, goiP: 1.0 * nhun, duiT: -.5 * nhun, goiT: 1.0 * nhun };
      else ps = { y: -.24 * nhun, cui: tron(tron(-.45, .62, vg), .05, ve) + .3 * nhun, vaiP: [tron(tron(-2.95, -1.25, vg), -.15, ve), .1, 0], khuyuP: tron(.5, .2, vg), vaiT: [tron(tron(-2.95, -1.25, vg), -.15, ve), .1, 0], khuyuT: tron(.5, .2, vg), duiP: tron(-.9, .3, vg) * (1 - roi) - .5 * nhun, goiP: tron(1.5, .7, vg) * (1 - roi) + nhun, duiT: tron(.35, .1, vg) * (1 - roi) - .5 * nhun, goiT: tron(1.2, .8, vg) * (1 - roi) + nhun };
      chuy.visible = t > C.nhay - .12 && t < C.dat + .05; if (chuy.visible) { const k = S(C.nhay - .12, C.nhay + .08, t) * (1 - S(C.dat - .1, C.dat + .05, t)); chuy.scale.setScalar(Math.max(.01, k)); chuy.rotation.x = tron(-1.05, 1.32, vg); chuy.position.set(0, tron(2.05, 1.35, vg), tron(-.05, .62, vg)); }
    }
    r.rotation.set(0, st.g, 0); if (co && t < C.tuDo) { cho(0, y, zt); r.position.copy(P); if (t > C.dat) { st.x = P.x; st.z = P.z; } } else r.position.set(st.x, 0, st.z);
    if (co && t >= C.tuDo && !st.xong) { st.xong = 1; } ng.pose(ps); ng.vay.rotation.x = .12 * ch + (y > .1 ? .25 : 0);

    // trận dưới chân
    const G = kho.G1, tr = co ? S(0, .3, t) * (1 - S(1.7, 2.35, t)) : 0; G.visible = man.visible = tr > 0; if (G.visible) {
      cho(0, 0, 0); G.position.copy(P); G.rotation.y = st.og + PI; G.scale.setScalar(.72 * tron(.55, 1, ra(t / .3))); const u = kho.tran.material.uniforms; u.t.value = t * 1.6; u.mo.value = 1.35 * tr; u.mo_.value = tron(1.05, -.02, S(0, .34, t)); u.suongMo.value = .75 * tr; u.xong.value = 1; kho.tran.rotation.y = -t * .5;
      kho.chan.forEach((q, i) => { const v = q.o.material.uniforms; v.g.value = t * 3 * (i % 2 ? 1 : -1) + i; v.mo.value = tr * q.q; });
      const a = t - C.khanhLen[0], l = kho.lua.material.uniforms; kho.lua.visible = a > 0; if (a > 0) { l.t.value = a * 1.1; l.Rn.value = tron(.12, .7, ra(a / .5)); l.Rt.value = tron(0, .5, S(.2, .6, a)); l.khoi.value = tron(.9, .25, S(.15, .5, a)); l.soi.value = 1.1; l.tile.value = 1.15; l.mo.value = tr * .9; l.mau.value.set(.30, .58, 1.2); }
      cho(0, .9, 0); kho.datDen(0, P.x, P.y, P.z, V(.5, .8, 2.0), 1.1 * tr, 3.4); kho.denTran.position.copy(P); kho.denTran.intensity = 2.4 * tr; man.position.set(st.ox, .03, st.oz); man.scale.set(3.55, 1.5, 3.55); man.material.uniforms.t.value = t; man.material.uniforms.mo.value = tr * (.55 + .5 * S(.2, .6, t) * (1 - S(.7, 1.3, t)));
      for (const q of bui) { const k = (q.g + t * q.v) % 1; cho(q.b * Math.cos(q.a + t), .1 + 2.4 * k * q.v, q.b * Math.sin(q.a + t)); hat(P, q.c, q.g < .5 ? MAU.trang : MAU.lam, 1.5 * Math.sin(k * PI) * tr); } }

    // khánh
    const k0 = co ? ra((t - C.khanhLen[0]) / (C.khanhLen[1] - C.khanhLen[0])) : 0, k1 = co ? S(...C.khanhTan, t) : 1; khanh.visible = co && k0 > 0 && k1 < 1; if (khanh.visible) {
      const a = t - C.go; cho(0, tron(-1.2, KH.y, k0) + 1.4 * k1 * k1, KH.z); khanh.position.copy(P); khanh.rotation.set(a > 0 ? .20 * Math.exp(-a * 4) * Math.cos(a * 19) : .7 * (1 - k0), st.og + PI + 1.4 * (1 - k0), 0); khanh.scale.setScalar(KH.s * tron(.35, 1, k0)); kho.uK.hien.value = S(0, .35, k0) * (1 - k1); kho.uK.go.value = a > 0 ? Math.exp(-a * 3) : .25 * S(.6, 1, k0); kho.uK.sang.value = 1.25; }
    // cú gõ
    { const a = t - C.go, u = go.material.uniforms; go.visible = co && a > 0 && a < .75; if (go.visible) { cho(0, KH.y, KH.z); D.copy(camera.position).sub(P).normalize(); go.position.copy(P).addScaledVector(D, 1.1); go.scale.setScalar(4.6); u.t.value = a * 1.3 + .3; u.Rn.value = tron(.22, .86, ra(a / .28)); u.Rt.value = tron(.001, .55, S(.08, .4, a)); u.ho.value = 1; u.ria.value = .3; u.khoi.value = tron(.9, .3, S(.05, .3, a)); u.day.value = tron(.55, 0, S(.02, .22, a)); u.soi.value = tron(.6, 1.9, S(.03, .2, a)); u.mem.value = tron(1.4, .5, S(0, .2, a)); u.tile.value = 2; u.mo.value = .95 * (1 - S(.3, .74, a)); hat(P, 4, MAU.trang, .35 * Math.exp(-a * 14), 1); kho.denGo.position.copy(P); kho.denGo.intensity = 34 * Math.exp(-a * 7); }
      if (co && a > 0) { const s = Math.exp(-a * 6.5); W.rung.set(.10 * s * Math.sin(a * 71), .09 * s * Math.cos(a * 58), 0); kho.hau.mo = .055 * Math.exp(-a * 9); } }
    // ba đợt sóng
    const dd = quatDat.material.uniforms; quatDat.visible = co && t < 3; let i3 = [-1, -1, -1];
    song.forEach((o, i) => { const a = t - C.go - C.dot[i], d = a * C.tocDo, x = d / (C.tam - KH.z); o.visible = co && a > 0 && x < 1; if (co && a > 0) i3[i] = Math.min(60, KH.z + d); if (!o.visible) return; const u = o.material.uniforms, Rv = KH.z + d; cho(0, tron(KH.y, 1.0, S(0, .55, x)), 0); o.position.copy(P); o.rotation.y = st.og; o.scale.set(Rv, Rv * tron(.95, .42, S(0, .7, x)), Rv); u.t.value = t * 1.2; u.mo.value = (i === 2 ? 1.2 : .95) * S(0, .05, x) * (1 - S(.7, 1, x));
      for (let j = 0; j < 26; j++) { const h0 = Math.sin(j * 127.1 + i * 31.7 + Math.floor(d * 1.3) * 7.7) * 43758.5, h1 = h0 - Math.floor(h0), g = ((j + h1) / 26 - .5) * 2 * C.goc, rr = KH.z + d - h1 * .8, h = .12 + 1.1 * h1 ** 3; cho(Math.sin(g) * rr, .04, Math.cos(g) * rr); cho(Math.sin(g) * (rr + .5 + h1), h, Math.cos(g) * (rr + .5 + h1), Q); vet(P, Q, .035, j % 3 ? MAU.lam : MAU.trang, .75 * (1 - x)); P.y = .25; if (j % 2) hat(P, 1.1, V(.16, .18, .42), .5 * (1 - x), 1); } });
    if (quatDat.visible) { dd.d.value.set(...i3); dd.t.value = t; dd.bao.value = S(.12, .4, t) * (1 - S(C.go, C.go + .5, t)); dd.mo.value = 1 - S(2.3, 3, t); quatDat.position.set(st.ox, .06, st.oz); quatDat.rotation.y = st.og; }
    dich.forEach((e, i) => dich_(e, i, co ? t : -1));
    for (const [m, o] of bongDat) { const q = m.root.position, k = m.root.scale.x, h = 1 / (1 + q.y * .35); o.position.set(q.x, .045, q.z); o.scale.setScalar(.85 * k * h + .15 * q.y); } kho.cuoi();
  }

  /** Máy sau lưng: lùi nhẹ khi tụ lực, chúi vào lúc gõ, không bay theo hết cú nhảy để vẫn thấy địch. */
  function may() {
    const t = st.t < 0 ? -1 : nen(st.t), tu = t >= 0 ? E(0, .5, C.go - .04, C.go + .12, t) : 0, dam = t >= C.go ? Math.exp(-(t - C.go) * 5) : 0, xa = st.xa + .9 * tu - .5 * dam, cp = Math.cos(st.chuc), sp = Math.sin(st.chuc), p = ng.root.position, cao = 2.05 + p.y * .22;
    camera.up.set(0, 1, 0); D.set(-Math.sin(st.may) * cp, sp, -Math.cos(st.may) * cp); camera.position.set(p.x, cao, p.z).addScaledVector(D, xa); camera.position.y = Math.max(.4, camera.position.y); const lg = t >= 0 ? 3.6 * S(.25, .9, t) * (1 - S(2.6, 3.6, t)) : 0, lx = Math.sin(st.og) * lg, lz = Math.cos(st.og) * lg; camera.position.x += lx; camera.position.z += lz; Q.set(p.x + lx, cao + .9 * cp, p.z).addScaledVector(D, -4); camera.lookAt(Q); camera.position.add(W.rung);
  }
  function co_(w, h) { W.co(w, h); camera.fov = w / h > 1.3 ? 56 : 74; camera.updateProjectionMatrix(); }
  return { st, ra: ra_, buocDi, ve() { capNhat(); may(); W.xuat(); }, co: co_, dich, C };
}
