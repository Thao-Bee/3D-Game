// Chiêu 1. Thiên Âm Khánh: già, nặng, một tiếng là đủ. Trận mở dưới chân, khánh trồi lên, người chơi nhảy gõ,
// ba đợt sóng âm quét hình quạt: choáng, hất tung, nổ.
import * as T from '../../vendor/three.module.js';
import { bam_ } from './san.js';
// ---- Số liệu chiêu, đơn vị giây và mét. Chỉnh cảm giác đánh ở đây.
const C = { khanhLen: [.16, .62], nhay: .56, go: 1.02, dat: 1.42, tuDo: 1.75, khanhTan: [1.75, 2.4], het: 5.4, dot: [0, .24, .48], tocDo: 21, tam: 22, goc: 34 * Math.PI / 180, khungHinh: .07 };
const KH = { y: 4.7, z: 3.3, s: .31 }, NHAY = 3.0, PI = Math.PI;
export default { ten: 'Thiên Âm Khánh', tuDo: C.tuDo, het: 3.2, tam: C.tam, khung: [C.go], dung };
function dung(san) {
  const { kho, scene, camera, ng, dich, cho: CH } = san, { V, S, E, kep, tron, ra, MAU, hat, vet } = kho, P = V(), Q = V(), D = V(), NGOC = V(.10, 1.05, 1.20);
  const chuy = new T.Group(), can = new T.Mesh(new T.CylinderGeometry(.032, .045, 2.0, 10), kho.vlChuy), cau = new T.Mesh(new T.IcosahedronGeometry(.23, 2), kho.vlChuy); can.position.y = .85; cau.position.y = 1.9; chuy.add(can, cau); ng.root.add(chuy);
  const khanh = kho.taoKhanh(); khanh.scale.setScalar(KH.s); khanh.rotation.order = 'YXZ';
  { const [mat, long] = khanh.children; long.visible = false; for (const i of [4, 5, 8, 9]) khanh.children[i].visible = false; const sau = new T.Mesh(mat.geometry, mat.material); sau.rotation.y = PI; sau.renderOrder = 1; mat.scale.z = sau.scale.z = .62; khanh.add(sau); }
  const go = kho.tamMay(kho.vlNang(), 20); go.material.uniforms.mau.value.set(.36, .52, 1.05);
  const chom = new T.SphereGeometry(1, 72, 26, 0, PI * 2, 0, C.goc).rotateX(PI / 2);
  const song = C.dot.map((_, i) => kho.luoi(chom, kho.vl(`float q=acos(clamp(vL.z,-1.,1.))/goc,g=atan(vL.y,vL.x)/6.2832;vec3 E=normalize(cameraPosition-vW),n=normalize(vN);float F=pow(1.-abs(dot(E,n)),2.);
    float a=texture2D(N,vec2(g*3.+g0,g0)).r-.5,b=texture2D(N,vec2(g*8.+g0,.7+.1*t)).a-.5;float bien=.93+.13*a+.07*b;if(q>bien+.07)discard;float day=.55+.9*smoothstep(.2,.7,texture2D(N,vec2(g*5.,g0+.3)).a);
    float x=(bien-q)/.022,x2=(bien-.075-q)/.03;float net=(exp(-x*x)+.16*exp(-abs(x)*.5))*day+exp(-x2*x2)*.35*(1.-day*.4);
    float soi=texture2D(N,vec2(g*10.+b*.5,q*.45-t*.3)).g,may=texture2D(N,vL.xy*1.3+t*.1).g;vec3 c=mix(vec3(.80,.86,1.15),vec3(.70,.55,1.12),.4)*net*1.15+vec3(.36,.36,1.)*(pow(soi,2.3)*.55*smoothstep(.15,1.,q)+pow(may,3.)*.35+.02)+vec3(.45,.50,1.1)*F*.42*(.4+soi);
    float gan=smoothstep(1.5,9.,length(cameraPosition-vW));o.rgb=c*mo*mix(.12,1.,gan);o.a=(net*.35+.05*soi)*mo*gan;`, { t: { value: 0 }, g0: { value: i * .43 + .1 }, goc: { value: C.goc }, mo: { value: 0 } }), scene, 26));
  const quatDat = kho.luoi(kho.NAM, kho.vl(`vec2 p=(vUv-.5)*2.*L;float r=length(p),g=abs(atan(p.x,-p.y));float n=texture2D(N,vW.xz*.09).r,n2=texture2D(N,vW.xz*.23+t*.1).g;
    float q=smoothstep(goc,goc-.10,g+(n-.5)*.10)*smoothstep(1.5,4.,r)*smoothstep(tam,tam-5.,r);float s=0.,v=0.;
    vec3 dd=d;for(int i=0;i<3;i++){float a=i==0?dd.x:i==1?dd.y:dd.z;if(a<0.)continue;float x=a-r+(n-.5)*1.1;s+=exp(-x*x*3.5)*(1.-a/tam*.45);v+=step(0.,x)*exp(-x*.42)*(.25+1.3*pow(n2,2.2));}
    float bien=smoothstep(.022,.0,abs(g-goc+.03))*.5*bao;vec3 c=vec3(.45,.66,1.25)*s*.95+vec3(.12,.26,.72)*v*.62+vec3(.3,.42,1.)*bien*(.3+n);o.rgb=c*q*mo;o.a=min(.5,v*.22)*q*mo;`,
    { t: { value: 0 }, L: { value: 30 }, goc: { value: C.goc }, tam: { value: C.tam }, d: { value: V(-1, -1, -1) }, bao: { value: 0 }, mo: { value: 0 } }), scene, 4); quatDat.scale.set(30, 1, 30);
  const man = kho.luoi(new T.CylinderGeometry(1, 1, 1, 72, 1, true).translate(0, .5, 0), kho.vl(`float h=clamp(vUv.y,0.,.999);float a=texture2D(N,vec2(vUv.x*6.,h*.22-t*.35)).r,b=texture2D(N,vec2(vUv.x*17.,h*.3-t*.6)).g;float k=pow(1.-h,1.7)*smoothstep(.30,.75,a*.6+b*.55)+exp(-h*14.)*.6;o.rgb=smoothstep(1.,.8,h)*(vec3(.22,.40,1.05)*k+vec3(.5,.7,1.)*pow(b,3.)*(1.-h)*.5)*mo;`, { t: { value: 0 }, mo: { value: 0 } }), scene, 6);
  const bui = Array.from({ length: 110 }, (_, i) => ({ a: 6.28 * bam_(i, 1), b: .3 + 2.7 * bam_(i, 2), v: .4 + .9 * bam_(i, 3), g: bam_(i, 4), c: .012 + .018 * bam_(i, 5) }));
  const an = () => { for (const o of [chuy, khanh, go, quatDat, man, kho.G1, ...song]) o.visible = false; };
  return { an,
    bam(c) { c.no = []; for (const e of dich) { const [x, z] = san.veCho(c, e.x, e.z), r = Math.hypot(x, z); if (z <= 0 || r > C.tam || Math.abs(Math.atan2(x, z)) > C.goc) continue; const h = c.luc + C.go + Math.max(0, r - KH.z) / C.tocDo, g = Math.atan2(x, z) + c.og; san.trung(e, { choang: h, hat: h + C.dot[e.lon ? 2 : 1], goc: g, mau: V(.45, .62, 1.2) }); c.no.push({ x: e.x + Math.sin(g) * 2.6, z: e.z + Math.cos(g) * 2.6, t: h - c.luc + C.dot[2], w: e.lon ? 4.4 : 2.7, L: e.lon ? .95 : .62, i: e.i }); } },
    may: t => ({ xa: .9 * E(0, .5, C.go - .04, C.go + .12, t) - (t > C.go ? .5 * Math.exp(-(t - C.go) * 5) : 0), toi: 3.6 * S(.25, .9, t) * (1 - S(2.3, 3.1, t)) }),
    nguoi(t) {
      const goi = S(0, .22, t), nh = kep((t - C.nhay) / (C.go - C.nhay)), roi = kep((t - C.go - .06) / (C.dat - C.go - .06)), len = t >= C.nhay; const y = len ? NHAY * (1 - (1 - nh) ** 2.2) * (1 - roi ** 2) : 0, zt = len ? .85 * nh * (1 - roi * .5) : 0;
      const vg = S(C.go - .11, C.go + .02, t), nhun = E(C.nhay - .14, C.nhay - .04, C.nhay, C.nhay + .06, t) + E(C.dat - .02, C.dat + .05, C.dat + .12, C.tuDo + .1, t), ve = S(C.dat, C.tuDo + .1, t);
      let ps; if (!len) ps = { y: -.24 * nhun, cui: .05 - .12 * goi + .45 * nhun, cuiDau: -.12 * goi, vaiP: [tron(-.15, -2.0, goi), .55 * goi + .1, 0], khuyuP: .35, vaiT: [tron(-.15, -2.0, goi), .55 * goi + .1, 0], khuyuT: .35, duiP: -.5 * nhun, goiP: 1.0 * nhun, duiT: -.5 * nhun, goiT: 1.0 * nhun };
      else ps = { y: -.24 * nhun, cui: tron(tron(-.45, .62, vg), .05, ve) + .3 * nhun, vaiP: [tron(tron(-2.95, -1.25, vg), -.15, ve), .1, 0], khuyuP: tron(.5, .2, vg), vaiT: [tron(tron(-2.95, -1.25, vg), -.15, ve), .1, 0], khuyuT: tron(.5, .2, vg), duiP: tron(-.9, .3, vg) * (1 - roi) - .5 * nhun, goiP: tron(1.5, .7, vg) * (1 - roi) + nhun, duiT: tron(.35, .1, vg) * (1 - roi) - .5 * nhun, goiT: tron(1.2, .8, vg) * (1 - roi) + nhun };
      return { ps, y, z: zt };
    },
    ve(t, c) {
      const cho = (x, y, z, o = P) => CH(c, x, y, z, o), co = true, vg = S(C.go - .11, C.go + .02, t);
      chuy.visible = t > C.nhay - .12 && t < C.dat + .05; if (chuy.visible) { const k = S(C.nhay - .12, C.nhay + .08, t) * (1 - S(C.dat - .1, C.dat + .05, t)); chuy.scale.setScalar(Math.max(.01, k)); chuy.rotation.x = tron(-1.05, 1.32, vg); chuy.position.set(0, tron(2.05, 1.35, vg), tron(-.05, .62, vg)); }
    // trận dưới chân
    const G = kho.G1, tr = co ? S(0, .3, t) * (1 - S(1.7, 2.35, t)) : 0; G.visible = man.visible = tr > 0; if (G.visible) {
      cho(0, 0, 0); G.position.copy(P); G.rotation.y = c.og + PI; G.scale.setScalar(.72 * tron(.55, 1, ra(t / .3))); const u = kho.tran.material.uniforms; u.t.value = t * 1.6; u.mo.value = 1.35 * tr; u.mo_.value = tron(1.05, -.02, S(0, .34, t)); u.suongMo.value = .75 * tr; u.xong.value = 1; kho.tran.rotation.y = -t * .5;
      kho.chan.forEach((q, i) => { const v = q.o.material.uniforms; v.g.value = t * 3 * (i % 2 ? 1 : -1) + i; v.mo.value = tr * q.q; });
      const a = t - C.khanhLen[0], l = kho.lua.material.uniforms; kho.lua.visible = a > 0; if (a > 0) { l.t.value = a * 1.1; l.Rn.value = tron(.12, .7, ra(a / .5)); l.Rt.value = tron(0, .5, S(.2, .6, a)); l.khoi.value = tron(.9, .25, S(.15, .5, a)); l.soi.value = 1.1; l.tile.value = 1.15; l.mo.value = tr * .9; l.mau.value.set(.30, .58, 1.2); }
      cho(0, .9, 0); kho.datDen(0, P.x, P.y, P.z, V(.5, .8, 2.0), 1.1 * tr, 3.4); kho.denTran.position.copy(P); kho.denTran.intensity = 2.4 * tr; man.position.set(c.ox, .03, c.oz); man.scale.set(3.55, 1.5, 3.55); man.material.uniforms.t.value = t; man.material.uniforms.mo.value = tr * (.55 + .5 * S(.2, .6, t) * (1 - S(.7, 1.3, t)));
      for (const q of bui) { const k = (q.g + t * q.v) % 1; cho(q.b * Math.cos(q.a + t), .1 + 2.4 * k * q.v, q.b * Math.sin(q.a + t)); hat(P, q.c, q.g < .5 ? MAU.trang : MAU.lam, 1.5 * Math.sin(k * PI) * tr); } }

    // khánh
    const k0 = co ? ra((t - C.khanhLen[0]) / (C.khanhLen[1] - C.khanhLen[0])) : 0, k1 = co ? S(...C.khanhTan, t) : 1; khanh.visible = co && k0 > 0 && k1 < 1; if (khanh.visible) {
      const a = t - C.go; cho(0, tron(-1.2, KH.y, k0) + 1.4 * k1 * k1, KH.z); khanh.position.copy(P); khanh.rotation.set(a > 0 ? .20 * Math.exp(-a * 4) * Math.cos(a * 19) : .7 * (1 - k0), c.og + PI + 1.4 * (1 - k0), 0); khanh.scale.setScalar(KH.s * tron(.35, 1, k0)); kho.uK.hien.value = S(0, .35, k0) * (1 - k1); kho.uK.go.value = a > 0 ? Math.exp(-a * 3) : .25 * S(.6, 1, k0); { const d = S(.62, C.go - .06, t), lang = t > C.go - .06 && t < C.go; kho.uK.sang.value = a > 0 ? 1.25 + 1.6 * Math.exp(-a * 4) : lang ? .25 : 1.0 + .25 * Math.sin(t * 6) + 1.1 * d * d; khanh.scale.multiplyScalar(1 + (a > 0 ? .10 * Math.exp(-a * 6) : -.07 * d)); if (a < 0) { khanh.position.x += .05 * d * d * Math.sin(t * 90); san.toi = Math.max(san.toi, .8 * d); for (let i = 0; i < 40; i++) { const v = (bam_(i, 8) + t * 1.9) % 1, g = bam_(i, 6) * 6.283, b = 1.3 + 3.4 * (1 - v); cho(b * Math.cos(g), KH.y + b * Math.sin(g), KH.z - .6 + 2 * (bam_(i, 7) - .5) * (1 - v)); cho((b + .7) * Math.cos(g), KH.y + (b + .7) * Math.sin(g), KH.z - .6 + 2.6 * (bam_(i, 7) - .5) * (1 - v), Q); vet(Q, P, .022, MAU.lam, d * v * 1.1); } } } }
    // cú gõ
    { const a = t - C.go, u = go.material.uniforms; go.visible = co && a > 0 && a < .75; if (go.visible) { cho(0, KH.y, KH.z); D.copy(camera.position).sub(P).normalize(); go.position.copy(P).addScaledVector(D, 1.1); go.scale.setScalar(4.6); u.t.value = a * 1.3 + .3; u.Rn.value = tron(.22, .86, ra(a / .28)); u.Rt.value = tron(.001, .55, S(.08, .4, a)); u.ho.value = 1; u.ria.value = .3; u.khoi.value = tron(.9, .3, S(.05, .3, a)); u.day.value = tron(.55, 0, S(.02, .22, a)); u.soi.value = tron(.6, 1.9, S(.03, .2, a)); u.mem.value = tron(1.4, .5, S(0, .2, a)); u.tile.value = 2; u.mo.value = .95 * (1 - S(.3, .74, a)); hat(P, 4, MAU.trang, .35 * Math.exp(-a * 14), 1); kho.denGo.position.copy(P); kho.denGo.intensity = 34 * Math.exp(-a * 7); }
      if (co && a > 0) { const s = Math.exp(-a * 6.5); san.rung.set(.10 * s * Math.sin(a * 71), .09 * s * Math.cos(a * 58), 0); san.hau.mo = .055 * Math.exp(-a * 9); } }
    // ba đợt sóng
    const dd = quatDat.material.uniforms; quatDat.visible = co && t < 3; let i3 = [-1, -1, -1];
    song.forEach((o, i) => { const a = t - C.go - C.dot[i], d = a * C.tocDo, x = d / (C.tam - KH.z); o.visible = co && a > 0 && x < 1; if (co && a > 0) i3[i] = Math.min(60, KH.z + d); if (!o.visible) return; const u = o.material.uniforms, Rv = KH.z + d; cho(0, tron(KH.y, 1.0, S(0, .55, x)), 0); o.position.copy(P); o.rotation.y = c.og; o.scale.set(Rv, Rv * tron(.95, .42, S(0, .7, x)), Rv); u.t.value = t * 1.2; u.mo.value = (i === 2 ? 1.2 : .95) * S(0, .05, x) * (1 - S(.7, 1, x));
      for (let j = 0; j < 26; j++) { const h0 = Math.sin(j * 127.1 + i * 31.7 + Math.floor(d * 1.3) * 7.7) * 43758.5, h1 = h0 - Math.floor(h0), g = ((j + h1) / 26 - .5) * 2 * C.goc, rr = KH.z + d - h1 * .8, h = .12 + 1.1 * h1 ** 3; cho(Math.sin(g) * rr, .04, Math.cos(g) * rr); cho(Math.sin(g) * (rr + .5 + h1), h, Math.cos(g) * (rr + .5 + h1), Q); vet(P, Q, .035, j % 3 ? MAU.lam : MAU.trang, .75 * (1 - x)); P.y = .25; if (j % 2) hat(P, 1.1, V(.16, .18, .42), .5 * (1 - x), 1); } });
    if (quatDat.visible) { dd.d.value.set(...i3); dd.t.value = t; dd.bao.value = S(.12, .4, t) * (1 - S(C.go, C.go + .5, t)); dd.mo.value = 1 - S(2.3, 3, t); quatDat.position.set(c.ox, .06, c.oz); quatDat.rotation.y = c.og; }
      for (const n of c.no) san.noTai(n.x, n.z, n.w, t - n.t, n.L, NGOC, n.i, n.w > 4 ? 34 : 16);
    } };
}
