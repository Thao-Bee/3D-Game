// Va chạm: mọi khối đặc xếp thành tam giác trong lưới ô 4 mét. Có hai câu hỏi: sàn ở đâu, và tường đẩy ra bao nhiêu.
import * as T from 'three';
import { dat, KT } from './dia-hinh.js';
const O = 4, n = KT / O + 60, lech = 30, luoi = new Map(), P = []; // P: 9 số mỗi tam giác
const khoa = (x, z) => (Math.floor((x + KT / 2) / O) + lech) * n + Math.floor((z + KT / 2) / O) + lech;
const a = new T.Vector3();
export function themKhoi(geo, m = null) { const p = geo.attributes.position, id = geo.index, c = id ? id.count : p.count, v = [0, 0, 0, 0, 0, 0, 0, 0, 0];
  for (let i = 0; i < c; i += 3) { for (let k = 0; k < 3; k++) { a.fromBufferAttribute(p, id ? id.getX(i + k) : i + k); if (m) a.applyMatrix4(m); v[k * 3] = a.x; v[k * 3 + 1] = a.y; v[k * 3 + 2] = a.z; }
    const t = P.length / 9; P.push(...v); const x0 = Math.min(v[0], v[3], v[6]), x1 = Math.max(v[0], v[3], v[6]), z0 = Math.min(v[2], v[5], v[8]), z1 = Math.max(v[2], v[5], v[8]);
    for (let x = Math.floor(x0 / O) * O; x <= x1; x += O) for (let z = Math.floor(z0 / O) * O; z <= z1; z += O) { const k = khoa(x, z); const l = luoi.get(k); l ? l.push(t) : luoi.set(k, [t]); } } }
/** Cao độ sàn cao nhất không quá y tại (x, z). */
export function san(x, z, y) { let h = dat(x, z); if (h > y + 3) h = Math.min(h, 1e9); const l = luoi.get(khoa(x, z)); if (l) for (const t of l) { const i = t * 9, x0 = P[i], z0 = P[i + 2], x1 = P[i + 3], z1 = P[i + 5], x2 = P[i + 6], z2 = P[i + 8], d = (z1 - z2) * (x0 - x2) + (x2 - x1) * (z0 - z2); if (Math.abs(d) < 1e-6) continue; const u = ((z1 - z2) * (x - x2) + (x2 - x1) * (z - z2)) / d, v = ((z2 - z0) * (x - x2) + (x0 - x2) * (z - z2)) / d; if (u < -.001 || v < -.001 || u + v > 1.001) continue; const H = u * P[i + 1] + v * P[i + 4] + (1 - u - v) * P[i + 7]; if (H <= y && H > h) h = H; } return h; }
const A = new T.Vector3(), B = new T.Vector3(), C = new T.Vector3(), Q = new T.Vector3(), tg = new T.Triangle(), N = new T.Vector3();
/** Đẩy cầu bán kính r tâm p ra khỏi tường; chỉ xét mặt dốc đứng. Trả về có chạm không. */
export function day(p, r) { let cham = false; const da = new Set(); for (const dx of [-r, r]) for (const dz of [-r, r]) { const l = luoi.get(khoa(p.x + dx, p.z + dz)); if (!l) continue; for (const t of l) { if (da.has(t)) continue; da.add(t); const i = t * 9; if (Math.min(P[i + 1], P[i + 4], P[i + 7]) > p.y + r || Math.max(P[i + 1], P[i + 4], P[i + 7]) < p.y - r) continue; tg.set(A.fromArray(P, i), B.fromArray(P, i + 3), C.fromArray(P, i + 6)); tg.closestPointToPoint(p, Q); const d = Q.distanceTo(p); if (d < r && d > 1e-5) { N.subVectors(p, Q).divideScalar(d); if (N.y > .75) continue; N.y = 0; const k = N.length(); if (k < .05) continue; p.addScaledVector(N, (r - d) / k); cham = true; } } } return cham; }
export const soTam = () => P.length / 9;
