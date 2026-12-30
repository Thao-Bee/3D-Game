export const meta={id:'nhat-thiem-quy-sao',ten:'Nhất Thiểm · Quy Sao',nguoi:'Lục Kinh Trập',he:'Lôi',loai:'Chiêu H',bo:'hang',giay:3,tha:1.61,moTa:'Một lần lóe, ba dấu kiếm còn ngủ. Đao chạm miệng vỏ, sấm mới tới.',nhip:[[0,'Chạm chuôi'],[.13,'Nhất Thiểm'],[.30,'Tam ấn'],[.9,'Quy Sao'],[1.35,'Khép vỏ'],[1.40,'Sấm đến'],[1.69,'Vết lôi']]};
export function createEffect({THREE:T,scene,camera,caster,enemies,seed,rng}){
 const E=new T.Group();scene.add(E);
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),R=rng(seed^0x159b),ran=(a,b)=>a+(b-a)*R(),pi=Math.PI,ta=pi*2;
 const clamp=x=>Math.max(0,Math.min(1,x)),s=(a,b,x)=>{const q=clamp((x-a)/(b-a));return q*q*(3-2*q)},pulse=(a,b,c,d,t)=>s(a,b,t)*(1-s(c,d,t));
 // The 10 m strike lane crosses the arena center; the arrival step lands off its far shoulder.
 // This staging keeps the three seals visible when the player's normal camera follows the caster.
 const start=caster.root.position.clone(),dir=V(1,0,.115).normalize(),across=V(-dir.z,0,dir.x),span=10*1.25;
 const lane=(u,off=0)=>dir.clone().multiplyScalar((u-.5)*span).addScaledVector(across,off);
 const targets=[lane(.275,.06),lane(.50,-.19),lane(.735,.19),V(-4.65,0,-3.80),V(3.70,0,-4.35)];
 const exit=V(3.88,0,2.93),yaw=Math.atan2(exit.x,exit.z);
 const mesh=(geo,mat,p=E)=>{const m=new T.Mesh(geo,mat);p.add(m);return m;};
 const std=(color,metalness=.0,roughness=.5)=>new T.MeshStandardMaterial({color,metalness,roughness});
 // A mitred polyhedron with continuous transported rings; no sprite or camera-dependent ribbon.
 function shell(paths,scale,mat,p=E){
  const arr=[],norm=[],idx=[],uv=[],ctr=[],travel=[];
  for(const q of paths){const {pts,r}=q,st=arr.length/3,n=pts.length,sides=6;let prev=null;
   for(let i=0;i<n;i++){const pt=pts[i],u=i/(n-1);
    const axis=pts[Math.min(n-1,i+1)].clone().sub(pts[Math.max(0,i-1)]).normalize();
    const h=(prev||((Math.abs(axis.y)>.82)?V(1,0,0):V(0,1,0))).clone();h.addScaledVector(axis,-h.dot(axis)).normalize();prev=h;const k=axis.clone().cross(h);
    const width=r*scale*(q.rooted?(.02+.98*Math.pow(1-u,.65)):(.012+.988*Math.pow(Math.max(0,Math.sin(pi*u)),.68)))*(1+.12*Math.sin(i*1.97));
    for(let j=0;j<sides;j++){const an=j/sides*ta,v=h.clone().multiplyScalar(Math.cos(an)).addScaledVector(k,Math.sin(an));const f=pt.clone().addScaledVector(v,width);arr.push(f.x,f.y,f.z);norm.push(v.x,v.y,v.z);ctr.push(pt.x,pt.y,pt.z);travel.push((q.start??0)+u*((q.end??1)-(q.start??0)));uv.push(u,j/sides);}
    if(i>0)for(let j=0;j<sides;j++){const a=st+(i-1)*sides+j,b=st+(i-1)*sides+(j+1)%sides,c=a+sides,d=b+sides;idx.push(a,b,c,b,d,c);}
   }
  }const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(arr,3));g.setAttribute('normal',new T.Float32BufferAttribute(norm,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.setAttribute('centerline',new T.Float32BufferAttribute(ctr,3));g.setAttribute('arrival',new T.Float32BufferAttribute(travel,1));
  return mesh(g,mat,p);
 }
 const pal={edge:new T.Color(0x3a1a8c),body:new T.Color(0x9a6bff),core:new T.Color(0xf5f0ff)};
 function lightning(paths,p=E){
  const root=new T.Group();p.add(root);
  const tone='\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
  const vert=`attribute vec3 centerline;attribute float arrival;uniform float recoil,phase;varying vec3 N,W;varying float U,trip;void main(){trip=arrival;vec3 p=centerline+(position-centerline)*(1.-.71*recoil);float a=recoil*pow(arrival,1.33);p.x+=a*.13*sin(arrival*14.+phase);p.z+=a*.105*cos(arrival*12.+phase);p.y+=a*.085;vec4 w=modelMatrix*vec4(p,1.);N=normalize(mat3(modelMatrix)*normal);W=w.xyz;U=uv.x;gl_Position=projectionMatrix*viewMatrix*w;}`;
  // Smoothly graded violet glass around a narrow lightning filament; the surface has a dark flank.
  const shader=(fs,blend)=>new T.ShaderMaterial({uniforms:{edge:{value:pal.edge},bodyTint:{value:pal.body},coreTint:{value:pal.core},power:{value:0},recoil:{value:0},phase:{value:0},open:{value:1.10}},vertexShader:vert,fragmentShader:`uniform vec3 edge,bodyTint,coreTint;uniform float power,open;varying vec3 N,W;varying float U,trip;void main(){if(trip>open)discard;float f=clamp(abs(dot(normalize(cameraPosition-W),normalize(N))),0.,1.);`+fs+tone+'}', depthWrite:false,transparent:true,side:T.FrontSide,blending:blend});
  const m1=shader(`vec3 col=mix(edge*.62,bodyTint*1.55,pow(f,1.7));gl_FragColor=vec4(col,power*(.63+.33*f));`,T.NormalBlending);
  const m2=shader(`vec3 col=mix(bodyTint*.76,coreTint*3.45,pow(f,2.));gl_FragColor=vec4(col,power*(.59+.41*f));`,T.AdditiveBlending);
  const m3=shader(`gl_FragColor=vec4(bodyTint*1.11,power*.27*pow(f,3.5));`,T.AdditiveBlending);
  shell(paths,1.14,m1,root).renderOrder=4;shell(paths,.34,m2,root).renderOrder=5;shell(paths,2.85,m3,root).renderOrder=3;
  return {root,amp(v){root.visible=v>.001;for(let m of [m1,m2,m3])m.uniforms.power.value=v},advance(o,r,p){for(const m of [m1,m2,m3]){m.uniforms.open.value=o;m.uniforms.recoil.value=r;m.uniforms.phase.value=p;}}};

 }
 const chestPt=(p,h)=>p.clone().add(V(0,h,0)),bendAt=(a,b,u,ox,h,oz)=>a.clone().lerp(b,u).add(V(ox,h,oz));
 const [one,two,three]=targets;
 const P=[chestPt(start,.97),bendAt(start,one,.48,-.34,1.08,.19),chestPt(one,1.40),
  bendAt(one,two,.44,.14,1.88,-.38),chestPt(two,1.40),bendAt(two,three,.49,-.10,.91,.40),
  chestPt(three,1.45),bendAt(three,exit,.58,.42,1.63,-.18),chestPt(exit,1.10)];
 const dists=[0];for(let i=1;i<P.length;i++)dists.push(dists[i-1]+Math.hypot(P[i].x-P[i-1].x,P[i].z-P[i-1].z));
 const walk=(u)=>{let a=u*dists.at(-1),j=1;while(j<dists.length-1&&dists[j]<a)j++;return P[j-1].clone().lerp(P[j],(a-dists[j-1])/(dists[j]-dists[j-1])).setY(0);};
 const lines=[{pts:P,r:.10}];
 for(const [i,sg,up] of [[1,-1,1],[2,1,-1],[3,-1,1],[5,1,1],[7,-1,-1]]){
  const a=P[i],local=P[i+1].clone().sub(P[i-1]).setY(0).normalize(),side=V(-local.z,0,local.x),w=ran(.91,1.30),h=ran(.72,1.13),end=(v,d,y)=>a.clone().addScaledVector(side,sg*v).addScaledVector(local,d).add(V(0,y*up,0));
  lines.push({pts:[a,end(.28*w,.08,.25*h),end(.40*w,-.15,.39*h),end(.59*w,.03,.54*h),end(w,.39,h)],r:.052,rooted:true});
 }

 const dash=lightning(lines);
 // Two broken pencil-thin refraction seams lift and separate after the first stroke (no second flash).
 const residuals=[];
 for(let k=0;k<2;k++){
  const Q=[];for(let j=0;j<P.length-1;j++)for(let h=0;h<5;h++){const u=h/5,v=(j+u)/8;
   Q.push(P[j].clone().lerp(P[j+1],u).addScaledVector(across,.048*Math.sin(v*28+k*1.7)*Math.sin(pi*v)).add(V(0,.052*Math.sin(v*30+k*1.8),0)));}
  Q.push(P.at(-1));const mat=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,uniforms:{age:{value:0},strength:{value:0}},vertexShader:`varying float U;uniform float age;void main(){vec3 p=position;U=uv.x;p.y+=age*(.06+.11*sin(U*26.+age*4.));p.x+=age*.11*sin(U*39.+age+1.8*`+k.toFixed(1)+`);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,fragmentShader:`varying float U;uniform float strength,age;void main(){float n=.52+.33*sin(U*38.4+1.8*`+k.toFixed(1)+`-age*3.)+.15*sin(U*81.+age*2.);float f=smoothstep(age*.80-.17,age*.80+.20,n);gl_FragColor=vec4(vec3(.22,.20,.29)*(.62+.38*n),strength*f);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});
  residuals.push(shell([{pts:Q,r:k?.014:.022}],1,mat));
 }
 const dusk=mesh(new T.SphereGeometry(34,12,8),new T.MeshBasicMaterial({color:0x060514,side:T.BackSide,transparent:true,depthTest:false,depthWrite:false,toneMapped:false}));dusk.frustumCulled=false;dusk.renderOrder=99;
 // Newer player attaches one shared environment to the active scene. Apply twilight only during
 // this scene's draw and restore in onAfterRender, even if the player switches skills mid-pause.
 let grade=0,envLights=null;const saved=[],before=scene.onBeforeRender,after=scene.onAfterRender;
 function liveEnv(){const env=scene.children.find(g=>g.userData?.key?.isDirectionalLight&&g.userData?.fill?.isDirectionalLight);
  envLights=env?env.children.filter(o=>o.isDirectionalLight||o.isHemisphereLight):null;return !!envLights;}
 scene.onBeforeRender=function(...args){before?.apply(this,args);saved.length=0;if(envLights&&grade>.001){for(const light of envLights){saved.push([light,light.intensity]);light.intensity*=1-.57*grade;}}};
 scene.onAfterRender=function(...args){for(const [light,intensity] of saved)light.intensity=intensity;saved.length=0;after?.apply(this,args);};

 const fronts=[];for(let i=0;i<3;i++){
  const group=new T.Group();E.add(group);const L=[];
  for(let k=0;k<6;k++){const a=i*1.48+k*2.399+ran(-.3,.3),dd=V(Math.cos(a),0,Math.sin(a)),lat=V(-dd.z,0,dd.x),h=k===0?ran(1.58,1.74):k===1?ran(.90,1.38):k<4?ran(.39,1.33):ran(-1.47,-1.40),reach=k===0?ran(.51,.92):k===1?ran(.92,1.48):ran(.95,1.58);
   const apts=Array.from({length:6},(_,j)=>{let u=j/5;return dd.clone().multiplyScalar(u*reach).addScaledVector(lat,(j===0||j===5?0:ran(-.25,.25))).add(V(0,u*h+(j===0||j===5?0:ran(-.22,.22)),0));});
   const reachTime=k===0?.99:k===1?.88:k<4?.78:.82;L.push({pts:apts,r:k===0?.117:k===1?.080:k===4?.079:.055,rooted:true,end:reachTime});for(const j of [2,4]){const o=apts[j];L.push({pts:[o,o.clone().addScaledVector(lat,.21).add(V(0,.17,0)),o.clone().addScaledVector(lat,ran(.36,.7)*(j===2?1:-1)).addScaledVector(dd,.3).add(V(0,h*.22,0))],r:j===2?.028:.018,rooted:true,start:reachTime*j/5,end:Math.min(1,reachTime*j/5+.155)});}
  }
  const l=lightning(L,group),slope=[.21,-.18,.28][i],mark=lightning([{pts:[V(-.345,-slope,.035),V(-.225,-.55*slope,.145),V(-.045,.017,.201),V(.14,slope*.42+.035,.184),V(.296,slope*.85+.039,.101),V(.34,slope+.045,.015)],r:.030}],group);
  const gem=mesh(new T.IcosahedronGeometry(.079,2),new T.MeshStandardMaterial({color:0x623597,emissive:0x9458fa,emissiveIntensity:.30,roughness:.31,metalness:.28}),group);gem.position.set(.015,.044,.205);gem.scale.set(1,.88,.86);
  fronts.push({group,l,mark,gem});
 }
 // The steel disappears inside the lacquered sleeve, not by fading away.
 const iron=std(0x282134,.42,.34),nickel=std(0xaba2b5,.68,.30),gripMat=std(0x454054,.12,.68);
 const limbAxis=V(0,-1,0),rodAxis=V(0,1,0),pivot=new T.Quaternion();
 const sk= new T.Group(),sw= new T.Group();caster.j.tayT.add(sk);caster.j.tayP.add(sw);
 const rod=(root,x,y,z,ra,rb,len,material)=>{const m=mesh(new T.CylinderGeometry(rb,ra,len,8),material,root);m.position.set(x,y,z);return m;};
 rod(sk,0,.59,0,.080,.052,1.18,iron).scale.z=.6;
 for(let [y,r,h] of [[.035,.085,.057],[.29,.072,.03],[.34,.071,.024],[1.154,.052,.04]])rod(sk,0,y,0,r,r,h,nickel).scale.z=.65;
 const guard=rod(sw,0,.084,0,.124,.119,.037,iron);guard.scale.z=.52;rod(sw,0,-.055,0,.049,.042,.27,gripMat).scale.z=.83;
 for(let j=0;j<3;j++)rod(sw,0,-.10+j*.052,0,.049,.049,.013,nickel).scale.z=.84;
 function forged(){
  const stations=[[0,-.060,.075,.023],[.54,-.058,.066,.019],[.85,-.055,.057,.017],[.96,-.046,.047,.012],[1.08,-.055,-.055,.0001]];
  const pos=[],c=[];const face=[0xd9e2f1,0x8c90aa,0x656679,0xbcbace];
  const rings=stations.map(([h,l,r,z])=>[[l,h,0],[-.023,h,z],[r,h,0],[-.028,h,-z]]);
  for(let i=0;i<rings.length-1;i++)for(let j=0;j<4;j++){
   const k=(j+1)%4, b=rings[i],q=rings[i+1];for(const pt of [b[j],q[j],b[k],q[j],q[k],b[k]]){pos.push(...pt);let col=new T.Color(face[j]);c.push(col.r,col.g,col.b);}
  }const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();
  const m=mesh(g,new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,side:T.DoubleSide,metalness:.61,roughness:.26,emissive:0x62687b,emissiveIntensity:.64}),sw);m.position.y=.10;return m;
 }
 const sword=forged(),beadMat=new T.MeshBasicMaterial({color:0xd8bcff}),pin=mesh(new T.OctahedronGeometry(.067),beadMat,sk);
 const sheathGlint=mesh(new T.OctahedronGeometry(.040),new T.MeshBasicMaterial({color:0xe5caff}),sk);
 const catchHalo=mesh(new T.SphereGeometry(.094,12,8),new T.MeshBasicMaterial({color:0xaf83ff,transparent:true,depthWrite:false,opacity:.18,blending:T.AdditiveBlending}),sk);
 const etch=lightning([{pts:[V(0,.035,.051),V(.035,.18,.045),V(.01,.31,.047),V(.023,.48,.046),V(.01,.74,.039),V(0,.91,.035)],r:.037}],sk);
 // Analytical arm IK in the spine's local coordinates; each t independent, elbows bend sideways.
 function hand(side,target,bend){
  const shoulder=caster.j['vai'+side],elbow=caster.j['khuyu'+side],a=.33,b=.34;
  const dest=target.clone().sub(shoulder.position),d=Math.min(a+b-.001,Math.max(.025,dest.length())),axis=dest.normalize(),w=bend.clone().addScaledVector(axis,-bend.dot(axis)).normalize();
  const l=(a*a-b*b+d*d)/(2*d),h=Math.sqrt(Math.max(.00001,a*a-l*l));
  const mid=axis.clone().multiplyScalar(l).addScaledVector(w,h),toward=axis.clone().multiplyScalar(d).sub(mid);
  shoulder.quaternion.setFromUnitVectors(limbAxis,mid.normalize());
  toward.applyQuaternion(shoulder.quaternion.clone().invert()).normalize();elbow.quaternion.setFromUnitVectors(limbAxis,toward);
 }
 function orientLocal(m,wp,dir){
  const host=m.parent;host.updateWorldMatrix(true,false);m.position.copy(host.worldToLocal(wp.clone()));const inv=host.getWorldQuaternion(pivot).invert();
  m.quaternion.setFromUnitVectors(rodAxis,dir.clone().applyQuaternion(inv).normalize());
 }
 const hL=V(),hR=V(),qp=new T.Quaternion(),throat=V(),bladeDir=V();
 function swordWork(t){
  const draw=s(.13,.17,t),lift=s(.55,.90,t),close=s(.90,1.35,t);
  const ga=V(.04,.20,.25),gb=V(-.50,.075,.29),gc=V(-.75,.50,.28),gd=V(.245,.302,.095);
  const left=V(.20,.12,.25).lerp(V(.29,.03,.17),draw).lerp(V(.445,.213,.055),lift);
  const right=ga.lerp(gb,draw).lerp(gc,lift).lerp(gd,close);
  hand('P',right,V(-1,-.5,-.55));hand('T',left,V(1,-.54,-.4));caster.root.updateMatrixWorld(true);caster.j.tayT.getWorldPosition(hL);caster.j.tayP.getWorldPosition(hR);
  caster.j.hong.getWorldQuaternion(qp);const resting=V(.68,-.34,-.64).normalize().applyQuaternion(qp);
  const alignment=hL.clone().sub(hR).normalize(),ins=resting.lerp(alignment,lift*(1-.08*close)).normalize();
  throat.copy(hL).addScaledVector(ins,-.112);orientLocal(sk,throat,ins);const towardMouth=throat.clone().sub(hR);
  bladeDir.copy(V(-.80,-.58,.33).normalize().applyQuaternion(qp)).lerp(towardMouth.clone().normalize(),lift).normalize();
  if(t<.17)bladeDir.copy(ins);orientLocal(sw,hR,bladeDir);
  sword.visible=t>=.17&&t<1.35;sword.scale.y=1-lift+lift*Math.max(.0001,Math.min(1,(towardMouth.length()-.11)/1.08));
  pin.visible=t>=1.350&&t<1.408;pin.scale.setScalar(.50+.43*pulse(1.349,1.361,1.38,1.408,t));pin.position.y=-.012;catchHalo.visible=pin.visible;catchHalo.position.copy(pin.position);catchHalo.scale.setScalar(.89+.13*Math.sin(pi*clamp((t-1.35)/.06)));
  const pass=s(.004,.127,t);sheathGlint.visible=t>.004&&t<.132;sheathGlint.position.set(.015,pass*.94,.057);sheathGlint.scale.set(.71,1.74,.65);etch.amp(pulse(.008,.075,.115,.141,t)*.62);
 }
 // Lichtenberg fans: one evolving strip mesh per struck figure. Charring, ionized front and cold ash
 // share the same geodesic coordinates, so the light follows the burn instead of a radial magic circle.
 const endTone='\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
 function ground(i){
  const gpos=[],uv=[],ix=[],burnt=targets[i].clone(),plume=[];
  function stroke(pts,width,from,to){
   const base=gpos.length/3;
   for(let j=0;j<pts.length;j++){const f=j/(pts.length-1),t=pts[Math.min(j+1,pts.length-1)].clone().sub(pts[Math.max(0,j-1)]).normalize(),l=V(-t.z,0,t.x),w=width*(.045+.955*Math.pow(1-f,.73));
    for(let h of [-1,1]){const v=pts[j].clone().addScaledVector(l,h*w);gpos.push(v.x,.018+i*.0005,v.z);uv.push(from+(to-from)*f,h);}
    if(j){const n=base+j*2;ix.push(n-2,n-1,n,n-1,n+1,n);}
   }plume.push(pts[Math.floor(pts.length*.56)].clone());
  }
  for(let k=0;k<4;k++){
   const yaw=i*1.26+k*2.399+ran(-.28,.28),d=V(Math.cos(yaw),0,Math.sin(yaw)),n=V(-d.z,0,d.x),range=(k===0?2.2:ran(1.15,1.9));
   const pts=[burnt.clone()];for(let j=1;j<=9;j++)pts.push(burnt.clone().addScaledVector(d,range*j/9).addScaledVector(n,ran(-.12,.12)*Math.pow(j/9,.5)));
   stroke(pts,.128,0,.87);
   for(let j=2;j<9;j++){const a=pts[j],sg=j%2?-1:1,d2=d.clone().multiplyScalar(ran(.23,.50)).addScaledVector(n,sg*ran(.23,.48)),sd=V(-d2.z,0,d2.x);
    const b=[a,a.clone().addScaledVector(d2,.39),a.clone().addScaledVector(d2,.72).addScaledVector(sd,.18),a.clone().addScaledVector(d2,1.22)];
    stroke(b,.054*(1-.45*j/9),j/10,Math.min(.995,j/10+.25));if(j%2===0){let o=b[2];stroke([o,o.clone().addScaledVector(sd,.25).addScaledVector(d2,.1),o.clone().addScaledVector(sd,.47)],.039,j/10+.1,Math.min(.997,j/10+.31));}
   }
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(gpos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix);
  const mat=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,uniforms:{a:{value:0}},vertexShader:'varying vec2 U;void main(){U=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform float a;varying vec2 U;void main(){float r=abs(U.y),v=U.x;float born=smoothstep(-.035,.020,a-v*.137);float live=1.-smoothstep(.91+(1.-v)*.25,1.32+(1.-v)*.18,a);float aa=min(.22,fwidth(r)*.65);float sharp=1.-smoothstep(.49-aa,1.+aa,r);
 float ion=(1.-smoothstep(.009,.17,a-v*.137))*born;float glow=exp(-pow((a-.16-v*.48)/.055,2.))*.80+exp(-pow((a-.47-v*.43)/.041,2.))*.38;
 vec3 ash=mix(vec3(.005,.005,.009),vec3(.045,.036,.061),smoothstep(.34,.94,r));vec3 col=ash+vec3(.28,.080,.69)*(ion+.72*glow)*(1.-r*r)+vec3(1.0,.79,1.21)*.7*pow(1.-r,8.)*(ion+.6*glow);gl_FragColor=vec4(col,born*live*sharp*(.86-.22*v));`+endTone+'}'});
  const m=mesh(geo,mat);m.renderOrder=1;return {plume,show(dt){m.visible=dt>=-.005&&dt<1.5;mat.uniforms.a.value=dt;}};
 }
 const groundMarks=[0,1,2].map(ground);
 // A single instanced set of non-emissive chips serves both the levitating grit and the dark impact shards.
 const chips=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),std(0x595364,.22,.79),96);chips.frustumCulled=false;E.add(chips);
 const grit=Array.from({length:23},()=>({a:ran(0,ta),r:ran(.29,1.25),w:ran(.028,.073),h:ran(.70,1.08),angle:ran(0,ta)}));
 const splinters=Array.from({length:69},(_,j)=>{const i=j%3,a=ran(0,ta);return {i,a,r:ran(.6,2.1),h:ran(.7,2.65),w:ran(.018,.051),seed:ran(0,1)};});
 const dummy=new T.Object3D();function stone(n,p,w,ang,ax=1,ay=.58){dummy.position.copy(p);dummy.scale.set(w*ax,w*ay,w*.70);dummy.rotation.set(ang*.5,ang,-ang*.29);dummy.updateMatrix();chips.setMatrixAt(n,dummy.matrix);}
 // Soft additive optical diffusion, point-based only for secondary light; the outline is always mesh.
 function clouds(n,add){
  const pos=new Float32Array(n*3),u=new Float32Array(n*3),geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));geo.setAttribute('detail',new T.BufferAttribute(u,3).setUsage(T.DynamicDrawUsage));
  const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending,uniforms:{tm:{value:0}},
   vertexShader:`attribute vec3 detail;varying float A,H;void main(){A=detail.y;H=detail.z;vec4 e=modelViewMatrix*vec4(position,1.0);gl_PointSize=clamp(detail.x*980./max(2.,-e.z),1.,210.);gl_Position=projectionMatrix*e;}`,
   fragmentShader:`uniform float tm;varying float A,H;
 float hash(vec2 p){return fract(sin(dot(p,vec2(53.49,81.28)))*18514.23);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 void main(){vec2 q=gl_PointCoord*2.-1.;float r=length(q);if(r>1.)discard;`+(add?`float a=exp(-6.8*r*r)*(1.-smoothstep(.64,1.,r));vec3 c=mix(vec3(.21,.065,.77),vec3(.64,.37,1.46),H);gl_FragColor=vec4(c,a*A);`:`float h=.63*noise(q*3.+vec2(H*17.,tm*.56))+.26*noise(q*7.-vec2(tm*.32,H*12.))+.11*noise(q*13.5+H*23.);float a=(1.-smoothstep(.24,.98,r+(h-.48)*.54))*smoothstep(.26,.63,h)*A;vec3 c=mix(vec3(.025,.020,.038),vec3(.19,.17,.22),h*h);gl_FragColor=vec4(c,a);`)+endTone+'}'});
  const m=new T.Points(geo,mat);E.add(m);m.frustumCulled=false;m.renderOrder=add?6:2;
  let j=0;return {begin(t){j=0;mat.uniforms.tm.value=t;},put(p,size,alpha,h){if(alpha<.001||j>=n)return;pos.set([p.x,p.y,p.z],3*j);u.set([size,Math.min(1,alpha),h],3*j);j++;},end(){geo.setDrawRange(0,j);m.visible=!!j;geo.attributes.position.needsUpdate=geo.attributes.detail.needsUpdate=true;}};
 }
 const glowDust=clouds(187,true),smoke=clouds(85,false);
 const smokeP=Array.from({length:45},(_,j)=>{let i=j%3,g=groundMarks[i];return {i,p:g.plume[Math.floor(ran(0,g.plume.length))],seed:R(),ang:ran(0,ta),birth:ran(.10,.61),life:ran(.52,.89),sz:ran(.19,.42)};});
 // Coherent drifting columns behind the fine ash motes; normals stay in world space under orbit.
 const curls=[];
 for(let i=0;i<3;i++){
  const paths=[];for(let k=0;k<3;k++){const o=targets[i].clone().add(V(ran(-.60,.60),0,ran(-.70,.70))),a=ran(0,ta),h=ran(.88,1.65);
   const pts=Array.from({length:24},(_,j)=>{let u=j/23,r=.037+.19*u;return o.clone().add(V(u*.20+r*(Math.cos(a+u*10)-Math.cos(a)),.05+h*u,r*(Math.sin(a+u*10)-Math.sin(a))));});paths.push({pts,r:ran(.042,.074)});}
  const cm=new T.ShaderMaterial({uniforms:{tm:{value:0},age:{value:0},strength:{value:0}},transparent:true,depthWrite:false,side:T.FrontSide,
   vertexShader:`uniform float tm,age;varying float U;varying vec3 NO,W;void main(){U=uv.x;vec3 p=position;p.x+=U*age*.13+.05*sin(U*9.+tm*2.+p.z)*U;p.z+=.056*cos(U*11.-tm*2.+p.x)*U;p.y+=U*age*.22;vec4 w=modelMatrix*vec4(p,1.);W=w.xyz;NO=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`,
   fragmentShader:`uniform float strength,tm,age;varying vec3 NO,W;varying float U;void main(){float f=abs(dot(normalize(cameraPosition-W),normalize(NO))),ripple=.54+.29*sin(U*17.-tm*3.4+W.z)+.15*sin(U*47.-tm*2.);float lift=1.-smoothstep(age*.93+.07,age*.93+.30,U);float alpha=strength*lift*pow(f,1.45)*smoothstep(0.,.16,U)*(1.-smoothstep(.75,1.,U))*(.42+.58*ripple)*(.79+.21*sin(W.z*27.+W.x*21.+U*17.-tm*3.));gl_FragColor=vec4(mix(vec3(.058,.052,.082),vec3(.22,.21,.25),ripple),alpha);`+endTone+'}'});
  const m=shell(paths,1,cm);m.renderOrder=2;curls.push(m);
 }
 function atmosphere(t){
  let count=0;const gather=pulse(-.02,.045,.18,.38,t),up=s(.005,.12,t)*(1-s(.15,.31,t)),kick=s(.14,.35,t);
  for(const k of grit){const rr=k.r+kick*.17,p=start.clone().add(V(Math.cos(k.a)*rr,k.w*.33+(.125*up*k.h),Math.sin(k.a)*rr));if(gather>.001)stone(count++,p,k.w*gather,k.angle+up*.45);}
  for(const k of splinters){const dt=t-1.40-.05*k.i;if(dt<0||dt>.70)continue;const life=1-s(.36,.68,dt);let p=targets[k.i].clone().add(V(Math.cos(k.a)*(.07+dt*k.r),.22+dt*k.h-4.0*dt*dt,Math.sin(k.a)*(.07+dt*k.r)));p.y=Math.max(k.w*.36,p.y);stone(count++,p,k.w*life,dt*(7+k.seed*5)+k.a,1.60,.48);}
  chips.count=count;chips.visible=!!count;chips.instanceMatrix.needsUpdate=true;
  glowDust.begin(t);smoke.begin(t);const flash=pulse(.128,.135,.165,.224,t);
  if(flash>.001){for(let j=0;j<P.length-1;j++)for(let k=0;k<6;k++){const f=k/6,p=P[j].clone().lerp(P[j+1],f),e=Math.sin(pi*(j+f)/8);glowDust.put(p,.41+.51*e,flash*e*.11,.23+e*.48);}}
  for(let i=0;i<3;i++){
   const f=fronts[i],dt=t-(1.40+i*.05),seal=pulse(.294,.326,1.40+i*.05,1.49+i*.05,t),beat=.63+.37*Math.sin(t*8+4*Math.max(0,t-.65)**2+i)**6;
   const center=enemies[i].worldChest(),hit=dt<-.00001?0:pulse(-.009,.019,.060,.244,dt);f.group.updateWorldMatrix(true,true);const spot=f.gem.getWorldPosition(V());
   glowDust.put(spot,.75,seal*beat*.48,.57);glowDust.put(spot,1.68,hit*.56,.68);glowDust.put(spot,.42,hit*.77,.91);
   if(hit>.01)for(const j of [0,1,2,3,4,5,6]){const a=j*2.39+i,rad=.18+.50*s(-.01,.10,dt);glowDust.put(center.clone().add(V(rad*Math.cos(a),.25*Math.sin(a),rad*Math.sin(a))),.78,hit*.14,.3);}
   groundMarks[i].show(dt-.023);
   const whiff=pulse(.081,.34,.68,1.39,dt),cm=curls[i];cm.visible=whiff>.002;cm.material.uniforms.tm.value=t;cm.material.uniforms.age.value=Math.max(0,dt);cm.material.uniforms.strength.value=whiff*.42;
  }
  for(const q of smokeP){let dt=t-(1.40+.05*q.i+q.birth),f=dt/q.life;if(f<0||f>1)continue;const p=q.p.clone().add(V(.17*f+.14*f*Math.sin(5*f+q.ang),.07+f*(.52+.62*q.seed),.09*f*Math.cos(4*f+q.ang)));smoke.put(p,(q.sz+.42*f)*(.82+.25*q.seed),.35*Math.sin(pi*f)**.8,q.seed);}
  glowDust.end();smoke.end();
 }

 const twolights=[new T.PointLight(0x9a6bff,0,5,2),new T.PointLight(0x9a6bff,0,5,2)];twolights.forEach(x=>E.add(x));
 return {update(t){
 const away=s(.13,.17,t),sheathe=s(.90,1.35,t),crouch=pulse(0,.10,.13,.18,t);
 caster.root.position.copy(walk(away));caster.root.rotation.y=t<.13?Math.atan2(one.x-start.x,one.z-start.z):yaw;caster.body.visible=t<.13||t>=.17;
 caster.pose({cui:.5*crouch+.06,van:.35*crouch-.17*sheathe,y:-.10*crouch,duiP:-.45*crouch,goiP:.83*crouch,vaiP:[-.46-.48*crouch-.42*sheathe,.08,0],khuyuP:.46+.65*crouch+.25*sheathe,vaiT:[-.6,.08,0],khuyuT:.45});
 swordWork(t);
 for(let i=0;i<5;i++){const e=enemies[i],dt=t-(1.40+.05*i),hit=i<3?pulse(-.004,.071,.13,.54,dt):0;e.root.position.copy(targets[i]).addScaledVector(across,hit*.16*(i%2?-1:1));e.root.rotation.y=Math.atan2(start.x-targets[i].x,start.z-targets[i].z);e.pose({cui:-.41*hit,nghieng:(i%2?1:-1)*.20*hit,vaiP:[-.35*hit,.12+.38*hit,0],vaiT:[-.57*hit,.12+.24*hit,0]});}
 dash.amp(pulse(.128,.133,.162,.226,t));
 const residual=pulse(.168,.19,.225,.40,t);for(let h=0;h<residuals.length;h++){const m=residuals[h];m.visible=residual>.003;m.material.uniforms.age.value=s(.16,.40,t);m.material.uniforms.strength.value=residual*(h?.29:.46);}
 const gloom=pulse(.90,1.19,1.40,1.62,t);dusk.material.opacity=gloom*.369;grade=gloom;dusk.visible=!liveEnv()&&gloom>.0001;
 for(let i=0;i<3;i++){const f=fronts[i],dt=t-(1.4+i*.05),w=dt<-.00001?0:pulse(-.012,.022,.069,.262,dt);f.group.position.copy(enemies[i].worldChest());f.group.rotation.y=enemies[i].root.rotation.y;
 f.l.root.position.copy(f.gem.position);f.l.root.scale.setScalar(.90+.10*s(-.005,.065,dt));f.l.advance(.13+.90*s(-.005,.047,dt),s(.062,.242,dt),i*.82+dt*8);f.l.amp(w);
 const seal=pulse(.294,.326,1.4+i*.05,1.476+i*.05,t);
 const heartbeat=.50+.50*Math.pow((1+Math.sin(ta*(1.40*t+1.70*Math.pow(Math.max(0,t-.55),2))+.65*i))*.5,5);
 f.mark.amp(seal*(.48+.37*heartbeat));f.gem.visible=seal>.002;f.gem.scale.set(seal*(.77+.52*heartbeat),seal*(.55+.50*heartbeat),seal*(.49+.34*heartbeat));f.gem.material.emissiveIntensity=.52+1.6*heartbeat;
 }
 atmosphere(t);
 twolights[0].position.copy(t<.35?chestPt(one,.87):targets[0].clone().add(V(.09,.87,.16)));twolights[0].intensity=16*pulse(.13,.136,.17,.23,t)+22*pulse(1.40,1.426,1.476,1.637,t);
 twolights[1].position.copy(t<.35?chestPt(three,.87):targets[1].clone().lerp(targets[2],s(1.445,1.58,t)));twolights[1].position.y=.86;twolights[1].intensity=13*pulse(.13,.137,.17,.225,t)+27*pulse(1.446,1.475,1.555,1.719,t);
 },dispose(){scene.onBeforeRender=before;scene.onAfterRender=after;for(const [light,intensity] of saved)light.intensity=intensity;saved.length=0;}};
}
