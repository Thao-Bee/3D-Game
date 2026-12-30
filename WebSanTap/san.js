import { THREE, createRenderer, createWorld, createEnv, startEffect, mannequin, rng } from './bo-khung/world.js';
import DS from './danh-sach.js';
const $ = s => document.querySelector(s), MAU = { Hoả: '#ff7a3c', Lôi: '#a98bff', Kim: '#e6c86a', Thuỷ: '#5aa2f0', Thổ: '#c4935a', Băng: '#a9e6f7', Mộc: '#6fd08c', Phong: '#a9d9c8' };
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), kep = (x, a, b) => Math.min(b, Math.max(a, x)), CP = [-.8, 5.8], HC = Math.atan2(.8, -5.8);
const cv = $('#c'), R = createRenderer(cv), px = { value: 1 }; R.debug.onShaderError = (g, p, v, f) => console.error(g.getShaderInfoLog(v) || '', g.getShaderInfoLog(f) || '');

// ---- Sân và cảnh xa
// Trời và núi vẽ ở vô cực, cùng đổi màu với scene.background của chiêu nên không lộ mép
const troi = { uSac: { value: V(1, 1, 1) }, uChan: { value: new THREE.Color(0x222a3b) }, uThem: { value: V() } }, CHAN = troi.uChan.value.clone(), NEN = new THREE.Color(0x151820);
const TROI = `vec3 d = normalize(vP); float h = max(d.y, 0.); vec3 c = mix(uChan, vec3(.0075,.0105,.021) * uSac, 1. - exp(-h * 4.2)); c += uThem * .8 * exp(-h * 3.); c += vec3(.012,.009,.02) * uSac * exp(-pow((h - .13) * 9., 2.));
  vec3 q = d * 90., id = floor(q); float r = fract(sin(dot(id, vec3(12.99, 78.23, 37.72))) * 43758.5); c += vec3(.55,.65,.8) * uSac * step(.9965, r) * smoothstep(.34, .0, length(fract(q) - .5)) * smoothstep(.12, .5, h) * fract(r * 991.); gl_FragColor = vec4(c, 1.);`,
  NUI = `float k = smoothstep(-2., 7., vP.y); gl_FragColor = vec4(mix(uChan, uM * uSac + uThem * .45, k * .92), 1.);`;
const xaXoi = (f, u = {}) => new THREE.ShaderMaterial({ uniforms: { ...troi, ...u }, depthWrite: false, depthTest: false, fog: false, side: THREE.DoubleSide, vertexShader: 'varying vec3 vP; void main() { vP = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * mat3(modelMatrix) * position, 1.); gl_Position = p.xyww; }', fragmentShader: 'uniform vec3 uSac, uChan, uM, uThem; varying vec3 vP; void main() { ' + f + '\n#include <colorspace_fragment>\n }' });
function hoaTroi(sc) { const b = sc.background; if (!b?.isColor) return; const m = (x, y) => Math.min(1, x / y), a = troi.uSac.value, q = troi.uThem.value, c = troi.uChan.value; a.set(m(b.r, NEN.r), m(b.g, NEN.g), m(b.b, NEN.b)); q.set(Math.max(0, b.r - NEN.r), Math.max(0, b.g - NEN.g), Math.max(0, b.b - NEN.b)).multiplyScalar(.6); c.setRGB(CHAN.r * a.x + q.x, CHAN.g * a.y + q.y, CHAN.b * a.z + q.z); if (sc.fog) sc.fog.color.copy(c); }
const env = createEnv(), { key, fill } = env.userData;
{ const r = rng(11), da = new THREE.MeshStandardMaterial({ color: 0x444a55, roughness: .9 }), tru = new THREE.InstancedMesh(new THREE.CylinderGeometry(.34, .46, 3.4, 8), da, 12), dau = new THREE.InstancedMesh(new THREE.CylinderGeometry(.62, .4, .42, 8), da, 12), m = new THREE.Matrix4();
  for (let i = 0; i < 12; i++) { const a = (i + .5) / 12 * Math.PI * 2, x = Math.sin(a) * 25, z = Math.cos(a) * 25; tru.setMatrixAt(i, m.makeScale(1.7, 1.7, 1.7).setPosition(x, 2.9, z)); dau.setMatrixAt(i, m.makeScale(1.7, 1.7, 1.7).setPosition(x, 6, z)); }
  tru.castShadow = tru.receiveShadow = dau.castShadow = true; env.add(tru, dau);
  for (let k = 0; k < 3; k++) { const n = 180, p = [], id = [], R0 = 62 + k * 7, ph = r() * 9; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, h = 3 + k * 3.2 + (3.4 + k) * Math.pow(Math.abs(Math.sin(a * (3 + k) + ph)), 1.6) + 1.7 * Math.sin(a * 13 + ph * 2) + .7 * Math.sin(a * 31 + ph); p.push(Math.sin(a) * R0, -24, Math.cos(a) * R0, Math.sin(a) * R0, Math.max(1.5, h), Math.cos(a) * R0); if (i < n) { const j = i * 2; id.push(j, j + 1, j + 2, j + 1, j + 3, j + 2); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(id); const nui = new THREE.Mesh(g, xaXoi(NUI, { uM: { value: new THREE.Color([0x10151f, 0x161d2b, 0x1c2536][k]) } })); nui.renderOrder = -998 - k; nui.frustumCulled = false; env.add(nui); }
  const vom = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), xaXoi(TROI)); vom.renderOrder = -1002; vom.frustumCulled = false; vom.onBeforeRender = (r, sc) => hoaTroi(sc); env.add(vom);
  fill.intensity = 1.15; fill.color.set(0xa9c2f2); env.userData.floor.material.color.multiplyScalar(1.22); env.userData.ground.material.color.set(0x2f3642);
}
const P = mannequin(0x9fb0bb, 0x46515c); env.add(P.root);
const nguoi = { x: 0, z: 5.9, h: Math.PI, y: 0, vy: 0, di: 0, pha: 0 }, cam = { yaw: 0, pitch: .36, xa: 11, x: 0, z: 0, y: 1.3 };
function datEnv(x, z, h) { const f = HC - h, c = Math.cos(f), s = Math.sin(f); env.rotation.y = f; env.position.set(CP[0] - (x * c + z * s), 0, CP[1] - (-x * s + z * c)); env.updateMatrixWorld(true); const g = env.worldToLocal(V(0, 0, 0)); key.position.set(g.x - 7, 12, g.z + 6); key.target.position.copy(g); fill.position.set(g.x + 9, 5, g.z - 5); fill.target.position.copy(g); }

// ---- Bộ nhớ chiêu: dựng sẵn từng cảnh để bấm là ra ngay
const nghi = createWorld(R, { khongMoiTruong: true, bo: 'vong' }); nghi.caster.root.visible = false;
const kho = new Map(), GIU = 12; let nay = { W: nghi, id: null };
function vaDiem(o) { for (const m of [].concat(o.material || [])) if (m.isShaderMaterial && /gl_PointSize\s*=/.test(m.vertexShader) && !m.uniforms.uPx) { m.uniforms.uPx = px; m.vertexShader = 'uniform float uPx;\n' + m.vertexShader.replace(/gl_PointSize\s*=\s*([^;]+);/g, 'gl_PointSize=($1)*uPx;'); m.needsUpdate = true; } }
const lay = id => { let k = kho.get(id); if (k) { k.dung = performance.now(); return k.hua; } k = { dung: performance.now() }; k.hua = dung(id).then(W => (k.W = W, W)); k.hua.catch(e => { console.error(id, e); kho.delete(id); }); kho.set(id, k); don(); return k.hua; };
let hang = Promise.resolve();
let envThu = null;
function dung(id) { const viec = async () => { const mod = await import(`./chieu/${id}/effect.js`), W = startEffect(R, mod, { khongMoiTruong: true });
  W.goc = W.enemies.map(e => e.root.clone(false)); W.scene.traverse(vaDiem); W.update(0);
  // biên dịch trước mọi shader với đủ đèn
  const an = []; W.scene.traverse(o => { if (!o.visible && !o.isLight) { an.push(o); o.visible = true; } }); envThu ??= env.clone(); W.scene.add(envThu); try { await R.compileAsync(W.scene, W.camera); } finally { an.forEach(o => o.visible = false); W.scene.remove(envThu); } // bản sao để sân đang chơi không bị mất đèn
  return W; }; const h = hang.then(viec, viec); hang = h.catch(() => {}); return h; }
function don() { const x = [...kho].filter(([id, k]) => k.W && id !== nay.id && !bo8().includes(id)).sort((a, b) => a[1].dung - b[1].dung); while (kho.size > GIU && x.length) { const [id, k] = x.shift(); k.W.dispose(); kho.delete(id); } }

// ---- Ra chiêu
let t = 0, chay = false, toc = 1, dung_ = false, lap = false, tha = true, cho = null;
const o = DS.map(d => d.id); while (o.length % 8) o.push(undefined); let trang = 0; const SO = o.length / 8, bo8 = () => o.slice(trang * 8, trang * 8 + 8); // mỗi bộ 8 ô
try { const s = JSON.parse(localStorage.sanTapO2 || 'null'); if (s) for (const [i, id] of Object.entries(s)) if (i < o.length && o.includes(id)) o[i] = id; } catch {}
async function sanBo() { const n = trang; for (const id of bo8()) { if (n !== trang) return; if (id) await lay(id).catch(() => {}); } }
const doiBo = k => { if (SO < 2) return; trang = (trang + k + SO) % SO; veO(); sanBo(); };
const tin = id => DS.find(d => d.id === id);
async function ra(id) { if (!id) return; if (chay && !tha && t < .25) return; if (!bo8().includes(id) && o.includes(id)) { trang = o.indexOf(id) >> 3; sanBo(); } cho = id; veO(); let W; try { W = await lay(id); } catch { cho = null; veO(); $('#tin p').textContent = 'Chiêu này không dựng được trên máy này.'; return; } if (cho !== id) return; cho = null;
  if (nay.W !== nghi && chay && !tha) traQuyen(); if (nay.W !== nghi) phucHoi(nay.W);
  if (tha) nguoi.h = cam.yaw + Math.PI; // ra chiêu theo hướng đang nhìn
  if (Math.hypot(nguoi.x, nguoi.z) > 9) { nguoi.x = -Math.sin(nguoi.h) * 5.9; nguoi.z = -Math.cos(nguoi.h) * 5.9; nguoi.y = nguoi.vy = 0; cam.x = nguoi.x; cam.z = nguoi.z; } // lao ra khỏi sân: về mép sân, giữ nguyên hướng nhìn
  datEnv(nguoi.x, nguoi.z, nguoi.h); phucHoi(W); nay = { W, id }; W.scene.add(env); W.caster.root.visible = true; P.root.visible = false; t = 0; chay = true; tha = false; dung_ = false; $('#bDung').classList.remove('bat');
  const d = tin(id); $('#tin h1').textContent = d.ten; $('#tin .phu').textContent = [d.nguoi, d.he, d.loai, d.tinhTrang === 'dat' ? '' : 'chưa đạt, còn sửa'].filter(Boolean).join(' · '); $('#tin p').textContent = d.moTa || ''; veO(); veTua(); }
function phucHoi(W) { W.enemies.forEach((e, i) => { const g = W.goc?.[i]; if (g) { e.root.position.copy(g.position); e.root.quaternion.copy(g.quaternion); e.root.scale.copy(g.scale); e.root.visible = true; } e.pose?.(); }); }
function traQuyen() { const W = nay.W; tha = true; W.caster.root.updateMatrixWorld(true); env.updateMatrixWorld(true); const b = W.caster.body, p = env.worldToLocal(b.getWorldPosition(V())), d = V(0, 0, 1).transformDirection(b.matrixWorld), f = -env.rotation.y, c = Math.cos(f), s = Math.sin(f); nguoi.x = p.x; nguoi.z = p.z; nguoi.y = Math.max(0, p.y); nguoi.vy = 0; const dx = d.x * c + d.z * s, dz = -d.x * s + d.z * c; if (dx * dx + dz * dz > .05) nguoi.h = Math.atan2(dx, dz); }
const hienNguoiChieu = b => { if (nay.W === nghi) return; nay.W.caster.root.visible = b; P.root.visible = !b; };

// ---- Điều khiển
const phim = new Set(), can = { x: 0, y: 0 }; const mo = b => { $('#bang').classList.toggle('hien', b); phim.clear(); if (b) veBang(); };
addEventListener('keydown', e => { if (e.repeat && !/Arrow|Key[WASD]/.test(e.code)) return; if (e.code === 'Escape') return gan ? (gan = null, veO()) : mo(false); if (e.code === 'KeyB' || e.code === 'Tab') { e.preventDefault(); return mo(!$('#bang').classList.contains('hien')); } if ($('#bang').classList.contains('hien')) return;
  const n = /^(Digit|Numpad)([1-8])$/.exec(e.code); if (n) return ra(bo8()[n[2] - 1]); if (e.code === 'KeyQ') return doiBo(-1); if (e.code === 'KeyE') return doiBo(1); if (e.code === 'KeyR') return ra(nay.id); if (e.code === 'KeyP') return batDung(); if (e.code === 'Space') { e.preventDefault(); if (tha && nguoi.y <= 0) nguoi.vy = 6.4; return; } phim.add(e.code); if (/Arrow/.test(e.code) && e.target.id !== 'thoi') e.preventDefault(); });
addEventListener('keyup', e => phim.delete(e.code)); addEventListener('blur', () => phim.clear());
const cham = new Map(); let chum = 0;
cv.addEventListener('pointerdown', e => { cv.focus({ preventScroll: true }); cv.setPointerCapture(e.pointerId); cham.set(e.pointerId, [e.clientX, e.clientY]); cv.classList.add('keo'); });
cv.addEventListener('pointermove', e => { const a = cham.get(e.pointerId); if (!a) return; const dx = e.clientX - a[0], dy = e.clientY - a[1]; cham.set(e.pointerId, [e.clientX, e.clientY]); if (cham.size === 2) { const [p, q] = [...cham.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (chum) cam.xa = kep(cam.xa * chum / d, 4, 26); chum = d; return; } cam.yaw -= dx * .006; cam.pitch = kep(cam.pitch + dy * .005, -.05, 1.45); });
for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, e => { cham.delete(e.pointerId); chum = 0; if (!cham.size) cv.classList.remove('keo'); });
cv.addEventListener('wheel', e => { e.preventDefault(); cam.xa = kep(cam.xa * Math.exp(e.deltaY * .001), 4, 26); }, { passive: false });
{ const c = $('#can'), i = c.firstElementChild; let id = null; const m = e => { const r = c.getBoundingClientRect(); let x = (e.clientX - r.left - 59) / 48, y = (e.clientY - r.top - 59) / 48, l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } can.x = x; can.y = y; i.style.transform = `translate(${x * 37}px,${y * 37}px)`; }; c.addEventListener('pointerdown', e => { id = e.pointerId; c.setPointerCapture(id); m(e); }); c.addEventListener('pointermove', e => e.pointerId === id && m(e)); for (const n of ['pointerup', 'pointercancel']) c.addEventListener(n, () => { id = null; can.x = can.y = 0; i.style.transform = ''; }); }
const batDung = () => { if (nay.W === nghi) return; dung_ = !dung_; $('#bDung').classList.toggle('bat', dung_); if (!dung_ && t >= nay.W.DURATION) ra(nay.id); veTua(); };
$('#bBang').onclick = () => mo(true); $('#bDong').onclick = () => mo(false); $('#bDung').onclick = batDung; $('#bLai').onclick = () => ra(nay.id);
$('#bLap').onclick = e => { lap = !lap; e.target.classList.toggle('bat', lap); }; $('#bCham').onclick = e => { toc = toc === 1 ? .5 : toc === .5 ? .3 : 1; e.target.textContent = 'Tốc độ ' + String(toc).replace('.', ',') + 'x'; e.target.classList.toggle('bat', toc !== 1); };
$('#thoi').oninput = e => { if (nay.W === nghi) return; dung_ = true; $('#bDung').classList.add('bat'); t = +e.target.value * nay.W.DURATION; veTua(); };
function veTua() { const h = nay.W !== nghi && (dung_ || toc !== 1); $('#tua').classList.toggle('hien', h); if (!h) return; $('#thoi').value = t / nay.W.DURATION; $('#tua output').textContent = `${t.toFixed(2)} / ${nay.W.DURATION.toFixed(1)} s`.replaceAll('.', ','); }

// ---- Thanh chiêu và bảng chiêu
let gan = null, loc = 'Tất cả'; const anh = d => d.anh ? `url("chieu/${d.id}/anh.jpg")` : 'none';
function veO() { const nut = (c, k, n) => { const b = document.createElement('button'); b.className = 'bo'; b.textContent = c; b.setAttribute('aria-label', n); b.title = n; b.onclick = () => { doiBo(k); cv.focus({ preventScroll: true }); }; return b; }, ds = bo8().map((id, i) => { const d = tin(id), b = document.createElement('button'); b.className = 'o'; if (d) { b.style.backgroundImage = anh(d); b.style.setProperty('--mau', MAU[d.he] || '#fff'); b.title = d.ten; if (nay.id === id) b.classList.add('dang'); if (cho === id) b.classList.add('tai'); } if (gan) b.classList.add('nhan'); const k = document.createElement('b'), s = document.createElement('span'); k.textContent = i + 1; s.textContent = d ? d.ten.split(' · ')[0] : ''; b.append(k, s, document.createElement('i')); b.onclick = () => { if (gan) { const j = trang * 8 + i; o[j] = gan; gan = null; try { const s = JSON.parse(localStorage.sanTapO2 || '{}'); s[j] = o[j]; localStorage.sanTapO2 = JSON.stringify(s); } catch {} veO(); lay(o[j]); } else ra(id); cv.focus({ preventScroll: true }); }; return b; }); $('#thanh').replaceChildren(...(SO > 1 ? [nut('‹', -1, 'Bộ trước (Q)'), ...ds, nut('›', 1, 'Bộ sau (E)')] : ds)); $('#boso').textContent = SO > 1 ? `Bộ ${trang + 1}/${SO}` : ''; }
function veBang() { const he = ['Tất cả', ...(DS.some(d => d.tinhTrang !== 'dat') ? ['Đạt'] : []), ...Object.keys(MAU).filter(h => DS.some(d => d.he === h)), ...new Set(DS.map(d => d.loai).filter(Boolean))];
  $('#loc').replaceChildren(...he.map(h => { const b = document.createElement('button'); b.textContent = h; b.className = h === loc ? 'bat' : ''; b.onclick = () => { loc = h; veBang(); }; return b; }));
  $('#luoi').replaceChildren(...DS.filter(d => loc === 'Tất cả' || (loc === 'Đạt' && d.tinhTrang === 'dat') || d.he === loc || d.loai === loc).map(d => { const e = document.createElement('div'); e.className = 'the'; const a = document.createElement('div'); a.className = 'anh'; a.style.backgroundImage = anh(d); const c = document.createElement('div'); c.className = 'chu'; const s = document.createElement('strong'); s.textContent = d.ten; const m = document.createElement('small'); m.textContent = [d.nguoi, d.he, d.loai].filter(Boolean).join(' · '); c.append(s, m); if (d.tinhTrang !== 'dat') { const x = document.createElement('small'); x.className = 'chua'; x.textContent = 'Chưa đạt: ' + (d.ghiChu || 'còn sửa'); c.append(x); }
    const n = document.createElement('div'); n.className = 'nut'; const p = document.createElement('button'), q = document.createElement('button'); p.textContent = 'Ra chiêu'; q.textContent = 'Gắn vào ô'; p.onclick = () => { mo(false); ra(d.id); }; q.onclick = () => { gan = d.id; mo(false); veO(); $('#tin p').textContent = `Chọn một ô bên dưới để gắn ${d.ten}.`; }; n.append(p, q); c.append(n); e.append(a, c); return e; })); }

// ---- Vòng lặp
let doiCo = false, keo = 0, truoc = performance.now(), tb = 16, dpr = Math.min(devicePixelRatio || 1, 1.5), dem = 0;
const co = () => { R.setPixelRatio(dpr); R.setSize(innerWidth, innerHeight, false); px.value = R.domElement.height / 720; }; addEventListener('resize', () => doiCo = true); co();
function diChuyen(dt) { let x = can.x, z = can.y; if (phim.has('KeyA') || phim.has('ArrowLeft')) x -= 1; if (phim.has('KeyD') || phim.has('ArrowRight')) x += 1; if (phim.has('KeyW') || phim.has('ArrowUp')) z -= 1; if (phim.has('KeyS') || phim.has('ArrowDown')) z += 1; const l = Math.hypot(x, z), chayNhanh = phim.has('ShiftLeft') || phim.has('ShiftRight') || Math.hypot(can.x, can.y) > .92, v = l > .1 ? (chayNhanh ? 7.4 : 3.9) * Math.min(1, l) : 0; nguoi.di += (v - nguoi.di) * Math.min(1, dt * 12);
  if (l > .1) { const c = Math.cos(cam.yaw), s = Math.sin(cam.yaw), wx = (x * c + z * s) / l, wz = (-x * s + z * c) / l; let d = Math.atan2(wx, wz) - nguoi.h; d = Math.atan2(Math.sin(d), Math.cos(d)); nguoi.h += d * Math.min(1, dt * 13); nguoi.x += wx * nguoi.di * dt; nguoi.z += wz * nguoi.di * dt; const r = Math.hypot(nguoi.x, nguoi.z); if (r > 30) { nguoi.x *= 30 / r; nguoi.z *= 30 / r; } }
  nguoi.vy -= 17 * dt; nguoi.y = Math.max(0, nguoi.y + nguoi.vy * dt); if (!nguoi.y) nguoi.vy = Math.max(0, nguoi.vy); nguoi.pha += nguoi.di * dt * 1.75;
  P.root.position.set(nguoi.x, 0, nguoi.z); P.root.rotation.y = nguoi.h; const k = kep(nguoi.di / 7.4, 0, 1), s = Math.sin(nguoi.pha), tho = Math.sin(performance.now() * .002) * .02, bay = nguoi.y > 0 ? .5 : 0;
  P.pose({ y: nguoi.y + Math.abs(Math.cos(nguoi.pha)) * .06 * k, cui: .22 * k + tho, van: s * .16 * k, vaiP: [s * 1.05 * k - bay, .12 + bay], vaiT: [-s * 1.05 * k - bay, .12 + bay], khuyuP: .15 + 1.1 * k, khuyuT: .15 + 1.1 * k, duiP: -s * .95 * k - bay, duiT: s * .95 * k - bay * .3, goiP: Math.max(0, Math.cos(nguoi.pha)) * 1.2 * k + bay, goiT: Math.max(0, -Math.cos(nguoi.pha)) * 1.2 * k + bay }); }
function vong(gio) { requestAnimationFrame(vong); const that = Math.min(100, gio - truoc), dt = that / 1000; truoc = gio; const W = nay.W;
  if (W !== nghi) { if (!dung_ && chay) { t += dt * toc; if (!tha && t >= Math.min(W.meta.tha ?? W.DURATION, W.DURATION)) { W.update(t); traQuyen(); hienNguoiChieu(false); } if (t >= W.DURATION) { t = W.DURATION; W.update(t - 1e-4); chay = false; if (W.meta.roiCu) W.update(0); else phucHoi(W); if (!tha) traQuyen(); hienNguoiChieu(false); if (lap) ra(nay.id); } }
    if (chay || dung_) { hienNguoiChieu(dung_ || !tha); W.update(Math.min(t, W.DURATION - 1e-4)); } if (toc !== 1 || dung_) veTua(); }
  if (tha) diChuyen(dt); const C = W.camera; let fx = nguoi.x, fz = nguoi.z, fy = 1.25 + nguoi.y * .5;
  if (!tha) { const p = env.worldToLocal(W.caster.body.getWorldPosition(V())); fx = p.x; fz = p.z; fy = 1.25 + kep(p.y, 0, 5) * .45; const giu = W.meta.tam || 0; fx += (nguoi.x - fx) * giu; fz += (nguoi.z - fz) * giu; } keo += ((chay || dung_ ? 1 : 0) - keo) * (1 - Math.exp(-dt * 4)); const g = 1 - Math.exp(-dt * 9); cam.x += (fx - cam.x) * g; cam.z += (fz - cam.z) * g; cam.y += (fy - cam.y) * g;
  // Nhìn lệch lên trước một chút để thấy cả người đánh lẫn địch
  const cao = keo * (nay.id && tin(nay.id).cao || 0), pt = Math.max(Math.min(cam.pitch, .06), cam.pitch - cao * .022), xa = cam.xa * (1 + .28 * keo + .05 * cao), toi = 1.9 + 2.3 * keo, cp = Math.cos(pt), L = V(cam.x - Math.sin(cam.yaw) * toi * cp, cam.y + cao * .24, cam.z - Math.cos(cam.yaw) * toi * cp), E = V(L.x + Math.sin(cam.yaw) * cp * xa, Math.max(.3, L.y + Math.sin(pt) * xa), L.z + Math.cos(cam.yaw) * cp * xa);
  env.updateMatrixWorld(true); C.position.copy(env.localToWorld(E)); C.lookAt(env.localToWorld(L)); C.aspect = innerWidth / innerHeight; C.fov = C.aspect < 1 ? 58 : 46; C.updateProjectionMatrix(); C.updateMatrixWorld(true);
  if (doiCo) { doiCo = false; co(); } R.render(W.scene, C); tb += (that - tb) * .04;
  if (++dem % 60 === 0) { $('#so').textContent = Math.round(1000 / tb) + ' khung/giây'; if (tb > 24 && dpr > .75) { dpr = Math.max(.75, dpr * .85); doiCo = true; tb = 17; } }
}
datEnv(nguoi.x, nguoi.z, nguoi.h); nghi.scene.add(env); veO(); await Promise.race([lay(o[0]).catch(() => {}), new Promise(r => setTimeout(r, 6000))]); nay.W.scene.add(env);
requestAnimationFrame(vong); $('#cho').classList.add('xong'); cv.focus({ preventScroll: true }); sanBo();
window.sanTap = { ra, doiBo, cam, nguoi, nay: () => nay, dat: x => { t = x; dung_ = true; }, tt: () => ({ t, chay, tha, dung_ }) };
