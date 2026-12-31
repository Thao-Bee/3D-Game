// Chụp một hiệu ứng.  node chup.mjs <mã> <giây,giây,…> [mau | goc | choi] [rộng]
//   mau : máy quay của mẫu          choi: góc người chơi, sau lưng
//   goc : mỗi thời điểm 5 góc (sau lưng, trước mặt, bên hông, chéo trên, gần thẳng đứng)
// Ảnh ra: _DotWork/mau12/ra/<mã>/<kiểu>.jpg  (và từng ảnh lẻ trong thư mục con)
import fs from 'node:fs'; import path from 'node:path'; import { mo, MAU, to } from './may.mjs';
const [, , ma, ds, kieu = 'choi', w0] = process.argv; if (!ds) { console.log(fs.readFileSync(new URL(import.meta.url), 'utf8').split('\n').slice(0, 5).join('\n')); process.exit(1); }
const T = ds.split(',').map(Number), ra = path.join(MAU, 'ra', ma, kieu), w = +w0 || (kieu === 'goc' ? 480 : 960), h = Math.round(w * 9 / 16); fs.rmSync(ra, { recursive: true, force: true }); fs.mkdirSync(ra, { recursive: true });
const G = kieu === 'mau' ? ['"mau"'] : kieu === 'goc' ? [[-.32, .24, 9], [2.8, .26, 11], [1.4, .16, 11], [-2.2, .75, 13], [.3, 1.35, 15]].map(([a, b, c]) => `{may:${a},chuc:${b},xa:${c}}`) : ['{may:-.32,chuc:.24,xa:9}'], F = [];
await mo(w, h, async ({ js, vao, anh }) => { await vao(); for (const g of G) for (const t of T) { await js(`khung(${JSON.stringify(ma)},${t},${g})`); const f = path.join(ra, String(F.length).padStart(3, '0') + '.jpg'); fs.writeFileSync(f, await anh()); F.push(f); } });
if (F.length) { await to(F, kieu === 'goc' ? T.length : Math.min(3, T.length), ra + '.jpg', kieu === 'goc' ? 400 : 0); console.log(ra + '.jpg'); }
