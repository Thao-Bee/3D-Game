// Bước 6: đưa chiêu đã chép vào game. Một cú liền mạch từ lúc bấm nút, địch phản ứng, máy xoay 360 độ quanh người chơi.
// Cấu hình nằm ở viec/<mã>/choi.js, xem ../ban-mau/moc/choi.js.
import * as T from '../vendor/three.module.js';
import { mannequin } from '../bo-khung/world.js';
import { V, k01, S, E, ra, tron, PI } from './khung.js';
/** Đổi giờ chơi sang giờ của bản chép: bảng [giờ chơi, giờ chép] tăng dần; đoạn đi ngang là khựng hình. */
export const doiGio = (B, t) => { let i = 0; while (i < B.length - 2 && t > B[i + 1][0]) i++; const [a, x] = B[i], [b, y] = B[i + 1]; return x + (y - x) * (t - a) / (b - a); };
/** C: { nhip, giay, nut:[[giờ, chữ]], nguoi: t=>[x,y,z] cục bộ, may:{sau,cao,lech,nhin,fov,giat}, dich:[{p,luc,hat,ngaLuc,giu}], sua(W, giờ chép, t, camera), them(hat, tia, giờ chép, t) } */
export function choi(W, C) {
  const M = { sau: 7, cao: 3, lech: .8, nhin: [4, .4, 0], tam: 2.4, fov: 58, giat: 7, tre: .14, ...C.may }, D = C.dich.map(d => { const o = mannequin(0xb9806e, 0x6b4a40); o.root.scale.setScalar(.82 * (d.to || 1)); o.root.position.set(...d.p); o.root.rotation.y = -PI / 2; W.G.add(o.root); const m = []; o.root.traverse(q => { if (q.isMesh) { q.castShadow = q.receiveShadow = false; if (!m.includes(q.material)) m.push(q.material); } }); return { ...d, o, m }; });
  const dl = new T.DirectionalLight(0xffffff, 1.1); dl.position.set(4, 7, -6); W.scene.add(dl, new T.HemisphereLight(0xc6d2d8, 0x2a2824, .9));
  const P = V(), L = V(), yaw = { a: 0, b: 0, r: 1 };
  function capNhat(t) {
    const s = doiGio(C.nhip, t); if (W.ngoai) W.ngoai.ve = (hat, tia) => C.them?.(hat, tia, s, t); W.capNhat(s);
    for (const d of D) { const a = t - d.luc, bi = a > 0 ? 1 : 0, bay = ra(k01(.05, .5, a)), nga = d.nga ? S(.12, .55, a) : 0, day = d.nga ? 0 : S(.9, 1.5, a), run = bi * (1 - day) * Math.sin(t * 34) * Math.exp(-Math.max(0, a) * 2.2), so = S(C.bao ?? .3, (C.bao ?? .3) + .15, t) * (1 - bi);
      d.o.root.position.set(d.p[0] + (d.hat || 1.2) * bay, d.p[1] + (d.nga ? .9 : .25) * Math.sin(PI * k01(.05, .5, a)), d.p[2] + (d.dat || 0) * bay); d.o.root.rotation.z = 0; d.o.root.rotation.x = 0;
      const g = bi * (1 - day);
      d.o.pose({ y: -.1 * so - .16 * g - .78 * nga, z: -.25 * nga, cui: -.12 * so + (d.nga ? -1.45 * nga : .5 * g) + .12 * run, van: .35 * g * (d.dat > 0 ? 1 : -1) + .2 * run, cuiDau: -.35 * g + .2 * nga, vaiP: [-.9 * so - (d.nga ? 1.9 * g : .5 * g), .3 + .9 * g, 0], khuyuP: .9 * so + .5 * g, vaiT: [-.7 * so - (d.nga ? 1.6 * g : .8 * g), .3 + .8 * g, 0], khuyuT: 1.0 * so + .6 * g, duiP: -.35 * so - .5 * g - .8 * nga, goiP: .5 * so + .8 * g, duiT: .25 * so + .2 * g - .9 * nga, goiT: .3 * so + .5 * g + .3 * nga });
      const chop = E(0, .02, .07, .2, a), am = (d.giu || 0) * E(.1, .5, 1.6, 2.6, a); for (const m of d.m) m.emissive.setRGB(.10 + .9 * chop, .06 + 1 * chop + .2 * am, .05 + .7 * chop); }
    may(t); C.sua?.(W, s, t, W.camera); return s;
  }
  // máy đuổi theo người, trễ một chút; lúc lao thì mở góc nhìn
  function may(t) { let x = 0, y = 0, z = 0, w = 0; for (let i = 0; i < 9; i++) { const q = Math.exp(-i / 3.2), p = C.nguoi(doiGio(C.nhip, Math.max(0, t - i * M.tre / 3))); x += p[0] * q; y += p[1] * q; z += p[2] * q; w += q; } x /= w; y /= w; z /= w; x += M.tam; const p = C.nguoi(doiGio(C.nhip, t)), v = Math.min(1, Math.abs(p[0] - x + M.tam) / 3), c = W.camera;
    const r = M.sau * yaw.r, ca = Math.cos(yaw.a), sa = Math.sin(yaw.a), h = M.cao * yaw.r + yaw.b * 5; P.set(x - r * ca - M.lech * sa, y + Math.max(.35, h), z - r * sa + M.lech * ca); const n = M.nhin; L.set(x + n[0] * ca - n[2] * sa, y + n[1], z + n[0] * sa + n[2] * ca);
    W.G.updateMatrixWorld(true); W.G.localToWorld(P); W.G.localToWorld(L); c.position.copy(P); c.up.set(0, 1, 0); c.lookAt(L); const f = M.fov + M.giat * v; if (Math.abs(c.fov - f) > .01) { c.fov = f; c.updateProjectionMatrix(); } }
  return { capNhat, yaw, giay: C.giay, nut: C.nut, D };
}
/** Nhịp sống của "Khí" (pháp khí, vũ khí, hình tượng). m: giờ chơi {hien, don, danh, tan}, nang 0..1 là sức nặng.
 * Trả về: hien 0..1 (đắp dần hình), co (nhân cỡ), nhac (nhấc lên), lui (kéo ngược hướng đánh; âm là lao tới), run (rung lệch), sang (nhân độ sáng), khi (lực hút khí quanh nó: âm hút vào, dương thổi ra), tan 0..1. */
export function hon(t, m, nang = .6) {
  const h = k01(m.hien, m.hien + .18 + .2 * nang, t), d = k01(m.don, m.danh, t), a = t - m.danh, sau = a > 0 ? Math.exp(-a * (7 - 3 * nang)) : 0, song = h * (1 - d) * (a < 0 ? 1 : .6), tho = Math.sin(t * (4.2 - 1.6 * nang)), tim = Math.max(0, Math.sin(t * (7 - 2 * nang))) ** 6, tan = S(m.tan, m.tan + .5, t);
  return { hien: h, co: ra(h) * (1 + .22 * Math.sin(PI * h) * (1 - .4 * nang)) * (1 + .025 * tho * song - .10 * d * (a < 0 ? 1 : 0) + .16 * sau) , nhac: .06 * tho * song + .22 * d * (a < 0 ? 1 : 0), lui: a < 0 ? .7 * d ** 1.7 : -.9 * sau, run: (Math.sin(t * 71) + Math.sin(t * 113)) * .5 * (.05 * d ** 3 * (a < 0 ? 1 : 0) + .09 * sau), sang: (.75 + .15 * tho * song + .5 * tim * song + 1.1 * d ** 2 * (a < 0 ? 1 : 0) + 1.8 * sau) * (1 - tan), khi: a < 0 ? -(.35 * h + d) : 1.6 * sau, tan };
}
