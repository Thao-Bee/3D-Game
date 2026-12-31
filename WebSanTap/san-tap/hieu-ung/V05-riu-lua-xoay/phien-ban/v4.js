// Rìu Lửa Xoay: hút lửa vào ngực, thân nung đỏ, rồi quay rìu chín vòng thành vành lửa dày, vừa quay vừa lao; xong vác rìu còn cháy lên vai.
// Mốc động tác tính theo "nhịp" (giây của video - 32,4), khung n = nhịp * 30 + 1. Bản chơi chạy cùng nhịp nhưng rút ngắn đầu và cuối.
import * as T from '../../../vendor/three.module.js';
import { bam_ } from '../../../ban-mau/san-choi/san.js';
import { mannequin } from '../../../bo-khung/world.js';
const PI = Math.PI, DO = PI / 180;
const MAY = { p: [.512, 4.276, 6.123], n: [.512, -.5848, -2.6157], fov: 58.837 }, CHUI = .50761, TAMX = 0, TAMY = 1.3, TAMZ = -.19, RD = 2.0, OM = 36.36;   // máy mẫu dò từ lưới ô; vòng quay khớp từ 41 khung
const F = 270 / Math.tan(MAY.fov * DO / 2);
/** Điểm ảnh (960x540) của mẫu và độ sâu z đổi ra mét. */
const diem = (px, py, z) => { const x = (px - 480) / F, v = -(py - 270) / F, c = Math.cos(CHUI), s = Math.sin(CHUI), dy = v * c - s, dz = -(v * s + c), k = (z - MAY.p[2]) / dz; return [MAY.p[0] + x * k, MAY.p[1] + dy * k, z]; };
// Khung, đầu rìu (px, py, z), cán (px, py, z)
const K1 = [[1, 442, 187, -.5, 472, 245, .3], [3, 442, 187, -.5, 472, 245, .3], [4, 433, 190, -.4, 487, 243, .2], [5, 424, 197, -.3, 498, 240, .2], [6, 415, 208, -.3, 512, 236, .2], [7, 416, 208, -.3, 500, 242, .2], [8, 425, 195, -.3, 470, 250, .2], [9, 436, 188, -.3, 455, 245, .2], [10, 442, 182, -.3, 453, 240, .2], [13, 432, 185, -.3, 447, 243, .2], [16, 432, 190, -.3, 440, 242, .2], [21, 436, 200, -.3, 447, 242, .2], [22, 412, 208, -.4, 450, 242, .1], [23, 425, 222, -.6, 470, 245, .1], [24, 535, 272, .5, 475, 242, .1], [25, 550, 316, 1.1, 468, 245, .1]];
const K2 = [[73, 450, 210, -1.3, 430, 245, -.5], [75, 486, 208, -1.2, 440, 245, -.4], [76, 505, 204, -1, 447, 243, -.2], [78, 515, 207, -.9, 452, 250, -.1], [80, 510, 207, -.9, 455, 252, -.1], [81, 482, 211, -1, 460, 255, 0], [82, 442, 211, -1, 460, 257, 0], [83, 393, 224, -.6, 456, 257, 0], [84, 365, 220, -.3, 447, 248, 0], [85, 363, 213, 0, 434, 244, .1], [86, 376, 196, .1, 427, 253, .2], [87, 395, 182, .1, 425, 260, .3], [88, 408, 170, 0, 417, 264, .3], [89, 416, 165, 0, 411, 260, .3], [91, 436, 161, 0, 401, 260, .3], [92, 440, 163, 0, 405, 257, .3], [94, 453, 170, -.2, 395, 250, .2], [95, 457, 173, -.2, 398, 250, .2], [97, 466, 180, -.3, 395, 247, .3], [106, 471, 183, -.3, 395, 243, .3]];
const doi = B => B.map(([n, a, b, c, d, e, f]) => [n, ...diem(a, b, c), ...diem(d, e, f)]), D1 = doi(K1), D2 = doi(K2);
const GOC2 = [[66, -1341.8], [67, -1400], [68, -1456], [69, -1503], [70, -1545], [71, -1575], [72, -1597], [74, -1610]];
// Dáng người: khung, hướng (độ), hạ, cúi, vặn, đùi P, gối P, đùi T, gối T, dời x, dời z
const DANG = [[1, 25, -.04, .12, .2, -.15, .3, .3, .3, 0, 0], [4, 35, -.07, .2, .2, -.3, .5, .4, .4, 0, 0], [8, 55, -.2, .55, .1, -.55, .9, .6, .7, .05, 0], [13, 60, -.24, .6, 0, -1.0, 1.25, .75, .5, .02, 0], [21, 60, -.24, .45, 0, -1.0, 1.25, .75, .5, .06, 0], [23, 40, -.22, .4, 0, -.9, 1.1, .7, .5, .06, 0]];
const DANG2 = [[72, -157, -.24, .4, 0, -1.0, 1.3, .6, .6, -.05, -.1], [76, -200, -.42, .75, 0, -1.35, 1.75, .9, .5, -.1, -.1], [80, -200, -.42, .75, 0, -1.35, 1.75, .9, .5, -.1, -.1], [82, -165, -.3, .4, 0, -.9, 1.2, .5, .6, 0, 0], [84, -80, -.26, .5, 0, -1.0, 1.2, .5, .6, 0, 0], [87, -35, -.22, .4, 0, -.7, 1.0, .1, .7, .02, 0], [92, -15, -.12, .25, 0, -.45, .7, 0, .5, .02, 0], [97, 5, -.04, .04, 0, -.22, .32, .12, .25, .02, 0], [110, 5, -.04, .04, 0, -.22, .32, .12, .25, .02, 0]];
const bang = (B, x) => { if (x <= B[0][0]) return B[0].slice(1); for (let i = 1; i < B.length; i++) if (x <= B[i][0]) { const a = B[i - 1], b = B[i], k = (x - a[0]) / (b[0] - a[0]); return b.slice(1).map((v, j) => a[j + 1] + (v - a[j + 1]) * k); } return B.at(-1).slice(1); };
// Đĩa quét: khung sinh, góc đầu quét, nghiêng x, nghiêng z, dời cao, cỡ
const DIA = [[25.6, -140, .07, -.05, 0, 1.0], [31.6, -140, -.04, .05, 0, 1], [37.6, -120, .07, .04, 0, 1], [43.6, -130, .03, -.07, 0, 1], [49.6, -130, .02, .06, 0, 1], [55.6, -130, .06, .03, 0, 1], [61.6, -130, .05, -.05, 0, 1]];
const NEN = 'vec3 ng(vec3 d){d=clamp(d,0.,.987);return mix(d,.55-.62*log(1.-max(d-.55,0.)/.45),step(.55,d));}';                        // màu đo trên mẫu -> màu trước khi nén sáng
const PM = { transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor };
const RONG = [1.35, 2.85];

export default {
  ten: 'Rìu Lửa Xoay', moTa: 'Hút lửa nung đỏ thân mình rồi quay rìu chín vòng lao qua đám địch, kéo theo một vành lửa dày.',
  tuDo: 2.2, het: 3.35, tam: 15, khung: [],
  canh: { o: .632, xoay: 1.0214, lech: [.4034, 5.8625], a: [.150, .150, .150], b: [.122, .121, .122], ke: 0, van: .35, loang: .10, suong: [.006, .006, .007], gan: 9, xa: 26, sangO: [-.4, -1], sangTam: 1, sangBk: 8, sangRia: .10, troiDuoi: [.006, .006, .007], troiTren: [.012, .012, .012], hat: 1, bong: .10, quang: .30, nguong: .70, vien: .25, den: .55, denMau: [1, .98, .97] },
  mau: { video: 'V05', t0: 32.4, dai: [0, 3.4], tuDo: 3.4, anNguoi: true, che: [[0, 0, .15, .06], [.36, .815, .63, .935], [.385, .478, .615, .52]], dich: [], dich_: [0, 9], canh: { sangBk: 5.2, sangRia: .03 }, may: () => MAY },
  dung(san) {
    const { kho, scene } = san, { V, S, E, kep, tron, ra, hat, vet } = kho, P = V(), Q = V(), D = V(), H = V(), G = V(), A = V(), m4 = new T.Matrix4(), q4 = new T.Quaternion();
    const nhom = new T.Group(); scene.add(nhom);
    const nhip = (t, c) => c.mau ? t : t < .36 ? t * 2 : t < 2 ? t + .36 : t < 2.4 ? 2.36 + (t - 2) * 2.1 : 3.2 + (t - 2.4) * .34;
    const gocQ = n => n < 66 ? (.822 - OM * ((n - 1) / 30 - 1.5)) : bang(GOC2, n)[0] * DO;
    /** Đầu rìu và cán ở nhịp u, trong hệ của người (z trước mặt). */
    const riuO = (u, h, g) => { const n = u * 30 + 1; if (n >= 25.4 && n < 72.5) { const a = gocQ(n), l = ((a / DO % 360) + 540) % 360 - 180, khuc = n > 42 && n < 66 ? .24 * Math.exp(-(((Math.abs(l) - 172) / 13) ** 2)) : 0, r = RD - khuc, y = TAMY + .03 * Math.sin(a * .37 + 1); h.set(TAMX + r * Math.sin(a), y, TAMZ + r * Math.cos(a)); g.set(TAMX + .42 * Math.sin(a), y - .03, TAMZ + .42 * Math.cos(a)); } else { const v = bang(n < 40 ? D1 : D2, n); h.set(v[0], v[1], v[2]); g.set(v[3], v[4], v[5]); } };
    const quay = u => S(24.6 / 30, 25.4 / 30, u) * (1 - S(68 / 30, 72.5 / 30, u));
    const zO = (t, c) => c.mau ? 0 : c.dai * (.35 * S(.3, 1, t) + .65 * S(.35, 1.95, t));

    // ================= Dải quét: mặt cong đi đúng theo thân rìu =================
    const NU = 150, NV = 8, gQ = new T.BufferGeometry(), nQ = (NU + 1) * (NV + 1), aC = new T.BufferAttribute(new Float32Array(nQ * 3), 3), aD = new T.BufferAttribute(new Float32Array(nQ * 3), 3), aS = new Float32Array(nQ * 3); { const ix = []; for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) { const k = i * (NV + 1) + j; aS[k * 3] = i / NU; aS[k * 3 + 1] = j / NV * 2 - 1; if (i < NU && j < NV) ix.push(k, k + 1, k + NV + 1, k + 1, k + NV + 2, k + NV + 1); } gQ.setIndex(ix); }
    for (const a of [aC, aD]) a.setUsage(T.DynamicDrawUsage); gQ.setAttribute('position', aC); gQ.setAttribute('aD', aD); gQ.setAttribute('aS', new T.BufferAttribute(aS, 3));
    const uQ = { N: { value: kho.N }, t: { value: 0 }, m: { value: 0 }, dai: { value: 1 }, cham: { value: 1 } }, vQ = r => `attribute vec3 aD,aS;varying vec2 q;varying float x;void main(){q=aS.xy;vec3 p=position+aD*(${r});p.y+=.10*(1.-q.y*q.y);vec4 v=viewMatrix*vec4(p,1.);x=-v.z;gl_Position=projectionMatrix*v;}`, KEO = .215;
    const lamQ = (r, fs, thu) => { const o = new T.Mesh(gQ, new T.ShaderMaterial({ ...PM, uniforms: uQ, vertexShader: vQ(r), fragmentShader: `uniform sampler2D N;uniform float t,m,dai,cham;varying vec2 q;varying float x;${NEN}void main(){float L=q.x,v=q.y;vec4 o=vec4(0.);${fs}o*=smoothstep(.7,2.4,x);if(o.a+o.r<.004)discard;gl_FragColor=o;}` })); o.frustumCulled = false; o.renderOrder = thu; nhom.add(o); return o; };
    // L: 0 ở rìu, 1 = 0,215 giây trước (hơn một vòng). v: -1 trong, 1 ngoài
    const nong = lamQ('q.y*.40+.12', `
      float g=texture2D(N,vec2(L*.9-t*.9,v*.14+.3)).g,s=texture2D(N,vec2(L*.5-t*1.3,v*.20)).r,s2=texture2D(N,vec2(L*.6-t*2.1,v*.20+.4)).r;L-=.037;
      float bat=cham*(.050+.13*(s2-.35)+.03*abs(v)),dau=smoothstep(bat,bat+.035,L);
      float tr=-.96+1.25*smoothstep(.32,.68,L),ng_=1.-.20*smoothstep(.35,.7,L);                                          // mép trong thu dần, đuôi nép ra ngoài
      float me=smoothstep(tr-.02,tr+.22,v+(s-.5)*.30)*smoothstep(ng_+.01,ng_-.10,v+(s-.5)*.06);
      float khe=exp(-pow((v-.02-.1*L)/(.10+.02*s2),2.))*(1.-smoothstep(.16,.40,L+(s-.5)*.18));
      float n=1.10-1.12*smoothstep(.17,.62,L)+(s-.5)*.75+(g-.45)*.35-.30*abs(v)*smoothstep(.10,.4,L)+.18*exp(-pow((v-.35)/.35,2.))*smoothstep(.3,.6,L);
      float an=smoothstep(.02,.10,(mix(1.,.80,step(.95,dai))-L/dai)+(s-.55)*.9*smoothstep(.25,.7,L)+(g-.5)*.4*smoothstep(.25,.7,L));
      {float nh=smoothstep(.35,1.,L/dai)*step(dai,.95);me*=smoothstep(1.02,.90,abs(v-.35)+nh*1.05+(s-.5)*.5*nh);}
      float a=dau*me*an*(1.-.92*khe);
      vec3 c=mix(vec3(.55,.09,.02),vec3(.89,.36,.06),smoothstep(-.05,.22,n));c=mix(c,vec3(.94,.68,.06),smoothstep(.22,.48,n));c=mix(c,vec3(.97,.92,.38),smoothstep(.50,.74,n));c=mix(c,vec3(1.,.99,.84),smoothstep(.72,.98,n));
      a*=smoothstep(-.12,.12,n);o=vec4(ng(c)*a,a*.94)*m;`, 9);
    const quang = lamQ('q.y*1.25+.10', `float d=exp(-v*v*5.5)*smoothstep(1.,.55,abs(v)),k=smoothstep(.02,.12,L)*(1.-smoothstep(.35,.95,L/dai));o=vec4(vec3(.42,.075,.012)*d*k*.75,0.)*m;`, 8);
    // lưỡi rìu nhoè: mảng cam có sọc theo chiều quét, mép rách
    const luoiN = lamQ('q.y*.52+.05', `if(L>.13)discard;float y=L/.12,s=texture2D(N,vec2(L*1.2-t*3.,v*.55+t*2.3)).r,s2=texture2D(N,vec2(L*2.-t*5.,v*1.3+t)).g,k=texture2D(N,vec2(L*4.+t*4.,v*.4-t*6.)).r,k2=texture2D(N,vec2(L*10.+t*4.,v*1.4-t*3.)).r;
      float me=smoothstep(1.,.90,abs(v)*.95+(k-.5)*.6+(k2-.5)*.4)*smoothstep(1.,.90,y+(k-.5)*.35+(k2-.5)*.3+abs(v)*.12)*smoothstep(-.01,.07,y+(k2-.5)*.2);float n=.42+.8*s+.45*(s2-.5)-.2*y;
      vec3 c=mix(vec3(.80,.25,.04),vec3(.92,.48,.06),smoothstep(.36,.56,n));c=mix(c,vec3(.95,.74,.09),smoothstep(.54,.82,n));o=vec4(ng(c)*me,me*.95)*m;`, 10);

    // ================= Đĩa quét =================
    const gV = new T.BufferGeometry(); { const p = [], ix = [], M = 128, K = 6; for (let i = 0; i <= M; i++) for (let j = 0; j <= K; j++) { p.push(i / M * PI * 2, j / K, 0); if (i < M && j < K) { const k = i * (K + 1) + j; ix.push(k, k + 1, k + K + 1, k + 1, k + K + 2, k + K + 1); } } gV.setAttribute('position', new T.Float32BufferAttribute(p, 3)); gV.setIndex(ix); }
    const dia = Array.from({ length: 4 }, (_, i) => { const u = { N: { value: kho.N }, dau: { value: 0 }, tuoi: { value: 0 }, g: { value: 0 }, m: { value: 0 } }, o = new T.Mesh(gV, new T.ShaderMaterial({ ...PM, uniforms: u, vertexShader: `varying vec2 q;varying float x;void main(){q=position.xy;float r=mix(${RONG[0]},${RONG[1]},q.y);vec4 v=viewMatrix*(modelMatrix*vec4(r*sin(q.x),.16*sin(q.y*3.1416)-.05,r*cos(q.x),1.));x=-v.z;gl_Position=projectionMatrix*v;}`,
      fragmentShader: `uniform sampler2D N;uniform float dau,tuoi,g,m;varying vec2 q;varying float x;${NEN}void main(){float L=mod(q.x-dau,6.28318)/6.28318,v=q.y;
        float s=texture2D(N,vec2(L*.5+g,v*.6+g)).r,s2=texture2D(N,vec2(L*.35+g*2.,v*1.3)).g,y=.80*L+pow(tuoi,1.5)/33.+(s-.5)*.10;
        float bd=smoothstep(0.,.10,L+(s-.5)*.12),mep=smoothstep(1.,.988,v),pr=smoothstep(.30,1.02,v+(s-.5)*.34);
        vec3 c=mix(vec3(.94,.72,.06),vec3(.86,.52,.05),smoothstep(.10,.38,y));c=mix(c,vec3(.87,.37,.08),smoothstep(.44,.56,y));c=mix(c,vec3(.66,.11,.085),smoothstep(.57,.70,y));c=mix(c,vec3(.28,.02,.02),smoothstep(.80,1.02,y));
        c*=mix(.50,1.,pr)*(.86+.34*s2);c+=vec3(.25,.16,.03)*smoothstep(.93,.99,v)*(1.-smoothstep(.3,.7,y));
        float a=pr*mix(.96,.62,smoothstep(.45,.8,y))*(1.-smoothstep(.86,1.20,y+(s-.5)*.3))*bd*mep*m;float toi=.50*smoothstep(.10,.55,v)*(1.-pr)*smoothstep(1.,.9,v)*(1.-smoothstep(.95,1.3,y))*bd*m;
        a*=smoothstep(.9,2.8,x);toi*=smoothstep(.9,2.8,x);vec4 o=vec4(ng(c)*a,min(1.,a+toi));if(o.a<.004)discard;gl_FragColor=o;}` })); o.frustumCulled = false; o.renderOrder = 6 + i * .1; o.rotation.order = 'YXZ'; nhom.add(o); return { o, u }; });

    // ================= Tấm lửa, khói =================
    const NL = 48, gL = new T.InstancedBufferGeometry(); gL.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); gL.setIndex([0, 1, 2, 0, 2, 3]); const aL = ['iP', 'iQ', 'iR'].map(n => { const a = new T.InstancedBufferAttribute(new Float32Array(NL * 4), 4); a.setUsage(T.DynamicDrawUsage); gL.setAttribute(n, a); return a; }); let nL = 0;
    const uL = { N: { value: kho.N }, t: { value: 0 } }, lua = new T.Mesh(gL, new T.ShaderMaterial({ ...PM, uniforms: uL, vertexShader: 'attribute vec4 iP,iQ,iR;varying vec2 q;varying vec4 k,l;varying float x;void main(){q=position.xy;k=iQ;l=iR;vec4 v=modelViewMatrix*vec4(iP.xyz,1.);v.xy+=q*vec2(iP.w,iQ.x);v.z+=.15;x=-v.z;gl_Position=projectionMatrix*v;}',
      fragmentShader: `uniform sampler2D N;uniform float t;varying vec2 q;varying vec4 k,l;varying float x;${NEN}void main(){vec4 o=vec4(0.);
        if(k.w>.5){vec2 u=q*.30+k.y;vec2 w=(texture2D(N,u*.7+vec2(0.,-t*.05)).ra-.5)*.3;float n=texture2D(N,u+w).r,n2=texture2D(N,u*2.1+w).a,m=smoothstep(.40,.85,n*.8+n2*.35-.05)*pow(max(0.,1.-dot(q,q)),1.3)*k.z;o=vec4(mix(vec3(.62,.54,.53),vec3(.80,.30,.17),l.x)*m,m*.75);}
        else{vec2 p=q;float y=q.y*.5+.5;p-=l.xy*(y*y*.9);vec2 u=p*vec2(.23,.19)+k.y+l.xy*t*.6,w=(texture2D(N,u*.8-vec2(0.,t*.55)).ra-.5)*.24;float n=texture2D(N,u+w-vec2(0.,t*1.05)).r,n2=texture2D(N,u*2.4+w*1.6-vec2(0.,t*1.9)).g,n3=texture2D(N,u*5.-vec2(0.,t*2.8)+w*2.).r;
          float r=length(vec2(p.x*(1.+.6*max(p.y,0.)),(p.y+.22)*(p.y>-.22?.78:1.30))),d=1.10-r*1.36+((n-.48)*(1.0+1.1*y)+(n2-.42)*.55*y+(n3-.5)*.10)*smoothstep(-.05,.55,r)+(k.z-1.)*1.1;d*=smoothstep(1.,.8,max(abs(q.x),abs(q.y)));
          float a=smoothstep(.10,.17,d),c1=smoothstep(.12,.24,d),c2=smoothstep(.05,.95,d*.45+(n-.40)*1.5+(n2-.45)*.9);vec3 c=mix(vec3(.60,.09,.02),vec3(.90,.36,.03),c1);c=mix(c,vec3(.96,.74,.09),c2);c+=vec3(.0,.12,.12)*smoothstep(.75,1.,c2);c=mix(c,vec3(.50,.10,.05)*(.5+.6*c1),l.z);o=vec4(ng(c)*a,a*mix(.92,.55,l.z));}
        o*=smoothstep(.5,2.,x);if(o.a<.004)discard;gl_FragColor=o;}` })); lua.frustumCulled = false; lua.renderOrder = 12; nhom.add(lua);
    const tam = (p, w, h, g, m, khoi = 0, a = 0, b = 0, c = 0) => { if (nL >= NL || m < .02) return; aL[0].setXYZW(nL, p.x, p.y, p.z, w); aL[1].setXYZW(nL, h, g, m, khoi); aL[2].setXYZW(nL++, a, b, c, 0); };

    // ================= Tia hút, chớp, vòng mảnh: một tấm quay về máy =================
    const uT = { hut: { value: 0 }, R: { value: 1 }, chop: { value: 0 }, vong: { value: 0 }, Rv: { value: 1 } }, tamT = kho.tamMay(kho.vl(`${''}vec2 p=(vUv-.5)*7.;float r=length(p),g=atan(p.y,p.x)/6.28318;
      if(hut>.01){float s=g*16.+.35*sin(g*31.4159),i=mod(floor(s)+16.,16.),f=abs(fract(s)-.5),h=fract(sin(i*91.7)*437.5),h2=fract(sin(i*37.1)*917.3),R_=R*(.72+.6*h),l=.20+.24*R;float k=smoothstep(.50,.10,f*(1.1+.6*h2))*exp(-pow((r-R_)/l,2.))*step(.22,h2)*(.35+.9*texture2D(N,vec2(g*4.,r*.12)).r)*smoothstep(3.4,2.6,r)*(.5+.6*h);o.rgb+=vec3(.52,.24,.035)*k*hut;o.a+=k*hut*.35;}
      if(chop>.01){float s=pow(texture2D(N,vec2(g*3.+.2,.31)).g,2.2),k=exp(-r*r*6.5)*3.4+exp(-r*2.)*.55*(.4+1.8*s)*smoothstep(1.5,.2,r);o.rgb+=(vec3(1.,.72,.36)*k+vec3(.45,.10,.02)*exp(-r*r*1.2)*.8)*chop;o.a+=min(1.,k)*chop*.8;}
      if(vong>.01){float n=texture2D(N,vec2(g*2.,.2+Rv*.1)).r,n2=texture2D(N,vec2(g*5.,.7)).g,w=.006+.030*n2*n2*n2;float k=exp(-pow((r-Rv-.05*(n-.5))/w,2.))*(.25+.75*smoothstep(.45,.6,n2))*smoothstep(1.-vong,1.15-vong,n*.75+n2*.45-.12);o.rgb+=vec3(1.5,.60,.12)*k*1.2;}`, uT), 5);
    // ================= Rìu =================
    const uR = { N: { value: kho.N }, t: { value: 0 }, nong: { value: 1 }, can: { value: 1 } }, vlR = k => new T.ShaderMaterial({ side: T.DoubleSide, uniforms: uR, vertexShader: 'varying vec3 p,n;void main(){p=position;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform sampler2D N;uniform float t,nong,can;varying vec3 p,n;${NEN}void main(){vec3 m=normalize(n);if(!gl_FrontFacing)m=-m;float s=.35+.75*max(0.,dot(m,normalize(vec3(.3,.8,.5)))),a=texture2D(N,p.xy*.9+vec2(0.,-t*.7)).r,b=texture2D(N,p.xy*2.1+vec2(.3,-t*1.2)).g;vec3 c=vec3(.13,.12,.125)*s*(.7+.6*b);
      ${k ? 'float h=clamp(nong*1.9-1.+.9*a+.35*b-.1,0.,1.);vec3 f=mix(vec3(.60,.10,.02),vec3(.95,.38,.04),smoothstep(.15,.5,h));f=mix(f,vec3(.93,.66,.08),smoothstep(.45,.95,h));c=mix(c,ng(f),smoothstep(.02,.25,h));' : 'float h=can*smoothstep(.42,.75,a*.6+b*.5+.12*sin(p.y*22.));c=mix(c,ng(vec3(.80,.25,.07)),h*.85);'}gl_FragColor=vec4(c,1.);}` });
    const riu = new T.Group(); { const L = 1.55; const can = new T.Mesh(new T.CylinderGeometry(.034, .040, L + .25, 8, 6).translate(0, -L / 2 + .1, 0), vlR(0)), chuoi = new T.Mesh(new T.SphereGeometry(.05, 10, 8).translate(0, -L, 0), vlR(1)); riu.add(can, chuoi);
      for (const s of [-1, 1]) { const h = new T.Shape(); h.moveTo(0, -.13); h.quadraticCurveTo(.22, -.14, .40, -.42); h.quadraticCurveTo(.60, -.05, .47, .34); h.quadraticCurveTo(.24, .16, 0, .15); const g = new T.ExtrudeGeometry(h, { depth: .05, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 1, curveSegments: 8 }).translate(0, 0, -.025), m = new T.Mesh(g, vlR(1)); m.rotation.y = s > 0 ? 0 : PI; riu.add(m); } nhom.add(riu); }

    // ================= Hình nhân góc mẫu =================
    const uN = { uN: { value: kho.N }, uNong: { value: 0 }, uAm: { value: 0 }, uT: { value: 0 } }, nm = mannequin(0x5a5a5e, 0x343436); nm.root.scale.set(.95, .84, .92); nm.root.rotation.order = 'YXZ'; nhom.add(nm.root);
    { const vlA = new T.MeshStandardMaterial({ color: 0x1a0808, roughness: .9, side: T.DoubleSide }), g = new T.PlaneGeometry(.62, 1.0, 8, 8).translate(0, -.5, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = -p.getY(i); p.setXYZ(i, p.getX(i) * (1 + .5 * y), p.getY(i), -.17 - .16 * y + .05 * Math.sin(p.getX(i) * 22) * y); } g.computeVertexNormals(); const ao = new T.Mesh(g, vlA); ao.position.y = .76; nm.j.hong.add(ao); nm.ao = ao; const vl2 = new T.MeshStandardMaterial({ color: 0x3c3c40, roughness: .45, metalness: .3 }); for (const k of ['P', 'T']) { const o = new T.Mesh(new T.SphereGeometry(.17, 14, 8, 0, PI * 2, 0, PI * .55), vl2); o.scale.y = .8; nm.j['vai' + k].add(o); } const da = new T.Mesh(new T.CylinderGeometry(.235, .25, .10, 16), vl2); da.position.y = .16; nm.j.hong.add(da);
      const ds = new Set(); nm.root.traverse(o => { if (o.isMesh) ds.add(o.material); }); for (const m of ds) { m.onBeforeCompile = s => { Object.assign(s.uniforms, uN); s.vertexShader = 'varying vec3 vOb;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvOb=position*vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz))+modelMatrix[3].xyz*.6;'); s.fragmentShader = 'varying vec3 vOb; uniform sampler2D uN;uniform float uNong,uAm,uT;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nif(uNong+uAm>.003){vec2 qA=vOb.xy*1.3+vOb.z*.7;float vA=texture2D(uN,qA+uT*.15).g,vB=texture2D(uN,qA*.6-uT*.1).r,fA=pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),1.6);totalEmissiveRadiance+=uNong*(vec3(.75,.20,.05)*(.02+.6*vB)+vec3(2.2,1.0,.30)*(pow(vA,3.2)*1.2+fA*fA*.8))+uAm*vec3(.44,.13,.055)*(-.05+1.0*vB+.7*fA);}'); }; m.customProgramCacheKey = () => 'v05-nung'; } }
    /** Đặt tay nắm đúng cán rìu (hai khớp). */
    const ta = V(), tb = V(), td = V(), tx = V(0, 1, 0); const nam = (m, k, dich) => { const v = m.j['vai' + k], kh = m.j['khuyu' + k], L1 = .33, L2 = .36; m.j.hong.updateWorldMatrix(true, false); ta.copy(dich); m.j.hong.worldToLocal(ta).sub(v.position); const d = kep(ta.length(), .12, L1 + L2 - .01), b = PI - Math.acos(kep((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2), -1, 1)); tb.set(0, -L1 - L2 * Math.cos(b), L2 * Math.sin(b)).normalize(); td.copy(ta).normalize(); v.quaternion.setFromUnitVectors(tb, td); kh.rotation.x = -b; };

    // ================= Sỏi và sẹo cháy của chiêu trước (chỉ góc mẫu) =================
    const soi = new T.InstancedMesh(new T.DodecahedronGeometry(.05, 0), new T.MeshStandardMaterial({ color: 0x1c1b1a, roughness: .95, flatShading: true }), 90); { const eu = new T.Euler(); for (let i = 0; i < 90; i++) { const a = bam_(i, 1) * 6.283, r = (i < 62 ? 1.9 : 3.6) * Math.sqrt(-Math.log(.02 + .98 * bam_(i, 2))) * .72, c = .55 + .75 * bam_(i, 3); m4.compose(P.set(1.95 + r * Math.cos(a) * 1.1, .03 * c, .9 + r * Math.sin(a) * .8), q4.setFromEuler(eu.set(i, i * 2.1, i * .7)), Q.set(c * 1.2, c * .8, c)); soi.setMatrixAt(i, m4); } } nhom.add(soi);
    const seo = kho.luoi(kho.NAM, kho.vl(`vec2 p=(vUv-.5)*2.;float r=length(p),g=atan(p.y,p.x);float n=texture2D(N,p*.35+.2).r,n2=texture2D(N,vec2(g*.55,r*.22)).g;float a=smoothstep(.95,.1,r+(n-.5)*.9)*(.25+1.1*pow(n2,2.));o=vec4(vec3(.012)*a,min(.85,a));`), nhom, 1); seo.position.set(2.0, .02, .95); seo.scale.set(1.9, 1, 1.5);

    const CAM = V(1.3, .55, .10), NS = 420, an = () => { nhom.visible = false; tamT.visible = false; };
    let dang = null, dangT = 0;
    san.sauDang.push(() => { if (!dang || !nhom.visible) return; const m = dang.mau ? nm : san.ng, n = nhip(dangT, dang) * 30 + 1; if (!dang.mau && dangT > 3.2) return; riu.updateMatrixWorld(true); nam(m, 'P', riu.localToWorld(H.set(0, n > 25 && n < 72 ? -1.42 : -1.38, 0))); if (n < 94) nam(m, 'T', riu.localToWorld(H.set(0, -1.02, 0))); });
    const dangO = (n, u) => { const v = n < 25 ? bang(DANG, n) : n < 72 ? [gocQ(n) / DO, -.16, .16, 0, -.5, .7, .4, .45, 0, TAMZ * .6] : bang(DANG2, n); return { rong: n > 25 && n < 72 ? .6 : 1, xoay: v[0] * DO, x: v[8], z: v[9], ps: { y: v[1], cui: v[2], cuiDau: -v[2] * .4, van: v[3], duiP: v[4], goiP: v[5], duiT: v[6], goiT: v[7], vaiP: [-.3, .2, 0], khuyuP: .4, vaiT: [-.1, .22, 0], khuyuT: .35 } }; };
    const M = new T.Matrix4(), goc = (c, z, o) => o.makeRotationY(c.og).setPosition(c.ox + z * Math.sin(c.og), 0, c.oz + z * Math.cos(c.og));

    return { an,
      bam(c) { c.dai = kep(c.xa * .95, 4, 13); for (const e of san.dich) { const [x, z] = san.veCho(c, e.x, e.z); let tr = -1; for (let t = .5; t < 1.95; t += .02) if (Math.hypot(x, z - zO(t, c)) < 3.1) { tr = t; break; } if (tr < 0) continue; const z0 = zO(tr, c), g = Math.atan2(x, z - z0) - .55; san.trung(e, { choang: c.luc + tr, hat: c.luc + tr + .10, goc: c.og + g, xa: 4.2, cao: 1.15, mau: V(1.5, .50, .10), chop: [c.luc + tr, c.luc + tr + .18, c.luc + tr + .35] }); } },
      may: t => ({ xa: 1.6 * S(.2, .8, t) * (1 - S(2, 3.1, t)), cao: .5 * S(.2, .8, t) * (1 - S(2, 3.1, t)), toi: 0 }),
      nguoi(t, c) { const n = nhip(t, c) * 30 + 1, d = dangO(n); return { y: 0, z: zO(t, c), ps: { ...d.ps, xoay: d.xoay * (n < 25 || n > 72 ? S(2.25, 2.0, t) : 1) } }; },
      ve(t, c) {
        dang = c; dangT = t; nhom.visible = true; const u = nhip(t, c), n = u * 30 + 1, q = quay(u), tuDi = !c.mau && t > 2.2; if (tuDi) M.makeRotationY(san.st.g).setPosition(san.st.x, 0, san.st.z); else goc(c, zO(t, c), M);
        const W = (x, y, z, o) => o.set(x, y, z).applyMatrix4(M), lit = 1 - S(95, 100, n) * .45 - S(99, 104, n) * .42, chay = kep(lit), tat = c.mau ? 1 : 1 - S(3.05, 3.3, t);
        nL = 0; uL.t.value = u; soi.visible = seo.visible = c.mau; nm.root.visible = c.mau;
        // ---- người (góc mẫu)
        if (c.mau) { const d = dangO(n); nm.root.position.set(d.x, 0, d.z); nm.root.rotation.y = 0; nm.pose(d.ps); nm.j.duiP.rotation.z = -.26 * d.rong; nm.j.duiT.rotation.z = .26 * d.rong; nm.j.hong.parent.rotation.y = d.xoay; uN.uT.value = u; uN.uNong.value = S(7.4, 8.6, n) * (1 - S(12.5, 17, n)); uN.uAm.value = S(8, 14, n) * (1 - S(17, 23, n)) + .18 * q; nm.ao.rotation.x = .2 + .55 * q; }
        // ---- rìu
        riuO(u, H, G); H.applyMatrix4(M); G.applyMatrix4(M); D.copy(H).sub(G).normalize(); { const ro = c.mau ? S(81, 84, n) * (1 - S(91, 95, n)) : 1; Q.set((1 - q) * (1 - ro), q, (1 - q) * ro + .001).transformDirection(M); } P.crossVectors(D, Q).normalize(); Q.crossVectors(P, D); m4.makeBasis(P, D, Q); riu.position.copy(H); riu.quaternion.setFromRotationMatrix(m4); riu.scale.setScalar(.95 * tat + .001); riu.visible = q < .5; uR.t.value = u; uR.nong.value = c.mau || t < 2.4 ? chay : chay; uR.can.value = Math.max(.5, S(8, 10, n)) * lit;
        const dau = A.copy(H).clone();
        // ---- lửa trên rìu: tấm lớn và hai tấm lệch sâu
        const b = .012; riuO(u - b, P, Q); P.applyMatrix4(goc(c, tuDi ? 0 : zO(Math.max(0, t - b), c), m4)); if (tuDi) P.copy(dau); D.copy(dau).sub(P).multiplyScalar(1 / b); const vx = D.dot(Q.setFromMatrixColumn(san.camera.matrixWorld, 0)), vy = D.dot(Q.setFromMatrixColumn(san.camera.matrixWorld, 1)), sx = kep(vx * .012, -.9, .9), sy = kep(vy * .012, -.5, .5), to = 1 + .12 * Math.sin(u * 23), doTan = 1 - chay;
        if (tat > .02) { P.copy(dau); P.y += .30; const be = S(81, 86, n) * (1 - S(93, 98, n)); tam(P, tron(.50 + .2 * be, .56, q) * to, tron(.72, .46, q) * to, .13, (.6 + .4 * chay) * tat, 0, sx, sy, S(.3, .8, doTan)); Q.setFromMatrixColumn(san.camera.matrixWorld, 2); for (let i = 0; i < 2; i++) { P.copy(dau).addScaledVector(Q, i ? .25 : -.25); P.y += .12 + .22 * i; tam(P, .34 + .1 * q, .42, .4 + i * .37, (.55 + .35 * chay) * tat, 0, sx, sy, S(.3, .8, doTan)); } }
        // ---- dải quét
        const mD = S(25.3, 25.7, n) * (1 - S(76.5, 79.5, n)); nong.visible = quang.visible = mD > .01; luoiN.visible = q > .05; uQ.t.value = u; uQ.m.value = 1; uQ.cham.value = tron(.05, 1, q);
        if (mD > .01) { const daiS = Math.min(KEO, (n - 24.2) / 30) * (n > 70 ? tron(1, .30, S(70, 78, n)) : 1); uQ.dai.value = kep(daiS / KEO, .05, 1) * (n > 66 ? tron(1, .72, S(66, 70, n)) : 1); for (let i = 0; i <= NU; i++) { const s = i / NU * KEO, us = Math.max(24.4 / 30, u - s + .008 * q); riuO(us, H, G); goc(c, zO(Math.max(0, t - s + .008 * q), c), m4); H.applyMatrix4(m4); G.applyMatrix4(m4); D.copy(H).sub(G).normalize(); for (let j = 0; j <= NV; j++) { const k = i * (NV + 1) + j; aC.setXYZ(k, H.x, H.y, H.z); aD.setXYZ(k, D.x, D.y, D.z); } } aC.needsUpdate = aD.needsUpdate = true; }
        // ---- đĩa quét
        let kD = 0; for (const o of dia) o.o.visible = false;
        for (let i = 0; i < DIA.length; i++) { const [n0, g0, rx, rz, dy, co] = DIA[i], a = n - n0; if (a < 0 || a > 12.4 || kD >= 4) continue; const { o, u: U } = dia[kD++]; o.visible = true; W(TAMX, TAMY + dy, TAMZ, o.position); o.rotation.set(rx * (1 + a * .12), c.og, rz * (1 + a * .12)); o.scale.setScalar(co * (1 + .016 * a)); U.dau.value = (g0 - 50 * a) * DO; U.tuoi.value = a; U.g.value = bam_(i, 40); U.m.value = kep(a / .4) * (1 - S(9.5, 12.4, a)); }
        // ---- khói xám
        const mK = S(26, 32, n) * (1 - S(68, 80, n)); if (mK > .02) for (let i = 0; i < 13; i++) { const g = i * 2.4 - u * .9, r = i < 6 ? .55 + .7 * bam_(i, 50) : 2.3 + 1.1 * bam_(i, 50), lo = (u * .8 + bam_(i, 51)) % 1; W(r * Math.sin(g), .35 + .5 * bam_(i, 52) + .5 * lo, r * Math.cos(g) - .2, P); tam(P, .95 + .5 * bam_(i, 53), .65 + .35 * lo, bam_(i, 54) * 5, .42 * mK * Math.sin(lo * PI), 1, i % 3 === 0 ? .7 : .15); }
        // ---- hút, chớp, vòng
        const hut = S(3.2, 3.9, n) * (1 - S(6.2, 7, n)), ch = n < 7.3 ? 0 : Math.exp(-Math.max(0, n - 8) * .75) * S(7.3, 7.9, n) * (1 - S(10, 12.5, n)), vo = S(7.6, 8.4, n) * (1 - S(9, 15.5, n)); tamT.visible = hut + ch + vo > .02; W(.16, 1.42, .05, tamT.position); tamT.scale.setScalar(3.5); uT.hut.value = hut; uT.R.value = tron(2.5, .75, kep((n - 4) / 2)); uT.chop.value = ch; uT.vong.value = vo; uT.Rv.value = tron(.80, 1.08, ra((n - 8) / 5));
        if (ch > .05) { W(.16, 1.42, .35, P); hat(P, .6, V(2.4, 1.7, .9), 1.1 * ch, 1); Q.setFromMatrixColumn(san.camera.matrixWorld, 0); for (const s of [-1, 1]) { H.copy(P).addScaledVector(Q, s * 2.7 * Math.min(1, ch * 2)); vet(H, P, .034, V(1.5, .55, .14), 1.4 * Math.min(1, ch * 1.6)); } }
        if (n > 7.6 && n < 23) for (let i = 0; i < 90; i++) { const n0 = 7.6 + 5 * bam_(i, 60), L = 6 + 9 * bam_(i, 61), a = n - n0; if (a < 0 || a > L) continue; const g = bam_(i, 62) * 6.283, k = ra(a / L), r = .45 + (.55 + .7 * bam_(i, 63)) * k; W(.15 + r * Math.cos(g), 1.3 + r * Math.sin(g) * .85, .4 * (bam_(i, 64) - .5), P); hat(P, .009 + .008 * bam_(i, 65), CAM, 1.5 * (1 - a / L)); if (i < 14 && a < 5) { W(.15 + (r + .16) * Math.cos(g), 1.3 + (r + .16) * Math.sin(g) * .85, 0, Q); vet(P, Q, .012, CAM, 1 - a / 5); } }
        // ---- tàn lửa văng theo tiếp tuyến
        for (let i = 0; i < NS; i++) { const n0 = 25.5 + (i + bam_(i, 70)) / NS * 46, L = 3 + 9 * bam_(i, 71) ** 1.6, a = n - n0; if (a < 0) break; if (a > L || bam_(i, 77) > S(25, 38, n0)) continue; const g = gocQ(n0), r = RD + .75 * bam_(i, 72) - .05, v = 5 + 7 * bam_(i, 73), tx_ = -Math.cos(g), tz_ = Math.sin(g), s = a / 30, f = (s, o) => { const d = v * s * (1 - s * .8); return W(TAMX + r * Math.sin(g) + tx_ * d + Math.sin(g) * d * .35, TAMY + .25 * (bam_(i, 74) - .5) + (.8 * bam_(i, 75) - .3) * s * 2 - 3.2 * s * s, TAMZ + r * Math.cos(g) + tz_ * d + Math.cos(g) * d * .35, o); }; f(s, P); f(Math.max(0, s - .042), Q); vet(Q, P, .008 + .006 * bam_(i, 76), CAM, 1.6 * Math.min(1, 2.5 * (1 - a / L))); }
        // ---- tàn bay từ rìu lúc thu chiêu
        if (n > 66 && n < 106) for (let i = 0; i < 60; i++) { const n0 = 64 + i * .62, a = n - n0, L = 8 + 10 * bam_(i, 80); if (a < 0 || a > L) continue; riuO((n0 - 1) / 30, H, G); H.applyMatrix4(M); H.x += (bam_(i, 81) - .5) * .8 + (bam_(i, 82) - .4) * a * .03; H.z += (bam_(i, 83) - .5) * .5; H.y += .2 + a * .028 * bam_(i, 84); hat(H, .014 + .01 * bam_(i, 85), V(1.3, .35, .06), 1.2 * (1 - a / L)); }
        // ---- quầng và đèn
        const mm = .9 + .1 * Math.sin(u * 61); hat(P.copy(dau).setY(dau.y + .15), tron(.95, 1.5, q), V(.9, .17, .03), (.24 + .14 * q) * chay * tat * mm, 1);
        const DOO = V(1, .16, .05); san.sang(dau.x, tron(1.5, .7, q), dau.z, DOO, (tron(.55, 3.0, q) + 1.2 * S(22, 25, n) * (1 - q) * (n < 30 ? 1 : 0)) * chay * tat, tron(1.8, 2.4, q)); W(0, .9, TAMZ + .4, P); san.sang(P.x, P.y, P.z, DOO, 1.3 * q + 1.5 * S(7, 9, n) * (1 - S(18, 26, n)) * (1 - q), 3.2);
        W(0, 1.2, .3, P); kho.denGo.position.copy(P); kho.denGo.color.setRGB(1, .30, .08); if (!c.mau) kho.denGo.intensity = 5 * S(6, 9, n) * (1 - S(20, 26, n)) + 3 * q;
        san.hau.sac = .0004; if (!c.mau) { san.rung.y += .03 * q * Math.sin(u * 70); san.toi = Math.max(san.toi, .25 * q); }
        for (const a of aL) a.needsUpdate = true; gL.instanceCount = nL;
      } };
  } };
