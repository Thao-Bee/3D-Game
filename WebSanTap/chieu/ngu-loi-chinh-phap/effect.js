/* Ngũ Lôi Chính Pháp · one breath, five empty talismans, five spirit drums. */
export const meta={id:'ngu-loi-chinh-phap',ten:'Ngũ Lôi Chính Pháp',he:'Lôi',loai:'Công pháp',bo:'don',giay:6,tha:5,moTa:'Vận khí trong kinh mạch, tự vẽ năm bùa; năm trống thần ứng từng nhịp rồi thu trở về.',nhip:[[0,'Sơ'],[1.5,'Bán'],[3,'Đại'],[5,'Thu']]};
import {quang,vl,luoi,U as Uu} from '../../bo-khung/cong-cu.js';
export function createEffect({THREE:T,scene,camera,caster,enemies,seed,rng}){
 const E=new T.Group();E.name='Ngũ Lôi Chính Pháp';scene.add(E);
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),C=x=>new T.Color(x),rand=rng(seed^0xc84851),rr=(a,b)=>a+(b-a)*rand(),pi=Math.PI,tau=pi*2,cl=x=>Math.min(1,Math.max(0,x)),sm=(a,b,t)=>{let u=cl((t-a)/(b-a));return u*u*(3-2*u)},mix=(a,b,u)=>a+(b-a)*u,pulse=(a,b,c,d,t)=>sm(a,b,t)*(1-sm(c,d,t)),sq=x=>x*x;
 const end='\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
 const n3=`float h3(vec3 p){return fract(sin(dot(p,vec3(127.13,31.72,79.83)))*43758.528);}float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1.)),f.x),f.y),f.z);}float fb(vec3 p){return .58*n3(p)+.28*n3(p*2.07)+.14*n3(p*4.03);}`;
 const mesh=(g,m,parent=E,name='')=>{let o=new T.Mesh(g,m);parent.add(o);o.name=name;return o;},group=(name,parent=E)=>{const g=new T.Group();g.name=name;parent.add(g);return g;};
 const org=caster.root.position.clone(),yaw=caster.root.rotation.y,forward=V(Math.sin(yaw),0,Math.cos(yaw)),right=V(Math.cos(yaw),0,-Math.sin(yaw)),up=V(0,1,0),at=(x,y,z,o=V())=>o.copy(org).addScaledVector(right,x).addScaledVector(forward,z).addScaledVector(up,y);
 const O=new T.Object3D(),Q=new T.Quaternion(),Q0=new T.Quaternion().setFromAxisAngle(up,yaw),tmp=V(),tmp2=V(),Nrm=V(),side=V(),ort=V(),D=V();
 const P=(t,i)=>3.07+.385*i,hit=(i,t)=>{const a=t-P(t,i);return pulse(0,.033,.067,.145,a);};
 // Five dissimilar abstract fork motifs, generated once from deterministic jagged polylines.
 // The designs are not written symbols, characters or glyphs from any script.
 const sigils=[];
 for(let j=0;j<5;j++){const poly=[],a=j*.62+.28;
  const points=[[-.23,-.83],[-.12,-.51],[-.33,-.34],[.19,-.13],[-.04,.18],[.25,.29],[.08,.58],[.33,.83]];
  for(let i=0;i<points.length;i++){const p=points[i];poly.push([p[0]+.105*Math.sin(i*2.52+j*1.37),p[1]+.038*Math.cos(i*4.+j)]);}
  const seg=[];for(let i=0;i<poly.length-1;i++)seg.push({a:poly[i],b:poly[i+1],s:i*.7,e:(i+1)*.7,main:1});for(let k=0;k<4;k++){let i=1+k*1.4|0,p=poly[i],side=k%2?1:-1,b=[p[0]+side*(.22+.08*Math.sin(j+2*k)),p[1]+(.17+.049*Math.cos(j*3+k))];let c=[b[0]+side*.13,b[1]+.10*Math.sin(j+k)];seg.push({a:p,b,s:i*.7+.2,e:i*.7+.65,main:0});seg.push({a:b,b:c,s:i*.7+.65,e:i*.7+.88,main:0});}sigils.push(seg);}
 function sCode(i){const arr=sigils[i],vec=a=>'vec2('+a.map(x=>x.toFixed(4)).join(',')+')';return arr.map(s=>`d=min(d,line(p,${vec(s.a)},${vec(s.b)})+100.*(1.-step(${(s.s/5.8).toFixed(4)},progress)));float t${arr.indexOf(s)}=clamp((progress-${(s.s/5.8).toFixed(4)})/${((s.e-s.s)/5.8).toFixed(4)},0.,1.);dd=min(dd,line(p,${vec(s.a)},mix(${vec(s.a)},${vec(s.b)},t${arr.indexOf(s)}))+100.*(1.-step(${(s.s/5.8).toFixed(4)},progress)));`).join('\n');}
 // Materialized paper, a flexible planform with cut corners, visible cloth fibres and edge burn moving inward.
 const talG=new T.PlaneGeometry(.55,1.13,9,17),tpG=talG.attributes.position;for(let i=0;i<tpG.count;i++){let x=tpG.getX(i),y=tpG.getY(i),k=cl((Math.abs(y)-.48)/.085);tpG.setXYZ(i,x*(1-.17*k),y,0);}talG.computeVertexNormals();
 const talismans=[],bodies=[],drums=[],anchors=[],hitTimes=Array.from({length:5},(_,i)=>P(0,i));
 for(let j=0;j<5;j++){
  const U={tm:{value:0},power:{value:0},draw:{value:0},burn:{value:0},fire:{value:0},id:{value:j}};
  const talM=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:U,vertexShader:`uniform float tm,id,burn;varying vec2 P;varying vec3 N,W;void main(){P=uv*2.-1.;vec3 p=position;p.z+=.065*sin(p.y*5.7+tm*2.1+id)+.026*sin(p.x*13.+p.y*9.-tm*1.2)+burn*.20*p.y*p.y;vec4 w=modelMatrix*vec4(p,1.);N=normalize(mat3(modelMatrix)*vec3(-.063*cos(p.x*13.+p.y*9.-tm*1.2),-.30*cos(p.y*5.7+tm*2.1+id),1.));W=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`uniform float tm,power,draw,burn,fire,id;varying vec2 P;varying vec3 N,W;`+n3+`
 float line(vec2 p,vec2 a,vec2 b){vec2 v=b-a;return length(p-a-v*clamp(dot(p-a,v)/max(dot(v,v),.00001),0.,1.));}
 void main(){vec2 p=P;float f=abs(dot(normalize(cameraPosition-W),normalize(N)));float grain=fb(vec3(p*vec2(8.,26.),id*.6)),no=n3(vec3(p*18.,2.1));float edge=max(abs(p.x),abs(p.y));float inward=(1.-edge)+.12*(grain-.5)+.05*(no-.5);float crack=burn*1.2;
 if(inward<crack-.045)discard;float ember=(1.-smoothstep(.018,.11,abs(inward-crack)))*smoothstep(.01,.09,burn);float fil=pow(max(0.,sin(p.y*105.+grain*9.)),7.)*.21;float border=exp(-pow((edge-.88)*45.,2.));float border2=exp(-pow((edge-.80)*38.,2.))*.38;
 float progress=draw,dd=100.,d=100.;`+sCode(j)+`
 float knot=exp(-dd*dd*2800.);float halo=exp(-dd*dd*190.)*.35;float ridge=pow(.5+.5*sin(p.y*19.-tm*4.+grain*3.),4.);vec3 col=mix(vec3(.081,.055,.145),vec3(.31,.25,.43),.25+.45*grain+.15*f+.15*fil);
 col+=vec3(.24,.31,.66)*(border*.42+border2*.20);
 col+=vec3(.40,.24,1.20)*halo+vec3(.80,.70,1.58)*knot*(.72+.38*fire+.19*ridge);col=mix(col,vec3(.069,.045,.075),burn*.48);
 col+=vec3(.81,.38,1.40)*ember;float alpha=power*(.86+.10*f)*(1.-.75*smoothstep(.88,1.,burn));gl_FragColor=vec4(col,alpha);
 `+end+'}'});
  const tal=mesh(talG,talM,E,'Bùa trống '+(j+1));tal.frustumCulled=false;tal.renderOrder=3;talismans.push({tal,U,j});
 }
 // Real drum shells with two faces and a row of hand-shaped studs on both edges.
 const metal=new T.MeshStandardMaterial({color:0x8a6a44,metalness:.62,roughness:.38,transparent:true}),lacquer=new T.MeshStandardMaterial({color:0x3a1f22,metalness:.22,roughness:.63,transparent:true}),studM=new T.MeshStandardMaterial({color:0xc39a5c,metalness:.66,roughness:.43,transparent:true});
 const FACE=54,RAD=16,faceG=new T.BufferGeometry(),fp=[],fn=[],fu=[],fi=[];for(let i=0;i<=RAD;i++)for(let k=0;k<=FACE;k++){let a=k*tau/FACE,r=i/RAD,y=.050*(1-r*r);fp.push(r*Math.cos(a),r*Math.sin(a),y);fn.push(.10*r*Math.cos(a),.10*r*Math.sin(a),1);fu.push(r*Math.cos(a),r*Math.sin(a));if(i<RAD&&k<FACE){let q=i*(FACE+1)+k,r=q+FACE+1;fi.push(q,r,q+1,r,r+1,q+1);}}
 faceG.setAttribute('position',new T.Float32BufferAttribute(fp,3));faceG.setAttribute('normal',new T.Float32BufferAttribute(fn,3));faceG.setAttribute('mark',new T.Float32BufferAttribute(fu,2));faceG.setIndex(fi);faceG.computeVertexNormals();
 function drumFace(j){const uniform={tm:{value:0},power:{value:0},pulseF:{value:0},wavePos:{value:0},draw:{value:1},id:{value:j}};
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:true,side:T.DoubleSide,uniforms:uniform,vertexShader:`attribute vec2 mark;uniform float tm,pulseF;varying vec2 P;varying vec3 N,W;void main(){P=mark;vec3 p=position;p.z+=.055*pulseF*sin(length(mark)*9.6-tm*39.)*pow(1.-length(mark),2.);vec4 w=modelMatrix*vec4(p,1.);W=w.xyz;N=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`uniform float tm,power,pulseF,draw,wavePos,id;varying vec2 P;varying vec3 N,W;`+n3+`
 float line(vec2 p,vec2 a,vec2 b){vec2 v=b-a;return length(p-a-v*clamp(dot(p-a,v)/max(dot(v,v),.00001),0.,1.));}
 void main(){vec2 xy=P;float r=length(xy),a=atan(xy.y,xy.x),n=fb(vec3(xy*6.,id*.84)),h=n3(vec3(xy*18.,id));float f=abs(dot(normalize(cameraPosition-W),normalize(N)));float pR=smoothstep(.0,1.,r);vec2 p=xy*vec2(1.25,1.17);
 float progress=draw,dd=100.,d=100.;`+sCode(j)+`
 float sig=exp(-dd*dd*1850.)*(.54+.46*n);float ring=exp(-pow((r-.84)*34.,2.));float ring2=exp(-pow((r-.94)*91.,2.));float etched=pow(max(0.,sin(a*9.+id*2.+n*2.)),8.)*exp(-pow((r-.77)*15.,2.));float rh=pow(max(0.,sin(r*28.+6.*n-tm*2.)),12.);float energy=pow(max(0.,1.-r),.9);float wave=exp(-sq((r-wavePos)*10.));
 vec3 dark=mix(vec3(.050,.032,.040),vec3(.215,.150,.135),n*.75+.25*h)*(.22+1.0*pow(max(0.,1.-r*r*.86),.8))*(.55+.75*max(0.,dot(normalize(N),normalize(vec3(-.3,.75,.6)))));dark*=1.-.55*exp(-pow((r-.60)*9.,2.))*n;dark+=vec3(.017,.011,.052)*rh;dark=mix(dark,vec3(.30,.21,.17),ring*.45+etched*.40);float ngu=.30+.70*pulseF+.10*sin(tm*2.3+id*1.7);
 vec3 col=dark+vec3(.24,.13,.65)*(ring2*.55+ring*.10)*ngu+vec3(.28,.18,1.13)*exp(-dd*dd*170.)*.34*ngu+vec3(.46,.32,1.12)*sig*(.35+.65*ngu);
 col+=pulseF*(vec3(.50,.31,1.34)*wave*.89+vec3(.27,.18,.98)*energy*.42+vec3(.70,.54,1.5)*ring2*.88+vec3(.81,.64,1.6)*sig*.72);
 gl_FragColor=vec4(col,power*(.87+.12*f));
 `.replace('exp(-sq((r-wavePos)*10.))','exp(-pow((r-wavePos)*10.,2.))')+end+'}'});
 return {mat,uniform};}
 for(let j=0;j<5;j++){const f=drumFace(j),g=group('Trống thần thứ '+(j+1));let shell=mesh(new T.CylinderGeometry(.93,.93,.36,32,1,true),lacquer,g);shell.rotation.x=pi/2;
  const midBody=mesh(new T.CylinderGeometry(.94,.94,.11,36,1,true),metal,g);midBody.rotation.x=pi/2;
  for(let k of [-1,1]){const face=mesh(faceG,f.mat,g);face.position.z=.18*k;face.rotation.y=k<0?pi:0;const rim=mesh(new T.TorusGeometry(.925,.049,8,44),metal,g);rim.position.z=k*.18;let band=mesh(new T.CylinderGeometry(.975,.975,.046,32,1,true),metal,g);band.rotation.x=pi/2;band.position.z=k*.13;}
  const pegs=new T.InstancedMesh(new T.SphereGeometry(1,7,5),studM,24);g.add(pegs);for(let k=0;k<24;k++){let a=k%12*tau/12;O.position.set(.931*Math.cos(a),.931*Math.sin(a),k<12?-.146:.146);O.rotation.set(0,0,a);O.scale.set(.054,.041,.037);O.updateMatrix();pegs.setMatrixAt(k,O.matrix);}pegs.instanceMatrix.needsUpdate=true;
  const straps=new T.InstancedMesh(new T.BoxGeometry(.065,.24,.10),metal,10);g.add(straps);for(let k=0;k<10;k++){let a=k*tau/10+pi*.10;O.position.set(.939*Math.cos(a),.939*Math.sin(a),0);O.rotation.set(pi/2,0,a);O.scale.setScalar(1);O.updateMatrix();straps.setMatrixAt(k,O.matrix);}straps.instanceMatrix.needsUpdate=true;
  drums.push({g,f});}
 const anchorLocal=[[-3.02,2.65,-.59],[-1.65,3.72,-.70],[0,4.22,-.80],[1.65,3.72,-.70],[3.02,2.65,-.59]];
 // Move eyes and body from the carver's stillness toward the rear apparition; no enemy moves.
 for(let j=0;j<5;j++)anchors.push(at(...anchorLocal[j]));

 // Drum impulse: a true spatial torus rises from the skin, with broken angular filaments and lumpy thickness.
 const ringG=new T.BufferGeometry(),ra=[],ri=[],RS=72,RK=7;for(let i=0;i<=RS;i++)for(let k=0;k<=RK;k++){ra.push(i/RS,k/RK,0);if(i<RS&&k<RK){let a=i*(RK+1)+k,b=a+RK+1;ri.push(a,b,a+1,b,b+1,a+1);}}ringG.setAttribute('position',new T.Float32BufferAttribute(ra,3));ringG.setIndex(ri);ringG.boundingSphere=new T.Sphere(V(),4);
 const rings=[];for(let j=0;j<5;j++){const ma=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.FrontSide,uniforms:{tm:{value:0},power:{value:0},age:{value:0},id:{value:j}},vertexShader:`uniform float tm,age,id;varying vec3 W,N;varying vec2 U;void main(){U=position.xy;float a=6.28318*U.x,b=6.28318*U.y;float k=floor(U.x*36.+.5)/36.;float jag=.065*sin(k*91.+id*2.7+age*5.)+.028*sin(U.x*119.+id);float r=.81+age*1.91+jag*(.26+.74*age);float w=(.047+.068*pow(max(0.,cos(a*5.+id*1.5)),5.))*(1.-.59*age);vec3 p=vec3((r+w*cos(b))*cos(a),(r+w*cos(b))*sin(a),w*sin(b)+.11*age*sin(a*4.+id));N=normalize(mat3(modelMatrix)*vec3(cos(a)*cos(b),sin(a)*cos(b),sin(b)));vec4 g=modelMatrix*vec4(p,1.);W=g.xyz;gl_Position=projectionMatrix*viewMatrix*g;}`,fragmentShader:`uniform float power,age,tm,id;varying vec3 W,N;varying vec2 U;`+n3+`void main(){float n=fb(vec3(U.x*13.,id+age*.4,tm*2.)),f=abs(dot(normalize(cameraPosition-W),normalize(N)));float gate=1.-smoothstep(.45,.96,age)*smoothstep(.18,.68,n);float cut=pow(max(0.,sin(U.x*6.28318*7.+id+n*4.)),9.);
 vec3 c=mix(vec3(.18,.075,.62),vec3(.67,.46,1.78),.25+.50*n+.25*cut);c+=vec3(.50,.43,1.12)*cut*f;gl_FragColor=vec4(c,power*gate*(.55+.42*f)*(.59+.41*n));`+end+'}'});
 const o=mesh(ringG,ma,E,'Gợn điện nhịp '+(j+1));o.frustumCulled=false;o.renderOrder=4;rings.push(o);}
 // A small mesh tube system follows real joint locations and short jagged arcs, with inner pupil and indigo body.
 // Buffers contain actual world vertices. No camera-facing ribbons and no interpolated integer identifiers.
 const geos=[],SEG=34,KS=6,thickM=(core)=>new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.FrontSide,uniforms:{tm:{value:0}},vertexShader:`attribute vec4 lightU;varying vec3 W,N;varying vec4 L;void main(){L=lightU;vec4 w=modelMatrix*vec4(position,1.);W=w.xyz;N=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`uniform float tm;varying vec3 W,N;varying vec4 L;void main(){float rim=abs(dot(normalize(cameraPosition-W),normalize(N)));float f=pow(max(0.,sin(L.x*25.-tm*4.8+L.z)),4.);vec3 c=mix(vec3(.13,.048,.52),vec3(.37,.22,1.25),clamp(.22+.62*rim+.34*f,0.,1.));`+(core?`c=mix(c,vec3(.85,.75,1.63),.62+.38*f);`:`c=mix(c,vec3(.24,.09,.75),.28);`)+`gl_FragColor=vec4(c,L.y*(.34+.61*rim)*(.65+.35*f));`+end+'}'});
 const numLine=45;function layer(core){const p=new Float32Array(numLine*(SEG+1)*(KS+1)*3),n=new Float32Array(p.length),l=new Float32Array(p.length/3*4),ix=[];let step=(SEG+1)*(KS+1);
  for(let j=0;j<numLine;j++)for(let i=0;i<SEG;i++)for(let k=0;k<KS;k++){let a=j*step+i*(KS+1)+k,b=a+KS+1;ix.push(a,b,a+1,b,b+1,a+1);}
  let g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage));g.setAttribute('normal',new T.BufferAttribute(n,3).setUsage(T.DynamicDrawUsage));g.setAttribute('lightU',new T.BufferAttribute(l,4).setUsage(T.DynamicDrawUsage));g.setIndex(ix);g.boundingSphere=new T.Sphere(org.clone().add(V(0,3.,0)),12);let o=mesh(g,thickM(core),E);o.frustumCulled=false;o.renderOrder=core?6:5;return {g,p,n,l,o,step};}
 const aura=layer(false),core=layer(true);let cursor=0;
 const lineSamples=Array.from({length:SEG+1},()=>V()),prev=V(),next=V(),Ptmp=V(),qA=V(),qB=V(),axis=V(),baseV=V(),bDir=V();
 function pushLine(fn,width,power,phase=0,weight=1){if(power<.002||cursor>=numLine)return;const ofs=cursor++;for(let i=0;i<=SEG;i++)fn(i/SEG,lineSamples[i]);
 for(let i=0;i<=SEG;i++){const u=i/SEG,p=lineSamples[i],a=lineSamples[Math.max(0,i-1)],b=lineSamples[Math.min(SEG,i+1)];D.subVectors(b,a).normalize();if(D.lengthSq()<.001)D.copy(up);side.crossVectors(D,Math.abs(D.y)>.94?right:up).normalize();ort.crossVectors(side,D).normalize();const tip=Math.pow(Math.max(0,Math.sin(pi*u)),.56),w=width*(.035+.965*tip)*(.79+.21*Math.sin(u*12+phase)*tip);
 for(let k=0;k<=KS;k++){let a=k*tau/KS,c=Math.cos(a),s=Math.sin(a);Nrm.copy(side).multiplyScalar(c).addScaledVector(ort,s).normalize();let i3=(ofs*core.step+i*(KS+1)+k)*3,i4=i3/3*4;
 for(const [h,r,m] of [[core,w*.40,power*.94],[aura,w,power*.48]]){Ptmp.copy(p).addScaledVector(Nrm,r);h.p[i3]=Ptmp.x;h.p[i3+1]=Ptmp.y;h.p[i3+2]=Ptmp.z;h.n[i3]=Nrm.x;h.n[i3+1]=Nrm.y;h.n[i3+2]=Nrm.z;h.l[i4]=u;h.l[i4+1]=m*tip*weight;h.l[i4+2]=phase;h.l[i4+3]=0;}}}}
 function doneLines(t){for(const a of [core,aura]){a.g.setDrawRange(0,cursor*SEG*KS*6);a.o.visible=cursor>0;a.o.material.uniforms.tm.value=t;for(const k of ['position','normal','lightU'])a.g.attributes[k].needsUpdate=true;}}
 const nodes=[],jaw=V(),palm=V();function loc(j,p){return j.localToWorld(p.clone());}
 function lineBone(a,b,c,width,power,ph){if(power<.002)return;const A=a.clone(),B=b.clone(),C=c.clone();pushLine((u,out)=>out.copy(A).multiplyScalar((1-u)**2).addScaledVector(B,2*u*(1-u)).addScaledVector(C,u*u),width,power,ph);}
 // Faint channels lie against the model surface, including front and back: wrist to elbow to shoulder,
 // shoulder to lower abdomen, then the two hips. They reveal sequentially, never a big neon skeleton.
 function meridians(t,Pow){if(Pow<.002)return;const h=caster.j.hong,base=loc(h,V(0,.14,.18)),back=loc(h,V(0,.19,-.17)),neck=loc(h,V(0,.68,.17)),backNeck=loc(h,V(0,.70,-.18));
 let breathe=.5+.5*Math.sin(t*4.15-.7);for(let i=0;i<2;i++){const s=i?'T':'P',left=i?1:-1;let wrist=loc(caster.j['tay'+s],V(left*.060,0,.055)),el=loc(caster.j['khuyu'+s],V(left*.068,-.01,.069)),should=loc(caster.j['vai'+s],V(left*.02,.0,.09));lineBone(wrist,el,should,.027,Pow*(.51+.49*breathe),i*.9);let shoulder2=loc(h,V(left*.21,.54,.19)),mid=loc(h,V(left*.15,.29,.22));lineBone(shoulder2,mid,base,.030,Pow*.75,i*1.8+.5);
 const backS=loc(h,V(left*.22,.58,-.18)),backM=loc(h,V(left*.11,.37,-.17));lineBone(backS,backM,back,.030,Pow*.76,i*.88+2.1);
 const hip=loc(caster.j['dui'+s],V(left*.06,-.04,.11)),knee=loc(caster.j['goi'+s],V(left*.05,-.018,.09));lineBone(base,hip,knee,.012,Pow*.33,i*1.3+3.7);}
 lineBone(base,loc(h,V(.08,.40,.21)),neck,.019,Pow*.50,1.3);lineBone(back,loc(h,V(.03,.45,-.18)),backNeck,.029,Pow*.73,1.8);}
 // Jagged lightning is sampled over polygonal subdivisions, never smooth sinusoid alone.
 function jagged(A,B,u,id,t,out,jag=.12){const steps=11,k=Math.min(steps-1,Math.floor(u*steps)),q=u*steps-k,gate=x=>Math.sin(pi*x/steps),fx=x=>(Math.sin(x*17.31+id*7.93+Math.floor(t*14.)*2.91)*.65+Math.sin(x*7.91+id*4.2)*.35)*gate(x),fy=x=>(Math.cos(x*21.7+id*3.83+Math.floor(t*14.)*1.39)*.65+Math.sin(x*12.9+id)*.35)*gate(x);axis.subVectors(B,A).normalize();baseV.crossVectors(axis,Math.abs(axis.y)>.88?right:up).normalize();bDir.crossVectors(baseV,axis).normalize();out.copy(A).lerp(B,u).addScaledVector(baseV,mix(fx(k),fx(k+1),q)*jag).addScaledVector(bDir,mix(fy(k),fy(k+1),q)*jag*.63);return out;}
 function lightning(A,B,id,t,w,alpha,jag=.18){if(alpha<.002)return;pushLine((u,out)=>jagged(A,B,u,id,t,out,jag),w,alpha,id*1.7);}
 // Build a central column of thunder only on the fifth rhythmic strike. Other drums answer as converging relays.
 function lineFX(t){cursor=0;const mer=pulse(.04,.40,1.43,2.36,t)+.35*pulse(2.45,2.87,4.90,5.17,t)+.76*pulse(5.04,5.20,5.65,5.97,t);meridians(t,mer);
 const hp=caster.worldHand('P'),ht=caster.worldHand('T'),c=hp.clone().lerp(ht,.50),focus=pulse(.02,.25,1.43,1.68,t)+.32*pulse(1.78,2.04,2.68,2.98,t)+.27*pulse(5.02,5.24,5.67,5.93,t);
 for(let j=0;j<4;j++){const A=hp.clone().addScaledVector(up,.028*(j-2)).addScaledVector(right,.027*Math.sin(j*2.6)),B=ht.clone().addScaledVector(up,.028*(2-j)).addScaledVector(forward,.043*Math.cos(j*2.0));lightning(A,B,j,t,.014+(j%2)*.005,focus*(.56+.44*Math.sin(t*4+j)**2),.037);}
 // Bùa receives a leading thin charge from the heart's outward circulation, then its abstract pattern stays.
 for(let j=0;j<talismans.length;j++){const b=talismans[j],s=.0+j*.24,alpha=pulse(1.59+s,1.66+s,1.81+s,1.88+s,t)*.78;
  if(alpha>.002){const A=c.clone().addScaledVector(up,.13),B=b.tal.position.clone();lightning(A,B,j+5,t,.018,alpha,.09);}}
 let arcPow=pulse(2.82,3.07,4.87,5.12,t);
 for(let j=0;j<4;j++){const A=anchors[j].clone().addScaledVector(up,-.38),B=anchors[j+1].clone().addScaledVector(up,-.37);lightning(A,B,40+j,Math.min(t,4.88),.029,arcPow*.27,.18);}
 for(let j=0;j<5;j++){const a=t-hitTimes[j],f=pulse(0,.025,.063,.13,a);if(f<.002)continue;const g=drums[j].g,p=g.position.clone();
 const a0=p.clone().addScaledVector(up,1.23).addScaledVector(forward,.48),a1=p.clone().addScaledVector(right,.27*Math.cos(j*2.1)).addScaledVector(forward,.17);
 lightning(a0,a1,17+j,t,.050,f,.21);for(let z=0;z<3;z++){const ang=z*tau/3+j,tail=p.clone().addScaledVector(right,Math.cos(ang)*.83).addScaledVector(up,Math.sin(ang)*.83).addScaledVector(forward,.14);lightning(a1,tail,25+j*3+z,t,.023,f*.73,.13);}}
 let last=hitTimes[4],peak=pulse(last,last+.035,last+.16,last+.52,t);if(peak>.002){const top=at(.5,12.5,-1.2),bottom=anchors[2].clone();for(let z=0;z<3;z++)lightning(bottom,top,54,t,.17,peak,.55);lightning(bottom,top,57,t,.09,peak,.95);for(let z=0;z<3;z++)lightning(bottom,at(0,.05,-.8),58,t,.13,peak,.34);for(let k=0;k<5;k++){const a=k*1.257+.4;lightning(at(0,.06,-.8),at(Math.cos(a)*2.6,.05,-.8+Math.sin(a)*2.6),90+k,t,.055,peak*.9,.20);}
 for(let j of [0,1,3,4])lightning(anchors[j],bottom,j+61,t,.034,peak*.76,.18);for(let k=0;k<3;k++){let h=bottom.clone().lerp(top,.34+.20*k),d=V().copy(h).addScaledVector(right,(k%2?1:-1)*(.23+.15*k)).addScaledVector(up,.36);lightning(h,d,72+k,t,.019,peak*.62,.11);}}
 {const L=hitTimes[4],k=pulse(L,L+.03,L+.10,L+.60,t);cotU.k.value=k;cotU.t.value=t;cot.visible=k>.003;san5.a.value=k*.34;}
 doneLines(t);}

 // Small clear charge motes, followed by edge-born dark fragments. They follow the talisman positions, never attack.
 const count=350,pp=new Float32Array(count*3),aa=new Float32Array(count*4),pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(pp,3).setUsage(T.DynamicDrawUsage));pg.setAttribute('attr',new T.BufferAttribute(aa,4).setUsage(T.DynamicDrawUsage));pg.boundingSphere=new T.Sphere(org.clone().add(V(0,2,0)),12);
 const pMat=new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:`attribute vec4 attr;varying vec3 A;void main(){A=attr.yzw;vec4 v=modelViewMatrix*vec4(position,1.);gl_PointSize=clamp(attr.x*880./max(1.,-v.z),1.,45.);gl_Position=projectionMatrix*v;}`,fragmentShader:`varying vec3 A;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;float f=exp(-5.*r)*(1.-smoothstep(.63,1.,r));vec3 c=mix(vec3(.19,.07,.72),vec3(.83,.73,1.63),A.y);vec3 ash=mix(vec3(.071,.044,.09),vec3(.48,.27,.64),A.y);gl_FragColor=vec4(mix(c,ash,A.z),A.x*f);`+end+'}'});
 const ps=new T.Points(pg,pMat);ps.frustumCulled=false;ps.renderOrder=6;E.add(ps);const seeds=Array.from({length:count},(_,i)=>({j:i%5,a:rr(0,tau),p:rand(),s:rr(.022,.066),h:rand(),v:rr(.54,1.42),r:rr(.16,1),d:rr(.0,1)}));
 function particlesAt(t){let n=0,cp=caster.worldHand('P').lerp(caster.worldHand('T'),.5),fall=sm(5.1,5.5,t);
 function dot(p,s,a,l,k){if(a<.002||s<.002)return;let i=n*3,j=n++*4;pp[i]=p.x;pp[i+1]=p.y;pp[i+2]=p.z;aa[j]=s;aa[j+1]=a;aa[j+2]=l;aa[j+3]=k;}
 for(let i=0;i<count;i++){let s=seeds[i];if(i<80){let f=pulse(.08,.26,1.39,2.75,t)+.33*pulse(5.12,5.28,5.79,5.98,t);if(f<.002)continue;let q=(s.p+t*.29*s.v)%1,rad=.065+.21*q,angle=s.a+t*.9*s.v;tmp.copy(cp).addScaledVector(right,Math.cos(angle)*rad).addScaledVector(up,.13*q+.08*Math.sin(angle)).addScaledVector(forward,Math.sin(angle)*rad*.59);dot(tmp,s.s*.68,f*Math.sin(pi*q)*(.35+.47*s.h),s.h,0);}
 else if(i<220){let a=t-hitTimes[s.j]-s.p*.045;if(a<0||a>.45)continue;const rd=(.83+(2.2+1.16*s.v)*a)*drums[s.j].g.scale.x,tmpa=s.a+a*.19;tmp.copy(drums[s.j].g.position).addScaledVector(right,Math.cos(tmpa)*rd).addScaledVector(up,Math.sin(tmpa)*rd).addScaledVector(forward,.16+.07*s.h);dot(tmp,s.s*(.88+.34*a),pulse(0,.025,.17,.45,a)*(.34+.55*s.h),s.h,0);}
 else {const birth=5.03+s.p*.54,age=t-birth;if(age<0||age>.57)continue;const b=talismans[s.j],p=b.tal.position;tmp.copy(p).addScaledVector(right,(.19*Math.cos(s.a)+age*.59*Math.cos(s.a))*s.r).addScaledVector(up,.32*Math.sin(s.a)+age*s.v*.42-.24*age*age).addScaledVector(forward,age*.35*s.h+.08);dot(tmp,s.s*(1+.22*age),pulse(0,.038,.19,.57,age)*(.45+.43*s.h),1-sm(.09,.24,age),1);}}
 pg.setDrawRange(0,n);ps.visible=n>0;pg.attributes.position.needsUpdate=pg.attributes.attr.needsUpdate=true;}
 // Soft violet light underneath the actual bodies, no floor glyph or casting circle.
 const washMat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{tm:{value:0},strength:{value:0}},vertexShader:'varying vec2 U;void main(){U=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform float tm,strength;varying vec2 U;`+n3+`void main(){float r=length(U),n=fb(vec3(U*2.4,tm*.24)),gate=exp(-3.75*r*r)*(1.-smoothstep(.69,1.,r));float a=gate*strength*(.61+.39*n);gl_FragColor=vec4(.11,.062,.32,a);`+end+'}'});
 const wash=mesh(new T.PlaneGeometry(7.8,7.8),washMat,E);wash.position.copy(at(0,.014,-.14));wash.rotation.x=-pi/2;
 const handLamp=new T.PointLight(0x8e6cfa,0,3.4,2),drumLamp=new T.PointLight(0xa18bff,0,8.0,2);E.add(handLamp,drumLamp);
 const cotU={k:Uu(0),t:Uu(0)},cot=luoi(E,new T.CylinderGeometry(1.5,.55,12,40,1,true),vl('float n=fb(vec3(vUv.x*6.,vUv.y*7.+t*9.,2.));o=vec4(vec3(.42,.27,1.)*(.5+n),k*pow(1.-F,4.)*(.05+.22*n*n)*smoothstep(1.,.55,vUv.y)*smoothstep(0.,.35,vUv.y));',cotU,{cong:true})),san5=quang(E,0x7a5cff,4.6);cot.position.copy(at(.1,6.1,-1));san5.position.copy(at(0,.03,-.8));
 let dim=0;const rec=[],b4=scene.onBeforeRender,a4=scene.onAfterRender;scene.onBeforeRender=function(...args){b4?.apply(this,args);rec.length=0;let env=scene.children.find(o=>o.userData?.key?.isDirectionalLight);if(dim>0&&env)for(const o of env.children)if(o.isDirectionalLight||o.isHemisphereLight){rec.push([o,o.intensity]);o.intensity*=1-dim;}};scene.onAfterRender=function(...args){for(const [o,v] of rec)o.intensity=v;rec.length=0;a4?.apply(this,args);};
 function ritualPose(t){const inhale=sm(0,.42,t),still=sm(.47,1.5,t),release=sm(4.8,5.87,t),open=pulse(1.27,2.75,4.82,5.75,t),breathe=.5+.5*Math.sin(t*2.6-.65),react=hitTimes.reduce((p,a)=>p+pulse(a,a+.038,a+.065,a+.20,t),0);
 caster.pose({y:-.035*inhale*(1-release),cui:.045*inhale+.04*breathe*(1-release),cuiDau:-.11*still+.05*breathe,van:.027*Math.sin(t*1.7)*still*(1-release),vaiP:[-.60-.12*inhale-.16*open+.16*release,.10+.34*open,.49*inhale*(1-.48*open)*(1-.50*release)],vaiT:[-.60-.12*inhale-.16*open+.16*release,.10+.34*open,-.49*inhale*(1-.48*open)*(1-.50*release)],khuyuP:.72+.48*inhale+.10*open-.40*release,khuyuT:.72+.48*inhale+.10*open-.40*release,duiP:-.16*inhale*(1-release),duiT:-.14*inhale*(1-release),goiP:.26*inhale*(1-release),goiT:.24*inhale*(1-release)});
 }
 function formsAt(t){let appear=sm(2.72,3.02,t),hide=sm(4.88,5.16,t),shr=sm(5.01,5.47,t),energy=appear*(1-hide),last=hitTimes[4],peak=pulse(last,last+.034,last+.099,last+.30,t);
 metal.opacity=lacquer.opacity=studM.opacity=energy;for(let i=0;i<5;i++){const {g,f}=drums[i],b=talismans[i],hs=hitTimes[i],imp=hit(i,t),age=cl((t-hs)/.47),draw=sm(1.53+i*.252,1.78+i*.252,t),orbit=sm(1.40,1.63,t),match=sm(2.69,3.01,t),burn=sm(5.06+i*.038,5.78+i*.032,t);
  let ca=i*tau/5+Math.min(t,2.7)*1.45,z=-.04-.88*Math.cos(ca),x=1.30*Math.sin(ca),h=1.92+.32*Math.cos(ca+i*.26)+.08*Math.sin(t*3.2+i);
  b.tal.position.copy(at(x,h,z)).lerp(anchors[i],match);if(t>4.99)b.tal.position.lerp(at((i-2)*.19,1.73,.12),shr);
  let angle=yaw+Math.sin(ca)*.56*(1-match)+((i-2)*.10)*match,roll=(i-2)*.13*(1-match)+.05*Math.sin(Math.min(t,2.72)*2.1+i)*(1-match)+burn*.34*Math.sin(i*2.3);
  b.tal.rotation.set(.14*Math.sin(ca)*(1-match)+.13*burn,angle,roll,'YXZ');
  // It stays in front of the drum as a small center sheet only during the transition, then hides until the return from the drum.
  const scale=(.12+.98*orbit)*(1-.25*match)*(1-.48*shr);b.tal.scale.setScalar(Math.max(.001,scale));b.U.tm.value=t;b.U.draw.value=draw;b.U.burn.value=burn;b.U.fire.value=.05+.35*imp;b.U.power.value=(orbit*(1-sm(2.82,3.02,t))+.94*pulse(4.88,5.13,5.70,5.94,t))*(1-.27*burn);b.tal.visible=b.U.power.value>.001;
  g.position.copy(anchors[i]);const breath=.98+.016*Math.sin(t*2.3+i*.81),size=[.80,.87,1.03,.87,.80][i]*(.08+.92*appear)*(1-.72*hide)*breath;
  g.scale.set(size*(1+.045*imp),size*(1+.045*imp),size*(1-.12*imp));g.rotation.set(-.13+.09*Math.cos(i*pi*.5),yaw+(i-2)*.15,.05*(i-2),'YXZ');g.visible=energy>.001;
  f.uniform.tm.value=t;f.uniform.power.value=energy;f.uniform.pulseF.value=imp;f.uniform.wavePos.value=cl((t-hs)/.14);f.uniform.draw.value=cl(draw+.19*appear);
  const wave=rings[i],wav=pulse(0,.035,.14,.47,t-hs);wave.visible=wav>.001;wave.position.copy(g.position);wave.quaternion.copy(g.quaternion);wave.scale.setScalar([.80,.87,1.03,.87,.80][i]);wave.material.uniforms.tm.value=t;wave.material.uniforms.age.value=age;wave.material.uniforms.power.value=wav*.87;
 }
 let active=0,flashIndex=0;for(let i=0;i<5;i++){let p=hit(i,t);if(p>active){active=p;flashIndex=i;}}
 dim=.15*pulse(.15,.48,1.42,1.64,t)+.19*pulse(2.72,3.01,4.93,5.15,t);handLamp.position.copy(caster.worldHand('P')).lerp(caster.worldHand('T'),.50);
 handLamp.intensity=2.1*pulse(.06,.36,1.41,1.69,t)+.85*pulse(1.78,2.02,2.63,2.97,t)+1.75*pulse(5.15,5.34,5.68,5.92,t);
 drumLamp.position.copy(anchors[flashIndex]).addScaledVector(forward,.23);drumLamp.intensity=2.3*energy+6.35*active+3.2*peak;
 washMat.uniforms.tm.value=t;washMat.uniforms.strength.value=.18*pulse(.06,.36,4.91,5.92,t)+.13*active;wash.visible=t>.01&&t<5.94;
 }
 return {update(t){ritualPose(t);caster.root.updateMatrixWorld(true);formsAt(t);lineFX(t);particlesAt(t);},dispose(){scene.onBeforeRender=b4;scene.onAfterRender=a4;for(const [o,v] of rec)o.intensity=v;rec.length=0;}};
}

