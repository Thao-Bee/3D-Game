export const meta={id:'van-lai-cau-tich',ten:'Vạn Lại Câu Tịch',nguoi:'Cố Hàn Y',he:'Băng',loai:'Chiêu Q',giay:5.5,tha:3,bo:'vong',moTa:'Bảy tiếng đàn đóng băng vạn vật, một tiếng cuối làm thinh không vỡ.',nhip:[[0,'Thất âm'],[.9,'Đóng băng'],[1.2,'Vạn lại câu tịch'],[2.7,'Đoạn âm'],[2.75,'Tinh thể vỡ'],[3.2,'Hồi sinh']],camera:{pos:[10.5,7.5,17.3],look:[0,1.29,.50],fov:42}};
export function createEffect({THREE:T,scene,camera,caster,enemies,seed,rng}){

const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),C=x=>new T.Color(x),pi=Math.PI,tau=pi*2,random=rng(seed^0xFA17C91),R=(a,b)=>a+(b-a)*random(),cl=x=>Math.min(1,Math.max(0,x)),mix=(a,b,s)=>a+(b-a)*s,sm=(a,b,x)=>{let u=cl((x-a)/(b-a));return u*u*(3-2*u)},win=(a,b,c,d,t)=>sm(a,b,t)*(1-sm(c,d,t)),fin='\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
const F=new T.Group(),base=caster.root.position.clone(),enemyBase=enemies.map(e=>e.root.position.clone()),Y=V(0,1,0),XZ=V(0,0,1);F.name='Vạn lại câu tịch';scene.add(F);
const U=x=>({value:x}),clock=U(0),still=U(0),restTime=U(0),frozen=U(0),white=U(0),fade=U(0);
const shader=(v,f,u={},options={})=>new T.ShaderMaterial({vertexShader:v,fragmentShader:f,uniforms:u,...options}),mesh=(g,m,p=F)=>{let M=new T.Mesh(g,m);p.add(M);return M},bs=(col,mt=0,rg=.68)=>new T.MeshStandardMaterial({color:col,metalness:mt,roughness:rg}),noise=`float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1)),f.x),f.y),f.z);}float fb(vec3 p){return n3(p)*.58+n3(p*2.15+1.6)*.28+n3(p*4.44+4.1)*.14;}`;
const light=new T.PointLight(0x8edaff,0,14,2),fieldLight=new T.PointLight(0x74b5e0,0,14,2);F.add(light,fieldLight);
const qin=new T.Group(),qinCenter=V();qin.name='Thất huyền cổ cầm';F.add(qin);const wood=bs(0x293a43,.22,.35),woodLight=bs(0x83969b,.37,.34),woodDark=bs(0x152c3e,.08,.46);
function instrumentBody(){const rings=[[-1.18,.17,.105],[-1.03,.225,.115],[-.73,.22,.142],[-.12,.205,.126],[.58,.193,.117],[.90,.168,.113],[1.12,.155,.091]],positions=[],index=[];for(let [x,w,h] of rings){for(let [y,z] of [[-h*.65,-w*.82],[-h*.92,-w*.56],[-h*.92,w*.56],[-h*.65,w*.82],[h*.33,w],[h*.82,w*.76],[h*.91,-w*.76],[h*.34,-w]])positions.push(x,y,z);}for(let i=0;i<rings.length-1;i++)for(let s=0;s<8;s++){let a=i*8+s,b=i*8+(s+1)%8;index.push(a,b,a+8,b,b+8,a+8);}for(let n of [0,(rings.length-1)*8])for(let i=1;i<7;i++){if(n)index.push(n,n+i+1,n+i);else index.push(n,n+i,n+i+1);}let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setIndex(index);g.computeVertexNormals();let m=mesh(g,wood,qin);m.castShadow=true;m.receiveShadow=true;}
instrumentBody();
function rod(a,b,r,mat,p=qin){let d=b.clone().sub(a),o=mesh(new T.CylinderGeometry(r,r,d.length(),9),mat,p);o.quaternion.setFromUnitVectors(Y,d.normalize());o.position.copy(a).lerp(b,.5);return o;}
for(let sign of [-1,1]){let x=1.03*sign,r=mesh(new T.BoxGeometry(.068,.072,.351),woodLight,qin);r.position.set(x,.140,0);}
for(let i=0;i<7;i++){let peg=mesh(new T.CylinderGeometry(.034,.045,.075,9),woodLight,qin);peg.rotation.x=pi/2;peg.position.set(-1.10+i*.052,-.035,-.212);}
const stringMat=bs(0xb5dfe5,.49,.30),accent=bs(0xc2e5dc,.55,.32),strings=[];
for(let i=0;i<7;i++){let z=(i-3)*.046,geo=new T.BufferGeometry(),p=new Float32Array(25*3);geo.setAttribute('position',new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage));let m=new T.Line(geo,new T.LineBasicMaterial({color:i<2?0x9cbcd2:0xd4f3f2,transparent:true,opacity:1}));qin.add(m);for(let h=0;h<25;h++)p.set([-1.04+2.10*h/24,.180,z],h*3);geo.computeBoundingSphere();strings.push({m,p,z,g:geo});}
const dotsGeo=new T.CircleGeometry(.017,12);for(let i=0;i<11;i++){let m=mesh(dotsGeo,accent,qin);m.rotation.x=-pi/2;m.position.set(-.88+i*.165,.142,-.165);}
const noteTimes=[.025,.140,.254,.369,.493,.621,.752],noteSpeed=[9.2,8.65,8.0,7.38,6.7,6.05,5.42];

// Two-joint IK keeps the musician's hands on the instrument. The final note moves only a digit.
const digit=mesh(new T.CapsuleGeometry(.022,.073,3,7),bs(0x9eafbe,.09,.65));digit.name='Ngón tay gảy';
const Q=new T.Quaternion(),Q2=new T.Quaternion(),negY=V(0,-1,0);
function handIK(k,target){const sh=caster.j['vai'+k],el=caster.j['khuyu'+k],S=sh.getWorldPosition(V()),d=target.clone().sub(S),len=Math.min(.665,Math.max(.038,d.length()));d.normalize();let n=V(k==='P'?-1:1,-.56,.20).transformDirection(caster.root.matrixWorld);n.addScaledVector(d,-n.dot(d)).normalize();if(n.lengthSq()<.01)n.crossVectors(d,Y).normalize();let a=.33,b=.34,cos=(a*a+len*len-b*b)/(2*a*len),E=S.clone().addScaledVector(d,a*cos).addScaledVector(n,a*Math.sqrt(Math.max(0,1-cos*cos))),newT=S.clone().addScaledVector(d,len);
 sh.parent.getWorldQuaternion(Q);Q2.setFromUnitVectors(negY,E.clone().sub(S).normalize());sh.quaternion.copy(Q2).premultiply(Q.invert());caster.root.updateMatrixWorld(true);el.parent.getWorldQuaternion(Q);Q2.setFromUnitVectors(negY,newT.clone().sub(E).normalize());el.quaternion.copy(Q2).premultiply(Q.invert());caster.root.updateMatrixWorld(true);}

function qinPose(t){let g=sm(-.07,.19,t),ready=1-sm(3.00,3.30,t),lean=win(.00,.21,.9,1.17,t),tF=Math.min(t,1.2),ll=win(2.69,2.72,2.755,2.843,t);let pulse=0,step=0;for(let i=0;i<7;i++){let h=tF-noteTimes[i];if(h>=0&&h<.135){pulse=Math.sin(pi*h/.135);step=i}}
caster.pose({y:-.24*ready+.18*g*ready,cui:.18*ready+.035*lean,van:.08*lean,nghieng:.043*lean,cuiDau:.23*ready,vaiP:[-.87*ready-.16*pulse*ready-.12*ll,.27*ready,.17*ready],khuyuP:.74*ready-.20*pulse*ready-.25*ll,vaiT:[-.97*ready,.33*ready,-.22*ready],khuyuT:.75*ready,duiP:-1.44*ready,goiP:1.42*ready,duiT:-1.43*ready,goiT:1.42*ready});
caster.j.duiP.rotation.z=-.61*ready;caster.j.duiT.rotation.z=.61*ready;caster.j.goiP.rotation.z=.22*ready;caster.j.goiT.rotation.z=-.22*ready;caster.root.updateMatrixWorld(true);
qin.visible=t<3.34;qin.position.copy(caster.root.localToWorld(V(.0,1.35,.49)));qin.rotation.set(0,caster.root.rotation.y,0);qin.scale.setScalar((.68+.32*g)*ready);qin.updateMatrixWorld(true);qinCenter.copy(qin.localToWorld(V(0,.2,0)));
 if(t<3.0&&ready>.001){const pz=t<.91?(step-3)*.046:.046,readyDigit=.06+.049*(1-pulse)*(1-ll),targetP=qin.localToWorld(V(-.44,.18+readyDigit,pz-.018)),targetL=qin.localToWorld(V(.46,.25,-.087));for(let [side,target] of [['P',targetP],['T',targetL]]){let sh=caster.j['vai'+side],el=caster.j['khuyu'+side],oldSh=sh.quaternion.clone(),oldEl=el.quaternion.clone();handIK(side,target);let blend=ready*ready;sh.quaternion.slerp(oldSh,1-blend);el.quaternion.slerp(oldEl,1-blend);caster.root.updateMatrixWorld(true);}
 const actual=caster.worldHand('P'),tip=qin.localToWorld(V(-.44,.182+(t>=2.7?.052*(1-ll):.044*(1-pulse)),pz)),d=tip.clone().sub(actual);digit.visible=ready>.01;digit.position.copy(actual).lerp(tip,.53);digit.quaternion.setFromUnitVectors(Y,d.normalize());digit.scale.set(1,Math.max(.08,tip.distanceTo(actual)/.117),1);
 }else digit.visible=false;
 
for(let i=0;i<7;i++){let zz=strings[i],tt=tF-noteTimes[i],p=zz.p,force=tt<0?0:Math.exp(-tt*25)*Math.sin(tt*70)*.021;if(i===4){let z=t-2.7;if(z>=0&&z<.22)force+=.045*Math.sin(z*89)*Math.exp(-z*25);}
for(let j=0;j<25;j++)p[j*3+1]=.180+force*Math.sin(pi*j/24);zz.g.attributes.position.needsUpdate=true;}}


 // Convex half-space clipping: outer polyhedron plus true watertight, connected sub-cells.
 // Cell IDs are stable. Inner faces are exposed as large pieces part, then in a second split.
 function clip(poly,normal,d,tag){let out=[],hits=[];const eps=1e-6;
 for(let f of poly){let a=f.p[f.p.length-1],A=normal.dot(a)-d,p=[];for(let b of f.p){let B=normal.dot(b)-d,insideA=A<=eps,insideB=B<=eps;if(insideA!==insideB&&Math.abs(A-B)>1e-11){let P=a.clone().lerp(b,A/(A-B));p.push(P);if(!hits.some(q=>q.distanceToSquared(P)<1e-10))hits.push(P);}if(insideB)p.push(b.clone());a=b;A=B;}if(p.length>=3)out.push({p,tag:f.tag,n:f.n});}
 if(hits.length>=3){let center=V();hits.forEach(v=>center.add(v));center.multiplyScalar(1/hits.length);let axis=V().crossVectors(normal,Math.abs(normal.y)>.8?XZ:Y).normalize(),side=V().crossVectors(normal,axis).normalize();hits.sort((a,b)=>Math.atan2(a.clone().sub(center).dot(side),a.clone().sub(center).dot(axis))-Math.atan2(b.clone().sub(center).dot(side),b.clone().sub(center).dot(axis)));out.push({p:hits,tag,n:normal.clone()});}return out;
 }
 function crystalShape(variety){let H=3.15+R(-.17,.35),M=3.9,B=1.68,x=variety*.29;
 let planes=[[V(1,0,0),B],[V(-1,0,0),B],[Y,H],[V(0,-1,0),-.036],[XZ,B],[V(0,0,-1),B]];
 let poly=[
 {p:[V(B,.025,B),V(B,.025,-B),V(B,H,-B),V(B,H,B)],tag:0,n:V(1,0,0)},{p:[V(-B,.025,-B),V(-B,.025,B),V(-B,H,B),V(-B,H,-B)],tag:1,n:V(-1,0,0)},{p:[V(-B,H,B),V(B,H,B),V(B,H,-B),V(-B,H,-B)],tag:2,n:Y.clone()},{p:[V(-B,.025,-B),V(B,.025,-B),V(B,.025,B),V(-B,.025,B)],tag:3,n:Y.clone().negate()},{p:[V(-B,.025,B),V(B,.025,B),V(B,H,B),V(-B,H,B)],tag:4,n:XZ.clone()},{p:[V(B,.025,-B),V(-B,.025,-B),V(-B,H,-B),V(B,H,-B)],tag:5,n:XZ.clone().negate()}];
 const n=6+variety%2,heading=R(0,tau),factor=R(.96,1.09);
 for(let j=0;j<n;j++){let an=heading+tau*j/n+R(-.07,.07),x=Math.cos(an),z=Math.sin(an),rr=factor*R(.915,1.07),n0=V(x,R(-.10,.025),z),n1=V(x,.71+R(-.13,.28),z),n2=V(x,-.82,z);poly=clip(poly,n0,rr,j+6);poly=clip(poly,n1,rr+1.34+R(-.10,.18),j+20);poly=clip(poly,n2,rr-.31,j+35);}
 let cut=V(R(-.42,.42),1,R(-.37,.32));poly=clip(poly,cut,H-.055,55);poly=clip(poly,V(-.32,1,.19),H-.025,56);return poly;
 }
 function center(poly){let p=V(),n=0;for(let face of poly)for(let v of face.p){p.add(v);n++;}return p.multiplyScalar(1/Math.max(n,1));}
 function cells(poly,seeds){const all=[];for(let i=0;i<seeds.length;i++){let p=poly;for(let j=0;j<seeds.length;j++)if(j!==i){let normal=seeds[j].clone().sub(seeds[i]).normalize(),d=normal.dot(seeds[j].clone().lerp(seeds[i],.5));p=clip(p,normal,d,-(j+1));if(!p.length)break;}if(p.length>3)all.push(p);}return all;}
 const ivs=`attribute vec3 lp;attribute float edgeD,cut;varying vec3 loc,wp,nn;varying float e,d;uniform float t,grow,part;void main(){loc=lp;vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;nn=normalize(mat3(modelMatrix)*normal);e=edgeD;d=cut;gl_Position=projectionMatrix*viewMatrix*w;}`;
 const ifs=`uniform float t,grow,opacity,part,flare;varying vec3 loc,wp,nn;varying float e,d;`+noise+`
 void main(){float y=loc.y;if(y>grow)discard;vec3 N=normalize(nn);vec3 rd=normalize(cameraPosition-wp);float cosi=abs(dot(rd,N)),fr=pow(1.-cosi,2.7);float light=clamp(dot(N,normalize(vec3(-.64,.79,.28))),0.,1.);
 float rim=(1.-smoothstep(.002,.026,e))*(.36+.64*pow(cosi,.58));float brim=1.-smoothstep(.021,.136,grow-y);float flake=fb(loc*3.65);float stripe=pow(max(0.,.5+.5*sin(y*1.6+loc.x*1.43+loc.z*1.87+.8*flake)),6.);
 float crack=(1.-smoothstep(.007,.041,abs(sin(4.4*loc.y+1.1*loc.x-2.8*loc.z+1.8*fb(loc*2.1)))))*smoothstep(.37,.67,flake);
 float inclusions=smoothstep(.82,.98,n3(loc*19.7))*.31+smoothstep(.94,.99,n3(loc*32.1))*.40;
 vec3 deep=vec3(.018,.092,.165),pale=vec3(.30,.66,.81),C=mix(deep,pale,.16+.25*light+.26*fr+.1*stripe);C=mix(C,vec3(.37,.72,.89),d*.27+rim*.29);
 C=mix(C,vec3(.75,1.4,1.62),.45*rim+.28*fr+.39*brim+.37*flare*light*rim);
 vec3 refl=reflect(-rd,N);float sweep=exp(-pow((refl.x+.42)/.32,2.))*smoothstep(-.17,.87,refl.y);float lower=(1.-smoothstep(.19,.93,y))*(.45+.55*fb(loc*5.0));C=mix(C,vec3(.15,.46,.61),lower*.68);C+=vec3(.31,.59,.73)*(.38*crack+inclusions*.72+part*d*stripe*.59);C=mix(C,vec3(.62,1.06,1.23),(.17+.30*part)*sweep+part*d*.16+lower*.18);
 float a=.12+.09*stripe+.18*light+.27*fr+.16*rim+.32*brim+.08*inclusions+.12*lower+.09*sweep; a+=part*(.13+.26*d+.18*light);
 {float mat=smoothstep(.0,1.,fb(loc*1.35+N*2.));a+=(1.-part)*(.14+.20*mat*(1.-cosi)+.16*max(0.,N.y));C=mix(C,C*(.45+.9*max(0.,dot(N,normalize(vec3(-.5,.35,.75))))),.55*(1.-part)*(1.-rim));}a*=mix(1.,.94,part)*opacity;gl_FragColor=vec4(C,clamp(a,0.,.95));`+fin+`}`;
 function geo(poly,offset=V()){let P=[],N=[],L=[],E=[],D=[];
 for(let f of poly){let ring=f.p;if(ring.length<3)continue;let ctr=V();ring.forEach(a=>ctr.add(a));ctr.multiplyScalar(1/ring.length);let n=f.n.clone().normalize(),h=Math.max(.03,Math.min(...ring.map((a,i)=>{let b=ring[(i+1)%ring.length];return b.clone().sub(a).cross(ctr.clone().sub(a)).length()/Math.max(.0001,a.distanceTo(b));})));for(let i=0;i<ring.length;i++){let A=ring[i],B=ring[(i+1)%ring.length];let tri=B.clone().sub(A).cross(ctr.clone().sub(A)).dot(n)>0?[A,B,ctr]:[B,A,ctr];for(let j=0;j<3;j++){let p=tri[j];P.push(...p.clone().sub(offset).toArray());N.push(...n.toArray());L.push(...p.toArray());E.push(j===2?h:0);D.push(f.tag<0?1:0);}}}
 let g=new T.BufferGeometry();for(let [name,x,n] of [['position',P,3],['normal',N,3],['lp',L,3],['edgeD',E,1],['cut',D,1]])g.setAttribute(name,new T.Float32BufferAttribute(x,n));g.computeBoundingSphere();return g;}
 const blocks=[],allFrags=[];
 function iceMat(part=0){return shader(ivs,ifs,{t:clock,grow:U(4),opacity:U(1),part:U(part),flare:white},{transparent:true,side:T.FrontSide,depthWrite:false,premultipliedAlpha:false});}
 const glows=[];
 for(let i=0;i<enemies.length;i++){let poly=crystalShape(i),origin=enemyBase[i].clone(),mat=iceMat(0),shell=mesh(geo(poly),mat);shell.position.copy(origin);shell.renderOrder=3+i*.001;
 let coarse=Array.from({length:5},(_,j)=>{let a=1.3+j*2.399+i*.49;return V(Math.sin(a)*R(.31,.68),.34+j*.51+R(-.12,.15),Math.cos(a)*R(.30,.60))});
 let grp=[];let coarseCells=cells(poly,coarse);
 for(let [j,P] of coarseCells.entries()){let c=center(P),cm=iceMat(1),co=mesh(geo(P,c),cm);co.renderOrder=2.7+j*.0001;
 let dist=c.clone().sub(V(0,1.29,0)).normalize(),axis=V(R(-1,1),R(-1,1),R(-1,1)).normalize(),velocity=dist.clone().multiplyScalar(R(1.1,1.85)).add(V(origin.x*.075,.14,origin.z*.075));
 let tiny=[];let subs=cells(P,[c.clone().add(V(.15,.19,-.08)),c.clone().add(V(-.17,-.14,.17)),c.clone().add(V(.09,-.22,-.19))]);
 for(let [k,x] of subs.entries()){let a=center(x),m=iceMat(1),fr=mesh(geo(x,a),m);fr.renderOrder=2.5+k*.0001;let spin=V(R(-1,1),R(-1,1),R(-1,1)).normalize(),outward=a.clone().sub(c).normalize();let f={m:fr,material:m,center:a,delta:a.clone().sub(c),dir:outward,spin,rate:R(.75,2.3),life:R(3.86,4.92),seed:R(0,100)};tiny.push(f);allFrags.push(f);}
 grp.push({m:co,c,axis,vel:velocity,tiny,phase:R(-1,1),rate:R(.55,1.22)});}
 blocks.push({shell,mat,origin,grp});}
 // Local glass crystal's geometry is genuine; a field of little bubbles adds depth.
 const bubbleMat=new T.MeshBasicMaterial({color:0x9bdaed,transparent:true,opacity:.28,depthWrite:false});
 const bubbleGeo=new T.SphereGeometry(1,8,6),bubN=enemies.length*16,bu=new T.InstancedMesh(bubbleGeo,bubbleMat,bubN);bu.instanceMatrix.setUsage(T.DynamicDrawUsage);bu.frustumCulled=false;bu.renderOrder=1.5;F.add(bu);
 const dummy=new T.Object3D(),bubbleSeed=Array.from({length:bubN},(_,i)=>({a:R(0,tau),rad:R(.28,.76),height:R(.24,2.57),size:R(.015,.047)}));
 function sculptures(t){let start=cl((t-.914)/.282),progress=3.25*sm(0,1,start),pre=win(.955,1.25,2.71,2.795,t);const crack=sm(2.75,2.84,t),spread=sm(2.86,3.17,t);let n=0;for(let i=0;i<blocks.length;i++){let b=blocks[i],k=sm(2.75,3.25,t),out=b.origin.clone().sub(V()).normalize();enemies[i].root.position.copy(b.origin).addScaledVector(out,.46*k);
 let locked=win(.87,1.2,2.75,3.23,t),kick=win(2.77,2.98,3.08,3.52,t);enemies[i].pose({cui:.06*locked-.42*kick,nghieng:.08*Math.sin(i*2.4)*locked+.16*Math.sin(i)*kick,vaiP:[-.24-.08*locked,.17+.08*locked+.77*kick,0],vaiT:[-.30-.09*locked,.14+.07*locked+.63*kick,0],khuyuP:.29+.21*locked+.49*kick,duiP:-.07-.44*kick,goiP:.1+.57*kick,duiT:.1*kick,goiT:.27*kick});
 b.shell.visible=t>.916&&t<2.774;b.mat.uniforms.grow.value=progress;b.mat.uniforms.opacity.value=1-.12*sm(2.739,2.774,t);b.shell.position.copy(b.origin);
 for(let j=0;j<16;j++){let s=bubbleSeed[i*16+j];if(t<.919||t>=2.774||s.height>progress)continue;dummy.position.set(b.origin.x+Math.cos(s.a)*s.rad,s.height,b.origin.z+Math.sin(s.a)*s.rad);dummy.scale.setScalar(s.size);dummy.rotation.set(0,0,0);dummy.updateMatrix();bu.setMatrixAt(n++,dummy.matrix);}
 for(let q of b.grp){let dt=Math.max(0,t-2.755),dist=1-Math.exp(-dt*2.80),p=b.origin.clone().add(q.c).addScaledVector(q.vel,1.04*dist);p.y+=.23*Math.sin(pi*cl(dt/.62))-.08*dt*dt;q.m.visible=t>=2.774&&t<2.945;q.m.position.copy(p);q.m.quaternion.setFromAxisAngle(q.axis,dt*q.rate);q.m.material.uniforms.opacity.value=1;
 for(let f of q.tiny){let a=Math.max(0,t-2.935),fr=sm(2.94,3.34,t),life=1-sm(f.life-.32,f.life,t),jump=Math.sin(pi*cl(a/.91))*.31,x=1.28*(1-Math.exp(-a*3.4));f.m.visible=t>=2.945&&t<f.life;f.m.position.copy(p).add(f.delta.clone().applyQuaternion(q.m.quaternion)).addScaledVector(f.dir,x).add(V(0,jump-.27*a*a,0));f.m.position.y=Math.max(.09,f.m.position.y);f.m.quaternion.setFromAxisAngle(f.spin,a*f.rate);f.m.quaternion.premultiply(q.m.quaternion);f.m.scale.setScalar(Math.max(.001,life*(1-.37*fr)));f.m.material.uniforms.opacity.value=life;}}}
 khoiU.value=win(.98,1.25,2.74,2.80,t);bu.visible=n>0;bu.count=n;bu.instanceMatrix.needsUpdate=true;}


 const floorVS=`varying vec2 uv0;varying vec3 wp;void main(){uv0=uv*2.-1.;vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
 const vatU=U(Array.from({length:7},(_,i)=>i<6?(enemyBase[i]||V(0,-99,0)).clone():base.clone())),khoiU=U(0);const iceFloor=mesh(new T.PlaneGeometry(19,19),shader(floorVS,`varying vec2 uv0;varying vec3 wp;uniform float t,freezeT;uniform vec3 source;uniform vec3 vat[7];uniform float khoiB;`+noise+`
 vec2 h2(vec2 p){return vec2(h3(vec3(p,1.)),h3(vec3(p,7.)));}
 float vor(vec2 p){vec2 b=floor(p),f=fract(p),id=vec2(0.),off=vec2(0.);float a=100.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 c=vec2(float(i),float(j));vec2 v=c+.19+.62*h2(b+c)-f;float d=dot(v,v);if(d<a){a=d;id=c;off=v;}}float d=10.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 c=id+vec2(float(i),float(j));vec2 v=c+.19+.62*h2(b+c)-f;if(length(v-off)>.02)d=min(d,dot((v+off)*.5,normalize(v-off)));}return d;}
 void main(){float rad=length(wp.xz);if(rad>=9.)discard;float r=length(wp.xz-source.xz),farToNear=smoothstep(14.-t*16.,15.4-t*16.,r);float fill=freezeT*15.;float gain=(1.-smoothstep(fill-.50,fill+.55,r))*smoothstep(.89,.92,t);float thaw=smoothstep((t-3.42)*7.68,(t-3.42)*7.68+1.35,r);if(t<3.2)thaw=1.;
 float n=fb(vec3(wp.xz*.72,3.54));float micro=fb(vec3(wp.xz*3.0,4.1));vec2 q=wp.xz*1.21+vec2(n*1.04,micro*.43);float fiss=vor(q),hair=1.-smoothstep(.004,.039,fiss);float fiss2=vor(wp.xz*2.0+vec2(n,micro));float sparse=.56+.44*smoothstep(.23,.77,n);float fine=(1.-smoothstep(.003,.013,fiss2))*.31*sparse;
 float veils=pow(max(.0,.5+.5*sin(wp.x*.64+wp.z*.86+n*3.2)),8.);float angle=abs(normalize(cameraPosition-wp).y);float fr=pow(1.-angle,2.25);
 vec3 cold=mix(vec3(.014,.054,.09),vec3(.069,.26,.365),smoothstep(.23,.74,n));cold+=vec3(.031,.125,.163)*micro;
 vec3 col=mix(cold,vec3(.22,.52,.67),.7*fr+.26*veils);col=mix(col,vec3(.012,.052,.075),.51*hair);col+=vec3(.28,.55,.64)*fine;
 {vec3 rd=normalize(wp-cameraPosition),re=reflect(rd,normalize(vec3((n-.5)*.045+(micro-.5)*.02,1.,(micro-.5)*.045)));vec2 s1=wp.xz+rd.xz/max(.12,-rd.y)*.55,s2=wp.xz+rd.xz/max(.12,-rd.y)*1.5;float d1=1.-smoothstep(.0,.10,vor(s1*.62+vec2(n*.8,3.))),d2=1.-smoothstep(.0,.16,vor(s2*.42+vec2(1.7,n)));float suong=fb(vec3(s2*.35,2.));
 col=mix(vec3(.006,.018,.034),vec3(.018,.070,.115),suong)+vec3(.05,.15,.20)*d2*.26+vec3(.10,.26,.32)*d1*.26;col+=vec3(.42,.62,.70)*(1.-smoothstep(.0,.020,fiss))*.26+vec3(.10,.16,.19)*smoothstep(.52,.80,micro)*.35;
 float Fr=.05+.75*pow(1.-max(-rd.y,0.),3.);vec3 troi=mix(vec3(.10,.16,.24),vec3(.02,.035,.07),clamp(re.y*1.6,0.,1.));col=mix(col,troi,Fr);
 for(int i=0;i<7;i++){vec2 o=vat[i].xz-wp.xz;float l=max(length(re.xz),.02),s=dot(o,re.xz)/(l*l);if(s<0.)continue;float dd=length(o-re.xz*s),y=re.y*s;float bk=i<6?mix(.26,.80*(1.-.16*y),khoiB):.27,ca=i<6?mix(2.05,3.1,khoiB):1.35;float m=smoothstep(bk+.05,bk-.05,dd)*smoothstep(ca+.1,ca-.15,y);vec3 kv=i<6?mix(vec3(.10,.12,.16),mix(vec3(.10,.27,.36),vec3(.48,.76,.86),smoothstep(bk*.5,bk,dd)*.8+.2*sin(y*5.+float(i))),khoiB):vec3(.15,.18,.22);col=mix(col,kv,m*(.30+.45*Fr)*exp(-y*.16));}}
 float edge=exp(-pow((r-fill)/.17,2.))*freezeT*smoothstep(.91,.94,t)*(1.-smoothstep(1.16,1.24,t));col+=vec3(.56,1.10,1.25)*edge;
 float fin=1.-smoothstep(8.82,9.,rad),outer=farToNear*.18;
 gl_FragColor=vec4(mix(vec3(.021,.036,.056),col,gain),clamp((outer*(1.-gain)+.93*gain+.20*edge)*fin*thaw,0.,.96));`+fin+`}`,
 {t:clock,freezeT:frozen,source:U(base.clone()),vat:vatU,khoiB:khoiU},{transparent:true,depthWrite:false}));iceFloor.rotation.x=-pi/2;iceFloor.position.y=.012;iceFloor.renderOrder=-3;
 // Seven sound rings made from beveled, thin open ribbons in 3D. Their transparent
 // dyed shoulders remain low; the held phase has none left moving.
 const ringGeo=new T.BufferGeometry(),ringPos=[],ringUV=[],ringInd=[];for(let j=0;j<=160;j++){let a=j/160*tau;for(let s=0;s<5;s++){let u=s/4;ringPos.push((1+(u-.5)*.19)*Math.cos(a),.38*Math.sin(pi*u)**.86,(1+(u-.5)*.19)*Math.sin(a));ringUV.push(j/160,u);}if(j<160)for(let k=0;k<4;k++){let a=j*5+k;ringInd.push(a,a+5,a+1,a+1,a+5,a+6);}}
 ringGeo.setAttribute('position',new T.Float32BufferAttribute(ringPos,3));ringGeo.setAttribute('uv',new T.Float32BufferAttribute(ringUV,2));ringGeo.setIndex(ringInd);
 const rings=[];for(let i=0;i<8;i++){let m=mesh(ringGeo,shader(`varying vec2 st;varying vec3 w;void main(){st=uv;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,`uniform float strength,phase;varying vec2 st;varying vec3 w;void main(){float r=length(w.xz);if(r>9.)discard;float l=sin(3.14159265*st.y),sil=(.71+.29*sin(st.x*65.+phase*2.));float glowy=exp(-pow((st.y-.67)/.14,2.));float a=strength*(.19*l+.64*glowy)*sil*(1.-smoothstep(8.72,9.,r));vec3 c=mix(vec3(.08,.29,.42),vec3(.69,1.13,1.26),glowy);gl_FragColor=vec4(c,a);`+fin+`}`,{strength:U(0),phase:U(i*1.63)},{transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}));m.position.copy(base);m.position.y=.018;m.renderOrder=.4;rings.push(m);}
 function echoes(t){for(let i=0;i<8;i++){let s=i!==7?noteTimes[i]:2.7,age=t-s,lim=i!==7?1.17-s:.31,life=cl(age/lim),amp=i!==7?win(s,s+.038,s+lim*.72,s+lim,t):win(2.697,2.73,2.86,3.005,t);let radius=i===7?Math.max(.01,13.5*(1-(1-life)**2)):.16+noteSpeed[i]*Math.max(0,age)*(1-.17*life*life);
 let m=rings[i];m.visible=amp>.003&&age>=0; m.scale.set(radius,(i===7?.32:.46)*(1+.41*life),radius);m.material.uniforms.strength.value=amp*(i===7?.89:.61-.022*i);}}
 // Frost flowers grow in place from sixfold root patterns. Each blade is triangular
 // ribbed crystal geometry with two sides and individually tapered stems.
 const flowers=[],branches=[],pieces=[],rootR=5.92;
 function flower(center,r,start,heading){let rad=r*R(.81,1.13);for(let n=0;n<6;n++){let a=heading+n*tau/6+R(-.04,.04),dir=V(Math.cos(a),0,Math.sin(a)),side=V(-dir.z,0,dir.x),h=.012+R(.003,.021),P=center.clone().add(V(0,h,0));
 function twig(start,end,width,delay){let d=end.clone().sub(start),perp=V(-d.z,0,d.x).normalize(),mid=start.clone().lerp(end,.50),rise=V(0,width*.58,0),A=start.clone().addScaledVector(perp,width*.28),B=start.clone().addScaledVector(perp,-width*.28),C=mid.clone().addScaledVector(perp,width),D=mid.clone().addScaledVector(perp,-width),K=mid.clone().add(rise),g=[A,C,K,C,end,K,B,K,D,D,K,end,A,K,B];for(let v of g){pieces.push({v,base:center.clone(),delay,r:R(.84,1.10),h:v.y});}}
 let E=P.clone().addScaledVector(dir,rad);twig(P,E,rad*.055,start);for(let j=0;j<3;j++){let l=.34+j*.214,ss=P.clone().lerp(E,l),width=rad*(.049-.006*j);
 for(let sign of [-1,1]){let end=ss.clone().addScaledVector(dir,rad*(.18-.024*j)).addScaledVector(side,rad*sign*(.18-.020*j));twig(ss,end,width,start+.06+j*.032);}}}}
 for(let i=0;i<35;i++){let a=1.5+i*2.399,rad=2.15+6.27*Math.sqrt(i/35),center=V(Math.cos(a)*rad,.031,Math.sin(a)*rad);if(center.distanceTo(base)<.86)continue;let f=cl(center.distanceTo(base)/14);flower(center,R(.31,.75),.91+.32*f+R(.02,.40),a);}
 for(let [i,p] of enemyBase.entries()){for(let j=0;j<4;j++){let a=tau/4*j+i*.62;flower(p.clone().add(V(.95*Math.cos(a),.032,.95*Math.sin(a))),R(.34,.52),1.14+R(.01,.44),a);}}
 let flG=new T.BufferGeometry(),flowerPos=[],flowerOrigins=[],flowerDelay=[],flowerShade=[];for(let f of pieces){flowerPos.push(...f.v.toArray());flowerOrigins.push(...f.base.toArray());flowerDelay.push(f.delay);flowerShade.push(f.r);}for(let [n,p,c] of [['position',flowerPos,3],['anchor',flowerOrigins,3],['delay',flowerDelay,1],['vary',flowerShade,1]])flG.setAttribute(n,new T.Float32BufferAttribute(p,c));
 const frostFlowers=mesh(flG,shader(`attribute vec3 anchor;attribute float delay,vary;uniform float t;varying float s,v;varying vec3 w;void main(){float g=smoothstep(delay,delay+1.20,t),rad=length(anchor.xz-vec2(-.8,5.8)),m=1.-smoothstep(3.2+rad*.117,3.78+rad*.117,t);vec3 p=anchor+(position-anchor)*g*m;w=p;s=g*m;v=vary;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,`varying float s,v;varying vec3 w;void main(){if(length(w.xz)>9.)discard;vec3 c=mix(vec3(.10,.33,.47),vec3(.65,.92,1.03),v-.33);gl_FragColor=vec4(c*.62,.34*s);`+fin+`}`,{t:clock},{transparent:true,depthWrite:false,side:T.DoubleSide}));frostFlowers.frustumCulled=false;frostFlowers.renderOrder=.3;
 // First layer contains scarce suspended snow. The second is diamond dust born
 // from independently tracked fracture pieces. Both are packed into one Points draw.
 const count=1450,pG=new T.BufferGeometry(),pP=new Float32Array(count*3),pS=new Float32Array(count),pA=new Float32Array(count),pK=new Float32Array(count);
 for(let [n,a,k] of [['position',pP,3],['ss',pS,1],['alpha',pA,1],['kind',pK,1]])pG.setAttribute(n,new T.BufferAttribute(a,k).setUsage(T.DynamicDrawUsage));
 const ps=shader(`attribute float ss,alpha,kind;varying float a,k;void main(){a=alpha;k=kind;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(ss*800./max(1.,-p.z),1.,65.);}`,`varying float a,k;void main(){vec2 p=gl_PointCoord*2.-1.;float rad=length(p);if(rad>1.)discard;float az=atan(p.y,p.x),branch=exp(-abs(sin(3.*az))*10.*rad)*(1.-smoothstep(.72,.98,rad));float snow=.86*branch+.36*exp(-5.*rad*rad),star=exp(-3.4*(abs(p.x)+abs(p.y)))*(1.-smoothstep(.74,1.,rad));vec3 c=mix(vec3(.70,1.06,1.18),vec3(.86,1.15,1.19),k);gl_FragColor=vec4(c,a*mix(snow,star,k));`+fin+`}`,{}, {transparent:true,depthWrite:false,blending:T.AdditiveBlending});const pts=new T.Points(pG,ps);F.add(pts);pts.frustumCulled=false;pts.renderOrder=4;
 const snowData=Array.from({length:142},(_,i)=>({x:R(-7.9,7.9),y:R(.26,6.1),z:R(-6.9,7.8),u:R(.0,1),v:R(.1,1),rad:R(.025,.10),ph:R(0,tau)})).filter(a=>Math.hypot(a.x,a.z)<8.91);
 const dustData=Array.from({length:count},()=>({a:R(0,tau),s:R(.035,.078),r:R(.08,1.00),theta:R(0,pi),u:R(0,1),v:R(0,1)}));let cursor=0;
 function place(p,s,a,k){if(cursor>=count||a<.002)return;pP.set(p.toArray(),3*cursor);pS[cursor]=s;pA[cursor]=a;pK[cursor]=k;cursor++;}
 function flakes(t){cursor=0;let h=t<1.2?t-.39*t*t/1.2:1.2-.39*1.2+(t<=2.7?0:.47*sm(2.7,3.40,t)+Math.max(0,t-3.4)*.49),ss=win(.025,.29,3.05,4.91,t);
 for(let s of snowData){let rad=Math.hypot(s.x,s.z),shift=.19*Math.sin(h*1.45+s.ph);let y=(s.y-h*(.21+.45*s.v)+11.60)%5.8+.19,p=V(s.x+shift,y,s.z+.14*Math.cos(s.ph+h*.71));place(p,s.rad,ss*(.31+.33*s.v),0);}
 if(t>3.12){for(let [j,f] of allFrags.entries()){let time=t-(f.life-.42),a=cl(time/(5.48-(f.life-.42))),fade=win(f.life-.42,f.life-.21,4.95+f.seed%0.23,5.48,t);if(time<0||fade<.001)continue;const anchor=f.m.position;for(let k=0;k<9;k++){let d=dustData[(j*9+k)%count],rr=d.r*1.21*Math.sqrt(Math.max(0,time)),p=anchor.clone().add(V(Math.cos(d.a)*rr,.26*Math.sin(pi*a)+d.v*.68*rr,Math.sin(d.a)*rr));p.y=Math.max(.06,p.y-.19*time*time);if(Math.hypot(p.x,p.z)<9.)place(p,d.s*(1-.38*a),fade*(.22+.44*d.u)*(1-.58*a),1);}}}
 pts.visible=cursor>0;pG.setDrawRange(0,cursor);if(cursor)for(let a of Object.values(pG.attributes)){a.clearUpdateRanges?.();a.addUpdateRange?.(0,cursor*a.itemSize);a.needsUpdate=true;}}
 // Soft low cold haze on the ice, using a handful of point sprites only during
 // expanding notes; never a blizzard or an opaque cloud.
 const floorBreath=mesh(new T.PlaneGeometry(19,19),shader(floorVS,`varying vec2 uv0;varying vec3 wp;uniform float t,str;uniform vec3 base;`+noise+`void main(){float rad=length(wp.xz);if(rad>=9.)discard;float f=fb(vec3(wp.xz*.45,1.26)),r=length(wp.xz-base.xz),h=exp(-r*.11)*pow(smoothstep(.28,.70,f),2.);gl_FragColor=vec4(.13,.38,.54,str*h*.23*(1.-smoothstep(8.55,9.,rad)));`+fin+`}`,{t:clock,str:U(0),base:U(base)},{transparent:true,depthWrite:false,blending:T.AdditiveBlending}));floorBreath.rotation.x=-pi/2;floorBreath.position.y=.036;floorBreath.renderOrder=.45;
 function update(t){clock.value=t;still.value=Math.min(t,1.2);restTime.value=t;frozen.value=sm(.90,1.20,t);white.value=win(2.696,2.724,2.751,2.783,t);fade.value=sm(4.82,5.49,t);qinPose(t);echoes(t);sculptures(t);flakes(t);
 iceFloor.visible=t>.012&&t<5.48;floorBreath.visible=t>.17&&t<4.9;floorBreath.material.uniforms.str.value=win(.15,.66,2.76,4.91,t);frostFlowers.visible=t>.92&&t<5.42;
 light.position.copy(qinCenter);light.intensity=win(.02,.32,.94,1.2,t)*4.0+win(.94,1.2,2.69,2.75,t)*1.05+white.value*12.8+win(2.75,2.84,3.19,4.12,t)*1.85;
 fieldLight.position.set(0,2.87,-.03);fieldLight.intensity=win(.88,1.20,2.69,2.75,t)*3.65+white.value*12.5+win(2.75,2.91,3.23,4.96,t)*2.36;}
 return {update,dispose(){let assets=new Set();F.removeFromParent();F.traverse(o=>{if(o.geometry)assets.add(o.geometry);for(let m of [].concat(o.material||[]))assets.add(m);if(o.isLight||o.isInstancedMesh)assets.add(o);});for(let r of assets)r.dispose?.();caster.pose();enemies.forEach((e,i)=>{e.root.position.copy(enemyBase[i]);e.pose();});}};

}

