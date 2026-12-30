export const meta={id:'that-tuyet-doan-truong-khuc',ten:'Thất Tuyết Đoạn Trường Khúc',nguoi:'Cố Hàn Y',he:'Băng',loai:'Khí linh',giay:5,tha:3,bo:'don',moTa:'Bảy tiếng đàn kết bảy cánh sen băng quanh đối thủ, nốt khép cuối giấu ánh trời trong nụ rồi tan thành một đời tuyết.',nhip:[[0,'Tuyết thứ nhất'],[.3,'Thứ hai'],[.6,'Thứ ba'],[.9,'Thứ tư'],[1.2,'Thứ năm'],[1.5,'Thứ sáu'],[1.8,'Thứ bảy'],[2.1,'Hoa đứng'],[2.6,'Khép nụ'],[3.0,'Nứt'],[3.1,'Mưa tuyết']],camera:{pos:[10,7.0,17.0],look:[0,1.72,0],fov:41}};
export function createEffect({THREE:T,scene,camera,caster,enemies,seed,rng}){

const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),C=x=>new T.Color(x),pi=Math.PI,tau=pi*2,random=rng(seed^0x33FA172C),R=(a,b)=>a+(b-a)*random(),cl=x=>Math.min(1,Math.max(0,x)),mix=(a,b,s)=>a+(b-a)*s,sm=(a,b,x)=>{let u=cl((x-a)/(b-a));return u*u*(3-2*u)},win=(a,b,c,d,t)=>sm(a,b,t)*(1-sm(c,d,t)),fin='\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
const F=new T.Group(),base=caster.root.position.clone(),enemyBase=enemies.map(e=>e.root.position.clone()),Y=V(0,1,0),XZ=V(0,0,1);F.name='Thất Tuyết · băng liên';scene.add(F);
const U=x=>({value:x}),clock=U(0),still=U(0),restTime=U(0),frozen=U(0),white=U(0),fade=U(0);
const shader=(v,f,u={},options={})=>new T.ShaderMaterial({vertexShader:v,fragmentShader:f,uniforms:u,...options}),mesh=(g,m,p=F)=>{let M=new T.Mesh(g,m);p.add(M);return M},bs=(col,mt=0,rg=.68)=>new T.MeshStandardMaterial({color:col,metalness:mt,roughness:rg}),noise=`float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1)),f.x),f.y),f.z);}float fb(vec3 p){return n3(p)*.58+n3(p*2.15+1.6)*.28+n3(p*4.44+4.1)*.14;}`;
const light=new T.PointLight(0x8edaff,0,14,2),fieldLight=new T.PointLight(0x74b5e0,0,14,2);F.add(light,fieldLight);
const qin=new T.Group(),qinCenter=V();qin.name='Mai Nguyệt · bạch cầm khí linh';F.add(qin);const wood=bs(0x35546b,.36,.20),woodLight=bs(0xacf2f4,.38,.19),woodDark=bs(0x163247,.15,.30);
function instrumentBody(){const rings=[[-1.34,.073,.12],[-1.18,.20,.183],[-.87,.237,.165],[-.48,.192,.131],[-.12,.19,.126],[.58,.171,.120],[.93,.188,.145],[1.29,.058,.110]],positions=[],index=[];for(let [x,w,h] of rings){for(let [y,z] of [[-h*.65,-w*.82],[-h*.92,-w*.56],[-h*.92,w*.56],[-h*.65,w*.82],[h*.33,w],[h*.82,w*.76],[h*.91,-w*.76],[h*.34,-w]])positions.push(x,y,z);}for(let i=0;i<rings.length-1;i++)for(let s=0;s<8;s++){let a=i*8+s,b=i*8+(s+1)%8;index.push(a,b,a+8,b,b+8,a+8);}for(let n of [0,(rings.length-1)*8])for(let i=1;i<7;i++){if(n)index.push(n,n+i+1,n+i);else index.push(n,n+i,n+i+1);}let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setIndex(index);g.computeVertexNormals();let m=mesh(g,wood,qin);m.castShadow=true;m.receiveShadow=true;}
instrumentBody();
function rod(a,b,r,mat,p=qin){let d=b.clone().sub(a),o=mesh(new T.CylinderGeometry(r,r,d.length(),9),mat,p);o.quaternion.setFromUnitVectors(Y,d.normalize());o.position.copy(a).lerp(b,.5);return o;}
for(let sign of [-1,1]){let x=1.03*sign,r=mesh(new T.BoxGeometry(.068,.072,.351),woodLight,qin);r.position.set(x,.140,0);}
for(let i=0;i<7;i++){let peg=mesh(new T.CylinderGeometry(.034,.045,.075,9),woodLight,qin);peg.rotation.x=pi/2;peg.position.set(-1.10+i*.052,-.035,-.212);}
const stringMat=bs(0xb5dfe5,.49,.30),accent=bs(0xc2e5dc,.55,.32),strings=[];
for(let i=0;i<7;i++){let z=(i-3)*.046,geo=new T.BufferGeometry(),p=new Float32Array(25*3);geo.setAttribute('position',new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage));let m=new T.Line(geo,new T.LineBasicMaterial({color:i<2?0x9cbcd2:0xd4f3f2,transparent:true,opacity:1}));qin.add(m);for(let h=0;h<25;h++)p.set([-1.04+2.10*h/24,.180,z],h*3);geo.computeBoundingSphere();strings.push({m,p,z,g:geo});}
const dotsGeo=new T.RingGeometry(.011,.024,8);for(let i=0;i<11;i++){let m=mesh(dotsGeo,accent,qin);m.rotation.x=-pi/2;m.position.set(-.88+i*.165,.142,-.165);}

 // Two asymmetric ice-carved bird ends, unique silhouette and layered inlays.
 const jadeMat=new T.MeshStandardMaterial({color:0x66afcc,metalness:.13,roughness:.19,transparent:true,opacity:.77,depthWrite:false,emissive:0x153c50,emissiveIntensity:.34});
 function crest(sign){const shape=new T.Shape();shape.moveTo(0,0);shape.bezierCurveTo(.21,.03,.27,.19,.34,.33);shape.bezierCurveTo(.24,.24,.17,.23,.12,.28);shape.bezierCurveTo(.18,.40,.27,.49,.21,.55);shape.bezierCurveTo(.10,.40,-.01,.41,-.11,.29);shape.bezierCurveTo(-.23,.17,-.15,.04,0,0);
 const G=new T.ExtrudeGeometry(shape,{depth:.075,bevelEnabled:true,bevelThickness:.026,bevelSize:.024,bevelSegments:2,steps:1,curveSegments:10}),m=mesh(G,jadeMat,qin);m.position.set(sign*1.10,-.005,-.06);m.scale.set(sign*(sign>0?1:.67),sign>0?.61:.36,.65);m.rotation.z=sign*.17;m.renderOrder=2.3;}
 crest(1);crest(-1);
 for(let i=0;i<7;i++){let z=(i-3)*.046;const m=mesh(new T.IcosahedronGeometry(.027,0),woodLight,qin);m.position.set(-1.04,.177,z);}
 const noteTimes=[0,.3,.6,.9,1.2,1.5,1.8];

// Two-joint IK keeps the musician's hands on the instrument. The final note moves only a digit.
const digit=mesh(new T.CapsuleGeometry(.022,.073,3,7),bs(0x9eafbe,.09,.65));digit.name='Ngón tay gảy';
const Q=new T.Quaternion(),Q2=new T.Quaternion(),negY=V(0,-1,0);
function handIK(k,target){const sh=caster.j['vai'+k],el=caster.j['khuyu'+k],S=sh.getWorldPosition(V()),d=target.clone().sub(S),len=Math.min(.665,Math.max(.038,d.length()));d.normalize();let n=V(k==='P'?-1:1,-.56,.20).transformDirection(caster.root.matrixWorld);n.addScaledVector(d,-n.dot(d)).normalize();if(n.lengthSq()<.01)n.crossVectors(d,Y).normalize();let a=.33,b=.34,cos=(a*a+len*len-b*b)/(2*a*len),E=S.clone().addScaledVector(d,a*cos).addScaledVector(n,a*Math.sqrt(Math.max(0,1-cos*cos))),newT=S.clone().addScaledVector(d,len);
 sh.parent.getWorldQuaternion(Q);Q2.setFromUnitVectors(negY,E.clone().sub(S).normalize());sh.quaternion.copy(Q2).premultiply(Q.invert());caster.root.updateMatrixWorld(true);el.parent.getWorldQuaternion(Q);Q2.setFromUnitVectors(negY,newT.clone().sub(E).normalize());el.quaternion.copy(Q2).premultiply(Q.invert());caster.root.updateMatrixWorld(true);}

function qinPose(t){let g=sm(-.07,.19,t),ready=1-sm(3.00,3.30,t),lean=win(.00,.21,1.9,2.09,t),tF=Math.min(t,2.10),ll=win(2.60,2.63,2.655,2.73,t);let pulse=0,step=0;for(let i=0;i<7;i++){let h=tF-noteTimes[i];if(h>=0){step=i;if(h<.135)pulse=Math.sin(pi*h/.135);}}
caster.pose({y:-.24*ready+.18*g*ready,cui:.18*ready+.035*lean,van:.08*lean,nghieng:.043*lean,cuiDau:.23*ready,vaiP:[-.87*ready-.16*pulse*ready-.12*ll,.27*ready,.17*ready],khuyuP:.74*ready-.20*pulse*ready-.25*ll,vaiT:[-.97*ready,.33*ready,-.22*ready],khuyuT:.75*ready,duiP:-1.44*ready,goiP:1.42*ready,duiT:-1.43*ready,goiT:1.42*ready});
caster.j.duiP.rotation.z=-.61*ready;caster.j.duiT.rotation.z=.61*ready;caster.j.goiP.rotation.z=.22*ready;caster.j.goiT.rotation.z=-.22*ready;caster.root.updateMatrixWorld(true);
qin.visible=t<3.34;qin.position.copy(caster.root.localToWorld(V(.0,1.35,.49)));qin.rotation.set(0,caster.root.rotation.y,0);qin.scale.setScalar((.68+.32*g)*ready);qin.updateMatrixWorld(true);qinCenter.copy(qin.localToWorld(V(0,.2,0)));
 if(t<3.0&&ready>.001){const pz=t<2.10?(step-3)*.046:.046,readyDigit=.06+.049*(1-pulse)*(1-ll),targetP=qin.localToWorld(V(-.44,.18+readyDigit,pz-.018)),targetL=qin.localToWorld(V(.46,.25,-.087));for(let [side,target] of [['P',targetP],['T',targetL]]){let sh=caster.j['vai'+side],el=caster.j['khuyu'+side],oldSh=sh.quaternion.clone(),oldEl=el.quaternion.clone();handIK(side,target);let blend=ready*ready;sh.quaternion.slerp(oldSh,1-blend);el.quaternion.slerp(oldEl,1-blend);caster.root.updateMatrixWorld(true);}
 const actual=caster.worldHand('P'),tip=qin.localToWorld(V(-.44,.182+(t>=2.6?.052*(1-ll):.044*(1-pulse)),pz)),d=tip.clone().sub(actual);digit.visible=ready>.01;digit.position.copy(actual).lerp(tip,.53);digit.quaternion.setFromUnitVectors(Y,d.normalize());digit.scale.set(1,Math.max(.08,tip.distanceTo(actual)/.117),1);
 }else digit.visible=false;
 
for(let i=0;i<7;i++){let zz=strings[i],tt=tF-noteTimes[i],p=zz.p,force=tt<0?0:Math.exp(-tt*25)*Math.sin(tt*70)*.021;if(i===4){let z=t-2.6;if(z>=0&&z<.22)force+=.045*Math.sin(z*89)*Math.exp(-z*25);}
for(let j=0;j<25;j++)p[j*3+1]=.180+force*Math.sin(pi*j/24);zz.g.attributes.position.needsUpdate=true;}}


 const enemy=enemies[0],target=enemy.root.position.clone();
 
 const iceTime=U(0),thaw=U(0),glint=U(0),seal=U(0),iceOpacity=U(1),cols=10,rows=24,turn=tau/7,angle0=Math.atan2(base.z-target.z,base.x-target.x);
 const phases=Array.from({length:7},(_,i)=>({h:2.75+.375*i/6,an:angle0+turn*i,vein:R(.11,9.0),slant:R(-.12,.12),curl:R(.03,.15)}));
 const lattice=phases.map((m,i)=>Array.from({length:rows+1},(_,a)=>Array.from({length:cols+1},(_,b)=>[a/rows+((a>0&&a<rows)?R(-.014,.014):0),-1+2*b/cols+((b>0&&b<cols)?R(-.039,.039):0)])));
 function curve(m,a,clo){const f=Math.sin(a*pi/2);let r0=.47+2.91*f**.86+.13*Math.sin(pi*a),r1=.47+2.11*Math.sin(pi*a)**.83-.42*a;let y0=.045+m.h*(.21*a+.79*a*a),y1=.045+3.77*a**.97;return [mix(r0,r1,clo),mix(y0,y1,clo)];}
 function surf(i,u,v,closed,grow,side){let m=phases[i],f=u*grow,fc=cl(f),[r,h]=curve(m,fc,closed),[ra,ha]=curve(m,cl(fc-.001),closed),[rb,hb]=curve(m,cl(fc+.001),closed),w1=.09+1.36*Math.sin(pi*fc)**.70*(.68+.32*fc),wOpen=w1/Math.max(.12,r);let angleW=mix(wOpen,(turn*.5+.007)*(1-.01*Math.sin(fc*11)),closed);angleW*=1-.94*(1-grow)*sm(.82,1,u);
 let a=m.an+v*angleW+(1-closed)*m.slant*Math.sin(pi*fc),rad=V(Math.cos(a),0,Math.sin(a)),sw=V(-Math.sin(a),0,Math.cos(a));
 r+=(1-closed)*(.13*v*v+.065*Math.cos(v*5.2))*Math.sin(pi*fc);h+=(1-closed)*.20*v*v*Math.sin(pi*fc);let n=rad.clone().multiplyScalar(hb-ha).addScaledVector(Y,ra-rb).normalize();
 let thick=(.099+.397*Math.sin(pi*fc)**.65)*(1-.42*Math.abs(v)**1.4)*(1-.88*sm(.92,1,fc));let p=rad.multiplyScalar(r).add(V(0,h,0));return p.addScaledVector(n,side*thick*.5);}
 const pvs=`attribute vec2 leaf;attribute float cut;varying vec2 uvv;varying float c;varying vec3 w,n;void main(){uvv=leaf;c=cut;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*p;}`;
 const pfs=`varying vec2 uvv;varying float c;varying vec3 w,n;uniform float t,ph,heat,opening,crack,leader,opacity,shard;`+noise+`
 float ln(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return length(p-a-clamp(dot(p-a,d)/max(.0001,dot(d,d)),0.,1.)*d);}
 float flake(vec2 p,float seed){float a=atan(p.y,p.x)+seed,rr=length(p);float s=mod(a+3.14159265/6.,3.14159265/3.)-3.14159265/6.;vec2 q=vec2(cos(s),sin(s))*rr;
 float l=ln(q,vec2(.03,0),vec2(.73,0));for(int i=0;i<2;i++){float j=.34+.20*float(i);l=min(l,min(ln(q,vec2(j,0),vec2(j+.16,.14)),ln(q,vec2(j,0),vec2(j+.16,-.14))));}
 return (1.-smoothstep(.012,.032,l))*(1.-smoothstep(.71,.80,rr));}
 void main(){vec3 N=normalize(n),eye=normalize(cameraPosition-w);float fs=abs(dot(N,eye)),rim=pow(1.-fs,2.2),light=max(0.,dot(N,normalize(vec3(-.46,.86,.35))));
 vec2 p=vec2(uvv.y*1.25,(uvv.x-.50)*2.64);float snow=flake((p-vec2(.03*sin(ph),.08*cos(ph)))*1.32,ph*.28)*1.05;
 float snow2=flake((p-vec2(.38*sin(ph*.67),-.58))*.95,ph*.47)*.44;float veins=exp(-abs(p.x+.07*sin(uvv.x*6.5+ph))*27.)*(.30+.70*smoothstep(.0,.45,uvv.x))*(1.-smoothstep(.87,1.,uvv.x));
 float n0=fb(vec3(p*2.3,ph*.7)),n1=fb(vec3(p*11.,ph));float bubs=smoothstep(.86,.96,n3(vec3(p*17.0,ph)))*.48;
 float ridge=pow(.5+.5*sin(p.x*8.0+n0*2.6),8.)*smoothstep(.23,.53,n0);float strata=pow(.5+.5*sin(uvv.x*19.+n0*3.5),9.)*.34;
 float edge=1.-smoothstep(.65,1.,1.-abs(uvv.y));edge=smoothstep(.82,.998,abs(uvv.y))*smoothstep(.025,.12,uvv.x);edge=max(edge,smoothstep(.945,1.,uvv.x));
 float shell=smoothstep(.26,.79,n0);float ref=exp(-pow((reflect(-eye,N).x+.41)/.36,2.))*smoothstep(-.19,.84,reflect(-eye,N).y);
 vec3 deep=vec3(.025,.12,.23),cool=vec3(.102,.36,.56),body=vec3(.30,.64,.79);
 vec3 rgb=mix(deep,cool,.25+.39*light+.21*shell+.14*strata);rgb=mix(rgb,body,.27*rim+.27*ref+.21*ridge+.23*c);rgb+=vec3(.25,.56,.67)*(snow+snow2+veins*.63+bubs*.31);
 rgb+=vec3(.34,.60,.70)*(rim*.45+edge*.42+c*.38+heat*.34*light);rgb=mix(rgb,vec3(.16,.46,.68)+vec3(.24,.47,.51)*light,c*.43);rgb+=vec3(.11,.57,.86)*opening*(.25+.43*shell);
 float fiss=leader*smoothstep(1.0-uvv.x-.06,1.0-uvv.x+.035,crack)*exp(-abs(p.x-.057*sin(uvv.x*27.+ph))/.026);fiss*=smoothstep(.04,.14,uvv.x);
 rgb=mix(rgb,vec3(.008,.033,.075),fiss*.77);rgb+=vec3(.45,.99,1.13)*fiss*heat*.72;
 float o=.19+.16*light+.14*shell+.24*rim+.14*ref+.29*c+.18*edge+.11*(snow+snow2)+opening*.035; o+=shard*(.13+.14*c);gl_FragColor=vec4(rgb,clamp(o*opacity,.0,.94));`+fin+`}`;
 function matPetal(i,fragment=false){return shader(pvs,pfs,{t:iceTime,ph:U(phases[i].vein),heat:glint,opening:seal,crack:U(0),leader:U(i===0?1:0),opacity:U(1),shard:U(fragment?1:0)},{transparent:true,side:T.FrontSide,depthWrite:false});}
 function makeGeometry(i,a0,a1,b0,b1,fragment=false){let map=[],leaf=[],cut=[],g=new T.BufferGeometry();
 function tri(a,b,c,k){for(let q of [a,b,c]){map.push(q);let [u,v]=lattice[i][q[0]][q[1]];leaf.push(u,v);cut.push(k);}}
 const P=(a,b,side)=>[a,b,side];const quad=(a,b,c,d,k)=>{tri(a,b,c,k);tri(a,c,d,k);};
 for(let a=a0;a<a1;a++)for(let b=b0;b<b1;b++){quad(P(a,b,1),P(a+1,b,1),P(a+1,b+1,1),P(a,b+1,1),0);quad(P(a,b,-1),P(a,b+1,-1),P(a+1,b+1,-1),P(a+1,b,-1),0);}
 for(let a=a0;a<a1;a++){quad(P(a,b0,1),P(a,b0,-1),P(a+1,b0,-1),P(a+1,b0,1),1);quad(P(a,b1,1),P(a+1,b1,1),P(a+1,b1,-1),P(a,b1,-1),1);}
 for(let b=b0;b<b1;b++){quad(P(a0,b,1),P(a0,b+1,1),P(a0,b+1,-1),P(a0,b,-1),1);quad(P(a1,b,1),P(a1,b,-1),P(a1,b+1,-1),P(a1,b+1,1),1);}
 g.setAttribute('position',new T.BufferAttribute(new Float32Array(map.length*3),3).setUsage(T.DynamicDrawUsage));g.setAttribute('leaf',new T.Float32BufferAttribute(leaf,2));g.setAttribute('cut',new T.Float32BufferAttribute(cut,1));
 const mat=matPetal(i,fragment),M=mesh(g,mat);M.name=fragment?'Tinh mảnh':'Cánh tuyết '+(i+1);M.frustumCulled=false;M.renderOrder=3+i*.002;
 let lastGrow=-1,lastClose=-1;function update(grow,close,center=V()){if(grow===lastGrow&&close===lastClose)return;lastGrow=grow;lastClose=close;const cache={};for(let k=0;k<map.length;k++){let [a,b,s]=map[k],key=a+'|'+b+'|'+s,p=cache[key];if(!p){let [u,v]=lattice[i][a][b];p=surf(i,u,v,close,grow,s);cache[key]=p;}g.attributes.position.array.set(p.clone().sub(center).toArray(),k*3);g.attributes.leaf.array[2*k]=lattice[i][a][b][0]*grow;}
 g.attributes.position.needsUpdate=true;g.attributes.leaf.needsUpdate=true;g.computeVertexNormals();}
 return {m:M,geo:g,mat,update};}
 // Petal surface is 3D closed, with varying thickness and detailed inside and outside face.
 const petals=phases.map((m,i)=>makeGeometry(i,0,rows,0,cols)),chips=[];
 for(let i=0;i<7;i++){let ar=[0,5+(i%2),11-(i%2),17+(i%2),rows],br=[0,3+(i%2),7-(i%2),cols];for(let a=0;a<4;a++)for(let b=0;b<3;b++){let A=ar[a],B=ar[a+1],C=br[b],D=br[b+1],v=(lattice[i][A][C][1]+lattice[i][B][D][1])*.5,u=(lattice[i][A][C][0]+lattice[i][B][D][0])*.5,center=surf(i,u,v,1,1,0),x=makeGeometry(i,A,B,C,D,true);x.update(1,1,center);x.m.renderOrder=3+i*.001+a*.0001+b*.00001;
 let a0=phases[i].an+v*.20,dir=V(Math.cos(a0),R(.0,.22),Math.sin(a0));dir.normalize();let axis=V(R(-1,1),R(-1,1),R(-1,1)).normalize(),speed=R(1.05,2.0),death=R(3.74,4.73);chips.push({x,i,a,b,c:center,axis,dir,speed,death,spin:R(.91,2.80),delay:.008*(i%3)+.008*(3-a),v});}}
 const fogShader=shader(`varying vec3 p,w;varying vec3 n;void main(){p=position;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;n=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*q;}`,`uniform float s;varying vec3 p,w,n;`+noise+`void main(){float f=pow(1.-abs(dot(normalize(cameraPosition-w),normalize(n))),2.0);float z=fb(p*4.1+vec3(0,1.7,1.9));float l=(.43+.57*z)*s;gl_FragColor=vec4(.12,.56,.82,l*(.23+.34*f));`+fin+`}`,{s:U(0)},{transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending});
 const heart=mesh(new T.SphereGeometry(1,32,21),fogShader);heart.name='Lam khí trong nụ';heart.renderOrder=1.5;
 const edgeIce=mesh(new T.CylinderGeometry(1,1,.06,64),shader(`varying vec3 p,w;void main(){p=position;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,`varying vec3 p,w;uniform float s;`+noise+`void main(){vec2 q=p.xz;float r=length(q),a=atan(q.y,q.x);float n=fb(vec3(q*4.,.37));float arms=pow(max(.0,sin(7.*a+3.1*r+.9*n)),14.);float v=exp(-pow((r-.84)/.09,2.))*(.18+.41*arms)+.26*exp(-3.2*r*r);gl_FragColor=vec4(.10,.37,.54,s*v);`+fin+`}`,{s:U(0)},{transparent:true,depthWrite:false}));edgeIce.position.copy(target).add(V(0,.023,0));edgeIce.renderOrder=-1;
 function flower(t){let close=sm(2.60,2.90,t),settle=sm(3.05,3.33,t),G=cl(t/2.1),crack=sm(3.0,3.054,t);heart.visible=t>2.61&&t<3.39;heart.position.copy(target).add(V(0,1.83,0));heart.scale.set(1.11+.31*settle,1.61+.22*settle,1.11+.31*settle);heart.material.uniforms.s.value=win(2.60,2.89,3.05,3.39,t)*.79;edgeIce.visible=t>.005&&t<4.71;edgeIce.scale.set(1.10+2.72*sm(.0,1.95,t),1.,1.10+2.72*sm(.0,1.95,t));edgeIce.material.uniforms.s.value=win(.0,.25,3.14,4.71,t);
 for(let i=0;i<7;i++){let p=petals[i],birth=sm(noteTimes[i],noteTimes[i]+.265,t),breakT=3.057+.008*(i%3),growing=birth>1e-4;p.m.visible=growing&&t<breakT;p.mat.uniforms.crack.value=crack; // set to "off" before actual crack
 p.mat.uniforms.leader.value=t>=3.0&&i===0?1:0;p.mat.uniforms.opacity.value=sm(noteTimes[i],noteTimes[i]+.048,t);p.m.position.copy(target);if(p.m.visible)p.update(birth,close);}
 for(let f of chips){let tt=Math.max(0,t-(3.057+f.delay)),v=1-Math.exp(-6.4*tt),life=1-sm(f.death-.31,f.death,t),p=f.x.m,m=f.x.mat;p.visible=t>=3.057+f.delay&&t<f.death;
 let unfold=sm(0,.20,tt);p.position.copy(target).add(f.c).addScaledVector(f.dir,unfold*1.03+v*f.speed).add(V(0,(1.1+.41*f.v+.11*f.a)*Math.sin(pi*cl(tt/.93))-.62*tt*tt+f.a*.026,0));p.position.y=Math.max(.08,p.position.y);p.quaternion.setFromAxisAngle(f.axis,tt*f.spin);p.scale.setScalar(Math.max(.001,life*(1-.43*unfold)));m.uniforms.opacity.value=life;m.uniforms.crack.value=0;m.uniforms.leader.value=0;}
 }


 // Ice altar of overlapping fractal veins. The frozen footprint grows as each petal roots.
 const floorVS=`varying vec2 uv0;varying vec3 w;void main(){uv0=uv*2.-1.;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
 const frozenFloor=mesh(new T.PlaneGeometry(12,12),shader(floorVS,`varying vec2 uv0;varying vec3 w;uniform float t,str,rad;`+noise+`
 void main(){float r=length(uv0),a=atan(uv0.y,uv0.x),n=fb(vec3(uv0*4.4,2.7));float edgeR=rad*(.83+.07*cos(a*7.+4.*n));float bound=(1.-smoothstep(edgeR-.10,edgeR+.026,r));float crystal=pow(max(0.,.50+.50*sin(a*7.+r*9.+n*1.7)),12.)*(.48+.52*sin(8.4*r+3.1*n));float veins=exp(-pow((r-.63-.08*sin(a*7.))/ .017,2.))*.26;
 float frost=pow(max(0.,.5+.5*sin(uv0.x*57.+n*4.6+uv0.y*16.)),16.)*smoothstep(.38,.62,n);
 float angle=mod(a+.448799,.897598)-.448799;vec2 ro=vec2(cos(angle),sin(angle))*r;float branch=exp(-abs(ro.y)/.0065)*smoothstep(.25,.49,ro.x)*(1.-smoothstep(.65,.75,ro.x));
 for(int i=0;i<3;i++){float R=.34+.12*float(i);float k=exp(-abs(abs(ro.y)-max(0.,ro.x-R)*.61)/.0045)*smoothstep(R,R+.025,ro.x)*(1.-smoothstep(R+.10,R+.16,ro.x));branch=max(branch,k*.76);}
 crystal=max(crystal,branch*.85);
 float sheen=pow(1.-abs(normalize(cameraPosition-w).y),3.);vec3 col=mix(vec3(.013,.059,.094),vec3(.06,.25,.36),n);col+=vec3(.10,.31,.44)*(crystal*.70+veins+.30*frost+.52*sheen)+vec3(.24,.56,.64)*branch*.47;
 gl_FragColor=vec4(col,bound*str*(.49+.16*n+.12*crystal));`+fin+`}`,{t:iceTime,str:U(0),rad:U(0)},{transparent:true,depthWrite:false}));frozenFloor.rotation.x=-pi/2;frozenFloor.position.copy(target).add(V(0,.016,0));frozenFloor.renderOrder=-2;
 const noteMesh=[],noteG=new T.BufferGeometry(),np=[],uvs=[],id=[];for(let i=0;i<=144;i++){let a=tau*i/144;for(let j=0;j<4;j++){let u=j/3;np.push((1+.15*(u-.5))*Math.cos(a),.12*Math.sin(pi*u),Math.sin(a)*(1+.15*(u-.5)));uvs.push(i/144,u);}if(i<144)for(let j=0;j<3;j++){let k=i*4+j;id.push(k,k+1,k+4,k+1,k+5,k+4);}}noteG.setAttribute('position',new T.Float32BufferAttribute(np,3));noteG.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));noteG.setIndex(id);
 for(let i=0;i<8;i++){let m=mesh(noteG,shader(`varying vec2 v;varying vec3 w;void main(){v=uv;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,`varying vec2 v;varying vec3 w;uniform float s;void main(){if(length(w.xz)>9.)discard;float e=exp(-pow((v.y-.62)/.15,2.)),flow=.82+.18*sin(v.x*36.);gl_FragColor=vec4(mix(vec3(.09,.34,.51),vec3(.49,.87,1.10),e),s*flow*(e*.66+.21*sin(3.14159*v.y)));`+fin+`}`,{s:U(0)},{transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}));m.renderOrder=0.3;noteMesh.push(m);}
 function notes(t){for(let i=0;i<8;i++){let a=i===7?2.60:noteTimes[i],age=t-a,d=i===7?.35:.275,u=cl(age/d),v=win(a,a+.025,a+.10,a+d,t),m=noteMesh[i];m.visible=v>.004;m.material.uniforms.s.value=v*(i===7?.65:.42);m.position.copy(target).add(V(0,.035,0));if(i!==7){let an=phases[i].an;m.position.add(V(Math.cos(an)*.58,0,Math.sin(an)*.58));}
 let radius=(i===7?3.25:1.36)*sm(0,1,u)+.07;m.scale.set(radius,.67,radius);}}
 // Leaf silhouette support: small frosted crystalline spearlets at the rim, not
 // primary flat cards. Each two-tone five-sided spike emerges as its petal grows.
 const subN=7*4,gp=new T.ConeGeometry(1,1,5,1),support=new T.InstancedMesh(gp,new T.MeshStandardMaterial({color:0x639fba,roughness:.24,metalness:.12,transparent:true,opacity:.74,depthWrite:false,emissive:0x1c5371,emissiveIntensity:.09,flatShading:true}),subN);F.add(support);support.frustumCulled=false;support.renderOrder=2;
 const suppData=Array.from({length:subN},(_,j)=>({i:j/4|0,a:(j%4-1.5)*.18,height:R(.38,.90),rad:R(.60,.94),width:R(.09,.19)})),o3=new T.Object3D();
 function supports(t){let n=0;for(let p of suppData){let k=win(noteTimes[p.i]+.07,noteTimes[p.i]+.24,3.05,3.43,t);if(k<.003)continue;let a=phases[p.i].an+p.a,r=p.rad,dir=V(Math.cos(a)*.55,1,Math.sin(a)*.55).normalize();o3.position.copy(target).add(V(Math.cos(a)*r,p.height*.5*k,Math.sin(a)*r));o3.quaternion.setFromUnitVectors(Y,dir);o3.scale.set(p.width*k,p.height*k,p.width*k);o3.updateMatrix();support.setMatrixAt(n++,o3.matrix);}support.count=n;support.visible=n>0;support.instanceMatrix.needsUpdate=true;}
 // Notes travel as isolated wisps across the field. They grow in on the same
 // attack tick as the leaf. The main bloom remains solid world geometry.
 const N=1580,pg=new T.BufferGeometry(),pP=new Float32Array(N*3),aA=new Float32Array(N),sS=new Float32Array(N),kK=new Float32Array(N);
 for(let [nm,p,n] of [['position',pP,3],['alpha',aA,1],['size',sS,1],['kind',kK,1]])pg.setAttribute(nm,new T.BufferAttribute(p,n).setUsage(T.DynamicDrawUsage));
 const pmat=shader(`attribute float size,alpha,kind;varying float a,k;void main(){a=alpha;k=kind;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(size*835./max(-p.z,1.),1.,105.);}`,`varying float a,k;void main(){vec2 q=gl_PointCoord*2.-1.;float rad=length(q);if(rad>=1.)discard;float ang=atan(q.y,q.x),flake=exp(-abs(sin(3.*ang))*12.*rad)*(1.-smoothstep(.72,1.,rad));float star=exp(-3.4*(abs(q.x)+abs(q.y)))*(1.-smoothstep(.75,1.,rad));float fog=exp(-5.8*rad*rad)*(1.-smoothstep(.75,1.,rad));vec3 rgb=mix(vec3(.59,.97,1.10),vec3(.75,1.25,1.40),k);gl_FragColor=vec4(rgb,a*mix(.70*fog+.46*star,.78*flake+.38*fog,k));`+fin+`}`,{}, {transparent:true,depthWrite:false,blending:T.AdditiveBlending});
 const particles=new T.Points(pg,pmat);F.add(particles);particles.name='Bụi sáu nhánh';particles.frustumCulled=false;particles.renderOrder=4;const seedP=Array.from({length:N},()=>({a:R(0,tau),b:R(0,tau),u:random(),v:random(),w:random(),s:R(.026,.088)}));let cursor=0;
 function add(p,s,a,k){if(cursor>=N||a<.002||Math.hypot(p.x,p.z)>8.94)return;pP.set(p.toArray(),3*cursor);aA[cursor]=a;sS[cursor]=s;kK[cursor]=k;cursor++;}
 function dust(t){cursor=0;for(let i=0;i<7;i++){let age=t-noteTimes[i],r=cl(age/.265),amp=win(noteTimes[i],noteTimes[i]+.04,noteTimes[i]+.26,noteTimes[i]+.42,t);if(amp<.002)continue;
 for(let j=0;j<28;j++){let k=seedP[i*28+j],u=cl(r-k.u*.29),v=Rconst(k.v)*.73;let p=surf(i,u,v,0,1,1).add(target);p.add(V(.17*Math.sin(k.a+age*6)*k.u,.13*k.w+.20*age,.14*Math.cos(k.b+age*6)));add(p,k.s,amp*(.21+.49*k.w),j%7===0?1:0);}}
 const wind=win(.08,.74,2.05,2.15,t);if(wind>.001){for(let i=0;i<52;i++){let k=seedP[210+i],a=k.a+.38*t,rad=2.65+1.10*k.v,y=.16+.26*k.u;let p=target.clone().add(V(Math.cos(a)*rad,y,Math.sin(a)*rad));add(p,k.s*.72,wind*.39*(.37+.63*k.u),0);}}
 if(t>3.03){for(let j=0;j<chips.length;j++){let f=chips[j],P=f.x.m.position,life=f.death,lag=f.death-.54,age=t-lag,fade=win(lag,lag+.15,4.67+f.v*.14,4.984,t);if(age<0||fade<.002)continue;
 for(let k=0;k<14;k++){let z=seedP[(j*14+k+280)%N],s=.30+1.18*Math.sqrt(Math.max(0,age))*z.u;let a=z.a+z.v*t*.41,p=P.clone().add(V(Math.cos(a)*s,.42*z.v*s-.32*age*age,Math.sin(a)*s));p.y=Math.max(.055,p.y);add(p,z.s*(.85+.62*z.v)*(1-.65*sm(4.70,4.99,t)),fade*(.17+.55*z.w),1);}}}
 particles.visible=cursor>0;pg.setDrawRange(0,cursor);if(cursor>0)for(let at of Object.values(pg.attributes)){at.clearUpdateRanges?.();at.addUpdateRange?.(0,cursor*at.itemSize);at.needsUpdate=true;}}
 function Rconst(x){return x*2-1;}
 function update(t){clock.value=t;iceTime.value=t;thaw.value=1-sm(4.71,4.984,t);seal.value=win(2.60,2.90,3.07,3.39,t);glint.value=win(2.995,3.015,3.041,3.084,t);
 qinPose(t);flower(t);notes(t);supports(t);dust(t);frozenFloor.visible=t>.003&&t<4.97;frozenFloor.material.uniforms.str.value=win(.015,.38,3.23,4.97,t);frozenFloor.material.uniforms.rad.value=.16+.61*sm(0,1.99,t);
 let p=win(.07,.92,2.12,2.61,t),pause=win(2.0,2.1,2.57,2.601,t),final=win(2.602,2.9,3.01,3.23,t);
 light.position.copy(qinCenter);light.intensity=win(.01,.18,2.1,2.60,t)*2.2+final*1.18;fieldLight.position.copy(target).add(V(0,1.41,0));fieldLight.intensity=1.2*p+2.6*pause+9.4*final+15.0*glint.value+win(3.05,3.14,3.6,4.97,t)*1.55;
 // Target remains static in the blossom during its full life until the vessel breaks.
 let cold=win(.09,1.82,3.05,3.36,t),hop=win(3.035,3.15,3.25,3.52,t);enemy.root.position.copy(target).add(V(0,0,-.44*sm(3.06,3.31,t)));enemy.pose({y:.32*hop,cui:.12*cold-.52*hop,van:.07*cold+.17*hop,vaiP:[-.28*cold-.41*hop,.15+.30*cold+.42*hop,0],vaiT:[-.32*cold-.51*hop,.16+.34*cold+.40*hop,0],khuyuP:.25+.34*cold+.32*hop,khuyuT:.28+.40*cold+.37*hop,duiP:-.38*hop,goiP:.70*hop,duiT:.19*hop,goiT:.34*hop});}
 return {update,dispose(){const set=new Set();F.removeFromParent();F.traverse(x=>{if(x.geometry)set.add(x.geometry);for(let m of [].concat(x.material||[]))set.add(m);if(x.isLight||x.isInstancedMesh)set.add(x)});for(let z of set)z.dispose?.();caster.pose();enemies.forEach((e,i)=>{e.root.position.copy(enemyBase[i]);e.pose()})}};

}

