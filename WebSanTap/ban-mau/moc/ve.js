// Vẽ mọi mặt nạ của chiêu bằng nét vẽ véc-tơ lên canvas một lần lúc mở trang.
import * as T from '../../vendor/three.module.js';
export function rng(seed) { let x = seed >>> 0; return () => { x += 0x6d2b79f5; let t = x; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const PI = Math.PI, TAU = PI * 2;
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#000'; g.fillRect(0, 0, w, h); return [c, g]; };
const tex = (c, lap) => { const t = new T.CanvasTexture(c); t.anisotropy = 8; if (lap) t.wrapS = T.RepeatWrapping; return t; };
// Ghép R = hình sắc nét, G = bản nhoè (để ăn mòn từ mép vào), B = độ sống từng nét.
function ghep(net, nhoe, song) { const w = net.width, h = net.height, [c, g] = cv(w, h), a = net.getContext('2d').getImageData(0, 0, w, h), b = nhoe.getContext('2d').getImageData(0, 0, w, h), s = song && song.getContext('2d').getImageData(0, 0, w, h).data; for (let i = 0; i < a.data.length; i += 4) { a.data[i + 1] = b.data[i]; a.data[i + 2] = s ? s[i] : 0; a.data[i + 3] = 255; } g.putImageData(a, 0, 0); return c; }
const nhoe = (c, px) => { const [d, g] = cv(c.width, c.height); g.filter = `blur(${px}px)`; g.drawImage(c, 0, 0); return d; };
// Nét cọ thuôn hai đầu đi theo hàm P(k) -> [x,y]
function net(g, P, rong, n = 40, k0 = 0, k1 = 1) { const L = [], R = []; for (let i = 0; i <= n; i++) { const k = i / n, q = k0 + (k1 - k0) * k, a = P(q), b = P(q + .004), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = rong(k); L.push([a[0] - dy / l * w, a[1] + dx / l * w]); R.push([a[0] + dy / l * w, a[1] - dx / l * w]); } g.beginPath(); g.moveTo(...L[0]); for (const p of L) g.lineTo(...p); for (const p of R.reverse()) g.lineTo(...p); g.closePath(); g.fill(); }

/** Tường nhựa cây bắn toé: tua dày ngả về sau, dính nhau ở gốc bằng mép tròn như chất lỏng, đỉnh nhọn hoắt. */
export function song(seed) {
  const W = 2048, H = 512, r = rng(seed), [c, g] = cv(W, H), tua = [];
  let x = 40; while (x < W + 40) { const k = x / W, to = r() < .5 || x < 620, h = (x < 620 ? 430 + 60 * r() : to ? 320 + 160 * r() : 130 + 120 * r()) * (1.05 - .42 * k), ng = h * (.55 + .5 * r()), w = (to ? 34 : 18) + 14 * r(); tua.push({ x, h, ng, w, c: .25 + .3 * r() }); if (to) tua.push({ x: x - ng * .3, h: h * .62, ng: ng * 1.0, w: w * .6, c: .1, y: h * .22 }); x += (to ? 165 : 100) + 60 * r(); }
  const P = q => k => [q.x + 60 - q.ng * 1.15 * k, H - 74 - (q.y || 0) - q.h * .93 * k ** (1.5 + q.c * 1.6)];
  g.fillStyle = '#fff'; net(g, k => [W * (1.02 - 1.04 * k), H - 74 - 12 * Math.sin(k * 40)], k => 17 + 9 * Math.sin(k * 23), 160);
  for (const q of tua) net(g, P(q), k => q.w * (1 - k) ** .85 + 3, 30);
  for (let i = 0; i + 1 < tua.length; i++) if (r() < .45) { const a = P(tua[i])(.35 + .2 * r()), b = P(tua[i + 1])(.12 + .2 * r()); net(g, k => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + 34 * Math.sin(k * PI)], k => 15 - 6 * Math.sin(k * PI), 16); }
  // làm dính như chất lỏng: nhoè rồi cắt ngưỡng
  const m = nhoe(c, 13), d = m.getContext('2d').getImageData(0, 0, W, H); for (let i = 0; i < d.data.length; i += 4) { const v = Math.max(0, Math.min(255, (d.data[i] - 118) * 9)); d.data[i] = d.data[i + 1] = d.data[i + 2] = v; } g.putImageData(d, 0, 0);
  for (const q of tua) net(g, P(q), k => q.w * .62 * (1 - k) ** .8, 30, .3, 1.12);
  for (let i = 0; i < 26; i++) { const a = r() * W, y = H - 150 - 300 * r() * (1 - .45 * a / W), l = 22 + 60 * r(), w = 3 + 4 * r(); net(g, k => [a - l * k, y - l * .7 * k], k => w * Math.sin(k * PI), 14); }
  return tex(ghep(c, nhoe(c, 15)));
}
/** Dải chém: một hai mảng cọ rộng hình lưỡi liềm, một mép sắc một mép tan, kèm vài sợi mảnh. */
export function chem(seed) {
  const W = 1024, H = 256, r = rng(seed), [c, g] = cv(W, H), [s, gs] = cv(W, H); g.globalCompositeOperation = gs.globalCompositeOperation = 'lighten';
  const mang = (y0, w, lech, a, b, v0, v1) => { const n = 26; for (let i = 0; i < n; i++) { const q = i / (n - 1), w1 = w * (1 - q), P = k => [W * (a + (b - a) * k), y0 + lech * (Math.sin(k * PI) - 1) * .6 + (w1 * .5) * Math.sin(k * PI) ** .8 * Math.sign(lech)], f = k => Math.max(.1, w1 * .5) * Math.sin(k * PI) ** .8; g.fillStyle = '#fff'; if (!i) net(g, P, f, 70); gs.fillStyle = `rgb(${255 * (v0 + (v1 - v0) * q ** .8) | 0},0,0)`; net(gs, P, k => f(k) + 1.5, 70); } };
  mang(78, 128, 26, 0, 1, .06, .97); mang(214, 34, -22, .1, .95, .04, .8);
  for (let i = 0; i < 4; i++) { const y = 18 + 220 * r(), a = .1 + r() * .25, b = 1 - r() * .3, w = 1.6 + 2.6 * r(), v = .2 + .5 * r(); for (const [q, f, e] of [[g, '#fff', 0], [gs, `rgb(${255 * v | 0},0,0)`, 1.5]]) { q.fillStyle = f; net(q, k => [W * (a + (b - a) * k), y + 12 * Math.sin(k * PI)], k => w * Math.sin(k * PI) ** .6 + e, 50); } }
  return tex(ghep(c, nhoe(c, 5), s));
}
/** Xoáy dưới chân: nét cọ tròn đồng tâm. */
export function xoay(seed) {
  const S = 1024, r = rng(seed), [c, g] = cv(S, S); g.translate(S / 2, S / 2); g.fillStyle = '#fff';
  for (let i = 0; i < 34; i++) { const R = i < 9 ? 440 + 48 * r() : 90 + 370 * Math.sqrt(r()), a = r() * TAU, l = (i < 9 ? 1.3 : .7) + 2 * r(), w = i < 9 ? 11 + 20 * r() : 5 + 21 * r(), dr = -(16 + 46 * r()); net(g, k => { const h = a + l * k, q = R + dr * k; return [q * Math.cos(h), q * Math.sin(h)]; }, k => w * Math.sin(k * PI) ** .6 * (1 - .55 * k), 46); }
  return tex(ghep(c, nhoe(c, 9)));
}
/** Pháp trận hoa sen: tự thiết kế, nét đơn. */
export function tran() {
  const S = 2048, [c, g] = cv(S, S), r = rng(5); g.translate(S / 2, S / 2); g.strokeStyle = g.fillStyle = '#fff'; g.lineCap = 'round'; g.lineJoin = 'round';
  const vong = (R, w, a = 0, b = TAU) => { g.lineWidth = w * 1.25; g.beginPath(); g.arc(0, 0, R, a, b); g.stroke(); };
  vong(790, 17); vong(752, 6); vong(700, 6); vong(668, 13); for (let i = 0; i < 132; i++) { const a = i / 132 * TAU; g.lineWidth = 6; g.beginPath(); g.moveTo(674 * Math.cos(a), 674 * Math.sin(a)); g.lineTo(750 * Math.cos(a), 750 * Math.sin(a)); g.stroke(); } vong(726, 4);
  const canh = (l, w, dd = 7) => { g.lineWidth = dd; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-w, -l * .32, -w * .72, -l * .68, 0, -l); g.bezierCurveTo(w * .72, -l * .68, w, -l * .32, 0, 0); g.stroke(); };
  // ba đoá sen cài trên vành
  for (const a of [0, TAU / 3, 2 * TAU / 3]) { g.save(); g.rotate(a); g.translate(0, -716); g.fillStyle = '#000'; g.beginPath(); g.ellipse(0, -30, 96, 62, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; for (const [q, l, w] of [[0, 255, 48], [-.55, 215, 44], [.55, 215, 44], [-1.12, 190, 36], [1.12, 190, 36]]) { g.save(); g.rotate(q); canh(l, w, 10); canh(l * .6, w * .42, 6); g.restore(); } for (const q of [-.28, .28, -.86, .86]) { g.save(); g.rotate(q); g.lineWidth = 6; g.beginPath(); g.moveTo(0, -120); g.lineTo(0, -232); g.stroke(); g.beginPath(); g.arc(0, -250, 17, 0, TAU); g.stroke(); g.restore(); } for (const [q, l] of [[2.2, 120], [-2.2, 120], [PI, 100]]) { g.save(); g.rotate(q); canh(l, 34, 9); g.restore(); } g.restore(); }
  // ba cụm cổ tự bịa, mỗi cụm vài chữ
  for (let k = 0; k < 9; k++) for (let i = 0; i < 6; i++) { g.save(); g.rotate(k / 9 * TAU + (i - 2.5) * .068 + .17); g.translate(0, -560); g.lineWidth = 9; g.beginPath(); g.moveTo(-11, -28); g.lineTo(-11, 28); if (r() < .7) { g.moveTo(-11, -26 + 20 * r()); g.lineTo(13, -20 + 36 * r()); } if (r() < .6) { g.moveTo(-11, 24 - 22 * r()); g.lineTo(13, 24 - 40 * r()); } if (r() < .5) { g.moveTo(13, -26); g.lineTo(13, 26); } g.stroke(); g.restore(); }
  vong(392, 11, .35, TAU - .5); vong(366, 5, 0, TAU);
  // sen lớn ở giữa, đế hướng xuống, lửa xoắn trong lòng
  g.save(); g.translate(0, 150); for (const [q, l, w, d] of [[0, 330, 92, 12], [-.42, 330, 84, 12], [.42, 330, 84, 12], [-.86, 345, 76, 12], [.86, 345, 76, 12], [-1.28, 350, 60, 12], [1.28, 350, 60, 12]]) { g.save(); g.rotate(q); g.fillStyle = '#000'; canh(l, w, d); g.fill(); canh(l, w, d); canh(l * .72, w * .45, 6); g.restore(); } g.fillStyle = '#fff'; for (let i = -3; i <= 3; i++) { g.save(); g.rotate(PI + i * .3); g.translate(0, -(60 + 14 * (3 - Math.abs(i)))); canh(120 - 12 * Math.abs(i), 20, 8); g.beginPath(); g.arc(0, -150 + 10 * Math.abs(i), 9, 0, TAU); g.fill(); g.restore(); } g.restore();
  g.save(); g.translate(0, -150); g.fillStyle = '#000'; g.beginPath(); g.arc(0, 0, 128, 0, TAU); g.fill(); vong(128, 11); g.fillStyle = '#fff'; net(g, k => { const a = -PI / 2 + k * 5.2, R = 104 - 74 * k; return [R * Math.cos(a), R * Math.sin(a)]; }, k => 15 * Math.sin(Math.min(1, k * 1.2 + .06) * PI) ** .7, 60); net(g, k => [22 * Math.sin(k * 5), 66 - 152 * k], k => 20 * Math.sin(k * PI) ** .9 * (1 - .4 * k), 40); g.restore();
  return tex(ghep(c, nhoe(c, 14)));
}
/** Thảm lá: R hình, G nhoè, B sắc độ từng lá. */
export function tham(seed) {
  const W = 2048, H = 512, r = rng(seed), [c, g] = cv(W, H), [s, gs] = cv(W, H); gs.fillStyle = '#777'; gs.fillRect(0, 0, W, H);
  const la = (x, y, l, a, w, v) => { for (const [q, f] of [[g, '#fff'], [gs, `rgb(${v},0,0)`]]) { q.save(); q.translate(x, y); q.rotate(a); q.fillStyle = f; q.beginPath(); q.moveTo(-l, 0); q.quadraticCurveTo(-l * .1, -w * 1.5, l, 0); q.quadraticCurveTo(-l * .1, w * 1.5, -l, 0); q.fill(); q.restore(); } };
  const bien = k => (H * .5 - 46) * (.80 + .09 * Math.sin(k * 13) + .07 * Math.sin(k * 37 + 1) + .05 * Math.sin(k * 71)) * Math.min(1, .55 + k * 5) * Math.min(1, .28 + (1 - k) * 4.2);
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(34, H / 2); for (let i = 0; i <= 120; i++) { const k = i / 120; g.lineTo(34 + k * (W - 90), H / 2 - bien(k) * .86); } for (let i = 120; i >= 0; i--) { const k = i / 120; g.lineTo(34 + k * (W - 90), H / 2 + bien(k) * .86); } g.fill();
  for (let i = 0; i < 1500; i++) { const k = r(), side = r() < .55 ? (r() < .5 ? 1 : -1) * (.78 + .24 * r()) : 2 * r() - 1; la(34 + k * (W - 90), H / 2 + bien(k) * side, (Math.abs(side) > .75 ? 26 : 14) + 34 * r(), r() * TAU, (Math.abs(side) > .75 ? 13 : 6) + 10 * r(), 112 + 34 * r() | 0); }
  return tex(ghep(c, nhoe(c, 20), s));
}
/** Sàn đá: gạch chữ nhật không đều, rãnh nổi sáng hơn lòng gạch, lặp được. */
export function san(seed) {
  const S = 2048, r = rng(seed), [c, g] = cv(S, S); g.fillStyle = '#2b2823'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 26000; i++) { const v = 40 + 60 * r() | 0; g.fillStyle = `rgba(${v + 14},${v + 10},${v},.16)`; const z = 1 + 5 * r(); g.fillRect(r() * S, r() * S, z, z); }
  const N = 9; const cat = () => { const a = [0]; for (let i = 0; i < N; i++) a.push(a[i] + .72 + .6 * r()); return a.map(v => v / a[N] * S); }; const hang = cat();
  for (let j = 0; j < N; j++) { const cot = cat(); for (let i = 0; i < N; i++) { const m = 19 + 9 * r(), x = cot[i] + m, y = hang[j] + m, w = cot[i + 1] - cot[i] - 2 * m, h = hang[j + 1] - hang[j] - 2 * m, k = (r() - .5) * .014; g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(k); g.lineWidth = 7; g.strokeStyle = 'rgba(74,69,61,.7)'; g.strokeRect(-w / 2, -h / 2, w, h); g.lineWidth = 4; g.strokeStyle = 'rgba(10,9,8,.8)'; g.strokeRect(-w / 2 + 7, -h / 2 + 7, w - 14, h - 14); const v = 25 + 8 * r() | 0; g.fillStyle = `rgb(${v + 5},${v + 2},${v})`; g.fillRect(-w / 2 + 8, -h / 2 + 8, w - 16, h - 16); for (let q = 0; q < 190; q++) { const u = r(); g.fillStyle = u < .93 ? `rgba(${u < .45 ? '0,0,0' : '92,86,76'},${.25 * r()})` : 'rgba(170,164,150,.4)'; const z = 1 + (u < .93 ? 7 : 3) * r(); g.fillRect((r() - .5) * (w - 22), (r() - .5) * (h - 22), z, z * (.5 + r())); } g.restore(); } }
  const t = tex(c, true); t.wrapT = T.RepeatWrapping; t.anisotropy = 16; return t;
}
