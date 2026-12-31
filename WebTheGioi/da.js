// Đá đẽo: cụm cột đá nhiều mặt, dùng cho vách núi, cột Thạch Lâm, đá tảng và đảo bay.
import * as T from 'three';
import { rng, S, kep, tron, nh, fbm } from './nen.js';
import { vl, VS_THUONG } from './vat-lieu.js';
import { ghep, mt } from './rai.js';
import { themKhoi } from './va-cham.js';
import { dat, doc, H, N, NUA, NUI, THACH_LAM, mep, maTa, dS, BIEN_MAY } from './dia-hinh.js';

export const vlDa = vl({ vs: 'in vec4 cM;out vec4 vC;' + VS_THUONG.replace('vUv=uv;', 'vUv=uv;vC=cM;'), fs: `in vec4 vC;void main(){
#ifdef BONG
 o=vec4(1.);
#else
 vec3 n=normalize(vN),f=normalize(cross(dFdx(vW),dFdy(vW)));if(dot(f,n)<0.)f=-f;float d=distance(vW,cameraPosition);n=normalize(mix(n,f,.55));
 vec3 b=pow(abs(n),vec3(5.));b/=b.x+b.y+b.z;vec3 P=vW+vC.w*31.;
 vec4 x=texture(tDa,P.zy*vec2(.062,.034)),y=texture(tDa,P.xz*.05),z=texture(tDa,P.xy*vec2(.062,.034));vec4 t=x*b.x+y*b.y+z*b.z;
 vec4 X=texture(tDa,P.zy*vec2(.24,.15)),Z=texture(tDa,P.xy*vec2(.24,.15));vec4 q=mix(Z,X,step(b.z,b.x));
 vec2 g=(t.xy-.5)*2.;vec2 gq=(q.xy-.5)*2.;float gan=exp(-d*.022);vec3 nn=normalize(n+(vec3(0,-g.y,-g.x)*b.x+vec3(-g.x,0,-g.y)*b.z+vec3(-g.x,0,-g.y)*b.y)*1.75+(b.x>b.z?vec3(0,-gq.y,-gq.x):vec3(-gq.x,-gq.y,0))*.75*gan);
 float khe=mix(1.,t.b,.85)*mix(1.,q.b,.5*gan);float lon=texture(tHat,vW.xz*.011+vW.y*.013).r;
 vec3 a=mix(vec3(.235,.310,.400),vec3(.560,.620,.650),smoothstep(.25,.9,t.a+.25*(lon-.5)));a=mix(a,vec3(.47,.42,.33),.28*smoothstep(.5,.8,lon));a*=mix(.8,1.12,q.a*gan+.5*(1.-gan));a*=vC.rgb;
 /* vệt nước chảy và rêu */
 float vet=texture(tHat,vec2((vW.x+vW.z)*.05,vW.y*.006)).b;a*=mix(1.,.78,smoothstep(.55,.85,vet)*(1.-abs(n.y)));
 vec4 m=matNa(vW.xz);float len=smoothstep(.52,.78,n.y+.35*(texture(tHat,vW.xz*.09).g-.5)+.12*(t.b-.5));vec3 co=mauCo(vW.xz,m)*(.82+.4*texture(tDat,vW.xz*.16).r);a=mix(a,co,len);nn=normalize(mix(nn,vec3(n.x*.4,1.,n.z*.4),len*.8));
 a=mix(a,vec3(.12,.20,.10),.55*smoothstep(.62,.8,lon+.2*nn.y)*smoothstep(-.1,.5,nn.y)*(1.-len));
 float chan=smoothstep(0.,1.,vUv.y);a=chieuSang(a*mix(.50,1.,khe),nn,vW,khe*mix(.55,1.,chan),0.);o=vec4(suong(a,vW),1.);
#endif
}` });

/** Một thỏi đá đẽo cao 1, bán kính 1: các mặt phẳng cắt đứng, xếp thành vài khúc lệch nhau. */
function thoi(r, na, nh_, o = {}) { const mat = 5 + (r() * 3 | 0), khuc = o.khuc || 3 + (r() * 3 | 0), M = [], g0 = r() * 6.28; for (let i = 0; i < mat; i++) M.push({ g: g0 + (i + (r() - .5) * .55) / mat * 6.283, d: o.phang ? .96 + .1 * r() : .74 + .3 * r(), n: (r() - .35) * .2 });
  const K = []; let y = 0; for (let k = 0; k < khuc; k++) { y += .5 + r(); K.push(y); } K.forEach((v, i) => K[i] = v / y); const KD = K.map(() => M.map(() => 1 + (r() - .5) * (o.phang ? .12 : .42))), KN = K.map(() => [(r() - .5) * .13, (r() - .5) * .13]);
  const p = [], uv = [], id = [], hang = []; for (let j = 0; j <= nh_; j++) hang.push(j / nh_); for (const k of K.slice(0, -1)) { hang.push(k - .012, k + .012); } hang.sort((a, b) => a - b); hang.push(1, 1, 1); const n = hang.length;
  for (let j = 0; j < n; j++) { const v = hang[j]; let k = K.findIndex(x => v <= x + 1e-6); if (k < 0) k = khuc - 1; const nap = j >= n - 3 ? [.86, .5, 0][j - n + 3] : 1, nY = j >= n - 3 ? (o.phang ? [.001, .002, .0025] : [.014, .026, .03])[j - n + 3] : 0, thon = 1 - (o.thon ?? .16) * v * v - (o.phang ? .02 : .10) * S(.90, 1, v), chan = 1 + .22 * S(.18, 0, v);
    for (let i = 0; i <= na; i++) { const a = i / na * 6.283185; let R = 9; M.forEach((q, m) => { const c = Math.cos(a - q.g); if (c > .12) R = Math.min(R, (q.d * KD[k][m] + q.n * (v - .5)) / c); }); R = Math.min(R, 1.25) * thon * chan * nap; p.push(Math.cos(a) * R + KN[k][0], v + nY, Math.sin(a) * R + KN[k][1]); uv.push(i / na, v); } }
  for (let j = 0; j < n - 1; j++) for (let i = 0; i < na; i++) { const a = j * (na + 1) + i, b = a + na + 1; id.push(a, b, a + 1, a + 1, b, b + 1); }
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(p, 3)); G.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); G.setIndex(id); G.computeVertexNormals(); return G; }
/** Cụm: một cột chính và các cột phụ thấp dần quanh nó. */
function cum(hat, phu, na, nh_, thon) { const r = rng(hat), ds = [thoi(r, na, nh_, { thon })]; ds[0].applyMatrix4(mt(0, 0, 0, 0, .82, 1, .82)); for (let i = 0; i < phu; i++) { const a = i * 2.4 + r() * .8, c = .92 - .6 * Math.pow((i + .5) / phu, .8) - .12 * r(), b = .26 + .24 * r(), g = thoi(r, Math.max(7, na * .7 | 0), Math.max(2, nh_ * c | 0), { thon }); g.applyMatrix4(mt(Math.cos(a) * (.62 + .18 * r()), 0, Math.sin(a) * (.62 + .18 * r()), r() * 6, b, c, b, (r() - .5) * .04, (r() - .5) * .04)); ds.push(g); } return ghep(ds); }
/** Đỉnh nhọn: nhiều thỏi dựng sát nhau, thỏi giữa cao và vót, thỏi ngoài thấp dần như nanh đá. */
function nhonDa(hat, na, nh_) { const r = rng(hat), ds = [], n = 11; for (let i = 0; i < n; i++) { const a = i * 2.4 + r(), d = i ? .22 + .62 * Math.pow(i / n, .7) : 0, c = i ? kep(1.02 - d * (.75 + .5 * r()), .2, .95) : 1, b = i ? .40 - .16 * d + .10 * r() : .50, g = thoi(r, Math.max(7, na - (i ? 6 : 0)), Math.max(3, nh_ * c | 0), { thon: .50 + .25 * r(), khuc: 4 }); g.applyMatrix4(mt(Math.cos(a) * d, 0, Math.sin(a) * d, r() * 6, b, c, b, -Math.sin(a) * -.06 * d, -Math.cos(a) * -.06 * d)); ds.push(g); } return ghep(ds); }
export function tang(hat, na = 14) { const r = rng(hat), g = new T.IcosahedronGeometry(1, na > 10 ? 4 : 2), p = g.attributes.position, M = []; for (let i = 0; i < 13; i++) { const u = r() * 2 - 1, a = r() * 6.28, s = Math.sqrt(1 - u * u); M.push([s * Math.cos(a), u, s * Math.sin(a), .62 + .3 * r()]); } const v = new T.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); let R = 1.1; for (const m of M) { const c = v.x * m[0] + v.y * m[1] + v.z * m[2]; if (c > .1) R = Math.min(R, m[3] / c); } p.setXYZ(i, v.x * R, v.y * R * .72 + .3, v.z * R); } g.computeVertexNormals(); return g; }

export const COT = []; // cột Thạch Lâm: { x, z, r, y }
export function dungDa(sc, rai) {
  const r = rng(21), LO = [0, 1, 2, 3, 4].map(i => ({ gan: [[cum(40 + i, 6, 20, 12, .14), vlDa]], xa: [[cum(40 + i, 3, 9, 3, .14), vlDa]], tam: 60 })), kho = LO.map(() => []), LN = [0, 1, 2, 3].map(i => ({ gan: [[nhonDa(80 + i, 22, 16), vlDa]], xa: [[nhonDa(80 + i, 9, 5), vlDa]], tam: 90 })), kn = LN.map(() => []), nhon = (x, z, y0, y1, R, dac = true) => { const k = r() * 4 | 0, m = mt(x, y0, z, r() * 6.28, R, y1 - y0, R), s = .92 + .16 * r(); kn[k].push({ m, c: [s, s, s, r()] }); if (dac) themKhoi(LN[k].xa[0][0], m); };
  const dat_ = (x, z, y0, y1, R, xoay = r() * 6.28, dac = true) => { const k = r() * LO.length | 0, m = mt(x, y0, z, xoay, R, y1 - y0, R), s = .9 + .2 * r(); kho[k].push({ m, c: [s, s, s * 1.01, r()] }); if (dac) themKhoi(LO[k].xa[0][0], m); };
  // vách: dò chỗ dốc rồi ốp cột đá
  const dadat = [], xa2 = (x, z, d) => { for (const q of dadat) if ((q[0] - x) ** 2 + (q[1] - z) ** 2 < d * d) return false; return true; };
  const ung = []; for (let z = -500; z <= 500; z += 2.5) for (let x = -500; x <= 500; x += 2.5) { const [gx, gz, s] = doc(x, z, 2); if (s > 1.25) ung.push([x + r(), z + r(), s, gx / s, gz / s, r()]); } ung.sort((a, b) => a[5] - b[5]);
  for (const [x, z, s, gx, gz] of ung) { let a = 0, b = 0; while (a < 16 && doc(x + gx * a, z + gz * a)[2] > .7) a += 2; while (b < 16 && doc(x - gx * b, z - gz * b)[2] > .7) b += 2; const tren = dat(x + gx * a, z + gz * a), duoi = Math.max(-78, dat(x - gx * b, z - gz * b)), cao = tren - duoi; if (cao < 5) continue; const bia = duoi < -50, R = kep(cao * .13, 3.4, bia ? 9 : 7.5) * (.8 + .5 * r()); if (!xa2(x, z, R * 1.25)) continue;
    let duong = 0; for (let g = 0; g < 6.28; g += .785) for (const l of [R, R * 1.7]) duong = Math.max(duong, maTa(x + Math.cos(g) * l, z + Math.sin(g) * l, 1)); if (duong > .25) continue; const u = r(); if (Math.abs(x + 45) < 13 && z < -180 && z > -225) continue; // chừa chỗ thác
    dadat.push([x, z]); let y1 = tren + (u < .22 ? 2 + cao * .16 * r() : -cao * .28 * r() * r() - .6); if (Math.hypot(x - 192, z + 47) < 15) y1 = Math.min(y1, 13.5); dat_(x - gx * R * .25, z - gz * R * .25, duoi - 5, y1, R); }
  // Thạch Lâm: các cột nối cầu, và cột lẻ
  for (const c of [[214, -58, 21, 10], [246, -88, 27, 9], [287, -96, 33, 12], [318, -58, 38, 13], [300, -14, 30, 9], [262, 4, 24, 9], [352, -100, 46, 9]]) { const [x, z, y, R] = c; COT.push({ x, z, r: R, y }); }
  { const g = (() => { const q = rng(91), ds = [thoi(q, 26, 14, { thon: .05, khuc: 3, phang: 1 })]; for (let i = 0; i < 7; i++) { const a = i * .9 + q() * .4, c = .9 - .55 * q(), b = .28 + .16 * q(), t = thoi(q, 14, 9, { thon: .1 }); t.applyMatrix4(mt(Math.cos(a) * .82, 0, Math.sin(a) * .82, q() * 6, b, c, b)); ds.push(t); } return ghep(ds); })(), ds = COT.map((c, i) => ({ m: mt(c.x, -75, c.z, i * 1.7, c.r * 1.08, (c.y + 75) / 1.0025, c.r * 1.08), c: [1, 1, 1, r()] })); rai.them({ gan: [[g, vlDa]] }, ds); ds.forEach(d => themKhoi(g, d.m)); }
  for (let i = 0; i < 46; i++) { const x = THACH_LAM[0] - 95 + r() * 330, z = THACH_LAM[1] - 160 + r() * 320; if (mep(x, z) < 26 || COT.some(c => Math.hypot(c.x - x, c.z - z) < c.r + 17) || !xa2(x, z, 26)) continue; dadat.push([x, z]); const R = 5 + 8 * r(); dat_(x, z, -78, -12 + 62 * r() * (R / 13), R); }
  // núi nhọn trên và quanh tông môn
  for (const [x, z, y0, y1, R] of [[-62, -352, 95, 186, 21], [-40, -392, 88, 236, 27], [8, -412, 92, 205, 22], [58, -396, 90, 222, 25], [84, -350, 92, 172, 18], [-88, -318, 50, 142, 17], [104, -300, 36, 118, 16], [-120, -272, 45, 112, 15], [132, -262, 12, 82, 14], [-210, -315, 48, 128, 20], [-160, -348, 40, 150, 24], [-268, -235, 30, 92, 17], [-350, -50, 34, 96, 18], [-330, 98, 30, 88, 16], [-398, 178, 20, 70, 15], [352, 244, 22, 84, 17], [70, 308, 14, 46, 9], [-108, -236, 50, 104, 12]]) nhon(x, z, Math.min(y0, dat(x, z)) - 8, y1, R * 1.12);
  // đảo đá ngoài biển mây
  for (let i = 0; i < 74; i++) { const a = i * 2.39996 + r() * .5, d = 640 + 1500 * Math.pow(r(), 1.3), x = Math.cos(a) * d, z = Math.sin(a) * d, R = 18 + 60 * r() * (d / 1400); for (let k = 0; k < 1 + r() * 4; k++) nhon(x + (r() - .5) * R * 3.4, z + (r() - .5) * R * 3.4, -110, -30 + (60 + 210 * r() * (d / 1300)) * (k ? .55 : 1), R * (k ? .6 : 1), false); }
  LO.forEach((l, i) => rai.them(l, kho[i], 190)); LN.forEach((l, i) => rai.them(l, kn[i], 260));
  // đá tảng trên cỏ, bờ sông
  const LT = [61, 62, 63].map(h => ({ gan: [[tang(h), vlDa]], xa: [[tang(h, 6), vlDa]], tam: 60, het: 520 })), kt = LT.map(() => []);
  for (let i = 0; i < 5200; i++) { const x = (r() - .5) * 900, z = (r() - .5) * 900, m = mep(x, z); if (m > -6) continue; const h = dat(x, z), s = doc(x, z)[2], bo = S(9, 0, Math.abs(dS[Math.round(z + NUA) * N + Math.round(x + NUA)] - 1)), p = .035 + .5 * bo + .28 * S(.5, 1, s); if (r() > p || h < -2.2 || maTa(x, z, 1) > .12) continue; const R = (.3 + 1.7 * Math.pow(r(), 2.4)) * (1 + .5 * bo), k = r() * 3 | 0, M = mt(x, h - R * .22, z, r() * 6.28, R, R * (.7 + .5 * r()), R * (.8 + .5 * r())), c = .85 + .25 * r(); kt[k].push({ m: M, c: [c, c, c, r()] }); if (R > .7) themKhoi(LT[k].xa[0][0], M); }
  LT.forEach((l, i) => rai.them(l, kt[i], 130));
  // đảo bay quanh tông môn
  const dao = (() => { const q = rng(8), ds = []; for (let i = 0; i < 9; i++) { const a = i * 2.4, d = i ? .3 + .42 * q() : 0, c = i ? .35 + .4 * q() : 1, b = i ? .34 + .2 * q() : .62, g = thoi(q, 16, 8, { thon: .72 }); g.applyMatrix4(mt(Math.cos(a) * d, 0, Math.sin(a) * d, q() * 6, b, -c, b)); const id = g.index.array; for (let k = 0; k < id.length; k += 3) { const t = id[k]; id[k] = id[k + 1]; id[k + 1] = t; } g.computeVertexNormals(); ds.push(g); } const n = new T.CylinderGeometry(.98, .9, .1, 26, 2), p = n.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + .22 * (nh(p.getX(i) * 2 + 5, p.getZ(i) * 2) - .5); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } ds.push(n); return ghep(ds); })();
  const DB = [[-118, 128, -226, 17, 30], [128, 142, -238, 14, 26], [176, 96, -300, 10, 20], [-8, 158, -236, 9, 17], [-168, 92, -190, 8, 15]]; const dsb = DB.map(([x, y, z, R, c], i) => ({ m: mt(x, y, z, i * 1.3, R, c, R), c: [1, 1, 1, i * .2] })); rai.them({ gan: [[dao, vlDa]] }, dsb); dsb.forEach(d => themKhoi(dao, d.m));
  return { DB: DB.map(d => ({ x: d[0], y: d[1] + .05 * d[4], z: d[2], r: d[3] })) };
}
