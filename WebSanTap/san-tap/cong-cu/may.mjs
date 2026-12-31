// Mở sân tập trong Chrome ẩn, dùng chung cho chup.mjs và so.mjs.
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
export const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..'), MAU = path.join(GOC, '_DotWork/mau12');
const ng = ms => new Promise(r => setTimeout(r, ms)), KIEU = { '.html': 'text/html', '.js': 'text/javascript', '.jpg': 'image/jpeg', '.png': 'image/png' };
export async function mo(w = 960, h = 540, viec) {
  const sv = http.createServer((q, s) => { const p = path.join(GOC, decodeURIComponent(new URL(q.url, 'http://x').pathname)); fs.readFile(p, (e, b) => { if (e) return s.writeHead(404).end(); s.setHeader('Content-Type', KIEU[path.extname(p)] || 'application/octet-stream'); s.end(b); }); }); await new Promise(r => sv.listen(0, '127.0.0.1', r));
  const prof = fs.mkdtempSync(path.join(process.env.TEMP || '/tmp', 'santap-')), CH = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].find(f => fs.existsSync(f));
  const ch = spawn(CH, ['--headless=new', '--use-angle=d3d11', '--no-first-run', '--hide-scrollbars', '--mute-audio', '--remote-debugging-port=0', '--user-data-dir=' + prof, `--window-size=${w},${h}`, 'about:blank'], { stdio: 'ignore', windowsHide: true });
  let ws; const cho = new Map(); let id = 0; const goi = (m, p = {}) => new Promise((r, j) => { const i = ++id; cho.set(i, [r, j]); ws.send(JSON.stringify({ id: i, method: m, params: p })); });
  try {
    let port; for (let i = 0; i < 200 && !port; i++) { try { port = parseInt(fs.readFileSync(path.join(prof, 'DevToolsActivePort'), 'utf8')); } catch { } await ng(100); }
    const tg = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(x => x.type === 'page'); ws = new WebSocket(tg.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
    ws.onmessage = e => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') console.log('LOI', m.params.exceptionDetails.exception?.description); const c = cho.get(m.id); if (c) { cho.delete(m.id); m.error ? c[1](Error(m.error.message)) : c[0](m.result); } };
    const js = async x => { const r = await goi('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
    await goi('Runtime.enable'); await goi('Page.enable'); await goi('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
    const vao = async (q = '?chup') => { await goi('Page.navigate', { url: `http://127.0.0.1:${sv.address().port}/WebSanTap/san-tap/index.html${q}` }); let ok; for (let i = 0; i < 300 && !ok; i++) { ok = await js('window.san===1').catch(() => 0); await ng(100); } if (!ok) throw Error('trang không sẵn, xem lỗi phía trên'); };
    const anh = async () => Buffer.from(await js(`document.getElementById('c').toDataURL('image/jpeg',.93).split(',')[1]`), 'base64');
    await viec({ js, vao, anh, goi, ng }); const l = await js('window.loi||[]'); if (l.length) console.log('LOI SHADER:', l.join('\n---\n').slice(0, 4000)); else console.log('shader: 0 lỗi');
  } catch (e) { console.log('HONG', e.message); process.exitCode = 1; } finally { try { await Promise.race([goi('Browser.close'), ng(1500)]); } catch { } ch.kill(); sv.close(); await ng(300); try { fs.rmSync(prof, { recursive: true, force: true }); } catch { } }
}
export const to = async (ds, cot, ra, rong) => { const { execFileSync } = await import('node:child_process'), l = path.join(path.dirname(ra), '_l' + process.pid + '.txt'); fs.writeFileSync(l, ds.map(f => `file '${path.resolve(f).replaceAll('\\', '/')}'\nduration 1`).join('\n')); execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', l, '-vf', `${rong ? `scale=${rong}:-2,` : ''}tile=${cot}x${Math.ceil(ds.length / cot)}`, '-frames:v', '1', '-q:v', '3', ra]); fs.rmSync(l); };
