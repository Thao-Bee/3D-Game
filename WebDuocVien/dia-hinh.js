// Dược Viên Lạc Vân: bố cục dựng lại từ cảnh phim. Máy quay phim đứng ở gốc (0, 8.4, 0) nhìn về -z.
// Đơn vị mét, sân nhà tranh ở cao độ 0, hồ xa -0.6, hồ dưới -11.
import { kep, tron, S, nh, fbm, cong, rng } from './nen.js';
export const B = .5, N = 1025, NUA = 256, KT = 512; // ô lưới, số điểm, nửa cạnh
export const HO_XA = -.6, HO_DUOI = -11;
// Vách núi chính: x, z, cao độ mép trên
export const VACH = cong([[-60, 150, 30], [-34, 110, 36], [-22, 70, 34], [-17, 40, 40], [-11, 14, 42], [-12, -2, 44], [-14, -16, 45], [-19, -34, 47], [-25, -54, 47], [-32, -74, 48], [-43, -94, 46], [-51, -112, 42], [-47, -126, 39], [-30, -134, 38], [-20, -146, 33], [-11, -152, 31], [0, -147, 25], [9, -150, 19], [15, -161, 15], [9, -180, 26], [-8, -205, 48], [-26, -240, 66], [-34, -300, 74]], 10);
// Núi đá vôi: x, z, bán kính chân, cao độ đỉnh, cao độ chân, xoay
export const NUI = [[28, -232, 19, 45, -3], [45, -238, 11, 27, -3], [58, -262, 13, 20, -3], [92, -420, 24, 64, -3], [70, -455, 18, 44, -3], [106, -302, 25, 47, -3], [128, -306, 15, 28, -3], [94, -172, 15, 31, -4], [108, -166, 14, 34, -4], [80, -180, 8, 16, -4], [122, -150, 18, 40, -4], [-50, -330, 95, 150, -4], [-90, -215, 60, 118, -8], [-98, -120, 45, 88, -8], [-86, -40, 42, 92, -8], [-82, 40, 45, 80, -8],
  [112, -100, 22, 52, 0], [138, -60, 30, 74, 0], [116, -22, 20, 46, -4], [132, 22, 27, 62, -6], [112, 66, 21, 44, -9], [84, 104, 26, 66, -10], [44, 128, 22, 48, -10], [8, 146, 28, 74, -10], [-28, 165, 24, 52, -8], [66, 60, 7, 6, -12], [40, 88, 6, 2, -12]];
export const DUONG = [
  { w: .8, p: [[-2, 2.4, 6.7], [-7.2, -12, 5.2], [-12.4, -30, 2.9], [-15.5, -45, .7], [-11, -56, .05], [-6.5, -66, 0]] },
  { w: 1, p: [[-2, 2.4, 6.7], [-3, 14, 4.6], [-6, 32, .2], [-6, 52, -5.4], [4, 68, -8.6], [24, 76, -9.6], [48, 72, -9.7], [66, 44, -9.4], [72, 14, -8.2], [70, -14, -5.8], [64, -38, -2.6], [54, -53, -1.7], [40, -56, -1.9], [27, -54.5, -2], [15, -53, -1.7], [6, -57, -1], [-3, -62, -.3], [-7, -68, 0]] },
  { w: .9, p: [[-7, -68, 0], [-6, -80, 0], [1, -92, -.1], [6, -104, -.2], [10, -120, -.3], [15, -138, -.3], [24, -156, -.3], [40, -166, -.25]] },
  { w: 1.1, p: [[40, -166, -.25], [58, -160, -.2], [70, -140, .4], [74, -110, 1], [70, -80, .2], [62, -60, -1.4], [54, -53, -1.7]] },
  { w: 1.1, p: [[-3, -62, -.3], [2, -72, -.4], [6, -84, -.4], [6, -104, -.2]] }];
export const NHA = [{ x: -13.4, z: -76, g: .41, L: 17.5, W: 7, H: 3.1 }, { x: -2.6, z: -107, g: .62, L: 11.5, W: 6, H: 2.8 }]; // g: góc quay, mặt nhà quay về +x của nhà
export const RUONG = [{ x: -3.6, z: -54.2, g: .72, a: 6.5, b: 3.1, cay: 0 }, { x: 1.6, z: -67.5, g: .75, a: 7.4, b: 3.6, cay: 1 }, { x: 8.6, z: -78, g: .82, a: 6.6, b: 4.2, cay: 2 }, { x: 11, z: -93, g: .95, a: 6, b: 3.6, cay: 0 }];
export const VONG_DAI = [-1.8, 2.6, 6.7];
const nenHo = (x, z) => tron(tron(-2.1, -.95, S(-60, -160, z)), tron(-3.2, -10.4, S(-49, -15, z)), S(-56, -50, z + 3 * (nh(x * .08, 3) - .5)));
// ---- Bậc hồ ngọc: x, z, bán kính, mực nước, sắc (0 xanh ngọc, 1 xanh lam)
export const HO = [[1.5, -49.6, 5.0, -2.5, .35], [.3, -44.6, 4.3, -4.0, .45], [-1, -38.6, 5.0, -5.8, .15], [6.6, -31.5, 5.6, -7.9, .1], [16.5, -40.5, 8.6, -5.9, 0], [27, -46.8, 7.0, -4.0, .05], [30, -34, 8.6, -7.0, .1], [42, -44.5, 7.4, -4.8, .1], [18, -27.5, 7.2, -8.6, .15], [10.2, -44.5, 3.6, -4.9, .5], [-2.2, -29.6, 5.2, -7.5, .3], [3.4, -22.4, 5, -9.1, .2], [-4.6, -20.6, 3.8, -8.7, .25],
  [18.5, -64, 6.4, -2.0, .75], [31, -63.5, 7.2, -1.9, .55], [44, -66, 7, -1.7, .5], [23, -76, 6.6, -1.4, .6], [36, -78.5, 8, -1.2, .7], [24.5, -89, 6, -1.05, .55], [50, -82, 7, -.95, .8]].map(([x, z, r, y, m]) => ({ x, z, r, y, m }));
{ const r = rng(19); for (let i = 0; i < 2600; i++) { const z = -160 + 147 * r(), tren = z < -57, x = tren ? 15 + 47 * r() : -2 + 60 * r(), R = 4 + 4.6 * r(); if (!tren && z > -51 && (x < 4 + (z + 40) * .2 || x > 62 + (z + 50) * .1)) continue; if (Math.abs(z + 54.5) < R + 2) continue; if (tren && (x - R < 14 - 4 * S(-100, -150, z) || x + R > 66)) continue; let ok = true; for (const h of HO) if (Math.hypot(h.x - x, h.z - z) < (h.r + R) * .90) { ok = false; break; } if (!ok) continue;
    let y = nenHo(x, z) + .45 + .5 * r(); for (const h of HO) { const d = Math.hypot(h.x - x, h.z - z); if (d < h.r + R + 1.5 && Math.abs(h.y - y) < .4) y = h.y + (y >= h.y ? .45 : -.45); } HO.push({ x, z, r: R, y, m: kep((tren ? .55 : .12) + .5 * (r() - .5)) }); } }
HO.forEach((h, i) => { const s = i * 7.3; h.bk = g => h.r * (1 + .20 * Math.sin(g * 2 + s) + .11 * Math.sin(g * 3 + s * 2.1) + .055 * Math.sin(g * 5 + s * 3.3) + .025 * Math.sin(g * 9 + s)); h.sau = .9 + .5 * (i % 3) / 2; });
const O = 8, luoi = new Map(); HO.forEach(h => { const R = h.r * 1.4 + 6; for (let a = Math.floor((h.x - R) / O); a <= (h.x + R) / O; a++) for (let b = Math.floor((h.z - R) / O); b <= (h.z + R) / O; b++) { const k = a * 999 + b; luoi.get(k)?.push(h) ?? luoi.set(k, [h]); } }); const hoGan = (x, z) => luoi.get(Math.floor(x / O) * 999 + Math.floor(z / O)) || [];
/** Khoảng cách tới bờ hồ h: âm là trong nước. */
export const toiHo = (h, x, z) => { const dx = x - h.x, dz = z - h.z; return Math.hypot(dx, dz) - h.bk(Math.atan2(dz, dx)); };
/** Hồ bậc chứa điểm này (cao nhất), nếu có. */
export function trongHo(x, z, le = 0) { let q = null; for (const h of hoGan(x, z)) if (toiHo(h, x, z) < le && (!q || h.y > q.y)) q = h; return q; }

const H = new Float32Array(N * N), AO = new Float32Array(N * N), dV = new Float32Array(N * N).fill(99), hV = new Float32Array(N * N), dD = new Float32Array(N * N).fill(99), hD = new Float32Array(N * N), wD = new Float32Array(N * N).fill(1.5);
export const mat = { co: new Uint8Array(N * N * 4) }; // R cỏ, G đường, B rêu ẩm, A đất ruộng
const oi = v => Math.min(N - 1, Math.max(0, Math.round((v + NUA) / B)));
function gan(P, R, f) { for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], x0 = oi(Math.min(a[0], b[0]) - R), x1 = oi(Math.max(a[0], b[0]) + R), z0 = oi(Math.min(a[1], b[1]) - R), z1 = oi(Math.max(a[1], b[1]) + R), dx = b[0] - a[0], dz = b[1] - a[1], l = dx * dx + dz * dz || 1;
  for (let j = z0; j <= z1; j++) for (let k = x0; k <= x1; k++) { const px = k * B - NUA, pz = j * B - NUA, t = kep(((px - a[0]) * dx + (pz - a[1]) * dz) / l), d = Math.hypot(px - a[0] - dx * t, pz - a[1] - dz * t); f(j * N + k, d, tron(a[2], b[2], t), dx * (pz - a[1]) - dz * (px - a[0])); } } }
gan(VACH, 34, (i, d, h, s) => { if (d < Math.abs(dV[i])) { dV[i] = s < 0 ? -d : d; hV[i] = h; } }); // âm: phía sau vách (trong lòng núi)
for (const D of DUONG) { const q = D.q = cong(D.p, 10); gan(q, 9, (i, d, h) => { if (d < dD[i]) { dD[i] = d; hD[i] = h; wD[i] = D.w; } }); }
export const trongO = (o, x, z, le = 0) => { const c = Math.cos(o.g), s = Math.sin(o.g), dx = x - o.x, dz = z - o.z, u = dx * c + dz * s, v = -dx * s + dz * c; return [u, v, Math.max(Math.abs(u) - (o.a ?? o.W / 2) - le, Math.abs(v) - (o.b ?? o.L / 2) - le)]; };
const sauVach = (x, z) => { let a = 1e9, s = 1; for (let i = 0; i < VACH.length - 1; i += 3) { const p = VACH[i], q = VACH[Math.min(i + 3, VACH.length - 1)], dx = q[0] - p[0], dz = q[1] - p[1], t = kep(((x - p[0]) * dx + (z - p[1]) * dz) / (dx * dx + dz * dz)), d = Math.hypot(x - p[0] - dx * t, z - p[1] - dz * t); if (d < a) { a = d; s = dx * (z - p[1]) - dz * (x - p[0]) < 0 ? -1 : 1; } } return s * a; };
const dT = new Float32Array(129 * 129), j_ = v => Math.round((v + NUA) / B); for (let j = 0; j < 129; j++) for (let k = 0; k < 129; k++) dT[j * 129 + k] = sauVach(k * 8 * B - NUA, j * 8 * B - NUA);
function cao(x, z, i) {
  { const v = dV[i] === 99 ? dT[(j_(z) >> 3) * 129 + (j_(x) >> 3)] : dV[i]; if (v < -18) return (dV[i] === 99 ? 30 : hV[i] - 1.5) + 14 * nh(x * .03, z * .03); if (v > 36 && (z > 90 || x > 90) && z > -150) return tron(-7.5, 5, S(78, 118, x)) * (z > 8 ? 1 : 1) + 5 * fbm(x * .03, z * .03, 2) - (z > 8 ? 5 * S(8, 40, z) * S(78, 118, x) : 0); }
  const n = fbm(x * .02 + 3, z * .02 + 8, 4), nho = fbm(x * .16, z * .16, 3); let dv = dV[i]; if (dv === 99) dv = dT[(j_(z) >> 3) * 129 + (j_(x) >> 3)];
  // nền: sân nhà, thềm hồ trên, thềm hồ dưới, hồ xa, hồ dưới
  let h = tron(-.25 * S(0, 14, x) + .10 * (nho - .5), nenHo(x, z), S(9, 17, x + 5 * (n - .5) - 3 * S(-100, -150, z)));
  const nam = S(-52, -47, z + 2.4 * (nho - .5)), tay = S(3.5, -1, x - (z + 50) * .02); h = tron(h, tron(nenHo(x, z), -3.2 - 7 * S(-48, -24, z), tay), nam);
  h = tron(h, -15.5, S(-17, -7, z + 6 * (n - .5))); // lòng hồ dưới
  h = tron(h, -9.3 + 3.5 * n + S(80, 130, z) * 5, S(58, 70, z + 9 * (n - .5) + .15 * Math.abs(x - 30))); // bờ nam
  const bd = tron(.2, -8.4, S(-55, 6, z)) + 2.6 * (n - .4) + 6 * S(78, 118, x), kd = tron(56, 66, S(-50, -10, z)) + 7 * (n - .5); h = tron(h, bd, S(kd - 3, kd + 6, x)); // bờ đông
  const bx = 13 + 190 * S(-150, -200, z), dx_ = S(-157, -170, z + 8 * (n - .5) - 6 * S(50, 75, x)) * S(6, 16, x); h = tron(h, -4.2, dx_ * (1 - .0 * bx)); // hồ xa
  for (const [cx, cz, r, c] of [[26, -186, 5, .3], [82, -236, 9, .6], [126, -215, 14, 1.8]]) h = Math.max(h, tron(-5, c + nho, S(r + 5, r * .5, Math.hypot(x - cx, z - cz) + 4 * (nho - .5)))); // cồn cây giữa hồ xa
  // hồ bậc: lòng, gờ và tường
  let w = null; for (const p of hoGan(x, z)) { const d = toiHo(p, x, z); if (d > 6) continue; if (d < .1) { const y = p.y - p.sau * S(.1, -1.4, d) - .05 + .25 * (nho - .5); if (w === null || y > h) h = w === null ? y : Math.max(h, y); w = p; } }
  for (const p of hoGan(x, z)) { const d = toiHo(p, x, z); if (d >= .1 && d < 3) h = Math.max(h, p.y + .16 - 9 * S(.75, 2.3, d)); }
  for (const o of RUONG) { const d = trongO(o, x, z)[2]; if (d < 2) h = tron(h, -.25 * S(0, 14, o.x) + .06, S(1.4, 0, d)); } for (const o of NHA) { const d = trongO(o, x, z)[2]; if (d < 4) h = tron(h, 0, S(4, 1.5, d)); }
  { const d = dD[i]; if (d < 7 && !(w && d > wD[i] + .4)) h = tron(h, hD[i], S(wD[i] + (z > -48 && z < 60 && x < 0 ? 1.9 : 3.6), wD[i] + .2, d)); }
  { const d = Math.hypot(x - VONG_DAI[0], z - VONG_DAI[1]); if (d < 6) h = tron(h, VONG_DAI[2], S(4.6, 2.5, d)); }
  if (dv < 6) { const l = S(2.5, -1.5, dv); if (dv > -2) h = tron(h, Math.max(h, 0) + 1.4, S(4, 0, dv) * (dD[i] < 3.5 ? 0 : 1)); h = tron(h, dV[i] === 99 ? 30 + 30 * n : hV[i] - 1.5, S(-9, -17, dv)); if (l > 0 && dv > -3) h = Math.max(h, 0); }
  for (const [cx, cz, r, , y0] of NUI) { const d = Math.hypot(x - cx, z - cz); if (d < r + 9 && y0 > -4 + 0) h = Math.max(h, tron(h, y0 + 4, S(r + 9, r - 3, d))); }
  return h;
}
for (let j = 0, i = 0; j < N; j++) for (let k = 0; k < N; k++, i++) H[i] = cao(k * B - NUA, j * B - NUA, i);
/** Cao độ mặt đất, nội suy. */
export function dat(x, z) { x = kep((x + NUA) / B, 0, N - 1.001); z = kep((z + NUA) / B, 0, N - 1.001); const i = x | 0, j = z | 0, u = x - i, v = z - j, k = j * N + i; return (H[k] * (1 - u) + H[k + 1] * u) * (1 - v) + (H[k + N] * (1 - u) + H[k + N + 1] * u) * v; }
/** Mực nước tại chỗ này, -99 nếu khô. */
export function nuoc(x, z) { const p = trongHo(x, z); if (p) return p.y; return x > 0 && z < -148 && dat(x, z) < HO_XA ? HO_XA : z > -30 && dat(x, z) < HO_DUOI ? HO_DUOI : -99; }
export const doc = (x, z, e = .7) => { const a = (dat(x + e, z) - dat(x - e, z)) / (2 * e), b = (dat(x, z + e) - dat(x, z - e)) / (2 * e); return [a, b, Math.hypot(a, b)]; };
export const maTa = (x, z, c) => mat.co[(oi(z) * N + oi(x)) * 4 + c] / 255;
export const toiVach = (x, z) => dV[oi(z) * N + oi(x)], toiDuong = (x, z) => dD[oi(z) * N + oi(x)] - wD[oi(z) * N + oi(x)];
{ const m = mat.co, R = 7, T = new Float32Array(N * N), M = new Float32Array(N * N); for (let j = 0; j < N; j++) for (let k = 0; k < N; k++) { let s = 0, c = 0; for (let q = -R; q <= R; q += 2) { const x = k + q; if (x >= 0 && x < N) { s += H[j * N + x]; c++; } } T[j * N + k] = s / c; } for (let j = 0; j < N; j++) for (let k = 0; k < N; k++) { let s = 0, c = 0; for (let q = -R; q <= R; q += 2) { const y = j + q; if (y >= 0 && y < N) { s += T[y * N + k]; c++; } } M[j * N + k] = s / c; }
  for (let j = 0, i = 0; j < N; j++) for (let k = 0; k < N; k++, i++) { const x = k * B - NUA, z = j * B - NUA, s = Math.hypot(H[Math.min(N * N - 1, i + 1)] - H[Math.max(0, i - 1)], (H[Math.min(N * N - 1, i + N)] ?? 0) - (H[Math.max(0, i - N)] ?? 0)) / (2 * B); AO[i] = kep(1 - (M[i] - H[i]) * .16, .3, 1);
    const n = nh(x * .5, z * .5), n2 = nh(x * .11 + 7, z * .11); let g = S(.7, -.5, dD[i] - wD[i] + 1.1 * (n - .5)), ru = 0; for (const o of RUONG) if (Math.abs(x - o.x) < 10 && Math.abs(z - o.z) < 10) ru = Math.max(ru, S(.4, -.2, trongO(o, x, z)[2])); for (const o of NHA) if (Math.abs(x - o.x) < 16 && Math.abs(z - o.z) < 16) g = Math.max(g, S(2.4, .6, trongO(o, x, z)[2] + 1.4 * (n - .5))); g = Math.max(g, S(2.8, 1.4, Math.hypot(x - VONG_DAI[0], z - VONG_DAI[1]) + n) * .8);
    if (x > -16 && x < 16 && z < -48 && z > -112) g = Math.max(g, .62 * S(.5, .8, n2)); // đất trống quanh ruộng
    const p = trongHo(x, z, .5); m[i * 4 + 1] = 255 * g; m[i * 4 + 3] = 255 * ru; m[i * 4] = 255 * (p ? 0 : kep((1 - 1.3 * g) * (1 - ru) * S(1.3, .7, s) * (.35 + .9 * S(.25, .6, n2)))); m[i * 4 + 2] = 255 * kep(S(.35, .7, nh(x * .05 + 3, z * .05 + 1)) * .7 + S(6, 0, Math.abs(dV[i])) * .6 + (x > 60 ? .3 : 0)); } }
export const hAo = () => { const a = new Float32Array(N * N * 2); for (let i = 0; i < N * N; i++) { a[i * 2] = H[i]; a[i * 2 + 1] = AO[i]; } return a; };
export { H };
