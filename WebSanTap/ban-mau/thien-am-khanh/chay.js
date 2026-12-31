// Chạy trang: phát, tua, xoay máy. ?chup = chỉ vẽ khi được gọi khung(t), dùng cho trang so và máy chụp.
import * as T from '../../vendor/three.module.js';
import { dung, GIAY, NHIP, khungMau } from './chieu.js';
T.ColorManagement.enabled = false;
const $ = i => document.getElementById(i), cv = $('c'), chup = new URLSearchParams(location.search).has('chup');
const R = new T.WebGLRenderer({ canvas: cv, antialias: false, preserveDrawingBuffer: chup, powerPreference: 'high-performance' });
R.outputColorSpace = T.LinearSRGBColorSpace; R.toneMapping = T.NoToneMapping;
const loi = window.loi = []; R.debug.onShaderError = (g, p, v, f) => { loi.push(g.getShaderInfoLog(v) + g.getShaderInfoLog(f)); console.error(loi.at(-1)); };
const W = dung({ renderer: R }); let t = 0, toc = 1, chay = true, sau = 0, tuDo = null;

let net = 1, cham = 0; // net: tự hạ độ nét khi máy yếu
function co() { const d = chup ? 1 : Math.min(devicePixelRatio || 1, 1.5, 1920 / innerWidth) * net, w = Math.round(innerWidth * d), h = Math.round(innerHeight * d); R.setPixelRatio(1); R.setSize(w, h, false); W.co(w, h); }
co(); addEventListener('resize', co);
function may() {
  if (!tuDo) W.mayMau();
  else { const { tam, r } = W.xoayQuanh(), q = r * tuDo.k; W.camera.up.set(0, 1, 0); W.camera.position.set(tam.x + q * Math.cos(tuDo.b) * Math.sin(tuDo.a), Math.max(.6, tam.y + q * Math.sin(tuDo.b)), tam.z + q * Math.cos(tuDo.b) * Math.cos(tuDo.a)); W.camera.lookAt(tam); }
  W.camera.position.add(W.rung);
}
const khung = window.khung = x => { t = x; W.theoMau(!tuDo); W.capNhat(x); may(); W.xuat(); };
window.may = (a, b, k) => { tuDo = a == null ? null : { a, b, k }; }; window.R = R;

const tay = new Map(); let kc = 0;
cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); tay.set(e.pointerId, [e.clientX, e.clientY]); kc = 0; };
cv.onpointerup = cv.onpointercancel = e => { tay.delete(e.pointerId); kc = 0; };
const mo = () => { tuDo ||= { a: 0, b: khungMau(t).canh ? .1 : .9, k: 1 }; }, kepK = k => Math.min(2.6, Math.max(.35, k));
cv.onpointermove = e => { const o = tay.get(e.pointerId); if (!o) return; mo(); if (tay.size === 1) { tuDo.a -= (e.clientX - o[0]) * .006; tuDo.b = Math.min(1.5, Math.max(-.3, tuDo.b + (e.clientY - o[1]) * .005)); } tay.set(e.pointerId, [e.clientX, e.clientY]); if (tay.size === 2) { const [a, b] = [...tay.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (kc) tuDo.k = kepK(tuDo.k * kc / d); kc = d; } };
cv.addEventListener('wheel', e => { e.preventDefault(); mo(); tuDo.k = kepK(tuDo.k * Math.exp(e.deltaY * .001)); }, { passive: false });
$('p').onclick = () => { chay = !chay; $('p').textContent = chay ? 'Dừng' : 'Chạy'; };
$('s').max = GIAY - .02; $('s').oninput = () => { t = +$('s').value; if (chay) $('p').click(); }; $('m').onclick = () => { tuDo = null; };
document.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { toc = +b.dataset.v; document.querySelectorAll('[data-v]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
addEventListener('keydown', e => { if (e.code === 'Space' && e.target.tagName !== 'BUTTON') { e.preventDefault(); $('p').click(); } });
if (chup) { $('d').hidden = true; addEventListener('message', e => { if (typeof e.data?.t === 'number') khung(e.data.t); }); }
else requestAnimationFrame(function f(n) { const d = Math.min(.05, (n - sau) / 1000 || 0); sau = n; if (chay) t = (t + d * toc) % GIAY; khung(t); cham += d > .027 ? 1 : cham > 0 ? -1 : 0; if (cham > 25 && net > .5) { net *= .8; cham = 0; co(); } $('s').value = t; $('g').textContent = t.toFixed(2).replace('.', ',') + ' s · ' + NHIP.filter(k => t >= k[0] - 1e-6).at(-1)[1]; requestAnimationFrame(f); });
window.san = 1; if (parent !== window) parent.postMessage('san', '*');
