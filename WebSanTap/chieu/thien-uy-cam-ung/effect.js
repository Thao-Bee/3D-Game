// THIÊN UY CẢM ỨNG — a place governed by Heaven, not a blast.
// Each pose, count, and mark is sampled from absolute world time.
export const meta={id:'thien-uy-cam-ung',ten:'Thiên Uy Cảm Ứng',nguoi:'Lục Kinh Trập',he:'Lôi',loai:'Lĩnh vực',giay:7,tha:.8,bo:'vong',moTa:'Trời đang nhìn; mỗi lần xuất chiêu ghi một khóa sét, đủ ba lần mới bị thiên uy giáng.',nhip:[[0,'Hé vỏ'],[.8,'Luật trời'],[1.19,'Ghi lần một'],[1.98,'Ghi lần hai'],[2.94,'Đủ ba lần'],[3.45,'Thiên uy giáng'],[6,'Thu lĩnh vực']]};
export function createEffect({THREE:T,scene,caster,enemies,camera,rng,seed}){
const G=new T.Group();G.name='Thiên Uy Cảm Ứng';scene.add(G);
const U=value=>({value}),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),PI=Math.PI,TAU=PI*2,cl=v=>Math.max(0,Math.min(1,v)),S=(a,b,x)=>{let k=cl((x-a)/(b-a));return k*k*(3-2*k)},L=(a,b,k)=>a+(b-a)*k;
const rand=rng(seed^0x782bdc13),R=(a,b)=>L(a,b,rand()),C=x=>new T.Color(x),up=V(0,1,0),tmp=new T.Object3D(),q0=V(),q1=V(),q2=V(),axis=V(),home=enemies.map(e=>e.root.position.clone());
const END=`
#include <tonemapping_fragment>
#include <colorspace_fragment>
`;
const NOISE=`
float hs(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.z)*p.y);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1)),f.x),f.y),f.z);}
float fb(vec3 p){return .57*n3(p)+.30*n3(p*2.11+3.9)+.13*n3(p*4.23-7.4);}
`;
const worldV=`varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
const uvV=`varying vec2 v;varying vec3 w;void main(){v=uv;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
function M(un,vs,fs,opt={}){return new T.ShaderMaterial({uniforms:un,vertexShader:vs,fragmentShader:fs,...opt})}
function mesh(g,m,p=G){let o=new T.Mesh(g,m);o.frustumCulled=false;p.add(o);return o}
function basic(color,opts={}){return new T.MeshBasicMaterial({color,...opts})}
function standard(color,roughness=.55,metalness=.08,opts={}){return new T.MeshStandardMaterial({color,roughness,metalness,...opts})}
const darkSteel=standard(0x191722,.44,.52),steel=standard(0x858394,.32,.47),violetMetal=standard(0x41315f,.42,.49);
const pos=new T.Vector3(),normal=new T.Vector3(),tangent=new T.Vector3(),binormal=new T.Vector3();
function tube(path,width,sides=6,ell=1){const pp=[],ii=[],uvs=[];for(let j=0;j<path.length;j++){tangent.subVectors(path[Math.min(j+1,path.length-1)],path[Math.max(j-1,0)]).normalize();normal.crossVectors(tangent,Math.abs(tangent.y)>.92?V(1,0,0):up).normalize();binormal.crossVectors(tangent,normal).normalize();for(let k=0;k<sides;k++){let a=k*TAU/sides;pos.copy(path[j]).addScaledVector(normal,Math.cos(a)*width[j]).addScaledVector(binormal,Math.sin(a)*width[j]*ell);pp.push(pos.x,pos.y,pos.z);uvs.push(k/sides,j/(path.length-1));if(j<path.length-1){let u=j*sides+k,v=j*sides+(k+1)%sides;ii.push(u,u+sides,v,v,u+sides,v+sides)}}}let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pp,3));g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));g.setIndex(ii);g.computeVertexNormals();return g}
const fieldAt=t=>S(0,.8,t)*(1-S(6.04,7,t));
const ruleAt=t=>S(.61,.88,t)*(1-S(6.13,6.95,t));
const HIT=3.45;
// The entire arena becomes a quiet storm court. Matte slate replaces the floor tint, still showing arena tiles.
// Only the outer edge and faint roots carry power; the middle remains playable.
const floorM=M({t:U(0),amount:U(0),radius:U(0),hit:U(0),target:U(V())},worldV,`varying vec3 w;uniform float t,amount,radius,hit;uniform vec3 target;`+NOISE+`
void main(){vec2 p=w.xz;float r=length(p);if(r>9.02)discard;float a=atan(p.y,p.x),grain=fb(vec3(p*1.36,.31));
float edge=1.-smoothstep(radius-.20,radius+.12,r);
float f=fb(vec3(p*.39,1.3)),sheet=1.-smoothstep(.16,.76,grain);
vec3 slate=mix(vec3(.007,.011,.025),vec3(.041,.055,.105),.18+.65*f);
float sub=abs(sin((abs(p.x)-abs(p.y))*.62+.70*(grain-.5)));float ledge=pow(max(0.,1.-sub),14.);
float peripheral=smoothstep(4.8,8.85,r);
float roots=ledge*peripheral*(.22+.78*smoothstep(.34,.67,grain));
slate+=vec3(.065,.025,.13)*roots*.64;
float rimD=(r-8.90)*17.;float rim=exp(-rimD*rimD);slate+=vec3(.26,.11,.57)*rim*.27;
vec2 d=p-target.xz;float q=length(d),ang=atan(d.y,d.x);float cuts=pow(max(0.,1.-abs(sin(ang*3.5+1.1*fb(vec3(d*4.,2.1))))),15.)*exp(-q*1.45);slate=mix(slate,vec3(.012,.009,.020),hit*cuts*.74);
slate+=vec3(.28,.09,.56)*hit*cuts*.34;
gl_FragColor=vec4(slate,amount*edge*(.57+.18*sheet));`+END+`}`,{transparent:true,depthWrite:false,side:T.DoubleSide});
const floor=mesh(new T.PlaneGeometry(18.05,18.05),floorM);floor.rotation.x=-PI/2;floor.position.y=.025;floor.renderOrder=0;
const rimGeo=(()=>{let p=[],uv=[],ix=[],N=280;for(let j=0;j<=N;j++){let a=j/N*TAU;for(let k=0;k<3;k++){let rr=k===0?8.87:k===1?8.96:9.0,yy=k===0?.035:k===1?.093+.022*Math.sin(a*17):.036;p.push(rr*Math.cos(a),yy,rr*Math.sin(a));uv.push(j/N,k/2);if(j<N&&k<2){let z=j*3+k;ix.push(z,z+3,z+1,z+1,z+3,z+4)}}}let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);return g})();
const rimM=M({t:U(0),amount:U(0),close:U(0)},uvV,`varying vec2 v;varying vec3 w;uniform float t,amount,close;`+NOISE+`
void main(){float a=v.x*6.283185;float k=abs(fract((a-.436332)/1.570796+.5)-.5)*2.;float reach=1.-smoothstep(close-.045,close+.045,k);float side=sin(v.y*3.14159);
float noise0=fb(vec3(cos(a)*8.,sin(a)*8.,t*.21));float d=.20+.44*noise0;
vec3 c=mix(vec3(.105,.042,.24),vec3(.42,.22,.79),d+.20*side);
gl_FragColor=vec4(c,amount*reach*(.12+.30*side)*(.40+.60*noise0));`+END+`}`,{transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true});
const rim=mesh(rimGeo,rimM);rim.name='Mép lĩnh vực bán kính 9';rim.renderOrder=1;
// The ceiling is a genuine thin volume, not a projected circle. Open air remains below it.
const CEIL=5.96;
const skyM=M({t:U(0),amount:U(0),radius:U(0),ctr:U(V(0,CEIL,0)),target:U(V()),strike:U(0)},worldV,`varying vec3 w;uniform float t,amount,radius,strike;uniform vec3 ctr,target;`+NOISE+`
void main(){vec3 halfB=vec3(10.5,1.7,10.5),dr=normalize(w-cameraPosition),eye=cameraPosition-ctr,inv=1./dr;
vec3 aa=(-halfB-eye)*inv,bb=(halfB-eye)*inv,en=min(aa,bb),ex=max(aa,bb);
float lo=max(0.,max(en.x,max(en.y,en.z))),hi=min(ex.x,min(ex.y,ex.z));if(hi<=lo)discard;
float dt=(hi-lo)/14.,tr=1.;vec3 sum=vec3(0.);float jitt=.22+.56*hs(vec3(floor(gl_FragCoord.xy),1.4));
for(int i=0;i<14;i++){if(tr<.13)break;vec3 p=eye+dr*(lo+(float(i)+jitt)*dt);float r=length(p.xz);if(r>10.5||abs(p.y)>1.64)continue;float edge=1.-smoothstep(radius-.35,radius+.03,r);edge=mix(edge,1.,step(8.9,radius));if(r>4.)edge*=1.-smoothstep(5.2,10.4,r+2.4*(n3(vec3(p.xz*.55,t*.12))-.5));
if(edge<.002)continue;
vec2 shear=p.xz+vec2(.12*t,-.08*t)+vec2(.7*p.y,.3*p.y);float bulk=fb(vec3(shear*.42,1.7+p.y*1.42));float fine=n3(vec3(shear*1.75,p.y*2.4+3.));float m=(p.y+.25-2.2*(bulk-.5)-.5*(fine-.5))/.62;
float haze=exp(-m*m)*smoothstep(.22,.66,bulk)*(.38+.62*fine)*(1.-smoothstep(1.2,1.65,abs(p.y)));
if(haze*edge<.012)continue;float veins=(1.-smoothstep(.013,.049,abs(fb(vec3(shear*.84,p.y*.61+4.7))-.505)))*smoothstep(.35,.67,bulk);
float lip=exp(-abs(p.y+.28)*8.);float density=amount*haze*edge*(.67+.32*smoothstep(4.5,8.7,r));
vec3 col=mix(vec3(.025,.029,.055),vec3(.26,.31,.42),.29+.52*bulk+.12*fine);
col*=.66+.48*smoothstep(-.58,.48,p.y);col+=vec3(.20,.09,.49)*veins*(.38+.62*lip);
float d=length(p.xz-target.xz);col+=vec3(.21,.09,.48)*strike*exp(-d*d*.95);
float a=1.-exp(-density*dt*1.49);sum+=col*a*tr;tr*=1.-a;}
float a=1.-tr;if(a<.005)discard;gl_FragColor=vec4(sum/max(.001,a),a);`+END+`}`,{side:T.BackSide,transparent:true,depthWrite:false});
const cloud=mesh(new T.BoxGeometry(21,3.4,21),skyM);cloud.position.y=CEIL;cloud.renderOrder=5;cloud.name='Trần mây thiên uy mỏng';
const pinM=M({amount:U(0),t:U(0)},`varying vec2 v;varying vec3 w,n;void main(){v=uv;w=(modelMatrix*vec4(position,1.)).xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,`varying vec2 v;varying vec3 w,n;uniform float amount,t;void main(){float facing=abs(dot(normalize(n),normalize(cameraPosition-w)));float edge=pow(1.-facing,2.15);float top=sin(v.y*3.14159);float f=.5+.5*sin(v.y*13.+.3);vec3 c=mix(vec3(.029,.014,.083),vec3(.40,.228,.71),.24+.46*facing+.28*edge);c+=vec3(.25,.14,.54)*edge*.49;gl_FragColor=vec4(c,amount*(.62+.38*top));`+END+`}`,{transparent:true,depthWrite:false,side:T.FrontSide});
const pinCoreM=basic(0xd5c0ff,{transparent:true,opacity:.77,depthWrite:false});
const pinBranchM=basic(0x9776da,{transparent:true,opacity:.42,depthWrite:false});
const pinAuraM=M({a:U(0)},`varying vec2 v;varying vec3 w,n;void main(){v=uv;w=(modelMatrix*vec4(position,1.)).xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,`varying vec2 v;varying vec3 w,n;uniform float a;void main(){float f=abs(dot(normalize(n),normalize(cameraPosition-w)));float tip=pow(max(0.,sin(v.y*3.14159)),.7);gl_FragColor=vec4(vec3(.21,.09,.44),a*tip*.11*f*f);`+END+`}`,{transparent:true,depthWrite:false,side:T.FrontSide});
const pins=[],pinBases=[];
for(let j=0;j<4;j++){let a=PI*(25/180)+j*PI*.5,b=V(Math.cos(a)*8.05,0,Math.sin(a)*8.05);pinBases.push(b);let g=new T.Group();g.position.copy(b);G.add(g);g.name='Kim lôi thứ '+(j+1);
let p=[V(0,.045,0),V(.037,.66,.014),V(-.042,1.43,.019),V(.024,2.26,-.027),V(-.021,3.20,.014),V(.015,4.12,-.02),V(0,5.49,0)];
let widths=[.004,.068,.137,.105,.085,.058,.001],body=mesh(tube(p,widths,7,.70),pinM.clone(),g);body.material.uniforms.t=pinM.uniforms.t;body.renderOrder=2;
let core=mesh(tube(p,widths.map((r,i)=>r*.20+.006*(i!==0&&i!==6)),5,.76),pinCoreM.clone(),g);core.renderOrder=4;
let aura=mesh(tube(p,widths.map(r=>r*2.9+.018),10),pinAuraM.clone(),g);aura.renderOrder=3;
for(let k=0;k<3;k++){let h=1.1+k*1.17,dir=a+k*2.13;let points=[V(0,h,0),V(Math.cos(dir)*.19,h+.38,Math.sin(dir)*.19),V(Math.cos(dir)*.08,h+.71,Math.sin(dir)*.08)];let o=mesh(tube(points,[.012,.018,.001],4),pinBranchM.clone(),g);o.renderOrder=3;}
pins.push({g,body,core,aura});}

const veins=[],roots=[],veinM=basic(0x8e81ce,{transparent:true,opacity:0,depthWrite:false}),rootM=basic(0x5c438d,{transparent:true,opacity:0,depthWrite:false});
function quietPath(arr,m,store,width,order){let w=arr.map((_,i)=>Math.max(.004,width*(.28+.72*Math.sin(PI*(i+.5)/arr.length))));let o=mesh(tube(arr,w,5),m);o.renderOrder=order;store.push(o);}
for(let j=0;j<4;j++){let b=pinBases[j],theta=Math.atan2(b.z,b.x),arr=[];
for(let k=0;k<=10;k++){let u=k/10,r=L(8.03,1.65,u),a=theta+.25*Math.sin(PI*u)+.045*Math.sin(k*2.1+j);arr.push(V(r*Math.cos(a),5.46-.075*Math.sin(k*.81+j),r*Math.sin(a)))}
quietPath(arr,veinM,veins,.029,5.4);
for(let k of [3,6,8]){let root=arr[k],a=theta+(k%2===0?1.14:-1.17),size= L(1.4,2.6,k/10),pp=[root.clone()];
for(let h=1;h<=4;h++){let u=h/4,cur=a+.34*Math.sin(h*2.17+j);pp.push(root.clone().add(V(Math.cos(cur)*size*u,.05*Math.sin(h*1.8+j),Math.sin(cur)*size*u)))}
if(pp.at(-1).lengthSq()>10000)continue;quietPath(pp,veinM,veins,.013,5.4);}
let ground=[];for(let k=0;k<=8;k++){let u=k/8,r=L(8.05,4.8,u),a=theta+.11*Math.sin(u*PI)+.043*Math.sin(j+k*2.1);ground.push(V(r*Math.cos(a),.033,r*Math.sin(a)))}quietPath(ground,rootM,roots,.031,1.3);
for(let k of [2,5]){let root=ground[k],a=theta+(k===2?1.51:-1.47),pp=[root.clone()];for(let h=1;h<=3;h++){let u=h/3,an=a+.19*Math.sin(h*2.2+j);pp.push(root.clone().add(V(Math.cos(an)*.98*u,0,Math.sin(an)*.98*u)))}quietPath(pp,rootM,roots,.018,1.3);}
}
function pinState(t){for(let j=0;j<4;j++){let p=pins[j],s=S(.09+j*.09,.58+j*.067,t),off=1-S(6.06+j*.15,6.27+j*.15,t),k=s*off;p.g.visible=k>.003;p.g.scale.set(1,Math.max(.04,s),1);p.body.material.uniforms.amount.value=k;p.core.material.opacity=.66*k;p.aura.material.uniforms.a.value=k;p.g.children.slice(3).forEach(o=>o.material.opacity=.33*k);}pinM.uniforms.t.value=t;}
// A physically present diffuse ground-pressure mark under each needle.
const pinDustM=M({amount:U(0),t:U(0)},uvV,`varying vec2 v;varying vec3 w;uniform float amount,t;`+NOISE+`void main(){vec2 p=v*2.-1.;float r=length(p),a=atan(p.y,p.x);float n=fb(vec3(p*6.,.4));float rad=exp(-r*5.),fracture=pow(.5+.5*cos(a*5.+n*4.),13.)*exp(-r*2.9);float alpha=amount*(rad*.38+fracture*.26)*(1.-smoothstep(.67,1.,r));vec3 c=mix(vec3(.026,.016,.065),vec3(.30,.15,.58),rad*.63);gl_FragColor=vec4(c,alpha);`+END+`}`,{transparent:true,depthWrite:false});
const bases=pinBases.map(b=>{let o=mesh(new T.PlaneGeometry(2.9,2.9),pinDustM);o.position.copy(b);o.position.y=.036;o.rotation.x=-PI/2;o.renderOrder=1;return o});
const grassN=520,grassSeed=Array.from({length:grassN},(_,i)=>{let a=R(0,TAU),r=i<460?R(6.25,8.86):R(1.5,5.9);return{x:r*Math.cos(a),z:r*Math.sin(a),h:R(.16,.48),r:R(.055,.114),a:R(0,TAU),f:R(0,1),lean:R(.32,.98)}});
const leafG=new T.BufferGeometry(),lp=[],li=[];
// Three separated slender blades in every tuft, with a vein-fold; natural silhouette under grazing light.
for(let b=0;b<3;b++){let angle=b*2.39996,r= b===0?0:.34,h=b===0?1:.70+.17*b,ca=Math.cos(angle),sa=Math.sin(angle);
let shape=[[-.36,0,0],[.36,0,0],[-.18,.54,.07],[.17,.46,.09],[0,1,.24],[0,.41,-.095]],off=lp.length/3;for(let [x,y,z] of shape){let xx=x+r,zz=z+b*.13;lp.push(xx*ca-zz*sa,y*h,xx*sa+zz*ca)}for(let k of [0,5,2,0,1,5,1,3,5,2,5,4,5,3,4])li.push(off+k)}
leafG.setAttribute('position',new T.Float32BufferAttribute(lp,3));leafG.setIndex(li);leafG.computeVertexNormals();
const grass=new T.InstancedMesh(leafG,standard(0xffffff,.88,0,{side:T.DoubleSide}),grassN);grass.frustumCulled=false;grass.name='Cỏ dựng vì tĩnh điện';G.add(grass);grass.instanceMatrix.setUsage(T.DynamicDrawUsage);for(let i=0;i<grassN;i++)grass.setColorAt(i,new T.Color().setHSL(.28+grassSeed[i].f*.15,.12+grassSeed[i].f*.13,.14+grassSeed[i].f*.16));
function grassState(t){let a=S(.03,.56,t)*(1-S(6.20,6.98,t));grass.visible=t<6.99&&a>.002;for(let i=0;i<grassN;i++){let p=grassSeed[i],start=S(.01+p.f*.19,.34+p.f*.26,t),fall=S(6.11+p.f*.31,6.78+p.f*.18,t);let active=start*(1-fall);tmp.position.set(p.x,.016,p.z);tmp.rotation.set((1-active)*p.lean*1.38+.023*active*Math.sin(p.f*TAU+t*.74),p.a,(1-active)*.32);tmp.scale.set(p.r*start*(1-fall),p.h*start*(1-.36*fall),p.r*start*(1-fall));tmp.updateMatrix();grass.setMatrixAt(i,tmp.matrix);}grass.instanceMatrix.needsUpdate=true;}
// Dust levitates as static-charge filaments rather than glittering fireworks.
const NPT=360,particles=Array.from({length:NPT},(_,i)=>{let a=R(0,TAU),r=R(1.1,8.84);return{x:r*Math.cos(a),z:r*Math.sin(a),h:R(.08,.78),s:R(.012,.039),a:R(0,TAU),lag:R(0,.38),v:R(.13,.61)}});
const pg=new T.BufferGeometry(),pa=new T.BufferAttribute(new Float32Array(NPT*3),3).setUsage(T.DynamicDrawUsage),pd=new T.BufferAttribute(new Float32Array(NPT*3),3).setUsage(T.DynamicDrawUsage);pg.setAttribute('position',pa);pg.setAttribute('par',pd);
const dustM=M({},`attribute vec3 par;varying vec3 a;void main(){a=par;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=clamp(par.x*720./max(1.,-p.z),1.,7.5);gl_Position=projectionMatrix*p;}`,`varying vec3 a;void main(){vec2 q=gl_PointCoord-.5;float r=length(q*vec2(1.4,.77));float f=(1.-smoothstep(.12,.49,r))*a.y;gl_FragColor=vec4(mix(vec3(.27,.27,.34),vec3(.49,.44,.65),a.z),f);`+END+`}`,{transparent:true,depthWrite:false});
const dust=new T.Points(pg,dustM);dust.frustumCulled=false;dust.renderOrder=3;G.add(dust);
function dustState(t){let n=0;for(let p of particles){let start=S(.08+p.lag,.58+p.lag,t),fade=1-S(6.05+p.lag*.6,6.99,t);if(start*fade<.006)continue;let y=(p.h+.035*Math.sin(t*p.v+p.a))*start*fade;pa.setXYZ(n,p.x+.035*Math.sin(p.a+t*p.v),y+.024,p.z+.024*Math.cos(p.a+t*p.v));pd.setXYZ(n,p.s,start*fade*.69,.5+.5*Math.sin(p.a));n++;}pg.setDrawRange(0,n);pa.needsUpdate=pd.needsUpdate=true;dust.visible=n>0;}
// Five fighters can break the rule; the closest ally receives a calm rim and never gets a mark.
let ally=home.reduce((b,p,i)=>p.distanceToSquared(caster.root.position)<home[b].distanceToSquared(caster.root.position)?i:b,0);
let others=home.map((_,i)=>i).filter(i=>i!==ally).sort((a,b)=>home[b].x-home[a].x),offender=others[0];
const schedules=new Map([[offender,[1.19,1.98,2.94]],[others[1],[1.50,3.91]],[others[2],[1.37]],[others[3],[2.15,4.65]],[others[4],[2.42,5.16]]]);
const allyUniform=U(0),allyColor=U(C(0xa9b8ff)),replaced=[],cloneMats=new Set();
enemies[ally].root.traverse(o=>{if(!o.material?.isMeshStandardMaterial)return;let old=o.material,m=old.clone();m.onBeforeCompile=sh=>{sh.uniforms.allyAmt=allyUniform;sh.uniforms.allyCol=allyColor;sh.fragmentShader='uniform float allyAmt;uniform vec3 allyCol;\n'+sh.fragmentShader.replace('#include <opaque_fragment>','outgoingLight+=allyCol*allyAmt*pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),2.8);\n#include <opaque_fragment>')};m.customProgramCacheKey=()=>'thien-uy-ally-rim';o.material=m;replaced.push([o,old]);cloneMats.add(m);});
const allyPatchM=M({a:U(0)},uvV,`varying vec2 v;uniform float a;void main(){float r=length(v*2.-1.);float m=exp(-r*r*4.)*(1.-smoothstep(.63,.99,r));gl_FragColor=vec4(vec3(.22,.31,.54),a*m*.28);`+END+`}`,{transparent:true,depthWrite:false,blending:T.AdditiveBlending});
const allyPatch=mesh(new T.PlaneGeometry(2.5,2.5),allyPatchM);allyPatch.rotation.x=-PI/2;allyPatch.position.copy(home[ally]);allyPatch.position.y=.045;allyPatch.renderOrder=1;
const practiceG=new T.BoxGeometry(.065,.74,.028),handleG=new T.CylinderGeometry(.044,.044,.15,7),blades=[];
for(let i of others){let w=new T.Group();enemies[i].j.tayP.add(w);w.rotation.z=.31;let blade=mesh(practiceG,steel,w);blade.position.y=.47;let gr=mesh(handleG,darkSteel,w);gr.position.y=.045;blades.push(w);}
// Mark geometry: countable, separate angular 3D shoulder locks. Inner silver narrow and outer violet dark.
const ringData=[],ringPath=[];
for(let j=0;j<=36;j++){let a=j/36*TAU,k=1+.025*Math.sin(a*7)+.014*Math.sin(a*11+.7);ringPath.push(V(.60*Math.cos(a)*k,.042*Math.sin(a*5+.3),.44*Math.sin(a)*k));}
const ringBodyG=tube(ringPath,ringPath.map((p,i)=>.037+.011*Math.sin(i*.77)**2),6);
const ringEdgeG=tube(ringPath,ringPath.map((p,i)=>.011+.004*Math.sin(i*.53)**2),5);
const ringMistG=tube(ringPath,ringPath.map((p,i)=>.082+.012*Math.sin(i*.6)**2),8);
const markerM=M({a:U(0)},`varying vec3 w,n;void main(){w=(modelMatrix*vec4(position,1.)).xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,`varying vec3 w,n;uniform float a;void main(){float f=abs(dot(normalize(n),normalize(cameraPosition-w)));gl_FragColor=vec4(vec3(.36,.14,.78),a*.18*f*f);`+END+`}`,{transparent:true,depthWrite:false,side:T.FrontSide});
for(let i of others){let marks=[];for(let k=0;k<3;k++){let gr=new T.Group();gr.name='Khóa vai '+(k+1);G.add(gr);let body=mesh(ringBodyG,basic(0x7448ca,{transparent:true,opacity:0,depthWrite:false}),gr),edge=mesh(ringEdgeG,basic(0xf1e9ff,{transparent:true,opacity:0,depthWrite:false}),gr),mist=mesh(ringMistG,markerM.clone(),gr);body.renderOrder=7;edge.renderOrder=8;mist.renderOrder=6;gr.visible=false;marks.push({gr,body,edge,mist});}ringData.push({i,marks});}
function pulse(t,at){let lead=S(at-.27,at-.11,t),hit=S(at-.095,at+.025,t),recover=1-S(at+.06,at+.27,t);return{lead:lead*(1-hit),strike:hit*recover,drive:lead*recover}}
function enemyState(t){for(let i=0;i<enemies.length;i++){let e=enemies[i],sched=schedules.get(i)||[],wind=0,attack=0,drive=0;for(let at of sched){let p=pulse(t,at);wind=Math.max(wind,p.lead);attack=Math.max(attack,p.strike);drive=Math.max(drive,p.drive)}
let stagger=i===offender?S(HIT,HIT+.085,t)*(1-S(4.78,5.51,t)):0,after=stagger*(.88+.12*Math.sin((t-HIT)*12));let dodge=(i===ally?.07*ruleAt(t):0);
e.pose({cui:.09*wind-.19*attack+.29*after,van:.37*wind-.56*attack+.11*after,nghieng:.07*wind-.11*attack-.09*after,vaiP:[-.39-.88*wind-.87*attack+.34*after,.17+.30*wind-.25*attack,.16+.79*wind-.52*attack],khuyuP:.28+.94*wind-.23*attack+.44*after,vaiT:[-.18-.35*drive,.18,.20],khuyuT:.30+.42*drive,duiP:-.10*wind+.24*after,duiT:.08*wind-.14*after,goiP:.12*wind+.47*after,goiT:.08*drive+.52*after,cuiDau:-.07*wind+.15*after});e.root.position.copy(home[i]);e.root.position.y=i===offender?-.16*after:0;
}
for(let {i,marks} of ringData){let sched=schedules.get(i);let e=enemies[i],c=e.worldChest();for(let k=0;k<3;k++){let at=sched[k]??99,mark=marks[k],age=t-at,appear=S(0,.10,age),clear=i===offender?1-S(HIT+.03,HIT+.27+k*.04,t):1-S(6.02+k*.10,6.72+k*.07,t);
let a=appear*clear;mark.gr.visible=a>.006;mark.gr.position.copy(c);mark.gr.position.y+=.22-k*.245;mark.gr.rotation.set(.105*Math.sin(k*2.13+i*.8),e.root.rotation.y+k*.48,.09*Math.cos(k*2.4+i));let burst=1+.15*Math.exp(-Math.max(0,age)*13)*(age>0?1:0);mark.gr.scale.setScalar((.82+.18*appear)*burst);
mark.body.material.opacity=.78*a;mark.edge.material.opacity=.79*a;mark.mist.material.uniforms.a.value=a;}
}allyUniform.value=.49*ruleAt(t);allyPatchM.uniforms.a.value=ruleAt(t);allyPatch.visible=ruleAt(t)>.005;}
// Sheath and small reveal: the weapon stays in the caster's hand after the player regains control.
const sheath=new T.Group();caster.j.tayT.add(sheath);sheath.name='Vỏ đao Kinh Trập';sheath.position.set(.03,-.05,.04);sheath.rotation.set(.09,0,-.57);
const shGeo=tube([V(.12,-1.63,0),V(.08,-1.38,0),V(.022,-.84,0),V(0,-.22,0),V(0,-.025,0)],[.038,.072,.10,.116,.127],8,.65);
mesh(shGeo,darkSteel,sheath);let mouth=mesh(new T.CylinderGeometry(.145,.142,.089,10),violetMetal,sheath);mouth.scale.z=.73;mouth.position.y=-.036;let lip=mesh(new T.CylinderGeometry(.126,.126,.025,10),basic(0x0b0919),sheath);lip.scale.z=.70;lip.position.y=.017;
const saber=new T.Group();sheath.add(saber);let blade=mesh(tube([V(.11,-1.46,0),V(.06,-.86,0),V(.015,-.35,0),V(0,0,0)],[.005,.056,.065,.069],6,.42),steel,saber);
let grip=mesh(new T.CylinderGeometry(.048,.052,.36,8),darkSteel,saber);grip.position.y=.19;let guard=mesh(new T.CylinderGeometry(.161,.158,.055,10),steel,saber);guard.scale.z=.69;guard.position.y=.02;let pommel=mesh(new T.CylinderGeometry(.071,.062,.055,8),violetMetal,saber);pommel.position.y=.38;
const lipLight=mesh(new T.CylinderGeometry(.105,.102,.10,9),basic(0xc6acff,{transparent:true,opacity:0,depthWrite:false}),saber);lipLight.scale.z=.66;lipLight.position.y=-.057;
function casterState(t){let open=S(.075,.52,t)*(1-S(3.18,3.38,t)),rest=S(.51,.80,t),clack=S(3.22,3.38,t)*(1-S(3.38,3.57,t));saber.position.y=.12*open;let shut=S(3.34,3.38,t)*(1-S(3.40,3.46,t));lipLight.material.opacity=.56*open*(.83+.17*Math.sin(t*2.1))+.80*shut;lipLight.visible=open+shut>.006;
if(t<.80){let a=S(0,.47,t),f=a*(1-rest);caster.pose({cui:.052*f,van:-.12*f,vaiT:[-.65*f,.26+.23*f,.10],khuyuT:.15+.27*f,vaiP:[-.28-.65*f,.18+.27*f,-.30*f],khuyuP:.16+.61*f,cuiDau:-.09*f});}else caster.pose({cui:.035*clack,vaiT:[-.12*clack,.12,0],vaiP:[-.38*clack,.12,.08*clack],khuyuP:.12+.33*clack});}
// Only the offender with three locks is connected to this bolt. Straight sky-to-shoulder axis;
// small angular branches break off the axis, never hit a second target.
const target=home[offender].clone(),boltGroup=new T.Group();G.add(boltGroup);boltGroup.position.copy(target);boltGroup.name='Thiên uy — duy nhất địch đủ ba khóa';
const boltPts=Array.from({length:16},(_,j)=>{let h=j/15;return V(j===0||j===15?0:R(-.066,.066)*Math.sin(PI*h),.085+(CEIL-.085)*h,j===0||j===15?0:R(-.06,.06)*Math.sin(PI*h))});
const boltBodyM=basic(0x7940df,{transparent:true,opacity:0,depthWrite:false}),boltCoreM=basic(0xfffaff,{transparent:true,opacity:0,depthWrite:false}),boltHaloM=M({a:U(0)},`varying vec3 w,n;void main(){w=(modelMatrix*vec4(position,1.)).xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,`varying vec3 w,n;uniform float a;void main(){float f=abs(dot(normalize(n),normalize(cameraPosition-w)));gl_FragColor=vec4(vec3(.32,.13,.88),a*.30*f*f);`+END+`}`,{transparent:true,depthWrite:false,side:T.FrontSide,blending:T.AdditiveBlending});
const widths=boltPts.map((p,i)=>(.057+.022*Math.sin(i*1.27)**2)*Math.sin(PI*(i+.5)/16)**.60);
const boltBody=mesh(tube(boltPts,widths,7),boltBodyM,boltGroup),boltCore=mesh(tube(boltPts,widths.map(w=>w*.31),5),boltCoreM,boltGroup),boltHalo=mesh(tube(boltPts,widths.map(w=>w*4.2+.045),10),boltHaloM,boltGroup);
boltHalo.renderOrder=8;boltBody.renderOrder=9;boltCore.renderOrder=10;
const branches=[];
for(let j=0;j<6;j++){let i=3+j*2,base=boltPts[Math.min(i,14)],sg=R(0,TAU),length=R(.22,.62),c=base.clone(),branch=[c,c.clone().add(V(length*.37*Math.cos(sg),-.11,length*.37*Math.sin(sg))),c.clone().add(V(length*.55*Math.cos(sg+.31),-.31,length*.55*Math.sin(sg+.31))),c.clone().add(V(length*Math.cos(sg),-.48,length*Math.sin(sg)))];
let m=boltBodyM.clone(),o=mesh(tube(branch,[.021,.031,.020,.001],5),m,boltGroup);o.renderOrder=9;branches.push(m)}
// Ground reaction: a short pale needle impact and branching scorch roots never a screen-wide flash.
const impactM=M({t:U(0),a:U(0),scar:U(0)},uvV,`varying vec2 v;uniform float t,a,scar;`+NOISE+`
void main(){vec2 q=(v*2.-1.)*1.5;float r=length(q),th=atan(q.y,q.x);float n=fb(vec3(q*6.,.31));float root=pow(.5+.5*cos(th*6.+n*5.),12.)*exp(-r*1.8)*smoothstep(.07,.14,r)*(1.-smoothstep(1.12,1.48,r));float gl=exp(-r*r*18.);vec3 c=mix(vec3(.017,.013,.032),vec3(.24,.07,.53),a*(gl+.5*root));float alpha=scar*(.44*root+.19*gl)+a*(.48*gl+.38*root);if(alpha<.002)discard;gl_FragColor=vec4(c,alpha);`+END+`}`,{transparent:true,depthWrite:false});
const impact=mesh(new T.PlaneGeometry(3,3),impactM);impact.position.copy(target);impact.position.y=.041;impact.rotation.x=-PI/2;impact.renderOrder=3;
const fieldLamp=new T.PointLight(0xb9aaff,0,13,2),hitLamp=new T.PointLight(0xc5afff,0,6.2,2);fieldLamp.position.set(0,4.6,0);G.add(fieldLamp,hitLamp);
const SP=90,sparkSeed=Array.from({length:SP},(_,i)=>({a:R(0,TAU),r:R(.31,2.1),h:R(.32,1.9),s:R(.021,.062),d:R(0,.09),j:R(.35,.85)})),sg=new T.BufferGeometry(),spa=new T.BufferAttribute(new Float32Array(SP*3),3).setUsage(T.DynamicDrawUsage),spd=new T.BufferAttribute(new Float32Array(SP*3),3).setUsage(T.DynamicDrawUsage);sg.setAttribute('position',spa);sg.setAttribute('par',spd);
const sparks=new T.Points(sg,dustM);sparks.frustumCulled=false;sparks.renderOrder=8;G.add(sparks);
function punishment(t){let dt=t-HIT,flash=S(-.025,.014,dt)*(1-S(.052,.16,dt)),tail=S(0,.038,dt)*(1-S(.095,.26,dt));let strike=cl(flash+tail*.26);
boltGroup.visible=strike>.003;boltBodyM.opacity=cl(flash*.91+tail*.72);boltCoreM.opacity=flash;boltHaloM.uniforms.a.value=flash*.92+tail*.45;branches.forEach((m,i)=>m.opacity=(flash*.72+tail*.21)*(1-.055*i));
let scar=S(0,.18,dt)*(1-S(6.05,6.92,t));impact.visible=dt>=0&&scar+flash>.004;impactM.uniforms.t.value=t;impactM.uniforms.a.value=strike;impactM.uniforms.scar.value=scar;hitLamp.position.copy(target);hitLamp.position.y=1.48;hitLamp.intensity=flash*28+tail*6;
skyM.uniforms.strike.value=strike;floorM.uniforms.hit.value=scar;
let n=0;for(let p of sparkSeed){let age=dt-p.d;if(age<=0||age>p.j)continue;let u=age/p.j,travel=(1-Math.pow(1-u,2))*p.r,y=Math.max(.06,.16+p.h*Math.sin(PI*u)*.8-.12*u);spa.setXYZ(n,target.x+Math.cos(p.a)*travel,y,target.z+Math.sin(p.a)*travel);spd.setXYZ(n,p.s*(1-.39*u),.92*(1-u)**1.5,.81);n++;}sg.setDrawRange(0,n);spa.needsUpdate=spd.needsUpdate=true;sparks.visible=n>0;
}
function domain(t){let amt=fieldAt(t),rule=ruleAt(t),quiet=1-.29*S(3.15,3.30,t)*(1-S(3.44,3.57,t));floorM.uniforms.t.value=t;floorM.uniforms.amount.value=amt;floorM.uniforms.radius.value=L(.2,9.,S(0,.8,t));floorM.uniforms.target.value.copy(target);floor.visible=amt>.003;
rimM.uniforms.t.value=t;rimM.uniforms.amount.value=amt;rimM.uniforms.close.value=S(.12,.78,t);rim.visible=amt>.003;skyM.uniforms.t.value=t;skyM.uniforms.amount.value=amt*quiet;skyM.uniforms.radius.value=L(2.7,9.,S(.06,.8,t));skyM.uniforms.target.value.copy(target);cloud.visible=amt>.003;
pinDustM.uniforms.amount.value=amt;pinDustM.uniforms.t.value=t;bases.forEach(o=>o.visible=amt>.003);let veinK=rule*quiet;veinM.opacity=.46*veinK;rootM.opacity=.40*amt;veins.forEach(o=>o.visible=veinK>.003);roots.forEach(o=>o.visible=amt>.003);
fieldLamp.intensity=(.8+1.9*rule)*amt*quiet;grassState(t);dustState(t);pinState(t);}
function dispose(){for(let [o,m] of replaced)o.material=m;for(let m of cloneMats)m.dispose();let dep=new Set();for(let r of [G,sheath,...blades]){r.traverse(o=>{if(o.geometry)dep.add(o.geometry);if(o.material)dep.add(o.material)});r.removeFromParent()}for(let a of dep)a.dispose();caster.pose();enemies.forEach((e,i)=>{e.root.position.copy(home[i]);e.pose()})}
return{update(t){t=cl(t/7)*7;casterState(t);domain(t);enemyState(t);punishment(t);for(let w of blades)w.visible=ruleAt(t)>.006;if(t<.10||t>=6.96){for(let i=0;i<enemies.length;i++){enemies[i].pose();enemies[i].root.position.copy(home[i]);}}},dispose};
}
