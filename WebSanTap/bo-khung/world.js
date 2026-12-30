// Sân chung cho mọi chiêu. Người làm chiêu KHÔNG sửa file này, chỉ sửa chieu/<ma>/effect.js.
import * as THREE from '../vendor/three.module.js';
export { THREE };
export const FPS = 60, SEED = 0x41c6ce57;
export function rng(seed = SEED) { let x = seed >>> 0; return () => { x += 0x6d2b79f5; let t = x; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

export function createRenderer(canvas) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  if (!gl) throw Error('Trình duyệt không có WebGL2');
  const r = new THREE.WebGLRenderer({ canvas, context: gl, antialias: true, alpha: false });
  r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1;
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  return r;
}
const mat = (color, metalness = .08, roughness = .7) => new THREE.MeshStandardMaterial({ color, metalness, roughness });
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// Con rối cũ (danh sách phẳng), chỉ dùng cho chiêu có meta.roiCu = true.
function oldMannequin(color, jointColor) {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const shell = mat(color, .12, .62), joint = mat(jointColor, .06, .72);
  const sphere = new THREE.SphereGeometry(1, 20, 14), cyl = new THREE.CapsuleGeometry(1, 1, 5, 12);
  function ball(x, y, z, sx, sy, sz, m = shell, parent = body) { const o = new THREE.Mesh(sphere, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = true; o.receiveShadow = true; parent.add(o); return o; }
  function limb(a, b, r, m = shell, parent = body) { const v1 = V(...a), v2 = V(...b), dir = v2.clone().sub(v1); const o = new THREE.Mesh(cyl, m); o.position.copy(v1.clone().add(v2).multiplyScalar(.5)); o.quaternion.setFromUnitVectors(V(0, 1, 0), dir.clone().normalize()); o.scale.set(r, dir.length() / 3, r); o.castShadow = true; o.receiveShadow = true; parent.add(o); return o; }
  ball(0, 1.46, 0, .29, .35, .17); ball(0, 1.05, 0, .24, .20, .15); limb([0, 1.52, 0], [0, 1.88, 0], .09, joint); ball(0, 2.03, 0, .165, .218, .155); ball(0, 1.26, 0, .11, .13, .11, joint);
  for (const s of [-1, 1]) { const ax = s * .28, ex = s * .40, wx = s * .43; ball(ax, 1.59, 0, .11, .11, .11, joint); limb([ax, 1.58, 0], [ex, 1.30, .025], .083); ball(ex, 1.30, .025, .075, .075, .075, joint); limb([ex, 1.30, .025], [wx, 1.03, .04], .071); ball(wx, 1.01, .04, .075, .10, .07); const hx = s * .15, kx = s * .18, fx = s * .23; ball(hx, .97, 0, .1, .1, .1, joint); limb([hx, .97, 0], [kx, .52, 0], .1); ball(kx, .52, 0, .085, .085, .085, joint); limb([kx, .52, 0], [fx, .13, 0], .078); ball(fx, .085, .07, .11, .08, .19); }
  const chest = V(0, 1.47, 0), head = V(0, 2.03, 0);
  return { root, body, chest, head, worldChest: () => root.localToWorld(chest.clone()), worldHead: () => root.localToWorld(head.clone()) };
}

/* Con rối có khớp. Mặt nhìn về +Z cục bộ, tay phải ở -X, đứng cao khoảng 2,25.
   Các khớp: j.hong (cả người trên), j.co (đầu), j.vaiP/khuyuP/tayP, j.vaiT/khuyuT/tayT, j.dui{P,T}, j.goi{P,T}.
   pose(p): mọi góc tính bằng radian, bỏ trống = 0. Gọi MỖI khung hình (đặt lại từ đầu, không cộng dồn).
   {y:nâng cả người, z:lao tới, xoay:xoay cả người, cui:cúi trước, van:vặn thân, nghieng, cuiDau,
    vaiP:[truoc,dang,xoay], khuyuP, vaiT:[...], khuyuT, duiP, goiP, duiT, goiT}
   vai truoc: 0 buông thõng, -1.57 đưa thẳng ra trước, -3.1 giơ lên đầu. dang: dương = dang ra ngoài. */
export function mannequin(color, jointColor) {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const shell = mat(color, .12, .6), joint = mat(jointColor, .06, .72), j = {};
  const sphere = new THREE.SphereGeometry(1, 20, 14), cap = new THREE.CapsuleGeometry(1, 1, 5, 12);
  const ball = (p, x, y, z, sx, sy, sz, m = shell) => { const o = new THREE.Mesh(sphere, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const limb = (p, len, r) => { const o = new THREE.Mesh(cap, shell); o.position.y = -len / 2; o.scale.set(r, len / 3, r); o.castShadow = o.receiveShadow = true; p.add(o); };
  const grp = (p, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
  j.hong = grp(body, 0, .97, 0);
  ball(j.hong, 0, .08, 0, .23, .19, .15); ball(j.hong, 0, .29, 0, .12, .14, .11, joint); ball(j.hong, 0, .5, 0, .29, .34, .17);
  j.co = grp(j.hong, 0, .84, 0); ball(j.co, 0, .02, 0, .085, .13, .085, joint); ball(j.co, 0, .22, 0, .165, .218, .16);
  for (const [k, s] of [['P', -1], ['T', 1]]) {
    const vai = j['vai' + k] = grp(j.hong, s * .33, .63, 0); ball(vai, 0, 0, 0, .11, .11, .11, joint); limb(vai, .32, .083);
    const kh = j['khuyu' + k] = grp(vai, 0, -.33, 0); ball(kh, 0, 0, 0, .076, .076, .076, joint); limb(kh, .29, .07);
    const tay = j['tay' + k] = grp(kh, 0, -.34, 0); ball(tay, 0, 0, 0, .07, .095, .07);
    const dui = j['dui' + k] = grp(body, s * .15, .95, 0); ball(dui, 0, 0, 0, .1, .1, .1, joint); limb(dui, .43, .1);
    const goi = j['goi' + k] = grp(dui, 0, -.44, 0); ball(goi, 0, 0, 0, .085, .085, .085, joint); limb(goi, .4, .078); ball(goi, 0, -.43, .07, .1, .08, .19);
  }
  const chest = V(0, 1.47, 0), head = V(0, 2.03, 0);
  const o = {
    root, body, j, chest, head,
    worldChest: () => { root.updateMatrixWorld(true); return j.hong.localToWorld(V(0, .5, 0)); },
    worldHead: () => { root.updateMatrixWorld(true); return j.co.localToWorld(V(0, .22, 0)); },
    worldHand: (side = 'P') => { root.updateMatrixWorld(true); return j['tay' + side].getWorldPosition(V()); },
    pose(p = {}) {
      body.position.set(0, p.y || 0, p.z || 0); body.rotation.set(0, p.xoay || 0, 0);
      j.hong.rotation.set(p.cui || 0, p.van || 0, p.nghieng || 0); j.co.rotation.set(p.cuiDau || 0, 0, 0);
      for (const [k, s] of [['P', -1], ['T', 1]]) {
        const v = p['vai' + k] || [0, .12, 0]; j['vai' + k].rotation.set(v[0] || 0, v[2] || 0, s * (v[1] || 0), 'YZX');
        j['khuyu' + k].rotation.x = -(p['khuyu' + k] ?? .12); j['dui' + k].rotation.x = p['dui' + k] || 0; j['goi' + k].rotation.x = p['goi' + k] || 0;
      }
    },
  };
  o.pose(); return o;
}

function floorTexture() {
  const n = 1024, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), r = rng(7);
  g.fillStyle = '#8b8f98'; g.fillRect(0, 0, n, n);
  const cx = n / 2, rings = [70, 130, 195, 262, 330, 400, 470, 540, 620, 720];
  rings.forEach((R, i) => { const r0 = i ? rings[i - 1] : 0, k = i ? 10 + i * 5 : 1; for (let a = 0; a < k; a++) { const v = 128 + (r() - .5) * 26; g.fillStyle = `rgb(${v},${v + 3},${v + 9})`; g.beginPath(); g.arc(cx, cx, R, a / k * 6.2832, (a + 1) / k * 6.2832); g.arc(cx, cx, r0, (a + 1) / k * 6.2832, a / k * 6.2832, true); g.closePath(); g.fill(); g.strokeStyle = 'rgba(40,43,52,.75)'; g.lineWidth = 1.6; g.stroke(); } });
  for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${r() < .5 ? '30,32,40' : '190,195,205'},${r() * .09})`; const s = 1 + r() * 5; g.fillRect(r() * n, r() * n, s, s); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

// Sàn, trời và đèn chung. Sân tập dời nhóm này theo người chơi, còn chiêu luôn nằm ở toạ độ gốc.
export function createEnv() {
  const g = new THREE.Group();
  g.add(new THREE.HemisphereLight(0xd8e6ff, 0x25252b, 1.45));
  const key = new THREE.DirectionalLight(0xfff0dd, 2.35); key.position.set(-7, 12, 6); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: .2, far: 36 }); key.shadow.normalBias = .035; g.add(key, key.target);
  const fill = new THREE.DirectionalLight(0x9bb6e4, .45); fill.position.set(9, 5, -5); g.add(fill, fill.target);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), mat(0x2b3038, 0, .92)); ground.rotation.x = -Math.PI / 2; ground.position.y = -.004; ground.receiveShadow = true; g.add(ground);
  const fm = mat(0x5b626d, 0, .84); fm.map = floorTexture(); const floor = new THREE.Mesh(new THREE.CircleGeometry(11, 96), fm); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; g.add(floor);
  g.userData = { key, fill, floor, ground };
  return g;
}

/* bo (đội hình địch): 'vong' = 6 con quanh giữa sân, bán kính 3.45; 'hang' = 5 con thành hàng trước mặt người đánh;
   'don' = 1 con to (cao gấp 1,35) ở giữa sân; 'dam' = 12 con rải quanh giữa sân (thử chiêu diện rộng). */
const LAYOUT = {
  vong: () => Array.from({ length: 6 }, (_, i) => { const a = (i + .32) * Math.PI / 3; return [3.45 * Math.sin(a), 3.45 * Math.cos(a), 1]; }),
  hang: () => [-3, -1.5, 0, 1.5, 3].map((x, i) => [x, -.4 - Math.abs(i - 2) * .25, 1]),
  don: () => [[0, 0, 1.35]],
  dam: () => Array.from({ length: 12 }, (_, i) => { const a = i * 2.39996 + .5, r = 1.5 + 2.9 * Math.sqrt(i / 11); return [r * Math.sin(a), r * Math.cos(a) - .4, 1]; }),
};
export function createWorld(renderer, meta = {}) {
  const scene = new THREE.Scene(), old = !!meta.roiCu; scene.background = new THREE.Color(0x151820); scene.fog = new THREE.Fog(0x151820, 21, 48);
  const cam = meta.camera || {}, camera = new THREE.PerspectiveCamera(cam.fov || 39, 16 / 9, .1, 90);
  camera.position.set(...(cam.pos || [9.6, 8.4, 15.8])); const look = V(...(cam.look || [0, .85, 0])); camera.lookAt(look); camera.updateMatrixWorld(true);
  const env = meta.khongMoiTruong ? null : createEnv(); if (env) scene.add(env);
  const M = old ? oldMannequin : mannequin;
  const caster = M(0x9fb0bb, 0x46515c); const cp = meta.dung || [-.8, 5.8]; caster.root.position.set(cp[0], 0, cp[1]); caster.root.rotation.y = Math.atan2(-cp[0], -cp[1]); scene.add(caster.root);
  const enemies = (LAYOUT[meta.bo] || LAYOUT.vong)().map(([x, z, s]) => { const e = M(0x787e8b, 0x4e5360); e.root.position.set(x, 0, z); e.root.scale.setScalar(s); e.root.rotation.y = (!meta.bo || meta.bo === 'vong') ? Math.atan2(-x, -z) : Math.atan2(cp[0] - x, cp[1] - z); if (old) e.root.rotation.y = Math.atan2(x, z) + Math.PI; scene.add(e.root); return e; });
  scene.updateMatrixWorld(true);
  const dispose = () => { const seen = new Set(); scene.traverse(o => { if (o.geometry) seen.add(o.geometry); for (const m of [].concat(o.material || [])) { seen.add(m); for (const k in m) if (m[k]?.isTexture) seen.add(m[k]); if (m.uniforms) for (const k in m.uniforms) if (m.uniforms[k]?.value?.isTexture) seen.add(m.uniforms[k].value); } if (o.isLight && o.shadow?.map) seen.add(o.shadow.map); }); seen.forEach(x => x.dispose?.()); };
  return { scene, env, camera, look, caster, enemies, origin: V(0, 1.42, 0), dispose };
}
export function startEffect(renderer, mod, extra = {}) {
  const meta = { ...mod.meta, ...extra }, w = createWorld(renderer, meta), DURATION = meta.giay || 7;
  const fx = mod.createEffect({ THREE, scene: w.scene, renderer, camera: w.camera, caster: w.caster, enemies: w.enemies, origin: w.origin, seed: SEED, rng, WIDTH: 1280, HEIGHT: 720, FPS, DURATION, FRAME_COUNT: Math.round(DURATION * FPS) });
  return { ...w, meta, DURATION, update: t => fx?.update?.(t, Math.round(t * FPS)), dispose() { fx?.dispose?.(); w.dispose(); } };
}
