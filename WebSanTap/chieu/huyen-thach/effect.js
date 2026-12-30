// Huyền Thạch · geomancy, not pyromancy. All transforms are sampled absolutely.
export const meta={id:'huyen-thach',ten:'Huyền Thạch',nguoi:'Thạch Trấn Nhạc',he:'Thổ',loai:'Chiêu E',giay:5.05,tha:1.77,bo:'don',camera:{pos:[7.8,5.8,9.5],look:[0,2.92,0],fov:56.5},moTa:'Một ngọn núi vừa rời khỏi mặt đất. Trong chớp mắt trước khi rơi, cả bụi cũng nín thở.',nhip:[[0,'Bấu đất'],[.33,'Treo sơn'],[1.30,'Khựng'],[1.42,'Trụy'],[1.50,'Địa chấn'],[3.84,'Rã vụn']]};
export function createEffect({THREE:T,scene,camera,caster,enemies,seed,rng}){
 const G=new T.Group();G.name='Huyền Thạch';scene.add(G);
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),C=n=>new T.Color(n), TAU=2*Math.PI;
 const rand=rng(seed^0x5b33a5), rr=(a,b)=>a+(b-a)*rand(),cl=x=>Math.max(0,Math.min(1,x)),S=(a,b,t)=>{let x=cl((t-a)/(b-a));return x*x*(3-2*x)},L=(a,b,f)=>a+(b-a)*f;
 const rockGroup=new T.Group();G.add(rockGroup);
 const enemy=enemies[0],home=enemy.root.position.clone(),material=new T.MeshStandardMaterial({color:0xffffff,roughness:.96,vertexColors:true});
 const localUp=V(0,1,0),tmp=new T.Object3D();
 // Clip convex polygon-cell faces with half-spaces. Shared break planes interlock
 // exactly instead of nesting an unrelated collection of random low-poly spheres.
 function clip(faces,n,d,kind){
   const result=[],border=[], eps=1e-5;
   for(const f of faces){let vs=f.v,l=vs.length,seg=[];for(let j=0;j<l;j++){let a=vs[j],b=vs[(j+1)%l],da=n.dot(a)-d,db=n.dot(b)-d;if(da<=eps)seg.push(a);if((da>eps)!=(db>eps)){let p=a.clone().lerp(b,da/(da-db));seg.push(p);if(!border.some(q=>q.distanceToSquared(p)<1e-9))border.push(p);}}
    if(seg.length>=3)result.push({v:seg,k:f.k});}
   if(border.length>=3){let mid=border.reduce((a,p)=>a.add(p),V()).divideScalar(border.length),u=n.clone().cross(Math.abs(n.y)>.8?V(1,0,0):localUp).normalize(),v=n.clone().cross(u).normalize();border.sort((a,b)=>Math.atan2(a.clone().sub(mid).dot(v),a.clone().sub(mid).dot(u))-Math.atan2(b.clone().sub(mid).dot(v),b.clone().sub(mid).dot(u)));result.push({v:border,k:kind});}
   return result;
 }
 const box=[];for(let axis=0;axis<3;axis++)for(let side of [-1,1]){let n=V();n.setComponent(axis,side);let u=n.clone().cross(axis===1?V(1,0,0):localUp).normalize(),v=n.clone().cross(u),mid=n.clone().multiplyScalar(5);box.push({k:0,v:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>mid.clone().addScaledVector(u,x*5).addScaledVector(v,y*5))});}
 let hull=box;
 for(const [x,y,z,d] of [[1,.10,.11,1.84],[-1,.24,.28,1.81],[.14,.08,1,1.47],[-.20,-.05,-1,1.50],[.1,1,-.31,1.38],[.18,-1,.14,1.29],[.70,.72,.28,1.80],[-.81,.60,-.21,1.78],[-.67,-.38,.64,1.72],[.49,-.62,.61,1.55],[.58,.12,-.80,1.82],[-.58,.37,.72,1.74],[.21,.68,.68,1.62],[.12,-.72,-.68,1.73]]){const n=V(x,y,z).normalize();hull=clip(hull,n,d,0);}
 const sites=[[-1.30,.42,.34],[-.64,.90,-.56],[.25,.90,.55],[1.32,.69,.02],[-1.38,-.60,-.38],[-.45,-.28,.93],[.32,-.73,.70],[1.24,-.56,.47],[-.45,.14,-1.02],[.56,-.56,-1.10],[.67,.51,-.62],[-.36,-1.0,-.17],[.18,.16,.02]].map(p=>V(...p));
 const chunks=[];
 for(let i=0;i<sites.length;i++){
   let cell=hull;for(let j=0;j<sites.length;j++)if(i!==j){const n=sites[j].clone().sub(sites[i]).normalize(),mid=sites[i].clone().lerp(sites[j],.5);cell=clip(cell,n,mid.dot(n),1);}
   let mid=cell.flatMap(f=>f.v).reduce((a,v)=>a.add(v),V()).divideScalar(cell.reduce((a,f)=>a+f.v.length,0)),pos=[],colors=[],stone=[],kinds=[],bary=[];
   // Fan from face centroid: the perimeter coordinate is continuous across a
   // planar face, so mineral fillets don't trace internal triangulation edges.
   for(const f of cell){let shade=rr(.87,1.10)*(f.k?.64:1),cen=f.v.reduce((a,p)=>a.add(p),V()).divideScalar(f.v.length);
    for(let j=0;j<f.v.length;j++){let A=f.v[j],B=f.v[(j+1)%f.v.length],D=B.clone().sub(A),dist=cen.clone().sub(A).cross(D).length()/Math.max(.001,D.length()); 
     for(const [p,edge] of [[cen,dist],[A,0],[B,0]]){pos.push(p.x-mid.x,p.y-mid.y,p.z-mid.z);stone.push(...p.toArray());colors.push(shade,shade,shade);kinds.push(f.k);bary.push(edge);}}}
   let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setAttribute('geology',new T.Float32BufferAttribute(stone,3));geo.setAttribute('brokenFace',new T.Float32BufferAttribute(kinds,1));geo.setAttribute('edgeDist',new T.Float32BufferAttribute(bary,1));geo.computeVertexNormals();
   let m=new T.Mesh(geo,material);m.castShadow=m.receiveShadow=true;rockGroup.add(m);
   let a=(i*2.399+.4),r=rr(1.4,3.05);chunks.push({m,mid,from:V(Math.cos(a)*r,rr(-.88,-.48),Math.sin(a)*r),a,delay:rr(.069,.143),lift:rr(.1,.55),off:rr(0,.38),roll:rr(-.65,.65),dir:V(Math.cos(a),0,Math.sin(a))});
 }
 const noise=`
 float ih(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
 float ino(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(ih(i),ih(i+vec3(1,0,0)),f.x),mix(ih(i+vec3(0,1,0)),ih(i+vec3(1,1,0)),f.x),f.y),mix(mix(ih(i+vec3(0,0,1)),ih(i+vec3(1,0,1)),f.x),mix(ih(i+vec3(0,1,1)),ih(i+vec3(1)),f.x),f.y),f.z);}
 float ridged(vec3 p){return .58*ino(p)+.28*ino(p*2.11+3.7)+.14*ino(p*4.29+11.2);}
 `,end=`
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 `,strataT={value:0};
 material.onBeforeCompile=sh=>{
 sh.uniforms.strataTime=strataT;
 sh.vertexShader=sh.vertexShader.replace('#include <common>',`#include <common>
 attribute vec3 geology;attribute float brokenFace,edgeDist;varying vec3 vStone;varying float vFace,vEdge;`).replace('#include <begin_vertex>',`#include <begin_vertex>
 vStone=geology;vFace=brokenFace;vEdge=edgeDist;`);
 sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 vec3 ds=dFdx(-vViewPosition),dt=dFdy(-vViewPosition);vec3 r1=cross(dt,normal),r2=cross(normal,ds);float detN=dot(ds,r1);
 float hrock=.021*(.68*ridged(g*4.6)+.075*small+.12*ridge+.08*seam);vec3 grad=sign(detN)*(dFdx(hrock)*r1+dFdy(hrock)*r2);normal=normalize(max(.00000002,abs(detN))*normal-grad);
 `).replace('#include <common>',`#include <common>
 varying vec3 vStone;varying float vFace,vEdge;uniform float strataTime;
 ${noise}
 float layers(vec3 p){return (p.y+.22*p.x-.10*p.z)*2.35+1.62*ridged(p*1.3)+.18*ino(p*4.9);}
 `).replace('#include <color_fragment>',`#include <color_fragment>
 vec3 g=vStone;float coarse=ridged(g*2.1+1.);float band=layers(g);float small=ino(g*22.4);
 float ridge=sin(band*6.2832+coarse*1.7);
 float patina=smoothstep(.17,.83,coarse*.90+.17*small+.070*ridge+.115);
 vec3 sediment=mix(vec3(.059,.032,.020),vec3(.466,.249,.087),patina);
 float seam=1.-smoothstep(.015,.050+fwidth(band),abs(fract(band*.56+.26*coarse)-.5));
 float foli=1.-smoothstep(.018,.12+fwidth(band),abs(fract(band*1.71+.15*ino(g*5.))-.5));
 float edge=(1.-smoothstep(.0,.09,vEdge));
 sediment*=.88+.12*small+.14*ridged(g*10.);sediment=mix(sediment,vec3(.32,.218,.109),foli*.12);
 sediment=mix(sediment,vec3(.56,.43,.24),seam*.25);
 diffuseColor.rgb*=sediment*(.91+.1*edge)*(1.-vFace*.22);
 `).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 float vein=(1.-smoothstep(.006,.032,vEdge))*smoothstep(.47,.64,coarse+.09*sin(g.x*6.+g.y*4.-strataTime*3.2));
 float charge=smoothstep(.16,.36,strataTime)*(1.-smoothstep(1.19,1.30,strataTime));
 totalEmissiveRadiance+=vec3(.60,.438,.21)*vein*charge*.39;
 `);};
 const qg=new T.PlaneGeometry(2,2),uvVS='varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
 function groundLayer(fs,order){const u={k:{value:0},t:{value:0}},m=new T.ShaderMaterial({uniforms:u,vertexShader:uvVS,fragmentShader:'uniform float k,t;varying vec2 q;'+noise+'void main(){'+fs+end+'}',transparent:true,depthWrite:false});const o=new T.Mesh(qg,m);o.rotation.x=-Math.PI/2;o.renderOrder=order;G.add(o);return o;}
 const warning=groundLayer(`float r=length(q),n=ino(vec3(q*19.,0.));float a=(1.-smoothstep(.46,.975,r+(n-.5)*.015))*.86+(1.-smoothstep(.80,1.,r))*.12;gl_FragColor=vec4(.009,.006,.005,k*a);`,1);warning.position.y=.018;
 const basin=groundLayer(`float a=atan(q.y,q.x),r=length(q);float rad=r*(1.+.07*sin(a*5.+.4)+.08*sin(a*8.-.9));float n=ridged(vec3(q*11.,.4));float depth=1.-smoothstep(.65,.96,rad+n*.055);float ledge=exp(-pow((rad-.81-n*.032)/.037,2.));vec3 col=mix(vec3(.010,.008,.007),vec3(.093,.062,.041),n*n)+vec3(.059,.041,.023)*ledge;gl_FragColor=vec4(col,k*depth);`,2);basin.position.y=.022;
 const earthGlow=new T.PointLight(0xe8c98f,0,8,2);G.add(earthGlow);
 function geologyFloor(t){
  const warningFade=S(.06,.37,t)*(1-S(1.48,1.68,t));
  warning.visible=warningFade>.001;warning.scale.setScalar(L(2.70,1.63,S(.33,1.30,t)));warning.material.uniforms.k.value=.88*warningFade;
  const basinFade=S(1.45,1.55,t)*(1-S(3.66,4.98,t));basin.visible=basinFade>.001;basin.scale.setScalar(L(1.25,2.60,S(1.48,1.66,t)));basin.material.uniforms.k.value=basinFade;
  earthGlow.position.set(-.4,t<1.48?4.1:1.12,.58);earthGlow.intensity=.52*S(.16,.36,t)*(1-S(1.17,1.30,t))+.85*S(1.48,1.515,t)*(1-S(1.535,1.68,t));
 }
 // Hinged slices of the original arena paving. The lip exposes a warm, dark
 // earthen cross section; the top remains cool and is keyed to the arena.
 function slabGeo(variant){
  let shape=[[[.38,.12],[.56,-.46],[.09,-1.07],[-.57,-.94],[-.48,.16]],[[.45,.14],[.36,-.63],[-.18,-1.09],[-.57,-.89],[-.50,.09]],[[.26,.20],[.58,-.15],[.42,-.82],[-.42,-1.03],[-.52,-.37],[-.38,.11]],[[.32,.19],[.59,-.69],[-.35,-1.14],[-.51,.08]]][variant%4];let top=shape.map(([x,z])=>V(x+rr(-.085,.085),rr(.0,.026),z+rr(-.07,.07)));
  const pos=[],col=[];
  function tr(a,b,c,hex,bright=1){let v=C(hex).multiplyScalar(bright);for(const p of [a,b,c]){pos.push(...p.toArray());col.push(...v.toArray());}}
  let up=V(0,.018,-.39),low=top.map(p=>V(p.x*.82,p.y-.135-rr(.015,.095),p.z+.05));
  for(let j=0;j<top.length;j++){let n=(j+1)%top.length,p=top[j],q=top[n];tr(up,p,q,0x47494c,rr(.95,1.05));tr(p,low[j],q,0x735a43,rr(.65,1.06));tr(low[j],low[n],q,0x634b37,rr(.76,1.12));}
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();return g;
 }
 const slabMat=new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide}),slices=[],instances=[];
 for(let row=0;row<3;row++){let n=[10,14,19][row];for(let i=0;i<n;i++){if((row===2&&[2,8,14].includes(i))||(row===1&&i===8))continue;let a=(i+rand()*.65)*TAU/n+row*.38,r=[1.62,2.86,4.38][row]+rr(-.32,.35),l=rr(.68,1.38)*(row===2?.85:1.12),w=TAU*r/n*rr(.49,1.06);slices.push({row,a,r,l,w,delay:1.491+Math.max(0,r-1.52)*.055+rr(-.010,.015),amp:rr(.56,1.03)*(1-.13*row),yaw:a+rr(-.37,.37),idx:i%4,tilt:rr(-.17,.17),ret:rr(3.67,4.13)});}}
 for(let i=0;i<4;i++){instances[i]=new T.InstancedMesh(slabGeo(i),slabMat,slices.filter(o=>o.idx===i).length);instances[i].castShadow=instances[i].receiveShadow=true;instances[i].frustumCulled=false;G.add(instances[i]);}
 // Scraped stone on the upturned paving, driven by each visible face in
 // world position. Instances do not repeat the same painted blotch.
 slabMat.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <common>',`#include <common>
 varying vec3 vPave;
 `).replace('#include <begin_vertex>',`#include <begin_vertex>
 vPave=(instanceMatrix*vec4(position,1.)).xyz;`);sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
 varying vec3 vPave;
 ${noise}
 `).replace('#include <color_fragment>',`#include <color_fragment>
 float gritN=ino(vPave*36.);float scuff=ridged(vPave*vec3(1.8,5.2,3.4));
 diffuseColor.rgb*=.72+.39*scuff+.13*gritN;`);};
 // Planar jagged fractures with one very narrow edge catching cool light.
 const cp=[],cc=[],cr=[];function line(A,B,w0,w1,bright){
  let dx=B.x-A.x,dz=B.z-A.z,len=Math.hypot(dx,dz);if(len<1e-4)return;
  let nx=-dz/len,nz=dx/len;
  function p(v,k){return V(v.x+nx*k,.0235,v.z+nz*k);}
  function tri(a,b,c,hex){const col=C(hex);for(let v of [a,b,c]){cp.push(...v.toArray());cc.push(...col.toArray());cr.push(Math.hypot(v.x,v.z));}}
  const a=p(A,-w0),b=p(A,w0),c=p(B,w1),d=p(B,-w1);tri(a,b,d,0x100f11);tri(b,c,d,0x100f11);
  if(bright){const e=p(A,-w0*1.22),f=p(B,-w1*1.22);tri(e,a,d,0x716553);tri(e,d,f,0x716553);}
 }
 for(let i=0;i<14;i++){let a=-2.45+(i/14)*5.48+rr(-.16,.16),max=rr(2.5,5.3),p=V(Math.sin(a)*.6,.0235,Math.cos(a)*.6);for(let j=1;j<=7;j++){let r=.6+(max-.6)*j/7,dir=a+rr(-.12,.12),q=V(Math.sin(dir)*r,.0235,Math.cos(dir)*r),w=.07*(1-j/8)*rr(.75,1.14);line(p,q,w,w*.82,j%3!==1);if(j===4||j===3){let b=dir+rr(.25,.56)*(i%2?1:-1),e=q.clone().add(V(Math.sin(b)*.74,0,Math.cos(b)*.74)),f=e.clone().add(V(Math.sin(b+.32)*.42,0,Math.cos(b+.32)*.42));line(q,e,w*.68,w*.27,false);line(e,f,w*.27,.003,false);}p=q;}}
 const cg=new T.BufferGeometry();for(const [n,arr,m] of [['position',cp,3],['color',cc,3],['radius',cr,1]])cg.setAttribute(n,new T.Float32BufferAttribute(arr,m));
 const cf=new T.ShaderMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{rad:{value:0},strength:{value:0}},vertexShader:'attribute float radius;varying float R;varying vec3 K;void main(){R=radius;K=color;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float rad,strength;varying float R;varying vec3 K;void main(){gl_FragColor=vec4(K,strength*(1.-smoothstep(rad-.23,rad,R)));'+end+'}'}),fractures=new T.Mesh(cg,cf);fractures.renderOrder=3;G.add(fractures);
 const shadeMat=new T.MeshBasicMaterial({color:0x010204,transparent:true,depthTest:false,depthWrite:false,side:T.BackSide});
 const shade=new T.Mesh(new T.SphereGeometry(46,12,8),shadeMat);shade.renderOrder=900;G.add(shade);
 function quake(t){
  const counts=[0,0,0,0];
  for(let k of slices){let a=t-k.delay,flip=S(0,.125,a)*(1-.61*S(.135,.74,a)),shut=1-S(k.ret,4.82,t);
   if(a<0||shut<=.001)continue; const inc=flip*k.amp*shut,hop=.34*Math.sin(Math.PI*S(0,.39,a))*(1-.17*k.row)*shut;
   tmp.position.set(Math.sin(k.a)*(k.r+.19*flip),-.067+hop,Math.cos(k.a)*(k.r+.19*flip));
   tmp.rotation.set(inc,k.yaw,inc*k.tilt,'YXZ');tmp.scale.set(k.w,k.l,k.l);tmp.updateMatrix();instances[k.idx].setMatrixAt(counts[k.idx]++,tmp.matrix);}
  for(let i=0;i<4;i++){instances[i].count=counts[i];instances[i].visible=counts[i]>0;instances[i].instanceMatrix.needsUpdate=true;}
  const c=S(.07,.224,t)*(1-S(.31,.66,t)),hit=S(1.46,1.57,t)*(1-S(3.90,4.96,t));
  fractures.visible=c+hit>.002;cf.uniforms.strength.value=.77*c+.97*hit;cf.uniforms.rad.value=t<1.42?L(.65,2.8,S(.01,.25,t)):L(.55,5.75,S(1.46,1.83,t));
  const quiet=S(1.18,1.30,t)*(1-S(1.425,1.53,t));shade.visible=quiet>.001;shadeMat.opacity=.235*quiet;
 }
 // One instanced draw for suspended grit, impact ejecta and the mountain's
 // collapse. Launch/flight/landing/settling are analytical, never integrated.
 const chipGeo=new T.IcosahedronGeometry(1,0);
 for(let k=0,p=chipGeo.attributes.position;k<p.count;k++){let x=p.getX(k),y=p.getY(k),z=p.getZ(k),s=.87+.19*Math.sin(13*x+17*y+23*z);p.setXYZ(k,x*s,y*s+.09*x,z*s);}chipGeo.computeVertexNormals();
 const chipMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.97,flatShading:true});
 const seedGrains=[];
 function grain(g){g.yaw=rr(-3,3);g.spin=rr(-7,7);g.e=rr(.03,.12);g.s=rr(.60,1.4);g.flat=rr(.38,.82);g.tone=C(rand()<.45?0x93683f:rand()<.5?0x796955:0xad977b).multiplyScalar(rr(.7,1.1));seedGrains.push(g);}
 for(let i=0;i<85;i++){let a=rr(0,TAU),r=rr(.82,1.79);grain({type:0,a,r,t0:rr(.24,1.22),x:Math.sin(a)*r,y:rr(4.97,5.84),z:Math.cos(a)*r,dr:rr(.10,.41),vy:rr(-.04,.37),life:rr(.82,1.37)});}
 for(let i=0;i<117;i++){let a=rr(0,TAU),r=rr(.85,1.47),sp=rr(1.15,5.2);grain({type:1,a,r,t0:rr(1.49,1.60),x:Math.sin(a)*r,y:.10,z:Math.cos(a)*r,dr:sp,vy:rr(1.9,5.7),life:rr(1.0,2.14)});}
 for(let i=0;i<110;i++){let a=rr(0,TAU),r=rr(.12,1.62);grain({type:2,a,r,t0:rr(3.90,4.53),x:Math.sin(a)*r,y:rr(.23,1.64),z:Math.cos(a)*r,dr:rr(.22,1.30),vy:rr(.10,1.4),life:rr(.39,.72)});}
 const grit=new T.InstancedMesh(chipGeo,chipMat,seedGrains.length);grit.frustumCulled=false;grit.castShadow=true;grit.receiveShadow=true;G.add(grit);
 const airMat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{k:{value:0}},vertexShader:'varying vec2 av;void main(){av=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float k;varying vec2 av;void main(){float e=sin(av.y*3.14159),a=av.x*6.2832;float d=.52+.48*sin(5.*a+.6)*sin(3.*a-1.);gl_FragColor=vec4(.28,.26,.23,e*e*d*k);'+end+'}'});
 const bp=[],bu=[],bi=[];for(let j=0;j<=72;j++){let a=TAU*j/72;for(let l=0;l<3;l++){let w=l*.5,r=1.+(w-.5)*.16+.027*Math.sin(4*a+.3);bp.push(Math.cos(a)*r,.025+.16*Math.sin(Math.PI*w),Math.sin(a)*r);bu.push(j/72,w);}if(j<72)for(let l=0;l<2;l++){let n=j*3+l;bi.push(n,n+3,n+1,n+1,n+3,n+4);}}
 const ag=new T.BufferGeometry();ag.setAttribute('position',new T.Float32BufferAttribute(bp,3));ag.setAttribute('uv',new T.Float32BufferAttribute(bu,2));ag.setIndex(bi);const air=new T.Mesh(ag,airMat);air.renderOrder=6;G.add(air);
 // Paired broad plate and knuckle brass on the geomancer's gauntlets.
 const armourParts=[],bracerMat=new T.MeshStandardMaterial({color:0x635241,metalness:.39,roughness:.62}),trimMat=new T.MeshStandardMaterial({color:0xbc955e,metalness:.38,roughness:.59});
 const plateGeo=new T.CylinderGeometry(.108,.143,.21,7),bandGeo=new T.CylinderGeometry(.15,.143,.046,7);
 for(let j of [caster.j.tayP,caster.j.tayT]){const arm=new T.Group();j.add(arm);armourParts.push(arm);for(let [geo,mat,yy] of [[plateGeo,bracerMat,.035],[bandGeo,trimMat,-.041]]){let m=new T.Mesh(geo,mat);m.position.y=yy;m.castShadow=true;arm.add(m);}}
 const handGeo=new T.SphereGeometry(1,8,5),strapGeo=new T.BoxGeometry(.145,.047,.046);
 for(let arm of armourParts){let palm=new T.Mesh(handGeo,bracerMat);palm.scale.set(.108,.119,.091);palm.position.y=-.049;palm.castShadow=true;arm.add(palm);let rib=new T.Mesh(strapGeo,trimMat);rib.position.set(0,-.09,.073);rib.rotation.z=-.13;arm.add(rib);}
 function debris(t){
  const st=t<=1.30?t:t<1.42?1.30:1.30+2.48*(t-1.42);
  let n=0;
  for(const k of seedGrains){let age=(k.type===0?st:t)-k.t0;if(age<0||age>k.life)continue;
   let gy=k.type===0?7.1:8.3,landing=(k.vy+Math.sqrt(k.vy*k.vy+4*gy*k.y))/(2*gy),tc=Math.min(age,landing),post=Math.max(0,age-landing);
   let v=tc+(1-Math.exp(-post*6))*.16,rad=k.dr*v;
   let y=k.y+k.vy*tc-gy*tc*tc;if(post>0)y=.17*(k.type===1?1:.5)*Math.exp(-5.5*post)*Math.abs(Math.sin(19*post));
   let s=k.e*(k.type===1?1.5:k.type===2?1.18:1.);
   s*=S(0,k.type===0?.065:.035,age)*(1-S(k.life*.70,k.life,age))*(1-S(4.80,4.99,t));
   if(s<.003)continue;tmp.position.set(k.x+Math.sin(k.a)*rad,Math.max(.006,y)+s*.4,k.z+Math.cos(k.a)*rad);
   tmp.rotation.set(k.yaw+tc*k.spin,k.a+v*k.spin*.64,k.yaw+tc*k.spin*.72);
   tmp.scale.set(s*k.s,s*k.flat,s);tmp.updateMatrix();grit.setMatrixAt(n,tmp.matrix);grit.setColorAt(n++,k.tone);
  }
  grit.count=n;grit.visible=n>0;grit.instanceMatrix.needsUpdate=true;if(grit.instanceColor)grit.instanceColor.needsUpdate=true;
  const k=cl((t-1.42)/.08),a=Math.sin(Math.PI*k);air.visible=a>.01;air.position.y=L(3.48,.09,k*k);air.scale.setScalar(L(1.06,2.43,k*k));airMat.uniforms.k.value=.23*a;
  for(let a of armourParts){let size=S(0,.10,t)*(1-S(4.61,4.98,t));a.visible=size>.01;a.scale.setScalar(size);}
 }
 // Volumetric looking puffs: each billboard is placed at an independent point
 // in 3D, sorted against the CURRENT camera, with directional self-shading.
 // The stone and chips themselves are shadow-casting geometry, never billboards.
 const clouds=[],cloudAdd=o=>{o.ph=rr(0,16);o.rot=rr(-.44,.44);o.f=rr(.81,1.13);clouds.push(o);};
 for(let i=0;i<23;i++){let a=TAU*(i+rr(-.27,.27))/23,j=rr(.75,1.17),t0=rr(1.49,1.555),start=rr(.82,1.35);
  for(let b=0;b<4;b++)cloudAdd({kind:1,a:a+rr(-.11,.11),start:start+rr(-.11,.11),t0:t0+rr(0,.078),life:rr(.73,1.60),rmax:rr(3.35,4.91)*j,z0:rr(.07,.20),h:rr(.20,.57),sz:rr(.64,1.20),w:rr(.80,1.34),alpha:rr(.58,.90)});
 }
 for(let i=0;i<34;i++)cloudAdd({kind:0,a:rr(0,TAU),start:rr(.91,1.50),t0:rr(.18,1.31),life:rr(.58,1.28),z0:rr(5.02,5.87),h:rr(.6,1.28),sz:rr(.15,.35),w:rr(.58,1.12),alpha:rr(.20,.46)});
 for(let i=0;i<40;i++)cloudAdd({kind:2,a:rr(0,TAU),start:rr(.22,1.36),t0:rr(3.87,4.54),life:rr(.44,.89),z0:rr(.10,.82),h:rr(.10,.42),sz:rr(.31,.75),w:rr(.83,1.37),alpha:rr(.35,.70)});
 for(let i=0;i<24;i++)cloudAdd({kind:3,a:rr(0,TAU),start:rr(1.42,2.35),t0:rr(.015,.15),life:rr(.24,.71),z0:rr(.09,.19),h:rr(.11,.32),sz:rr(.35,.68),w:rr(.67,1.25),alpha:rr(.28,.48)});
 // Very short, radial heel of pulverised earth right at first contact;
 // the slower rolling cloud follows it instead of appearing a beat late.
 for(let i=0;i<31;i++){let a=TAU*(i+rr(-.20,.20))/31;cloudAdd({kind:4,a,start:rr(1.30,1.56),t0:rr(1.479,1.497),life:rr(.23,.39),z0:rr(.07,.17),h:rr(.16,.34),rmax:rr(1.18,1.93),sz:rr(.40,.70),w:rr(.88,1.31),alpha:rr(.67,.93)});}
 const dustGeometry=new T.InstancedBufferGeometry();dustGeometry.index=qg.index;for(let [key,at] of Object.entries(qg.attributes))dustGeometry.setAttribute(key,at);
 const data={};for(let [n,s] of [['cloudP',3],['cloudR',2],['cloudK',4]]){let a=new T.InstancedBufferAttribute(new Float32Array(clouds.length*s),s);a.setUsage(T.DynamicDrawUsage);dustGeometry.setAttribute(n,a);data[n]=a;}
 const dustMat=new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:true,vertexShader:`attribute vec3 cloudP;attribute vec2 cloudR;attribute vec4 cloudK;varying vec2 q;varying vec4 p;void main(){q=position.xy;p=cloudK;vec4 v=viewMatrix*vec4(cloudP,1.);v.xy+=q*cloudR;gl_Position=projectionMatrix*v;}`,fragmentShader:`varying vec2 q;varying vec4 p;${noise}
 void main(){float sn=sin(p.z),cs=cos(p.z);vec2 g=mat2(cs,-sn,sn,cs)*q;float r=dot(q,q);if(r>.99)discard;
 float nz=ridged(vec3(g*2.6+vec2(.31*p.x,-.44*p.x),p.w+p.x*.66));
 float cr=ino(vec3(g*6.7,p.w+p.x*.77));float body=1.-smoothstep(.24,.93,r+.47*(.53-nz));
 float density=body*smoothstep(.18,.69,nz+.15*(cr-.5))*(1.-smoothstep(.73,.97,r));
 float z=sqrt(max(0.,1.-r));float lit=clamp(dot(normalize(vec3(q.x,q.y,z)),normalize(vec3(-.55,.71,.31))),0.,1.);
 vec3 col=mix(vec3(.078,.061,.050),vec3(.297,.228,.145),.50*lit+.42*nz+.13*cr);
 gl_FragColor=vec4(col,density*p.y);${end}}`});
 const vapour=new T.Mesh(dustGeometry,dustMat);vapour.frustumCulled=false;vapour.renderOrder=14;G.add(vapour);
 const cvPool=clouds.map(()=>({})),live=[];
 function atmosphere(t){
  const stable=t<=1.30?t:t<1.42?1.30:1.30+2.48*(t-1.42);
  camera.updateWorldMatrix(true,false);const e=camera.matrixWorldInverse.elements;live.length=0;
  for(let i=0;i<clouds.length;i++){const c=clouds[i],age=(c.kind===0?stable:t)-c.t0;if(age<0||age>=c.life)continue;
   const u=age/c.life,birth=S(0,c.kind===1?.075:.15,u),fade=(1-S(c.kind===1?.18:.32,1,u))*(1-S(4.77,4.98,t));
   const thick=(c.kind===4?S(0,.053,u):birth)*fade*c.alpha;if(thick<.005)continue;let rr0=c.start,Y=c.z0,sx=c.sz,sy=sx;
   if(c.kind===4){let d=1.-Math.exp(-age*8.1);rr0+=c.rmax*d;Y+=c.h*Math.sin(Math.PI*u);sx*=.42+.68*d;sy=sx*.56;}
   else if(c.kind===1){let d=1-Math.exp(-age*4.10);rr0+=c.rmax*d;Y+=c.h*Math.sin(Math.PI*u**.75);sx*=.29+1.15*d;sy=sx*(.62+.12*Math.sin(c.ph));}
   else if(c.kind===0){rr0+=.21*age;Y-=c.h*(age+.94*age*age);sx*=.37+1.24*u;sy=sx*1.37;}
   else if(c.kind===2){rr0+=age*(.69+c.f);Y+=c.h*Math.sin(Math.PI*u);sx*=.42+.92*u;sy=sx*.82;}
   else{rr0+=.38*u;Y+=c.h*u;sx*=.48+.72*u;sy=sx*.68;}
   let x=Math.sin(c.a+.035*u)*rr0,z=Math.cos(c.a+.035*u)*rr0;const k=cvPool[i];k.x=x;k.y=Y;k.z=z;k.zv=e[2]*x+e[6]*Y+e[10]*z+e[14];k.rx=sx*c.w;k.ry=sy;k.age=age;k.alpha=thick;k.rot=c.rot+.38*u;k.ph=c.ph;live.push(k);
  }
  live.sort((a,b)=>a.zv-b.zv);for(let j=0;j<live.length;j++){let k=live[j];data.cloudP.setXYZ(j,k.x,k.y,k.z);data.cloudR.setXY(j,k.rx,k.ry);data.cloudK.setXYZW(j,k.age,k.alpha,k.rot,k.ph);}
  dustGeometry.instanceCount=live.length;vapour.visible=live.length>0;Object.values(data).forEach(a=>a.needsUpdate=true);
 }
 // The grip opens a short, unlit fissure from the gauntlet to the loose
 // ground. This reads direction before the block reaches its high silhouette.
 const split=groundLayer(`float h=q.y*.5+.5;float a=floor(h*11.),f=fract(h*11.);float mid=mix(ih(vec3(a,4.,2.)),ih(vec3(a+1.,4.,2.)),f);
 float x=q.x-((h-.5)*.40+(mid-.5)*.39);float width=.054*(1.-.52*h);float main=1.-smoothstep(width,width+.024,abs(x));
 float rim=(1.-smoothstep(.009,.039,abs(x+width*1.3)))*.66;
 float fork=0.;for(int i=0;i<4;i++){float fi=float(i),v=(h-(.12+fi*.17))/.105;
 if(v>0.&&v<1.){float fr=abs(x-(mod(fi,2.)*2.-1.)*.49*v);fork=max(fork,(1.-smoothstep(.008,.031*(1.-v)+.014,fr))*(1.-v));}}
 float head=smoothstep(-.02,.01,h)*(1.-smoothstep(t-.045,t,h))*(1.-smoothstep(.88,1.,h));
 gl_FragColor=vec4(mix(vec3(.009,.006,.004),vec3(.27,.198,.131),rim),k*head*max(rim,max(fork,main)));
 `,4);split.scale.set(.59,2.68,1.);split.position.set(-.19,.033,3.09);
 function grip(t){const g=S(.067,.119,t)*(1-S(.30,.73,t));split.visible=g>.002;split.material.uniforms.t.value=S(.078,.225,t);split.material.uniforms.k.value=g;}
 // The shared arena is immutable. A low concave bank, not just a painted
 // circle, provides a real inner escarpment around the embedded mass.
 const rimVerts=[],rimRGB=[],rings=[[],[],[],[]],lipSegments=25;
 for(let i=0;i<lipSegments;i++){let a=TAU*i/lipSegments,warp=1+.11*Math.sin(3*a+.3)+.07*Math.cos(7*a-.2);
  const cut=.29+.105*Math.sin(4*a+.74)+.064*Math.cos(9*a);for(let j=0;j<4;j++){let r=[.76,1.16,1.70,2.47][j]*warp+.07*Math.sin(i*4.2+j*.6);
  rings[j].push(V(Math.sin(a)*r,[.015,cut*.38,cut,.012][j],Math.cos(a)*r));}}
 const rims=[0x38312b,0x6a5140,0x4c4944];function rimTri(a,b,c,hex,br){let colour=C(hex).multiplyScalar(br);for(let p of [a,b,c]){rimVerts.push(...p.toArray());rimRGB.push(...colour.toArray());}}
 for(let j=0;j<3;j++)for(let i=0;i<lipSegments;i++){let n=(i+1)%lipSegments,A=rings[j][i],B=rings[j][n],O=rings[j+1][i],P=rings[j+1][n];let br=.90+.13*Math.sin(1.73*i+j);rimTri(A,O,P,rims[j],br);rimTri(A,P,B,rims[j],br*.97);}
 const rg=new T.BufferGeometry();rg.setAttribute('position',new T.Float32BufferAttribute(rimVerts,3));rg.setAttribute('color',new T.Float32BufferAttribute(rimRGB,3));rg.computeVertexNormals();
 const rim=new T.Mesh(rg,new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide}));rim.receiveShadow=true;G.add(rim);
 function earthBank(t){const h=S(1.47,1.62,t)*(1-S(3.97,4.91,t));rim.visible=h>.02;rim.position.y=-.50*(1-h);}
 function choreography(t){
  const act=S(0,.095,t)*(1-S(1.72,2.12,t)),pull=S(.015,.105,t)*(1-S(.11,.32,t)),lift=S(.07,.34,t)*(1-S(1.45,1.71,t)),press=S(1.42,1.51,t)*(1-S(1.55,2.05,t));
  caster.pose({y:-.62*pull-.14*press,cui:.95*pull-.17*lift+.26*press,cuiDau:.24*pull-.24*lift,van:.18*pull-.19*lift,vaiP:[-.38*pull-2.48*lift-.84*press,.12+.09*act+.18*lift,0],vaiT:[-.78*pull-1.65*lift-.56*press,.12+.04*act+.31*lift,0],khuyuP:.12+.19*lift,khuyuT:.12+.06*act+.5*lift,duiP:-1.45*pull-.31*press,duiT:-1.39*pull-.24*press,goiP:2.44*pull+.44*press,goiT:2.42*pull+.43*press});
  const watch=S(.21,.65,t)*(1-S(1.48,1.57,t)),hit=(.55*S(1.466,1.526,t)+.45*S(1.52,1.655,t))*(1-S(2.12,3,t)),dodge=(.59*S(1.466,1.525,t)+.41*S(1.51,1.70,t))*(1-S(4.26,4.95,t));
  enemy.root.position.copy(home);enemy.root.position.x+=dodge*2.62;enemy.root.position.z-=dodge*.49;
  enemy.pose({y:.59*Math.sin(Math.PI*cl((t-1.47)/.37))-.12*hit,cuiDau:-.62*watch+.24*hit,nghieng:-.54*hit,cui:-.10*watch+.42*hit,vaiT:[-.41*watch-1.22*hit,.12+.10*watch+.42*hit,0],vaiP:[-.56*watch-1.72*hit,.12+.10*watch+.42*hit,0],duiP:-.37*hit,goiP:.67*hit});
 }
 function mountain(t){
  let fall=cl((t-1.42)/.08)**1.8,catchUp=S(1.47,1.57,t),fallY=L(6.25,.0,fall),pivot=fallY*S(0,.33,t);rockGroup.position.y=pivot+.27*S(1.5,1.59,t);rockGroup.scale.set(.773,.90,.84);
  rockGroup.rotation.set(.065-.35*catchUp,.17+.08727*S(.33,1.3,t),-.08+.33*catchUp);
  for(let k of chunks){let s=S(k.delay,.29+k.delay*.31,t),co=S(3.84+k.off,4.72+k.off*.42,t),size=(1-.997*co),p=k.m.position;
   p.copy(k.from).lerp(k.mid,s);p.x+=s*.088*Math.sin(k.a*4.13);p.z+=s*.071*Math.cos(k.a);p.y=L(k.from.y,fallY+k.mid.y+s*.10*Math.cos(3.4*k.a),s)+Math.sin(Math.PI*s)*k.lift;
   p.addScaledVector(k.dir,co*(.35+.32*k.off));p.y-=co*(.72+k.mid.y*.64)+pivot;
   k.m.rotation.set((1-s)*k.roll+co*k.roll*.8+s*k.roll*.115,(1-s)*k.a*.20+s*.065*Math.sin(k.a),co*k.roll*1.5+s*.10*Math.cos(k.a*3.1));k.m.scale.setScalar(Math.max(.001,size)*(.997-.022*s));k.m.visible=s>.0001&&size>.008;
  }
 }
 return {update(t){choreography(t);mountain(t);strataT.value=t; geologyFloor(t);earthBank(t);grip(t);atmosphere(t);debris(t);quake(t);},dispose(){
  const geometries=new Set(),materials=new Set(),extras=new Set();
  for(const root of [G,...armourParts]){root.traverse(o=>{if(o.geometry)geometries.add(o.geometry);for(const m of [].concat(o.material||[]))materials.add(m);if(o.isInstancedMesh||o.isLight)extras.add(o);});root.removeFromParent();}
  extras.forEach(o=>o.dispose?.());geometries.forEach(o=>o.dispose());materials.forEach(o=>o.dispose());enemy.root.position.copy(home);caster.pose();enemy.pose();
 }};
}
