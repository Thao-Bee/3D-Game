// Chiêu Mộc trong góc người chơi. Bản chép góc mẫu giữ nguyên ở moc.js; ở đây chỉ đổi nhịp, chỗ đặt và độ chói.
// Bấm nút -> khí tụ dưới chân, trận sen mở trước mặt -> lao xuyên trận -> nổ, sóng nhựa cây xô địch -> cỏ mọc giữ chân địch.
import { V, S, E, k01, ra, tron, PI } from '../../bo-chep-mau/khung.js';
const P = V(), Q = V(), M = V(.55, 1.5, .25);
export default {
  giay: 4.4, bao: .28,
  nhip: [[0, .14], [.3, .5], [.42, 1.1], [.6, 1.42], [.68, 1.63], [.82, 1.735], [.86, 1.76], [.92, 1.772], [2.2, 3.05], [3.4, 5.9], [4.4, 6.5]],
  nut: [[0, 'Bấm nút: tụ khí'], [.4, 'Trận sen mở, báo hướng'], [.68, 'Lao xuyên trận'], [.86, 'Trúng: nổ, sóng nhựa cây'], [1.3, 'Điều khiển lại; cỏ mọc giữ chân địch'], [3.3, 'Cỏ tan']],
  nguoi: s => { const k = k01(98.5, 104, s * 60); return [tron(-9.63, 0, k * k * (3 - 2 * k)), 0, 0]; },
  may: { sau: 7.4, cao: 3.1, lech: .9, nhin: [4, .2, 0], tam: 2.6 },
  dich: [{ p: [2.6, 0, -.2], luc: .86, hat: 2.8, nga: 1, dat: -.9 }, { p: [4.6, 0, 1.2], luc: .93, hat: 1.1, dat: .5, giu: 1 }, { p: [6.6, 0, -.9], luc: .98, hat: 1.0, dat: -.4, giu: 1 }],
  // vệt lao: hai dải xoắn quanh đường bay cộng lõi mảnh, nhìn góc nào cũng ra hướng lao
  them(hat, tia, s, t) {
    const mo = E(.69, .74, .84, 1.06, t); if (mo <= 0) return; const x1 = tron(-9.4, 0, k01(.68, .82, t)), x0 = tron(-9.6, -1.5, k01(.84, 1.06, t));
    for (let j = 0; j < 3; j++) for (let i = 0; i < 12; i++) { const a = tron(x0, x1, i / 12), b = tron(x0, x1, (i + 1) / 12), g = x => x * 1.1 + j * 2.094 + t * 5, R = x => .32 + .22 * Math.sin((x + 9.6) / 9.6 * PI); P.set(a, 1.05 + R(a) * Math.sin(g(a)), R(a) * Math.cos(g(a))); Q.set(b, 1.05 + R(b) * Math.sin(g(b)), R(b) * Math.cos(g(b))); if (b > a) tia(P, Q, .15 * i / 12 + .01, .15 * (i + 1) / 12 + .01, M, mo * (.35 + .65 * i / 12), 0); }
    if (t < .86) hat(P.set(x1 + .5, 1.1, 0), 1.6, 1.1, 0, M, .7 * mo);
  },
  sua(W, s, t, may) {
    const L = W.lop, f = s * 60;
    // trận sen: dời ra trước mặt lúc báo hiệu, người lao xuyên qua, máy tới gần thì tắt
    { const o = L.tran, u = o.material.uniforms, k = ra(k01(.34, .56, t)); o.visible = t > .34 && t < 1.05; o.position.set(-7.4, 1.35, 0); o.rotation.set(0, PI / 2, 0); o.rotateZ(-.8 * (1 - k) + t * .4); o.scale.setScalar(1.75 * k + .01); u.mo2.value = tron(.3, 1.4, k); u.mo.value = .62 * (1 - S(.74, .86, t)); u.e.value = S(.68, .86, t) * .9; }
    // lõi nổ và vòm nhỏ lại, bớt chói: người chơi phải thấy địch bật ra
    L.loi.scale.multiplyScalar(tron(.6, .36, S(.88, .98, t))); L.loi.material.uniforms.mo.value *= .85 * (1 - S(.95, 1.15, t)); L.loi.position.y = 1.7; L.vom.scale.multiplyScalar(.72);
    // vòng gió: máy nằm trong lòng ống, nên hạ sáng và bỏ hai vòng sát máy
    L.VG.forEach(q => { q.o.material.uniforms.mo.value *= .55; if (q.s < .8) q.o.visible = false; });
    L.TU.forEach(o => { o.material.uniforms.mo.value *= .85; o.material.uniforms.cao.value *= .62; });
    L.mui.material.uniforms.mo.value *= .5;
    W.quang(tron(.62, .8, S(1.0, 1.6, t)));
  },
};
