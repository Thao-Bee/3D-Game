// Lưu Phiến Tá Ấn: chiếc quạt là cái chợ của gió. Mượn một chút băng, phát cho cả sân.
import { V, U, C, PI, TAU, kep, tron, S, E, ra, k01, vl, luoi, ran, hat, khoi, quang, nhieu, cong, dai, T, NHIEU } from '../../bo-khung/cong-cu.js';
export const meta = { id: 'luu-phien-ta-an', ten: 'Lưu Phiến Tá Ấn', nguoi: 'Phó Du Vân', he: 'Phong', loai: 'Pháp bảo', giay: 4.8, tha: .7, bo: 'vong', moTa: 'Chiếc quạt là cái chợ của gió: ai gửi màu gì, nó phát màu đó cho mọi người.', nhip: [[0, 'Xoè quạt'], [.35, 'Rời tay'], [1.2, 'Mượn băng'], [1.6, 'Phả gió'], [4.1, 'Trở về']] };
export function createEffect({ scene, camera, caster, enemies, seed, rng }) {
  const G = new T.Group(); scene.add(G); const r = rng(seed ^ 0x51f3), R = (a, b) => a + (b - a) * r();
  const goc = enemies.map(e => e.root.position.clone()), ry = enemies.map(e => e.root.rotation.y);
  // Quạt: mặt giấy gấp nếp, góc xoè đổi trong shader
  const u = { xoe: U(0), vien: U(0), lam: U(0), nhoe: U(0), t: U(0) }, NAN = 18, quat = new T.Group(); G.add(quat);
  const xoeVS = `uniform float xoe;varying vec2 vUv;varying vec3 vW,vN;void main(){vUv=uv;float a=(uv.x-.5)*xoe,nep=abs(fract(uv.x*${NAN}.)-.5)*2.;float d=mix(.42,1.55,uv.y);vec3 p=vec3(sin(a)*d,cos(a)*d,(nep-.5)*.085*uv.y+position.z);float s=(fract(uv.x*${NAN}.)<.5?-1.:1.)*.55;vec3 n=normalize(vec3(cos(a)*s,-sin(a)*s,1.));vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*n);gl_Position=projectionMatrix*viewMatrix*w;}`;
  const giay = luoi(quat, new T.PlaneGeometry(1, 1, NAN * 4, 10), vl(`
    float a=vUv.x,b=vUv.y;float n=fb(vec3(a*7.,b*3.,2.));
    float day=.30+.22*fb(vec3(a*4.,1.,4.))+.12*sin(a*19.);float nui=smoothstep(day+.03,day-.03,b)*smoothstep(day-.42,day,b);float may=smoothstep(.45,.7,fb(vec3(a*6.-t*.15,b*7.,8.)))*smoothstep(.2,.5,b);
    vec3 giay=mix(vec3(.80,.80,.72),vec3(.68,.72,.66),n);vec3 muc=vec3(.12,.24,.22);
    vec3 c=mix(giay*.86,muc*.7,nui*.95);c=mix(c,vec3(.93,.95,.92),may*.5);
    float dau=smoothstep(.06,0.,a-vien)*step(.001,vien);float vao=smoothstep(1.-lam*1.15,1.-lam*1.15+.16,b);float bang=max(vao,smoothstep(.86,.92,b)*dau);
    vec3 tuyet=mix(vec3(.10,.30,.50),vec3(.74,.92,1.),smoothstep(.3,.75,n+nui*.35+.2*b));c=mix(c,tuyet,bang*.92);
    c+=vec3(.5,.85,1.)*exp(-abs(a-vien)*34.)*smoothstep(.75,1.,b)*step(.002,vien)*step(vien,.995)*1.6;
    c*=.42+.62*max(dot(N,normalize(vec3(-.4,.8,.45))),0.)+.12*F;c+=vec3(.12,.3,.4)*lam*.35;
    c=mix(c,mix(vec3(.62,.72,.68),vec3(.45,.75,.92),lam),nhoe*.35);o=vec4(c,smoothstep(1.,.985,b)*(1.-nhoe*.25));`, u, { vs: xoeVS, dau: 'uniform float vien,lam,nhoe,t;', depthWrite: true }));
  const nanG = new T.BoxGeometry(.034, 1.5, .02); nanG.translate(0, .78, 0); const nan = nhieu(quat, nanG, ran(0x5b3a22, .15, .5), NAN + 1), nut = luoi(quat, new T.CylinderGeometry(.07, .07, .1, 12), ran(0xc9a45a, .8, .3)); nut.rotation.x = PI / 2;
  const tua = dai(G, 14, vl('o=vec4(mix(vec3(.55,.12,.1),vec3(.75,.55,.25),vUv.x)*(.6+.5*sin(vUv.y*9.)),1.-smoothstep(.85,1.,vUv.x));'));
  // Tia băng gửi tới
  const tiaM = vl('float d=abs(vUv.y-.5)*2.;o=vec4(mix(vec3(.25,.62,.95),vec3(.9,.98,1.),exp(-d*d*9.)),uA*exp(-d*d*2.4)*smoothstep(0.,.35,vUv.x)*(1.-smoothstep(.96,1.,vUv.x)));', { uA: U(0) }, { cong: true, dau: 'uniform float uA;' }), tia = dai(G, 24, tiaM);
  // Vòng gió băng: vành xoáy có thể tích, thấp dần xuống sàn
  const vongVS = NHIEU + `uniform float bk,cao,t,pha;varying vec2 vUv;varying vec3 vW,vN;void main(){vUv=uv;float a=uv.x*6.28318;vec3 h=vec3(cos(a),0.,sin(a));float b=uv.y*6.28318;float day=.20+.06*bk;float n=n3(vec3(h.x*3.,h.z*3.+t*2.,pha));vec3 p=h*(bk+cos(b)*day*1.9+.5*(n-.5));p.y=cao+sin(b)*day*.8+(n-.5)*.5;vN=normalize(h*cos(b)+vec3(0.,sin(b),0.));vW=(modelMatrix*vec4(p,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`;
  const vong = [0, 1, 2, 3].map(i => luoi(G, new T.PlaneGeometry(1, 1, 120, 10), vl(`float a=vUv.x*6.28318;float s=fb(vec3(cos(a)*bk*1.1+t*1.4,sin(a)*bk*1.1,vUv.y*2.2+pha));float soi=smoothstep(.46,.66,fb(vec3(vUv.x*bk*3.+t*2.6,vUv.y*11.,pha)));vec3 c=mix(vec3(.16,.42,.60),vec3(.86,.97,1.),soi*.75+F*.3);o=vec4(c,uA*(.05+.80*soi*smoothstep(.3,.6,s)+.07*F));`, { bk: U(1), cao: U(1), t: u.t, pha: U(i * 3.1), uA: U(0) }, { vs: vongVS, dau: 'uniform float bk,t,pha,uA;' })));
  const NH = 420, hs = Array.from({ length: NH }, () => [r(), r(), r(), r()]), h = hat(G, NH, { mau: 0xbfe9ff }), suong = khoi(G, 34, 0x9fc9dc), vs = Array.from({ length: 34 }, () => [r() * TAU, r(), r()]);
  const sang = quang(G, 0x3a9ad0, 5.5), den = new T.PointLight(0x7fd0ff, 0, 14, 1.8); G.add(den);
  // Tinh thể bám trên vai địch
  const tt = new T.OctahedronGeometry(.12, 0); tt.scale(.6, 1.7, .6); const bg = nhieu(G, tt, new T.MeshPhysicalMaterial({ color: 0xb6e6fa, roughness: .15, metalness: 0, transparent: true, opacity: .82, emissive: 0x15405c }), enemies.length * 7), bs = Array.from({ length: enemies.length * 7 }, () => [r() * TAU, R(.9, 1.75), R(.5, 1.3), R(-.6, .6)]);
  const tay = V(), treo = V(0, 3.9, 0), p = V(), q = V(), eu = new T.Euler(), THOI = [1.62, 2.38, 3.14, 3.86];
  return { update(t) {
    u.t.value = t; const nem = E(.22, .34, .5, .75, t), giu = S(0, .22, t) * (1 - S(.34, .5, t));
    caster.pose({ van: -.5 * giu + .7 * nem, cui: .1 * nem, vaiP: [-1.25 * giu - 1.5 * nem, .25], khuyuP: .9 * giu + .12, vaiT: [.3 * nem, .3], duiP: -.2 * nem, duiT: .25 * nem, goiT: .3 * nem });
    tay.copy(caster.worldHand('P')); tay.y += .1; const di = ra(k01(.34, .68, t)), ve = S(4.02, 4.42, t), xuat = V(-1.05, 1.75, 5.35);
    p.lerpVectors(t < .34 ? tay : xuat, treo, di); p.y += Math.sin(di * PI) * .9 + Math.sin(t * 2.2) * .07 * di; if (ve > 0) { p.lerp(xuat, ve); p.x += Math.sin(ve * PI) * -1.6; }
    quat.position.copy(p); const quay = (t < .34 ? 0 : 1) * (di * 5 + Math.max(0, t - .6) * 5.4 - 2.2 * S(2.0, 3.6, t)), cham = E(2.62, 2.8, 3.0, 3.1, t);
    const ng = di * (1 - ve); quat.rotation.set(tron(-.35, -1.02, ng), 0, 0, 'YXZ'); quat.rotation.y = tron(PI, PI + quay, kep(di * 3)); quat.rotation.z = tron(.2, .12 * Math.sin(t * 1.7), ng);
    const khep = 1 - S(4.36, 4.58, t), mo = S(.02, .24, t); quat.scale.setScalar(tron(.66, 1.75, ng) * (1 - S(4.62, 4.78, t))); u.xoe.value = tron(.12, tron(2.5, 5.6, ng), mo * khep); u.nhoe.value = ng * .6 * (1 - cham);
    for (let i = 0; i <= NAN; i++) { const a = (i / NAN - .5) * u.xoe.value; nan.dat(i, q.set(0, 0, -.02), eu.set(0, 0, -a), 1); }
    u.vien.value = k01(1.22, 1.62, t); u.lam.value = S(1.55, 1.95, t) * (1 - .5 * ve);
    tua.dat(Array.from({ length: 14 }, (_, i) => { const k = i / 13; return V(p.x + Math.sin(t * 3 - k * 3) * .16 * k - .5 * k * Math.sin(di * PI), p.y - k * .9 * quat.scale.x, p.z + Math.cos(t * 2.3 - k * 2) * .14 * k + .7 * k * Math.sin(di * PI)); }), k => .035 + .03 * k, camera.position);
    const tk = k01(.86, 1.22, t); tiaM.uniforms.uA.value = S(.86, .92, t) * (1 - S(1.24, 1.5, t)); { const A = V(6.2, 5.6, -5), B = V(p.x + .6, p.y + .5, p.z - .4), M = V(4, 2.6, -1), c = cong([A, M, B], 24); tia.dat(c.map((_, i) => { const k = kep(tk * 1.05 - (1 - i / 23) * .42 * (1 - .4 * tk)); const j = k * 23, a = Math.floor(j), b = Math.min(23, a + 1); return V().lerpVectors(c[a], c[b], j - a); }), k => .02 + .10 * k, camera.position); }
    THOI.forEach((a, i) => { const m = vong[i].material.uniforms, k = k01(a, a + .95, t); m.bk.value = .9 + 5.4 * ra(k); m.cao.value = tron(p.y - .1, .55, S(0, .5, k)); m.uA.value = S(0, .08, k) * (1 - S(.45, 1, k)) * .85; vong[i].visible = k > 0 && k < 1; });
    h.dat((i, g) => { const [a, b, c, d] = hs[i]; if (i < 300) { const w = THOI[i % 4], k = (t - w - b * .12) / (.9 + c * .5); if (k <= 0 || k >= 1) return; const R0 = .9 + (4 + 2 * d) * ra(k), h0 = a * TAU + 1.3 * ra(k); g(Math.cos(h0) * R0 + p.x * (1 - k), tron(p.y, .35 + 1.2 * c, S(0, .5, k)) - .3 * k, Math.sin(h0) * R0, .035 + .05 * d, S(0, .1, k) * (1 - k) * .9); } else if (i < 370) { const k = k01(0, .42, t + b * .1); if (t > .5) return; const R0 = (1 - k) * (1.3 + c), h0 = a * TAU + k * 7; g(tay.x + Math.cos(h0) * R0, tay.y + (d - .5) * R0, tay.z + Math.sin(h0) * R0, .045, S(0, .3, k) * (1 - S(.8, 1, k)) * .7); } else { const k = (t - 4.42 - b * .1) / .36; if (k <= 0 || k >= 1) return; g(xuat.x + (a - .5) * 1.6 * ra(k), xuat.y + .5 * c - k * 1.1, xuat.z - .3 + (d - .5) * 1.2 * ra(k), .06, (1 - k) * .9); } });
    suong.dat((i, g) => { const [a, b, c] = vs[i], w = THOI[i % 4], k = (t - w - .25 - b * .15) / 1.0; if (k <= 0 || k >= 1) return; const R0 = 1.8 + 3.6 * ra(k); g(Math.cos(a) * R0, .35 + .3 * c, Math.sin(a) * R0, .7 + 1.1 * k, Math.sin(k * PI) * .2, a); });
    const nhip = THOI.reduce((s, a) => s + Math.exp(-(((t - a - .12) / .16) ** 2)), 0); sang.a.value = (.12 * ng + .28 * nhip) * u.lam.value; den.position.set(p.x, p.y - .7, p.z); den.intensity = (6 * ng + 20 * nhip) * (.3 + .7 * u.lam.value);
    enemies.forEach((e, i) => { const g = goc[i], d = Math.hypot(g.x, g.z), l = V(g.x, 0, g.z).multiplyScalar(1 / d); let day = 0, giat = 0; THOI.forEach(a => { const k = t - a - .28; day += .16 * S(0, .22, k); giat += E(0, .07, .12, .5, k); }); day *= 1 - S(4.2, 4.75, t); e.root.position.set(g.x + l.x * day, 0, g.z + l.z * day); const lanh = S(1.8, 3.6, t) * (1 - S(4.2, 4.7, t)); e.pose({ cui: -.28 * giat + .18 * lanh, vaiP: [-.55 * giat - .6 * lanh, .3 * giat], vaiT: [-.55 * giat - .6 * lanh, .3 * giat], khuyuP: .12 + 1.2 * lanh, khuyuT: .12 + 1.2 * lanh, goiP: .15 * lanh, goiT: .15 * lanh, duiP: -.1 * lanh, duiT: -.1 * lanh });
      for (let j = 0; j < 7; j++) { const [a, y, s, x] = bs[i * 7 + j], w = THOI[Math.min(3, j >> 1)] + .3, k = S(w, w + .25, t) * (1 - S(4.15, 4.5, t)); bg.dat(i * 7 + j, q.set(e.root.position.x + Math.cos(a) * .3, y - .5 * S(4.15, 4.6, t), e.root.position.z + Math.sin(a) * .26), eu.set(x, a, x * 1.4), Math.max(1e-4, s * k)); } });
  } };
}
