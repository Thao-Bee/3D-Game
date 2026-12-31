import * as T from '../vendor/three.module.js';
T.ColorManagement.enabled = false;
// ?bai=viec/<mã> hoặc ban-mau/<mã>: thư mục có chieu.js (tính từ gốc máy chủ). ?chup: chỉ dựng khi được gọi khung(t).
const bai = new URLSearchParams(location.search).get('bai') || 'bo-chep-mau/mau-trong'; if (!/^[\w/-]+$/.test(bai)) throw Error('bai sai');
const { dung, GIAY, NHIP } = await import(`../${bai}/chieu.js`); document.title = bai; window.GIAY = GIAY;
const $ = i => document.getElementById(i), cv = $('c'), q = new URLSearchParams(location.search), R = new T.WebGLRenderer({ canvas: cv, antialias: false, preserveDrawingBuffer: q.has('chup'), powerPreference: 'high-performance' }); R.outputColorSpace = T.LinearSRGBColorSpace; R.toneMapping = T.NoToneMapping;
const loi = window.loi = []; R.debug.onShaderError = (g, p, v, f) => { loi.push(g.getShaderInfoLog(v) + g.getShaderInfoLog(f)); console.error(loi.at(-1)); };
const W = dung({ renderer: R }); let t = 0, v = 1, chay = true, sau = 0, tuDo = null;
function co() { const w = innerWidth, h = innerHeight, d = q.has('chup') ? 1 : Math.min(devicePixelRatio || 1, 1.5, 1920 / w); R.setPixelRatio(1); R.setSize(Math.round(w * d), Math.round(h * d), false); W.co(Math.round(w * d), Math.round(h * d)); } co(); addEventListener('resize', co);
function may() { if (!tuDo) W.mayMau(); else { const { a, b, r } = tuDo; W.camera.position.set(W.tam.x + r * Math.cos(b) * Math.sin(a), W.tam.y + r * Math.sin(b), W.tam.z + r * Math.cos(b) * Math.cos(a)); W.camera.lookAt(W.tam); } W.camera.position.add(W.rung); W.camera.updateMatrixWorld(true); }
const khung = window.khung = x => { t = x; W.capNhat(x); may(); W.xuat(); }; window.may = (a, b, r) => { tuDo = a == null ? null : { a, b, r }; };
function mo() { if (tuDo) return; const d = W.camera.position.clone().sub(W.tam), r = d.length(); tuDo = { r, a: Math.atan2(d.x, d.z), b: Math.asin(d.y / r) }; }
const tay = new Map(); let kc = 0; cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); tay.set(e.pointerId, [e.clientX, e.clientY]); kc = 0; }; cv.onpointerup = cv.onpointercancel = e => { tay.delete(e.pointerId); kc = 0; };
cv.onpointermove = e => { const o = tay.get(e.pointerId); if (!o) return; mo(); if (tay.size === 1) { tuDo.a -= (e.clientX - o[0]) * .006; tuDo.b = Math.min(1.45, Math.max(.03, tuDo.b + (e.clientY - o[1]) * .005)); } tay.set(e.pointerId, [e.clientX, e.clientY]); if (tay.size === 2) { const [a, b] = [...tay.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (kc) tuDo.r = Math.min(45, Math.max(5, tuDo.r * kc / d)); kc = d; } };
cv.addEventListener('wheel', e => { e.preventDefault(); mo(); tuDo.r = Math.min(45, Math.max(5, tuDo.r * Math.exp(e.deltaY * .001))); }, { passive: false });
$('p').onclick = () => { chay = !chay; $('p').textContent = chay ? 'Dừng' : 'Chạy'; }; $('s').oninput = () => { t = +$('s').value; if (chay) $('p').click(); }; $('m').onclick = () => { tuDo = null; };
document.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { v = +b.dataset.v; document.querySelectorAll('[data-v]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
addEventListener('keydown', e => { if (e.code === 'Space' && e.target.tagName !== 'BUTTON') { e.preventDefault(); $('p').click(); } });
if (!q.has('chup')) requestAnimationFrame(function f(n) { const d = Math.min(.05, (n - sau) / 1000 || 0); sau = n; if (chay) t = (t + d * v) % GIAY; khung(t); $('s').value = t; $('g').textContent = t.toFixed(2).replace('.', ',') + ' s · ' + NHIP.filter(k => t >= k[0]).at(-1)[1]; requestAnimationFrame(f); });
addEventListener('message', e => { if (typeof e.data?.t === 'number' && q.has('chup')) khung(e.data.t); });
if (q.has('chup')) document.getElementById('d').hidden = true;
window.san = 1; if (parent !== window) parent.postMessage('san', '*');
