// Trận Pháp Hỏa Long. Đạp mở trận bát quái, gọi lửa trời xuống lưỡi rìu, xoay người chém một vòng; con rồng ngủ trong vết chém tỉnh dậy, lượn sát đất rồi vút lên trời.
// Mọi mốc bên trong viết bằng giây của video mẫu (T0 = lúc bấm). Bản chơi đi cùng đường nhưng ép nhịp (EP).
import * as T from '../../../../vendor/three.module.js';
import { bam_ } from '../../../../ban-mau/san-choi/san.js';
import { hinhRong, DAIR } from './rong.js';
const SC = '\n#define SC(v) mix(v,.55-.62*log(max(vec3(.12),1.-((v)-.55)/.45)),step(.55,v))\n';   // phép ngược của máy nén sáng cuối
const PI = Math.PI, DO_ = PI / 180, T0 = 69.6, O = 1.3;                                          // O: cạnh ô sàn (m), giải từ góc ô trong mẫu
const khoa = (t, a) => { if (t <= a[0][0]) return a[0][1]; for (let i = 1; i < a.length; i++) if (t < a[i][0]) { const k = (t - a[i - 1][0]) / (a[i][0] - a[i - 1][0]); return a[i - 1][1] + (a[i][1] - a[i - 1][1]) * k; } return a.at(-1)[1]; };
const EP = [[0, 69.80], [.08, 69.9], [.34, 70.30], [.50, 70.60], [.60, 70.70], [.78, 70.92], [1.0, 71.10], [1.3, 71.30], [1.75, 71.65], [2.1, 72.3], [2.5, 72.6], [3.3, 73.4]];
const PM = [-6.566, 4.468, -.586], NM = [3.216, -1.8, .797], FOV = 45.39;
export default {
  ten: 'Trận Pháp Hỏa Long', moTa: 'Mở trận bát quái, chém một vòng lửa, rồng lửa quét qua đám địch rồi bay lên trời.', tuDo: 1.25, het: 3.4, tam: 24, khung: [.62],
  canh: { o: O, xoay: 0, a: [.275, .290, .340], b: [.105, .116, .143], suong: [.070, .082, .104], gan: 8, xa: 27, sangTam: 1.25, sangRia: .62, sangBk: 8, sangO: [-3, .5], lech: [3.886, -1.365], ke: .45, van: .55, loang: .35, troiDuoi: [.03, .035, .05], troiTren: [.02, .022, .03], hat: 1, bong: .3, quang: .30, nguong: .70, vien: .30, den: .8, denMau: [.85, .88, 1] },
  mau: { video: 'V11', t0: T0, dai: [.1, 3.8], che: [[.77, .92, 1, 1]], dich: [], dich_: [0, 8], tuDo: 4, nguoi: [.42, .42, .45], may: () => ({ p: PM, n: NM, fov: FOV }) },
  dung };

function dung(san) {
  const { kho, scene, dich } = san, { V, S, kep, tron, ra, hat, N } = kho, vet = kho.vet, U = v => ({ value: v }), P = V(), Q = V(), D = V(), A = V();
  const goc = new T.Group(); scene.add(goc);                                             // mọi lưới của chiêu nằm trong hệ toạ độ người đánh: +Z là hướng đánh
  const DO = V(1, .06, .05), CAM = V(1, .30, .05), VANG = V(1, .82, .30);
  // toạ độ màn hình mẫu (1920×1080) -> thế giới, y0: độ cao; âm: mặt phẳng x = y0
  const mD = V(...NM).sub(V(...PM)).normalize(), mR = V().crossVectors(mD, V(0, 1, 0)).normalize(), mU = V().crossVectors(mR, mD), mF = 540 / Math.tan(FOV * DO_ / 2);
  const chieu_ = (px, py, y0) => { const k = V().copy(mD).addScaledVector(mR, (px - 960) / mF).addScaledVector(mU, (540 - py) / mF), l = y0 < 0 ? (y0 - PM[0]) / k.x : (y0 - PM[1]) / k.y; return V(...PM).addScaledVector(k, l); };

  // ================= Trận pháp: ba tầng vẽ riêng để xoay khác nhau. Đơn vị vẽ = ô sàn; đỏ: nét/mảng, lục: quầng, lam: tấm tối lót
  const BK = 2.7, CS = 2048;
  const veTang = f => {
    const tao = () => { const c = document.createElement('canvas'); c.width = c.height = CS; const g = c.getContext('2d'), k = CS / 2 / BK; g.fillStyle = '#000'; g.fillRect(0, 0, CS, CS); g.setTransform(k, 0, 0, k, CS / 2, CS / 2); g.strokeStyle = g.fillStyle = '#fff'; g.lineJoin = 'miter'; return [c, g]; }, [cn, g] = tao(), [cr, h] = tao(), [ct, j] = tao(); f(g, j);
    const phu = (x, m, che) => { x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.filter = 'none'; x.globalCompositeOperation = che; if (typeof m === 'string') { x.fillStyle = m; x.fillRect(0, 0, CS, CS); } else x.drawImage(m, 0, 0); };
    h.setTransform(1, 0, 0, 1, 0, 0); h.globalCompositeOperation = 'lighter'; for (const [b, a] of [[8, .7], [26, 1]]) { h.filter = `blur(${b}px)`; h.globalAlpha = a; h.drawImage(cn, 0, 0); }
    phu(h, '#0f0', 'multiply'); phu(j, '#00f', 'multiply'); phu(g, '#f00', 'multiply'); phu(g, cr, 'lighter'); phu(g, ct, 'lighter');
    const v = new T.CanvasTexture(cn); v.anisotropy = 16; v.colorSpace = T.NoColorSpace; return v; };
  const W = '#fff', K = '#000', mau = (g, m) => { g.fillStyle = g.strokeStyle = m; }, vong = (g, r, w) => { g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); }, dia = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const daGiac = (g, r, n, l = 0) => { g.beginPath(); for (let i = 0; i < n; i++) { const a = l + i * 2 * PI / n; g.lineTo(r * Math.cos(a), r * Math.sin(a)); } g.closePath(); }, quanh = (g, n, l, f) => { for (let i = 0; i < n; i++) { g.save(); g.rotate(l + i * 2 * PI / n); f(i); g.restore(); } }, mieng = (g, ds) => { g.beginPath(); for (const p of ds) g.lineTo(...p); g.closePath(); g.fill(); };
  const chu = (g, c, y, co) => { g.save(); g.translate(0, y); g.scale(co / 100, co / 100); g.font = '900 100px "STXingkai","KaiTi","STKaiti","SimSun",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 5; g.fillText(c, 0, 0); g.strokeText(c, 0, 0); g.restore(); };
  const QUE = [[1, 1, 1], [0, 1, 1], [1, 0, 1], [0, 0, 1], [1, 1, 0], [0, 1, 0], [1, 0, 0], [0, 0, 0]], CHU = '天澤火雷風水山地', C8 = Math.cos(PI / 8);
  // rồng cuộn trong ấn tròn: nét cọ phồng ở giữa, có râu và móng
  const co = (g, ds, w) => { for (let i = 0; i <= 40; i++) { const u = i / 40, a = 1 - u, x = a ** 3 * ds[0] + 3 * a * a * u * ds[2] + 3 * a * u * u * ds[4] + u ** 3 * ds[6], y = a ** 3 * ds[1] + 3 * a * a * u * ds[3] + 3 * a * u * u * ds[5] + u ** 3 * ds[7]; dia(g, x, y, w * (.25 + Math.sin(PI * (.12 + .85 * u)))); } };
  const an_ = g => { mau(g, K); dia(g, 0, 0, .245); mau(g, W); g.lineWidth = .013; g.beginPath(); g.arc(0, 0, .228, 0, 7); g.stroke(); co(g, [-.13, -.13, .20, -.22, -.26, .06, .05, .06], .017); co(g, [.05, .06, .22, .06, .10, .22, -.09, .15], .015); co(g, [-.13, -.13, -.19, -.06, -.15, -.02, -.10, -.03], .008); co(g, [.02, -.12, .12, -.16, .17, -.08, .12, -.05], .008); co(g, [-.10, .06, -.18, .10, -.12, .16, -.15, .02], .007); co(g, [.12, .02, .19, .00, .18, .10, .13, .13], .007); };
  const vA = veTang((g, j) => {                                                          // tầng 1: âm dương, mặt trời, đồng hồ khắc, dải bát giác, quạt sáng, ấn rồng
    j.globalAlpha = .75; dia(j, 0, 0, 1.12); j.globalAlpha = .55; daGiac(j, 1.62 / C8, 8, PI / 8); j.fill();
    daGiac(g, 1.60 / C8, 8, PI / 8); g.fill(); mau(g, K); daGiac(g, 1.445 / C8, 8, PI / 8); g.fill(); mau(g, W); daGiac(g, 1.385 / C8, 8, PI / 8); g.fill(); mau(g, K); g.lineWidth = .012; daGiac(g, 1.35 / C8, 8, PI / 8); g.stroke();
    quanh(g, 4, 0, i => { g.fillRect(-.25, .98, .50, .385); g.lineWidth = .02; mau(g, W); chu(g, '甲丙庚壬'[i], 1.19, .22); mau(g, K); });
    quanh(g, 4, PI / 4, () => { g.fillRect(-.27, .95, .54, .41); g.save(); g.translate(0, 1.29); an_(g); g.restore(); mau(g, K); });
    dia(g, 0, 0, 1.125); mau(g, W); vong(g, 1.10, .016); vong(g, 1.065, .012); vong(g, .885, .045); vong(g, .935, .010); vong(g, .70, .022); vong(g, .645, .035); vong(g, .60, .008);
    for (let i = 0; i < 56; i++) { g.save(); g.rotate(i * 2 * PI / 56); g.fillRect(-.010, .715, .020, .145); if (i % 7 < 5) g.fillRect(-.034, .770, .068, .012); g.restore(); }
    for (let i = 0; i < 24; i++) { g.save(); g.rotate(i * 2 * PI / 24 + .05); const d = i % 2 ? .595 : .52; mieng(g, [[-.040, .335], [.040, .335], [.022, .43], [0, d], [-.022, .43]]); g.restore(); } for (let i = 0; i < 24; i++) { g.save(); g.rotate((i + .5) * 2 * PI / 24 + .05); g.fillRect(-.005, .45, .010, .14); g.restore(); }
    quanh(g, 4, PI / 4, () => { mau(g, W); g.fillRect(-.085, .86, .17, .16); mau(g, K); dia(g, 0, .995, .092); mau(g, W); g.lineWidth = .014; g.beginPath(); g.arc(0, .995, .084, 0, 7); g.stroke(); mau(g, K); dia(g, 0, .995, .062); });
    mau(g, W); vong(g, .315, .018); dia(g, 0, 0, .28); mau(g, K); g.beginPath(); g.arc(0, 0, .262, PI / 2, -PI / 2); g.arc(0, -.131, .131, -PI / 2, PI / 2); g.arc(0, .131, .131, -PI / 2, PI / 2, true); g.fill(); dia(g, 0, -.131, .036); mau(g, W); dia(g, 0, .131, .036);
  });
  const vB = veTang((g, j) => {                                                          // tầng 2: bát giác mảnh, tám quẻ, vuông lớn có góc ấn, chữ
    j.globalAlpha = .5; daGiac(j, 1.86 / C8, 8, PI / 8); j.fill(); mau(j, K); j.globalAlpha = 1; daGiac(j, 1.62 / C8, 8, PI / 8); j.fill(); mau(j, W); j.globalAlpha = .4; quanh(j, 4, 0, () => mieng(j, [[0, 2.42], [.44, 1.98], [.44, 1.86], [-.44, 1.86], [-.44, 1.98]]));
    g.lineWidth = .016; daGiac(g, 1.87 / C8, 8, PI / 8); g.stroke(); g.lineWidth = .009; daGiac(g, 1.825 / C8, 8, PI / 8); g.stroke();
    quanh(g, 8, 0, i => { mau(g, K); g.fillRect(-.26, 1.57, .52, .30); mau(g, W); g.lineWidth = .006; g.strokeRect(-.34, 1.62, .68, .20); QUE[i].forEach((q, k) => { const y = 1.60 + k * .087; if (q) g.fillRect(-.19, y, .38, .040); else { g.fillRect(-.19, y, .165, .040); g.fillRect(.025, y, .165, .040); } }); });
    g.lineWidth = .013; daGiac(g, 2.50, 4, 0); g.stroke(); g.lineWidth = .008; quanh(g, 4, 0, i => { mau(g, W); g.beginPath(); g.moveTo(-.38, 1.90); g.lineTo(0, 2.27); g.lineTo(.38, 1.90); g.stroke(); chu(g, '北東南西'[i], 2.02, .30); mau(g, K); dia(g, 0, 2.31, .115); mau(g, W); g.lineWidth = .013; g.beginPath(); g.arc(0, 2.31, .105, 0, 7); g.stroke(); if (i % 2) { dia(g, .012, 2.31, .07); mau(g, K); dia(g, -.02, 2.325, .03); mau(g, W); } else for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dia(g, x * .035, 2.31 + y * .035, .024); g.lineWidth = .008; });
  });
  const vC = veTang((g, j) => {                                                          // tầng 3: vuông trơn mảnh, bốn tam giác đặc khoét chữ
    g.lineWidth = .012; daGiac(g, 2.49, 4, 0); g.stroke(); quanh(g, 4, 0, i => { mieng(g, [[0, 2.10], [.23, 1.86], [-.23, 1.86]]); mau(g, K); chu(g, CHU[i * 2], 1.945, .19); mau(g, W); g.lineWidth = .008; g.beginPath(); g.moveTo(-.29, 1.86); g.lineTo(0, 2.16); g.lineTo(.29, 1.86); g.stroke(); });
  });
  const NAMT = new T.PlaneGeometry(2 * BK * O, 2 * BK * O).rotateX(-PI / 2), DANH = 'vec2 p=vL.xz;';
  const tang = (v, y, thu) => { const o = kho.luoi(NAMT, kho.vl(SC + `vec2 q=vec2(vL.z,vL.x)/${(2 * BK * O).toFixed(3)}+.5;vec3 m=texture2D(m_,q).rgb;float r=length(vL.xz)/${O},n=texture2D(N,vL.xz*.33).r*.7+texture2D(N,vL.xz*1.3).b*.3;
    float ct=smoothstep(tan_-.03,tan_+.03,n+.35*smoothstep(1.4,.3,r))*step(r,mo_);float l=smoothstep(.25,.65,m.r),h=clamp(nong+tam_*smoothstep(1.30,1.0,r)+.35*smoothstep(.62,.0,r)*tam_,0.,1.4);
    vec3 k=mix(vec3(.93,.34,.24),vec3(1.,.50,.18),smoothstep(0.,.35,h));k=mix(k,vec3(1.,.80,.33),smoothstep(.35,.75,h));k=mix(k,vec3(1.05,1.0,.62),smoothstep(.8,1.2,h));
    float al=mix(.56,1.,smoothstep(0.,.5,h));o.rgb=(SC(k)*l*al*(1.+.5*max(0.,h-.8))+vec3(1.,.13,.05)*m.g*(1.-l*.6)*(.10+.75*h*h))*ct;o.a=(l*al*.92+m.b*(1.-l)*mix(.62,.30,h))*ct;o*=hien;`, { m_: U(v), nong: U(0), tam_: U(0), tan_: U(0), mo_: U(9), hien: U(1) }), goc, thu); o.position.y = y; return o; };
  const tA = tang(vA, .03, 4), tB = tang(vB, .022, 3.6), tC = tang(vC, .026, 3.8);

  // ================= Vết chém trên đất: mực đen rách ôm lõi cháy. Tâm và góc đo từ bản nắn thẳng của mẫu
  const vetDat = kho.luoi(new T.PlaneGeometry(7, 7).rotateX(-PI / 2), kho.vl(SC + `vec2 p=(vL.xz/${O}-vec2(-.29,-.145)+vec2(0.,0.));vec2 b=texture2D(N,p*.9).ra-.5;float r=length(p),f=atan(p.x,p.y)/6.28318;f=fract(f-.270)/.770;if(f>1.02)discard;
    float R=2.20+.05*sin(f*7.)-.10*smoothstep(.25,.0,f),w=.92*pow(clamp(smoothstep(-.02,.60,f),0.,1.),1.25)*pow(clamp(smoothstep(1.005,.70,f),0.,1.),.75)+.015;w=max(w,.17*smoothstep(-.01,.08,f)*smoothstep(1.0,.93,f));
    float v=(R-r)/w;float a=texture2D(N,vec2(f*2.1,r*.95)).r,c=texture2D(N,vec2(f*4.7+.3,r*2.3)).b,d=texture2D(N,vec2(f*8.+.7,r*3.1+.2)).r,e=texture2D(N,vec2(f*3.1+.1,r*2.7+.4)).a;float n=a*.35+d*.40+c*.25;
    float x=abs(v-.36);float muc=smoothstep(-.02,.02,n-(.12+smoothstep(.30,.72,x)*.60));muc*=step(-.22,v)*step(v,1.35);
    float hut=smoothstep(.0,.03,n-tan_*.9+.25*smoothstep(.3,.0,x)-.12*step(.001,tan_)*(1.-smoothstep(0.,.2,tan_)));muc*=hut;
    float x1=abs(r-(R-w*.30-.02)),x2=abs(r-(R-w*.47-.05)),wl=.078*smoothstep(.10,.55,f)*smoothstep(.98,.70,f)+.018;float s1=(1.-x1/wl)+(e-.52)*2.0+(d-.5)*.8,s2=(1.-x2/(wl*.75))+(a-.55)*2.8+(c-.5)*1.0-.45;float sg=max(s1,s2)-.18-tan_*1.5+.45*step(.001,tan_)*(1.-tan_)*0.;sg*=1.;float loi=smoothstep(0.,.09,sg)*smoothstep(.02,.10,f)*smoothstep(.97,.90,f),nh=smoothstep(.02,.45,sg);
    float qg=exp(-min(x1,x2)*9.)*hut*smoothstep(.04,.3,f)*smoothstep(1.,.8,f);
    float lo=smoothstep(den_+.02,den_-.05,f);vec3 k=mix(vec3(1.,.36,.06),vec3(1.05,.90,.42),nh);k=mix(k,vec3(1.05,1.,.72),nong*nh);
    o.rgb=(SC(k)*loi*(1.+nong*.5)+vec3(.50,.045,.02)*qg*muc*.75*(1.-loi)+vec3(.045,.010,.014)*muc*(1.-loi)+vec3(.8,.09,.04)*qg*nong*.55)*lo;o.a=(muc*.93*(1.-loi)+loi)*lo;`, { tan_: U(0), den_: U(2), nong: U(0) }), goc, 5); vetDat.position.y = .035;

  // ================= Lưỡi chém: vành nghiêng, ba mặt nón lồng nhau nên nhìn ngang vẫn dày
  const RV = 2.6, luoiC = new T.Group(), vlC = kho.vl(SC + `float r=length(vL.xz),f=atan(vL.x,vL.z);float d=mod(dau-f,6.28318)/dai;if(d>1.)discard;
    float w=mix(.10,1.12,pow(sin(3.14159*pow(clamp(d*.9+.07,0.,1.),.85)),.62)),v=(2.66-r)/w;if(v<0.||v>1.)discard;float a=texture2D(N,vec2(f*.34+t*1.1,r*.62)).g,b=texture2D(N,vec2(f*.6+t*1.7,r*1.7)).r,c=texture2D(N,vec2(f*.25,r*2.6)).b;
    float n=b*.55+c*.45;float m=smoothstep(0.,.06,n-(.10+.46*smoothstep(.15,1.,v)*smoothstep(.0,.25,abs(d-.42))+.50*smoothstep(.16,.28,v)*smoothstep(.60,.46,v)*max(smoothstep(.62,.8,d),smoothstep(.30,.12,d))+.22*smoothstep(.75,1.,d)+tan_));float s=(1.-v)*1.0+(n-.5)*1.7-.25*d-tan_*.6+.75*exp(-pow((d-.42)*4.2,2.))-.05;
    vec3 k=mix(vec3(.93,.16,.05),vec3(1.,.50,.10),smoothstep(.12,.32,s));k=mix(k,vec3(1.03,.86,.33),smoothstep(.35,.6,s));k=mix(k,vec3(1.06,1.02,.68),smoothstep(.7,.95,s));o=vec4(SC(k)*(1.+.25*s),1.)*m*mo;o.a*=.9;`, { t: U(0), dau: U(0), dai: U(3.4), tan_: U(0), mo: U(1) });
  { const g = new T.RingGeometry(1.4, 2.68, 128, 6).rotateX(-PI / 2); for (const y of [0, .10, -.10]) { const h = g.clone(), q = h.attributes.position; for (let i = 0; i < q.count; i++) { const r = Math.hypot(q.getX(i), q.getZ(i)); q.setY(i, y * (2.66 - r) * 2.2); } kho.luoi(h, vlC, luoiC, 24 + y); } }
  luoiC.position.set(.09 * O, .92 * O, .23 * O); luoiC.quaternion.setFromUnitVectors(V(0, 1, 0), V(-.064, 1, -.45).normalize()); goc.add(luoiC);
  const cuaVong = (f, r, o) => o.set(Math.sin(f) * r, 0, Math.cos(f) * r).applyQuaternion(luoiC.quaternion).add(luoiC.position);

  // ================= Tia lửa phóng tới trước: chóp dài, sáng ở trục
  const tia = Array.from({ length: 13 }, (_, i) => { const o = kho.luoi(new T.CylinderGeometry(.35, 1, 1, 10, 1, true).translate(0, .5, 0).rotateX(PI / 2), kho.vl(SC + `vec3 E=normalize(cameraPosition-vW);float d=abs(dot(E,normalize(vN)));float z=vUv.y,n=texture2D(N,vec2(vUv.x*2.,z*.4-t)).r;float s=d*smoothstep(0.,.18,z)*smoothstep(1.,.55,z);vec3 k=mix(vec3(1.,.30,.05),vec3(1.05,.95,.50),smoothstep(.30,.75,s));o=vec4(SC(k)*(.75+1.2*s),.75)*smoothstep(.12,.45,s+(n-.5)*.25)*mo;`, { t: U(0), mo: U(1) }), goc, 25); return o; });

  // ================= Vòng cung sau lưng và nửa cầu lan
  const cung = new T.Group(); goc.add(cung); const vlCung = kho.vl(SC + `float f=vUv.x;float a=texture2D(N,vec2(f*5.,vUv.y+t)).r;if(f<tu||a<tan_)discard;o=vec4(SC(mix(vec3(1.,.50,.14),vec3(1.05,.88,.40),smoothstep(.2,.7,a+nong*.4))),1.)*mo;`, { t: U(0), tu: U(0), tan_: U(0), nong: U(0), mo: U(1) });
  for (const [r, w] of [[1, .013], [.945, .006]]) kho.luoi(new T.TorusGeometry(r, w, 8, 140, PI * 1.12).rotateZ(-PI * .06).rotateY(-PI / 2), vlCung, cung, 10);   // trong mặt phẳng x = 0, bắt đầu từ +z
  const cau = kho.luoi(new T.SphereGeometry(1, 64, 32, 0, 2 * PI, 0, PI / 2), kho.vl(SC + `vec3 E=normalize(cameraPosition-vW);float d=abs(dot(E,normalize(vN))),R=sqrt(max(0.,1.-d*d));vec3 pn=normalize(vec3(cameraPosition.x-tm.x,0.,cameraPosition.z-tm.z));float q=dot(tm-cameraPosition,pn)/dot(vW-cameraPosition,pn);float hy=cameraPosition.y+(vW.y-cameraPosition.y)*q;if(hy<.02&&E.y<.85)discard;float a=texture2D(N,vL.xz*.5+vL.y*.3).r;float k=smoothstep(day-.03,day+.03,R)*(.75+.5*a);vec3 c=mix(vec3(.95,.24,.12),vec3(1.,.50,.14),nong);c=mix(c,vec3(1.,.72,.25),smoothstep(.975,1.,R)*nong);o=vec4(SC(c)*k,.55*k)*mo;`, { day: U(0), nong: U(1), mo: U(1), tm: U(V()) }, { side: T.FrontSide }), goc, 9);

  // ================= Cột lửa trời: hai ống sọc dọc
  const cot = [.62, 1.05].map((r, i) => kho.luoi(new T.CylinderGeometry(r * 1.05, r, 13, 40, 1, true).translate(0, 6.5, 0), kho.vl(`vec3 E=normalize(cameraPosition-vW);float d=abs(dot(normalize(E.xz),normalize(vN.xz)));float a=texture2D(N,vec2(vUv.x*3.+.1,vL.y*.012-t*.8)).b,b=texture2D(N,vec2(vUv.x*7.,vL.y*.02-t*1.3)).r;float s=smoothstep(.35,.72,a*.6+b*.5);float h=smoothstep(.4,4.5,vL.y)*smoothstep(13.,8.,vL.y);o=vec4(mix(vec3(.85,.13,.03),vec3(1.2,.62,.16),s*d)*(.16+s)*${i ? '.28' : '.62'}*h*smoothstep(0.,.35,d)*mo,.10*h*mo);`, { t: U(0), mo: U(1) }), goc, 8));

  // ================= Rồng: một lưới nguyên con, uốn theo đường cong bằng bảng mẫu trong vân
  const NC = 96, gR = hinhRong(T);
  const vlRong = (o = {}) => { const d = new Float32Array(NC * 3 * 4), v = new T.DataTexture(d, NC, 3, T.RGBAFormat, T.FloatType); v.needsUpdate = true;
    return new T.ShaderMaterial({ uniforms: { N: U(N), D: U(v), t: U(0), be: U(1), tan_: U(0), lo: U(9), xe: U(0), do_: U(0), mo: U(1) }, side: T.DoubleSide, transparent: !!o.soi, depthWrite: !o.soi, ...(o.soi ? { blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor } : {}),
      vertexShader: `uniform sampler2D D,N;uniform float t,be,xe;attribute float loai;varying float lo_,s_;varying vec3 vW,vN,vL;vec3 L(float x,int h){x=clamp(x,0.,.9999)*${NC - 1}.;int i=int(floor(x));return mix(texelFetch(D,ivec2(i,h),0).xyz,texelFetch(D,ivec2(i+1,h),0).xyz,fract(x));}
        void main(){vL=position;lo_=loai;float s=position.z/${DAIR}.;s_=s;vec3 p=L(s,0),u=normalize(L(s,1)),r=normalize(L(s,2)),f=normalize(cross(r,u));vec2 q=position.xy*be;float n=texture2D(N,vec2(position.z*.35-t*1.3,position.x*.6+position.y*.4)).r-.5;q*=1.+xe*n*2.2;if(xe>0.&&loai>.5&&loai<1.5)q*=.62;q.y+=xe*n*.22;vec3 w=p+r*q.x+u*q.y-f*xe*n*.5;
        vec4 W=modelMatrix*vec4(w,1.);${o.soi ? 'W.y=-W.y*1.25-.1;' : ''}vW=W.xyz;vN=normalize(mat3(modelMatrix)*(r*normal.x+u*normal.y+f*normal.z));gl_Position=projectionMatrix*viewMatrix*W;${o.soi ? 'float k=(cameraPosition.y-.02)/(cameraPosition.y-W.y);vec4 e=projectionMatrix*viewMatrix*vec4(mix(cameraPosition,W.xyz,clamp(k,0.,1.)),1.);gl_Position.z=e.z/e.w*gl_Position.w;' : ''}}`,
      fragmentShader: SC + `uniform sampler2D N;uniform float t,tan_,lo,xe,do_,mo;varying float lo_,s_;varying vec3 vW,vN,vL;void main(){vec3 E=normalize(cameraPosition-vW),n=normalize(vN);float d=abs(dot(E,n));float a=texture2D(N,vec2(vL.z*.30-t*.5,vL.x*.8+vL.y*.5)).r,b=texture2D(N,vL.zy*.9+vL.x*.7).b,g=a*.6+b*.4;
        if(s_>lo||g<tan_*.95)discard;if(xe>0.&&lo_<2.5&&mo>.0&&texture2D(N,vec2(vL.z*.5-t*1.4,atan(vL.y,vL.x)*.35)).r<xe*.42)discard;
        float bung=lo_<.5?atan(vL.x,-vL.y)/3.14159:0.;vec3 vang=vec3(1.03,1.0,.60),k=vang;
        if(lo_<.5){float c=abs(abs(bung)-.42);k=mix(k,vec3(.90,.50,.17),smoothstep(.15,.0,c)*(.45+.75*a));float ng=smoothstep(.42,.5,abs(fract(vL.z*7.)-.5));k=mix(k,vec3(1.,.66,.22),ng*smoothstep(.30,.2,abs(bung))*.8);}
        float vien=smoothstep(.60,.40,d)*smoothstep(.06,.26,d);k=mix(k,vec3(1.,.52,.12),vien*(lo_<.5?.5:.95));if(lo_>.5&&lo_<1.5)k=mix(k,vec3(.98,.50,.12),smoothstep(.012,.0,abs(abs(vL.x)-.013)-.002)*.0+.35*smoothstep(.55,.35,b));
        if(lo_>2.5&&lo_<3.5)k=mix(k,vec3(.98,.56,.16),smoothstep(.62,.42,g)*.55+smoothstep(.55,.25,max(0.,dot(n,normalize(vec3(-.4,.8,-.3)))+.35))*.45);if(lo_>3.5)k=vec3(.50,.10,.03);
        float m=smoothstep(tan_*.95+.09,tan_*.95+.02,g)*step(.01,tan_);k=mix(k,vec3(1.,.42,.08),m*.8);k=mix(k,mix(vec3(1.,.50,.12),vec3(1.03,.86,.36),smoothstep(.3,.6,g)),do_);
        ${o.soi ? 'float c=texture2D(N,vec2(vW.z*1.3,vW.x*.10)).r*.6+texture2D(N,vec2(vW.z*4.,vW.x*.25)).b*.4,h=smoothstep(.30,.42,c+.12)*mo;gl_FragColor=vec4(SC(vec3(1.,.74,.36))*h*(.7+.5*c),h*.9);' : 'gl_FragColor=vec4(SC(k)*mo*1.3,1.);'}}` , }); };
  const taoRong = (m, thu, cha = goc) => { const o = new T.Mesh(gR, m); o.frustumCulled = false; o.renderOrder = thu; o.visible = false; cha.add(o); return o; };
  const rong = taoRong(vlRong(), 6), rongV = taoRong(vlRong(), 6), soi = taoRong(vlRong({ soi: 1 }), .5); soi.material.uniforms.D = rong.material.uniforms.D;
  const deu = (ds, n = NC) => { const l = [0]; for (let i = 1; i < ds.length; i++) l.push(l[i - 1] + ds[i].distanceTo(ds[i - 1])); let j = 0; return Array.from({ length: n }, (_, i) => { const x = i / (n - 1) * l.at(-1); while (j < ds.length - 2 && l[j + 1] < x) j++; return V().copy(ds[j]).lerp(ds[j + 1], kep((x - l[j]) / Math.max(1e-6, l[j + 1] - l[j]))); }); };
  const muot = ds => deu(new T.CatmullRomCurve3(ds, false, 'centripetal').getPoints(200));
  const T1 = V(), T2 = V(), T3 = V();
  const datCong = (o, ds, len) => { const v = o.material.uniforms.D.value, d = v.image.data; for (let i = 0; i < NC; i++) { T1.copy(ds[Math.min(NC - 1, i + 1)]).sub(ds[Math.max(0, i - 1)]).normalize(); len(i / (NC - 1), T1, T2); T3.crossVectors(T2, T1).normalize(); T2.crossVectors(T1, T3).normalize(); ds[i].toArray(d, i * 4); T2.toArray(d, (NC + i) * 4); T3.toArray(d, (2 * NC + i) * 4); } v.needsUpdate = true; };
  // đường rồng ở góc mẫu: điểm màn hình từ đuôi tới mũi, số thứ ba là độ cao (m) hoặc mặt phẳng x (số âm)
  const KR = [
    [70.70, [[1050, 400, .5], [900, 375, .5], [740, 378, .5], [580, 400, .5], [450, 450, .5]]],
    [70.80, [[790, 385, .5], [600, 390, .5], [430, 440, .5], [385, 560, .45], [410, 740, .4]]],
    [70.92, [[600, 400, .8], [430, 420, .6], [390, 540, .5], [410, 700, .45], [530, 815, .4], [745, 835, .45]]],
    [71.10, [[385, 520, .75], [385, 680, .5], [500, 815, .4], [700, 855, .4], [900, 805, .5], [1100, 700, -2.6], [1340, 590, -2.5]]],
    [71.27, [[365, 700, .45], [460, 830, .4], [650, 870, .4], [850, 820, .5], [1060, 720, -2.6], [1270, 580, -2.7], [1450, 430, -2.85], [1700, 285, -3.0]]],
    [71.42, [[395, 865, .3], [640, 862, .4], [886, 775, -2.5], [1182, 607, -2.6], [1420, 440, -2.7], [1565, 235, -2.8], [1600, 38, -2.9], [1540, -190, -3]]],
    [71.53, [[600, 870, .4], [847, 807, -2.6], [1206, 619, -2.6], [1459, 397, -2.7], [1615, 186, -2.8], [1640, 20, -2.9], [1580, -150, -3], [1480, -300, -3]]],
    [71.63, [[900, 780, -2.5], [1246, 585, -2.6], [1478, 353, -2.7], [1600, 163, -2.8], [1625, 10, -2.9], [1575, -130, -3], [1470, -250, -3]]],
    [71.80, [[1200, 560, -2.5], [1430, 380, -2.6], [1570, 200, -2.7], [1620, 40, -2.8], [1600, -100, -3], [1500, -300, -3]]]].map(([t, d]) => [t, muot(d.map(p => chieu_(...p)))]);
  const tamC = V(); const LEN_M = (u, t, o) => o.set(.10, 1, -.75);
  // đường rồng khi chơi: một vòng sát đất quanh chủ, lao thẳng qua đám địch rồi cuộn lên trời
  let duongC = null, daiC = 1, sQua = 1; const LR = 7.6;
  const lamDuong = xa => { const d = []; for (let i = 0; i <= 14; i++) { const f = (100 + i * 17) * DO_, r = 2.55 + .02 * i; d.push(V(Math.sin(f) * r - .3, .5 + .25 * S(9, 14, i), Math.cos(f) * r)); } const n0 = d.length; d.push(V(-1.9, 1.0, 3.2), V(-.5, 1.15, xa * .55 + 1), V(.5, 1.2, xa), V(1.0, 2.2, xa + 3.6), V(.2, 5.2, xa + 5.6), V(-2.6, 8.6, xa + 4.2), V(-3.4, 12, xa + .6), V(-.5, 16, xa - 1.2), V(3, 22, xa)); const c = new T.CatmullRomCurve3(d, false, 'centripetal').getPoints(500); duongC = deu(c, 900); daiC = 0; for (let i = 1; i < 900; i++) daiC += duongC[i].distanceTo(duongC[i - 1]); let m = 1e9; duongC.forEach((p, i) => { const q = p.distanceTo(P.set(.5, 1.2, xa)); if (q < m) { m = q; sQua = i / 899 * daiC; } }); };
  const oC = (s, o) => { const x = kep(s / daiC) * 899, i = Math.min(898, Math.floor(x)); return o.copy(duongC[i]).lerp(duongC[i + 1], x - i); };
  const SR = [[.56, 1.5], [.70, 5.5], [.90, 11.5]];

  // ================= Rìu lớn hai lưỡi
  const riu = new T.Group(); goc.add(riu); { const m = kho.vl(`vec3 n=normalize(vN);float d=max(0.,dot(n,normalize(vec3(-.3,.9,-.35))));float a=texture2D(N,vL.xy*1.5+vL.z).r;vec3 c=mix(vec3(.055,.055,.065),vec3(.30,.30,.34),d*.8+.12*a);c=mix(c,vec3(.62,.15,.13)*(.35+.6*d),nong)+vec3(.5,.06,.04)*nong*.25*d;o=vec4(c,1.);`, { nong: U(0) }, { depthWrite: true, transparent: false, blending: 0 }); riu.userData.m = m;
    kho.luoi(new T.CylinderGeometry(.030, .036, 2.3, 10).rotateX(PI / 2).translate(0, 0, .15), m, riu, 0); kho.luoi(new T.CylinderGeometry(.052, .052, .16, 8).rotateX(PI / 2).translate(0, 0, -.98), m, riu, 0); kho.luoi(new T.ConeGeometry(.05, .42, 4).rotateX(PI / 2).translate(0, 0, 1.52), m, riu, 0);
    const h = new T.Shape(); h.moveTo(.03, 1.00); h.quadraticCurveTo(.16, 1.02, .24, .84); h.quadraticCurveTo(.44, .90, .40, 1.14); h.quadraticCurveTo(.36, 1.42, .13, 1.56); h.quadraticCurveTo(.22, 1.34, .12, 1.24); h.lineTo(.03, 1.26); for (const s of [1, -1]) kho.luoi(new T.ExtrudeGeometry(h, { depth: .02, bevelEnabled: true, bevelSize: .022, bevelThickness: .022, bevelSegments: 1 }).translate(0, 0, -.01).rotateX(PI / 2).scale(1, 1, 1).rotateZ(s > 0 ? 0 : PI), m, riu, 0); }
  // [giây, góc quay (0 = +z, 90 = +x), ngẩng]
  const RIU = [[69.80, 105, .02], [69.84, 40, .45], [70.06, 8, .46], [70.36, 4, .27], [70.44, 2, .08], [70.54, 0, .02], [70.60, 120, 0], [70.66, 205, -.05], [70.72, 270, -.08], [70.80, 378, .3], [70.92, 492, .05], [71.08, 535, .10], [71.3, 553, -.20], [71.6, 556, -.28], [71.75, 536, .12], [71.92, 465, .02]];
  const goRiu = s => [khoa(s, RIU.map(q => [q[0], q[1]])) * DO_, khoa(s, RIU.map(q => [q[0], q[2]]))];

  // ================= Quầng đỏ, khói đỏ quanh người
  const am = [0, 1, 2].map(() => kho.tamMay(kho.vl(`float r=length(vUv-.5)*2.;if(r>1.)discard;float k=1.-r*r,a=texture2D(N,vUv*1.3+g0).r;o=vec4(mau*k*k*(.8+.4*a)*mo,k*k*.12*mo);`, { mau: U(V(1, .07, .07)), mo: U(0), g0: U(Math.random()) }, { depthTest: false }), 1.6));
  const khoiD = kho.luoi(new T.RingGeometry(.35, 1.35, 64, 4).rotateX(-PI / 2), kho.vl(`float r=length(vL.xz),f=atan(vL.x,vL.z)/6.28318;float a=texture2D(N,vec2(f*2.-t*.15,r*.5)).r,b=texture2D(N,vec2(f*3.+.4,r*1.2+t*.1)).r;float k=exp(-pow((r-.88-.25*(a-.5))*6.,2.))*smoothstep(.40,.72,a*.6+b*.5);o=vec4(vec3(.42,.055,.045)*k*mo,.35*k*mo);`, { t: U(0), mo: U(0) }), goc, 7); khoiD.position.set(.1, .5, .15); khoiD.rotation.set(0, 0, -.5);

  // mây sáng loang trên đá, chỉ có ở phòng quay mẫu
  const may_ = kho.luoi(new T.PlaneGeometry(40, 40).rotateX(-PI / 2), kho.vl(`vec2 p=vL.xz;float a=texture2D(N,p*.10+.3).r,b=texture2D(N,p*.27).r,c=texture2D(N,p*.9).b;float k=smoothstep(.52,.80,a*.45+b*.45+c*.10),l=length(p+vec2(1.,0.));o=vec4(vec3(.155,.165,.190)*k*smoothstep(17.,3.,l),0.);`), goc, .2); may_.position.y = .012;
  const L = (x, y, z, o) => o.set(x, y, z).applyMatrix4(goc.matrixWorld);               // điểm trong hệ người đánh -> thế giới
  const cungDat = (f, r, o) => { const g = f * DO_; return o.set((-.29 + r * Math.sin(g)) * O, .05, (-.145 + r * Math.cos(g)) * O); };
  const an = () => { goc.visible = false; for (const o of am) o.visible = false; };
  const gio = (t, c) => c.mau ? T0 + t : khoa(t, EP);
  return { an,
    bam(c) { lamDuong(Math.max(5, c.xa)); for (const e of dich) { const [x, z] = san.veCho(c, e.x, e.z); if (z < -1 || Math.abs(x) > 4.6 || z > c.xa + 7) { if (Math.hypot(x, z) > 3.6) continue; } const s = sQua + (z - c.xa), th = z < 3 ? .66 : .90 + (s - 11.5) / 27; san.trung(e, { choang: c.luc + th - .03, hat: c.luc + th + .02, goc: c.og + (x > 0 ? .5 : -.5), xa: 4.2, cao: 1.5, mau: V(1.2, .45, .12), chop: [c.luc + th, c.luc + th + .25] }); } },
    may: t => ({ xa: 2.6 * S(0, .4, t) * (1 - S(2.2, 3.2, t)), cao: .8 * S(.5, 1, t) * (1 - S(2.2, 3.2, t)), toi: 0 }),
    nguoi(t, c) { const s = gio(t, c), g = S(69.8, 69.86, s) * (1 - S(70.5, 70.58, s)), q = S(70.56, 70.66, s) * (1 - S(71.72, 71.9, s)), n = 1 - Math.max(g, q), v = khoa(s, [[70.5, -.5], [70.62, .9], [70.8, -.9], [70.95, .2], [71.1, .9], [71.7, .8], [71.9, 0]]);
      return { y: 0, z: 0, ps: { y: -.26 * n - .08 * g - .26 * q, cui: .16 * n + .36 * q, cuiDau: -.1 * n - .15 * q, van: v * q - .3 * g, vaiP: [-1.15 * g - .85 * n - 1.35 * q, .25 + .3 * q, 0], khuyuP: .35 * g + .7 * n + .15 * q, vaiT: [-.95 * g - .7 * n - 1.2 * q, .15 + .35 * q, 0], khuyuT: .7 * g + .9 * n + .3 * q, duiP: -.8 * n - .15 * g - .75 * q, goiP: 1.05 * n + .2 * g + .9 * q, duiT: .45 * n + .12 * g + .55 * q, goiT: .35 * n + .1 * g + .45 * q } }; },
    ve(t, c) {
      const s = gio(t, c), M = c.mau; goc.visible = true; goc.position.set(c.ox, 0, c.oz); goc.rotation.y = c.og; goc.updateMatrixWorld(true);
      const H = (x, y, z, w, m, k, me = 1) => hat(L(x, y, z, P), w, m, k, me), I = (p, w, m, k, me = 1) => hat(P.copy(p).applyMatrix4(goc.matrixWorld), w, m, k, me), Ve = (a, b, w, m, k, kieu = 0) => vet(V().copy(a).applyMatrix4(goc.matrixWorld), V().copy(b).applyMatrix4(goc.matrixWorld), w, m, k, kieu), SG = (x, y, z, m, k, r) => { L(x, y, z, P); san.sang(P.x, P.y, P.z, m, k, r); };
      let aDo = 0, aCam = 0; may_.visible = M;
      // ---------- rìu
      { const [f, e] = goRiu(s); riu.visible = M || s > 69.8 && t < 1.7; D.set(Math.sin(f) * Math.cos(e), Math.sin(e), Math.cos(f) * Math.cos(e)); riu.position.set(.02, 1.0 + .12 * S(69.84, 69.9, s) * (1 - S(70.5, 70.6, s)), .12).addScaledVector(D, .18); riu.quaternion.setFromUnitVectors(V(0, 0, 1), D); riu.userData.m.uniforms.nong.value = S(69.82, 69.9, s) * (1 - S(70.5, 70.58, s)) * .7 + .6 * S(70.66, 70.75, s) * (1 - S(71.3, 71.7, s)); }
      // ---------- trận pháp
      const tr = s > 69.81 && s < 70.66; tA.visible = tB.visible = tC.visible = tr;
      if (tr) { const n = khoa(s, [[69.81, .30], [69.85, .85], [69.92, 1.15], [70.0, 1.1], [70.08, .72], [70.14, .40], [70.2, .22], [70.35, .10], [70.5, .0]]), tn = khoa(s, [[70.46, 0], [70.54, .32], [70.64, .95]]);
        tA.rotation.y = DO_ * khoa(s, [[69.81, 22], [69.90, 0], [70.02, -22], [70.12, -34], [70.2, -42], [70.35, -49], [70.64, -53]]); tB.rotation.y = DO_ * khoa(s, [[69.81, -14], [69.90, 0], [70.02, 16], [70.12, 25], [70.2, 30], [70.35, 36], [70.64, 40]]); tC.rotation.y = DO_ * khoa(s, [[69.81, 14], [69.90, 7], [70.02, 1], [70.2, -4], [70.35, -5.5], [70.64, -7]]);
        for (const [o, k] of [[tA, 1], [tB, .9], [tC, .9]]) { const u = o.material.uniforms; u.nong.value = n * k; u.tam_.value = o === tA ? 1.05 : 0; u.tan_.value = o === tA ? Math.max(0, tn - .25) : tn; u.hien.value = khoa(s, [[69.81, .85], [69.85, 1]]) * (o === tA ? 1 : 1 - .45 * S(70.4, 70.6, s)); }
        const m = khoa(s, [[69.81, .4], [69.9, 1], [70.0, .95], [70.12, .5], [70.3, .30], [70.4, .42], [70.5, .25], [70.62, 0]]); SG(0, .8, 0, V(1, .20, .10), 2.0 * m, 3.8); H(0, .15, 0, .62, V(1, .70, .25), 1.5 * S(69.82, 69.9, s) * (1 - S(70.55, 70.66, s)), 1); aDo += m * .55; H(.5, 1.1, 1.1, 1.9, DO, .30 * S(69.95, 70.1, s) * (1 - S(70.4, 70.62, s)), 1); for (let i = 0; i < 8; i++) { const f = i * .785 + .39; H(Math.sin(f) * 2.4, .05, Math.cos(f) * 2.4, 1.5, V(1, .07, .05), .55 * Math.max(0, m - .3), 1); } }
      // ---------- cột sáng và sét
      { const m = khoa(s, [[69.8, 0], [69.83, .9], [69.95, 1.5], [70.05, 1.1], [70.2, .8], [70.36, .65], [70.41, .5], [70.52, .12], [70.6, 0]]); for (const o of cot) { o.visible = m > .01; o.material.uniforms.t.value = s * 2; o.material.uniforms.mo.value = m; o.rotation.y = s * .3; }
        aCam += m; for (let i = 0; i < 5; i++) H(.1, 3.2 + i * 1.3, 0, 1.6, V(1, .24, .05), .13 * m, 1);
        const st = s < 70.2 ? S(69.80, 69.83, s) * (1 - S(70.02, 70.07, s)) : S(70.37, 70.40, s) * (1 - S(70.48, 70.53, s)); if (st > .02) { const nh = Math.floor(s * 30); for (let i = 0; i < (s > 70.2 ? 3 : 5); i++) { const w = [.075, .055, .035, .03, .022][i], bx = (bam_(i, 3) - .5) * .5, bz = [.10, -.28, .45, -.7, .25][i] * (s > 70.2 ? .75 : 1); let p = null; for (let k = 0; k <= 14; k++) { const y = 7 * (1 - k / 14), q = V(bx * Math.min(1, y) + (bam_(i * 17 + k, 5 + (nh >> 2)) - .5) * .13, y * (1 - .0) + (i > 1 ? .5 : .06), bz * Math.min(1, y * .7) + (bam_(i * 19 + k, 9 + (nh >> 2)) - .5) * .22 + .16 * Math.sin(y * 1.1 + i * 2.1 + nh)); if (p) { Ve(p, q, w * 3.2, V(1, .22, .04), .55 * st, 2); Ve(p, q, w * 1.25, V(1.3, .85, .25), 2.2 * st, 2); } p = q; } } } }
      // ---------- vòng cung và rồng lửa trong vòng
      { const m = s > 69.81 && s < 70.47; cung.visible = m; rongV.visible = m; if (m) { const R = 1.72 * O * khoa(s, [[69.81, 2.05], [69.86, 1.72], [69.93, 1.30], [70.0, 1.08], [70.06, 1], [70.5, .985]]), dn = khoa(s, [[69.81, 22], [69.87, 40], [69.93, 62], [70.0, 98], [70.07, 118], [70.14, 134], [70.22, 142], [70.45, 146]]), tn = khoa(s, [[70.36, 0], [70.46, .75]]), y0 = .33 * O * R / (1.72 * O);
          cung.position.set(0, y0, 0); cung.scale.setScalar(R); const u = vlCung.uniforms; u.t.value = s * .8; u.tu.value = .054 + dn / 201.6 * .97; u.tan_.value = tn * 1.1; u.nong.value = 1 - S(70, 70.2, s);
          const d = []; for (let i = 0; i < NC; i++) { const f = tron(-12, dn + 4, i / (NC - 1)) * DO_, r = R * (1 + .03 * Math.sin(i * .16 + s * 5)); d.push(V(.10 * Math.sin(i * .12 + s * 6), y0 + r * Math.sin(f), r * Math.cos(f))); } datCong(rongV, d, (u, t, o) => o.copy(d[Math.round(u * (NC - 1))]).setY(o.y - y0)); const v = rongV.material.uniforms; v.t.value = s; v.be.value = .74; v.xe.value = .85; v.do_.value = .5; v.tan_.value = tn * 1.1; if (s < 69.88) v.tan_.value = .35 * (1 - S(69.82, 69.88, s)) + tn; const h = 1 - S(70.36, 70.46, s); for (let i = 6; i < NC; i += 11) { I(d[i], .5, V(1, .20, .05), .35 * h); I(d[i], 1.2, DO, .24 * h * (1 - .5 * S(70, 70.2, s))); } } }
      { const m = s > 69.86 && s < 70.36; cau.visible = m; if (m) { const r = khoa(s, [[69.86, .25], [69.93, 1.28], [70.0, 1.85], [70.06, 2.2], [70.09, 2.38], [70.16, 2.72], [70.26, 3.05], [70.36, 3.25]]) * O, u = cau.material.uniforms; u.tm.value.set(c.ox, 0, c.oz); cau.scale.setScalar(r); u.day.value = khoa(s, [[69.9, .02], [70.02, .45], [70.06, .75], [70.12, .82], [70.19, .925], [70.26, .97], [70.34, .99]]); u.nong.value = 1 - S(70.02, 70.2, s); u.mo.value = khoa(s, [[69.86, .5], [70.0, .75], [70.1, 1], [70.26, .9], [70.36, 0]]); } }
      // ---------- lưỡi chém vòng
      { const m = s > 70.60 && s < 71.08; luoiC.visible = m; if (m) { const f = goRiu(s)[0], u = vlC.uniforms; u.t.value = s; u.dau.value = f; u.dai.value = khoa(s, [[70.6, .5], [70.7, 1.7], [70.8, 3.5], [70.92, 4.7], [71.08, 3.6]]); u.tan_.value = khoa(s, [[70.6, .4], [70.68, .12], [70.76, 0], [70.93, .02], [71.08, .75]]); u.mo.value = 1; const k = S(70.66, 70.76, s) * (1 - S(70.93, 71.08, s)); for (let i = 0; i < 12; i++) { cuaVong(f - i * .33, 2.35, A); I(A, .7, V(1, .20, .06), .45 * k * (1 - i / 16)); I(A, 1.6, V(1, .05, .06), .28 * k); } aDo += .9 * k; } }
      // ---------- tia phóng tới trước
      tia.forEach((o, i) => { const b0 = 70.635 + .012 * (i % 4), u = (s - b0) / .36; o.visible = u > 0 && u < 1; if (!o.visible) return; const lon = i < 4, dai = lon ? 7.5 : 3.6 + 2 * bam_(i, 21), di = ra(kep(u * 1.5)), z0 = tron(-1.3, 2.8, S(.15, .8, u)) + (lon ? 0 : 1.8 * di + bam_(i, 22)), rx = (bam_(i, 23) - .5) * .30, ry = lon ? [-.02, .10, .02, -.05][i] : .02 + .42 * bam_(i, 24) - .08; o.position.set(-1.35 + .9 * bam_(i, 25) * (lon ? .6 : 1), lon ? .7 + .12 * i : .6 + .7 * bam_(i, 26), z0); o.rotation.set(-ry, rx, 0, 'YXZ'); const w = (lon ? [.24, .17, .13, .11][i] * (1 - .8 * S(.4, .62, u)) : .062) * (1 - .6 * S(.5, 1, u)); o.scale.set(w, w, dai * di); o.material.uniforms.mo.value = 1 - S(.75, 1, u); o.material.uniforms.t.value = s * 3; });
      { const k = S(70.63, 70.68, s) * (1 - S(70.86, 70.96, s)); if (k > .01) { for (let i = 0; i < 9; i++) { H(-1.0, .9, i * .9, .8, V(1, .32, .06), .45 * k); H(-1.0, .9, i * 1.1, 2.0, V(1, .12, .04), .32 * k); } const h = S(70.63, 70.67, s) * (1 - S(70.78, 70.9, s)); for (let i = 0; i < 7; i++) { const f = i * .5 + .2; H(1.9 * Math.sin(f) + .4, 1.3, 1.9 * Math.cos(f) - .2, 1.6, V(1, .28, .06), .34 * h); } aCam += h; } }
      // ---------- vết cháy trên đất
      { const tn = khoa(s, [[72.50, 0], [72.62, .22], [72.9, .42], [73.1, .58], [73.4, .95]]); vetDat.visible = s > 70.63 && s < 73.45; const u = vetDat.material.uniforms; u.tan_.value = tn; u.den_.value = khoa(s, [[70.63, .25], [70.70, .60], [70.76, 1.1]]); u.nong.value = khoa(s, [[70.65, 1], [70.95, .9], [71.3, .35], [71.7, .12], [72.2, .1]]); const k = S(70.68, 70.8, s) * (1 - S(72.5, 73.1, s)); for (let i = 0; i < 4; i++) { cungDat(170 + i * 58, 1.9, A); if (i % 2) SG(A.x, .5, A.z, V(1, .16, .08), (.30 + 1.1 * (1 - S(71.2, 71.7, s))) * k, 1.7); } }
      // cỏ lửa: que cháy ngắn dựng dọc vết chém, và tàn văng
      if (s > 70.70 && s < 71.12) for (let i = 0; i < 260; i++) { const b = 70.70 + .10 * bam_(i, 31) + .06 * (i / 150), u = (s - b) / (.20 + .16 * bam_(i, 32)); if (u <= 0 || u >= 1) continue; cungDat(130 + 250 * bam_(i, 33), 1.62 + .55 * bam_(i, 34), A); const h = (.14 + .34 * bam_(i, 35)) * Math.sin(PI * Math.min(1, u * 1.3 + .1)); A.y += .1 + .5 * u * bam_(i, 36) + .1; Q.copy(A); Q.y += h; Q.x += (bam_(i, 37) - .5) * .30; Q.z += (bam_(i, 38) - .5) * .35; Ve(A, Q, .026 * (1 - u * .6), V(1.25, .80, .25), 2.6); }
      if (s > 70.68 && s < 72.3) for (let i = 0; i < 130; i++) { const nhanh = i < 60, b = nhanh ? 70.72 + .35 * bam_(i, 41) : 70.75 + .8 * bam_(i, 41), u = (s - b) / (nhanh ? .32 + .2 * bam_(i, 42) : .6 + .7 * bam_(i, 42)); if (u <= 0 || u >= 1) continue; const f = (150 + 260 * bam_(i, 43)) * DO_, r = 1.0 + 1.3 * bam_(i, 44), v = ra(u); A.set(Math.sin(f) * r * (1 + .4 * v), .15 + (nhanh ? 1.3 : 2.4) * bam_(i, 45) * v + .3 * u, Math.cos(f) * r * (1 + .4 * v)); if (nhanh) { Q.copy(A); Q.y -= .09; Q.x += .12 * Math.sin(f) * -1; Q.z -= .10 * Math.cos(f); Ve(A, Q, .016, V(1.1, .6, .22), 1.6 * (1 - u)); } else I(A, .026 + .024 * bam_(i, 46), V(1.3, .55, .25), 2.2 * (1 - u ** 2), 0); }
      // ---------- rồng
      { const m = M ? s > 70.70 && s < 71.80 : t > .56 && t < 2.1; rong.visible = soi.visible = m; if (m) { let d, len, tn, lo = 9;
          if (M) { let i = 0; while (i < KR.length - 2 && s > KR[i + 1][0]) i++; const k = kep((s - KR[i][0]) / (KR[i + 1][0] - KR[i][0])); d = KR[i][1].map((p, j) => V().copy(p).lerp(KR[i + 1][1][j], k)); len = LEN_M; tn = khoa(s, [[70.70, .60], [70.80, .42], [70.88, .05], [70.93, 0], [71.53, 0], [71.60, .36], [71.70, .62], [71.80, 1.05]]); }
          else { const x = t < .9 ? khoa(t, SR) : 11.5 + (t - .9) * 27; d = Array.from({ length: NC }, (_, i) => oC(x - LR * (1 - i / (NC - 1)), V())); len = (u, h, o) => { o.set(0, 1, 0).addScaledVector(D.set(0, 0, -1), S(.55, .95, h.y)); }; tn = Math.max(.6 * (1 - S(.56, .70, t)), khoa(t, [[1.62, 0], [2.08, 1.05]])); }
          datCong(rong, d, len); const u = rong.material.uniforms; u.t.value = s; u.tan_.value = tn; u.be.value = M ? khoa(s, [[70.7, .7], [70.95, .95], [71.2, .92], [71.42, .86]]) : 1.15; u.xe.value = M ? khoa(s, [[70.7, .5], [70.95, .32], [71.15, .12], [71.25, 0]]) : 0; Object.assign(soi.material.uniforms.be, { value: u.be.value * 1.75 }); soi.material.uniforms.xe.value = .45; soi.material.uniforms.t.value = s * .3; soi.material.uniforms.tan_.value = tn; soi.material.uniforms.mo.value = S(70.84, 70.95, s) * (1 - S(71.6, 71.72, s)) * (M ? 1 : .55);
          const k = 1 - S(.05, .7, tn); for (let i = 4; i < NC; i += 7) { I(d[i], .62, V(1, .14, .08), .55 * k); I(d[i], 1.5, V(1, .05, .07), .26 * k); } aDo += k * .9; const g = d[60]; SG(g.x, Math.max(.4, g.y - .4), g.z, V(1, .10, .09), 1.6 * k, 3.4); } }
      // ---------- quầng nền, khói đỏ
      am.forEach((o, i) => { const m = [aDo, aCam, aDo][i] * (M ? 1 : .55); o.visible = m > .01; L(...[[-.4, .8, .3], [0, 4.5, 0], [-1.6, .5, .8]][i], o.position); o.scale.setScalar([5.2, 4.2, 3.4][i]); o.material.uniforms.mau.value.set(...[[.50, .05, .075], [.52, .12, .03], [.40, .03, .05]][i]); o.material.uniforms.mo.value = Math.min(1.5, m); });
      { const m = S(71.1, 71.3, s) * (1 - S(72.2, 73, s)); khoiD.visible = m > .01; khoiD.material.uniforms.mo.value = m * .3; khoiD.material.uniforms.t.value = s; khoiD.rotation.y = s * .3; }
      if (!M) { const k = Math.exp(-Math.max(0, t - .60) * 7) * (t > .6 ? 1 : 0) + .5 * Math.exp(-Math.max(0, t - .05) * 9); san.rung.x += .08 * k * Math.sin(t * 71); san.rung.y += .08 * k * Math.cos(t * 63); }
    } };
}
