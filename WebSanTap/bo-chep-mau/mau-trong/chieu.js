// Bài trống để chép ra làm chiêu mới. Chạy được ngay: tụ, chớp, vòng gió, tan.
// Đổi MAY trước tiên (dò máy quay theo mẫu), rồi mới dựng lớp. Mọi mốc tính bằng khung hình 60/giây, đúng số khung đọc trên mẫu.
import { T, V, U, PI, TAU, S, E, k01, ra, tron, vl, tao } from '../../bo-chep-mau/khung.js';
import * as CO from '../../bo-chep-mau/co.js';
export const GIAY = 2.5, NHIP = [[0, 'Tụ'], [.5, 'Nổ'], [1, 'Tan']];
export const MAY = { fov: 60, viTri: [0, 6, 0], chuc: -17.455, goc: [-3.95, 0, -13.01], huong: Math.atan2(-.387, .922) };
// Mỗi màu ghi 3 bậc lấy từ bảng màu của mẫu (do.html?chi=mau): thân, sáng, tối. Thân nên giữ một kênh dưới .5 để không cháy trắng.
const MAU = { than: V(1.1, .62, .12), sang: V(1.3, 1.05, .6), toi: V(.55, .12, .03) };

// ba3d = true là bản vào game: lớp nào chỉ đẹp ở góc mẫu thì rẽ nhánh ở đây (xem bước 6 trong HUONG-DAN).
export function dung({ renderer, ba3d = false }) {
  const K = tao({ renderer, may: MAY }), { luoi, hat, tia, vanh, den, rungMay } = K, r = CO.rng(7), R = (a, b) => a + (b - a) * r();
  // Dải chém quanh thân: R hình sắc, G nhoè để ăn mòn, B độ sống từng nét. e tăng thì tan dần theo từng nét.
  const vong = luoi(vanh(TAU * .8, .8), vl('vec4 a=texture2D(m,vUv);float n=fb(vUv*vec2(9.,3.));float k=a.r*smoothstep(e-.05,e+.03,a.b*.7+n*.4);vec3 c=mix(toi,mau,smoothstep(.1,.5,a.g));c=mix(c,sang,smoothstep(.6,1.,a.g));o=vec4(c*k*mo,k*mo*.8);', { m: U(CO.chem(21)), e: U(0), mo: U(0), mau: U(MAU.than), sang: U(MAU.sang), toi: U(MAU.toi) }));
  vong.position.y = 1.2;
  const dom = Array.from({ length: 40 }, () => ({ a: R(0, TAU), b: R(-.2, 1.2), v: R(1.5, 5), l: R(.4, 1.1), c: R(.05, .14) })), P = V(), Q = V();
  function capNhat(t) {
    const f = t * 60; K.dauKhung(f);
    hat(P.set(0, 1.2, 0), 1.5, 1.5, 0, MAU.than, .7 * E(5, 28, 30, 34, f));
    hat(P, 6 * ra((f - 30) / 3), .35, 2, MAU.sang, 1.4 * E(30, 31, 34, 42, f), .7);
    vong.visible = f > 31 && f < 75; const u = vong.material.uniforms, s = tron(1.2, 2.6, ra((f - 31) / 6)); vong.scale.set(1, s, s); vong.rotation.x = f * .05; u.mo.value = tron(1.2, .9, S(32, 45, f)); u.e.value = S(38, 75, f) * 1.1;
    for (const q of dom) { const k = (t - .52) / q.l; if (k <= 0 || k >= 1) continue; const d = q.v * ra(k); P.set(Math.cos(q.a) * d, 1.2 + q.b * d * .7, Math.sin(q.a) * d); Q.copy(P).multiplyScalar(1.05); hat(P, q.c * 3 * (1 - k), q.c * .6, 2, MAU.than, 1 - k, 0, Q.sub(P)); }
    den(1, P.set(0, .5, 0), Q.copy(MAU.than).multiplyScalar(.5 * E(5, 28, 60, 80, f) + 1.2 * E(30, 32, 36, 60, f)), 4); rungMay(f - 30);
    K.cuoiKhung();
  }
  return { ...K, capNhat, tam: K.G.localToWorld(V(0, 1, 0)) };
}
