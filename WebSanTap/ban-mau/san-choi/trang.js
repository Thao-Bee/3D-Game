// Trang chơi thử nhiều chiêu. ?chup = chỉ vẽ khi được gọi khung(i, t): chiêu i, t giây sau khi bấm.
import * as T from '../../vendor/three.module.js';
import { taoSan } from './san.js';
import khanh from './khanh.js';
import ngoc from './ngoc.js';
import kiem from './kiem.js';
import rong from './rong.js';
T.ColorManagement.enabled = false;
const $ = i => document.getElementById(i), cv = $('c'), chup = new URLSearchParams(location.search).has('chup');
const R = new T.WebGLRenderer({ canvas: cv, antialias: false, preserveDrawingBuffer: chup, powerPreference: 'high-performance' });
R.outputColorSpace = T.LinearSRGBColorSpace; R.toneMapping = T.NoToneMapping; window.R = R;
const loi = window.loi = []; R.debug.onShaderError = (g, p, v, f) => { loi.push(g.getShaderInfoLog(v) + g.getShaderInfoLog(f)); console.error(loi.at(-1)); };
const W = window.W = taoSan({ renderer: R, CHIEU: [khanh, ngoc, kiem, rong] }), st = W.st, phim = new Set(); let toc = 1, tuDong = !chup, luot = 0, cho = .6, net = 1, cham = 0, sau = 0;
function co() { const d = chup ? 1 : Math.min(devicePixelRatio || 1, 1.5, 1920 / innerWidth) * net, w = Math.round(innerWidth * d), h = Math.round(innerHeight * d); R.setPixelRatio(1); R.setSize(w, h, false); W.co(w, h); }
co(); addEventListener('resize', co); W.bien();
window.khung = (i, t) => { W.dauLai(); W.raChieu(i); for (let k = Math.round(t * 120); k > 0; k--) W.buocDi(1 / 120); W.ve(); };
const nut = W.chieu.map((q, i) => { const b = document.createElement('button'); b.className = 'c'; b.innerHTML = '<b></b> '; b.firstChild.textContent = i + 1; b.append(q.C.ten); b.onclick = () => { tatTu(); W.raChieu(i); }; $('n').append(b); return b; });
const tatTu = () => { tuDong = false; $('l').setAttribute('aria-pressed', false); };
$('l').onclick = () => { tuDong = !tuDong; cho = .2; $('l').setAttribute('aria-pressed', tuDong); };
document.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { toc = +b.dataset.v; document.querySelectorAll('[data-v]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
addEventListener('keydown', e => { const m = /^(?:Digit|Numpad)([1-9])$/.exec(e.code); if (m) { if (!e.repeat) { tatTu(); W.raChieu(m[1] - 1); } } else phim.add(e.code); if (e.code.startsWith('Arrow')) e.preventDefault(); }); addEventListener('keyup', e => phim.delete(e.code)); addEventListener('blur', () => phim.clear());
let keo = null; cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); keo = [e.clientX, e.clientY]; }; cv.onpointerup = cv.onpointercancel = () => { keo = null; };
cv.onpointermove = e => { if (!keo) return; st.may -= (e.clientX - keo[0]) * .005; st.chuc = Math.min(1.5, Math.max(-.12, st.chuc + (e.clientY - keo[1]) * .004)); keo = [e.clientX, e.clientY]; };
cv.addEventListener('wheel', e => { e.preventDefault(); st.xa = Math.min(30, Math.max(4.5, st.xa * Math.exp(e.deltaY * .001))); }, { passive: false });
if (chup) $('d').hidden = true;
else requestAnimationFrame(function f(n) {
  const d = Math.min(.05, (n - sau) / 1000 || 0); sau = n; const g = (...k) => k.some(x => phim.has(x)) ? 1 : 0, dang = W.chieu.some(q => q.t >= 0);
  W.buocDi(d * toc, g('KeyA', 'ArrowLeft') - g('KeyD', 'ArrowRight'), g('KeyW', 'ArrowUp') - g('KeyS', 'ArrowDown')); if (tuDong && !dang && !W.dich.some(e => e.r) && (cho -= d * toc) < 0) { W.raChieu(luot++ % W.chieu.length); cho = .6; } W.ve();
  const s = st.sau >= 0 ? W.chieu[st.sau] : null, khoa = !!s && s.t >= 0 && s.t < s.C.tuDo; nut.forEach((b, i) => { b.disabled = khoa; b.classList.toggle('m', khoa && i === st.sau); });
  cham += d > .027 ? 1 : cham > 0 ? -1 : 0; if (cham > 25 && net > .5) { net *= .8; cham = 0; co(); } requestAnimationFrame(f);
});
window.san = 1;
