// NHIÊN NGUYÊN NGHỊCH MỆNH KINH — a fictional cultivation breath.
// Warm ether marks a ceramic mannequin; the light is regenerated continuously. No physical wounds.
export const meta={id:'nhien-nguyen-nghich-menh-kinh',ten:'Nhiên Nguyên Nghịch Mệnh Kinh',nguoi:'Người luyện công',he:'Vô hệ',loai:'Công pháp',giay:6,tha:5,bo:'don',moTa:'Khi khí lực tưởng đã hết, ba pháp đăng ngà tự cháy, hơi thở lại kết thành ánh sáng.',nhip:[[0,'Sơ thành'],[1.5,'Bán thành'],[3,'Lặng một nhịp thở'],[3.5,'Ba pháp đăng'],[5,'Thu công']],camera:{pos:[5.8,4.4,-1.9],look:[-.8,2.45,5.95],fov:45}};
export function createEffect({THREE:T,scene,caster,enemies,camera,rng,seed}){
const G=new T.Group();G.name='Nhiên Nguyên • Pháp đăng';scene.add(G);
const U=value=>({value}),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),C=x=>new T.Color(x),PI=Math.PI,TA=PI*2,cl=v=>Math.max(0,Math.min(1,v)),S=(a,b,x)=>{let k=cl((x-a)/(b-a));return k*k*(3-2*k)},L=(a,b,k)=>a+(b-a)*k,env=(a,b,c,d,t)=>S(a,b,t)*(1-S(c,d,t)),
rr=rng(seed^0x6792da1),R=(a,b)=>L(a,b,rr());
const base=caster.root.position.clone(),up=V(0,1,0),front=V(0,0,1).applyAxisAngle(up,caster.root.rotation.y),side=V(1,0,0).applyAxisAngle(up,caster.root.rotation.y),chest=V(),nape=V(),pelvis=V(),tmp=new T.Object3D(),p0=V(),p1=V(),p2=V(),N=V(),B=V(),D=V(),Q=V();
const EN=`
#include <tonemapping_fragment>
#include <colorspace_fragment>
`;
const NOISE=`
float hs(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.z)*p.y);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1)),f.x),f.y),f.z);}
float fb(vec3 p){return .58*n3(p)+.29*n3(p*2.12+5.9)+.13*n3(p*4.31-6.3);}
`;
const geomV=`varying vec3 p,w,n;varying vec2 v;void main(){p=position;v=uv;w=(modelMatrix*vec4(position,1.)).xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
const worldV=`varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
const uvV=`varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
function shader(un,vs,fs,opt={}){return new T.ShaderMaterial({uniforms:un,vertexShader:vs,fragmentShader:fs,...opt})}
function mesh(g,m,p=G){let o=new T.Mesh(g,m);o.frustumCulled=false;p.add(o);return o}
function std(c,rough=.55,metal=.12,extra={}){return new T.MeshStandardMaterial({color:c,roughness:rough,metalness:metal,...extra})}
const light1=new T.PointLight(0xffebc8,0,5.2,2),light2=new T.PointLight(0xffd28e,0,8.0,2);G.add(light1,light2);
const clk=U(0),crack=U(0),spread=U(0),diss=U(0),silent=U(0),heartPower=U(0),skinCenter=U(chest);
const originPose=caster.root.position.clone();
function pose(t){
let warmth=S(0,.45,t),middle=S(1.48,2.46,t),kneel=S(2.84,3.015,t)*(1-S(3.52,3.93,t)),major=S(3.50,3.95,t)*(1-S(5.02,5.85,t)),finish=1-S(5.03,5.9,t),breath=(.016*Math.sin(t*2.18)+.009*Math.sin(t*3.1))*finish*(1-kneel);
let left=-.49*warmth-.65*middle+.62*major,right=-.40*warmth-.62*middle+.58*major;
caster.pose({y:-.409*kneel+.025*major,cui:.08*warmth*finish+.32*kneel-.075*major+breath,van:.025*Math.sin(t*1.2)*finish*(1-kneel),nghieng:-.035*kneel,cuiDau:.10*warmth*finish+.36*kneel-.11*major,
vaiP:[L(right*finish,-.78,kneel),L(.17+.23*major,.20,kneel),-.08*major],vaiT:[L(left*finish,-.72,kneel),L(.15+.26*major,.16,kneel),.08*major],
khuyuP:L(.14+.57*middle*finish-.19*major,.48,kneel),khuyuT:L(.14+.53*middle*finish-.18*major,.46,kneel),
duiP:.15*kneel,goiP:1.55*kneel,duiT:-1.34*kneel,goiT:1.39*kneel});
if(t>=5.95)caster.pose();caster.root.updateMatrixWorld(true);chest.copy(caster.worldChest());nape.copy(caster.j.co.localToWorld(V(0,.02,-.07)));pelvis.copy(caster.j.hong.localToWorld(V(0,.18,0)));
}
// Real porcelain-like shader on the fantasy mannequin. Anatomical surfaces remain intact;
// only the outer light contour is broken by the renewing ether.
const restore=[],clones=new Map(),bodyMeshes=[];
caster.root.traverse(o=>{if(!o.isMesh||!o.material?.isMeshStandardMaterial)return;bodyMeshes.push(o);let old=o.material,m=clones.get(old);if(!m){m=old.clone();clones.set(old,m);
m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,{nnTime:clk,nnCrack:crack,nnSpread:spread,nnDiss:diss,nnSilent:silent,nnHeart:heartPower,nnChest:skinCenter});
sh.vertexShader='varying vec3 nnP,nnW;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nnnP=position; nnW=(modelMatrix*vec4(transformed,1.)).xyz;');
sh.fragmentShader=`uniform float nnTime,nnCrack,nnSpread,nnDiss,nnSilent,nnHeart;uniform vec3 nnChest;varying vec3 nnP,nnW;
float nnHash(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.z)*p.y);}
vec3 nnRand(vec3 p){return vec3(nnHash(p),nnHash(p+19.1),nnHash(p-7.8));}
float nnCell(vec3 p){vec3 g=floor(p),f=fract(p);float a=9.,b=9.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 j=vec3(float(x),float(y),float(z)),r=j+.15+.70*nnRand(g+j)-f;float d=dot(r,r);if(d<a){b=a;a=d;}else if(d<b)b=d;}return sqrt(b)-sqrt(a);}
`+sh.fragmentShader.replace('#include <opaque_fragment>',`
float nnRim=pow(max(0.,1.-abs(dot(normalize(normal),normalize(vViewPosition)))),2.6);
float nnFar=length(nnW-nnChest);
float nnReach=1.-smoothstep(nnSpread-.25,nnSpread+.17,nnFar);
float nnGrid=nnCrack>.003?nnCell(nnP*1.92+vec3(1.1,3.41,6.6)):1.;float nnAA=clamp(fwidth(nnGrid)*.75,.011,.075);float nnInk=(1.-smoothstep(.010,.019+nnAA,nnGrid))*nnCrack*nnReach;
float nnAmber=(1.-smoothstep(.033,.067+nnAA,nnGrid))*nnCrack*nnReach;
vec3 nnCeramic=outgoingLight*vec3(.80,.76,.68)+vec3(.044,.037,.024);
outgoingLight=mix(outgoingLight,nnCeramic,.56*nnCrack*nnReach);outgoingLight*=1.-.61*nnInk;
outgoingLight+=vec3(.54,.30,.105)*max(0.,nnAmber-nnInk*.71)*.44+vec3(.19,.105,.036)*nnInk*.20;
float nnPulse=exp(-nnFar*nnFar*28.)*nnHeart;outgoingLight+=vec3(.92,.65,.28)*nnPulse;
float nnWave=.5+.5*sin(nnP.y*13.+nnTime*9.+nnP.x*7.1+nnP.z*6.2);
float nnFlake=nnHash(floor(nnP*13.+vec3(0,nnTime*3.2,0)));float nnBroken=smoothstep(.72,.95,nnFlake)*smoothstep(.70,.95,nnWave)*nnDiss;
outgoingLight+=vec3(.71,.55,.32)*nnRim*nnDiss*(.33+.64*nnWave);
if(nnRim>.79&&nnBroken>.43)discard;
outgoingLight*=1.-nnSilent*.53;
#include <opaque_fragment>`);};m.customProgramCacheKey=()=>'nhien-nguyen-ceramic-v1';}
restore.push([o,old]);o.material=m;});
const heartM=shader({a:heartPower,t:clk},geomV,`varying vec3 p,w,n;uniform float a,t;`+NOISE+`void main(){float f=abs(dot(normalize(n),normalize(cameraPosition-w)));float g=fb(p*4.+vec3(0,t*.28,1.7));vec3 c=mix(vec3(.73,.42,.15),vec3(2.2,1.77,1.02),.65*f+.21*g);gl_FragColor=vec4(c,a*(.42+.58*f));`+EN+`}`,{transparent:true,depthWrite:false});
const heartGeo=new T.SphereGeometry(1,24,16),heartLights=[mesh(heartGeo,heartM),mesh(heartGeo,heartM)];
const glowM=shader({a:heartPower},geomV,`varying vec3 w,n;uniform float a;void main(){float f=abs(dot(normalize(n),normalize(cameraPosition-w)));gl_FragColor=vec4(1.16,.77,.34,a*.18*f*f*f);`+EN+`}`,{transparent:true,depthWrite:false,side:T.FrontSide,blending:T.AdditiveBlending});
const heartGlows=[mesh(heartGeo,glowM),mesh(heartGeo,glowM)];heartLights.forEach(o=>o.renderOrder=5);heartGlows.forEach(o=>o.renderOrder=4.7);
function heart(t){let beat=Math.pow(Math.max(0,Math.sin(TA*t*1.10+.3)),8)+.36*Math.pow(Math.max(0,Math.sin(TA*t*1.10-1.12)),10),pulse=.50+.39*beat;
let start=S(.015,.27,t),minor=1-.38*S(1.52,2.44,t),dark=1-.93*env(2.90,3.018,3.48,3.58,t),close=1-S(5.,5.95,t);
heartPower.value=start*minor*dark*close*pulse;
for(let i=0;i<2;i++){let s=i?1:-1;let p=chest.clone().addScaledVector(front,s*.18);heartLights[i].position.copy(p);heartLights[i].scale.set(.118*(.82+.35*pulse),.139*(.82+.35*pulse),.063);heartLights[i].visible=heartPower.value>.003;heartGlows[i].position.copy(p);heartGlows[i].scale.set(.32,.33,.20);heartGlows[i].visible=heartLights[i].visible;}}
// Continuous meridian network. All tubes are anchored to the actual moving rig, front and back.
const maxV=10500,maxI=maxV*7,qiG=new T.BufferGeometry(),qP=new Float32Array(maxV*3),qN=new Float32Array(maxV*3),qU=new Float32Array(maxV*2),qA=new Float32Array(maxV*2),qI=new Uint16Array(maxI);
for(let [k,a,n] of [['position',qP,3],['normal',qN,3],['uv',qU,2],['strength',qA,2]])qiG.setAttribute(k,new T.BufferAttribute(a,n).setUsage(T.DynamicDrawUsage));qiG.setIndex(new T.BufferAttribute(qI,1).setUsage(T.DynamicDrawUsage));
const qiM=shader({t:clk},`attribute vec2 strength;varying vec2 v,s;varying vec3 w,n;void main(){v=uv;s=strength;w=(modelMatrix*vec4(position,1.)).xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,`varying vec2 v,s;varying vec3 w,n;uniform float t;void main(){float f=abs(dot(normalize(n),normalize(cameraPosition-w)));float pulse=pow(.5+.5*sin(v.x*17.-t*7.5+s.y),5.);float a=s.x*(.44+.56*pulse);vec3 c=mix(vec3(.38,.19,.065),vec3(1.82,1.34,.66),.33+.38*f+.25*pulse);c=mix(c,vec3(2.14,1.77,1.04),pow(f,4.)*.30);gl_FragColor=vec4(c,a);`+EN+`}`,{transparent:true,depthWrite:false,side:T.FrontSide});
const qi=mesh(qiG,qiM);qi.renderOrder=6;qi.name='Kinh mạch ngà theo toàn thân';let nv=0,ni=0;
function stroke(points,width,k,phase=0,reach=1){if(k<.002||reach<.01)return;let cr=new T.CatmullRomCurve3(points),steps=25,sides=6,offset=nv;let prev=null;for(let j=0;j<steps;j++){let u=j/(steps-1),f=u*cl(reach),p=cr.getPoint(f),dir=cr.getTangent(f).normalize(),a=prev?prev.clone().addScaledVector(dir,-prev.dot(dir)).normalize():V().crossVectors(dir,Math.abs(dir.y)>.88?front:up).normalize();if(a.lengthSq()<.001)a.crossVectors(dir,side).normalize();let b=V().crossVectors(dir,a).normalize();prev=a;let rad=width*(.38+.62*Math.pow(Math.max(0,Math.sin(PI*u)),.51))*(.92+.08*Math.sin(u*8+phase));for(let y=0;y<sides;y++){let g=y/sides*TA,n=a.clone().multiplyScalar(Math.cos(g)).addScaledVector(b,Math.sin(g)),v=p.clone().addScaledVector(n,rad);if(nv>=maxV-1)throw Error('meridian cap');qP.set(v.toArray(),nv*3);qN.set(n.toArray(),nv*3);qU.set([u,y/sides],nv*2);qA.set([k,phase],nv*2);nv++;}
if(j)for(let y=0;y<sides;y++){let a0=offset+(j-1)*sides+y,b0=offset+(j-1)*sides+(y+1)%sides;qI.set([a0,b0,a0+sides,b0,b0+sides,a0+sides],ni);ni+=6;}}
}
function anatomy(t){nv=ni=0;let k=env(1.50,1.76,5.15,5.91,t),quiet=1-.89*env(2.91,3.017,3.48,3.66,t);let reach=S(1.50,2.68,t);
for(let f of [-1,1])for(let s of ['P','T']){let sign=s==='P'?-1:1,heart=caster.j.hong.localToWorld(V(sign*.08,.52,f*.181)),abd=caster.j.hong.localToWorld(V(sign*.10,.30,f*.135)),hip=caster.j['dui'+s].getWorldPosition(V()).addScaledVector(front,f*.084),knee=caster.j['goi'+s].getWorldPosition(V()).addScaledVector(front,f*.082),ankle=caster.j['goi'+s].localToWorld(V(0,-.42,f*.075)),shoulder=caster.j['vai'+s].getWorldPosition(V()).addScaledVector(front,f*.105),elbow=caster.j['khuyu'+s].getWorldPosition(V()).addScaledVector(front,f*.089),hand=caster.worldHand(s).addScaledVector(front,f*.060),neck=caster.j.co.localToWorld(V(sign*.066,.006,f*.086)),head=caster.j.co.localToWorld(V(sign*.064,.19,f*.155));
stroke([heart,shoulder,elbow,hand ],.031,k*quiet*(.83+.08*Math.sin(t*2.)),sign+f*.8,reach);
stroke([heart,abd,hip,knee,ankle ],.027,k*quiet*.83,sign*1.73+f,.13+.87*reach);
stroke([heart,neck,head ],.018,k*quiet*.65,sign*.43+f*.91,S(1.64,2.26,t));
}
for(let l of lamps){if(l.power<.005)continue;let back=chest.clone().addScaledVector(front,-.19),target=l.node.clone().add(V(0,-.18,0)),dir=l.j===2?0:l.j===0?-1:1;let mid=back.clone().lerp(target,.48).addScaledVector(front,-.36).add(V(0,.20+.19*Math.abs(dir),0));let strength=l.power*.50;for(let b of [-1,1])stroke([back.clone().addScaledVector(side,b*.07),mid.clone().addScaledVector(side,b*.10),target],.014,strength,l.j*1.4+b*.43,S(3.46+l.offset,3.86+l.offset,t));}
qiG.setDrawRange(0,ni);qi.visible=ni>0;if(ni){for(let a of Object.values(qiG.attributes)){a.clearUpdateRanges?.();a.addUpdateRange?.(0,nv*a.itemSize);a.needsUpdate=true;}qiG.index.clearUpdateRanges?.();qiG.index.addUpdateRange?.(0,ni);qiG.index.needsUpdate=true;}
}
// Each spiritual lamp is a true hollow, sculpted bronze oil vessel. The ivory fire
// occupies a changing 3D density volume, not a flat candle sprite.
const bronze=std(0x52412d,.47,.56,{emissive:0x291c0c,emissiveIntensity:.17,transparent:true,opacity:1,depthWrite:true});
const goldMetal=std(0x966d32,.32,.67,{emissive:0x392409,emissiveIntensity:.19,transparent:true,opacity:1,depthWrite:true});
const blackMetal=std(0x2a221a,.56,.35,{transparent:true,opacity:1,depthWrite:true});
const bowlGeo=new T.LatheGeometry([[.025,-.73],[.085,-.65],[.169,-.54],[.24,-.46],[.21,-.35],[.32,-.27],[.49,-.18],[.64,-.07],[.715,.06],[.750,.115],[.712,.159],[.661,.109],[.59,.027],[.485,-.053],[.315,-.14],[.095,-.187],[.025,-.184]].map(a=>new T.Vector2(...a)),64);
const trimGeo=new T.TorusGeometry(.72,.022,6,64),lowerTrimGeo=new T.TorusGeometry(.25,.027,6,48);
const petalGeo=(()=>{let pp=[],uv=[],ix=[],A=20,B=12;
for(let j=0;j<=A;j++){let u=j/A,w=.17*Math.pow(Math.max(0,Math.sin(PI*u)),.65),r=.278+.53*u+.085*Math.sin(PI*u),y=-.40+.56*u+.13*Math.sin(PI*u);
for(let k=0;k<=B;k++){let a=k/B*TA,x=w*Math.cos(a),z=r+.039*Math.sin(a)*Math.sin(PI*u),yy=y+.055*Math.sin(a)*Math.sin(PI*u);pp.push(x,yy,z);uv.push(u,k/B);if(j<A&&k<B){let i=j*(B+1)+k,n=i+B+1;ix.push(i,n,i+1,i+1,n,n+1)}}}
let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pp,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g;})();
const petalMat=shader({a:U(0),flow:clk},geomV,`uniform float a,flow;varying vec3 p,w,n;varying vec2 v;`+NOISE+`void main(){float fres=pow(1.-abs(dot(normalize(n),normalize(cameraPosition-w))),2.0),lit=.5+.5*dot(normalize(n),normalize(vec3(-.51,.80,.33)));float ripple=fb(p*8.3);float ribs=pow(.5+.5*cos(v.y*18.85+.6*sin(v.x*5.2)),7.);vec3 c=mix(vec3(.028,.017,.008),vec3(.29,.18,.073),clamp(.22+.53*lit+.18*ripple,0.,1.));c+=vec3(.59,.37,.13)*ribs*.23+vec3(.35,.22,.082)*fres*.47;float edge=1.-smoothstep(.015,.095,abs(fract(v.y+.25)-.5));c+=vec3(.86,.59,.24)*edge*.24;gl_FragColor=vec4(c,a);`+EN+`}`,{transparent:true,depthWrite:true,side:T.FrontSide});
const oilGeo=new T.CircleGeometry(.55,64);
const oilMat=shader({t:clk,a:U(0),hot:U(0)},geomV,`varying vec3 p,w,n;varying vec2 v;uniform float t,a,hot;`+NOISE+`void main(){vec2 q=v*2.-1.;float r=length(q),psi=atan(q.y,q.x);float n=fb(vec3(q*6.,t*.32));float rip=pow(.5+.5*sin(r*22.-t*2.8+n*3.),5.);vec3 c=mix(vec3(.046,.025,.009),vec3(.76,.44,.14),hot*(.43+.56*n));c+=vec3(1.16,.77,.34)*rip*hot*.42*exp(-r*.6);gl_FragColor=vec4(c,a);`+EN+`}`,{transparent:true,depthWrite:true,side:T.DoubleSide});
const lampFS=`varying vec3 w;uniform vec3 ctr,halfB;uniform float t,k,phase;`+NOISE+`
float prof(float h){return (.10+.76*pow(max(.001,sin(3.14159*min(.999,h*.95+.04))),.65))*pow(max(.001,1.-h),.62);}
void main(){vec3 eye=cameraPosition-ctr,dir=normalize(w-cameraPosition),inv=1./dir,aa=(-halfB-eye)*inv,bb=(halfB-eye)*inv,mn=min(aa,bb),mx=max(aa,bb);
float lo=max(0.,max(mn.x,max(mn.y,mn.z))),hi=min(mx.x,min(mx.y,mx.z));if(hi<=lo)discard;float ds=(hi-lo)/26.,tr=1.;vec3 sum=vec3(0.);float jitter=.27+.46*hs(vec3(floor(gl_FragCoord.xy),2.173));
for(int i=0;i<26;i++){if(tr<.038)break;vec3 p=(eye+dir*(lo+(float(i)+jitter)*ds))/halfB;float h=p.y*.5+.5;float angle=t*2.3+phase;vec2 ctr0=.27*h*h*vec2(sin(h*8.1+angle),cos(h*6.7+angle*.73));vec2 q=p.xz-ctr0;
float f=fb(vec3(q*3.8,h*6.1-t*2.8+phase)),fine=fb(vec3(q*6.1,h*8.7-t*4.44+phase*.77));
float rot=atan(q.y,q.x),r=length(q),wide=prof(h)*(1.0+.21*(f-.5)+.15*sin(rot*3.0-h*5.7+t*2.7+phase));float skin=r/max(.012,wide);
float mass=1.-smoothstep(.69,1.035,skin+.38*(f-.5));float rearR=length(q-vec2(.27*sin(t*2.1+phase),.22*cos(t*1.8+phase))),rearW=prof(h)*(.43+.22*sin(h*13.-phase));float lobe=(1.-smoothstep(.44,1.14,rearR/max(.02,rearW)))*smoothstep(.10,.30,h)*(1.-smoothstep(.58,.86,h));
float crest=pow(.5+.5*sin(h*19.-t*6.8+f*7.2+rot*.61),3.);float density=max(mass,lobe*.67)*( .59+.41*fine)*smoothstep(0.,.062,h)*(1.-smoothstep(.86,1.,h));
float core=exp(-skin*skin*3.7)*exp(-h*2.3),wick=exp(-skin*skin*8.0)*exp(-h*3.5);
float tongue=exp(-abs(skin-.34-.13*sin(h*11.-t*5.+f*3.9))*11.)*exp(-h*1.6);float heat=clamp(.25+.31*f+.21*crest+.42*core+.13*wick+.22*tongue,0.,1.);
vec3 col=mix(vec3(.058,.028,.007),vec3(.79,.46,.16),smoothstep(.22,.63,heat));
col=mix(col,vec3(1.68,1.19,.58),smoothstep(.57,.86,heat));col=mix(col,vec3(2.16,1.83,1.17),smoothstep(.83,1.,heat)*.86);
col+=vec3(.32,.19,.067)*fine*exp(-abs(skin-.82)*4.9);float a=1.-exp(-density*ds*4.1*k);sum+=col*a*tr;tr*=1.-a;}
float a=1.-tr;if(a<.004)discard;gl_FragColor=vec4(sum/max(.001,a),a);`+EN+`}`;
const lamps=[];
for(let j=0;j<3;j++){
let root=new T.Group();root.name='Pháp đăng '+(j+1);G.add(root);let body=new T.Group();root.add(body);
let m0=bronze.clone(),m1=goldMetal.clone(),m2=blackMetal.clone();
let vessel=mesh(bowlGeo,m0,body);vessel.renderOrder=2;
let rim=mesh(trimGeo,m1,body);rim.rotation.x=PI/2;rim.position.y=.115;rim.renderOrder=2.2;
let bottom=mesh(lowerTrimGeo,m1,body);bottom.rotation.x=PI/2;bottom.position.y=-.42;
let cup=mesh(new T.CylinderGeometry(.094,.14,.19,10),m2,body);cup.position.y=-.64;
let stem=mesh(new T.ConeGeometry(.105,.26,8),m1,body);stem.rotation.x=PI;stem.position.y=-.82;
let pm=petalMat.clone(),petals=[];for(let k=0;k<9;k++){let o=mesh(petalGeo,pm,body);o.rotation.y=k*TA/9;o.renderOrder=2.35;petals.push(o)}
let om=oilMat.clone(),oil=mesh(oilGeo,om,body);oil.rotation.x=-PI/2;oil.position.y=-.012;oil.renderOrder=2.3;
let wick=mesh(new T.CylinderGeometry(.027,.048,.22,7),m2,body);wick.position.y=.085;
let fm=shader({t:clk,k:U(0),phase:U(j*2.17+.4),ctr:U(V()),halfB:U(V())},worldV,lampFS,{transparent:true,depthWrite:false,side:T.BackSide});let flame=mesh(new T.BoxGeometry(1,1,1),fm);flame.renderOrder=5.3;flame.name='Ngọn lửa ngà có thể tích';
let hazeM=shader({a:U(0)},geomV,`varying vec3 w,n;uniform float a;void main(){float f=abs(dot(normalize(n),normalize(cameraPosition-w)));gl_FragColor=vec4(.91,.62,.29,a*.105*f*f*f*f);`+EN+`}`,{transparent:true,depthWrite:false,side:T.FrontSide,blending:T.AdditiveBlending});
let halo=mesh(new T.SphereGeometry(1,26,18),hazeM);halo.renderOrder=4.5;
let node=V(),scl=j===2?1.15:.93,offset=j===2?.10:j*.055,off=[5.03,5.30,5.57][j];lamps.push({j,root,body,mats:[m0,m1,m2],pm,om,flame,fm,halo,hazeM,node,scl,offset,off,power:0});
}
function lampState(t){front.set(0,0,1).applyAxisAngle(up,caster.root.rotation.y);side.set(1,0,0).applyAxisAngle(up,caster.root.rotation.y);
for(let l of lamps){let {j,scl,offset,off}=l;let appear=S(3.44+offset,3.71+offset,t),fire=S(3.51+offset,3.77+offset,t)*(1-S(off,off+.105,t)),fade=1-S(off+.09,Math.min(5.96,off+.42),t),a=appear*fade;
let x=j===2?0:(j===0?-2.16:2.16),y=j===2?3.75:1.48,z=j===2?-.72:-.58;
l.node.copy(caster.root.position).addScaledVector(side,x).addScaledVector(front,z).add(V(0,y+.075*Math.sin(t*1.70+j*2.0)*fire,0));l.node.y-=.11*(1-appear)+.16*(1-fade);
l.root.position.copy(l.node);l.root.rotation.y=caster.root.rotation.y+.12*Math.sin(t*.63+j);l.body.scale.setScalar(scl*(.67+.33*appear)*(.74+.26*fade));l.root.visible=a>.003;
l.mats.forEach(m=>{m.opacity=a;m.depthWrite=a>.97;});l.pm.uniforms.a.value=a;l.pm.depthWrite=a>.97;l.om.uniforms.a.value=a;l.om.uniforms.hot.value=fire;l.om.depthWrite=a>.97;
l.power=fire;let h=(j===2?1.73:1.70)*scl*(.41+.59*fire)*(.94+.06*Math.sin(t*4.7+j*1.3)),width=.77*scl*(.54+.46*fire);
l.flame.position.copy(l.node).add(V(0,h*.50+.11*scl,0));l.flame.scale.set(width*2,h,width*2);l.fm.uniforms.ctr.value.copy(l.flame.position);l.fm.uniforms.halfB.value.set(width,h*.50,width);l.fm.uniforms.k.value=fire;l.flame.visible=fire>.004;l.halo.position.copy(l.flame.position);l.halo.scale.set(width*1.45,h*.75,width*1.45);l.hazeM.uniforms.a.value=fire;l.halo.visible=l.flame.visible;}
}
// Tiny motes of renewable qi leave the light contour, rise and reunite, rather than depicting injury.
const NS=540,seeds=Array.from({length:NS},(_,i)=>{let m=bodyMeshes[Math.floor(rr()*bodyMeshes.length)],a=m.geometry.attributes.position,k=Math.floor(rr()*a.count),p=V(a.getX(k),a.getY(k),a.getZ(k));return{m,p,dir:p.clone().normalize(),ph:R(0,1),v:R(.67,1.49),a:R(0,TA),h:R(.30,1.38),s:R(.020,.054),return:i%3!==0,l:i%3}});
const pg=new T.BufferGeometry(),pa=new T.BufferAttribute(new Float32Array(NS*3),3).setUsage(T.DynamicDrawUsage),pp=new T.BufferAttribute(new Float32Array(NS*3),3).setUsage(T.DynamicDrawUsage);pg.setAttribute('position',pa);pg.setAttribute('par',pp);
const partM=shader({},`attribute vec3 par;varying vec3 v;void main(){v=par;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=clamp(par.x*830./max(1.,-p.z),1.,14.);gl_Position=projectionMatrix*p;}`,`varying vec3 v;void main(){vec2 p=gl_PointCoord*2.-1.;float r=length(p);if(r>1.)discard;float fog=exp(-r*r*5.)*(1.-smoothstep(.75,1.,r));float mote=exp(-abs(p.x)*4.2-abs(p.y)*2.9)*(1.-smoothstep(.76,1.,r));vec3 c=mix(vec3(.82,.46,.16),vec3(1.86,1.47,.82),v.z);gl_FragColor=vec4(c,v.y*(.74*fog+.26*mote));`+EN+`}`,{transparent:true,depthWrite:false,blending:T.AdditiveBlending});
const particles=new T.Points(pg,partM);particles.frustumCulled=false;particles.renderOrder=7;G.add(particles);
function motes(t){let n=0,k=env(3.52,3.80,5.08,5.67,t);if(k>.002){for(let p of seeds){let u=((t-3.5)*p.v+p.ph)%1;let begin=p.m.localToWorld(p.p.clone()),dir=p.dir.clone().transformDirection(p.m.matrixWorld),rise=p.return?Math.sin(PI*u):u;let out=begin.addScaledVector(dir,.08+rise*.21).add(V(0,p.h*rise,0)).addScaledVector(side,.13*Math.sin(u*TA+p.a)*rise).addScaledVector(front,.11*Math.cos(u*TA+p.a)*rise);
if(!p.return){let l=lamps[p.l];if(l.power>.006)out.lerp(l.flame.position,S(.30,.96,u)*.78);}
pa.setXYZ(n,out.x,out.y,out.z);pp.setXYZ(n,p.s*(.75+.25*rise),k*Math.pow(Math.sin(PI*u),.66)*(.34+.37*rise),.45+.55*rise);n++;}}
pg.setDrawRange(0,n);pa.needsUpdate=pp.needsUpdate=true;particles.visible=n>0;}
// After the last glow of each wick, translucent gray-amber smoke peels upward and thins.
const MIST=90,ms=Array.from({length:MIST},(_,i)=>({j:i%3,lag:R(0,.16),life:R(.33,.69),s:R(.18,.40),a:R(0,TA),u:R(0,1),spin:R(-1.7,1.7)}));
const mg=new T.PlaneGeometry(2,2),ma=new T.InstancedBufferAttribute(new Float32Array(MIST*4),4).setUsage(T.DynamicDrawUsage);mg.setAttribute('par',ma);
const mistM=shader({t:clk},`attribute vec4 par;varying vec4 a;varying vec2 q;void main(){a=par;q=position.xy;vec4 p=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);float co=cos(par.w),si=sin(par.w);p.xy+=mat2(co,-si,si,co)*(q*par.xy);gl_Position=projectionMatrix*p;}`,`varying vec4 a;varying vec2 q;uniform float t;`+NOISE+`void main(){float r=length(q);if(r>1.)discard;float f=fb(vec3(q*3.2+vec2(.11*t,-.16*t),a.w));float m=(1.-smoothstep(.25,.98,r+(f-.5)*.23))*smoothstep(.19,.70,f);vec3 c=mix(vec3(.12,.109,.097),vec3(.43,.39,.29),f);gl_FragColor=vec4(c,a.z*m*.64);`+EN+`}`,{transparent:true,depthWrite:false});
const mist=new T.InstancedMesh(mg,mistM,MIST);mist.frustumCulled=false;mist.instanceMatrix.setUsage(T.DynamicDrawUsage);mist.renderOrder=6;G.add(mist);
function smoke(t){let n=0;for(let p of ms){let l=lamps[p.j],age=t-l.off-p.lag;if(age<=0||age>p.life||t>=6)continue;let u=cl(age/p.life),a=p.a+u*p.spin,amp=Math.sin(PI*u)**.7*(1-S(5.76,6,t));tmp.position.copy(l.node).add(V(Math.cos(a)*(.11+.21*u),.35+.77*u,Math.sin(a)*(.11+.21*u)));tmp.rotation.set(0,0,0);tmp.scale.setScalar(1);tmp.updateMatrix();mist.setMatrixAt(n,tmp.matrix);ma.setXYZW(n,p.s*(.7+.92*u),p.s*(1.0+1.10*u),amp*.94,a*.8);n++;}
mist.count=n;mist.visible=n>0;mist.instanceMatrix.needsUpdate=ma.needsUpdate=true;
}
// Soft field of warm reflected light beneath the practitioner and lamps. No spell glyph or attack.
const floorM=shader({a:U(0),t:clk,center:U(V()),lamps:U([V(),V(),V()]),power:U(V())},worldV,`varying vec3 w;uniform float a,t;uniform vec3 center,lamps[3],power;`+NOISE+`void main(){vec2 d=w.xz-center.xz;float r=length(d);float halo=a*exp(-r*r*1.23);float sum=halo*.65;for(int i=0;i<3;i++){float q=length(w.xz-lamps[i].xz);sum+=power[i]*exp(-q*q*.60)*.36;}float n=fb(vec3(w.xz*2.1,.15*t));gl_FragColor=vec4(vec3(.87,.56,.23),sum*(.55+.18*n));`+EN+`}`,{transparent:true,depthWrite:false,blending:T.AdditiveBlending});
const floor=mesh(new T.PlaneGeometry(8.4,6.2),floorM);floor.rotation.x=-PI/2;floor.position.copy(base);floor.position.y=.026;floor.renderOrder=1;
function update(t){t=cl(t/6)*6;clk.value=t;pose(t);lampState(t);heart(t);let quiet=env(2.88,3.016,3.49,3.61,t);silent.value=quiet;spread.value=L(.12,2.38,S(1.50,2.72,t));diss.value=env(3.52,3.87,5.04,5.55,t);crack.value=env(1.50,2.60,5.06,5.90,t)*(1-.90*quiet)*(1-.29*diss.value);anatomy(t);motes(t);smoke(t);
let powers=lamps.map(l=>l.power),sum=powers.reduce((a,b)=>a+b,0);light1.position.copy(chest);light1.intensity=(heartPower.value*2.18+crack.value*.70+diss.value*.91)*(1-.94*quiet);light2.position.copy(caster.root.position).addScaledVector(front,-.65).add(V(0,2.42,0));light2.intensity=sum*2.72;
floor.position.copy(caster.root.position);floor.position.y=.027;floorM.uniforms.a.value=(heartPower.value*.26+crack.value*.12)*(1-quiet);floorM.uniforms.center.value.copy(caster.root.position);lamps.forEach((l,i)=>floorM.uniforms.lamps.value[i].copy(l.node));floorM.uniforms.power.value.set(...powers);floor.visible=t>.003&&t<5.99&&(sum+heartPower.value+crack.value>.003);
}
function dispose(){for(let [o,m] of restore)o.material=m;for(let m of clones.values())m.dispose();let dep=new Set();G.traverse(o=>{if(o.geometry)dep.add(o.geometry);if(o.material)dep.add(o.material)});G.removeFromParent();for(let a of dep)a.dispose();caster.pose();}
return {update,dispose};
}
