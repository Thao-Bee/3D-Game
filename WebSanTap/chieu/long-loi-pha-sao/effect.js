// LONG LÔI PHÁ SAO — fictional lightning spirit, 1.25 world units per metre.
// The spirit follows one deterministic, arc-length parameterised angular path, head through tail.
export const meta={id:'long-loi-pha-sao',ten:'Long Lôi Phá Sao',nguoi:'Lục Kinh Trập',he:'Lôi',loai:'Vũ khí hiếm',giay:4,tha:2.7,bo:'dam',moTa:'Một tia thiên kiếp hóa lôi giao trong vỏ đao; chạy qua mọi địch, thu vào vỏ rồi cạch một tiếng khiến các dấu sét nổ lần nữa.',nhip:[[0,'Hở vỏ'],[.5,'Long xuất'],[1.8,'Vươn nhìn chủ'],[2.2,'Hồi vỏ'],[2.55,'Cạch · nổ lần hai'],[2.6,'Khói lắng']]};
export function createEffect({THREE:T,scene,camera,caster,enemies,seed,rng}){
 const G=new T.Group();G.name='Long Lôi Phá Sao';scene.add(G);
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),rnd=rng(seed^0x77fc2),tau=Math.PI*2,pi=Math.PI,R=(a,b)=>a+(b-a)*rnd(),sat=x=>Math.max(0,Math.min(1,x)),mix=(a,b,u)=>a+(b-a)*u,S=(a,b,x)=>{let q=sat((x-a)/(b-a));return q*q*(3-2*q)},P=(x,c,w)=>Math.exp(-Math.pow((x-c)/w,2));
 const END=`\n#include <tonemapping_fragment>
 #include <colorspace_fragment>\n`;
 const COL={pale:0xf5f0ff,mid:0x9a6bff,dark:0x3a1a8c},U={t:{value:0},amp:{value:1}};
 const mat=(c,r=.64,m=.0)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m});
 const dark=mat(0x171527,.45,.19),steel=mat(0x74728e,.31,.54),violet=mat(0x332052,.56,.12),shellM=mat(0x2a1c4b,.44,.20);
 const energyM=new T.MeshBasicMaterial({color:new T.Color(0xf5f0ff).multiplyScalar(1.03)}),purpleM=new T.MeshBasicMaterial({color:0x9a6bff}),boneM=mat(0x9988c1,.38,.22);
 const tmp=V(),tmp2=V(),pa=V(),pb=V(),axisY=V(0,1,0),axisZ=V(0,0,1),up=V(0,1,0),dir=V(),right=V(),side=V(),N=V(),B=V(),Q=V(),obj=new T.Object3D(),q=new T.Quaternion(),q2=new T.Quaternion();
 function msh(g,m,parent=G){let o=new T.Mesh(g,m);parent.add(o);return o;}
 function ellipsoid(parent,p,s,m,g=new T.IcosahedronGeometry(1,1)){let o=msh(g,m,parent);o.position.set(...p);o.scale.set(...s);return o}
 function rod(parent,a,b,r1,r2,m,sides=6){let o=msh(new T.CylinderGeometry(r2,r1,1,sides),m,parent);a=V(...a);b=V(...b);tmp.subVectors(b,a);o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(axisY,tmp.clone().normalize());o.scale.y=tmp.length();return o;}
 function facetedTube(sections,radSides=8){let p=[],idx=[];
  sections.forEach(([y,x,z,sx,sz],j)=>{for(let k=0;k<radSides;k++){let a=(k+.5)*tau/radSides;p.push(x+sx*Math.cos(a),y,z+sz*Math.sin(a));if(j>0){let i=j*radSides+k,n=j*radSides+(k+1)%radSides;idx.push(i-radSides,i,n-radSides,n-radSides,i,n)}}});
  for(let k=1;k<radSides-1;k++){let top=(sections.length-1)*radSides;idx.push(0,k,k+1,top,top+k+1,top+k)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals();return g;
 }
 // A sheath with a large jaw-shaped lip and a real angular dark opening. Its silhouette identifies this daō.
 const sheath=new T.Group();sheath.name='Vỏ đao chứa lôi giao';G.add(sheath);
 const scabbard=msh(facetedTube([[-1.64,.16,0,.025,.022],[-1.50,.115,0,.068,.046],[-1.16,.040,0,.103,.069],[-.40,.005,0,.126,.088],[-.12,0,0,.149,.101],[-.045,0,0,.150,.107]],10),dark,sheath);scabbard.castShadow=true;scabbard.receiveShadow=true;
 function band(y,sx,sz,len,color){let o=msh(facetedTube([[y-len/2,0,0,sx*.94,sz*.94],[y,0,0,sx,sz],[y+len/2,0,0,sx*.94,sz*.94]],10),color,sheath);o.castShadow=true;return o}
 band(-1.45,.083,.060,.085,steel);band(-.26,.143,.104,.075,steel);band(-.045,.184,.126,.105,steel);
 const aperture=ellipsoid(sheath,[0,.012,0],[.144,.025,.090],new T.MeshBasicMaterial({color:0x0a0616}),new T.SphereGeometry(1,12,7));
 // Two little eyes hover in the opening, with a dark pupil gap: the beast is looking out before its release.
 const eyes=[];
 const collarGeo=new T.TorusGeometry(.135,.025,5,12,Math.PI*1.42),collar=msh(collarGeo,steel,sheath);collar.rotation.x=-pi/2;collar.position.set(0,.025,.014);collar.scale.set(1.25,.89,.85);
 for(let sg of [-1,1]){
  rod(sheath,[sg*.146,-.071,.026],[sg*.192,.042,.048],.045,.025,violet);
  rod(sheath,[sg*.192,.042,.048],[sg*.19,.118,.080],.025,.006,steel,5);
  rod(sheath,[sg*.10,-1.35,.038],[sg*.12,-.61,.060],.011,.018,steel,5);
  rod(sheath,[sg*.12,-.61,.060],[sg*.145,-.19,.079],.018,.013,violet,5);
 }
 const seepM=new T.ShaderMaterial({uniforms:{power:{value:0}},vertexShader:`varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 v;uniform float power;void main(){float r=length(v);float mist=exp(-3.9*r*r)*(1.-smoothstep(.66,1.,r));float cut=exp(-pow(v.y/.12,2.))*exp(-3.*v.x*v.x);gl_FragColor=vec4(vec3(.29,.115,.88),power*(mist*.34+cut*.17));${END}}`,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
 const seep=msh(new T.PlaneGeometry(1.05,.66),seepM);seep.renderOrder=6;

 for(let x of [-.091,.091]){let eye=ellipsoid(sheath,[x,.072,.098],[.043,.030,.034],energyM,new T.SphereGeometry(1,10,7));eyes.push(eye);
  let l=ellipsoid(sheath,[x,.042,.064],[.064,.041,.039],purpleM,new T.SphereGeometry(1,10,6));eyes.push(l)}
 const sword=new T.Group();sword.name='Kinh Trập';G.add(sword);
 // Local +Y is the sword insertion axis; blade extends beneath the guard.
 const blade=msh(facetedTube([[-1.57,.17,0,.0008,.0008],[-1.25,.071,0,.050,.017],[-.69,.021,0,.068,.020],[-.12,0,0,.074,.022],[.0,0,0,.070,.021]],6),steel,sword);blade.castShadow=true;
 const ridge=msh(facetedTube([[-1.53,.17,.005,.001,.001],[-.70,.021,.020,.007,.005],[-.11,0,.021,.010,.005]],4),purpleM,sword);
 const guard=ellipsoid(sword,[0,.025,0],[.20,.050,.092],violet),grip=rod(sword,[0,.048,0],[0,.35,0],.052,.049,dark,10);ellipsoid(sword,[0,.36,0],[.067,.045,.057],steel);
 for(let i=0;i<5;i++){const ring=rod(sword,[0,.07+i*.054,0],[0,.082+i*.054,0],.056,.056,steel,8)}
 const base=caster.root.position.clone(),bases=enemies.map(e=>e.root.position.clone());
 function pose(t){const ready=S(0,.18,t)*(1-S(2.69,3.25,t)),open=S(.04,.44,t),draw=S(.48,.66,t)*(1-S(2.17,2.49,t)),clack=S(2.47,2.56,t);
  caster.pose({vaiT:[-.93*ready,.12+.33*ready,.5*ready],khuyuT:.12+.26*ready,vaiP:[-.42*ready-1.02*draw,.12+.25*ready+.22*draw,-.45*ready+.76*draw],khuyuP:.12+.57*ready-.26*draw,cui:.063*ready-.058*draw,van:-.08*ready+.14*draw,nghieng:.043*draw,cuiDau:-.045*draw});
 }
 // Keep the holding wrist stable from the opening until the return. Record the actual mouth point before designing the path.
 pose(.36);const sheathAxis=V(.35,.89,-.29).normalize(),sheathQ=new T.Quaternion().setFromUnitVectors(axisY,sheathAxis),hand0=caster.worldHand('T'),mouth=hand0.clone().addScaledVector(sheathAxis,.20).add(V(-.14,.0,.10));
 caster.pose();const flame=new T.PointLight(0x9a6bff,0,6,2),groundLight=new T.PointLight(0x9470ff,0,8,2);G.add(flame,groundLight);
 // Controlled rig: sheath is in the left hand; a small physical displacement of the blade reveals the eye-filled lip.
 const opening=V(),targetSword=V(),handGrip=V(),bladeAxis=V();
 function weapon(t){
  const ready=S(0,.18,t),draw=S(.48,.66,t)*(1-S(2.17,2.49,t)),gap=(.035+.15*S(.08,.43,t))*(1-S(.48,.61,t))+.19*S(2.42,2.49,t)*(1-S(2.50,2.55,t)),
   shake=t>=2.55?.072*Math.sin((t-2.55)*75.)*Math.exp(-(t-2.55)*4.4):0,rest=1-S(2.69,3.25,t);
  // Mouth remains fixed while spirit is out; tiny clack shake only occurs after it has entered.
  opening.copy(mouth).add(V(0,shake*.22,shake*.15));
  if(t<.18)opening.copy(caster.worldHand('T')).addScaledVector(sheathAxis,.20).add(V(-.14,.0,.10)).lerp(mouth,ready);
  if(t>2.69)opening.lerp(caster.worldHand('T').addScaledVector(sheathAxis,.20).add(V(-.14,0,.10)),1-rest);
  sheath.position.copy(opening);sheath.quaternion.copy(sheathQ).multiply(q.setFromAxisAngle(axisZ,shake));
  sheath.visible=sword.visible=t<3.998;
  eyes.forEach((o,j)=>{let k=(S(.025,.16,t)*(1-S(.48,.535,t))+.8*P(t,2.51,.050))*(1+.13*Math.sin(t*6.7));o.visible=k>.004;o.scale.set((j%2?.064:.044)*k,(j%2?.041:.031)*k,(j%2?.039:.035)*k);});
  const power=1.24*S(.035,.14,t)*(1-S(.48,.545,t))+.97*P(t,2.515,.055);seep.visible=power>.006;seep.position.copy(opening).addScaledVector(sheathAxis,.10);seep.quaternion.copy(camera.quaternion);seep.material.uniforms.power.value=power;const extracted=S(.465,.625,t)*(1-S(2.19,2.48,t));targetSword.copy(opening).addScaledVector(sheathAxis,gap+1.55*extracted);
  handGrip.copy(caster.worldHand('P'));handGrip.y+=.025;
  let blend=S(.58,.80,t)*(1-S(2.14,2.38,t));targetSword.lerp(handGrip,blend);
  bladeAxis.copy(sheathAxis).lerp(V(-.22,.87,.43).normalize(),blend).normalize();
  sword.position.copy(targetSword);sword.quaternion.setFromUnitVectors(axisY,bladeAxis).multiply(q.setFromAxisAngle(axisZ,shake*.68));sword.scale.setScalar(1);
 }
 // Choose a deterministic zig-zag route through all twelve dummies. The route is constructed in arc length, not time.
 const remaining=enemies.map((e,i)=>i),order=[],contacts=new Float64Array(enemies.length),path=[mouth.clone()],dist=[0];
 let pathLength=0;
 function push(p){const du=path.at(-1).distanceTo(p);if(du<.0001)return;pathLength+=du;path.push(p.clone());dist.push(pathLength)}
 function elbowTo(p,spacing=.95,jag=.28){
   const from=path.at(-1).clone(),delta=p.clone().sub(from),length=delta.length(),n=Math.max(1,Math.ceil(length/spacing)),ux=delta.x/Math.max(.001,Math.hypot(delta.x,delta.z)),uz=delta.z/Math.max(.001,Math.hypot(delta.x,delta.z));
   for(let k=1;k<n;k++){let f=k/n,m=from.clone().lerp(p,f),sg=k%2===0?1:-1,am=jag*(.45+.55*Math.sin(f*pi));m.x+=uz*sg*am;m.z-=ux*sg*am;m.y+=sg*.11*Math.sin(pi*f);push(m)}
   push(p);
 }
 let previous=mouth.clone(),heading=V(.1,0,-1);
 while(remaining.length){remaining.sort((i,j)=>{const a=bases[i].clone().sub(previous),b=bases[j].clone().sub(previous);let sa=a.length()*(1+.12*a.clone().normalize().dot(heading)),sb=b.length()*(1+.12*b.clone().normalize().dot(heading));return sa-sb});
  // A slight every-third deflection avoids a bland orbit around the outside edge.
  let pick=(order.length%3===1&&remaining.length>3)?1:0,i=remaining.splice(pick,1)[0],p=bases[i].clone();p.y=.82+.12*Math.sin(i*1.78);heading.subVectors(p,previous).normalize();elbowTo(p,.90,.26+.06*(i%3));order.push(i);contacts[i]=pathLength;previous.copy(p);
 }
 const runEnd=pathLength;
 // Lift toward the far edge of the arena so the 5 m dragon does not cross the player's camera.
 const crest=V(1.55,5.09,-8.25),from=path.at(-1).clone(),lift0=from.clone().lerp(crest,.28);lift0.y=1.82;const lift1=from.clone().lerp(crest,.62);lift1.y=4.12;lift1.x-=.62;
 elbowTo(lift0,.93,.19);elbowTo(lift1,.99,.32);elbowTo(crest,.94,.20);const riseEnd=pathLength;
 const turn=crest.clone().add(V(.25,-.40,1.12));elbowTo(turn,.93,.15);let back1=crest.clone().lerp(mouth,.48);back1.y=2.57;back1.x+=1.20;elbowTo(back1,1.02,.31);const back2=crest.clone().lerp(mouth,.83);back2.y=1.55;back2.x-=.30;elbowTo(back2,.84,.20);elbowTo(mouth,.66,.10);
 const END_S=pathLength,BODY=8.75;
 function along(s,out){s=Math.max(0,Math.min(END_S,s));let lo=0,hi=dist.length-1;while(hi-lo>1){let m=(lo+hi)>>1;if(dist[m]<=s)lo=m;else hi=m;}return out.copy(path[lo]).lerp(path[hi],(s-dist[lo])/Math.max(.000001,dist[hi]-dist[lo]))}
 function travel(t){if(t<=.5)return 0;if(t<1.8){let u=sat((t-.5)/1.3);return runEnd*(.88*u+.12*S(0,1,u))}if(t<2.2){return mix(runEnd,riseEnd,S(1.8,2.08,t))}return mix(riseEnd,END_S+BODY,S(2.2,2.50,t))}
 function invert(s){let a=.5,b=1.8;for(let i=0;i<24;i++){let m=.5*(a+b);if(travel(m)<s)a=m;else b=m;}return (a+b)/2}
 const hitTimes=Array.from(contacts,invert);
 // Main dragon head: faceted amethyst muzzle, dark jaw cavity, ivory violet eyebrows, horns and lightning mane.
 const head=new T.Group();head.name='Lôi giao · đầu sừng râu';G.add(head);
 // An actual tapered snout; local Z forward. Made from non-uniform octagonal sections, then rotated to Z.
 const skullGeo=facetedTube([[-.44,0,0,.255,.226],[-.23,0,.030,.347,.266],[.06,0,.025,.321,.222],[.23,0,.035,.255,.170],[.46,0,-.008,.183,.126],[.66,0,-.041,.083,.073]],8);skullGeo.rotateX(pi/2);
 const skull=msh(skullGeo,shellM,head);skull.castShadow=true;const browMat=mat(0x51428f,.37,.23);
 const crown=ellipsoid(head,[0,.204,-.12],[.21,.13,.31],browMat);
 const jaw=ellipsoid(head,[0,-.165,.22],[.247,.103,.36],dark),lower=ellipsoid(head,[0,-.227,.28],[.188,.082,.30],violet);
 for(let sg of [-1,1]){
   ellipsoid(head,[sg*.267,.105,.22],[.087,.067,.125],purpleM,new T.SphereGeometry(1,12,6));
   ellipsoid(head,[sg*.302,.110,.252],[.052,.033,.080],energyM,new T.SphereGeometry(1,10,6));
   rod(head,[sg*.235,.20,.35],[sg*.285,.25,.09],.051,.060,boneM,5);
   rod(head,[sg*.285,.25,.09],[sg*.27,.17,-.14],.060,.023,boneM,5);
   rod(head,[sg*.212,.275,-.20],[sg*.286,.52,-.38],.096,.072,boneM,6);
   rod(head,[sg*.286,.52,-.38],[sg*.345,.69,-.57],.072,.044,purpleM,6);
   rod(head,[sg*.345,.69,-.57],[sg*.295,.70,-.82],.044,.005,energyM,5);
   rod(head,[sg*.286,.52,-.38],[sg*.45,.59,-.42],.042,.005,energyM,4);
   for(let j=0;j<3;j++){let z=.38-.18*j;rod(head,[sg*.17,-.117,z],[sg*.16,-.224+.026*j,z-.024],.029,.003,boneM,5)}
   ellipsoid(head,[sg*.08,.041,.636],[.041,.035,.030],dark,new T.IcosahedronGeometry(1,0));
 }
 // Jagged dorsal crest claws through the glow. Purple dark core prevents a faceless tube.
 for(let j=0;j<6;j++){let z=.05-.13*j,x=.018*Math.sin(j*4.1),h=.28+.105*Math.sin(j*1.6);
   rod(head,[x,.19,z],[x+.05,h,z-.21],.070,.043,purpleM,5);rod(head,[x+.05,h,z-.21],[x,h+.18,z-.37],.038,.002,purpleM,5)}
 // Segmented amethyst vertebrae. One faceted dark body, a serrated spine, and three different electrical strands.
 const bodyShader=new T.ShaderMaterial({vertexShader:`varying vec3 W,N;varying vec3 v;void main(){v=position;vec4 p=modelMatrix*instanceMatrix*vec4(position,1.);W=p.xyz;mat3 m=mat3(instanceMatrix);vec3 n=normal/max(vec3(.00001),vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2])));N=normalize(mat3(modelMatrix)*m*n);gl_Position=projectionMatrix*viewMatrix*p;}`,
 fragmentShader:`varying vec3 W,N,v;uniform float t;uniform float amp;
 void main(){vec3 n=normalize(N),eye=normalize(cameraPosition-W),L=normalize(vec3(-.6,.76,.34));float fr=pow(1.-abs(dot(n,eye)),2.35),lit=.18+.82*max(0.,dot(n,L));
 float band=pow(.5+.5*sin(v.y*24.+v.x*13.+v.z*8.),7.),ridge=pow(.5+.5*sin(v.y*13.4-v.z*10.+v.x*12.),9.);
 vec3 shadow=vec3(.028,.009,.087),violet=vec3(.10,.035,.30),mid=vec3(.32,.15,1.0);
 vec3 c=mix(shadow,violet,lit)+mid*(.26*fr+.12*ridge+.035*band)*amp;gl_FragColor=vec4(c,1.);${END}}`,uniforms:U});
 const links=29,coreGeo=facetedTube([[-.53,0,0,.55,.46],[-.29,.02,0,.91,.82],[.13,0,-.065,1.0,.91],[.40,0,0,.71,.66],[.56,0,0,.20,.18]],7);
 const chunks=new T.InstancedMesh(coreGeo,bodyShader,links);chunks.name='Lôi giao · đốt sét';G.add(chunks);chunks.frustumCulled=false;
 const finGeo=new T.BufferGeometry();finGeo.setAttribute('position',new T.Float32BufferAttribute([-.24,0,-.43,.24,0,-.43,0,.03,.31,-.07,.67,.18,.06,.62,.31,0,.14,-.25],3));finGeo.setIndex([0,2,3,0,3,5,1,4,2,1,5,4,0,5,1,2,4,3,3,4,5]);finGeo.computeVertexNormals();
 const fins=new T.InstancedMesh(finGeo,mat(0x7d55d5,.32,.25),links);fins.name='Bờm sét dọc lưng';fins.frustumCulled=false;G.add(fins);
 const scaleGeo=new T.OctahedronGeometry(1),scales=new T.InstancedMesh(scaleGeo,mat(0x5137a0,.36,.36),links*2);scales.frustumCulled=false;G.add(scales);
 const headLocalZ=V(0,0,1),headForward=V(),headP=V(),tailP=V(),tmpD=V(),worldQ=new T.Quaternion();
 const visibleLinks=[];
 function crossBasis(t){right.crossVectors(up,t);if(right.lengthSq()<.0002)right.crossVectors(axisZ,t);right.normalize();side.crossVectors(t,right).normalize();}
 function widthAt(u){return (.322*(1-.68*u)+.039)*(1+.07*Math.sin(u*37.2))*Math.pow(Math.max(0,1-u),.23)+.014}
 function mouthTaper(s){return Math.max(.025,Math.min(1,S(0,.61,s),S(0,.72,END_S-s)))}
 function dragon(t,s){
  const active=t>=.50&&t<2.502;
  chunks.visible=fins.visible=scales.visible=active;head.visible=active&&s<END_S;
  visibleLinks.length=0;
  if(t<.50){
    // Only the tip of the same spirit peers out from the dark scabbard; the eyes are still visible in the gap.
    const peek=S(.14,.43,t);head.visible=peek>.004;
    if(head.visible){head.position.copy(opening).addScaledVector(sheathAxis,.12*peek).add(V(-.11*peek,.025,.09*peek));headForward.set(-.3,.82,-.3).normalize();head.quaternion.setFromUnitVectors(headLocalZ,headForward);head.scale.setScalar(.29*peek);head.updateMatrixWorld(true);}
    return;
  }
  if(!active)return;
  let hdist=Math.min(END_S,s);along(hdist,headP);along(Math.min(END_S,hdist+.16),pa);along(Math.max(0,hdist-.16),pb);headForward.subVectors(pa,pb).normalize();
  if(headForward.lengthSq()<.1)headForward.subVectors(path[1],path[0]).normalize();
  if(t>1.98&&t<2.20)headForward.lerp(tmp.subVectors(mouth,headP).normalize(),S(1.98,2.105,t)).normalize();
  if(t>2.2&&t<2.26)headForward.lerp(tmp.subVectors(mouth,headP).normalize(),1-S(2.2,2.26,t)).normalize();
  head.position.copy(headP);head.quaternion.setFromUnitVectors(headLocalZ,headForward);head.scale.setScalar(Math.max(mouthTaper(hdist)*(1.04+.17*S(.50,.56,t)),.25*(1-S(.50,.56,t))));head.updateMatrixWorld(true);
  let count=0,sc=0;const gap=(BODY-.36)/links;
  for(let i=0;i<links;i++){
    const d0=s-.36-i*gap,d1=s-.36-(i+1)*gap;if(d0<=0||d1>=END_S)continue;
    let a=Math.max(0,Math.min(END_S,d0)),b=Math.max(0,Math.min(END_S,d1));along(a,pa);along(b,pb);
    tmpD.subVectors(pa,pb);const l=tmpD.length();if(l<.003)continue;tmpD.normalize();let pos=pa.clone().lerp(pb,.5),u=(i+.5)/links,rad=widthAt(u)*mouthTaper(.5*(a+b));
    obj.position.copy(pos);obj.quaternion.setFromUnitVectors(axisY,tmpD);obj.scale.set(rad,l*1.08,rad*.87);obj.updateMatrix();chunks.setMatrixAt(count,obj.matrix);
    // Dorsal fin and angular side scales use the actual body's tangent and world up.
    crossBasis(tmpD);N.copy(side);if(N.y<0)N.negate();const tangent=tmpD.clone(),bq=new T.Matrix4().makeBasis(right,N,tangent);worldQ.setFromRotationMatrix(bq);
    obj.position.copy(pos).addScaledVector(N,rad*.70);obj.quaternion.copy(worldQ);obj.scale.set(rad*.72,rad*(1.5+.4*Math.sin(i*2.8)),l*1.30);obj.updateMatrix();fins.setMatrixAt(count,obj.matrix);
    for(let j=0;j<2;j++){let sg=j?1:-1;obj.position.copy(pos).addScaledVector(right,sg*rad*.79);obj.quaternion.copy(worldQ).multiply(q.setFromAxisAngle(axisZ,sg*.50));obj.scale.set(rad*.42,rad*.38,l*.65);obj.updateMatrix();scales.setMatrixAt(sc++,obj.matrix)}
    visibleLinks.push({i,p:pos,d:tmpD.clone(),u,rad});count++;
  }
  chunks.count=fins.count=count;scales.count=sc;chunks.instanceMatrix.needsUpdate=fins.instanceMatrix.needsUpdate=scales.instanceMatrix.needsUpdate=true;
 }
 // Real narrow polygonal electrical tubes with a soft anisotropic sleeve, not flat cloth.
 const sparkVS=`attribute vec4 sparkData;varying vec2 uvv;varying vec4 dat;varying vec3 W;
 void main(){uvv=uv;dat=sparkData;vec4 p=modelMatrix*vec4(position,1.);W=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`;
 const sparkM=new T.ShaderMaterial({vertexShader:sparkVS,fragmentShader:`varying vec2 uvv;varying vec4 dat;varying vec3 W;
 void main(){float type=dat.y;float col=dat.z;
 if(type>.5){float w=abs(uvv.y*2.-1.);float a=exp(-5.5*w*w)*(1.-smoothstep(.62,1.,w))*dat.x;
  gl_FragColor=vec4(mix(vec3(.18,.048,.48),vec3(.42,.20,.96),col),a);}
 else{float core=pow(max(0.,sin(uvv.y*3.1415926)),6.);vec3 c=mix(vec3(.23,.075,.80),vec3(.88,.80,1.23),(.16+.84*core)*col);gl_FragColor=vec4(c*dat.x,1.);}
 ${END}}`,transparent:false,depthWrite:true,side:T.DoubleSide,forceSinglePass:true});
 const sleeveM=sparkM.clone();sleeveM.transparent=true;sleeveM.depthWrite=false;sleeveM.blending=T.AdditiveBlending;
 function batch(maxSeg,m,isSleeve=false){const n=maxSeg*(isSleeve?6:6*6),p=new Float32Array(n*3),u=new Float32Array(n*2),d=new Float32Array(n*4),g=new T.BufferGeometry();
 let pos=new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage),uv=new T.BufferAttribute(u,2).setUsage(T.DynamicDrawUsage),ds=new T.BufferAttribute(d,4).setUsage(T.DynamicDrawUsage);g.setAttribute('position',pos);g.setAttribute('uv',uv);g.setAttribute('sparkData',ds);g.boundingSphere=new T.Sphere(V(0,2,0),13);
 let o=new T.Mesh(g,m);o.frustumCulled=false;G.add(o);o.renderOrder=isSleeve?5:4;return {n,p,u,d,g,o,i:0,isSleeve}}
 const arcs=batch(1350,sparkM),haze=batch(1200,sleeveM,true);
 function vtx(b,p,u,v,a,type,co){if(b.i>=b.n)return;let j=b.i++;let o=j*3,w=j*2,k=j*4;b.p[o]=p.x;b.p[o+1]=p.y;b.p[o+2]=p.z;b.u[w]=u;b.u[w+1]=v;b.d[k]=a;b.d[k+1]=type;b.d[k+2]=co;}
 const au=V(),av=V(),rc0=V(),rc1=V(),rc2=V(),rc3=V(),view=V(),edge=V();
 function line(a,b,r0,r1,intensity,color=.5,glow=.65){
  if(intensity<.01||r0+r1<.0001||a.distanceToSquared(b)<1e-8)return;
  dir.subVectors(b,a).normalize();au.crossVectors(up,dir);if(au.lengthSq()<1e-5)au.crossVectors(axisZ,dir);au.normalize();av.crossVectors(dir,au).normalize();
  for(let j=0;j<6;j++){const th=j*tau/6,tt=(j+1)*tau/6,cs=Math.cos(th),sn=Math.sin(th),cs2=Math.cos(tt),sn2=Math.sin(tt);
   rc0.copy(a).addScaledVector(au,cs*r0).addScaledVector(av,sn*r0);rc1.copy(a).addScaledVector(au,cs2*r0).addScaledVector(av,sn2*r0);rc2.copy(b).addScaledVector(au,cs*r1).addScaledVector(av,sn*r1);rc3.copy(b).addScaledVector(au,cs2*r1).addScaledVector(av,sn2*r1);
   vtx(arcs,rc0,0,0,intensity,0,color);vtx(arcs,rc1,0,1,intensity,0,color);vtx(arcs,rc2,1,0,intensity,0,color);vtx(arcs,rc1,0,1,intensity,0,color);vtx(arcs,rc3,1,1,intensity,0,color);vtx(arcs,rc2,1,0,intensity,0,color);
  }
  if(glow>0){Q.copy(a).lerp(b,.5);view.subVectors(camera.position,Q);edge.crossVectors(dir,view).normalize();const w0=r0*3.9,w1=r1*3.9;
   rc0.copy(a).addScaledVector(edge,-w0);rc1.copy(a).addScaledVector(edge,w0);rc2.copy(b).addScaledVector(edge,-w1);rc3.copy(b).addScaledVector(edge,w1);const al=intensity*glow;
   vtx(haze,rc0,0,0,al,1,color);vtx(haze,rc1,0,1,al,1,color);vtx(haze,rc2,1,0,al,1,color);vtx(haze,rc1,0,1,al,1,color);vtx(haze,rc3,1,1,al,1,color);vtx(haze,rc2,1,0,al,1,color)}
 }
 function done(b){b.g.setDrawRange(0,b.i);b.o.visible=b.i>0;for(let a of Object.values(b.g.attributes))a.needsUpdate=true;b.i=0}
 const pathBase=V(),pathDir=V(),arcP=V(),arcPrev=V(),forkA=V(),forkB=V(),forkC=V(),forkD=V();
 function arcPoint(s,u,roll,grain,t,out){
   along(s,out);along(Math.min(END_S,s+.06),pa);along(Math.max(0,s-.06),pb);pathDir.subVectors(pa,pb).normalize();crossBasis(pathDir);
   let ph=roll+u*12.9+.37*Math.sin(u*31.5+grain)+.16*Math.sin(u*96.+grain*3.);
   let r=(.86+.18*Math.sin(u*53.+grain*2.))*(widthAt(u)+.041)*mouthTaper(s);
   out.addScaledVector(right,Math.cos(ph)*r).addScaledVector(side,Math.sin(ph)*r);return out;
 }
 function bodyArcs(t,s){
   if(t<.5||t>2.50)return;
   const still=S(1.95,2.05,t)*(1-S(2.2,2.23,t)),strength=(1.-.48*still),n=72,grainTime=Math.floor((t-Math.max(0,Math.min(.14,t-2.06)))*60);
   // kinks are angular polyline segments; near and far strands occupy three independent directions about the dark vertebrae.
   for(let j=0;j<3;j++){let has=false,prevRad=0;
     for(let k=0;k<=n;k++){let u=k/n,at=s-.23-u*(BODY-.23);if(at<=0||at>=END_S){has=false;continue}
      const rd=(.040+.016*Math.sin(u*53.+j))*(1.-.70*u)*mouthTaper(at),roll=j*tau/3+.19*Math.sin(grainTime*.32+j);
      arcPoint(at,u,roll,j*1.77,grainTime,arcP);
      if(has){let flick=.84+.16*Math.sin(k*4.2+j*3.71+grainTime*.81);
       line(arcPrev,arcP,prevRad,rd,strength*flick,j===0?.94:j===1?.61:.31,.78);
      }
      if(k%6===0&&k>2&&k<n-3&&has){let a=j*tau/3+u*12.9;crossBasis(pathDir);forkA.copy(arcP).addScaledVector(right,Math.cos(a)*(.18+.14*Math.sin(k*2.1))).addScaledVector(side,Math.sin(a)*.23);forkA.addScaledVector(pathDir,-.12);
       forkB.copy(forkA).addScaledVector(pathDir,-.22).addScaledVector(side,.13*Math.sin(k));forkC.copy(forkB).addScaledVector(right,.13*Math.sin(k*4.7)).addScaledVector(side,.12);line(arcP,forkA,rd*.65,rd*.44,strength*.89,.77);line(forkA,forkB,rd*.44,rd*.20,strength*.81,.53);line(forkB,forkC,rd*.2,.003,strength*.66,.41);}
      arcPrev.copy(arcP);prevRad=rd;has=true;
     }
   }
   if(head.visible){head.updateMatrixWorld(true);
    for(let j=0;j<2;j++){let sg=j?1:-1;let a=head.localToWorld(V(sg*.15,.045,.54)),b=head.localToWorld(V(sg*.56,.11,.38)),c=head.localToWorld(V(sg*.72,.27,.02)),e=head.localToWorld(V(sg*.84,.43,-.40));line(a,b,.034,.023,strength,.92);line(b,c,.023,.016,strength,.87);line(c,e,.016,.003,strength,.52);}
    for(let j=0;j<7;j++){let a=j*tau/7,sg=Math.sign(Math.sin(a)),p=head.localToWorld(V(.17*Math.sin(a),.17+.17*Math.cos(a),-.32)),m=head.localToWorld(V(Math.sin(a)*.43,.28+Math.cos(a)*.25,-.69)),tip=head.localToWorld(V(Math.sin(a)*(.50+.14*Math.sin(grainTime+j)),.34+Math.cos(a)*.39,-.95-.14*Math.sin(a*3.)));
     line(p,m,.048,.032,strength,.96);line(m,tip,.032,.004,strength,.50)}
   }
 }
 // Aperture crack and the short "clack": the beast's emitted electricity is confined to the actual mouth.
 function sheathSparks(t){let charge=S(0,.13,t)*(1-S(.46,.53,t)),gulp=S(2.30,2.40,t)*(1-S(2.50,2.56,t)),clack=P(t,2.55,.035),energy=.76*charge+.85*gulp+.68*clack+.22*(t>2.55?Math.exp(-(t-2.55)*4.1):0);if(energy<.006)return;
  for(let j=0;j<7;j++){let a=j*tau/7+Math.sin(t*19+j)*.35,len=(.21+.18*gulp+.24*clack)*(.65+.35*Math.sin(j*1.7)**2);
   forkA.copy(opening).add(V(Math.sin(a)*.08,.022,Math.cos(a)*.08));forkB.copy(forkA).add(V(Math.sin(a)*len*.55,len*.43,Math.cos(a)*len*.55));forkC.copy(forkB).add(V(Math.sin(a+.6)*len*.64,-len*.15,Math.cos(a+.6)*len*.64));
   line(forkA,forkB,.017,.011,energy,.90,.78);line(forkB,forkC,.011,.003,energy,.58,.67);}
 }
 // The route is etched onto the soil exactly where it passed. A dark fissure precedes its second ignition.
 const fp=[],fu=[],fa=[],fi=[];
 function floorStrip(a,b,width,tHit,k){const f=V(b.x-a.x,0,b.z-a.z).normalize(),w=V(-f.z,0,f.x);let o=fp.length/3;
  for(let j=0;j<=9;j++){let u=j/9,p=a.clone().lerp(b,u);let wd=width*(.47+.53*Math.sin(pi*u)**.61),fr=.017*Math.sin(u*17.3+k*2.1);
   for(let z=0;z<3;z++){let q=(z-1)*wd+fr;fp.push(p.x+w.x*q,.013+(k%7)*.00065,p.z+w.z*q);fu.push(u,z/2);fa.push(tHit,k);
    let n=o+j*3+z;if(j<9&&z<2)fi.push(n,n+1,n+3,n+1,n+4,n+3)}
  }
 }
 for(let i=1;i<path.length&&dist[i]<=runEnd+.0001;i++){
  const a=path[i-1],b=path[i],time=invert((dist[i-1]+dist[i])*.5);floorStrip(a,b,.15+.06*Math.sin(i*2.1)**2,time,i);
  if(i%2===0){let d=b.clone().sub(a),n=V(-d.z,0,d.x).normalize(),p=a.clone().lerp(b,.51),s=R(.22,.54),sg=i%4===0?1:-1,q=p.clone().addScaledVector(n,sg*s).addScaledVector(d,.24);floorStrip(p,q,.049,time,i+128);
   let r=q.clone().addScaledVector(n,sg*.19).addScaledVector(d,.29);floorStrip(q,r,.031,time,i+259);}
 }
 const fg=new T.BufferGeometry();fg.setAttribute('position',new T.Float32BufferAttribute(fp,3));fg.setAttribute('uv',new T.Float32BufferAttribute(fu,2));fg.setAttribute('clockRank',new T.Float32BufferAttribute(fa,2));fg.setIndex(fi);
 const fm=new T.ShaderMaterial({uniforms:U,vertexShader:`attribute vec2 clockRank;varying vec2 v,dat;void main(){v=uv;dat=clockRank;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform float t;varying vec2 v,dat;void main(){
 float a=t-dat.x,appear=smoothstep(-.035,.045,a),dt=t-2.55;
 float flash=exp(-pow((a-.018)/.061,2.)),re=exp(-pow((dt-.030)/.095,2.))*smoothstep(-.015,.02,dt);
 float late=1.-smoothstep(3.62,4.,t),w=abs(v.y*2.-1.),edge=(.45+.55*pow(max(0.,sin(v.x*3.14159)),.30));
 float crack=exp(-pow(w/.14,2.)),burn=(1.-smoothstep(.39,1.,w));
 float ragged=.71+.29*sin(v.x*39.+dat.y*2.1+sin(v.x*21.+dat.y)*2.3);
 vec3 col=mix(vec3(.012,.008,.023),vec3(.047,.017,.125),.25*crack+.27*ragged);
 col+=vec3(.36,.155,1.12)*(flash*.82+1.08*re)*crack+vec3(.085,.035,.23)*re*burn;
 gl_FragColor=vec4(col,edge*appear*late*(burn*.80+.16*crack));${END}}`,transparent:true,depthWrite:false,side:T.DoubleSide});
 const trace=msh(fg,fm);trace.renderOrder=0;trace.name='Đường sét đã đi và dấu cháy';
 // The same twelve targets are hit twice; first the passing head, then the stored thunder at the click.
 const impactSeeds=Array.from({length:enemies.length},(_,i)=>Array.from({length:7},(_,j)=>({phi:R(0,tau),len:R(.4,1.25),h:R(1.40,2.55),v:R(.30,.78),ph:R(0,tau),age:R(0,.045)})));
 function strikeBolts(t){
  enemies.forEach((e,i)=>{const origin=bases[i],first=t-hitTimes[i],second=t-(2.55+.019*(order.indexOf(i)%3)),one=first>=-.02&&first<.20,twice=second>=0&&second<.30;
   if(!one&&!twice)return;let age=twice?second:first,strength=twice?(S(-.001,.026,age)*(1-S(.10,.30,age))):.72*(S(-.025,.023,age)*(1-S(.065,.215,age)));
   if(strength<.005)return;let list=impactSeeds[i],num=twice?7:3;
   for(let j=0;j<num;j++){let z=list[j],a=z.ph+.075*Math.sin((Math.floor(t*60)*1.1+j)),len=z.len*(twice?1.15:.64),h=z.h*(twice?1:.68),sx=Math.cos(a),sz=Math.sin(a);
    forkA.set(origin.x+.12*sx,.13,origin.z+.12*sz);forkB.set(origin.x+.42*len*sx,.46*h,origin.z+.42*len*sz);
    forkC.set(origin.x+.20*len*sx+.15*sz,.69*h,origin.z+.20*len*sz-.15*sx);forkD.set(origin.x+.72*len*sx,h,origin.z+.72*len*sz);
    const rr=(twice?.051:.031)*(.67+.33*z.v)*strength;
    line(forkA,forkB,rr,rr*.87,strength,twice?.98:.76,.88);line(forkB,forkC,rr*.87,rr*.63,strength,.92,.76);line(forkC,forkD,rr*.63,.003,strength,.80,.69);
    if(j%2===0){let end=forkC.clone().add(V(sx*.42+.23*sz,-.21,sz*.42-.23*sx));line(forkC,end,rr*.53,.004,strength*.73,.58,.65)}
   }
  })
  // Ground crawler branches spark at the same click, joining the marked path rather than drawing another spell circle.
  let age=t-2.55,fade=S(0,.03,age)*(1-S(.13,.27,age));if(fade>.002){for(let j=1;j<path.length&&dist[j]<=runEnd+.0001;j+=2){let a=path[j-1],b=path[j];
    forkA.set(a.x,.045,a.z);forkB.copy(a).lerp(b,.57);forkB.y=.10+.08*Math.sin(j*3.1)**2;forkC.set(b.x,.045,b.z);line(forkA,forkB,.024,.039,fade,.68,.68);line(forkB,forkC,.039,.005,fade,.73,.62);
  }}
 }
 const n=1400,p=new Float32Array(n*3),d=new Float32Array(n*4),cg=new T.BufferGeometry();
 cg.setAttribute('position',new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage));cg.setAttribute('dat',new T.BufferAttribute(d,4).setUsage(T.DynamicDrawUsage));cg.boundingSphere=new T.Sphere(V(0,3,0),15);
 const smokePoints=new T.Points(cg,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.NormalBlending,vertexShader:`attribute vec4 dat;varying vec4 a;void main(){a=dat;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(a.x*1020./max(1.,-p.z),1.,128.);}`,
 fragmentShader:`varying vec4 a;
 float h(vec2 p){return fract(sin(dot(p,vec2(127.1,71.9)))*43758.54);}
 float noise(vec2 p){vec2 q=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(q),h(q+vec2(1,0)),f.x),mix(h(q+vec2(0,1)),h(q+1.),f.x),f.y);}
 void main(){vec2 q=gl_PointCoord*2.-1.;float r=length(q),n=.65*noise(q*3.9+a.w)+.25*noise(q*8.1-a.w)+.10*noise(q*18.);
 float mask=(1.-smoothstep(.27,1.,r+(n-.5)*.36))*(1.-smoothstep(.73,1.,r));vec3 c;
 if(a.z<.5){ c=mix(vec3(.016,.012,.031),vec3(.093,.043,.20),pow(n,1.65));}
 else{c=mix(vec3(.15,.06,.47),vec3(.62,.46,1.08),clamp(a.z-.65,0.,1.));mask=exp(-7.2*r*r)+.26*exp(-2.9*r*r);mask*=1.-smoothstep(.72,1.,r);}
 gl_FragColor=vec4(c,mask*a.y);${END}}`}));
 smokePoints.name='Hơi thiên kiếp và tàn sét';smokePoints.frustumCulled=false;smokePoints.renderOrder=6;G.add(smokePoints);
 const seedsP=Array.from({length:900},(_,i)=>({i,a:R(0,tau),b:R(0,1),c:R(0,1),e:R(0,1),ph:R(0,5),u:R(0,1),idx:Math.floor(R(0,enemies.length)),pathIdx:Math.floor(R(1,Math.max(2,dist.findIndex(x=>x>runEnd))))}));
 let cursor=0;
 function point(pos,size,opacity,kind,phase){if(cursor>=n||opacity<.004)return;p.set([pos.x,pos.y,pos.z],cursor*3);d.set([size,opacity,kind,phase],cursor*4);cursor++;}
 function atmosphere(t,s){
  cursor=0;
  // Smoky violet mass embraces the segmented dark body and the electric spines.
  for(let i=0;i<visibleLinks.length;i++){const v=visibleLinks[i],life=.8+.2*Math.sin(v.i*2.6);for(let j=0;j<3;j++){let z=seedsP[(v.i*3+j)%seedsP.length],a=z.a+.14*t,rad=v.rad*(.65+.75*z.b),pos=v.p.clone().add(V(Math.cos(a)*rad,(z.c-.45)*rad,Math.sin(a)*rad));
   point(pos,v.rad*(2.9+1.3*z.e),.25*(.65+.35*life),0,z.ph+t*.18);if(j===1)point(pos,v.rad*.62,.35*(.66+.34*Math.sin(t*27.+v.i)**2),1.4,z.ph)}
  }
  for(let i=0;i<seedsP.length;i++){
   const z=seedsP[i],e=z.idx,hit=hitTimes[e],age=t-hit,burst=t-(2.55+.021*(e%3));
   const second=i>=430,local=second?burst:age,life=second?.30+.49*z.b:.18+.21*z.b;
   if(i<700&&local>=0&&local<life){
    let src=bases[e],v=(.45+.91*z.c)*(second?1.3:.64),rr=.07+v*local,yy=.55+z.e*.32+local*(1.82+1.68*z.b)-3.1*local*local,pos=V(src.x+Math.sin(z.a)*rr,Math.max(.03,yy),src.z+Math.cos(z.a)*rr);
    point(pos,.025+.051*z.u,Math.pow(1-local/life,1.55)*.88,1.2+.49*z.e,z.ph);
   }
   if(i>=280){const src=path[Math.min(path.length-1,z.pathIdx)],born=(second?2.57:invert(dist[z.pathIdx]))+.10+.15*z.e,x=t-born,span=second?1.35:.58+.35*z.b;if(x<0||x>span)continue;
    let pos=V(src.x+.13*Math.sin(z.a)+.34*x*Math.sin(z.a+x),Math.max(.08,.11+x*(.35+.62*z.u)),src.z+.17*Math.cos(z.a)+.25*x*Math.cos(z.a+x));
    let a=S(0,.08,x)*(1-S(span*.30,span,x));point(pos,(.24+.32*z.b)*(.66+.66*x),a*(second?.36:.24),0,z.ph+x*.81);
   }
  }
  cg.setDrawRange(0,cursor);smokePoints.visible=cursor>0;cg.attributes.position.needsUpdate=cg.attributes.dat.needsUpdate=true;
 }
 // Small dark violet illumination pools beneath the struck figures, with a brief restrained edge flash.
 const padG=new T.PlaneGeometry(2,2);padG.rotateX(-pi/2);
 const pads=[];
 for(let i=0;i<enemies.length;i++){let um={power:{value:0},phase:{value:i*.13}},m=new T.ShaderMaterial({uniforms:um,vertexShader:`varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 v;uniform float power,phase;void main(){float r=length(v);float n=atan(v.y,v.x);float bolt=pow(max(0.,sin(n*5.+r*12.+phase)),7.)*(1.-smoothstep(.64,1.,r));float a=exp(-5.3*r*r)*.47+bolt*.16;gl_FragColor=vec4(vec3(.30,.11,.90),a*power*(1.-smoothstep(.72,1.,r)));${END}}`,transparent:true,depthWrite:false,blending:T.AdditiveBlending});let o=msh(padG,m);o.position.copy(bases[i]);o.position.y=.025+i*.00022;o.scale.setScalar(.95);o.renderOrder=1;pads.push(o)}
 function hits(t){enemies.forEach((e,i)=>{let a=t-hitTimes[i],b=t-2.55,one=S(-.015,.075,a)*(1-S(.17,.36,a)),two=S(0,.08,b)*(1-S(.31,.72,b)),sg=Math.sin(i*3.7),r=one*.35+two*.52;
   e.root.position.copy(bases[i]).add(V(sg*.10*r,.035*two,Math.cos(i*1.9)*.11*r));e.pose({cui:-.18*one-.31*two,nghieng:.13*sg*one+.17*sg*two,cuiDau:-.11*two,vaiP:[-.17*one-.30*two,.12+.15*one+.30*two,0],vaiT:[-.07*one-.34*two,.12+.12*one+.25*two,0],khuyuP:.12+.19*two,khuyuT:.12+.20*two});
   const pow=.63*P(t,hitTimes[i]+.028,.064)+.93*P(t,2.587,.095);let pad=pads[i];pad.visible=pow>.005;pad.material.uniforms.power.value=pow;
 }) }
 function lighting(t,s){
  const show=t>=.5&&t<2.49,still=S(1.94,2.06,t)*(1-S(2.2,2.3,t)),clack=P(t,2.575,.051);
  along(Math.min(s,END_S),tmp);tmp.y+=.35;
  flame.position.copy(show?tmp:opening);flame.intensity=show?(4.8+1.8*S(.5,.59,t))*(1.-.65*still)*(1-S(2.44,2.50,t)):3.05*S(.03,.28,t)*(1-S(.43,.51,t))+.68*P(t,2.55,.055);
  groundLight.position.copy(show?tmp:V(.15,1.7,-.1));groundLight.position.y=show?Math.max(.58,Math.min(2.5,tmp.y-.26)):1.82;groundLight.intensity=(show?1.85*(1-.73*still):0)+14.5*clack;
 }
 function stop(){G.children.forEach(o=>{if(!o.isLight)o.visible=false});flame.intensity=groundLight.intensity=0;caster.pose();enemies.forEach((e,i)=>{e.root.position.copy(bases[i]);e.pose()})}
 return {update(t){if(t>=3.998){stop();return}
   U.t.value=t;U.amp.value=1.-.50*S(1.92,2.07,t)*(1-S(2.2,2.27,t));
   pose(t);weapon(t);const s=travel(t);dragon(t,s);bodyArcs(t,s);sheathSparks(t);strikeBolts(t);done(arcs);done(haze);trace.visible=t>.50&&t<4.;atmosphere(t,s);hits(t);lighting(t,s)
 },dispose(){stop();scene.remove(G);const owned=new Set();G.traverse(o=>{if(o.geometry)owned.add(o.geometry);if(o.material)owned.add(o.material);if(o.isInstancedMesh||o.isLight)o.dispose?.()});owned.forEach(o=>o.dispose())}}
}
