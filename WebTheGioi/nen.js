// Toán và nhiễu dùng chung. Mọi thứ đều cố định theo hạt giống để thế giới lần nào mở cũng giống nhau.
export const kep = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const tron = (a, b, t) => a + (b - a) * t;
export const S = (a, b, x) => { const t = kep((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export function rng(s) { let a = s * 1831565813 >>> 0 || 1; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const B = new Float32Array(65536); { const r = rng(77); for (let i = 0; i < 65536; i++) B[i] = r(); }
export const bam = (i, j) => B[(i * 157 + j * 7919 & 0xffff) >>> 0];
/** Nhiễu mượt 0..1 trên mặt phẳng. */
export function nh(x, y) { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = bam(i, j), b = bam(i + 1, j), c = bam(i, j + 1), d = bam(i + 1, j + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
export function fbm(x, y, n = 4) { let s = 0, a = .5, t = 0; for (let i = 0; i < n; i++) { s += a * nh(x, y); t += a; a *= .5; const X = x * 1.62 - y * 1.18 + 17.3; y = x * 1.18 + y * 1.62 + 5.1; x = X; } return s / t; }
/** Đường cong mượt qua các điểm, chia đều n đoạn mỗi khúc. Điểm là mảng số cùng độ dài. */
export function cong(P, n = 12) { const o = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; o.push(b.map((_, m) => .5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t2 + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t3))); } } o.push(P.at(-1).slice()); return o; }
