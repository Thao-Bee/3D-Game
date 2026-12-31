// Rải vật theo ô: mỗi ô có bản gần và bản xa, ngoài tầm thì tắt.
import * as T from 'three';
const _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _p = new T.Vector3(), _s = new T.Vector3();
export const mt = (x, y, z, ry = 0, sx = 1, sy = sx, sz = sx, rx = 0, rz = 0) => new T.Matrix4().compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz, 'YXZ')), _s.set(sx, sy, sz));
export class Rai {
  constructor(sc) { this.sc = sc; this.o = []; }
  /** loai: { gan:[[geo,vl]...], xa:[[geo,vl]...], tam, het, bong } ; ds: [{m:Matrix4, c:[r,g,b,w]}] */
  them(loai, ds, co = 150) { const g = new Map(); for (const d of ds) { const x = d.m.elements[12], z = d.m.elements[14], k = Math.floor(x / co) + ',' + Math.floor(z / co); (g.get(k) || g.set(k, []).get(k)).push(d); }
    for (const l of g.values()) { const box = new T.Box3(); l.forEach(d => box.expandByPoint(_p.setFromMatrixPosition(d.m))); const tam = box.getCenter(new T.Vector3()), ban = box.getSize(new T.Vector3()).length() / 2;
      const cM = new T.InstancedBufferAttribute(new Float32Array(l.flatMap(d => d.c || [1, 1, 1, 0])), 4), im = new T.InstancedBufferAttribute(new Float32Array(l.length * 16), 16); l.forEach((d, i) => d.m.toArray(im.array, i * 16));
      const dung = (ds, xa) => ds.map(([geo, vl]) => { const G = new T.BufferGeometry(); for (const n in geo.attributes) G.setAttribute(n, geo.attributes[n]); G.index = geo.index; G.setAttribute('cM', cM); const q = new T.InstancedMesh(G, vl, 0); q.instanceMatrix = im; q.count = l.length; let cao = 0; l.forEach(d => cao = Math.max(cao, d.m.getMaxScaleOnAxis())); geo.boundingSphere || geo.computeBoundingSphere(); q.boundingSphere = new T.Sphere(tam.clone(), ban + (geo.boundingSphere.radius + geo.boundingSphere.center.length()) * cao); q.matrixAutoUpdate = false; if (vl.bong && loai.bong !== false) q.layers.enable(1); if (xa) q.layers.enable(2); this.sc.add(q); return q; });
      this.o.push({ tam, ban, gan: dung(loai.gan, !loai.xa), xa: loai.xa ? dung(loai.xa, true) : null, L: loai.tam || 1e9, X: loai.het || 1e9 }); } }
  /** Chọn bản gần hay xa theo khoảng cách tới máy quay; k giảm tầm trên máy yếu. */
  chon(c, k = 1) { for (const o of this.o) { const d = Math.max(0, Math.hypot(o.tam.x - c.x, (o.tam.y - c.y) * .6, o.tam.z - c.z) - o.ban), g = d < o.L * k || !o.xa, v = d < o.X * k; for (const q of o.gan) q.visible = v && g; if (o.xa) for (const q of o.xa) q.visible = v && !g; } }
  /** Bóng gần chỉ cần vật quanh điểm nhìn; vật lớn ở xa đã có bản đồ bóng xa lo. */
  gan(t, r) { const an = []; for (const o of this.o) if (Math.hypot(o.tam.x - t.x, o.tam.z - t.z) - o.ban > r) for (const q of o.xa ? [...o.gan, ...o.xa] : o.gan) if (q.visible) { q.visible = false; an.push(q); } return () => { for (const q of an) q.visible = true; }; }
  /** Lúc vẽ bóng xa thì mọi ô đều hiện bản xa. */
  tatCa() { for (const o of this.o) { for (const q of o.gan) q.visible = !o.xa; if (o.xa) for (const q of o.xa) q.visible = true; } }
}
/** Ghép nhiều hình có cùng bộ thuộc tính thành một. */
export function ghep(ds, ten = ['position', 'normal', 'uv']) { let nv = 0, ni = 0; for (const g of ds) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; } const G = new T.BufferGeometry(), id = new Uint32Array(ni);
  for (const t of ten) { const k = ds[0].attributes[t].itemSize, a = new Float32Array(nv * k); let o = 0; for (const g of ds) { a.set(g.attributes[t].array, o); o += g.attributes[t].array.length; } G.setAttribute(t, new T.BufferAttribute(a, k)); }
  let v = 0, i = 0; for (const g of ds) { const n = g.attributes.position.count; if (g.index) for (const x of g.index.array) id[i++] = x + v; else for (let q = 0; q < n; q++) id[i++] = q + v; v += n; } G.setIndex(new T.BufferAttribute(id, 1)); return G; }
