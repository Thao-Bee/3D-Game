// Mọi hình vẽ của chiêu Thiên Âm Khánh: tự vẽ bằng nét véc-tơ và nhiễu, chạy một lần lúc mở trang.
import * as T from '../../vendor/three.module.js';

const PI = Math.PI, TAU = PI * 2;
export function rng(seed) {
  let x = seed >>> 0;
  return () => { x += 0x6d2b79f5; let t = x; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function canvas(w, h = w) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.lineCap = g.lineJoin = 'round';
  return [c, g];
}
function lamNhoe(c, px) { const [d, g] = canvas(c.width, c.height); g.filter = `blur(${px}px)`; g.drawImage(c, 0, 0); return d; }
/** Gộp ba ảnh xám vào ba kênh R, G, B. */
function gopKenh(r, g_, b) {
  const w = r.width, h = r.height, [c, g] = canvas(w, h);
  const doc = q => q && q.getContext('2d').getImageData(0, 0, w, h).data, A = doc(r), B = doc(g_), C = doc(b), o = g.createImageData(w, h);
  for (let i = 0; i < o.data.length; i += 4) { o.data[i] = A[i]; o.data[i + 1] = B ? B[i] : 0; o.data[i + 2] = C ? C[i] : 0; o.data[i + 3] = 255; }
  g.putImageData(o, 0, 0);
  const t = new T.CanvasTexture(c); t.anisotropy = 8; return t;
}

/** Nhiễu lặp được. R: khói mềm, G: sợi điện (gờ), B: hạt mịn, A: khói mềm thứ hai. */
export function nhieu() {
  const S = 512, data = new Uint8Array(S * S * 4);
  const lop = (seed, P) => { const r = rng(seed), a = new Float32Array(P * P).map(r); return (x, y) => { const u = x * P / S, v = y * P / S, i = u | 0, j = v | 0; let f = u - i, k = v - j; f = f * f * f * (f * (f * 6 - 15) + 10); k = k * k * k * (k * (k * 6 - 15) + 10); const I = (i + 1) % P, J = (j + 1) % P, a0 = a[j * P + i], b0 = a[j * P + I], c0 = a[J * P + i], d0 = a[J * P + I]; return (a0 + (b0 - a0) * f) * (1 - k) + (c0 + (d0 - c0) * f) * k; }; };
  const bo = (s, ps) => ps.map((p, i) => lop(s + i * 17, p)), R = bo(1, [4, 8, 16, 32, 64]), G = bo(101, [5, 10, 20, 40]), B = bo(201, [32, 64, 128]), A = bo(301, [6, 12, 24, 48]);
  const tong = (L, x, y) => { let s = 0, w = 1, z = 0; for (const f of L) { s += f(x, y) * w; z += w; w *= .55; } return s / z; };
  const go = (L, x, y) => { let s = 0, w = 1, z = 0; for (const f of L) { s += (1 - Math.abs(f(x, y) * 2 - 1)) ** 3 * w; z += w; w *= .6; } return s / z; };
  const gian = v => Math.max(0, Math.min(255, ((v - .5) * 1.7 + .5) * 255));
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = (y * S + x) * 4; data[i] = gian(tong(R, x, y)); data[i + 1] = Math.min(255, go(G, x, y) * 270); data[i + 2] = gian(tong(B, x, y)); data[i + 3] = gian(tong(A, x, y)); }
  const t = new T.DataTexture(data, S, S); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}

const vong = (g, R, w, a = 0, b = TAU, x = 0, y = 0) => { g.lineWidth = w; g.beginPath(); g.arc(x, y, R, a, b); g.stroke(); };
const quay = (g, a, f) => { g.save(); g.rotate(a); f(); g.restore(); };
/** Một dây xoắn ốc cuộn đầu, nét thuôn. */
function cuon(g, x, y, R, a0, chieu, vongQuay, w) {
  for (let i = 0; i < 46; i++) { const k = i / 46, q = (i + 1.4) / 46, p = z => { const r = R * (1 - z) ** .8, a = a0 + chieu * z * vongQuay * TAU; return [x + r * Math.cos(a), y + r * Math.sin(a)]; }; g.lineWidth = w * (.35 + .65 * Math.sin(Math.min(1, k * 1.15 + .05) * PI)); g.beginPath(); g.moveTo(...p(k)); g.lineTo(...p(Math.min(1, q))); g.stroke(); }
}

/** Mặt khánh. R: đoá sen nét sáng, G: phù điêu tâm vàng (độ cao), B: quầng của nét. Bán kính 1 = mép mặt khánh. */
export function matKhanh() {
  const S = 2048, H = S / 2, [c, g] = canvas(S), [v, gv] = canvas(S);
  g.translate(H, H); g.strokeStyle = '#fff';
  // cánh sen: thân phình rồi thắt lại ở mũi nhọn
  const canh = (r0, r1, w) => { const l = r1 - r0; g.beginPath(); g.moveTo(-w * .5, -r0); g.bezierCurveTo(-w * 1.25, -(r0 + l * .42), -w * 1.05, -(r0 + l * .78), -w * .3, -(r0 + l * .9)); g.quadraticCurveTo(-w * .08, -(r0 + l * .94), 0, -r1); g.quadraticCurveTo(w * .08, -(r0 + l * .94), w * .3, -(r0 + l * .9)); g.bezierCurveTo(w * 1.05, -(r0 + l * .78), w * 1.25, -(r0 + l * .42), w * .5, -r0); };
  const ve = (n, lech, r0, r1, w, ds) => { for (let i = 0; i < n; i++) quay(g, (i + lech) / n * TAU, () => { canh(r0, r1, w); g.fillStyle = '#000'; g.fill(); for (const [k, d] of ds) { canh(r0, r0 + (r1 - r0) * k, w * (k * 1.25 - .25)); g.lineWidth = d; g.stroke(); } }); };
  ve(12, .5, 300, 775, 118, [[1, 13], [.9, 6]]);
  ve(12, 0, 300, 720, 112, [[1, 13], [.86, 7], [.6, 9]]);
  ve(12, .5, 300, 560, 72, [[1, 10], [.72, 6]]);
  // tua nhuỵ sát tâm vàng
  for (let i = 0; i < 60; i++) quay(g, i / 60 * TAU, () => { g.lineWidth = i % 2 ? 5 : 8; g.beginPath(); g.moveTo(0, -305); g.lineTo(0, i % 2 ? -365 : -410); g.stroke(); });
  g.fillStyle = '#000'; g.beginPath(); g.arc(0, 0, 298, 0, TAU); g.fill(); vong(g, 306, 9);
  // tâm vàng: vành, bốn cụm mây cuộn, mắt giữa
  gv.translate(H, H); gv.strokeStyle = '#fff'; gv.fillStyle = '#777'; gv.beginPath(); gv.arc(0, 0, 292, 0, TAU); gv.fill();
  vong(gv, 284, 13); vong(gv, 246, 7); vong(gv, 92, 20); vong(gv, 62, 8);
  for (let i = 0; i < 4; i++) quay(gv, i * PI / 2, () => { for (const s of [-1, 1]) { cuon(gv, s * 54, -165, 46, s > 0 ? PI : 0, s, 1.35, 15); cuon(gv, s * 104, -122, 30, s > 0 ? PI : 0, -s, 1.1, 11); } gv.lineWidth = 17; gv.beginPath(); gv.moveTo(0, -96); gv.lineTo(0, -236); gv.stroke(); gv.lineWidth = 8; gv.strokeRect(-26, -272 + 34, 52, 20); });
  gv.fillStyle = '#fff'; gv.beginPath(); gv.arc(0, 0, 44, 0, TAU); gv.fill();
  return gopKenh(c, lamNhoe(v, 2.5), lamNhoe(c, 16));
}

/** Pháp trận dưới đất. R: nét, G: quầng. Bán kính 1 = vành ngoài. */
export function trapTran() {
  const S = 2048, H = S / 2, [c, g] = canvas(S), r = rng(41); g.translate(H, H); g.strokeStyle = '#fff';
  const K = 960; vong(g, K * .97, 7); vong(g, K * .94, 3); vong(g, K * .60, 5); vong(g, K * .575, 3); vong(g, K * .41, 6); vong(g, K * .26, 3);
  // mắt trận hình hoa sáu cánh nhọn
  for (let i = 0; i < 6; i++) quay(g, i / 6 * TAU, () => { g.lineWidth = 7; g.beginPath(); g.moveTo(-88, -118); g.quadraticCurveTo(-30, -150, 0, -205); g.quadraticCurveTo(30, -150, 88, -118); g.stroke(); });
  vong(g, 118, 8); vong(g, 84, 4); vong(g, 46, 7); for (let i = 0; i < 24; i++) quay(g, i / 24 * TAU, () => { g.lineWidth = 3; g.beginPath(); g.moveTo(0, -52); g.quadraticCurveTo(12, -70, 0, -82); g.stroke(); });
  // tám ấn vuông hồi văn
  for (let i = 0; i < 8; i++) quay(g, i / 8 * TAU, () => { g.save(); g.translate(0, -K * .36); if (i % 2) g.scale(.62, .62); g.fillStyle = '#000'; g.fillRect(-72, -72, 144, 144); g.lineWidth = 9; g.strokeRect(-64, -64, 128, 128); g.lineWidth = 8; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 10, -46); g.lineTo(s * 46, -46); g.lineTo(s * 46, -8); g.lineTo(s * 24, -8); g.lineTo(s * 24, -26); g.stroke(); g.beginPath(); g.moveTo(s * 10, 46); g.lineTo(s * 46, 46); g.lineTo(s * 46, 12); g.lineTo(s * 10, 12); g.stroke(); } g.beginPath(); g.moveTo(0, -50); g.lineTo(0, 50); g.stroke(); g.restore(); });
  // vành mây cuộn và mũi nhọn
  for (let i = 0; i < 16; i++) quay(g, i / 16 * TAU, () => { cuon(g, 0, -K * .77, 88, PI * .5, i % 2 ? 1 : -1, 1.5, 8); g.lineWidth = 5; g.beginPath(); g.moveTo(-120, -K * .62); g.quadraticCurveTo(0, -K * .72, 120, -K * .62); g.stroke(); });
  for (let i = 0; i < 8; i++) quay(g, (i + .5) / 8 * TAU, () => { g.lineWidth = 6; g.fillStyle = '#000'; g.beginPath(); g.moveTo(-50, -K * .94); g.lineTo(0, -K * 1.04); g.lineTo(50, -K * .94); g.lineTo(0, -K * .87); g.closePath(); g.fill(); g.stroke(); });
  for (let i = 0; i < 90; i++) { const a = r() * TAU, R = K * (.44 + .5 * r()); vong(g, R, 1.5 + 2.5 * r(), a, a + .1 + .35 * r()); }
  return gopKenh(c, lamNhoe(c, 12));
}

/** Xoáy sáng dưới chân mỗi người và ở các mắt trận nhỏ. */
export function xoayNho() {
  const S = 512, [c, g] = canvas(S), r = rng(9); g.translate(S / 2, S / 2); g.strokeStyle = '#fff';
  for (let i = 0; i < 58; i++) { const R = 26 + 215 * r() ** .8, a = r() * TAU, l = .5 + 1.9 * r(), w = 1 + 5 * r() * (R > 170 ? 1.2 : .7); for (let k = 0; k < 18; k++) { const q = k / 18; g.lineWidth = Math.max(.4, w * Math.sin(q * PI)); g.beginPath(); g.arc(0, 0, R * (1 - .1 * q), a + l * q, a + l * (q + .07)); g.stroke(); } }
  return gopKenh(c, lamNhoe(c, 9));
}

/** Nét bùa cuộn bay ra khỏi trận. */
export function netBua() {
  const S = 512, [c, g] = canvas(S); g.translate(S / 2, S / 2); g.strokeStyle = '#fff';
  cuon(g, 60, -60, 120, PI * .8, 1, 1.6, 14); cuon(g, -40, 70, 70, 0, -1, 1.2, 9); g.lineWidth = 9; g.beginPath(); g.moveTo(-60, -50); g.quadraticCurveTo(-170, 20, -200, 180); g.stroke(); g.lineWidth = 5; g.beginPath(); g.moveTo(-190, 60); g.quadraticCurveTo(-60, 0, 20, 60); g.stroke();
  return gopKenh(c, lamNhoe(c, 8));
}

/**
 * Bảng bóng hình 4 x 2 ô: hàng trên 4 dáng người chạy (nhìn từ lưng), hàng dưới: thú gai, thú vòi, quỷ cánh, chim.
 * R: hình, G: hình nhoè (tính viền sáng), B: sắc độ bên trong.
 */
export function bongHinh() {
  const O = 512, [c, g] = canvas(O * 4, O * 2), [m, gm] = canvas(O * 4, O * 2), r = rng(77);
  const o = (i, f) => { for (const q of [g, gm]) { q.save(); q.beginPath(); q.rect((i % 4) * O, (i >> 2) * O, O, O); q.clip(); q.translate((i % 4) * O + O / 2, (i >> 2) * O + O - 14); } f(); g.restore(); gm.restore(); };
  const to = (ve, sac = 140) => { g.fillStyle = g.strokeStyle = '#fff'; ve(g); g.fill(); const q = gm.createLinearGradient(-160, 0, 160, 0); q.addColorStop(0, `rgb(${sac * .55 | 0},0,0)`); q.addColorStop(.6, `rgb(${sac},0,0)`); q.addColorStop(1, `rgb(${sac * .5 | 0},0,0)`); gm.fillStyle = q; ve(gm); gm.fill(); };
  const chi = (x0, y0, x1, y1, x2, y2, w0, w1, sac) => { for (const [q, m_] of [[g, '#fff'], [gm, `rgb(${sac},0,0)`]]) { q.strokeStyle = m_; q.lineCap = 'round'; for (let i = 0; i < 14; i++) { const k = i / 14, z = (i + 1) / 14, p = k => [(1 - k) ** 2 * x0 + 2 * k * (1 - k) * x1 + k * k * x2, (1 - k) ** 2 * y0 + 2 * k * (1 - k) * y1 + k * k * y2]; q.lineWidth = w0 + (w1 - w0) * k; q.beginPath(); q.moveTo(...p(k)); q.lineTo(...p(z)); q.stroke(); } } };
  for (let i = 0; i < 4; i++) o(i, () => {
    const s = i % 2 ? 1 : -1, ng = [14, -10, 24, -22][i];
    chi(-24, -190, -30 - s * 16, -90, -34 - s * 40, -6, 44, 26, 60); chi(24, -190, 34, -100, 32 - s * 22, -40, 44, 26, 80);
    to(q => { q.beginPath(); q.moveTo(-52 + ng, -372); q.quadraticCurveTo(-64, -250, -92 - s * 20, -70 - 20 * i % 3); q.quadraticCurveTo(-20, -96, 20, -60); q.quadraticCurveTo(70, -90, 88 - s * 22, -76); q.quadraticCurveTo(66, -250, 54 + ng, -372); q.quadraticCurveTo(ng, -402, -52 + ng, -372); }, 170);
    chi(-48 + ng, -362, -110, -300, -84 - s * 44, -232, 36, 22, 120); chi(50 + ng, -362, 112, -310, 104 - s * 40, -240, 36, 22, 150);
    to(q => { q.beginPath(); q.ellipse(ng * 1.2, -424, 32, 40, 0, 0, TAU); }, 70); chi(ng * 1.2, -440, ng - 8, -380, ng - s * 20, -300, 42, 12, 40);
  });
  const gai = (x, y, a, l, w, sac = 90) => chi(x, y, x + Math.cos(a) * l * .6, y + Math.sin(a) * l * .5, x + Math.cos(a) * l, y + Math.sin(a) * l, w, 1, sac);
  o(4, () => { // thú gai lưng gù, nhìn từ sau
    for (const [x, x2, w] of [[-120, -165, 78], [-50, -66, 66], [66, 58, 66], [130, 178, 78]]) chi(x, -170, x2 * 1.12, -90, x2, -16, w, w * .62, 70);
    to(q => { q.beginPath(); q.ellipse(0, -205, 190, 118, 0, 0, TAU); }, 120); to(q => { q.beginPath(); q.ellipse(-10, -270, 128, 82, 0, 0, TAU); }, 150); to(q => { q.beginPath(); q.ellipse(70, -160, 74, 62, 0, 0, TAU); }, 90);
    for (let i = 0; i < 34; i++) { const a = -PI * (.08 + .84 * i / 33), x = Math.cos(a) * 165, y = -235 + Math.sin(a) * 105; gai(x, y, a + (r() - .5) * .5, 38 + 62 * r(), 26, 80 + 80 * r()); }
    for (let i = 0; i < 26; i++) gai((r() - .5) * 260, -200 - 100 * r(), -PI * (.3 + .4 * r()), 40 + 30 * r(), 22, 60 + 130 * r());
  });
  o(5, () => { // thú thân voi, đuôi dài dựng ngược
    for (const [x, x2, w] of [[-80, -110, 84], [-10, -8, 70], [90, 100, 84]]) chi(x, -150, x2, -80, x2, -18, w, w * .7, 70);
    to(q => { q.beginPath(); q.ellipse(0, -180, 150, 104, 0, 0, TAU); }, 120); to(q => { q.beginPath(); q.ellipse(40, -235, 100, 66, .2, 0, TAU); }, 140);
    chi(-70, -200, -215, -250, -128, -488, 66, 12, 100); for (let i = 0; i < 18; i++) gai(-60 + 200 * r(), -240 - 40 * r(), -PI * (.25 + .4 * r()), 34 + 34 * r(), 20, 60 + 110 * r());
    for (let i = 0; i < 12; i++) { const k = .25 + .06 * i, x = (1 - k) ** 2 * -70 + 2 * k * (1 - k) * -215 + k * k * -128, y = (1 - k) ** 2 * -200 + 2 * k * (1 - k) * -250 + k * k * -488; gai(x, y, PI + .5, 26, 14, 70); }
  });
  o(6, () => { // quỷ có cánh, bay
    for (const s of [-1, 1]) { to(q => { q.beginPath(); q.moveTo(s * 20, -330); q.quadraticCurveTo(s * 90, -440, s * 236, -462); q.quadraticCurveTo(s * 214, -380, s * 226, -300); q.quadraticCurveTo(s * 176, -340, s * 156, -262); q.quadraticCurveTo(s * 116, -312, s * 92, -232); q.quadraticCurveTo(s * 66, -290, s * 18, -262); }, 60); for (const [x, y] of [[236, -462], [226, -300], [156, -262], [92, -232]]) chi(s * 26, -326, s * x * .55, y - 26, s * x, y, 11, 3, 170); chi(s * 34, -318, s * 96, -272, s * 62, -196, 30, 15, 110); chi(s * 18, -210, s * 62, -140, s * 30, -62, 42, 16, 90); gai(s * 30, -64, PI / 2 - s * .4, 34, 12); }
    to(q => { q.beginPath(); q.ellipse(0, -272, 46, 78, 0, 0, TAU); }, 130); to(q => { q.beginPath(); q.ellipse(0, -368, 25, 32, 0, 0, TAU); }, 90); for (const s of [-1, 1]) gai(s * 14, -390, -PI / 2 + s * .5, 54, 13); chi(0, -200, 50, -110, -34, -20, 20, 4, 80);
  });
  o(7, () => { for (const s of [-1, 1]) to(q => { q.beginPath(); q.moveTo(0, -240); q.quadraticCurveTo(s * 90, -330, s * 220, -250); q.quadraticCurveTo(s * 100, -262, 0, -190); }, 80); to(q => { q.beginPath(); q.ellipse(0, -210, 26, 66, .2, 0, TAU); }, 100); });
  return gopKenh(c, lamNhoe(c, 13), m);
}
