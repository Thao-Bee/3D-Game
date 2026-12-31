// Vùng Vân Khê: một thềm đất nổi trên biển mây. Bắc là -z, đông là +x, đơn vị mét, mặt nước ở cao độ 0.
import { kep, tron, S, nh, fbm, cong } from './nen.js';
export const KT = 1024, N = 1025, NUA = 512;
export const BIEN_MAY = -42;

// ---- Bố cục đặt tay
export const SONG = cong([[-45, -150, 40], [-45, -90, 26], [-28, -30, 13], [-70, 40, 12], [-78, 105, 15], [-30, 165, 13], [45, 190, 13], [120, 232, 14], [175, 310, 15], [215, 400, 17], [250, 520, 20]], 14); // x, z, nửa bề rộng
export const HO = [-45, -128, 66];
export const NUI = [ // núi mặt bàn: x, z, bán kính, cao độ, bề dày vách
  [10, -345, 92, 112, 9], [-62, -262, 62, 74, 6], [82, -262, 50, 54, 8], [128, -196, 36, 26, 8], [-170, -300, 60, 58, 9], [-250, -210, 52, 40, 10],
  [-335, -20, 46, 44, 9], [-318, 72, 42, 38, 9], [-385, 170, 40, 30, 10], [60, 300, 30, 20, 9], [330, 230, 44, 30, 9]];
export const LANG = [-158, 118, 62, 4.6], THACH_LAM = [300, -50, 118, 150], RUNG = [140, 120, 92], DAM = [-215, 292, 84], DAO = [-150, -40, 60];
// Đường mòn: x, z, cao độ (null là theo đất), nửa bề rộng ở phần tử cuối
export const DUONG = [
  { w: 2.4, p: [[-120, 104, 5], [-105, 94, 3.6], [-96, 88, 2.95], [-88, 84, 2.9], [-62, 73, 2.9], [-55, 70.5, 2.95], [-44, 68, 4], [-30, 66, 7], [10, 60, 13], [45, 40, 17], [62, 0, 13], [66, -60, 9], [78, -120, 10], [104, -164, 18], [128, -196, 26]] },
  { w: 2.6, bac: 1, p: [[128, -196, 26], [122, -222, 34], [104, -244, 47], [84, -262, 54]] },
  { w: 2.6, bac: 1, p: [[84, -262, 54], [58, -266, 63], [30, -268, 73], [2, -262, 75]] },
  { w: 3, bac: 1, p: [[2, -262, 75], [10, -282, 88], [12, -302, 104], [12, -318, 112]] },
  { w: 2.2, p: [[62, 0, 13], [110, -14, 15], [150, -30, 16], [186, -42, 17]] },
  { w: 2, p: [[45, 40, 17], [84, 70, 12], [120, 112, 9], [150, 160, 9], [120, 200, 5]] },
  { w: 2.2, p: [[-170, 60, 5.5], [-176, 10, 9], [-215, -8, 10], [-270, 18, 10], [-318, 26, 11]] },
  { w: 2, p: [[-170, 175, 4], [-184, 215, 2.6], [-205, 262, 1.4], [-232, 300, 1.1]] }];
export const CHO_BANG = [[-158, 118, 40, 4.6], [186, -42, 9, 17], [10, -350, 62, 112], [10, -386, 15, 125.4], [45, 44, 9, 17], [84, -262, 16, 54], [128, -196, 14, 26], [-318, 26, 13, 11], [2, -262, 12, 75], [150, 160, 8, 9], [-232, 300, 7, 1.2], [-34, -290, 9, 112], [62, -296, 9, 112]]; // nền phẳng: x, z, r, cao

const H = new Float32Array(N * N), AO = new Float32Array(N * N), dS = new Float32Array(N * N).fill(99), dD = new Float32Array(N * N).fill(99), hD = new Float32Array(N * N), wD = new Float32Array(N * N).fill(2);
export const mat = { co: new Uint8Array(N * N * 4) }; // R cỏ, G đường, B rừng, A đầm
function gan(P, R, f) { for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], x0 = Math.max(0, Math.floor(Math.min(a[0], b[0]) - R + NUA)), x1 = Math.min(N - 1, Math.ceil(Math.max(a[0], b[0]) + R + NUA)), z0 = Math.max(0, Math.floor(Math.min(a[1], b[1]) - R + NUA)), z1 = Math.min(N - 1, Math.ceil(Math.max(a[1], b[1]) + R + NUA)), dx = b[0] - a[0], dz = b[1] - a[1], l = dx * dx + dz * dz || 1;
  for (let j = z0; j <= z1; j++) for (let k = x0; k <= x1; k++) { const px = k - NUA, pz = j - NUA, t = kep(((px - a[0]) * dx + (pz - a[1]) * dz) / l), d = Math.hypot(px - a[0] - dx * t, pz - a[1] - dz * t); f(j * N + k, d, tron(a[2], b[2], t)); } } }
gan(SONG, 60, (i, d, w) => { if (d - w < dS[i]) dS[i] = d - w; });
for (const D of DUONG) { const q = D.q = cong(D.p, 10); gan(q, 16, (i, d, h) => { if (d < dD[i]) { dD[i] = d; hD[i] = h; wD[i] = D.w; } }); }

/** Mép thềm đất: âm là trong, dương là ngoài. */
export const mep = (x, z) => { const g = Math.atan2(z, x), r = 432 + 46 * Math.sin(g * 3 + 1) + 26 * Math.sin(g * 7 + 2) + 34 * (fbm(x * .02 + 9, z * .02, 3) - .5); let d = Math.hypot(x, z) - r; const t = THACH_LAM, e = (Math.hypot((x - t[0]) / t[2], (z - t[1]) / t[3]) - 1) * 118 + 26 * (nh(x * .035, z * .035) - .5); d = Math.max(d, -e); d = Math.max(d, Math.min(x - t[0] + 10, 96 + 34 * nh(x * .02, z * .05) + (x - t[0]) * .25 - Math.abs(z - t[1]))); return d; };
function cao(x, z, i) {
  const n = fbm(x * .009 + 3, z * .009 + 8, 4), nho = fbm(x * .05, z * .05, 3); let h = 5 + 26 * (n - .36) + 2.2 * (nho - .5);
  h += 9 * S(70, 0, Math.hypot(x - 45, z - 44)); h += 9 * S(120, 10, Math.hypot(x - 170, (z + 40) * .9)); h = Math.max(h, 1.6 + nho * 1.6);
  const d5 = Math.hypot(x - DAM[0], z - DAM[1]); h = tron(h, -1.1 + 3.4 * fbm(x * .055 + 40, z * .055, 3), S(DAM[2] + 14, DAM[2] - 30, d5));
  h = tron(h, LANG[3] + .5 * nho, S(LANG[2] + 26, LANG[2] - 12, Math.hypot(x - LANG[0], z - LANG[1])));
  for (const [cx, cz, r, c, w] of NUI) { const dx = x - cx, dz = z - cz, d = Math.hypot(dx, dz) - r * (1 + .5 * (fbm(x * .03 + cx, z * .03 + cz, 3) - .5) + .7 * (nh(x * .016 + cz, z * .016 + cx) - .5)); if (d > w + 30) continue; const b = S(w, -w * .25, d); h = tron(h + 5 * S(26, 0, d), Math.max(h, c + 2.4 * (nho - .5) + 5 * S(-10, -r * .9, d) * nh(x * .03, z * .03)), b * b * (3 - 2 * b)); }
  // sông, hồ
  const dh = Math.min(dS[i], Math.hypot(x - HO[0], z - HO[1]) - HO[2] * (1 + .3 * (nh(x * .03, z * .03 + 5) - .5))) + 5 * (nho - .5); const bo = S(20, 1, dh); if (h < 40 || dh < 0) { h = tron(h, Math.min(h, 1.1 + .8 * nho), bo); h = tron(h, -4.2 - 1.4 * nho, S(1.5, -8, dh)); }
  for (const [cx, cz, r, c] of CHO_BANG) { const d = Math.hypot(x - cx, z - cz); if (d < r + 12) h = tron(h, c, S(r + 10, r, d)); }
  if (dD[i] < 15 && !(dh < 2 && hD[i] < 5)) h = tron(h, hD[i] - .05, S(wD[i] + 13, wD[i] + .5, dD[i]));
  const m = mep(x, z); h = tron(h, -96 + 14 * n, S(-2, 20, m)); return h;
}
for (let j = 0, i = 0; j < N; j++) for (let k = 0; k < N; k++, i++) H[i] = cao(k - NUA, j - NUA, i);
export const nuocSau = i => -H[i];
/** Cao độ mặt đất, nội suy. */
export function dat(x, z) { x = kep(x + NUA, 0, N - 1.001); z = kep(z + NUA, 0, N - 1.001); const i = x | 0, j = z | 0, u = x - i, v = z - j, k = j * N + i; return (H[k] * (1 - u) + H[k + 1] * u) * (1 - v) + (H[k + N] * (1 - u) + H[k + N + 1] * u) * v; }
export const doc = (x, z, e = 1.5) => { const a = (dat(x + e, z) - dat(x - e, z)) / (2 * e), b = (dat(x, z + e) - dat(x, z - e)) / (2 * e); return [a, b, Math.hypot(a, b)]; };
export const maTa = (x, z, c) => mat.co[(kep(Math.round(z) + NUA, 0, N - 1) * N + kep(Math.round(x) + NUA, 0, N - 1)) * 4 + c] / 255;
// ---- Mặt nạ và độ khuất trời
{ const m = mat.co; // làm mờ H theo hai chiều để biết chỗ trũng
  const R = 9, T = new Float32Array(N * N), M = new Float32Array(N * N); for (let j = 0; j < N; j++) { let s = 0; for (let k = -R; k < N; k++) { s += H[j * N + Math.min(N - 1, k + R)]; if (k >= 0) { T[j * N + k] = s / (2 * R + 1); s -= H[j * N + Math.max(0, k - R)]; } else if (k === -R) s = H[j * N] * R + H[j * N]; else s = s; } }
  for (let j = 0; j < N; j++) for (let k = 0; k < N; k++) { let s = 0, c = 0; for (let q = -R; q <= R; q += 3) { const y = j + q; if (y >= 0 && y < N) { s += T[y * N + k]; c++; } } M[j * N + k] = s / c; }
  for (let j = 0, i = 0; j < N; j++) for (let k = 0; k < N; k++, i++) { const x = k - NUA, z = j - NUA, h = H[i], dx = (H[j * N + Math.min(N - 1, k + 1)] - H[j * N + Math.max(0, k - 1)]) / 2, dz = (H[Math.min(N - 1, j + 1) * N + k] - H[Math.max(0, j - 1) * N + k]) / 2, s = Math.hypot(dx, dz);
    AO[i] = kep(1 - (M[i] - h) * .055, .35, 1); const dg = S(wD[i] + .9, wD[i] - .7, dD[i] + 1.5 * (nh(x * .4, z * .4) - .5)) * (h > .4 ? 1 : 0); let san = 0; { const d = Math.hypot(x - LANG[0], z - LANG[1]); san = Math.max(san, S(31, 20, d + 9 * (nh(x * .12, z * .12) - .5))); } { const d = Math.hypot(x - 10, z + 350); san = Math.max(san, S(53, 50, d)); san = Math.max(san, S(27, 25, Math.hypot(x - 10, z + 384))); } for (const c of CHO_BANG) if (c[2] < 20) san = Math.max(san, .9 * S(c[2] * .62, c[2] * .3, Math.hypot(x - c[0], z - c[1])));
    const b = Math.max(dg, san); m[i * 4 + 1] = 255 * b; m[i * 4] = 255 * kep((1 - 1.4 * b) * S(1.05, .6, s) * S(.35, 1.1, h) * (.45 + .9 * S(.2, .55, nh(x * .06 + 7, z * .06))));
    m[i * 4 + 2] = 255 * S(RUNG[2] + 20, RUNG[2] - 25, Math.hypot(x - RUNG[0], z - RUNG[1]) + 26 * (nh(x * .04, z * .04) - .5)); m[i * 4 + 3] = 255 * S(DAM[2] + 26, DAM[2] - 14, Math.hypot(x - DAM[0], z - DAM[1])); } }
export const hAo = () => { const a = new Float32Array(N * N * 2); for (let i = 0; i < N * N; i++) { a[i * 2] = H[i]; a[i * 2 + 1] = AO[i]; } return a; };
export { H, dS };
