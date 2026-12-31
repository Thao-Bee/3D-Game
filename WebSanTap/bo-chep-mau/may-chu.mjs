// Máy chủ nhỏ và lệnh đo, chỉ cần Node và một trình duyệt Chrome/Edge/Chromium. Không cài gì thêm. Chỉ nghe trên 127.0.0.1.
//   node may-chu.mjs xem  --viec <thư mục chứa các mã chiêu> --mau <thư mục f_0000.jpg…> [--cong 8130]
//   node may-chu.mjs mau  --mau <…> --ra <thư mục báo cáo>
//   node may-chu.mjs do   --viec <…> --mau <…> --bai viec/<mã> --moc 54,107,200 --ra <…> [--fps 60] [--che x0,y0,x1,y1;…]
//   node may-chu.mjs goc  --viec <…> --bai viec/<mã> --luc 0.2,0.5,0.9 --ra <…>   (bản vào game, mỗi lúc chụp 6 góc quanh người chơi)
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const [lenh, ...r] = process.argv.slice(2), a = {}; for (let i = 0; i < r.length; i += 2) a[r[i].replace(/^--/, '')] = r[i + 1];
if (!['xem', 'mau', 'do', 'goc'].includes(lenh)) { console.log(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(0, 5).join('\n')); process.exit(1); }
const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), LOAI = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', json: 'application/json', jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', css: 'text/css' };
let xong; const nhan = new Promise(ok => { xong = ok; });
const tim = u => { const p = decodeURIComponent(u.split('?')[0]); for (const [d, g] of [['/viec/', a.viec], ['/mau/', a.mau], ['/', GOC]]) if (p.startsWith(d)) { if (!g) return null; const f = path.resolve(g, '.' + path.posix.normalize('/' + p.slice(d.length))); return f.startsWith(path.resolve(g)) ? f : null; } };
const sv = http.createServer((q, s) => {
  if (q.method === 'POST' && q.url === '/ghi' && a.ra) { const b = []; q.on('data', x => b.push(x)); q.on('end', () => { s.end('ok'); xong(JSON.parse(Buffer.concat(b))); }); return; }
  const f = tim(q.url); fs.stat(f || '', (e, t) => { if (e || !t.isFile()) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': LOAI[path.extname(f).slice(1)] || 'application/octet-stream', 'cache-control': 'no-store', 'content-length': t.size }); q.method === 'HEAD' ? s.end() : fs.createReadStream(f).pipe(s); });
});
sv.listen(+a.cong || (lenh === 'xem' ? 8130 : 0), '127.0.0.1', async () => {
  const g = `http://127.0.0.1:${sv.address().port}/bo-chep-mau/`; if (lenh === 'xem') return console.log(`Xem: ${g}xem.html?bai=viec/<mã>\nĐo:  ${g}do.html?bai=viec/<mã>&moc=54,107\nMẫu: ${g}do.html?chi=mau`);
  const P = [process.env.TRINH_DUYET, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/opt/pw-browsers/chromium', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find(p => p && fs.existsSync(p)); if (!P) { console.error('Không thấy trình duyệt. Đặt biến TRINH_DUYET là đường dẫn tới Chrome/Chromium.'); process.exit(2); }
  const q = new URLSearchParams({ gui: 1, ...(lenh === 'mau' ? { chi: 'mau' } : lenh === 'goc' ? { chi: 'goc', bai: a.bai, luc: a.luc } : { bai: a.bai, moc: a.moc }) }); for (const n of ['fps', 'che', 'n']) if (a[n]) q.set(n, a[n]);
  const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'do-')), linux = process.platform === 'linux', c = spawn(P, ['--headless=new', '--no-first-run', '--window-size=1280,720', `--user-data-dir=${tam}`, ...(linux ? ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : []), `${g}do.html?${q}`], { stdio: 'ignore' });
  const k = await Promise.race([nhan, new Promise(ok => setTimeout(() => ok({ loai: 'loi', chu: 'HỎNG: quá 10 phút không có kết quả' }), 6e5))]); c.kill(); fs.mkdirSync(a.ra, { recursive: true });
  const ten = lenh === 'mau' ? 'phan-tich-mau' : lenh === 'goc' ? 'moi-goc' : 'bao-cao'; if (k.anh) fs.writeFileSync(path.join(a.ra, ten + '.jpg'), Buffer.from(k.anh.split(',')[1], 'base64')); delete k.anh; fs.writeFileSync(path.join(a.ra, ten + '.json'), JSON.stringify(k, null, 1)); console.log(k.chu); setTimeout(() => { try { fs.rmSync(tam, { recursive: true, force: true }); } catch {} process.exit(k.loai === 'loi' ? 1 : 0); }, 800);
});
