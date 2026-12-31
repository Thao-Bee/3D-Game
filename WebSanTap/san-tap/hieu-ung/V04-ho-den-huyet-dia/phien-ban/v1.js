// Hố Đen Huyết Địa: hạt đen treo thấp, đất vỡ thành đĩa than viền nung hồng, thế giới chớp đảo trắng đen, rồi bùng huyết địa đỏ với màn khói cao, cuối cùng chỉ còn vành than.
// Mọi thứ nằm trong nhóm `goc` đặt ở tâm hố. T là giờ của mẫu (giây trong video trừ 102,7); ở bản chơi giờ được dồn lại bằng gio().
import * as T from '../../../vendor/three.module.js';
import { bam_ } from '../../../ban-mau/san-choi/san.js';
const PI = Math.PI, R1 = 3.35, R2 = 5.6, TAU = PI * 2;                                           // bán kính đĩa lần một, lần hai
const PM = { transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor };
const DINH = 'varying vec3 vL,vW,vN;varying vec2 vUv;';
// Các nhịp đảo màu: từ, tới, kiểu. 1 đảo (nền trắng), 2 ngưỡng (nền đen), 3 ngưỡng có dải xám, 4 đảo ngả huyết, 5 chỗ tối hoá trắng
const DAO = [[1.92, 2.15, 1], [2.15, 2.40, 2], [2.40, 2.46, 3], [2.46, 2.565, 1], [2.565, 2.62, 4], [2.72, 2.925, 5]];
// Sét tím của bầu không khí: giờ, x, z, x đỉnh, z đỉnh, to
const TIM = [[.10, 4.4, -8.2, 5.4, -10, .5], [.74, 3.3, 1.2, 6.2, -7.5, 1.1], [4.36, -3.6, 1.6, -7.2, -5.5, 1.1], [4.54, -5.2, -1.0, -8.2, -5, .8], [5.2, -3.2, -2.2, -5, -6.2, .9], [6.36, .1, -8.6, .1, -11, .5]];

/** Nhiễu giá trị hai chiều cho lưới đá. */
const nh = (x, y) => { const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, f = u * u * (3 - 2 * u), g = v * v * (3 - 2 * v), h = (i, j) => bam_(i + 71, j + 13); return (h(a, b) * (1 - f) + h(a + 1, b) * f) * (1 - g) + (h(a, b + 1) * (1 - f) + h(a + 1, b + 1) * f) * g; };
const mem = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

/** Đĩa đất bán kính 1: lòng trũng, rìa đá vỡ nhô lên bậc bậc rồi vụn dần ra ngoài. Độ cao tính bằng mét. */
function hinhMam() {
  const NG = 300, rs = [0, .08, .16, .25, .34, .43, .52, .59, .65, .70, .745, .785, .82, .85, .875, .90, .92, .94, .96, .98, 1.0, 1.02, 1.045, 1.075, 1.11, 1.15], p = [], id = [];
  rs.forEach((r0, j) => { for (let i = 0; i <= NG; i++) { const q = i % NG, g = q / NG * TAU, l = r0 > .6 ? 1 : 0, r = r0 + l * (bam_(q, j) - .5) * .020, a = g + l * (bam_(q, j + 40) - .5) * .015, x = r * Math.sin(a), z = r * Math.cos(a), X = x * R2, Z = z * R2;
    const kh = Math.floor(nh(X * 1.5 + 9, Z * 1.5) * 5) / 5, b = nh(X * 3.4, Z * 3.4 + 5), dinh = mem(.80, .955, r) * (1 - mem(.985, 1.12, r + .05 * (nh(X * 1.1, Z * 1.1) - .5)));
    const h = .02 + mem(.45, .8, r) * .16 * b * (1 - mem(1.03, 1.14, r)) + dinh * (.10 + .62 * kh + .28 * b * b); p.push(x, r0 === 1.15 ? -.05 : h, z); } });
  for (let j = 0; j < rs.length - 1; j++) for (let i = 0; i < NG; i++) { const a = j * (NG + 1) + i, b = a + 1, c = a + NG + 1, d = c + 1; if (bam_(i, j) > .5) id.push(a, c, b, b, c, d); else id.push(a, c, d, a, d, b); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(id); return g;
}

export default {
  ten: 'Hố Đen Huyết Địa', moTa: 'Ném hạt đen vào giữa đám địch: đất nứt, thế giới chớp đảo màu, rồi huyết địa đỏ bùng lên.', tuDo: .95, het: 5.0, tam: 15, khung: [.52],
  canh: { o: .8, xoay: 0, lech: [0, 0], a: [.100, .118, .185], b: [.100, .118, .185], ke: .75, van: 0, loang: 0, gan: 16, xa: 62, suong: [.036, .036, .080], sangO: [0, 0], sangTam: 1.12, sangBk: 17, sangRia: .42, troiDuoi: [.036, .036, .080], troiTren: [.012, .010, .035], hat: 1, bong: .1, quang: .36, nguong: .60, vien: .25, den: .55, denMau: [.8, .75, 1.2] },
  mau: { video: 'V04', t0: 102.7, dai: [0, 6.9], che: [[0, 0, 1, .09], [0, .905, 1, 1], [0, .855, .14, .92]], dich: [], dich_: [0, 3.384], nguoi: [.05, .045, .08], canh: { sangTam: .98, lech: [0, .32], vien: .1 }, may: () => ({ p: [0, 11.48, 9.424], n: [0, 11.48 - 10 * Math.sin(.8889), 9.424 - 10 * Math.cos(.8889)], fov: 60.94 }) },
  dung(san) {
    const { kho, scene } = san, { V, S, kep, tron, ra, hat, vet } = kho, U = v => ({ value: v }), P = V(), Q = V(), A = V(), B = V(), goc = new T.Group(); scene.add(goc);
    const luoi = (g, m, thu, cha = goc) => { const o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = thu; cha.add(o); return o; };

    // ---- Đĩa đất và rìa đá
    const uM = { N: U(kho.N), t: U(0), mot: U(0), loa: U(0), tim: U(0), huyet: U(0), than: U(0), hien: U(1), doc: U(new T.Vector2(0, 1)), nen: kho.nen, k: U(1), tamS: U(0) };
    const mam = luoi(hinhMam(), new T.ShaderMaterial({ ...PM, depthWrite: true, uniforms: uM, vertexShader: DINH + 'void main(){vL=position;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader: DINH + `uniform sampler2D N;uniform float t,mot,loa,tim,huyet,than,hien,nen,k,tamS;uniform vec2 doc;
      void main(){vec2 p=vL.xz,m=p*${R2}*k;float r=length(p),g=atan(p.x,p.y)/6.2832;vec2 d=p/max(r,.001);float n1=texture2D(N,m*.11).r,n2=texture2D(N,m*.31+.4).g,n3=texture2D(N,m*.9).b,n4=texture2D(N,m*.55+.2).a;
        float ri=1.12+.10*(n1-.5)+.12*(n4-.5)-(1.-hien)*1.3;float a=smoothstep(ri,ri-.02,r);if(a<.02)discard;
        vec3 px=dFdx(vW),py=dFdy(vW),n=normalize(cross(px,py));if(n.y<0.)n=-n;float cao=texture2D(N,m*.42).g*.6+texture2D(N,m*1.1).r*.45+n3*.12;vec3 r1=cross(py,n),r2=cross(n,px);float dt=dot(px,r1);vec3 gd=sign(dt)*(dFdx(cao)*r1+dFdy(cao)*r2);n=normalize((abs(dt)+1e-9)*n-.16*gd);
        float ke=smoothstep(.45,.9,n2),da=.35+.8*n4*n4+.35*n3-.4*ke;da=max(da,.05);float bat=max(0.,dot(n,normalize(vec3(.35,.8,-.3))));vec3 nguoiC=vec3(.075,.078,.095)*da*(.25+bat)*nen;
        float vr=smoothstep(.62,.9,r)*(1.-smoothstep(1.0,1.12,r));vec3 c=nguoiC;
        // hai trục vệt nhoè theo hướng nhìn: đất rung bần bật
        vec2 q=vec2(dot(m,vec2(doc.y,-doc.x)),dot(m,doc));
        if(mot>.003){float mo=texture2D(N,m*.16+vec2(t*.02,0.)).r,ho=smoothstep(.50,.80,mo*.6+n4*.45+.22*r*r);vec3 e=vec3(.085,.020,.045)*(.5+n4)+vec3(.20,.045,.030)*smoothstep(.35,.8,mo)*smoothstep(.2,.85,r)+vec3(.75,.24,.09)*pow(ho,2.5)*smoothstep(.55,.9,r)*smoothstep(1.05,.93,r)*.8+vec3(.20,.02,.11)*smoothstep(.25,.0,abs(p.y*doc.y-.55))*.5*mo;
          float so=texture2D(N,d*.35+r*.12-t*.03).g,s2=texture2D(N,d*.8-r*.25).r;e+=vec3(.62,.40,.80)*smoothstep(.46,.10,r+.22*(1.-so))*smoothstep(.25,.75,so*.7+s2*.5)*1.1*(1.-tamS)+vec3(.8,.35,.95)*exp(-r*r*(90.+60.*tamS));
          float ma=.935+.05*(texture2D(N,vec2(g*9.,.3)).r-.5)+.035*(texture2D(N,vec2(g*31.,.7)).g-.5),x=abs(r-ma),va=smoothstep(.030,.004,x),v2=exp(-x*x*420.)*(.35+.9*n3);e+=vec3(1.6,1.0,.85)*va*(.5+1.*texture2D(N,vec2(g*14.,t*.4)).r)+vec3(1.15,.22,.20)*v2*.9;c=mix(c,e+nguoiC*step(ma,r)*2.,mot);}
        if(loa>.003){float v=texture2D(N,vec2(g*7.,r*.9-t*1.4)).r,w=texture2D(N,vec2(g*21.,r*.5-t*2.)).g;float x=smoothstep(.45,.85,r)*smoothstep(1.12,.9,r+.12*w);c+=(vec3(1.3,.36,.40)*(.35+v)*smoothstep(1.1,.8,r)*.8+vec3(2.4,1.7,1.35)*x*smoothstep(.30,.62,v*.6+w*.5+.25*loa))*loa;}
        if(tim>.003){vec3 l=vec3(0.,.9,0.)-vec3(m.x,vL.y,m.y);float L=length(l);l/=L;float s=max(0.,dot(n,l)*.85+.15);vec3 e=vec3(1.55,.22,1.75)*s*exp(-r*r*2.6)*(.55+.55*da)+vec3(.75,.03,.16)*(.25+.9*s)*(.35+.8*da)*smoothstep(.15,1.,r)*.95;e+=vec3(1.1,.55,1.3)*exp(-r*r*34.);c=mix(c,e,tim);}
        if(huyet>.003){vec2 z=vec2(q.x*.55,q.y*.17-t*.9);float w1=texture2D(N,z*.55).r,w2=texture2D(N,vec2(q.x*1.25,q.y*.24+t*1.7)).g,w3=texture2D(N,vec2(q.x*2.6,q.y*.55-t*2.3)).b,x=w1*.45+w2*.35+w3*.30;
          float su=smoothstep(.62,.30,r+.18*(n1-.5));vec3 e=mix(vec3(.10,.004,.016),vec3(.52,.018,.045),smoothstep(.30,.60,x));e=mix(e,vec3(.95,.20,.20),smoothstep(.60,.82,x)*(.35+.65*smoothstep(.3,.95,r)));e*=mix(1.,.55+.75*n4,.6);
          float kh=texture2D(N,m*.075+vec2(t*.05,-t*.03)).r,k2=texture2D(N,m*.19-vec2(t*.04,0.)).a;vec3 f=mix(vec3(.30,.012,.035),vec3(.62,.13,.17),smoothstep(.35,.75,kh*.6+k2*.45));e=mix(e,f*(.8+.4*w2),su*.72);
          float xx=smoothstep(.80,1.0,r+.10*(w1-.5));e+=vec3(1.25,.50,.45)*xx*smoothstep(.42,.75,x+.10)*1.0+vec3(.7,.05,.06)*xx*.5;c=mix(c,e,huyet);}
        if(than>.003){float gx=g*TAU_;float a1=texture2D(N,vec2(g*3.,r*.34+.13)).g,a2=texture2D(N,vec2(g*7.,r*.9+.4)).g,a3=texture2D(N,m*.33+.6).g;float nut=smoothstep(.70,.93,a1)*smoothstep(.30,.75,r)*.9+smoothstep(.72,.95,a2)*smoothstep(.62,.88,r)*.8+smoothstep(.76,.97,a3)*smoothstep(.5,.9,r);
          float ma=.90+.05*(texture2D(N,vec2(g*7.,.3)).r-.5),va=smoothstep(.045,.0,abs(r-ma))*smoothstep(.45,.75,texture2D(N,vec2(g*9.,r*.8)).r+.25*n3);nut=(nut+va)*smoothstep(1.04,.95,r)*smoothstep(.34,.62,n1+.28*(a2-.3));
          vec3 e=nguoiC*mix(.10,1.,smoothstep(.25,.8,r))*.62;e+=vec3(.80,.17,.05)*smoothstep(.10,.5,nut)*(.35+n3)+vec3(1.05,.62,.36)*smoothstep(.55,1.05,nut);c=mix(c,nguoiC*.7,min(1.,than*2.));c=mix(c,e,min(1.,than));}
        gl_FragColor=vec4(max(c,0.)*a,a);}`.replaceAll('TAU_', '6.2832') })), 3);

    // ---- Màn khói plasma: mặt cong hở, chỉ vẽ mặt trong nên xoay góc nào cũng thấy lòng phễu
    const hM = new T.CylinderGeometry(1, 1, 1, 96, 14, true).translate(0, .5, 0);
    const man = (hg, thu, ria = 0) => { const u = { N: U(kho.N), t: U(0), g0: U(hg), R: U(3), k: U(0), cong: U(0), cao: U(9), manh: U(1), tan: U(0), nhanh: U(1), mA: U(V()), mB: U(V()), mC: U(V()), mD: U(V()), loang: U(0), dam: U(.6), chan: U(1), ria: U(ria) };
      const o = luoi(hM, new T.ShaderMaterial({ ...PM, side: ria ? T.DoubleSide : T.BackSide, uniforms: u, vertexShader: DINH + 'uniform float R,k,cong,cao;varying float y;void main(){vUv=uv;y=position.y;float h=y*cao,r=R+k*h+cong*h*h;vec3 p=vec3(position.x*r,h,position.z*r);vL=p;vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*vec3(position.x,-k,position.z));gl_Position=projectionMatrix*viewMatrix*w;}',
        fragmentShader: DINH + `varying float y;uniform sampler2D N;uniform float t,g0,cao,manh,tan,nhanh,loang,dam,chan,ria;uniform vec3 mA,mB,mC,mD;
        void main(){float g=vUv.x,h=y*cao,s=t*nhanh;vec2 E=normalize(cameraPosition.xz-vW.xz);float F=abs(dot(normalize(vN.xz),E));
          if(ria>.5){float a=texture2D(N,vec2(g*5.+g0,h*.035-s*.35)).g,b=texture2D(N,vec2(g*23.+g0,h*.05-s*.6)).r;float m=pow(1.-F,5.)*smoothstep(.52,.80,a*.6+b*.5)*smoothstep(1.,.75,y)*smoothstep(0.,.03,y);gl_FragColor=vec4(mix(mB,mC,b)*m*manh,m*.3*manh);return;}
          vec2 w=(texture2D(N,vec2(g*3.+g0,h*.055-s*.22)).ra-.5);float f1=texture2D(N,vec2(g*4.+g0+w.x*.16,h*.030-s*.30+w.y*.10)).r,f2=texture2D(N,vec2(g*11.+g0*1.7+w.y*.30,h*.038-s*.50)).g,f3=texture2D(N,vec2(g*29.+g0+w.x*.45,h*.045-s*.85)).r,f4=texture2D(N,vec2(g*9.+w.y*.4,h*.16-s*.6+g0)).a;
          float d=f1*.62+f2*.20+f3*.22+f4*.16;float e=mix(.36,.74,pow(y,.8))+tan;float m=smoothstep(e-.10,e+.22,d+chan*.45*exp(-h*1.1));m*=smoothstep(1.,.62,y);
          float sg=smoothstep(e+.02,e+.34,d);vec3 c=mix(mA,mB,smoothstep(.0,.55,m));c=mix(c,mC,smoothstep(.15,.85,sg));
          float hu=texture2D(N,vec2(g*2.+g0*.7+.35,h*.012-s*.05)).r,h2=texture2D(N,vec2(g*3.+g0*.4,h*.02-s*.10+.5)).a;c=mix(c,mD*(.45+.9*sg)*(.6+.8*f3),loang*smoothstep(.50,.68,hu));c=mix(c,vec3(1.25,.34,.05)*(.5+.8*sg),loang*smoothstep(.54,.70,h2)*(1.-smoothstep(.46,.6,hu)));
          float ch=exp(-h*1.7)*chan;c+=mC*ch*.55*(.3+f3+f4);float S_=smoothstep(.10,.80,F);c*=mix(vec3(.34,.16,.20),vec3(1.),S_);m*=mix(.75,1.,S_);
          gl_FragColor=vec4(c*m*manh,m*dam*min(1.,manh));}` }), thu); o.frustumCulled = false; return o; };
    const MAN = [man(.13, 8), man(.57, 9), man(.81, 10)], RIA = man(.31, 11, 1);

    // ---- Đá bay
    const NDA = 230, gD = new T.IcosahedronGeometry(1, 0); { const a = gD.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), k = .62 + .6 * nh(x * 2.3 + 9, y * 2.1 + z * 3.3); a.setXYZ(i, x * k * 1.15, y * k * .62, z * k * .9); } }
    const uD = { N: U(kho.N), nen: kho.nen }, iM = new T.InstancedBufferAttribute(new Float32Array(NDA * 3), 3), da = new T.InstancedMesh(gD, new T.ShaderMaterial({ uniforms: uD, vertexShader: DINH + 'attribute vec3 iM;varying vec3 vM;void main(){vL=position;vM=iM;vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader: DINH + 'varying vec3 vM;uniform sampler2D N;uniform float nen;void main(){vec3 n=normalize(cross(dFdx(vW),dFdy(vW)));float a=texture2D(N,vL.xy*.5+vL.z*.4).g,b=texture2D(N,vL.xz*.9).b;float l=max(0.,dot(n,normalize(vec3(.4,.8,.2))));gl_FragColor=vec4(vec3(.055,.056,.072)*(.3+l)*(.6+.8*b)*nen+vM*(.30+.7*max(0.,-n.y*.6+.4))*(.35+1.5*a*a),1.);}' }), NDA); gD.setAttribute('iM', iM); da.frustumCulled = false; da.renderOrder = 6; goc.add(da);
    let nD = 0; const m4 = new T.Matrix4(), q4 = new T.Quaternion(), eu = new T.Euler(), s3 = V(); const vien = (x, y, z, s, a, b, m, k) => { if (nD >= NDA || s < .004) return; m4.compose(P.set(x, y, z), q4.setFromEuler(eu.set(a, b, a * .7)), s3.setScalar(s)); da.setMatrixAt(nD, m4); iM.setXYZ(nD++, m.x * k, m.y * k, m.z * k); };

    // ---- Dây: dải nhìn về máy có độ che riêng, để vẽ được sét đen
    const ND = 700, gS = new T.InstancedBufferGeometry(); gS.setAttribute('position', new T.Float32BufferAttribute([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0], 3)); gS.setIndex([0, 1, 2, 0, 2, 3]); const mk = (t, k) => { const a = new T.InstancedBufferAttribute(new Float32Array(ND * k), k).setUsage(T.DynamicDrawUsage); gS.setAttribute(t, a); return a; }, sA = mk('iA', 3), sB = mk('iB', 3), sC = mk('iC', 4), sW = mk('iW', 1); let nS = 0;
    luoi(gS, new T.ShaderMaterial({ ...PM, vertexShader: 'attribute vec3 iA,iB;attribute vec4 iC;attribute float iW;varying vec2 q;varying vec4 c;void main(){q=position.xy;c=iC;vec4 a=viewMatrix*vec4(iA,1.),b=viewMatrix*vec4(iB,1.);if(a.z>-.2||b.z>-.2){gl_Position=vec4(2.,2.,2.,1.);return;}vec4 v=mix(a,b,q.x);v.xyz+=normalize(cross(b.xyz-a.xyz,v.xyz))*q.y*max(iW,-v.z*.0010);gl_Position=projectionMatrix*v;}', fragmentShader: 'varying vec2 q;varying vec4 c;void main(){float y=abs(q.y),k=smoothstep(1.,.35,y);gl_FragColor=vec4(c.rgb*k*abs(c.a),c.a>0.?k*c.a:0.);}' }), 13);
    const doan = (a, b, w, m, al) => { if (nS >= ND) return; sA.setXYZ(nS, a.x, a.y, a.z); sB.setXYZ(nS, b.x, b.y, b.z); sC.setXYZW(nS, m.x, m.y, m.z, al); sW.setX(nS++, w); };
    const D = V(), X = V(), Y = V(), DEN = V(.02, 0, .008);
    /** Sét gãy khúc từ a tới b (toạ độ thế giới). den: lõi đen viền màu; ngược lại lõi sáng. */
    function set(a, b, hg, w, mau, mo, { den = 0, lech = .10, khuc = 20, nhanh = 2 } = {}) { if (mo <= .02) return; D.copy(b).sub(a); const l = D.length(); X.set(-D.z, 0, D.x); if (X.lengthSq() < .01) X.set(1, 0, 0); X.normalize(); Y.crossVectors(D, X).normalize(); let u = a.clone(); const f = i => { const k = i / khuc, e = l * lech * Math.pow(Math.sin(PI * k), .5), n = (q, h) => nh(i * q + h, hg * 3.1) - .5; return a.clone().addScaledVector(D, k).addScaledVector(X, e * (n(.33, 1) * 1.6 + n(1.1, 5) * .9)).addScaledVector(Y, e * (n(.4, 9) * 1.2 + n(1.3, 3) * .6)); };
      const ve = (p, q, w, mo) => { if (den) { doan(p, q, w * 2.6, mau, -.55 * mo); doan(p, q, w * 1.25, DEN, mo); } else { doan(p, q, w * 4, mau, -.22 * mo); doan(p, q, w * 1.4, mau, -.9 * mo); doan(p, q, w * .6, D2.set(1, .9, 1), -.9 * mo); } };
      for (let i = 1; i <= khuc; i++) { const v = f(i); Q.copy(v).sub(u).multiplyScalar(.04); ve(u.clone().sub(Q), v.clone().add(Q), w * (den ? .55 + .9 * bam_(i, hg) : 1 - .4 * i / khuc), mo); if (bam_(i, hg + 2) < nhanh / khuc) { let p = v.clone(); const dx = V(bam_(i, hg + 3) - .5, (bam_(i, hg + 4) - .3) * (den ? 1.2 : .6), bam_(i, hg + 5) - .5).multiplyScalar(l * .12); for (let j = 1; j < 5; j++) { const q = p.clone().add(dx); q.x += (bam_(i + j, hg + 6) - .5) * l * .05; q.y += (bam_(i + j, hg + 7) - .5) * l * .05; ve(p, q, w * (.6 - .1 * j), mo * .8); p = q; } } u = v; } }
    const D2 = V();

    // ---- Hố đen
    const uH = { doi: U(1), rong: U(0) }, ho = luoi(new T.SphereGeometry(1, 40, 28), new T.ShaderMaterial({ uniforms: uH, vertexShader: DINH + 'void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: DINH + 'uniform float doi;void main(){float d=abs(dot(normalize(vN),normalize(cameraPosition-vW)));gl_FragColor=vec4(vec3(.85,.35,1.1)*smoothstep(.34,.05,d)*doi,1.);}' }), 14);

    // ---- Vệt linh khí tím trôi sát đất, của bầu không khí
    const uK = { N: U(kho.N), t: U(0), m: U(1) }, khi = luoi(kho.NAM, new T.ShaderMaterial({ ...PM, uniforms: uK, vertexShader: DINH + 'void main(){vL=position;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: DINH + `uniform sampler2D N;uniform float t,m;void main(){vec2 p=vL.xz*26.;float r=length(p*vec2(1.,1.15));vec2 d=p/max(r,.1);float g=atan(d.x,d.y)/6.2832,a=texture2D(N,vec2(g*3.+r*.012,r*.055+t*.03)).g,b=texture2D(N,vec2(g*5.-r*.02,r*.035-t*.02+.4)).r;float k=smoothstep(.60,.95,a*.75+b*.4)*smoothstep(7.,11.,r)*smoothstep(26.,17.,r),q=smoothstep(.45,.8,b)*smoothstep(7.,12.,r)*smoothstep(26.,16.,r);gl_FragColor=vec4((vec3(.17,.07,.42)*k+vec3(.030,.010,.090)*q)*m,0.);}` }), 1); khi.scale.set(26, 1, 26); khi.position.y = .05;

    // ---- Đảo ngưỡng: vẽ lại cả cảnh vào một bản, rồi phủ tấm này lên màn
    let bRT = null; const uF = { m: U(null), N: U(kho.N), kieu: U(0), ng: U(.4), do_: U(0), tam: U(new T.Vector2(.5, .5)), ti: U(16 / 9), choi: U(0), hat: U(0) };
    const phu = luoi(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: uF, vertexShader: 'varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `varying vec2 v;uniform sampler2D m,N;uniform float kieu,ng,do_,ti,choi,hat;uniform vec2 tam;
      void main(){vec3 c=min(texture2D(m,v).rgb,3.);vec2 d=(v-tam)*vec2(ti,1.);float r=length(d),g=atan(d.y,d.x)/6.2832,l=max(c.r*.8,max(c.g,c.b*.9))+.05*(texture2D(N,vec2(g*24.,hat)).r-.5)*step(1.5,kieu)+.03*(texture2D(N,vec2(g*70.,hat)).b-.5)*step(1.5,kieu);float s=smoothstep(ng-.012,ng+.012,l);vec3 o;float a=1.;
        if(kieu<1.5)o=vec3(1.-s)*3.;else if(kieu<2.5)o=vec3(s)*3.;else if(kieu<3.5)o=vec3(s)*mix(3.,.06,smoothstep(.62,1.25,l));else if(kieu<4.5)o=mix(vec3(3.),vec3(.42,.10,.13)*(.75+.6*l),s);
        else{float b=max(c.r,max(c.g,c.b)),k=smoothstep(ng-.05,ng+.02,l);vec3 e=vec3(min(c.r,1.)*.86-.12*c.g,min(c.g,1.)*.80+.05,min(c.b,1.)*.72+.04);e=mix(e*vec3(.30,.36,.36),e,do_);o=mix(vec3(3.),e,k);}
        if(choi>.5){a=smoothstep(.62,.20,r)*.86;o=min(o,vec3(.95));}gl_FragColor=vec4(o,a);}` }), 1000, scene); phu.visible = false;
    phu.onBeforeRender = rd => { const c = rd.getRenderTarget(); if (!c || c === bRT) return; if (!bRT || bRT.width !== c.width || bRT.height !== c.height) { bRT?.dispose(); bRT = new T.WebGLRenderTarget(c.width, c.height, { type: T.HalfFloatType, samples: 4 }); } phu.visible = false; rd.setRenderTarget(bRT); rd.render(scene, san.camera); rd.setRenderTarget(c); phu.visible = true; uF.m.value = bRT.texture; uF.ti.value = c.width / c.height; };

    let uSan = null; scene.traverse(o => { if (o.material?.uniforms?.sangO) uSan = o.material.uniforms; });
    const canh = this.canh, QUANG = canh.quang, hq = kho.hq; let dangVe = false;
    const an = () => { goc.visible = phu.visible = false; if (dangVe) { dangVe = false; hq.quang.value = QUANG; if (uSan) uSan.sangTam.value = canh.sangTam; } };
    /** Giờ chơi sang giờ mẫu: giữ đủ các nhịp nhưng dồn phần chờ. */
    const gio = t => t < .5 ? t : t < 1.18 ? .5 + (t - .5) * 2.05 : t < 1.24 ? 2.30 : t < 1.34 ? 2.62 + (t - 1.24) : 2.93 + (t - 1.34) * 1.1;
    const HONG = [V(.16, .015, .085), V(.62, .085, .33), V(1.0, .46, .62), V(1, .6, .8)], DO = [V(.20, .006, .018), V(.86, .045, .045), V(1.05, .50, .52), V(.62, .50, .68)];
    const mau3 = (u, a) => { u.mA.value.copy(a[0]); u.mB.value.copy(a[1]); u.mC.value.copy(a[2]); u.mD.value.copy(a[3]); };
    const W = (x, y, z, o = V()) => o.set(x, y, z).applyMatrix4(goc.matrixWorld);

    return { an,
      bam(c) { if (c.mau) return; for (const e of san.dich) { const r = Math.hypot(e.x - c.tx, e.z - c.tz); if (r > 6) continue; const g = r < .4 ? c.og : Math.atan2(e.x - c.tx, e.z - c.tz); san.trung(e, { choang: c.luc + .52 + r * .02, hut: r > 1.6 ? { t: c.luc + .60, x: c.tx, z: c.tz } : undefined, hat: c.luc + 1.34 + r * .015, goc: g, xa: 3.4, cao: 1.8, mau: V(1.2, .12, .14), chop: [c.luc + .55, c.luc + 1.34, c.luc + 1.7] }); } },
      may: t => ({ xa: 3.6 * S(.35, .9, t) * (1 - S(3.9, 4.9, t)), cao: 1.4 * S(.35, .9, t) * (1 - S(3.9, 4.9, t)), toi: 2.6 * S(.4, .9, t) * (1 - S(3.9, 4.9, t)) }),
      nguoi(t, c) { if (c.mau) return { ps: { cui: .05, vaiP: [-.3, .2, 0], khuyuP: .6, vaiT: [-.25, .2, 0], khuyuT: .5 } };
        const k = S(0, .15, t), n = S(.17, .27, t), g = S(1.0, 1.25, t), d = 1 - S(.7, .95, t); return { y: 0, z: .35 * n * d, ps: { y: -.10 * n * d, cui: tron(tron(0, -.25, k), .42, n) * d + .05, van: tron(tron(0, .6, k), -.55, n) * d, vaiP: [tron(tron(-.2, -2.5, k), -1.45, n) * d - .2 * (1 - d), .2, 0], khuyuP: tron(tron(.4, 1.5, k), .08, n), vaiT: [tron(-.3, .5, n) * d - .2, .35, 0], khuyuT: .7, duiP: -.45 * n * d, goiP: .5 * n * d, duiT: .4 * n * d, goiT: .3 * n * d } }; },
      ve(t, c) {
        dangVe = true; const b = c.mau ? t : gio(t), co = c.mau ? 1 : .86; goc.visible = true; goc.position.set(c.tx, 0, c.tz); goc.rotation.y = c.og; goc.scale.setScalar(co); goc.updateMatrixWorld(true); nD = nS = 0;
        const hai = b >= 2.72, het = c.mau ? 1 : 1 - S(4.35, 4.95, t), cam = san.camera.position; uK.t.value = t;
        // ---- nhịp chung
        const r1 = 1.15 + (R1 - 1.15) * (1 - Math.exp(-(b - .5) * 8.5)), lan = 1 - Math.exp(-Math.max(0, b - 2.70) * 26), r2 = tron(3.9, R2, lan), R = hai ? r2 : b > 2.14 ? 3.95 : r1;
        const huyet = S(2.70, 2.73, b) * (1 - S(5.52, 5.66, b)), no1 = Math.exp(-Math.max(0, b - .5) * 9), no2 = Math.exp(-Math.max(0, b - 2.9) * 3), tan2 = S(4.6, 5.6, b);
        if (uSan) uSan.sangTam.value = (c.mau ? .98 : canh.sangTam) * (1 - .45 * S(2.6, 2.9, b) * (c.mau ? 1 : 1 - S(4.2, 5, t)));
        // ---- đĩa đất
        mam.visible = b > .5; mam.scale.set(R, hai ? 1 : b > 2.14 ? .9 : .62 * S(.52, .75, b), R); uM.t.value = b; uM.k.value = R / R2; uM.mot.value = (1 - S(2.13, 2.15, b)) * S(.6, .8, b); uM.loa.value = b < 2 ? (b < .5 ? 0 : 1.25 * Math.exp(-Math.max(0, b - .58) * 5.5)) : 0; uM.tim.value = S(2.13, 2.15, b) * (1 - S(2.70, 2.73, b)); uM.huyet.value = huyet * (1 - .35 * tan2); uM.than.value = S(5.48, 5.62, b) * (.86 + .1 * Math.sin(b * 5)); uM.hien.value = het; uM.tamS.value = S(1.55, 1.9, b);
        uM.doc.value.set(cam.x - c.tx, cam.z - c.tz).normalize().rotateAround({ x: 0, y: 0 }, c.og);
        // ---- màn khói
        const m1 = b > .5 && b < 2.14 ? S(.5, .53, b) * tron(1.35, .62, S(.75, 1.7, b)) : 0, m2 = hai ? S(2.71, 2.74, b) * (1 - S(5.56, 5.68, b)) * tron(1.12, .62, tan2) : 0;
        MAN.forEach((o, i) => { const u = o.material.uniforms, m = m1 || m2; o.visible = m > .01; if (!o.visible) return; mau3(u, m1 ? HONG : DO); u.t.value = b; u.manh.value = m * [1, .72, .55][i]; u.R.value = R * [.99, .93, 1.06][i]; u.cao.value = m1 ? [10, 7.5, 11][i] * S(.42, .56, b) : [11, 9, 12][i] * S(2.60, 2.76, b); u.k.value = m1 ? [0, .02, .03][i] : [.05, .12, .22][i]; u.cong.value = m1 ? 0 : .004; u.nhanh.value = m1 ? 1 : 1.25; u.tan.value = m1 ? [.02, .10, .10][i] + .10 * S(.8, 1.9, b) - .22 * no1 : [-.05, .04, .04][i] - .10 * no2 + .16 * tan2; u.loang.value = m1 ? 0 : .85 * (1 - .5 * tan2); u.dam.value = m1 ? .55 : .80; u.chan.value = m1 ? 1.1 : 1; });
        { const u = RIA.material.uniforms, m = m1 || m2; RIA.visible = m > .01 && (m1 ? b > .75 : 1); mau3(u, m1 ? [HONG[0], V(.8, .16, .16), V(1.1, .55, .45), HONG[3]] : [DO[0], V(1, .10, .10), V(1.1, .6, .5), DO[3]]); u.t.value = b; u.manh.value = m1 ? 1.6 : 1.8 * m; u.R.value = R * 1.05; u.cao.value = m1 ? 10 : 12; u.k.value = m1 ? .02 : .12; u.nhanh.value = 1.2; }

        // ---- hố đen: bay tới, treo thấp, thở; phình to và lộn trong nhịp đảo màu
        const bay = c.mau ? 1 : S(.24, .5, t), lon = b > 2.15 && b < 2.62; let hx = 0, hy = .36, hz = 0, hr = .235 * (1 + .06 * Math.sin(b * 11)); if (!c.mau) { hy = tron(1.5, .36, bay) + 1.6 * 4 * bay * (1 - bay) * .5; hz = -(c.xa / co) * (1 - bay) + .5 * (1 - bay); hr *= tron(.45, 1, S(.05, .5, t)); }
        if (b < .5) hr *= .9 + .5 * Math.exp(-(((b - .15) / .09) ** 2)); if (b > 1.92 && b < 2.15) hr = .30; if (b >= 2.62 && b < 2.72) hr = .46; if (b >= 2.72) hr = b < 2.76 ? .62 : .20 * (1 + .1 * Math.sin(b * 23)) * (1 - S(4.0, 4.7, b));
        ho.visible = b < 5.3 && hr > .02 && (c.mau || t > .04); ho.position.set(hx, hy, hz); ho.rotation.set(0, 0, 0); uH.doi.value = b < 1.9 ? .7 : .25;
        if (lon) { const q = b < 2.24 ? [.66, 1.35, -.38] : b < 2.34 ? [.82, .92, .3] : b < 2.42 ? [1.42, 1.38, 0] : [1.14, 1.02, .5]; ho.position.set(0, .5, 0); if (b >= 2.45) { q[0] = .68; q[1] = .66; } ho.quaternion.copy(san.camera.quaternion).premultiply(q4.setFromEuler(eu.set(0, -c.og, 0))); q4.setFromEuler(eu.set(0, 0, q[2])); ho.quaternion.multiply(q4); ho.scale.set(q[0], q[1], .5); uH.doi.value = 0; } else ho.scale.setScalar(hr);
        const TAMH = W(hx, hy, hz, V());
        if (b < .5) { const g = c.mau ? tron(1.25, .75, S(.0, .25, b)) + .35 * Math.exp(-(((b - .3) / .05) ** 2)) : .5 + .5 * bay; hat(TAMH, 1.15 * g * co, V(.85, .30, .95), .75, 1); hat(TAMH, .62 * g * co, V(1, .8, 1.1), .8, 1); san.sang(TAMH.x, TAMH.y + .25, TAMH.z + .1, V(1, .30, 1.15), 6.5 * g, 1.15 * co); const l = Math.exp(-(((b - .3) / .035) ** 2)); if (l > .02) for (const s of [-1, 1]) { A.set(s, 0, 0).applyQuaternion(san.camera.quaternion); vet(P.copy(TAMH), Q.copy(TAMH).addScaledVector(A, 2.3 * co), .035, V(.6, .7, 1.3), 1.2 * l, 2); hat(TAMH, .8, V(1, 1, 1.2), .5 * l, 1); } }
        // ---- nổ đất lần một
        if (b > .5 && b < 2.14) { const e = b - .5; hat(W(0, .3, 0), (2.2 + 5 * no1) * co, V(1.0, .42, .16), .75 * no1, 1); san.sang(c.tx, 1.4, c.tz, V(1, .40, .22), 9 * no1, 4.5); san.sang(c.tx, .9, c.tz, V(1, .10, .30), 1.6 * (1 - S(.6, 1.6, b)) + .35, 4.2 * co);
          for (let i = 0; i < 120; i++) { const g = bam_(i, 1) * TAU, L = .28 + .5 * bam_(i, 2), u = e - .03 * bam_(i, 3); if (u < 0 || u > L) continue; const v = 1 + 3.2 * bam_(i, 4), f = (x, o) => { const r = r1 * (.80 + .15 * bam_(i, 5)) + v * (1 - Math.exp(-x * 5)) * .55; return W(r * Math.sin(g), .12 + 2.6 * bam_(i, 6) * x * (1 - x / L * .75), r * Math.cos(g), o); }; vet(f(Math.max(0, u - .06), A), f(u, B), .032, V(1.5, .85, .62), 1.7 * (1 - u / L), 2); }
          if (b < .72) for (let i = 0; i < 54; i++) { const g = (i + bam_(i, 21)) / 54 * TAU, l = (.35 + .9 * bam_(i, 22)) * S(.5, .56, b) * (1 - S(.6, .72, b)); W(r1 * .8 * Math.sin(g), .1, r1 * .8 * Math.cos(g), A); W((r1 + l) * Math.sin(g), .15 + l * .5, (r1 + l) * Math.cos(g), B); vet(A, B, .10, V(1.6, .75, .45), 1.5); }
          if (b > .8) for (let i = 0; i < 70; i++) { const u = (b * (.5 + .4 * bam_(i, 31)) + bam_(i, 32)) % 1, g = bam_(i, 33) * TAU, r = (.35 + .58 * Math.sqrt(bam_(i, 34))) * r1 + .3 * u, w = g + .5; W(r * Math.sin(g), .10 + .3 * u, r * Math.cos(g), A); W((r + .13) * Math.sin(g + .03), .16 + .3 * u, (r + .13) * Math.cos(g + .03), B); vet(A, B, .018, V(1.4, .62, .32), 1.1 * Math.sin(u * PI), 2); }
          for (let i = 0; i < 60; i++) { const g = bam_(i, 41) * TAU, u = Math.max(0, e - .03), r = r1 * (.98 + .10 * bam_(i, 42)) + (.2 + 1.5 * bam_(i, 43) ** 2) * (1 - Math.exp(-u * 3.4)), s = (.09 + .20 * bam_(i, 44) ** 2) * S(0, .06, u), y = .1 + (.35 + 1.1 * bam_(i, 45)) * (1 - Math.exp(-u * 3)) - .35 * u * bam_(i, 47); vien(r * Math.sin(g), Math.max(.05, y), r * Math.cos(g), s, u * 2 * (bam_(i, 46) - .5) + i, i * 2.1 + u, V(1.1, .16, .16), .06 + 1.5 * Math.exp(-u * 4)); }
          for (let i = 0; i < 80; i++) { const g = bam_(i, 51) * TAU, sau = Math.cos(g) < 0 ? 1 : .35, r = r1 * (.94 + .09 * bam_(i, 52)), y = sau * (.15 + .85 * bam_(i, 53) ** 2) * S(.75, 1.05, b) * (1 + .1 * Math.sin(b * 3 + i)); vien(r * Math.sin(g), y, r * Math.cos(g), (.05 + .10 * bam_(i, 54)) * S(.7, .9, b), i + b * .4, i * 1.3, V(1.2, .30, .30), .22); } }
        // ---- giữa hai nhịp: ánh tím và huyết trên nền đất
        if (b > 2.14 && b < 2.72) { const g = b < 2.24 ? .92 : b < 2.34 ? .80 : b < 2.41 ? 1.9 : b < 2.46 ? 1.0 : 1.0; san.sang(c.tx, 1.0, c.tz, V(1.1, .16, .95), 15 * g, 2.5 * co); san.sang(c.tx, 2.4, c.tz, V(1, .03, .16), 13 * g, 4.6 * co); hat(W(0, .4, 0), 1.9 * co, V(.85, .30, 1), .55, 1); }
        // ---- cột sáng trên hố
        if (b > 2.6 && b < 5.45) { const m = (b < 2.72 ? .8 : 1) * (1 - S(5.1, 5.45, b)), h = b < 2.72 ? 9 : 2.5 + .6 * Math.sin(b * 9); W(0, .4, 0, A); for (const [w, k] of [[.05, .5], [.022, 1.4]]) { let u = A.clone(); for (let i = 1; i <= 8; i++) { const v = W(0, .4 + h * i / 8, 0, V()); doan(u, v, w * (1.5 - i / 7) * co, V(1.05, .55, .95), -k * m * (1 - .10 * i)); u = v; } } }
        // ---- huyết địa
        if (huyet > .01) { const m = huyet * tron(1, .6, tan2); san.sang(c.tx, 2.2, c.tz, V(1, .03, .05), 4.5 * m, 6.4 * co); hat(TAMH, (1.0 + .1 * Math.sin(b * 31)) * co, V(1.0, .16, .95), .9 * huyet * (1 - S(3.4, 4.6, b)), 1); hat(TAMH, .5 * co, V(1.2, .8, 1), .9 * huyet, 1); hat(W(0, .25, 0), 2.3 * co, V(1.0, .22, .08), .62 * huyet * S(2.95, 3.5, b), 1);
          for (let i = 0; i < 9; i++) { const g = i * 2.4 + .3 * Math.sin(b * 2 + i), l = (.7 + 1.2 * bam_(i, 61)) * (.8 + .3 * Math.sin(b * 13 + i * 2)); vet(W(.1 * Math.sin(g), .25, .1 * Math.cos(g), A), W(l * Math.sin(g), .2, l * Math.cos(g), B), .10, V(.95, .26, .10), .5 * huyet, 1); }
          for (let i = 0; i < 90; i++) { const L = .5 + .6 * bam_(i, 71), u = ((b - 2.72) / L + bam_(i, 72)) % 1, n = Math.floor((b - 2.72) / L + bam_(i, 72)), g = bam_(i, n + 73) * TAU, r = r2 * (.86 + .22 * bam_(i, n + 74)), y = .2 + (1.2 + 3 * bam_(i, 75)) * u; W(r * Math.sin(g), y, r * Math.cos(g), A); W(r * 1.02 * Math.sin(g), y + .18 + .45 * bam_(i, 76), r * 1.02 * Math.cos(g), B); vet(A, B, .02, V(1.3, .62, .50), .95 * Math.sin(u * PI) * huyet, 2); }
          const no = b - 2.72; for (let i = 0; i < 120; i++) { const g = bam_(i, 81) * TAU, u = no, L = .7 + .9 * bam_(i, 82); if (u > L) continue; const r = (i & 1 ? r2 : r2 * .6 * bam_(i, 85)) + (1 + 4 * bam_(i, 83)) * u * (i & 1 ? 1 : .3), y = .2 + (3 + 5 * bam_(i, 84)) * u - 6 * u * u; vien(r * Math.sin(g), Math.max(.05, y), r * Math.cos(g), (.05 + .16 * bam_(i, 86) ** 2) * (1 - S(.7, 1, u / L)), i + u * 5, i * 2 + u * 4, V(1, .06, .06), .05); }
          for (let i = 0; i < 70; i++) { const u = no - .2 * bam_(i, 91); if (u < 0 || u > 1.6) continue; const g = bam_(i, 92) * TAU, r = r2 + (1 + 3.4 * bam_(i, 93)) * ra(u / 1.6) * 1.4; hat(W(r * Math.sin(g), .3 + 2 * bam_(i, 94) * u, r * Math.cos(g)), .035, V(1.4, 1.1, 1.1), 1.2 * (1 - u / 1.6)); }
          for (let i = 0; i < 90; i++) { const g = bam_(i, 55) * TAU, r = r2 * (.93 + .10 * bam_(i, 56)); vien(r * Math.sin(g), .15 + .6 * bam_(i, 57) + .15 * Math.sin(b * 6 + i), r * Math.cos(g), .05 + .12 * bam_(i, 58), i + b, i * 1.7, V(1.2, .20, .14), .30); }
          // sét đen trên vách sau, sét đỏ bò dọc mép phễu
          const n = Math.floor((b - 2.72) / .16), n2 = Math.floor((b - 2.72) / .22), gM = Math.atan2(cam.x - c.tx, cam.z - c.tz) - c.og + PI;
          for (let i = 0; i < 2; i++) { if (bam_(n2, i + 5) < .25) continue; const g = gM + (bam_(n2, i + 11) - .5) * .5, h = 7 + 2 * bam_(n2, i); set(W(r2 * .96 * Math.sin(g), .3, r2 * .96 * Math.cos(g)), W((r2 + .6) * Math.sin(g + .12 * (i - .5)), h, (r2 + .6) * Math.cos(g + .12 * (i - .5))), n2 * 7 + i * 3, .055, V(.9, .05, .06), huyet * .95, { den: 1, lech: .13 }); }
          for (let i = 0; i < 4; i++) { if (bam_(n, i + 25) < .3) continue; const s = i & 1 ? 1 : -1, g = gM + s * (1.25 + .5 * bam_(n, i + 31)), h = 4 + 4 * bam_(n, i + 33), k = 1.15 + .5 * bam_(n, i + 35); set(W(r2 * Math.sin(g), .2, r2 * Math.cos(g)), W(r2 * k * Math.sin(g + s * .1), h, r2 * k * Math.cos(g + s * .1)), n * 5 + i, .022, V(1.1, .16, .10), huyet * .8, { lech: .12 }); } }
        // ---- dư âm: than và mảnh đá lơ lửng rồi rơi
        if (b > 5.5) { const u = b - 5.5; for (let i = 0; i < 110; i++) { const g = bam_(i, 101) * TAU, r = R2 * (.95 + .12 * bam_(i, 102)) + 3.6 * bam_(i, 103) ** 1.6 * (1 - Math.exp(-(u + .12) * 5)), y = Math.max(.04, .3 + 2.2 * bam_(i, 104) * (1 - Math.exp(-(u + .1) * 4)) - .5 * u * u * (.4 + bam_(i, 107))); vien(r * Math.sin(g), y, r * Math.cos(g), (.04 + .13 * bam_(i, 105) ** 2) * het, i + u * .8, i * 1.9 + u, V(1, .2, .1), .02); }
          for (let i = 0; i < 40; i++) { const g = bam_(i, 111) * TAU, r = R2 * (.6 + .35 * bam_(i, 112)), v = (b * .5 + bam_(i, 113)) % 1; hat(W(r * Math.sin(g), .2 + 1.2 * v, r * Math.cos(g)), .022, V(1.3, .5, .2), .9 * Math.sin(v * PI) * het * S(5.5, 5.7, b)); } hat(W(0, .9, -R2 * .78), .9, V(.30, .12, .75), .35 * het, 1); }
        // ---- sét tím lác đác của bầu trời
        for (const [i, [t0, x, z, x2, z2, w]] of TIM.entries()) { const u = b - t0; if (u < 0 || u > .16 || b > 2 && b < 2.7) continue; const n = Math.floor(u / .05), a = W(x, .05, z), d = W(x2, 9, z2); set(d, a, i * 11 + n, .035 * w, V(.42, .14, 1.15), 1 - u * 3, { lech: .10, khuc: 26, nhanh: 3 }); set(d, a, i * 11 + n + 5, .018 * w, V(.5, .12, 1.0), .8 - u * 3, { lech: .16, khuc: 22, nhanh: 2 }); hat(a, 1.3 * w, V(.35, .12, 1), .8 * (1 - u * 5), 1); san.sang(a.x, .6, a.z, V(.4, .15, 1.2), 5 * w * (1 - u * 5), 1.6); }

        // ---- đảo màu
        const f = DAO.find(f => b >= f[0] && b < f[1]); phu.visible = !!f && (c.mau || t < 1.3);
        if (phu.visible) { const k = f[2]; uF.kieu.value = k; uF.choi.value = c.mau ? 0 : 1; uF.ng.value = [0, b > 2.4 ? .30 : .40, .34, .34, .30, .20][k]; uF.do_.value = S(2.755, 2.77, b); uF.hat.value = Math.floor(b * 25) * .137; P.copy(TAMH).project(san.camera); uF.tam.value.set(P.x * .5 + .5, P.y * .5 + .5); hq.quang.value = 0;
          if (k < 4 && b > 2.2) for (const [x, y, z, l, n] of b < 2.34 ? [[-3, 1, 0, 4, 0], [0, 2, -4.5, 5, 1], [-3.2, 2, -4.5, 5, 1]] : [[-2, .1, 3.6, 7, 0], [1.2, 2.2, -4.2, 4, 0], [1.2, 2.2, -4.2, 5, 1], [3.6, .1, 2.6, 4, 1], [3.6, .1, 2.6, 4, 0]]) { const o = W(x, y, z); for (const s of [-1, 1]) { A.set(n ? 0 : s, n ? s : 0, 0).applyQuaternion(san.camera.quaternion); B.copy(o).addScaledVector(A, l * (s > 0 ? 1 : .6)); doan(o, B, .05, V(1, .8, 1), -1); } } } else hq.quang.value = QUANG;

        // ---- rung, khựng, chìm sáng
        const r0 = b > .5 && b < 2 ? Math.exp(-(b - .5) * 6) : hai ? .7 * Math.exp(-(b - 2.72) * 3.5) + .10 * huyet : 0; san.rung.x += .16 * r0 * Math.sin(b * 74); san.rung.y += .20 * r0 * Math.cos(b * 63); if (b > .5 && b < 1) san.hau.mo = Math.max(san.hau.mo, .05 * no1); if (hai && !phu.visible) { san.hau.mo = Math.max(san.hau.mo, .05 * Math.exp(-(b - 2.72) * 4)); san.hau.sac = .0004 + .0012 * huyet; } if (!c.mau) san.toi = Math.max(san.toi, .55 * S(.45, .7, t) * (1 - S(3.9, 4.8, t)));
        da.count = nD; da.instanceMatrix.needsUpdate = iM.needsUpdate = true; gS.instanceCount = nS; sA.needsUpdate = sB.needsUpdate = sC.needsUpdate = sW.needsUpdate = true;
      } };
  } };
