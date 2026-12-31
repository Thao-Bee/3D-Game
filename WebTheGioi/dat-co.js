// Mặt đất và cỏ. Cỏ là các ngọn bám theo máy quay, tự lặp ô nên cả vùng chỉ tốn một lần vẽ mỗi lớp.
import * as T from 'three';
import { rng } from './nen.js';
import { H, N, NUA } from './dia-hinh.js';
import { vl, U } from './vat-lieu.js';
const vlDat = vl({ vs: 'void main(){vec4 p=modelMatrix*vec4(position,1.);vW=p.xyz;vN=vec3(0,1,0);vUv=uv;gl_Position=projectionMatrix*viewMatrix*p;}', fs: `void main(){
#ifdef BONG
 o=vec4(1.);
#else
 vec2 p=vW.xz;vec3 n=phapDat(p);vec4 m=matNa(p);vec2 ha=caoDat(p);float d=distance(vW,cameraPosition),gan=exp(-d*.02);
 vec4 t=texture(tDat,p*.12),t2=texture(tDat,p*.031);float n1=texture(tHat,p*.05).r;
 vec3 co=mauCo(p,m)*mix(.80,1.16,t.r*.55+t2.g*.45);co*=mix(1.,.86+.3*t.g,gan);
 vec3 dg=mix(vec3(.285,.205,.115),vec3(.410,.315,.190),t2.r*.6+t.g*.4);dg=mix(dg,vec3(.37,.36,.33)*(.8+.4*t.a),t.b*.75*gan);if(vW.y>48.){vec2 u=p*.62;float r=floor(u.y);u.x+=.5*mod(r,2.);vec2 id=vec2(floor(u.x),r),f=abs(fract(u)-.5);float ke=smoothstep(.485,.455,max(f.x,f.y));dg=mix(vec3(.24,.27,.28),vec3(.37,.385,.365),fract(sin(dot(id,vec2(12.9,78.2)))*437.)*.6+t.r*.4)*mix(.55,1.,ke);}
 float k=smoothstep(.30,.62,m.g+.26*(t.r-.5)+.14*(n1-.5));vec3 a=mix(co,dg,k);
 float bo=smoothstep(1.35,.35,vW.y+.7*(n1-.5))*step(-20.,vW.y);a=mix(a,mix(vec3(.37,.31,.20),vec3(.27,.255,.19),t.r),bo*(1.-m.a*.8));a=mix(a,vec3(.13,.12,.07),m.a*smoothstep(.9,.0,vW.y));a*=mix(1.,.55,smoothstep(.25,-.3,vW.y));
 float da=smoothstep(.85,1.2,length(n.xz)/max(n.y,.05)+.3*(t2.r-.5));if(da>0.){vec3 b=pow(abs(n),vec3(4.));b/=b.x+b.y+b.z;vec4 q=texture(tDa,vW.zy*.075)*b.x+texture(tDa,p*.075)*b.y+texture(tDa,vW.xy*.075)*b.z;vec3 r=mix(vec3(.25,.30,.35),vec3(.56,.59,.58),q.a)*mix(.6,1.,q.b);a=mix(a,r,da);vec2 g=(q.xy-.5)*2.;n=normalize(n+vec3(-g.x,0,-g.y)*da*.9);}
 n=normalize(n+vec3(t.r-.5,0.,t.g-.5)*.35*gan);a=chieuSang(a,n,vW,ha.g,0.);
 float cau=smoothstep(.52,.62,texture(tHat,p*.045+uT*.012).b*.6+texture(tHat,p*.09-uT*.017).b*.4)*smoothstep(.1,-1.2,vW.y);a+=uNang*cau*vec3(.05,.10,.09)*step(-20.,vW.y);
 o=vec4(suong(a,vW),1.);
#endif
}` });
export function dungDat(sc) { const O = 64, ds = []; // 16x16 mảng, ba mức chi tiết, có váy che khe
  for (let J = 0; J < 16; J++) for (let I = 0; I < 16; I++) { const m = []; for (const b of [2, 4, 16]) { const n = O / b, p = [], id = [], h = (i, j) => H[(J * O + j * b) * N + I * O + i * b]; let lo = 1e9, hi = -1e9; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const y = h(i, j); lo = Math.min(lo, y); hi = Math.max(hi, y); p.push(I * O + i * b - NUA, y, J * O + j * b - NUA); } for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, c = a + n + 1; id.push(a, c, a + 1, a + 1, c, c + 1); }
        const vien = (i, j, i2, j2) => { const v = p.length / 3, d = b * .7 + .4; for (const [x, z] of [[i, j], [i2, j2]]) { const y = h(x, z); p.push(I * O + x * b - NUA, y, J * O + z * b - NUA, I * O + x * b - NUA, y - d, J * O + z * b - NUA); } id.push(v, v + 1, v + 2, v + 2, v + 1, v + 3); }; for (let i = 0; i < n; i++) { vien(i, n, i + 1, n); vien(i + 1, 0, i, 0); vien(0, i, 0, i + 1); vien(n, i + 1, n, i); }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); g.setIndex(id); g.computeBoundingSphere(); const q = new T.Mesh(g, vlDat); q.matrixAutoUpdate = false; q.layers.enable(1); if (b === 4) q.layers.enable(2); q.hi = hi; sc.add(q); m.push(q); } if (m[0].hi < -60) { m.forEach(q => sc.remove(q)); continue; } ds.push({ m, x: (I + .5) * O - NUA, z: (J + .5) * O - NUA }); }
  return { chon(c) { for (const o of ds) { const d = Math.max(Math.abs(o.x - c.x), Math.abs(o.z - c.z)), k = d < 100 ? 0 : d < 300 ? 1 : 2; o.m.forEach((q, i) => q.visible = i === k); } }, tatCa() { for (const o of ds) o.m.forEach((q, i) => q.visible = i === 1); } }; }

const coVl = (L, xa) => vl({ side: T.DoubleSide, bong: false, u: { uL: { value: L }, uDay_: { value: 1 } }, defines: xa ? { XA: 1 } : {}, vs: `in vec4 g0;in vec3 g1;uniform float uL,uDay_;out vec3 vM;out float vY;out float vHoa;out vec3 vG;void main(){
 vec2 c=cameraPosition.xz,q=mod(g0.xy*uL-c+uL*.5,uL)-uL*.5+c;vec4 m=matNa(q);vec2 h=caoDat(q);float d=distance(q,c),R=uL*.5;float mat_=m.r;float day=smoothstep(g0.w*.75,g0.w*.75+.22,mat_*uDay_);
 float to=day*(1.-smoothstep(R*.72,R*.98,d))*smoothstep(.5,1.6,distance(vec3(q.x,h.r+.4,q.y),cameraPosition));
#ifdef XA
 to*=smoothstep(16.,25.,d);
#endif
 float dai=mix(.30,.64,g1.x)*mix(.75,1.25,texture(tHat,q*.013).g)*(1.+.45*m.a)*(1.-.35*m.b)*to;float a=g0.z*6.2832,y=position.y;vec2 hg=vec2(cos(a),sin(a));
 vec2 gd=vec2(.86,.5);float s1=texture(tHat,q*.0065-gd*uT*.030).r,s2=texture(tHat,q*.030-gd*uT*.075).g;float gio=uGio*(.15+.95*smoothstep(.38,.75,s1)+.4*(s2-.4));
 vec2 lech=hg.yx*vec2(1,-1)*(.18+.3*g1.y)+gd*gio*.75;vec2 dn=q-uNg.xz;float ln=length(dn);lech+=dn/max(ln,.05)*smoothstep(1.1,.15,ln)*1.3*step(abs(h.r-uNg.y),1.6);
 vec3 P=vec3(q.x,h.r-.03,q.y);P.xz+=lech*y*y*dai;P.y+=dai*y*(1.-.32*min(1.,dot(lech,lech)*y));
 vec3 E=normalize(cameraPosition-P);vec2 ng=normalize(mix(hg,vec2(-E.z,E.x)*sign(dot(hg,vec2(-E.z,E.x))+.001),.6));
#ifdef XA
 float be=.055;
#else
 float be=.021;
#endif
 vHoa=step(.965,g1.z)*step(.5,1.-m.a);P.xz+=ng*position.x*be*(1.+.7*g1.y);
 vec3 nn=phapDat(q);vN=normalize(nn+vec3(lech.x,0.,lech.y)*.35*y);vW=P;vY=y;vUv=uv;vM=mauCo(q,m)*(.88+.26*g1.z);vG=vec3(h.g,gio,m.a);if(to<.02)P=vec3(0,-999,0);gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
  fs: `in vec3 vM;in float vY;in float vHoa;in vec3 vG;void main(){vec3 a=vM*mix(.62,1.18,vY);a=mix(a,a*vec3(1.16,1.10,.80)+vec3(.03,.025,.0),smoothstep(.55,1.,vY)*(.45+.55*smoothstep(.4,1.1,vG.y)));a=chieuSang(a,normalize(vN),vW,vG.x*mix(.62,1.,vY),.55*vY);o=vec4(suong(a,vW),1.);}` });
export function dungCo(sc) { const r = rng(4), lop = (L, n, xa) => { const g = new T.InstancedBufferGeometry(), P = xa ? [-1, 0, 0, 1, 0, 0, -.75, .5, 0, .75, .5, 0, 0, 1, 0] : [-1, 0, 0, 1, 0, 0, -.86, .36, 0, .86, .36, 0, -.55, .7, 0, .55, .7, 0, 0, 1, 0]; g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.setAttribute('normal', new T.Float32BufferAttribute(new Float32Array(P.length), 3)); g.setIndex(xa ? [0, 1, 2, 2, 1, 3, 2, 3, 4] : [0, 1, 2, 2, 1, 3, 2, 3, 4, 4, 3, 5, 4, 5, 6]);
    const a = new Float32Array(n * 4), b = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a.set([r(), r(), r(), r()], i * 4); b.set([r(), r(), r()], i * 3); } g.setAttribute('g0', new T.InstancedBufferAttribute(a, 4)); g.setAttribute('g1', new T.InstancedBufferAttribute(b, 3)); g.instanceCount = n; const m = new T.Mesh(g, coVl(L, xa)); m.frustumCulled = false; m.n = n; sc.add(m); return m; };
  const A = lop(40, 78000, false), B = lop(150, 90000, true);
  // hoa dại: cánh nhỏ quay về máy
  const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setAttribute('normal', new T.Float32BufferAttribute(new Float32Array(12), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const n = 5200, a = new Float32Array(n * 4); for (let i = 0; i < n; i++) a.set([r(), r(), r(), r()], i * 4); g.setAttribute('g0', new T.InstancedBufferAttribute(a, 4)); g.instanceCount = n;
  const hoa = new T.Mesh(g, vl({ side: T.DoubleSide, bong: false, vs: `in vec4 g0;out vec3 vM;void main(){float L=90.;vec2 c=cameraPosition.xz,q=mod(g0.xy*L-c+L*.5,L)-L*.5+c;vec4 m=matNa(q);float v=texture(tHat,q*.019+.4).g,d=distance(q,c);float s=step(.45,m.r)*smoothstep(.56,.70,v+.12*g0.w)*(1.-smoothstep(34.,44.,d))*(1.-m.b*.8);float h=caoDat(q).r;s*=smoothstep(1.2,2.6,distance(vec3(q.x,h+.6,q.y),cameraPosition));vec3 P=vec3(q.x,h+.42+.38*g0.z,q.y);P.xz+=vec2(.86,.5)*uGio*.12*sin(uT*2.+q.x*.6+q.y*.4);vec3 X=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),Y=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);P+=(X*position.x+Y*position.y*.8)*(.055+.06*g0.w)*s;float k=texture(tHat,q*.008).r;vM=k<.42?vec3(.70,.70,.68):k<.55?vec3(.78,.56,.12):k<.66?vec3(.92,.42,.44):vec3(.48,.44,.88);vW=P;vN=vec3(0,1,0);vUv=uv;if(s<.01)P.y=-999.;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`, fs: `in vec3 vM;void main(){vec2 p=vUv*2.-1.;float a=atan(p.y,p.x),r=length(p);if(r>.58+.42*abs(cos(a*2.5)))discard;vec3 c=mix(vec3(.85,.55,.08),vM*(.7+.35*r),smoothstep(.18,.30,r));c=chieuSang(c,vec3(0,1,0),vW,1.,.3);o=vec4(suong(c,vW),1.);}` })); hoa.frustumCulled = false; sc.add(hoa);
  return { A, B, hoa, day(k) { A.geometry.instanceCount = A.n * k | 0; B.geometry.instanceCount = B.n * k | 0; hoa.geometry.instanceCount = n * k | 0; } }; }
