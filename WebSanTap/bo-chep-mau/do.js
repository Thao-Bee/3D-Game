// Máy đo: so một khung mẫu với một khung bản dựng. Không chấm đẹp xấu; chỉ nói lệch ở đâu, lệch bao nhiêu.
export const W = 480, H = 270;
const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d', { willReadFrequently: true });
export let CHE = []; // các ô [x0,y0,x1,y1] theo tỉ lệ 0..1 bị bỏ qua (chữ, dấu bản quyền, con trỏ)
export const datChe = a => { CHE = a; };
/** Đọc ảnh thành bản đồ sáng, màu, cạnh. nen: mức sáng nền, chỉ tính phần sáng hơn nền. */
export function doc(anh, nen = .27) {
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.drawImage(anh, 0, 0, W, H); g.fillStyle = '#000'; for (const [a, b, c, d] of CHE) g.fillRect(a * W, b * H, (c - a) * W, (d - b) * H);
  const d = g.getImageData(0, 0, W, H).data, n = W * H, w = new Float32Array(n), L = new Float32Array(n), o = new Float32Array(48 * 27), h = new Float32Array(26), vc = new Float32Array(16 * 9); let tong = 0, chay = 0, sx = 0, sy = 0, canh = 0, dt = 0;
  for (let i = 0; i < n; i++) { const r = d[i * 4] / 255, gg = d[i * 4 + 1] / 255, b = d[i * 4 + 2] / 255, mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), v = Math.max(0, mx - nen) / (1 - nen); L[i] = r * .3 + gg * .59 + b * .11; w[i] = v; if (!v) continue; const x = i % W, y = i / W | 0; tong += v; sx += v * x; sy += v * y; dt++; o[(y / 10 | 0) * 48 + (x / 10 | 0)] += v / 100; if (mn > .9) chay += v;
    const s = (mx - mn) / mx; if (s < .25) h[mx > .7 ? 24 : 25] += v; else { const c = mx - mn; let H_ = mx === r ? ((gg - b) / c + 6) % 6 : mx === gg ? (b - r) / c + 2 : (r - gg) / c + 4; H_ *= 4; const q = Math.floor(H_), f = H_ - q; h[q % 24] += v * (1 - f); h[(q + 1) % 24] += v * f; } }
  for (let y = 1; y < H; y++) for (let x = 1; x < W; x++) { const i = y * W + x; if (w[i] > .02) { const c = Math.min(.5, Math.abs(L[i] - L[i - 1]) + Math.abs(L[i] - L[i - W])); canh += c; vc[(y / 30 | 0) * 16 + (x / 30 | 0)] += c; } }
  if (tong) for (let i = 0; i < 26; i++) h[i] /= tong;
  return { tong, dt: dt / n, chay: tong ? chay / tong : 0, x: tong ? sx / tong / W : .5, y: tong ? sy / tong / H : .5, canh, o, h, vc };
}
const tiLe = (a, b) => (a + 1e-6) / (b + 1e-6), gan = (a, b) => { const q = tiLe(a, b); return Math.min(q, 1 / q); };
/** Nét từng vùng: ô 1/16 bề ngang. Bản dựng trơn ở chỗ mẫu có nhiều nét thì điểm thấp, dù tổng cả ảnh vẫn bằng nhau. */
export const netVung = (m, b) => { let s = 0, t = 0, tho = [0, 0, 0]; for (let i = 0; i < m.vc.length; i++) { const x = m.vc[i], y = b.vc[i], n = Math.max(x, y); if (n < 4) continue; s += Math.min(x, y); t += n; if (y - x < tho[0]) tho = [y - x, i % 16, i / 16 | 0]; } return { diem: t ? s / t : 1, tho }; };
export const hinh = (a, b) => { let c = 0, d = 0; for (let i = 0; i < a.o.length; i++) { c += Math.abs(a.o[i] - b.o[i]); d += a.o[i] + b.o[i]; } return d < .5 ? 1 : 1 - c / d; };
/** Bảng so một cặp khung. m: mẫu, b: bản dựng. Mọi điểm 0..1, 1 là trùng. */
export function so(m, b) {
  let mau = 0; for (let i = 0; i < 26; i++) mau += Math.min(m.h[i], b.h[i]);
  const O = []; for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) { let x = 0; for (let y = j * 9; y < j * 9 + 9; y++) for (let k = i * 8; k < i * 8 + 8; k++) x += b.o[y * 48 + k] - m.o[y * 48 + k]; O.push([x * 100 / Math.max(m.tong, 60), i, j]); }
  O.sort((a, b) => Math.abs(b[0]) - Math.abs(a[0]));
  const nv = netVung(m, b);
  return { hinh: hinh(m, b), netVung: nv.diem, mau, sang: gan(b.tong, m.tong), chiTiet: gan(b.canh, m.canh), chay: 1 - Math.min(1, Math.abs(b.chay - m.chay) * 2), viTri: 1 - Math.min(1, Math.hypot(b.x - m.x, (b.y - m.y) * .5625) * 8), tho: { nv: nv.tho, sang: tiLe(b.tong, m.tong), chiTiet: tiLe(b.canh, m.canh), chayMau: m.chay, chayBan: b.chay, dx: (b.x - m.x) * 100, dy: (b.y - m.y) * 100, o: O.slice(0, 3).filter(q => Math.abs(q[0]) > .04) } };
}
const HANG = ['trên', 'giữa', 'dưới'], TEN = ['đỏ', 'cam', 'vàng', 'vàng lục', 'lục', 'lục ngọc', 'lam ngọc', 'lam', 'chàm', 'tím', 'hồng', 'hồng đỏ'];
const pt = x => Math.round(Math.abs(x) * 100) + '%';
/** Diễn kết quả thành câu chỉ việc, nặng trước nhẹ sau. */
export function loi(m, b, k, NG) {
  const L = [], t = k.tho, them = (n, c) => L.push([n, c]);
  if (k.sang < NG.sang) them(NG.sang - k.sang, t.sang > 1 ? `thừa ánh sáng: gấp ${t.sang.toFixed(2)} lần mẫu, hạ độ sáng hoặc cỡ lớp` : `thiếu ánh sáng: chỉ bằng ${pt(t.sang)} mẫu, có thể thiếu hẳn một lớp`);
  if (k.hinh < NG.hinh) them(NG.hinh - k.hinh + .02, 'vùng sáng đặt chưa đúng chỗ: ' + (t.o.map(([x, i, j]) => `cột ${i + 1}/6 hàng ${HANG[j]} ${x > 0 ? 'thừa' : 'thiếu'} ${pt(x)}`).join('; ') || 'lệch rải đều, xem bản đồ lệch'));
  if (k.viTri < NG.viTri) them(NG.viTri - k.viTri, `trọng tâm sáng lệch ${t.dx > 0 ? 'phải' : 'trái'} ${Math.abs(t.dx).toFixed(1)}% ngang, ${t.dy > 0 ? 'xuống' : 'lên'} ${Math.abs(t.dy).toFixed(1)}% cao`);
  if (k.mau < NG.mau) { const d = Array.from({ length: 12 }, (_, i) => [b.h[i * 2] + b.h[i * 2 + 1] - m.h[i * 2] - m.h[i * 2 + 1], TEN[i]]); d.push([b.h[24] - m.h[24], 'trắng'], [b.h[25] - m.h[25], 'xám']); d.sort((a, c) => a[0] - c[0]); them(NG.mau - k.mau, `màu lệch: thiếu ${d[0][1]} ${pt(d[0][0])}, thừa ${d.at(-1)[1]} ${pt(d.at(-1)[0])}`); }
  if (k.chay < NG.chay) them(NG.chay - k.chay, t.chayBan > t.chayMau ? `cháy trắng quá: ${pt(t.chayBan)} vùng sáng là trắng, mẫu ${pt(t.chayMau)}; tăng độ che (a), giảm chồng lớp cộng` : `chưa đủ chói: vùng trắng ${pt(t.chayBan)}, mẫu ${pt(t.chayMau)}`);
  if (k.chiTiet < NG.chiTiet) them(NG.chiTiet - k.chiTiet, t.chiTiet < 1 ? `thiếu nét: lượng cạnh bằng ${pt(t.chiTiet)} mẫu, mặt nạ đang trơn hoặc nhoè` : `rối: lượng cạnh gấp ${t.chiTiet.toFixed(2)} lần mẫu, bớt hạt vụn hoặc sợi mảnh`);
  if (k.netVung < NG.netVung) them(NG.netVung - k.netVung + .03, `nét từng vùng chưa khớp, trơn nhất so với mẫu ở khoảng ${Math.round((t.nv[1] + .5) / 16 * 100)}% ngang, ${Math.round((t.nv[2] + .5) / 9 * 100)}% cao: soi ô đó, thường là thiếu tông thứ hai, móc hoặc mép rách`);
  return L.sort((a, c) => c[0] - a[0]);
}
/** Bảng màu của vùng sáng: gom k-means thô theo độ sáng, trả về mã màu và tỉ trọng. */
export function bangMau(anh, n = 6) {
  g.drawImage(anh, 0, 0, W, H); const d = g.getImageData(0, 0, W, H).data, m = new Map(); let t = 0; for (let i = 0; i < d.length; i += 4) { if (Math.max(d[i], d[i + 1], d[i + 2]) < 80) continue; const k = (d[i] >> 5) << 6 | (d[i + 1] >> 5) << 3 | d[i + 2] >> 5, o = m.get(k) || [0, 0, 0, 0]; o[0]++; o[1] += d[i]; o[2] += d[i + 1]; o[3] += d[i + 2]; m.set(k, o); t++; }
  return [...m.values()].sort((a, b) => b[0] - a[0]).slice(0, n).map(o => ({ ma: '#' + [1, 2, 3].map(i => Math.round(o[i] / o[0]).toString(16).padStart(2, '0')).join(''), phan: +(o[0] / t).toFixed(3) }));
}
