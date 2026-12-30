export const meta={id:'kim-o-truc-nhat',ten:'Kim Ô Trục Nhật · Lạc Nhật',nguoi:'Hạ Chước Hoa',he:'Hoả',loai:'Liên chiêu thương',giay:4.5,tha:1.20,bo:'vong',camera:{pos:[7.8,6.5,13.7],look:[0,2.56,.56],fov:54},moTa:'Cánh ô ba chân đuổi mặt trời, rồi mang cả vầng nhật lạc xuống mũi thương.',nhip:[[0,'Ôm cánh'],[.17,'Trục nhật'],[.37,'Liêu thương'],[.60,'Treo nhật'],[.85,'Lạc nhật'],[.95,'Hoả triều'],[1.2,'Tàn vũ']]};
export function createEffect({THREE:T,scene,camera,caster,enemies,rng,seed}){
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), P=Math.PI,Q=2*P,min=Math.min,max=Math.max,cl=x=>max(0,min(1,x)),sm=(a,b,x)=>{const u=cl((x-a)/(b-a));return u*u*(3-2*u)},env=(a,b,c,d,t)=>sm(a,b,t)*(1-sm(c,d,t)),mix=(a,b,u)=>a+(b-a)*u,rand=rng(seed^10745);
const all=new T.Group();all.name='Kim Ô Trục Nhật';scene.add(all);const gg=(p=all)=>{let g=new T.Group();p.add(g);return g}, mesh=(g,m,p=all)=>{let o=new T.Mesh(g,m);p.add(o);return o}, std=(color)=>new T.MeshStandardMaterial({color,roughness:.69});
const grey=std(0xadaead),coal=std(0x363735);
const base=caster.root.position.clone(),enemyBase=enemies.map(e=>e.root.position.clone()),x0=.65,z0=.92;
// Procedural material atlas in object space. Fine barb layers and hot shafts belong to the solid
// feathers; only the outer wisps use additive blending. No camera-dependent main geometry.
const tm={value:0}, FEND='\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
// Hỏa palette (display targets): #FFF1C2 → #FF5A1F → #8E1B0A. Fire stops are linear HDR before ACES.
const noise=`
float hs(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float no(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return no(p)*.56+no(p*2.05+4.71)*.28+no(p*4.19-1.73)*.16;}
vec3 fire(float h){vec3 dark=vec3(.178,.007,.0025),red=vec3(.90,.039,.007),body=vec3(2.45,.29,.024),gold=vec3(3.15,1.08,.102),ivory=vec3(4.,2.92,1.75);h=clamp(h,0.,1.);vec3 a=mix(dark,red,smoothstep(.04,.36,h));a=mix(a,body,smoothstep(.31,.62,h));a=mix(a,gold,smoothstep(.58,.83,h));return mix(a,ivory,smoothstep(.84,.99,h));}
`;
function sh(vs,fs,un={},opts={}){return new T.ShaderMaterial({vertexShader:vs,fragmentShader:fs,uniforms:{tm,...un},...opts})}
const vs=`varying vec2 v;varying vec3 p,n,W;uniform float tm;void main(){v=uv;p=position;vec4 w=modelMatrix*vec4(p,1.);W=w.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`;
function surface(body,un={},opts={},vert=vs){return sh(vert,'uniform float tm;varying vec2 v;varying vec3 p,n,W;'+noise+body+FEND+'}',un,opts)}
const wm=surface(`uniform float cover;void main(){float u=v.x,k=cos(6.283185*v.y),rib=exp(-28.*abs(k+.12*(1.-u))),f=fb(vec3(u*4.1,k*2.7,p.x*2.-tm*2.3));float barb=sin(93.*u-14.*abs(k)+4.*f);float taper=smoothstep(.18,.88,u);float narrow=.5+.5*barb;
float h=.19+.23*f+.19*(1.-abs(k))+.070*narrow+.09*cover+.27*rib-.17*taper*abs(k);h+=.075*sin(u*9.-tm*11.+p.x*7.)*taper;
float fr=pow(1.-abs(dot(normalize(cameraPosition-W),normalize(n))),2.5);h+=.05*fr;
if(u>.45 && abs(k)>.81 && barb>.50 && f>.50+.26*(1.-u))discard;
gl_FragColor=vec4(fire(h)*(1.-.24*taper*abs(k)),1.);`,{cover:{value:0}}, {side:T.DoubleSide},vs.replace('p=position;','p=position;p.z+=.074*sin(tm*22.+position.x*6.+v.x*5.)*pow(v.x,2.);p.y+=.092*sin(tm*16.+position.x*4.5+v.x*4.)*pow(v.x,2.);'));
const cover=wm.clone();cover.uniforms.tm=tm;cover.uniforms.cover.value=.63;const wingMat=wm;

const wgrp=gg(),wg=[gg(wgrp),gg(wgrp)];
function featherGeo(a,b,c,width,thick){let p=[],uv=[],ix=[];const L=14,K=8,A=V(...a),D=V(...b),C=V(...c),dir=C.clone().sub(A),side=V(-dir.z,0,dir.x).normalize();if(side.lengthSq()<.01)side.set(1,0,0);
for(let j=0;j<=L;j++){const u=j/L,v=1-u,m=V().addScaledVector(A,v*v).addScaledVector(D,2*u*v).addScaledVector(C,u*u);let w=width*Math.pow(Math.sin(P*u),.66)*(1.14-.45*u)+.001;
for(let k=0;k<=K;k++){let a=Q*k/K,ac=Math.cos(a),as=Math.sin(a);p.push(m.x+side.x*w*ac,m.y+thick*w*as-.24*w*Math.abs(ac),m.z+side.z*w*ac);uv.push(u,k/K);if(j<L&&k<K){let h=j*(K+1)+k;ix.push(h,h+K+1,h+1,h+1,h+K+1,h+K+2)}}}let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g}
for(let s=0;s<2;s++){let w=wg[s];w.scale.x=s?1:-1;
mesh(featherGeo([0,0,0],[.45,.20,.13],[1.34,.60,-.08],.31,.65),wingMat,w);
for(let i=0;i<8;i++){let u=i/7;mesh(featherGeo([.16+.81*u,.12+.41*u,.015],[.57+1.36*u,.18+.56*u,-.43+.53*u],[.76+1.2*u,-.20+.85*u,-1.14+.50*u-.22*Math.sin(u*P)],.195-.07*u,.51),wingMat,w)}
for(let i=0;i<5;i++){let u=i/4;mesh(featherGeo([.09+.45*u,.16+.31*u,.1],[.39+1.02*u,.31+.38*u,-.17],[.60+1.09*u,.07+.57*u,-.78+.53*u],.164,.55),cover,w)}
}
// All feather patches in a wing are baked into two meshes at construction. Artwork is still
// independent in world space; reducing draw submissions matters more than the few extra vertices.
function bakeLocal(parts,material,parent){if(parts.length<2)return;const pos=[],normal=[],uv=[],idx=[];let start=0;
for(const o of parts){const g=o.geometry,pp=g.attributes.position,nn=g.attributes.normal,tt=g.attributes.uv;for(let i=0;i<pp.count;i++){pos.push(pp.getX(i),pp.getY(i),pp.getZ(i));normal.push(nn.getX(i),nn.getY(i),nn.getZ(i));uv.push(tt.getX(i),tt.getY(i))}for(const q of g.index.array)idx.push(q+start);start+=pp.count;o.removeFromParent();g.dispose();}
const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new T.Float32BufferAttribute(normal,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);mesh(geo,material,parent)}
for(const w of wg){for(const m of [wingMat,cover])bakeLocal(w.children.filter(o=>o.material===m),m,w);}

const spear=gg(caster.j.tayP);const shaft=mesh(new T.CylinderGeometry(.027,.035,2.65,9),coal,spear);shaft.position.y=.22;const blade=mesh(new T.OctahedronGeometry(1,0),grey,spear);blade.position.y=1.69;blade.scale.set(.11,.39,.065);const shaftMat=new T.MeshStandardMaterial({color:0x583328,metalness:.46,roughness:.53}),headMat=new T.MeshStandardMaterial({color:0xffca79,metalness:.73,roughness:.26,emissive:0xbd4319,emissiveIntensity:.28});
shaft.material=shaftMat;blade.material=headMat;for(const sy of [-.22,.10,1.46]){let c=mesh(new T.CylinderGeometry(.046,.046,.074,9),headMat,spear);c.position.y=sy;}
const grip=mesh(new T.CylinderGeometry(.038,.038,.49,9),std(0x7b2117),spear);grip.position.y=-.055;
const spearTip=V();
const sunM=surface(`void main(){vec3 a=normalize(p);vec3 d=a*3.4;float ang=.28*tm+1.1*a.y+.75*fb(d*1.1);d.xz=mat2(cos(ang),-sin(ang),sin(ang),cos(ang))*d.xz;float f=fb(d+vec3(0.,-tm*.65,0.));
float ridge=1.-smoothstep(.035,.23,abs(sin(d.y*2.3+d.x*1.4+f*7.2-tm*.82)));float fine=1.-smoothstep(.023,.16,abs(sin(d.z*6.4+f*14.+a.x*4.)));float facing=abs(dot(normalize(n),normalize(cameraPosition-W))),fr=pow(1.-facing,2.);
float h=.071+.54*f+.30*ridge+.10*fine+.19*fr+.11*dot(a,normalize(vec3(-.6,.75,.6)))+.085*smoothstep(.54,.70,f);gl_FragColor=vec4(fire(h),1.);`);
const sun=mesh(new T.SphereGeometry(1,48,36),sunM);
const haloM=surface(`uniform float hAlpha;void main(){vec2 q=v*2.-1.;float r=length(q);float a=exp(-6.4*r*r)*(1.-smoothstep(.65,1.,r));gl_FragColor=vec4(2.2,.31,.025,a*hAlpha);`,{hAlpha:{value:0}},{transparent:true,depthWrite:false,blending:T.AdditiveBlending});
const halo=mesh(new T.PlaneGeometry(2,2),haloM);halo.renderOrder=4;
// A low-opacity aureole follows the actual solar surface. The sphere and prominence loops
// remain visible from every angle; this small view-facing layer represents light scatter only.
const auraM=surface(`void main(){vec2 q=v*2.-1.;float r=length(q),a=atan(q.y,q.x);vec2 dir=vec2(cos(a),sin(a));float f=fb(vec3(dir*5.4,tm*1.75+r*2.55));float grit=fb(vec3(dir*15.4+r*2.3,tm*2.6+f*2.7));float spr=.5+.5*sin(a*19.+f*8.+r*14.-tm*3.6);float tip=.65+.09*f+.079*spr+.05*grit;
float filament=smoothstep(.554,.635,r)*(1.-smoothstep(tip-.075,tip+.04,r))*(.24+.54*spr+.19*grit);float rim=exp(-pow((r-.626)/.043,2.))*(.39+.46*f);float alpha=.75*filament+.43*rim;if(alpha<.004)discard;gl_FragColor=vec4(fire(.36+.36*(1.-smoothstep(.62,.82,r))+.12*grit),alpha);`,{},{transparent:true,depthWrite:false,blending:T.AdditiveBlending});
const solarAura=mesh(new T.PlaneGeometry(2,2),auraM);solarAura.renderOrder=6;

function streamGeometry(nRow,around,fn){let p=[],uv=[],ix=[];for(let j=0;j<=nRow;j++)for(let k=0;k<=around;k++){const u=j/nRow,q=k/around,a=Q*q,h=j*(around+1)+k;let v=fn(u,a);p.push(...v);uv.push(u,q);if(j<nRow&&k<around)ix.push(h,h+around+1,h+1,h+1,h+around+1,h+around+2)}
let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g}
const column=gg();const cvShader=surface(`uniform float phase;void main(){float k=cos(6.28318*v.y),f=fb(vec3(v.x*6.,p.x*3.,tm*-3.+p.z*1.7));float veins=sin(v.x*52.-tm*14.+k*2.+f*8.);float h=.20+.28*f+.17*(1.-abs(k))+.125*veins+.11*phase;gl_FragColor=vec4(fire(h),1.);`,{phase:{value:0}},{side:T.DoubleSide});
for(let i=0;i<4;i++){let phase=i*2.13;let cmat=cvShader.clone();cmat.uniforms.tm=tm;cmat.uniforms.phase.value=i&1;let g=streamGeometry(48,7,(u,k)=>{let a=phase+(i&1?1.18:1.37)*Q*u,r=(.32+.19*Math.sin(P*u))*(.83+.17*Math.sin(11*u+phase)),w=(i<2?.20:.125)*Math.sin(P*u)**.65+.002;return [(r+w*Math.cos(k))*Math.cos(a),u+.042*w*Math.sin(k),(r+w*Math.cos(k))*Math.sin(a)+w*.9*Math.sin(k)]});mesh(g,cmat,column)}
// Flame is mostly air: a twisting, patchy red mantle connects a few luminous tongues,
// not four identical emissive helices. Local y remains 0..1 so extrusion stays volumetric.
const emberSleeve=surface(`void main(){float y=p.y+.5,a=atan(p.z,p.x);vec2 d=vec2(cos(a),sin(a));float bro=fb(vec3(d*1.95,y*5.-tm*4.7)),f=fb(vec3(d*4.+bro,y*12.-tm*7.));float filament=.5+.5*cos(a*2.+y*10.+bro*4.6-tm*12.);float tongue=smoothstep(.28,.86,filament+.46*(f-.5));float height=.58+.34*bro+.1*filament;float k=smoothstep(0.,.11,y)*(1.-smoothstep(height-.13,height+.13,y));float h=.18+.26*f+.19*filament+.15*tongue+.12*(1.-y);gl_FragColor=vec4(fire(h),k*tongue*(.35+.39*f));`,{},{transparent:true,depthWrite:false,side:T.DoubleSide},vs.replace('p=position;','p=position;float z=position.y+.5;float a=atan(p.z,p.x);p.xz*=.38+.20*sin(3.1416*z)+.11*sin(a*3.+z*12.-tm*11.)+.07*sin(2.*a+z*7.);'));
const sleeve=mesh(new T.CylinderGeometry(1,1,1,60,32,true),emberSleeve,column);sleeve.position.y=.50;sleeve.renderOrder=2;

// Continuous, broken flame front. No disjoint cone meshes: leaned curtains share
// three-dimensional coherent noise and the soft distance field of each licking tongue.
const waveM=surface(`uniform float fade,skin;void main(){float z=v.y,a=v.x*6.283185;vec2 qs=vec2(cos(a),sin(a));float broad=fb(vec3(qs*3.23,z*2.-tm*3.8));float lean=z*z*(.054+.094*(broad-.5));float aa=a+lean;vec2 q=vec2(cos(aa),sin(aa));float tex=fb(vec3(q*17.9+1.51*broad,z*5.4-tm*6.25+skin));float smokeN=fb(vec3(q*7.24+tex,z*2.6-tm*3.23));
float f=.5+.5*sin(aa*15.+broad*10.+smokeN*3.7-z*1.6+skin*1.62);float g=.5+.5*sin(aa*32.+tex*6.6-z*2.+skin*3.0);
float tip=.14+.41*f*f+.29*g*g*g+.19*smokeN+.18*(tex-.5);tip*=1.-.30*skin;float d=tip-z;if(d<-.034)discard;
float opacity=smoothstep(-.034,.058,d)*fade*(.82+.18*tex);float str=exp(-abs(sin(aa*23.+broad*6.+tex*2.4-z*2.+tm*.5))*7.);
float h=.15+.15*tex+.33*smoothstep(0.,.62,d)+.16*str+.09*f+.12*exp(-z*6.);h-=.06*skin+.07*(1.-smoothstep(-.03,.12,d));gl_FragColor=vec4(fire(h),opacity*(.94-.22*skin));`,{fade:{value:1},skin:{value:0}},{side:T.DoubleSide,transparent:true,depthWrite:false});
const wg0=(()=>{let p=[],uv=[],idx=[];const N=440,K=10;for(let i=0;i<=N;i++)for(let j=0;j<=K;j++){let a=i/N*Q,z=j/K,l=.48*Math.sin(a*10.0)+.33*Math.sin(a*17+1.3)+.19*Math.sin(a*29+.9),
r=.813+.125*z+.046*z*z+.018*Math.sin(a*8+.87*z)+.016*l*z;let ax=a+.045*z*z*Math.sin(a*7.0+z*.34);p.push(Math.cos(ax)*r,z*(1.01+.10*l),Math.sin(ax)*r);uv.push(i/N,z);if(i<N&&j<K){let h=i*(K+1)+j;idx.push(h,h+K+1,h+1,h+1,h+K+1,h+K+2)}}let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g})();
const wave=mesh(wg0,waveM),wave2M=waveM.clone();wave2M.uniforms.tm=tm;wave2M.uniforms.skin.value=1;const wave2=mesh(wg0,wave2M);wave2.renderOrder=4;wave.renderOrder=5;
// The projected crow is drawn as one continuous moving ink shadow. Three independent hooked
// legs branch down at visibly different angles. Canvas is generated here, never loaded.
function crowTexture(){
 const n=768,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d');g.scale(n/512,n/512);g.lineCap='round';g.lineJoin='round';
 let shape=new Path2D();function path(d){shape.addPath(new Path2D(d))}
 // Profile head, crooked beak, arched back, split tail feathers.
 path('M 112 253 Q 137 228 164 220 Q 156 192 175 175 Q 189 163 207 176 Q 223 190 222 199 Q 249 191 262 195 Q 305 190 339 218 L 403 239 L 358 244 L 391 264 L 342 254 L 363 277 L 310 260 Q 279 269 252 263 Q 206 260 185 226 Q 163 223 143 237 Z');
 // Raised leading wing: bent wrist and spread asymmetric primaries, not a fan of petals.
 path('M 231 210 Q 232 173 251 154 Q 267 139 279 114 Q 295 82 302 55 Q 307 90 293 130 Q 327 88 341 56 Q 339 94 312 139 Q 354 106 370 80 Q 360 119 328 148 Q 378 125 402 105 Q 385 139 345 161 Q 391 150 415 141 Q 397 162 358 178 Q 386 176 412 169 Q 385 190 350 196 Q 346 206 313 216 Q 276 234 241 229 Z');
 path('M 219 220 Q 209 206 180 200 Q 140 181 111 141 Q 119 169 143 190 Q 103 169 74 132 Q 84 166 123 199 Q 86 181 55 149 Q 70 184 110 207 Q 75 199 47 180 Q 60 208 113 224 Q 99 226 68 219 Q 95 238 139 235 Q 158 246 181 241 Q 203 251 236 241 Z');
 const legs=[[[221,248],[197,282],[157,299],[148,320]],[[249,257],[246,303],[226,331],[232,348]],[[272,255],[288,286],[291,317],[312,328]]];
 g.shadowColor='#ff6b10';g.shadowBlur=6;g.strokeStyle='#d55816';g.lineWidth=4;g.stroke(shape);g.fillStyle='#180c0c';g.fill(shape);g.shadowBlur=0;
 for(const pts of legs){for(const [color,width] of [['#db5a19',9],['#170c0c',5]]){g.strokeStyle=color;g.lineWidth=width;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();let [x,y]=pts[2],[a,b]=pts[3];g.beginPath();g.moveTo(x,y);g.lineTo(a+10,b-7);g.lineTo(a+15,b-4);g.moveTo(x,y);g.lineTo(a-7,b-1);g.stroke()}}
 let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex
}
const shadowMap=crowTexture(),shadowMat=new T.MeshBasicMaterial({map:shadowMap,transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),sH=mesh(new T.PlaneGeometry(4.8,4.6),shadowMat);sH.rotation.x=-P/2;

// Absorption, impact and cooling are drawn in world coordinates, from the same centre as physics.
// An irregular Voronoi network retains heat between dark plates; its cooling front travels inward.
const floorU={heated:{value:0},cool:{value:0},amount:{value:0},rad:{value:0}};
const groundM=surface(`uniform float heated,cool,amount,rad;void main(){vec2 q=2.*(v-.5);float r=length(q),ang=atan(q.y,q.x);float n=fb(vec3(q*6.2,2.34)),nn=fb(vec3(q*17.5+n,11.3));float margin=r+.105*(n-.5)+.047*sin(ang*9.+3.*n);
if(margin>rad||r>1.)discard;
vec2 pg=q*9.+vec2(n*1.75,nn*.84),cell=floor(pg),f=fract(pg);float d1=9.,d2=10.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){vec2 b=vec2(float(i),float(j));float h1=hs(vec3(cell+b,4.)),h2=hs(vec3(cell+b,27.));vec2 d=b+(.13+.74*vec2(h1,h2))-f;float d0=dot(d,d);if(d0<d1){d2=d1;d1=d0;}else d2=min(d2,d0);}
float fracture=1.-smoothstep(.012,.076,d2-d1);float edge=(1.-smoothstep(rad-.065,rad,margin));float ocean=(1.-smoothstep(1.-cool-.17,1.-cool+.15,margin+.19*(n-.5)))*heated;
float cluster=smoothstep(.25,.73,nn+.17*sin(ang*8.-r*19.+n*11.));float hot=clamp(.10+.55*cluster+.40*fracture,0.,1.);
vec3 rock=mix(vec3(.014,.010,.012),vec3(.076,.033,.022),n*nn);vec3 coal=mix(vec3(.12,.005,.0018),vec3(.94,.050,.004),cluster*.77+fracture*.22);coal+=vec3(1.2,.15,.012)*fracture*(.3+.7*cluster);
vec3 outc=mix(rock,coal,ocean);float a=amount*edge*(.50+.39*cluster+.09*fracture)*smoothstep(.12,.50,n+nn*.29);gl_FragColor=vec4(outc,a);`,floorU,{transparent:true,depthWrite:false});
const ground=mesh(new T.PlaneGeometry(13.0,13.0),groundM);ground.rotation.x=-P/2;ground.position.set(x0,.012,z0);ground.renderOrder=1;
const sheath=mesh(new T.SphereGeometry(34,30,18),new T.MeshBasicMaterial({color:0x080509,transparent:true,opacity:0,side:T.BackSide,depthWrite:false,depthTest:false,fog:false}));sheath.renderOrder=2;
const lamp=new T.PointLight(0xff7f27,0,9,2), floorLamp=new T.PointLight(0xff6827,0,12,2);all.add(lamp,floorLamp);
const pointGeom=new T.BufferGeometry(), NP=420,PP=new Float32Array(NP*3),CC=new Float32Array(NP*3),SZ=new Float32Array(NP),AL=new Float32Array(NP);const at=(n,a,N)=>pointGeom.setAttribute(n,new T.BufferAttribute(a,N).setUsage(T.DynamicDrawUsage));at('position',PP,3);at('heatTint',CC,3);at('sz',SZ,1);at('al',AL,1);
const ptM=sh(`attribute vec3 heatTint;attribute float sz,al;varying vec3 rgb;varying float o;void main(){rgb=heatTint;o=al;vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(sz*805./max(1.,-mv.z),1.,48.);}`,`varying vec3 rgb;varying float o;void main(){vec2 q=2.*gl_PointCoord-1.;float a=dot(q,q);if(a>1.)discard;float f=exp(-5.*a)*(1.-smoothstep(.7,1.,a));gl_FragColor=vec4(rgb,o*f);`+FEND+'}',{},{blending:T.AdditiveBlending,transparent:true,depthWrite:false});const particles=new T.Points(pointGeom,ptM);all.add(particles);particles.frustumCulled=false;particles.renderOrder=6;
const seeds=Array.from({length:NP},()=>Array.from({length:7},()=>rand()));
function sparks(t){
let count=0;function set(x,y,z,size,heat,op){if(op<.014||count>=NP)return;let i=count++;PP[i*3]=x;PP[i*3+1]=y;PP[i*3+2]=z;CC[i*3]=1.08+2.21*heat;CC[i*3+1]=.056+1.00*heat**1.5;CC[i*3+2]=.012+.17*heat**3;SZ[i]=size;AL[i]=op;}
for(let i=0;i<NP;i++){let [a,b,c,d,e,f,h]=seeds[i],ang=a*Q,s=Math.sin(ang),co=Math.cos(ang);
if(i<55){let k=sm(-.08+.10*b,.14+.09*c,t),ph=Math.sin(P*k),rr=.77+2.15*d;set(mix(base.x+s*rr,spearTip.x,k),mix(.031+d*.06,spearTip.y,k)+.15*ph,mix(base.z+co*rr,spearTip.z,k),.04+.09*f,c,env(-.05,.025,.15,.225,t)*(.45+.5*ph));}
else if(i<123){let birth=.17+.175*b,age=(t-birth)/(.14+.13*c);if(age<0||age>=1)continue;let d0=sm(.17,.37,birth);let rr=.24+.86*f;set(mix(base.x,x0-.49,d0)+s*rr*age,mix(.62+.7*e,.21,age)+.14*Math.sin(P*age),mix(base.z,z0+2.29,d0)+co*rr*age,.06+.12*h,1-age*.83,Math.sin(P*age)*(.64+.34*c));}
else if(i<209){let birth=.36+.18*b,age=(t-birth)/(.18+.19*c);if(age<0||age>1)continue;let phi=ang+3.3*age,rr=.24+.63*d+age*.21;set(x0+Math.sin(phi)*rr,.10+(.30+4.61*f)*age+.37*b,z0+Math.cos(phi)*rr,.045+.115*h,.3+.67*(1-age),Math.sin(P*age));}
else{let birth=.955+.115*b,age=(t-birth)/(.23+.91*c);if(age<0||age>=1)continue;let rr=(.65+3.35*b)+(1-Math.pow(1-age,2))*(.52+2.88*d),y=.10+(1.95+.75*f)*age*(1-age)*(2.4*c+.28);set(x0+co*rr,y,z0+s*rr,.045+.12*h,.76*(1-age)+.14,Math.sin(P*age)**.69*(.55+.39*f));}}
pointGeom.setDrawRange(0,count);particles.visible=count>0;for(let a of Object.values(pointGeom.attributes))a.needsUpdate=true;
}
const fallingM=surface(`varying float burn;void main(){float k=cos(v.y*6.28318),rib=exp(-18.*abs(k)),q=fb(vec3(v.x*6.,k*1.8,tm*.74));float limit=1.05-burn*1.16+.045*(q-.5);if(v.x>limit)discard;float edge=exp(-24.*max(0.,limit-v.x));float h=.09+.25*q+.13*(1.-abs(k))+.34*rib+.32*edge+.15*(1.-v.x)+.10*sin(v.x*75.-abs(k)*15.);gl_FragColor=vec4(fire(h),1.);`,{},{side:T.DoubleSide},`attribute float burnt;varying vec2 v;varying vec3 p,n,W;varying float burn;void main(){v=uv;p=position;burn=burnt;vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);W=w.xyz;n=normalize(mat3(modelMatrix*instanceMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`);
const fg=featherGeo([0,0,0],[.12,.15,.36],[.22,-.04,1],.18,.38), nf=32, burns=new T.InstancedBufferAttribute(new Float32Array(nf),1);fg.setAttribute('burnt',burns);
const plumes=new T.InstancedMesh(fg,fallingM,nf);plumes.frustumCulled=false;all.add(plumes);const dummy=new T.Object3D();
function feathers(t){let count=0;for(let i=0;i<nf;i++){const [a,b,c,d,e,f,h]=seeds[318+i],born=.985+.62*a,life=1.22+1.66*b+((i%6===0)?.45:0),u=(t-born)/life;if(u<0||u>=1||t>4.47)continue;let ph=Q*c,rr=.44+3.65*d+(1.-Math.pow(1.-u,2))*(.64+1.13*a),sway=Math.sin(u*7.9+ph)-Math.sin(ph),y=(.86+2.51*f)*(1-u**1.33)+.42*Math.sin(P*u)+.10*sway;
dummy.position.set(x0+rr*Math.cos(ph)+.27*sway,max(.12,y),z0+rr*Math.sin(ph)+.31*(Math.sin(u*6.7+e*Q)-Math.sin(e*Q)));
let size=(i%5===0?.91+.22*h:.26+.62*h)*sm(0,.1,u)*(1-.21*u);dummy.scale.setScalar(size);dummy.rotation.set(.31+Math.sin(ph+u*7.4)*.68,ph+u*2.5,.15+Math.sin(u*9.8+ph)*.98);dummy.updateMatrix();plumes.setMatrixAt(count,dummy.matrix);burns.setX(count,sm(.34,1,u));count++;}
plumes.count=count;plumes.visible=count>0;plumes.instanceMatrix.needsUpdate=true;burns.needsUpdate=true;}

// Modelled trails with a closed oval cross section. The cross section, advection and
// bank are evaluated from absolute sample times. Streaming from the shoulder, not camera-space.
const curvem=surface(`uniform float fade,kind;void main(){float k=cos(6.283*v.y),f=fb(vec3(v.x*7.,v.y*3.3+kind,tm*4.));float str=sin(v.x*41.+f*7.-tm*28.+k*1.5);float h=.12+.26*f+.18*(1.-abs(k))+.09*str+.075*kind;
if(kind>.90)h=.74+.23*(1.-abs(k))+.035*sin(v.x*18.-tm*12.);float tip=smoothstep(0.,.13,v.x)*(1.-smoothstep(.88,1.,v.x));gl_FragColor=vec4(fire(h),fade*tip*(.56+.42*f));`,{fade:{value:0},kind:{value:0}},{transparent:true,side:T.DoubleSide,depthWrite:false});
const thread=(phase,kind=0,N=29)=>{let g=streamGeometry(N,6,()=>[0,0,0]),m=curvem.clone();m.uniforms.tm=tm;m.uniforms.kind.value=kind;let o=mesh(g,m);o.frustumCulled=false;o.renderOrder=3;return {o,m,g,phase,N};};
const dThreads=[thread(.27,.27),thread(2.68,.55),thread(5,.83)],pierce=[thread(.72,1,31),thread(3.2,.63,31)],wingWicks=[];for(let i=0;i<6;i++)wingWicks.push(thread(i,.75,17));
const PA=V(),PB=V(),sideV=V(),sideY=V(),tDir=V(),off=V();function tubing(r,fn,section,op){r.o.visible=op>.008;if(!r.o.visible)return;r.m.uniforms.fade.value=op;let a=r.g.attributes.position,i=0;for(let j=0;j<=r.N;j++){let u=j/r.N,cen=fn(u,PA);fn(j===r.N?u-.008:u+.008,PB);tDir.subVectors(PB,PA).normalize();if(j===r.N)tDir.negate();sideV.crossVectors(tDir,upAxis);if(sideV.lengthSq()<.0001)sideV.set(1,0,0);sideV.normalize();sideY.crossVectors(tDir,sideV).normalize();let [w,h]=section(u);for(let k=0;k<=6;k++){let phi=Q*k/6,co=Math.cos(phi),si=Math.sin(phi);off.copy(cen).addScaledVector(sideV,w*co).addScaledVector(sideY,h*si);a.setXYZ(i++,off.x,off.y,off.z);}}a.needsUpdate=true;}
const dashPos=(t,out)=>{let r=sm(.17,.37,t),h=sm(.37,.62,t);return out.set(mix(base.x,x0-.49,r),.95,mix(base.z,z0+2.29,r)-1.80*sm(.36,.59,t));};
for(const r of pierce)r.m.blending=T.AdditiveBlending;
const crown=[];for(let i=0;i<8;i++){const phi=i*2.3999,el=-.79+1.61*((i*3.71)%1),N=V(Math.cos(phi)*Math.cos(el),Math.sin(el),Math.sin(phi)*Math.cos(el)),side=V(-Math.sin(phi),0,Math.cos(phi)),up=V().crossVectors(N,side);let m=curvem.clone();m.uniforms.tm=tm;m.uniforms.kind.value=.43;m.uniforms.fade.value=.72;
let g=streamGeometry(22,6,(u,a)=>{let e=Math.sin(P*u),v=N.clone().multiplyScalar(.87+.218*e).addScaledVector(side,(u-.50)*.69).addScaledVector(up,.15*e);let w=(.027+.054*e);v.addScaledVector(up,w*Math.cos(a)).addScaledVector(N,w*.71*Math.sin(a));return [v.x,v.y,v.z]});let m0=mesh(g,m);crown.push(m0);}
const flashU={force:{value:0}},flashM=surface(`uniform float force;void main(){vec2 q=2.*(v-.5);float r=length(q),c=exp(-r*18.);float rays=pow(max(0.,cos(4.*atan(q.y,q.x))),88.)*exp(-11.*r);gl_FragColor=vec4(3.7,2.42,1.05,force*(c+rays)*(1.-smoothstep(.68,1.,r)));`,flashU,{transparent:true,depthWrite:false,blending:T.AdditiveBlending});
const dropM=surface(`uniform float power;void main(){vec2 q=v*2.-1.;float a=exp(-10.*q.x*q.x)*smoothstep(-1.,-.62,q.y)*(1.-smoothstep(.55,1.,q.y))*power;gl_FragColor=vec4(2.8,.78,.13,a);`,{power:{value:0}},{transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide});
const dropHaze=mesh(new T.PlaneGeometry(1,1),dropM);dropHaze.renderOrder=4;
const flash=mesh(new T.PlaneGeometry(2,2),flashM);flash.renderOrder=7;
function trails(t){const a=env(.159,.205,.331,.485,t),drop=env(.842,.873,.948,1.017,t);
for(let i=0;i<dThreads.length;i++){let r=dThreads[i],phase=r.phase;
tubing(r,(u,out)=>{let smp=mix(Math.max(.169,t-.10-.047*i/3),t,u),p=dashPos(smp,out);return p.add(V((i-1.5)*.235+.08*Math.sin(smp*18+u*6+phase),.14*(i-1.5)+.16*Math.sin(phase+u*4)+(1-u)*(.23+.19*Math.sin(u*5+phase)), (1-u)*.30))},u=>{let w=(.065+.068*(i===1))*Math.sin(P*u)**.60;return [w*(1.19+.42*u),w] },a*(.66-.065*i))}
wgrp.updateMatrixWorld(true);for(let i=0;i<wingWicks.length;i++){let r=wingWicks[i],w=wg[i%2],v=[1,4,7][Math.floor(i/2)]/7,phase=i*1.782;
let ex=.76+1.2*v,ey=-.20+.85*v,ez=-1.14+.50*v-.22*Math.sin(v*P);
tubing(r,(u,out)=>{let h=sm(0,1,u);out.set(ex-.10+.23*u,ey+.064*Math.sin(6*u+phase-t*19)*h,ez+.10-.55*u+.048*Math.sin(6*u+phase+t*18)*h);return out.applyMatrix4(w.matrixWorld)},u=>{let w=.056*Math.sin(P*u)**.67;return [w,w*.56]},a*.58);}
for(let i=0;i<2;i++){let r=pierce[i],d=sm(.852,.947,t);let y0=Math.max(.055,spearTip.y),top=Math.max(y0+.035,6.60);let x=spearTip.x,z=spearTip.z;
tubing(r,(u,out)=>out.set(x+.06*Math.sin(P*u)*(i?1:-1),mix(y0,top,u),z+.047*Math.sin(2*P*u)),u=>{let w=(i===0?.11:.035)*Math.pow(Math.sin(P*u),.47);return[w,w]},drop*(i?.96:.40))}
dropHaze.visible=drop>.001;let yy=Math.max(.06,spearTip.y),hh=Math.max(.05,6.60-yy);dropHaze.position.set(spearTip.x,yy+hh*.5,spearTip.z);dropHaze.rotation.y=Math.atan2(camera.position.x-spearTip.x,camera.position.z-spearTip.z);dropHaze.scale.set(.56,hh,1);dropM.uniforms.power.value=drop*.43;
for(const [i,o] of crown.entries()){o.visible=sun.visible;o.position.copy(sun.position);o.scale.setScalar(sun.scale.x*(1.+.035*Math.sin(i+t*9.)));o.rotation.y=t*.30;}
let blaze=env(.94,.956,.981,1.066,t),needle=env(.845,.891,.943,.970,t);flash.visible=blaze+needle>.001;flash.position.copy(spearTip).lerp(V(x0,.15,z0),sm(.934,.956,t));flash.quaternion.copy(camera.quaternion);flash.scale.setScalar(.92+1.80*sm(.94,1.,t));flashU.force.value=blaze*.98+needle*1.18;
}

// Thin ash plumes curve up on the trailing side of the pressure rim, leaving real negative
// space above each enemy. Billboard orientation is recomputed by the GPU's point rasterizer.
const SCOUNT=38,sp=new Float32Array(SCOUNT*3),sz=new Float32Array(SCOUNT),sa=new Float32Array(SCOUNT),ss=new Float32Array(SCOUNT);const sg=new T.BufferGeometry();
for(const [n,a,k] of [['position',sp,3],['diam',sz,1],['aSmoke',sa,1],['grain',ss,1]])sg.setAttribute(n,new T.BufferAttribute(a,k).setUsage(T.DynamicDrawUsage));
const smM=sh(`attribute float diam,aSmoke,grain;varying float density,key;void main(){density=aSmoke;key=grain;vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(diam*750./max(1.,-v.z),1.,112.);}`,`uniform float tm;varying float density,key;`+noise+`void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;float a=fb(vec3(q*2.3+key,tm*.54-key)),b=fb(vec3(q*4.+a,tm*.65+key));float cloud=smoothstep(.21,.69,a*.64+.36*b)*(1.-smoothstep(.15,1.,r));vec3 soot=mix(vec3(.021,.014,.016),vec3(.23,.087,.038),a*b);gl_FragColor=vec4(soot,cloud*density);`+FEND+'}',{},{transparent:true,depthWrite:false});
const vapour=new T.Points(sg,smM);all.add(vapour);vapour.renderOrder=2;vapour.frustumCulled=false;
function ashClouds(t){let n=0;for(let i=0;i<SCOUNT;i++){let [a,b,c,d,e,f,h]=seeds[205+i],birth=i<9?.375+.09*a:.996+.20*a,life=i<9?.16+.12*b:.47+1.22*b,u=(t-birth)/life;if(u<=0||u>=1)continue;let phi=Q*c,rr=i<9?.42+.25*d:(.92+3.79*a)+(1-(1-u)**2)*(.56+.98*d);sp[n*3]=x0+rr*Math.cos(phi)+.15*Math.sin(phi+u*5.);sp[n*3+1]=i<9?.15+2.85*u:.16+.51*e+.66*u;sp[n*3+2]=z0+rr*Math.sin(phi);sz[n]=(.35+.68*f)*(1.+1.24*u);sa[n]=Math.sin(P*u)**.83*(.36+.31*h)*(i<9?.70:1.);ss[n]=phi;n++;}sg.setDrawRange(0,n);vapour.visible=n>0;for(let a of Object.values(sg.attributes))a.needsUpdate=true;}


const qHand=new T.Quaternion(),upAxis=V(0,1,0),aimV=V();
function aim(t){let launch=sm(.325,.47,t),plunge=sm(.49,.69,t),rest=sm(1.03,1.56,t);return aimV.set(.11+.13*launch-.09*plunge,mix(mix(-.16,.93,launch),-.96,plunge)+1.86*rest,mix(-.96,-.28,launch)-.05*plunge+.23*rest).normalize();}
function pose(t){
const crouch=env(-.05,.15,.33,.53,t),dash=sm(.17,.37,t),up=sm(.37,.62,t),down=sm(.85,.95,t),air=up*(1-down),landing=env(.93,.97,1.12,1.39,t);
caster.root.position.set(mix(base.x,x0-.49,dash)-.30*sm(.365,.54,t)*(1-.42*sm(.941,1.24,t)),0,mix(base.z,z0+2.29,dash)-1.80*sm(.36,.59,t)-.52*env(.837,.943,1.031,1.174,t));caster.pose({y:-.20*crouch-.36*landing,cui:.64*crouch+.58*landing-.17*up*(1-down),van:.42*env(.12,.19,.35,.5,t),vaiP:[-.88-1.22*sm(.33,.43,t)*(1-sm(.85,.98,t)),.41,0],khuyuP:.34+.48*crouch,vaiT:[-.72+.48*air,.52+.49*air,0],khuyuT:.68+.31*air,duiP:-.65*crouch-.30*air-.88*landing,duiT:.44*crouch-.13*air+.36*landing,goiP:1.19*crouch+.41*air+1.18*landing,goiT:.47*crouch+.84*air});
const flip=P*(sm(.37,.62,t)-sm(.910,1.032,t));caster.body.rotation.x=flip;caster.body.position.y+=5.78*air+.98*(1-Math.cos(flip))+.32*Math.sin(P*sm(.912,1.036,t))+.33*env(.879,.937,.996,1.134,t);caster.root.updateMatrixWorld(true);
const pike=aim(t),hw=caster.worldHand('P'),lockUp=env(.258,.348,.417,.509,t),lockDown=env(.839,.865,1.182,1.52,t);
let lenGrip=2.06;
if(lockUp>.00001||lockDown>.00001){let high=lockDown>lockUp,h=high?(.075+3.67*(1-sm(.851,.950,t))):(1.46-.83*(1-sm(.310,.371,t))+3.10*sm(.371,.516,t));
const dest=V(x0+(high?0:.18),h,z0-(high?0:.14)).sub(hw),len=dest.length(),w=high?lockDown:lockUp;pike.lerp(dest.normalize(),w).normalize();lenGrip=mix(2.06,Math.min(2.55,len),w);}
if(pike.y<-.001)lenGrip=Math.min(lenGrip,Math.max(.14,(hw.y-.058)/(-pike.y)));
caster.j.tayP.getWorldQuaternion(qHand);spear.quaternion.setFromUnitVectors(upAxis,pike).premultiply(qHand.invert());spear.position.copy(pike).multiplyScalar(lenGrip-2.06).applyQuaternion(qHand);spear.updateMatrixWorld(true);spear.localToWorld(spearTip.set(0,2.06,0));
enemies.forEach((e,i)=>{let target=i===0,arrive=sm(-.012,.360,t),rise=env(.37,.56,.78,.95,t),hitT=.96+.12*cl(Math.hypot(enemyBase[i].x-x0,enemyBase[i].z-z0)/6.25),u=cl((t-hitT)/.42),push=sm(hitT,hitT+.27,t);let dx=enemyBase[i].x-x0,dz=enemyBase[i].z-z0,n=Math.hypot(dx,dz)||1;e.root.position.copy(enemyBase[i]);if(target){e.root.position.x=mix(e.root.position.x,x0+.18,arrive);e.root.position.z=mix(e.root.position.z,z0-.14,arrive)}
e.root.position.x+=dx/n*(target?.56:.68)*push;e.root.position.z+=dz/n*(target?.56:.68)*push;e.pose({y:(target?2.97*rise:0)+.36*Math.sin(P*u),cui:(target?-.69*rise:0)-.73*Math.sin(P*u),nghieng:(target?.22*rise:.07*Math.sin(i))*Math.sin(P*(target?rise*.48:u)),vaiP:[-.38*(target?rise:0),.14+.83*Math.sin(P*u),0],vaiT:[-.55*(target?rise:0),.21+.55*Math.sin(P*u),0],duiP:(target?-.6*env(-.01,.06,.28,.36,t)*Math.sin(t*27.):0)-.41*(target?rise:0)-.34*Math.sin(P*u),goiP:(target?.37*env(-.01,.06,.28,.36,t)*(1+Math.sin(t*27.)):0)+1.14*(target?rise:0)+.74*Math.sin(P*u),goiT:.83*(target?rise:0)+.56*Math.sin(P*u),duiT:(target?.61*env(-.01,.06,.28,.36,t)*Math.sin(t*27.):0)+.32*(target?rise:0)-.12*Math.sin(P*u)});});
}
function tick(t){
tm.value=t;pose(t);let open=sm(.13,.235,t),wa=env(-.02,.07,.348,.415,t);wgrp.visible=wa>.002;wgrp.position.copy(caster.root.position);wgrp.position.y=1.51-.14*env(0,.15,.37,.5,t);wgrp.rotation.y=caster.root.rotation.y+.27*open;wgrp.scale.setScalar(wa);wg.forEach((w,i)=>{let sg=i?1:-1;w.rotation.set(-.33+.38*open,sg*(1-open)*1.36,sg*((1-open)*.91+.20+.075*Math.sin(t*30)));});
sH.position.copy(caster.root.position);sH.position.y=.027;sH.position.x+=1.18;sH.position.z+=.12;sH.rotation.z=.28;sH.visible=t>.04&&t<.43;shadowMat.opacity=env(.04,.15,.33,.43,t)*.97;
let rad=.75*env(.49,.65,.841,.918,t);sun.visible=rad>.001;sun.scale.setScalar(rad);sun.position.set(x0-1.04,6.76,z0-.43);const coalesce=sm(.836,.900,t);sun.position.lerp(spearTip,coalesce);sun.rotation.y=t*.30;halo.visible=sun.visible;halo.position.copy(sun.position);halo.quaternion.copy(camera.quaternion);halo.scale.setScalar(rad*2.56);haloM.uniforms.hAlpha.value=.74;solarAura.visible=sun.visible;solarAura.position.copy(sun.position);solarAura.quaternion.copy(camera.quaternion);solarAura.scale.setScalar(rad*1.61);
let lift=sm(.37,.51,t),col=env(.345,.40,.55,.68,t);column.visible=col>.001;column.position.set(x0,0,z0);column.rotation.y=t*13.4;column.scale.set(col,5*lift,col);
let u=cl((t-.95)/.29),ww=env(.94,.975,1.14,1.36,t);wave.visible=ww>.001;wave.position.set(x0,.035,z0);const rr=6.25*(1-(1-u)**2);wave.scale.set(rr,1.08*ww,rr);waveM.uniforms.fade.value=ww;
let pre=env(.585,.66,.927,.967,t);sheath.visible=pre>.001;sheath.material.opacity=.224*pre;
let hit=env(.929,.975,1.037,1.21,t),tr=env(.08,.16,.43,.57,t);
lamp.position.copy(spearTip);lamp.intensity=2.6*wa+4.1*tr+3.9*col+14.1*hit+2.35*rad;
floorLamp.position.set(x0,.51,z0).lerp(sun.position,env(.50,.66,.855,.939,t));floorLamp.intensity=8.3*rad+3.8*col+18.*hit+1.75*env(.965,1.15,1.42,2.7,t);
let scor=env(.95,.986,3.16,4.46,t);ground.visible=scor>.001;floorU.amount.value=scor*(.24+.76*sm(1.055,1.29,t));floorU.heated.value=(.26+.74*sm(1.06,1.26,t))*(1-sm(2.3,4.15,t));floorU.cool.value=sm(1.22,3.80,t)*1.12;floorU.rad.value=(rr/6.50)*.98;
wave2.visible=wave.visible;wave2.position.copy(wave.position);wave2.scale.set(rr*1.035,.84*ww,rr*1.035);wave2.rotation.y=.061;wave2M.uniforms.fade.value=.77*ww;
ashClouds(t);trails(t);sparks(t);feathers(t);}
return {update:tick,dispose(){const resources=new Set([grey,coal,shadowMap,curvem,cvShader]);for(const group of [all,spear]){group.removeFromParent();group.traverse(o=>{if(o.geometry)resources.add(o.geometry);if(o.material)resources.add(o.material);if(o.isInstancedMesh||o.isLight)resources.add(o)})}for(const r of resources)r.dispose?.();caster.root.position.copy(base);caster.pose();enemies.forEach((e,i)=>{e.root.position.copy(enemyBase[i]);e.pose()})}};
}
