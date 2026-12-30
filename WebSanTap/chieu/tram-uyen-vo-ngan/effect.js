export const meta={id:'tram-uyen-vo-ngan',ten:'Trầm Uyên Vô Ngạn',nguoi:'Giang Tịch Dao',he:'Thuỷ',loai:'Lĩnh vực',giay:7,tha:.8,bo:'vong',moTa:'Vực nước đen giữ kẻ đứng yên, người tiếp tục bước thì nổi. Một bóng thuỷ quái chìm dưới ánh trăng.',nhip:[[0,'Một giọt'],[.8,'Luật vực'],[2.5,'Dừng: chìm'],[6,'Thu thuỷ'],[7,'Vực hết']],camera:{pos:[10.4,8.8,16.5],look:[0,.56,.2],fov:43}};
export function createEffect({THREE:T,scene,camera,caster,enemies,seed,rng}){

const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),C=x=>new T.Color(x),pi=Math.PI,tau=pi*2,r=rng(seed^0xABED33F2),R=(a,b)=>a+(b-a)*r(),cl=x=>Math.min(1,Math.max(0,x)),mix=(a,b,u)=>a+(b-a)*u,sm=(a,b,x)=>{let q=cl((x-a)/(b-a));return q*q*(3.-2*q)},win=(a,b,c,d,t)=>sm(a,b,t)*(1-sm(c,d,t)),fin='\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
const env=win;
 const F=new T.Group(),base=caster.root.position.clone(),enemyBase=enemies.map(e=>e.root.position.clone()),up=V(0,1,0),front=V(0,0,1).applyAxisAngle(up,caster.root.rotation.y);F.name='Trầm Uyên • lãnh vực thủy vực';scene.add(F);
const U=x=>({value:x}),clock=U(0),extent=U(0),drain=U(0),strength=U(0),mid=U(V()),waterY=.173,bladeRest=V(base.x+.22,.64,base.z-.86),reel=V(),offenderData=enemyBase.map((p,i)=>({i,d:p.distanceTo(base)})).sort((a,b)=>a.d-b.d);
const allyId=offenderData[0].i,offenderId=offenderData[1].i,ally=enemies[allyId],offender=enemies[offenderId];
const shader=(v,f,u={},opts={})=>new T.ShaderMaterial({vertexShader:v,fragmentShader:f,uniforms:u,...opts}),mesh=(g,m,p=F)=>{let x=new T.Mesh(g,m);p.add(x);return x};
const noise=`float hash3(vec3 p){p=fract(p*.1031);p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hash3(i),hash3(i+vec3(1,0,0)),f.x),mix(hash3(i+vec3(0,1,0)),hash3(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash3(i+vec3(0,0,1)),hash3(i+vec3(1,0,1)),f.x),mix(hash3(i+vec3(0,1,1)),hash3(i+vec3(1)),f.x),f.y),f.z);}float fb(vec3 p){return n3(p)*.59+n3(p*2.13+vec3(1.7,-3.1,.3))*.27+n3(p*4.39+vec3(4.7,-1.,2.9))*.14;}`;
const gvs=`varying vec3 p,w,n;varying vec2 v;void main(){p=position;v=uv;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*q;}`;
const waterLight=new T.PointLight(0x83cffa,0,13,2),handLight=new T.PointLight(0x7fe5ed,0,10,2);F.add(waterLight,handLight);
 // Sky dome marks a real local place. Only its inside-facing far wall is drawn;
 // no screen-cover layer, no change to environment fog, lights, or camera.
 const sky=mesh(new T.SphereGeometry(9.015,80,30,0,tau,0,pi*.5),shader(gvs,`varying vec3 p,w,n;uniform float s,t;`+noise+`void main(){vec3 q=normalize(p);float h=clamp(q.y,0.,1.),angle=atan(q.z,q.x),veil=fb(q*5.2+vec3(.013*t,.14,-.015*t));float silk=.45+.55*sin(angle*2.0+h*9.3+2.9*veil);vec3 col=mix(vec3(.011,.032,.052),vec3(.0028,.007,.019),pow(h,.62));col+=vec3(.005,.017,.031)*silk*pow(1.-h,2.2);float cloud=smoothstep(.29,.77,fb(q*8.6));col+=vec3(.005,.013,.025)*cloud*pow(1.-h,.7);float stars=smoothstep(.966,.996,n3(q*112.))*smoothstep(.20,.58,h)*.31;col+=vec3(.13,.23,.30)*stars;gl_FragColor=vec4(col,s*.96);`+fin+`}`,{s:strength,t:clock},{transparent:true,side:T.BackSide,depthWrite:false,depthTest:true}));sky.scale.set(1,.81,1);sky.position.y=.04;sky.frustumCulled=false;sky.name='Trời mực của vực';sky.renderOrder=-2;
 // One physical plane covers the opaque common floor. A world-space underwater
 // ray passes through virtual volume: two deep caustic strata, a distant moon,
 // and an elongated creature. This uses no screen pixels and changes parallax
 // and water incidence correctly for arbitrary orbit positions.
 const contact=Array.from({length:enemies.length+1},()=>V()),surfaceMat=shader(gvs,`varying vec3 p,w,n;varying vec2 v;uniform float t,rad,draw,opacity;uniform vec3 hub,feet[7];`+noise+`
 float ellipseData(vec3 ro,vec3 rd,vec3 c,vec3 sz,float turn,out float d){float a=cos(turn),b=sin(turn);ro-=c;ro.xz=mat2(a,-b,b,a)*ro.xz;rd.xz=mat2(a,-b,b,a)*rd.xz;ro/=sz;rd/=sz;float q=max(.00001,dot(rd,rd));d=-dot(ro,rd)/q;vec3 z=ro+rd*max(0.,d);return length(z);}
 float shadowOf(vec3 ro,vec3 rd,vec3 c,vec3 sz,float a){float d;float q=ellipseData(ro,rd,c,sz,a,d);return (1.-smoothstep(.66,1.24,q))*smoothstep(.03,.12,d);}
 float moonSphere(vec3 ro,vec3 rd,vec3 c,float size,out vec3 hp){vec3 b=ro-c;float l=dot(b,rd),D=l*l-dot(b,b)+size*size;if(D<.0){hp=vec3(0.);return 0.;}float q=-l-sqrt(D);hp=b+rd*q;return step(.0,q);}
 void main(){float wr=length(w.xz);if(wr>9.)discard;float d=length(w.xz-hub.xz),edgeR=rad;if(d>edgeR+.041)discard;
 float fine=n3(vec3(w.xz*.81,t*.11));float wav=.016*sin(w.x*1.52+w.z*.43-t*.47)+.012*sin(w.z*2.10-w.x*.55+t*.45);
 vec3 N=normalize(vec3(.019*sin(w.z*1.4+t*.36)+.027*(fine-.5),1.,.018*cos(w.x*1.53-t*.47)));vec3 I=normalize(w-cameraPosition),RD=refract(I,N,.744);float y=min(-.05,RD.y);float f=pow(1.-abs(dot(I,N)),3.75);
 vec3 ro=w;vec2 q1=ro.xz+RD.xz*((-1.94-ro.y)/y),q2=ro.xz+RD.xz*((-4.52-ro.y)/y),q3=ro.xz+RD.xz*((-6.90-ro.y)/y);
 float n1=fb(vec3(q1*.51,t*.10)),n2=fb(vec3(q2*.36,-t*.041+1.17)),n3v=fb(vec3(q3*.19,2.5));
 float s=.50+.50*sin(q1.x*1.14+q1.y*.83+3.2*n1+t*.13);float c=pow(s,12.)*.33+pow(max(0.,.5+.5*sin(q2.x*.82-q2.y*.47+4.21*n2-.11*t)),8.)*.35;
 vec3 col=mix(vec3(.0019,.0065,.0135),vec3(.014,.048,.075),.18+.57*n2+.21*n3v);col+=vec3(.006,.018,.028)*c;float diffuse=exp(-dot(q2-vec2(.50,-.81),q2-vec2(.50,-.81))*.024);col+=vec3(.010,.040,.061)*diffuse*(.28+.72*n2);
 vec3 moonCenter=vec3(.60,-6.15,-.63),hit;float m=moonSphere(ro,RD,moonCenter,1.19,hit);vec3 M=moonCenter-ro;float closest=max(0.,dot(M,RD));float md=length(M-RD*closest);float moonSoft=(1.-smoothstep(.82,1.26,md));float rimMoon=pow(max(.0,-dot(normalize(hit+vec3(.00001)),RD)),.39);float spots=fb(normalize(hit+vec3(.001))*6.52+4.2);
 float moonHalo=exp(-dot(q3-moonCenter.xz,q3-moonCenter.xz)*.18);col+=vec3(.015,.052,.087)*moonHalo;col=mix(col,vec3(.11,.27,.36)*(.71+.29*spots)+vec3(.037,.090,.12)*rimMoon,moonSoft*.76);
 // A slow leviathan, traced as merged analytic ellipsoids in true world space.
 float a=1.22+t*.29;vec3 center=vec3(2.7*cos(a),-2.58+.16*sin(t*.52),2.65*sin(a));float heading=a+1.5707963;vec3 A=ro-center,B=RD;A.xz=mat2(cos(heading),-sin(heading),sin(heading),cos(heading))*A.xz;B.xz=mat2(cos(heading),-sin(heading),sin(heading),cos(heading))*B.xz;
 float tail=.36*sin(t*.81);float fish=shadowOf(A,B,vec3(.17,0.,0.),vec3(2.75,.48,.73),0.);
 fish=max(fish,shadowOf(A,B,vec3(2.34,-.04,.03),vec3(.96,.36,.64),-.09));
 fish=max(fish,shadowOf(A,B,vec3(-2.34,.01,.21*tail),vec3(1.22,.30,.43),-.27*tail));
 fish=max(fish,shadowOf(A,B,vec3(-3.26,.05,.74*tail),vec3(1.00,.17,.25),-.55*tail));
 fish=max(fish,shadowOf(A,B,vec3(-4.0,.06,1.16*tail+.36),vec3(.85,.105,.23),-.78));
 fish=max(fish,shadowOf(A,B,vec3(-3.99,.06,1.16*tail-.36),vec3(.84,.095,.22),.77));
 fish=max(fish,shadowOf(A,B,vec3(.19,-.10,.68),vec3(1.04,.145,.39),-.93));
 fish=max(fish,shadowOf(A,B,vec3(.14,-.095,-.66),vec3(1.07,.14,.40),.89));fish*=smoothstep(.54,.74,t)*(1.-smoothstep(5.95,6.31,t));
 float depthVeil=.11+.11*n2;col=mix(col,vec3(.0015,.004,.008)+vec3(.004,.011,.023)*depthVeil,fish*.87);
 float contact=0.,localWave=0.;for(int j=0;j<7;j++){float d=distance(w.xz,feet[j].xz);contact=max(contact,exp(-d*d*5.2)*(.29+.13*exp(-d*d*2.1)));float wave=pow(max(0.,.5+.5*sin(15.1*d+t*.90+float(j)*1.7)),16.)*exp(-d*d*.96);localWave=max(localWave,wave);}col*=1.-contact*.54;col+=vec3(.007,.019,.029)*localWave;
 float skim=pow(max(.0,.50+.50*sin(q1.x*1.62+q1.y*.32+2.9*n1+wav)),16.)*(.22+.78*pow(f,.52));vec3 refl=mix(vec3(.006,.014,.026),vec3(.022,.060,.085),smoothstep(.26,.77,n1));col=mix(col,refl,f*.62);col+=vec3(.10,.21,.29)*skim*.085;
 float e=exp(-pow((edgeR-d)/.07,2.));col+=vec3(.33,.64,.82)*e*.55;float drains=pow(max(0.,sin(atan(w.z-hub.z,w.x-hub.x)*7.+d*3.2+t*3.0)),6.)*draw*exp(-d*.14);col+=vec3(.071,.24,.39)*drains;
 float aAlpha=opacity*(1.-smoothstep(edgeR-.013,edgeR+.04,d));gl_FragColor=vec4(col,aAlpha);`+fin+`}`,
 {t:clock,rad:extent,hub:mid,opacity:strength,draw:drain,feet:U(contact)},{transparent:true,depthWrite:true,side:T.FrontSide});
 const water=mesh(new T.CircleGeometry(9.04,128),surfaceMat);water.rotation.x=-pi/2;water.position.y=waterY;water.receiveShadow=false;water.renderOrder=-.5;water.name='Gương đen sâu thật';
 // Boundary raised silver lip: slim physical torus with a dark underbody and
 // silver foam crest. Remains at exactly nine units during the stable domain.
 const rimG=new T.BufferGeometry(),rimP=[],rimU=[],rimI=[];for(let j=0;j<=192;j++){let a=tau*j/192;for(let k=0;k<7;k++){let u=k/6,rr=1.+.0078*(u-.5),h=.11*Math.sin(pi*u)**.73;rimP.push(Math.cos(a)*rr,h,Math.sin(a)*rr);rimU.push(j/192,u);}if(j<192)for(let k=0;k<6;k++){let b=j*7+k;rimI.push(b,b+1,b+7,b+1,b+8,b+7);}}
 rimG.setAttribute('position',new T.Float32BufferAttribute(rimP,3));rimG.setAttribute('uv',new T.Float32BufferAttribute(rimU,2));rimG.setIndex(rimI);
 const rim=mesh(rimG,shader(`varying vec2 v;varying vec3 w;void main(){v=uv;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,`varying vec2 v;varying vec3 w;uniform float t,s;void main(){if(length(w.xz)>9.055)discard;float crest=exp(-pow((v.y-.52)/.147,2.)),cross=sin(3.14159265*v.y);float ripple=.80+.20*sin(v.x*94.3-t*.51+sin(v.x*38.));vec3 col=mix(vec3(.016,.064,.090),vec3(.40,.73,.91),crest);gl_FragColor=vec4(col,s*ripple*(.41*cross+.51*crest));`+fin+`}`,{t:clock,s:strength},{transparent:true,depthWrite:false,side:T.DoubleSide}));rim.name='Gờ bạc vực';rim.renderOrder=1;rim.position.y=waterY-.022;


 // Thin ritual blades: one's reflection sinks with the first drop, then the
 // retained spirit blade receives the returning water. There is no dependency
 // on the player mannequin P after control returns at 0.8 seconds.
 function dao(parent){let o=new T.Group();parent.add(o);let pts=[],norm=[],ind=[],rows=[[-.09,.055,.034,0],[.12,.073,.044,.00],[.38,.082,.039,.02],[.66,.072,.032,.09],[.89,.045,.021,.15],[1.03,.005,.005,.22]];
 for(let [y,w,d,x] of rows)pts.push(x-w,y,0,x-w*.10,y,d,x+w*.80,y,0,x-w*.10,y,-d);
 for(let i=0;i<rows.length-1;i++)for(let j=0;j<4;j++){let a=i*4+j,b=i*4+(j+1)%4;ind.push(a,b,a+4,b,b+4,a+4);}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(ind);g.computeVertexNormals();const steel=new T.MeshStandardMaterial({color:0x82c8de,metalness:.49,roughness:.17,emissive:0x123945,emissiveIntensity:.28,side:T.DoubleSide});
 let b=mesh(g,steel,o);b.castShadow=true;let guard=mesh(new T.SphereGeometry(1,13,7),new T.MeshStandardMaterial({color:0x314c57,roughness:.30,metalness:.49}),o);guard.position.y=.005;guard.scale.set(.16,.041,.064);let h=mesh(new T.CylinderGeometry(.043,.046,.26,8),new T.MeshStandardMaterial({color:0x152e39,roughness:.64,metalness:.21}),o);h.position.y=-.14;return o;}
 const heldR=dao(caster.j.tayP),heldL=dao(caster.j.tayT),anchorBlade=dao(F);anchorBlade.name='Thuỷ đao lưu ấn';let hq=new T.Quaternion(),bladeTip=V(),dropStart=V();
 const drop=mesh(new T.SphereGeometry(1,24,15),shader(gvs,`varying vec3 p,w,n;void main(){vec3 N=normalize(n),D=normalize(cameraPosition-w);float rim=pow(1.-abs(dot(N,D)),2.3);float key=max(0.,dot(N,normalize(vec3(-.6,.72,.31))));vec3 c=mix(vec3(.004,.011,.025),vec3(.019,.060,.091),key*.56);c+=vec3(.096,.272,.36)*rim;gl_FragColor=vec4(c,1.);`+fin+`}`,{}));drop.name='Giọt mực đầu vực';
 function character(t){let g=win(.005,.17,.46,.79,t);caster.pose({cui:.10*g,vaiP:[-.77*g-.32,.19+.16*g,0],vaiT:[-.31-.42*g,.23+.12*g,0],khuyuP:.38+.23*g,khuyuT:.38+.15*g,duiP:-.10*g,goiP:.19*g});caster.root.updateMatrixWorld(true);
 for(let [o,k,sg] of [[heldR,'P',1],[heldL,'T',-1]]){const dir=front.clone().multiplyScalar(.65).add(V(sg*.13,-.23-.13*g,0)).normalize();caster.j['tay'+k].getWorldQuaternion(hq);o.quaternion.setFromUnitVectors(up,dir).premultiply(hq.invert());o.updateMatrixWorld(true);o.visible=t<.80;}
 heldR.localToWorld(bladeTip.set(.22,1.03,0));dropStart.copy(bladeTip);
 let u=sm(.07,.47,t);drop.visible=t>.025&&t<.476;drop.position.copy(dropStart).lerp(V(0,waterY+.08,0),u);drop.position.y=mix(Math.max(.65,dropStart.y),waterY+.055,u)+.32*Math.sin(pi*u);drop.scale.set(.078*(1-.29*u),.092+.12*sm(.17,.46,t),.078*(1-.29*u));
 // A reflected spirit blade remains faint and below the water during the field,
 // then appears pointed downward above the very spot from which the cast began.
 let ret=env(5.91,6.08,6.61,6.88,t);anchorBlade.visible=ret>.002;anchorBlade.position.copy(bladeRest).add(V(0,.65*ret,0));anchorBlade.quaternion.setFromUnitVectors(up,V(.03,-.986,-.10).normalize());anchorBlade.scale.setScalar(.79*ret);anchorBlade.updateMatrixWorld(true);anchorBlade.localToWorld(reel.set(.22,1.03,0));}
 const allyRad=Math.hypot(enemyBase[allyId].x,enemyBase[allyId].z),allyAngle=Math.atan2(enemyBase[allyId].z,enemyBase[allyId].x);
 // Travel starts gently at 0.72, then continuous run. Physical step positions are
 // computed independently of frame order and generate their own expanding rings.
 function allyPosition(t){let g=sm(.55,1.10,t),u=Math.max(0,t-.66),a=allyAngle+(u-.22*(1-Math.exp(-5*u)))*.67,rad=allyRad+.96*g+.21*Math.sin(t*1.23)*g;let p=V(Math.cos(a)*rad,0,Math.sin(a)*rad);return enemyBase[allyId].clone().lerp(p,g).lerp(enemyBase[allyId],sm(6.25,6.95,t));}
 const stillPos=enemyBase[offenderId].clone().add(V(.19*Math.sin(offenderId),0,.13*Math.cos(offenderId)));
 function actors(t){let jog=win(.58,1.03,6.02,6.70,t),phase=(t-.65)*tau*2.30,p=allyPosition(t);ally.root.position.copy(p);let future=allyPosition(t+.035).sub(p);ally.root.rotation.y=future.lengthSq()>1e-7?Math.atan2(future.x,future.z):Math.atan2(-p.x,-p.z);
 ally.pose({y:.045*jog+.11*Math.abs(Math.sin(phase))*jog,cui:.13*jog,van:.17*Math.sin(phase)*jog,vaiP:[1.02*Math.sin(phase)*jog,.16,0],vaiT:[-1.02*Math.sin(phase)*jog,.16,0],khuyuP:.39+.51*jog,khuyuT:.39+.51*jog,duiP:-.98*Math.sin(phase)*jog,duiT:.98*Math.sin(phase)*jog,goiP:.27+.71*Math.max(0,Math.cos(phase))*jog,goiT:.27+.71*Math.max(0,-Math.cos(phase))*jog});
 const pre=sm(.90,2.30,t),sink=win(2.87,4.32,5.92,6.67,t),pull=win(2.57,2.90,5.35,6.03,t);offender.root.position.copy(enemyBase[offenderId]).lerp(stillPos,pre*(1-sm(6.6,6.95,t)));offender.root.rotation.y=Math.atan2(-offender.root.position.x,-offender.root.position.z);
 offender.pose({y:-.69*sink,cui:.08*pre-.26*pull,nghieng:.085*Math.sin(t*3.1)*pull,vaiP:[-.17-.59*pull,.14+.48*pull,0],vaiT:[-.15-.54*pull,.16+.52*pull,0],khuyuP:.22+.55*pull,khuyuT:.23+.56*pull,duiP:-.25*pull,goiP:.17+.38*pull,duiT:.13*pull,goiT:.19+.35*pull});
 // The other opponents keep taking small steps. They remain readable.
 for(let i=0;i<enemies.length;i++){if(i===allyId||i===offenderId)continue;let e=enemies[i],o=enemyBase[i],a=Math.atan2(o.z,o.x)+.125*Math.sin(t*1.43+i)*jog,rr=Math.hypot(o.x,o.z)+.14*Math.sin(t*2.63+i*.75)*jog;e.root.position.set(Math.cos(a)*rr,0,Math.sin(a)*rr);
 e.root.rotation.y=Math.atan2(-e.root.position.x,-e.root.position.z);e.pose({y:.045*jog+.054*Math.abs(Math.sin(phase*.76+i))*jog,cui:.065*jog,duiP:.36*Math.sin(phase*.76+i)*jog,duiT:-.36*Math.sin(phase*.76+i)*jog,goiP:.36*Math.max(0,Math.cos(phase*.76+i))*jog,goiT:.36*Math.max(0,-Math.cos(phase*.76+i))*jog,vaiP:[-.17-.28*Math.sin(phase*.76+i)*jog,.14,0],vaiT:[-.18+.28*Math.sin(phase*.76+i)*jog,.14,0]});}
 }
 // Soft silhouette only on the closest, benefitting ally. Shared mannequin
 // materials and geometries are untouched; duplicate backfaces create outline.
 const outlineMat=shader(gvs,`varying vec3 p,w,n;uniform float a;void main(){float f=pow(1.-abs(dot(normalize(n),normalize(cameraPosition-w))),.75);gl_FragColor=vec4(.16,.60,.70,a*(.36+.63*f));`+fin+`}`,{a:U(0)},{transparent:true,side:T.BackSide,depthWrite:false,depthTest:true});
 const outlines=[];ally.root.traverse(o=>{if(o.isMesh)outlines.push(o)});const outlines2=[];for(let o of outlines){let dup=new T.Mesh(o.geometry,outlineMat);dup.position.copy(o.position);dup.quaternion.copy(o.quaternion);dup.scale.copy(o.scale).multiplyScalar(1.085);dup.name='Viền đồng đội';dup.renderOrder=4;o.parent.add(dup);outlines2.push(dup);}
 const pulseG=new T.BufferGeometry(),pa=[],uv=[],ix=[];for(let i=0;i<=112;i++){let a=tau*i/112;for(let j=0;j<4;j++){let u=j/3;pa.push(Math.cos(a)*(1+.11*(u-.5)),.027*Math.sin(pi*u),Math.sin(a)*(1+.11*(u-.5)));uv.push(i/112,u);}if(i<112)for(let k=0;k<3;k++){let j=i*4+k;ix.push(j,j+4,j+1,j+1,j+4,j+5);}}
 pulseG.setAttribute('position',new T.Float32BufferAttribute(pa,3));pulseG.setAttribute('uv',new T.Float32BufferAttribute(uv,2));pulseG.setIndex(ix);
 const pulses=Array.from({length:9},()=>{let m=mesh(pulseG,shader(`varying vec2 v;varying vec3 w;void main(){v=uv;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,`varying vec2 v;varying vec3 w;uniform float a;void main(){if(length(w.xz)>8.94)discard;float r=exp(-pow((v.y-.55)/.18,2.));float k=.67+.33*sin(v.x*38.);gl_FragColor=vec4(mix(vec3(.11,.30,.44),vec3(.55,1.14,1.34),r),a*(.30*sin(3.14159*v.y)+.59*r)*k);`+fin+`}`,{a:U(0)},{transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}));m.renderOrder=1.7;return m;});
 const firstRing=mesh(pulseG,pulses[0].material.clone());firstRing.name='Giọt mở vực';firstRing.renderOrder=1.7;
 function footsteps(t){let active=win(.63,1.08,6.01,6.49,t);outlineMat.uniforms.a.value=active*.76;for(let o of outlines2)o.visible=active>.002;let recent=Math.floor((t-.73)/.217);
 for(let j=0;j<pulses.length;j++){let k=recent-j,h=.73+k*.217,age=t-h,life=age/.64,m=pulses[j],a=k<0?0:active*sm(0,.045,age)*(1-sm(.25,.67,age));m.visible=a>.002;m.position.copy(allyPosition(h));let dir=allyPosition(h+.05).sub(m.position).normalize(),sg=k%2?-1:1;m.position.addScaledVector(V(dir.z,0,-dir.x),sg*.16);m.position.y=waterY+.014;let rr=.07+1.14*sm(0,1,life);m.scale.set(rr,.64,rr);m.material.uniforms.a.value=a*.91;}
 let h=sm(.40,.80,t),a=win(.40,.46,.56,.82,t);firstRing.visible=a>.002;firstRing.position.set(0,waterY+.025,0);firstRing.scale.set(h*8.95,1.15,h*8.95);firstRing.material.uniforms.a.value=a*.89;}


 const handVS=`attribute vec2 flow;varying vec3 p,w,n;varying vec2 u;void main(){p=position;u=flow;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*q;}`;
 const handFS=`varying vec3 p,w,n;varying vec2 u;uniform float t,s;`+noise+`
 void main(){vec3 N=normalize(n),D=normalize(cameraPosition-w);float f=abs(dot(N,D)),rim=pow(1.-f,2.3);float turbulence=fb(w*4.4+vec3(.07*t,-.81*t,.047*t));float veins=pow(max(0.,.5+.5*sin(w.y*9.1+w.x*2.8-t*2.9+turbulence*7.0)),5.);float spec=exp(-pow((reflect(-D,N).x+.43)/.23,2.))*smoothstep(-.06,.78,reflect(-D,N).y);
 vec3 col=mix(vec3(.011,.068,.128),vec3(.115,.35,.49),.20+.35*turbulence+.21*f);col+=vec3(.27,.61,.78)*rim*.76+vec3(.30,.60,.70)*(spec*.23+veins*.17);float a=s*(.46+.19*turbulence+.29*rim+.15*spec);gl_FragColor=vec4(col,a);`+fin+`}`;
 const palmMat=shader(gvs,handFS.replace('varying vec2 u;','varying vec2 v;'),{t:clock,s:U(0)},{transparent:true,depthWrite:false,side:T.FrontSide});
 const palmGeo=new T.SphereGeometry(1,24,17),palms=[mesh(palmGeo,palmMat),mesh(palmGeo,palmMat)];for(let p of palms){p.renderOrder=3.3;p.name='Lòng bàn tay nước';}
 const limbN=3200,lG=new T.BufferGeometry(),LP=new Float32Array(limbN*3),LN=new Float32Array(limbN*3),LU=new Float32Array(limbN*2),LI=new Uint16Array(limbN*8);for(let [nm,p,n] of [['position',LP,3],['normal',LN,3],['flow',LU,2]])lG.setAttribute(nm,new T.BufferAttribute(p,n).setUsage(T.DynamicDrawUsage));lG.setIndex(new T.BufferAttribute(LI,1).setUsage(T.DynamicDrawUsage));
 const limbMat=shader(handVS,handFS,{t:clock,s:U(0)},{transparent:true,depthWrite:false,side:T.FrontSide});const hands=mesh(lG,limbMat);hands.name='Mười ngón nước';hands.renderOrder=3.4;hands.frustumCulled=false;let nV=0,nI=0;
 function tube(points,rf,phase){let curve=new T.CatmullRomCurve3(points),n=22,k=8,b=nV,prev=null;if(nV+n*k>limbN)return;for(let i=0;i<n;i++){let u=i/(n-1),p=curve.getPoint(u),d=curve.getTangent(u).normalize(),A=prev?prev.clone().addScaledVector(d,-prev.dot(d)).normalize():V().crossVectors(d,Math.abs(d.y)>.80?V(0,0,1):up).normalize();if(A.lengthSq()<.01)A.crossVectors(d,V(1,0,0)).normalize();const B=V().crossVectors(d,A).normalize();prev=A;let rad=rf(u);
 for(let j=0;j<k;j++){let a=tau*j/k,N=A.clone().multiplyScalar(Math.cos(a)).addScaledVector(B,Math.sin(a)),q=p.clone().addScaledVector(N,rad);LP.set(q.toArray(),nV*3);LN.set(N.toArray(),nV*3);LU.set([u+phase,j/k],nV*2);nV++;}
 if(i)for(let j=0;j<k;j++){let a=b+(i-1)*k+j,c=b+(i-1)*k+(j+1)%k;LI.set([a,c,a+k,c,c+k,a+k],nI);nI+=6;}}}
 const pullDisc=mesh(new T.PlaneGeometry(3.2,3.2),shader(`varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,`varying vec2 v;uniform float t,s;void main(){float r=length(v),a=atan(v.y,v.x),sw=.5+.5*sin(3.*a+22.*r-t*2.15);float cur=pow(sw,14.)*smoothstep(.22,.52,r)*(1.-smoothstep(.78,1.,r));float dark=exp(-4.2*r*r)*.42;vec3 c=mix(vec3(.005,.014,.030),vec3(.12,.35,.51),cur*.75);gl_FragColor=vec4(c,s*(dark+cur*.41));`+fin+`}`,{t:clock,s:U(0)},{transparent:true,depthWrite:false}));pullDisc.rotation.x=-pi/2;pullDisc.renderOrder=1.6;
 function grab(t){let g=win(2.50,2.93,5.94,6.32,t),claw=sm(2.71,3.14,t),sink=sm(2.92,4.32,t);nV=nI=0;palmMat.uniforms.s.value=g;limbMat.uniforms.s.value=g;
 for(let m=0;m<2;m++){let p=palms[m],sign=m?1:-1,k=m?'T':'P',elbow=offender.j['goi'+k].getWorldPosition(V()),ankle=offender.j['goi'+k].localToWorld(V(0,-.40,.01)),leg=elbow.clone().lerp(ankle,.37),yaw=offender.root.rotation.y,RD=V(sign,0,0).applyAxisAngle(up,yaw),TAN=V(-RD.z,0,RD.x),h=Math.max(waterY+.23,leg.y+.25);
 let palm=leg.clone().addScaledVector(RD,.38+.21*(1-claw));palm.y=mix(waterY-.05,h,sm(2.5,2.90,t));p.position.copy(palm);p.quaternion.setFromUnitVectors(up,V(-.15*RD.x,1,-.15*RD.z).normalize());p.rotateY(yaw);p.scale.set(.230*g,.314*g,.174*g);p.visible=g>.003;
 if(g<.003)continue;
 let base=leg.clone().addScaledVector(RD,.58+.11*Math.sin(t*1.5+m));base.y=waterY-.018;const neck=palm.clone().addScaledVector(up,-.20*g);
 tube([base,base.clone().lerp(neck,.35).addScaledVector(TAN,.17*g).add(V(0,.13*g,0)),neck.clone().addScaledVector(RD,.08*g),neck],u=>(.106+.053*Math.sin(pi*u))*g*(.71+.29*u),m*.31);
 for(let j=0;j<4;j++){let index=j-1.5,spread=.103*index,tipL=(.37+.084*Math.cos(index*.89))*g,tipRise=(.30+.033*(1-Math.abs(index)/1.5))*g;
 let A=palm.clone().addScaledVector(TAN,spread*g).add(V(0,.215*g,0)),B=A.clone().add(V(0,tipRise*.46,0)).addScaledVector(RD,-.03*g),D=B.clone().addScaledVector(RD,-tipL*(.21+.71*claw)).add(V(0,tipRise*.48,0)).addScaledVector(TAN,-spread*.24*claw),E=D.clone().addScaledVector(RD,-.047*g*claw).add(V(0,-.064*g*claw,0)).addScaledVector(TAN,-.027*Math.sign(index)*claw*g);
 tube([A,B,D,E],u=>(.071-.047*u)*g*(.78+.22*Math.sin(pi*u)),j*.21+m*.41);}
 let A=palm.clone().addScaledVector(TAN,-.19*g).add(V(0,.016*g,0)),B=A.clone().addScaledVector(TAN,-.15*g).addScaledVector(RD,-.03*g),D=B.clone().addScaledVector(RD,-(.18+.20*claw)*g).add(V(0,.105*g,0)),E=D.clone().addScaledVector(TAN,.11*g).addScaledVector(RD,-.06*g*claw);tube([A,B,D,E],u=>(.081-.052*u)*g,.43);
 }
 hands.visible=nI>0;lG.setDrawRange(0,nI);if(nI){for(let a of Object.values(lG.attributes)){a.clearUpdateRanges?.();a.addUpdateRange?.(0,nV*a.itemSize);a.needsUpdate=true;}lG.index.clearUpdateRanges?.();lG.index.addUpdateRange?.(0,nI);lG.index.needsUpdate=true;}
 pullDisc.visible=g>.003;pullDisc.material.uniforms.s.value=g*.63;pullDisc.position.copy(offender.root.position);pullDisc.position.y=waterY+.012;
 }
 // Slender returning streams rise from the last puddle toward the retained
 // blade tip; the same water mass disappears, no final blast.
 const drainGeo=new T.BufferGeometry(),dP=new Float32Array(5*30*7*3),dN=new Float32Array(5*30*7*3),dUV=new Float32Array(5*30*7*2),dI=new Uint16Array(5*30*7*6);for(let [name,p,n] of [['position',dP,3],['normal',dN,3],['flow',dUV,2]])drainGeo.setAttribute(name,new T.BufferAttribute(p,n).setUsage(T.DynamicDrawUsage));drainGeo.setIndex(new T.BufferAttribute(dI,1).setUsage(T.DynamicDrawUsage));
 const streamMat=shader(handVS,handFS,{t:clock,s:U(0)},{transparent:true,depthWrite:false,side:T.FrontSide});const streams=mesh(drainGeo,streamMat);streams.frustumCulled=false;streams.renderOrder=4;streams.name='Nước hồi về đao';
 function drainStream(t){let a=win(6.012,6.12,6.47,6.63,t),u=sm(6.03,6.56,t),N=0,I=0,sides=7,points=30;streamMat.uniforms.s.value=a;streams.visible=a>.002;if(!streams.visible)return;
 for(let j=0;j<5;j++){let angle=j*tau/5+t*.9,low=mid.value.clone().add(V(Math.cos(angle)*extent.value*.77,waterY+.035,Math.sin(angle)*extent.value*.77)),start=N;const path=new T.CatmullRomCurve3([low,mid.value.clone().add(V(Math.cos(angle+.46)*extent.value*.32,waterY+.13,Math.sin(angle+.46)*extent.value*.32)),reel.clone().add(V(.28*Math.cos(angle+.95),-.16,.27*Math.sin(angle+.95))),reel.clone()]);
 for(let i=0;i<points;i++){let v=i/(points-1),p=path.getPoint(v),dir=path.getTangent(v).normalize(),A=V().crossVectors(dir,Math.abs(dir.y)>.8?V(0,0,1):up).normalize(),B=V().crossVectors(dir,A).normalize(),rad=(.026+.077*Math.sin(pi*v)**.62)*a*(.67+.33*u);
 for(let k=0;k<sides;k++){let a0=tau*k/sides,NN=A.clone().multiplyScalar(Math.cos(a0)).addScaledVector(B,Math.sin(a0)),q=p.clone().addScaledVector(NN,rad);dP.set(q.toArray(),N*3);dN.set(NN.toArray(),N*3);dUV.set([v,k/sides],N*2);N++;}
 if(i)for(let k=0;k<sides;k++){let a=start+(i-1)*sides+k,b=start+(i-1)*sides+(k+1)%sides;dI.set([a,b,a+sides,b,b+sides,a+sides],I);I+=6;}}}
 drainGeo.setDrawRange(0,I);for(let x of Object.values(drainGeo.attributes)){x.clearUpdateRanges?.();x.addUpdateRange?.(0,N*x.itemSize);x.needsUpdate=true;}drainGeo.index.clearUpdateRanges?.();drainGeo.index.addUpdateRange?.(0,I);drainGeo.index.needsUpdate=true;}
 const N=522,G=new T.BufferGeometry(),P=new Float32Array(N*3),S=new Float32Array(N),A=new Float32Array(N),kind=new Float32Array(N);
 for(let [nm,a,n] of [['position',P,3],['ss',S,1],['alpha',A,1],['kind',kind,1]])G.setAttribute(nm,new T.BufferAttribute(a,n).setUsage(T.DynamicDrawUsage));
 const pm=shader(`attribute float ss,alpha,kind;varying float a,k;void main(){a=alpha;k=kind;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(ss*855./max(1.,-p.z),1.,50.);}`,`varying float a,k;void main(){vec2 q=gl_PointCoord*2.-1.;float r=length(q);if(r>1.)discard;float rim=exp(-pow((r-.67)/.11,2.))*(.4+.6*smoothstep(-.8,.55,q.y));float h=exp(-5.*dot(q-vec2(-.22,.36),q-vec2(-.22,.36)));vec3 c=mix(vec3(.06,.24,.42),vec3(.56,.87,1.04),rim*.66+h*.42);gl_FragColor=vec4(c,a*(.52*rim+.38*h));`+fin+`}`,{}, {transparent:true,depthWrite:false});const droplets=new T.Points(G,pm);F.add(droplets);droplets.frustumCulled=false;droplets.renderOrder=4.2;const seeds=Array.from({length:N},()=>({a:R(0,tau),b:R(0,tau),u:r(),v:r(),w:r(),sz:R(.030,.119)}));let cursor=0;
 function bead(p,s,a,k=0){if(cursor>=N||a<.002||Math.hypot(p.x,p.z)>9.03)return;P.set(p.toArray(),3*cursor);S[cursor]=s;A[cursor]=a;kind[cursor++]=k;}
 function bubbles(t){cursor=0;let waterRise=win(2.55,2.89,5.90,6.32,t),f=win(.43,.56,.75,1.32,t),ret=win(6.0,6.12,6.47,6.63,t);
 for(let i=0;i<N;i++){let d=seeds[i];if(i<168){if(waterRise<.002||i%2)continue;let age=(d.u+(t-2.52)*(.43+.28*d.v))%1,rad=.26+.55*d.w,center=offender.root.position.clone(),pos=center.add(V(Math.cos(d.a+t*.51)*rad,waterY+.06+age*(.50+.44*d.v),Math.sin(d.a+t*.51)*rad));bead(pos,d.sz,waterRise*(.23+.45*d.u)*Math.sin(pi*age));}
 else if(i<343){if(f<.002)continue;let age=sm(.43,.80,t),rad=8.75*age+(1-d.u)*.12;bead(V(Math.cos(d.a)*rad,waterY+.05+.19*Math.sin(pi*age)*d.w,Math.sin(d.a)*rad),d.sz,f*.37*d.v);}
 else{if(ret<.004)continue;let phase=(d.v+(t-6.)*(1.9+d.w))%1,rad=extent.value*(1-phase)*d.u,a=d.a+t*2.3+phase*2.1,center=mid.value.clone().add(V(Math.cos(a)*rad,waterY+.06,Math.sin(a)*rad)).lerp(reel,phase*phase*.84);bead(center,d.sz*(.71+.29*d.u),ret*.66*Math.sin(pi*phase));}}
 droplets.visible=cursor>0;G.setDrawRange(0,cursor);if(cursor)for(let x of Object.values(G.attributes)){x.clearUpdateRanges?.();x.addUpdateRange?.(0,cursor*x.itemSize);x.needsUpdate=true;}}
 const ringColor=C(0x6cacdf),moonColor=C(0xc4e4ff),handColor=C(0x58b8dd);
 function update(t){clock.value=t;character(t);actors(t);caster.root.updateMatrixWorld(true);enemies.forEach(e=>e.root.updateMatrixWorld(true));contact[0].copy(caster.root.position);for(let i=0;i<6;i++)contact[i+1].copy(enemies[i]?.root.position||V());let up=sm(.410,.794,t),exit=sm(6.00,6.55,t);strength.value=up*(1-sm(6.47,6.58,t));drain.value=exit;extent.value=Math.max(.001,9*up*(1-exit));mid.value.set(0,0,0).lerp(V(reel.x,0,reel.z),exit);
 water.visible=strength.value>.001;rim.visible=water.visible;rim.position.copy(mid.value);rim.position.y=waterY-.021;rim.scale.set(extent.value,1,extent.value);sky.visible=water.visible;sky.position.copy(mid.value);sky.position.y=.042;let ratio=Math.max(.001,extent.value/9);sky.scale.set(ratio,.81*ratio,ratio);
 footsteps(t);grab(t);drainStream(t);bubbles(t);
 waterLight.position.set(.32,2.7,-.18);waterLight.color.copy(ringColor).lerp(moonColor,.52);waterLight.intensity=1.55*strength.value+win(6.01,6.16,6.38,6.63,t)*.73;handLight.position.copy(offender.root.position).add(V(0,.76,0));handLight.color.copy(handColor);handLight.intensity=win(2.55,2.92,5.89,6.32,t)*3.1;}
 return {update,dispose(){const resources=new Set();for(let o of outlines2)o.removeFromParent();outlineMat.dispose();for(let g of [F,heldR,heldL]){g.removeFromParent();g.traverse(o=>{if(o.geometry)resources.add(o.geometry);for(let m of [].concat(o.material||[]))resources.add(m);if(o.isLight)resources.add(o)});}for(let q of resources)q.dispose?.();caster.pose();enemies.forEach((e,i)=>{e.root.position.copy(enemyBase[i]);e.pose();});}};

}

