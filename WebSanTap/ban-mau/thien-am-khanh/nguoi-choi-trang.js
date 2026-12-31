// Trang chơi thử. ?chup = chỉ vẽ khi được gọi khung(t): t giây sau khi bấm nút, đứng ở gốc, dùng để chụp.
import * as T from '../../vendor/three.module.js';
import { choi } from './nguoi-choi.js';
T.ColorManagement.enabled = false;
const $ = i => document.getElementById(i), cv = $('c'), chup = new URLSearchParams(location.search).has('chup');
const R = new T.WebGLRenderer({ canvas: cv, antialias: false, preserveDrawingBuffer: chup, powerPreference: 'high-performance' });
R.outputColorSpace = T.LinearSRGBColorSpace; R.toneMapping = T.NoToneMapping; window.R = R;
const loi = window.loi = []; R.debug.onShaderError = (g, p, v, f) => { loi.push(g.getShaderInfoLog(v) + g.getShaderInfoLog(f)); console.error(loi.at(-1)); };
const W = window.W = choi({ renderer: R }), st = W.st, phim = new Set(); let toc = 1, tuDong = !chup, cho = .8, net = 1, cham = 0, sau = 0;
function co() { const d = chup ? 1 : Math.min(devicePixelRatio || 1, 1.5, 1920 / innerWidth) * net, w = Math.round(innerWidth * d), h = Math.round(innerHeight * d); R.setPixelRatio(1); R.setSize(w, h, false); W.co(w, h); }
co(); addEventListener('resize', co);
window.khung = t => { st.t = -1; st.x = st.z = 0; W.ra(); st.t = t; st.tt = t; W.ve(); };
const tatTu = () => { tuDong = false; $('l').setAttribute('aria-pressed', false); };
$('r').onclick = () => { tatTu(); W.ra(); }; $('l').onclick = () => { tuDong = !tuDong; cho = .2; $('l').setAttribute('aria-pressed', tuDong); };
document.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { toc = +b.dataset.v; document.querySelectorAll('[data-v]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
addEventListener('keydown', e => { if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) { tatTu(); W.ra(); } } else phim.add(e.code); }); addEventListener('keyup', e => { if (e.code === 'Space') e.preventDefault(); phim.delete(e.code); }); addEventListener('blur', () => phim.clear());
let keo = null; cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); keo = [e.clientX, e.clientY]; }; cv.onpointerup = cv.onpointercancel = () => { keo = null; };
cv.onpointermove = e => { if (!keo) return; st.may -= (e.clientX - keo[0]) * .005; st.chuc = Math.min(1.5, Math.max(-.12, st.chuc + (e.clientY - keo[1]) * .004)); keo = [e.clientX, e.clientY]; };
cv.addEventListener('wheel', e => { e.preventDefault(); st.xa = Math.min(30, Math.max(4.5, st.xa * Math.exp(e.deltaY * .001))); }, { passive: false });
if (chup) $('d').hidden = true;
else requestAnimationFrame(function f(n) {
  const d = Math.min(.05, (n - sau) / 1000 || 0); sau = n; const g = (...k) => k.some(x => phim.has(x)) ? 1 : 0;
  W.buocDi(d * toc, g('KeyA', 'ArrowLeft') - g('KeyD', 'ArrowRight'), g('KeyW', 'ArrowUp') - g('KeyS', 'ArrowDown')); if (tuDong && st.t < 0 && (cho -= d * toc) < 0) { W.ra(); cho = 1.1; } W.ve(); $('r').disabled = st.t >= 0 && st.t < W.C.tuDo;
  cham += d > .027 ? 1 : cham > 0 ? -1 : 0; if (cham > 25 && net > .5) { net *= .8; cham = 0; co(); } requestAnimationFrame(f);
});
window.san = 1;
