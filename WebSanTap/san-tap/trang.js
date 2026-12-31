// Sân tập: chọn hiệu ứng, ra chiêu, đi lại, xoay 360 độ. ?chup = chỉ vẽ khi công cụ gọi.
import * as T from '../vendor/three.module.js';
import { taoSan } from '../ban-mau/san-choi/san.js';
import { BO } from './danh-sach.js';
T.ColorManagement.enabled = false;
const $ = i => document.getElementById(i), cv = $('c'), q0 = new URLSearchParams(location.search), chup = q0.has('chup');
const R = new T.WebGLRenderer({ canvas: cv, antialias: false, preserveDrawingBuffer: chup, powerPreference: 'high-performance' });
R.outputColorSpace = T.LinearSRGBColorSpace; R.toneMapping = T.NoToneMapping; window.R = R;
const loi = window.loi = []; R.debug.onShaderError = (g, p, v, f) => { loi.push(g.getShaderInfoLog(v) + g.getShaderInfoLog(f)); console.error(loi.at(-1)); };
const W = window.W = taoSan({ renderer: R, CHIEU: [] }), st = W.st, TAT = BO.flatMap(b => b.ds.map(h => Object.assign(h, { bo: b }))), phim = new Set();
let dang = null, toc = 1, lap = false, cho = 0, net = 1, cham = 0, sau = 0, dung = false, gocMau = false, lan = 0;
function co() { const d = chup ? 1 : Math.min(devicePixelRatio || 1, 1.5, 1920 / innerWidth) * net, w = Math.round(innerWidth * d), h = Math.round(innerHeight * d); R.setPixelRatio(1); R.setSize(w, h, false); W.co(w, h); }
/** Tải và chọn hiệu ứng. Mỗi tệp chỉ dựng một lần. */
async function chon(ma) {
  const h = TAT.find(h => h.ma === ma) || (chup ? null : TAT[0]); if (!h) throw Error('chưa có mã này trong danh-sach.js: ' + ma); const l = ++lan; $('b').value = h.bo.ma; veDs(h.bo); $('e').value = h.ma; $('tn').textContent = h.ten; $('tm').textContent = h.so == null ? 'Đang tải…' : h.C.moTa || ''; $('r').disabled = true;
  if (h.so == null) try { h.C = (await import(h.tep)).default; h.so ??= W.them(h.C); } catch (e) { if (chup) throw e; console.error(e); $('tm').textContent = 'Hiệu ứng này đang dựng, chưa chạy được.'; return; }
  if (l !== lan) return; W.dauLai(); dang = h; W.phong(h.bo.phong || 0, 1); W.datMau(null); W.datCanh(h.C.canh || null); W.datMau(gocMau && h.C.mau ? h.C : null); $('g').disabled = !h.C.mau; W.bien(); $('tm').textContent = h.C.moTa || ''; $('r').disabled = false; cho = .5; if (!chup) history.replaceState(null, '', '#' + h.ma); return h;
}
const veDs = b => { if ($('e').dataset.b === b.ma) return; $('e').dataset.b = b.ma; $('e').replaceChildren(...b.ds.map(h => Object.assign(new Option(h.ten + (h.chua ? ' (đang dựng)' : ''), h.ma), { disabled: !!h.chua }))); };
$('b').replaceChildren(...BO.filter(b => b.ds.length).map(b => new Option(b.ten, b.ma)));
const raChieu = () => dang && W.raChieu(dang.so), nhan = (n, v) => $(n).setAttribute('aria-pressed', v), doi = k => { const X = TAT.filter(h => !h.chua), i = X.indexOf(dang); chon(X[(i + k + X.length) % X.length].ma); };
const datGoc = v => { gocMau = v; nhan('g', v); if (dang) { W.dauLai(); W.datMau(v && dang.C.mau ? dang.C : null); } };
$('b').onchange = e => chon(BO.find(b => b.ma === e.target.value).ds.find(h => !h.chua).ma); $('e').onchange = e => chon(e.target.value); $('r').onclick = raChieu; $('l').onclick = () => { lap = !lap; nhan('l', lap); }; $('g').onclick = () => datGoc(!gocMau); $('p').onclick = () => { dung = !dung; nhan('p', dung); };
document.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { toc = +b.dataset.v; document.querySelectorAll('[data-v]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
addEventListener('keydown', e => { if (e.target.tagName === 'SELECT') return; const c = e.code; if (c === 'Space') { e.preventDefault(); if (!e.repeat) raChieu(); } else if (c === 'KeyQ' || c === 'KeyE') { if (!e.repeat) doi(c === 'KeyE' ? 1 : -1); } else if (c === 'KeyP') $('p').click(); else if (c === 'BracketRight' || c === 'BracketLeft') { if (!dung) $('p').click(); buoc(c === 'BracketRight' ? 1 : -1); } else phim.add(c); if (c.startsWith('Arrow')) e.preventDefault(); });
/** Tiến hoặc lùi một khung 1/30 giây. Lùi bằng cách diễn lại từ đầu. */
function buoc(k) { const s = dang && W.chieu[dang.so]; if (!s) return; if (k > 0) { if (s.t >= 0) W.buocDi(1 / 30); return; } const t = Math.max(0, s.t - 1 / 30); if (s.t >= 0) dien(t); }
function dien(t) { W.dauLai(); W.raChieu(dang.so); for (let k = Math.round(t * 120); k > 0; k--) W.buocDi(1 / 120); }
addEventListener('keyup', e => phim.delete(e.code)); addEventListener('blur', () => phim.clear());
let keo = null; cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); keo = [e.clientX, e.clientY]; document.activeElement?.blur(); }; cv.onpointerup = cv.onpointercancel = () => { keo = null; };
cv.onpointermove = e => { if (!keo) return; if (gocMau && Math.hypot(e.clientX - keo[0], e.clientY - keo[1]) > 3) { const t = dang ? W.chieu[dang.so].t : -1; datGoc(false); if (t >= 0) dien(t); } st.may -= (e.clientX - keo[0]) * .005; st.chuc = Math.min(1.5, Math.max(-.12, st.chuc + (e.clientY - keo[1]) * .004)); keo = [e.clientX, e.clientY]; };
cv.addEventListener('wheel', e => { e.preventDefault(); st.xa = Math.min(30, Math.max(4.5, st.xa * Math.exp(e.deltaY * .001))); }, { passive: false });
co(); addEventListener('resize', co);
// Cho công cụ chụp: khung(ma, t, 'mau' | {may, chuc, xa})
window.khung = async (ma, t, goc) => { gocMau = goc === 'mau'; if (dang?.ma !== ma) await chon(ma); W.datMau(gocMau ? dang.C : null); if (goc && !gocMau) Object.assign(st, goc); if (t < 0) { W.dauLai(); } else { W.dauLai(); W.raChieu(dang.so); st.dung = 0; const s = W.chieu[dang.so], kh = s.C.khung; s.C.khung = null; for (let k = Math.round(t * 120); k > 0; k--) W.buocDi(1 / 120); s.C.khung = kh; } W.ve(); };
if (chup) { $('d').hidden = $('t').hidden = true; window.san = 1; }
else { chon(location.hash.slice(1) || TAT[0].ma).then(() => { window.san = 1; setTimeout(raChieu, 600); }); requestAnimationFrame(function f(n) {
  const d = Math.min(.05, (n - sau) / 1000 || 0); sau = n; const g = (...k) => k.some(x => phim.has(x)) ? 1 : 0, ch = dang && W.chieu[dang.so];
  if (!dung) { W.buocDi(d * toc, g('KeyA', 'ArrowLeft') - g('KeyD', 'ArrowRight'), g('KeyW', 'ArrowUp') - g('KeyS', 'ArrowDown')); if (lap && ch && ch.t < 0 && !W.dich.some(e => e.r) && (cho -= d * toc) < 0) { raChieu(); cho = .5; } }
  if (dang) W.ve(); $('r').disabled = !ch || (ch.t >= 0 && ch.t < ch.C.tuDo);
  cham += d > .027 ? 1 : cham > 0 ? -1 : 0; if (cham > 25 && net > .5) { net *= .8; cham = 0; co(); } requestAnimationFrame(f);
}); }
