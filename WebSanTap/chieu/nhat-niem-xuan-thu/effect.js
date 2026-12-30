/* Nhất Niệm Xuân Thu · one growing woody skeleton, a living canopy, and ordered schools of falling leaves. */
export const meta={id:'nhat-niem-xuan-thu',ten:'Nhất Niệm Xuân Thu',nguoi:'Liễu Thanh Ngâm',he:'Mộc',loai:'Chiêu Q',bo:'vong',giay:6,tha:3.2,moTa:'Mầm gieo xuống đất, hoa nở một niệm để chữa lành, lá lìa cành một niệm để trấn địch.',nhip:[[0,'Gieo'],[.5,'Mọc'],[1.2,'Xuân'],[1.9,'Thu'],[2.5,'Lặng'],[2.8,'Lá đổ về địch'],[3.5,'Tàn'],[5.66,'Mầm']]};
export function createEffect({THREE:T,scene,camera,caster,enemies,seed,rng}){
 const E=new T.Group();E.name='Nhất Niệm Xuân Thu';scene.add(E);
 const X=-.05,Z=-1.05,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),C=x=>new T.Color(x),rand=rng(seed^0xdd3d6bc),rr=(a,b)=>a+(b-a)*rand(),pi=Math.PI,tau=2*pi,cl=x=>Math.min(1,Math.max(0,x)),sm=(a,b,t)=>{let u=cl((t-a)/(b-a));return u*u*(3-2*u)},mix=(a,b,u)=>a+(b-a)*u,pulse=(a,b,c,d,t)=>sm(a,b,t)*(1-sm(c,d,t));
 const n3=`float h3(vec3 p){return fract(sin(dot(p,vec3(127.13,31.72,79.83)))*43758.528);}float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1.)),f.x),f.y),f.z);}float fb(vec3 p){return .58*n3(p)+.28*n3(p*2.07)+.14*n3(p*4.03);}`,fragEnd='\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
 const add=(g,m,p=E,name='')=>{const o=new T.Mesh(g,m);p.add(o);o.name=name;return o;},grp=(name)=>{const o=new T.Group();o.name=name;E.add(o);o.position.set(X,0,Z);return o;};
 const tree=grp('Cây thật, dài thân và phân nhánh'),ground=grp('Vòng cỏ, đất và mầm'),foliage=grp('Tán hoa phân tầng'),particles=grp('Phấn và tro');
 // The same growth function drives the bark, roots, twigs and blossom attachment points.
 // Mesh rings advance along full-length splines; later segments do not exist before their birth.
 const twig=[],twigtip=[],buds=[],H=11.25;const bark=new T.MeshStandardMaterial({vertexColors:true,roughness:.94,metalness:.015,side:T.FrontSide}),bU={tm:{value:0}};
 bark.onBeforeCompile=sh=>{Object.assign(sh.uniforms,bU);sh.vertexShader='attribute vec3 mature; varying vec3 P;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nP=position;');sh.fragmentShader='uniform float tm;varying vec3 P;\n'+n3+'\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec3 p=P;float angle=atan(p.z+.19,p.x+.16);float fiber=fb(vec3(p.x*8.3,p.y*1.3,p.z*8.3));float split=fb(vec3(p.x*15.5,p.y*.87,p.z*15.7));float ridge=1.-smoothstep(.02,.19,abs(sin(angle*16.+p.y*.84+4.*fiber)));float notch=1.-smoothstep(.03,.15,abs(sin(p.y*4.+angle*2.+8.*split)));diffuseColor.rgb*=.63+.46*fiber+.20*ridge-.24*notch*split;
 float decay=smoothstep(3.50,5.49,tm);float front=14.*(1.-decay)+.9*split;float dry=clamp(decay*.80+smoothstep(0.,1.45,p.y-front+1.4),0.,1.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.084,.079,.066)*(.78+.56*fiber),dry);
 if(p.y>front+1.5*fb(p*1.35))discard;
 `);};
 const O=new T.Object3D();
 const roots=[],path=(v)=>new T.CatmullRomCurve3(v.map(p=>p.isVector3?p:V(...p)),false,'centripetal');
 const trunk=path([[0,-.04,0],[-.20,.80,-.06],[.23,2.35,-.32],[-.12,4.16,-.23],[.36,6.00,.14],[.06,7.76,.04],[.66,9.2,-.32],[.39,10.33,.13],[.63,11.25,-.12]]);
 let colorA=[0x806047,0x56422e,0x73503b,0x644e3a,0x946b4a].map(C);
 function branch(curve,start,end,r0,r1,kind=0){const seg=kind===0?44:kind===1?18:11,K=kind===0?13:kind===1?9:6,p=[],col=[],idx=[],samples=[],sides=Array.from({length:K},()=>rr(.82,1.20));
 for(let i=0;i<=seg;i++)for(let j=0;j<=K;j++){p.push(0,0,0);let c=colorA[(i+Math.floor(j*1.7))%5].clone().lerp(colorA[(j*2)%5],.67).multiplyScalar(.72+.34*sides[j%K]);col.push(c.r,c.g,c.b);if(i<seg&&j<K){let a=i*(K+1)+j,b=a+K+1;idx.push(a,a+1,b,b,a+1,b+1);}}
 const arr=new Float32Array(p),c=new T.Float32BufferAttribute(col,3);return {curve,start,end,r0,r1,kind,seg,K,arr,col:c.array,idx,sides,phase:rr(0,tau),samples,base:0};}
 twig.push(branch(trunk,.50,1.10,.79,.040,0));
 // Five root buttresses travel over the floor before they lift wood, with side roots.
 for(let j=0;j<9;j++){const a=j*2.39996,dx=Math.cos(a),dz=Math.sin(a),r=rr(1.6,2.65);twig.push(branch(path([[dx*.15,.19,dz*.15],[dx*.7,.34,dz*.7],[dx*1.15,.12,dz*1.15],[dx*r,.065,dz*r]]),.475,.68,rr(.22,.34),.018,1));}
 // Open tiered pavilion-like cherry canopy: irregular radial heavy boughs, two side forks per bough.
 for(let j=0;j<15;j++){
 const a=j*2.39996+.23,u=.205+.705*j/15,base=trunk.getPoint(u),R=rr(2.52,3.75)*(1.19-.38*u),dx=Math.cos(a),dz=Math.sin(a),dy=rr(.69,1.45),bent=a+rr(-.32,.32);
 const B=path([base.clone(),base.clone().add(V(dx*.55,.21,dz*.55)),base.clone().add(V(dx*R*.40,dy*.42,dz*R*.40)),base.clone().add(V(Math.cos(bent)*R*.74,dy*.69,Math.sin(bent)*R*.74)),base.clone().add(V(Math.cos(bent)*R,dy,Math.sin(bent)*R))]);
 const bStart=.50+(u*.54),bEnd=Math.min(1.18,bStart+.22);twig.push(branch(B,bStart,bEnd,mix(.29,.13,u),.029,1));
 for(let k=0;k<3;k++){let ub=.45+.22*k,bs=B.getPoint(ub),sg=k===1?1:-1,az=bent+sg*rr(.47,1.22),d=rr(.62,1.60),tip=bs.clone().add(V(Math.cos(az)*d,rr(.34,.95),Math.sin(az)*d));
  const Q=path([bs.clone(),bs.clone().lerp(tip,.44).add(V(.16,.18,-.04)),tip]);twig.push(branch(Q,bStart+(bEnd-bStart)*ub,bEnd+.035,.082-.010*k,.009,2));twigtip.push({p:tip,start:bEnd-.05,a:az,group:j});
  if(k<2){let az2=az+sg*.83,tip2=Q.getPoint(.72).add(V(Math.cos(az2)*d*.48,rr(.26,.58),Math.sin(az2)*d*.48));const q2=path([Q.getPoint(.72),Q.getPoint(.72).lerp(tip2,.47).add(V(0,.11,0)),tip2]);twig.push(branch(q2,bEnd-.05,bEnd+.015,.043,.006,2));twigtip.push({p:tip2,start:bEnd-.015,a:az2,group:j});}
 }
 twigtip.push({p:B.getPoint(1),start:bEnd-.04,a:bent,group:j});
 }
 // The high terminal leader bends to one side instead of a centered ball.
 for(let j=0;j<6;j++){const a=j*tau/6,b=trunk.getPoint(.89+.055*(j%2)),p=b.clone().add(V(Math.cos(a)*rr(.48,1.2),rr(.22,.42),Math.sin(a)*rr(.52,1.1)));twig.push(branch(path([b,b.clone().lerp(p,.52),p]),1.04,1.15,.057,.007,2));twigtip.push({p,start:1.12,a,group:13+j});}
 // All woody rings in one draw, with vertex normals updated only while growing.
 let Pn=0,totalIdx=[],pc=[];for(const b of twig){b.base=Pn/3;Pn+=b.arr.length;pc.push(...b.col);for(const i of b.idx)totalIdx.push(b.base+i);}
 const pTree=new Float32Array(Pn),nv=new T.BufferGeometry();nv.setAttribute('position',new T.BufferAttribute(pTree,3).setUsage(T.DynamicDrawUsage));nv.setAttribute('color',new T.Float32BufferAttribute(pc,3));nv.setIndex(totalIdx);nv.boundingSphere=new T.Sphere(V(0,5.5,0),8.5);
 const wood=add(nv,bark,tree,'Thân vươn thật từ rễ');wood.castShadow=wood.receiveShadow=true;wood.frustumCulled=false;
 const zero=V(),tangent=V(),pt=V(),U=V(),W=V(),up=V(0,1,0),xAxis=V(1,0,0),tmp=V();
 function woody(t){bU.tm.value=t;wood.visible=t>.475&&t<5.56;if(!wood.visible)return;
 const time=Math.min(1.25,t);for(const b of twig){const f=cl((time-b.start)/(b.end-b.start)),progress=1-(1-f)**2.15;
 if(f===0){let j=b.base*3,n=b.arr.length/3;for(let i=0;i<n;i++){pTree[j++]=0;pTree[j++]=-.07;pTree[j++]=0;}continue;}
 for(let j=0;j<=b.seg;j++){const a=Math.min(j/b.seg,progress);b.curve.getPoint(a,pt);b.curve.getTangent(a,tangent).normalize();U.crossVectors(b.kind===0?xAxis:up,tangent).normalize();W.crossVectors(tangent,U).normalize();const tip=sm(0,.14,progress-a+.014),w=mix(b.r0,b.r1,a)*(1+.15*Math.sin(a*18.+b.phase))*(.14+.86*tip);
 for(let k=0;k<=b.K;k++){const ag=k*tau/b.K+(.18+.16*Math.sin(b.phase))*a,rad=w*b.sides[k%b.K]*(1+.10*Math.sin(a*b.seg*.6+k*b.phase));tmp.copy(pt).addScaledVector(U,Math.cos(ag)*rad).addScaledVector(W,Math.sin(ag)*rad);let z=(b.base+j*(b.K+1)+k)*3;pTree[z]=tmp.x;pTree[z+1]=tmp.y;pTree[z+2]=tmp.z;}}}
 nv.attributes.position.needsUpdate=true;nv.computeVertexNormals();}
 let full=false,lastTime=-1;

 // An instanced five-petal blossom sits on a branch, not a spherical canopy shell.
 function petalG(){const p=[],c=[],ix=[],K=5;const base=C(0x9c726f),mid=C(0xe9dce0),rim=C(0xfff5f6);
 for(let j=0;j<K;j++){const a=j*tau/K,ca=Math.cos(a),sa=Math.sin(a),start=p.length/3,S=3,L=3;
  for(let k=0;k<=L;k++){const u=k/L,r=.066+.55*u,width=Math.pow(Math.max(.001,Math.sin(pi*u*.83)),.73)*(.234+.035*u);
   for(let l=0;l<=S;l++){const z=(l/S*2-1),x=z*width,y=.15*u*u+.05*Math.abs(z)**2+.019*Math.cos(z*2.8)*Math.sin(pi*u);p.push(ca*r-sa*x,y,sa*r+ca*x);let color=base.clone().lerp(mid,sm(.04,.63,u)).lerp(rim,.26*Math.abs(z)+.32*u*u);c.push(color.r,color.g,color.b);if(k<L&&l<S){let i=start+k*(S+1)+l;ix.push(i,i+1,i+S+1,i+1,i+S+2,i+S+1);}}}}
 const center=p.length/3;const cc=C(0xc6a15c);p.push(0,.08,0);c.push(cc.r,cc.g,cc.b);for(let j=0;j<10;j++){let a=j*tau/10;p.push(Math.cos(a)*.096,.035,Math.sin(a)*.096);c.push(cc.r*.65,cc.g*.65,cc.b*.65);ix.push(center,center+1+j,center+1+(j+1)%10);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();return g;}
 // Open irregular fans of petals are grouped about twigs, with intentional holes and variable height.
 const clusters=[];for(let j=0;j<twigtip.length;j++){const q=twigtip[j],c=q.p.clone();const u=Math.hypot(c.x,c.z),ang=Math.atan2(c.z,c.x);
  for(let k=0;k<(j%3===0?3:2);k++){const a=ang+rr(-1.7,1.7),dr=rr(.12,.56);clusters.push({p:c.clone().add(V(dr*Math.cos(a)+.1,rr(-.24,.31),dr*Math.sin(a))),r:rr(.59,1.07)*(1.05-.11*(k%3)),start:q.start+rr(.00,.095),dir:a,j:q.group,elong:rr(.89,1.24)});}}
 const blossoms=[],petalMax=clusters.length*7;const bloomMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.80,metalness:0,side:T.DoubleSide,emissive:0x6f2536,emissiveIntensity:.045});
 const bloomG=petalG(),flowers=new T.InstancedMesh(bloomG,bloomMat,petalMax);flowers.name='Hoa năm cánh có khoảng trống';foliage.add(flowers);flowers.frustumCulled=false;
 for(const c of clusters)for(let j=0;j<7;j++){let a=j*2.39996+rr(-.18,.18),u=(j+.45)/7,rad=c.r*Math.sqrt(u),d=V(Math.cos(a)*rad,rr(-.21,.45)*c.r+Math.sin(pi*u)*.28,Math.sin(a)*rad*c.elong),size=rr(.28,.50)*(1.15-.20*u);const q=c.p.clone().add(d);
 blossoms.push({p:q,start:c.start+.045*u,size,angle:rr(-pi,pi),tilt:rr(-.91,.91),roll:rr(-.95,.95),group:c.j,phase:rr(0,tau),h:cl(q.y/12)});flowers.setColorAt(blossoms.length-1,C([0xffc3dc,0xffe0eb,0xf5bfd2,0xeaa6c0,0xffd9e3][j%5]).multiplyScalar(rr(.90,1.11)));}
 function tr(o,i,p,s,ax,ay,az,sy=s,sz=s){O.position.copy(p);O.rotation.set(ax,ay,az,'YXZ');O.scale.set(s,sy,sz);O.updateMatrix();o.setMatrixAt(i,O.matrix);}
 const aut=(t,p)=>sm(1.90+.36*(1-cl(p.y/12)),2.15+.36*(1-cl(p.y/12)),t);
 function bloomAt(t){flowers.visible=t>.84&&t<3.31;if(!flowers.visible)return;
 for(let i=0;i<blossoms.length;i++){const b=blossoms[i],a=sm(b.start,b.start+.16,t),sun=aut(t,b.p),temp=sm(2.18+.09*(1-b.h),2.5+.02*(1-b.h),t),die=sm(2.42+(i%7)*.011,2.86,t);
 const scale=(a*b.size)*(1-.92*temp)*(1-die),k=Math.min(t,2.5),r=.075*Math.sin(k*1.9+b.phase);tmp.copy(b.p);tmp.y+=.046*Math.sin(b.phase+k*2.2)*a;
 tr(flowers,i,tmp,Math.max(.00001,scale),b.tilt+r,b.angle,b.roll+.04*Math.sin(k+b.phase),Math.max(0.00001,scale*.82),Math.max(.00001,scale));
 const tint=C(i%3===0?0xffa8cd:i%3===1?0xf5c4dc:0xffd4e4).lerp(C(0xe5a34f),sun).lerp(C(0x97603b),temp*.85);flowers.setColorAt(i,tint);}
 flowers.instanceMatrix.needsUpdate=true;flowers.instanceColor.needsUpdate=true;}
 // Curled, pointed leaves have a lifted center rib and pale side edge. All 1008 samples detach together.
 function bladeG(){const pos=[],co=[],ix=[],K=6;for(let i=0;i<=K;i++){let u=i/K,y=u-.47,w=Math.sin(pi*u)**.89*.36*(1.15-.27*u);for(let k=-1;k<=1;k++){pos.push(k*w,y,(.16*(1-Math.abs(k))+.046*Math.sin(u*4+k))*Math.sin(pi*u));const c=C(k===0?0xfff2d4:k===-1?0xc3bda7:0xd5ceb6).multiplyScalar(.84+.16*Math.sin(pi*u));co.push(c.r,c.g,c.b);}if(i<K){const a=i*3;ix.push(a,a+1,a+3,a+1,a+4,a+3,a+1,a+2,a+4,a+2,a+5,a+4);}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(co,3));g.setIndex(ix);g.computeVertexNormals();return g;}
 const leafG=bladeG(),MAX=1008,leafM=new T.MeshStandardMaterial({vertexColors:true,roughness:.84,metalness:.026,side:T.DoubleSide});
 const blades=new T.InstancedMesh(leafG,leafM,MAX);blades.name='1008 lá sắc · thời gian đồng bộ';blades.frustumCulled=false;foliage.add(blades);
 const sorted=enemies.map((e,i)=>({e,i,p:e.root.position.clone(),D:e.root.position.distanceTo(caster.root.position)})).sort((a,b)=>a.D-b.D),allies=sorted.slice(0,2),foes=sorted.slice(2);
 const cGold=C(0xeebe65),cGreen=C(0x579666),cBrown=C(0x954425),cDeep=C(0x57352a),cPink=C(0xf6c6dc);
 const bladesSeed=[];for(let i=0;i<MAX;i++){let j=i%clusters.length,c=clusters[j],k=Math.floor(i/clusters.length),a=c.dir+k*2.39996,rad=c.r*rr(.14,.98);
 const b=c.p.clone().add(V(Math.cos(a)*rad,rr(-.32,.32),Math.sin(a)*rad)),angle=Math.atan2(b.z,b.x),enemy=foes.map((f,j)=>({j,d:Math.abs(Math.atan2(Math.sin(angle-Math.atan2(f.p.z-Z,f.p.x-X)),Math.cos(angle-Math.atan2(f.p.z-Z,f.p.x-X))))})).sort((a,b)=>a.d-b.d)[0].j,ep=foes[enemy].p,goal=V(ep.x-X+rr(-.67,.67),rr(.08,.42),ep.z-Z+rr(-.67,.67));bladesSeed.push({p:b,a,phase:rr(0,tau),r:rr(.17,.36),birth:c.start-.055,delay:rr(0,.10),rad:rr(.18,.85),goal,wing:(enemy%2?1:-1)*rr(.70,1.25),color:rr(.08,1),enemy,id:i});}
 const Q=new T.Quaternion(),negY=V(0,-1,0);
 function dive(s,u,out){const p=s.p,g=s.goal;let mid=tmp.set((p.x+g.x)*.5+s.wing*1.03,p.y*.54+.60,(p.z+g.z)*.5-s.wing*.88);out.copy(p).add(V(.24*Math.cos(s.a),-.20,.24*Math.sin(s.a))).multiplyScalar((1-u)**2).addScaledVector(mid,2*u*(1-u)).addScaledVector(g,u*u);return out;}
 const moveP=V(),dir=V(),after=V();
 function leavesAt(t){blades.visible=t>.83&&t<5.75;if(!blades.visible)return;let loose=sm(2.42,2.50,t),orient=sm(2.50,2.78,t),fall=sm(2.80,3.42,t),now=Math.min(2.50,t);
 for(let i=0;i<MAX;i++){const b=bladesSeed[i],grow=sm(b.birth,b.birth+.13,t);let turn=aut(t,b.p),season=sm(2.10+.17*(1-cl(b.p.y/12)),2.50,t),fade=1-sm(3.70+b.delay*6.5,5.68,t);
 moveP.copy(b.p).add(V((.068*Math.sin(b.phase+now*2.1))*(1-loose),.035*Math.sin(now+b.phase)*(1-loose),(.055*Math.cos(b.phase+now*2.4))*(1-loose)));
 moveP.x+=.24*loose*Math.cos(b.a);moveP.z+=.24*loose*Math.sin(b.a);moveP.y-=.20*loose;let tip=b.r*(.60+.39*turn)*(1-.40*sm(3.42,4.11,t))*grow*fade;
 const a=b.a+.15*Math.sin(now+b.phase),ax=.88+.53*Math.sin(b.a+b.phase),az=.61*Math.cos(b.a*.54+b.phase);
 O.rotation.set(ax*(1-orient),a*(1-orient),mix(az,pi,orient),'YXZ');
 if(t>2.80){const raw=cl((t-2.80-b.delay*.40)/(.53+b.delay*.49)),u=raw**1.55;dir.copy(dive(b,Math.min(1,u+.007),after)).sub(dive(b,u,moveP)).normalize();
 if(dir.lengthSq()<.0001)dir.set(0,-1,0);Q.setFromUnitVectors(up,dir);O.quaternion.copy(Q);if(raw>.99){moveP.copy(b.goal);const lean=.36*b.wing;O.rotation.set(pi/2+.29*lean,b.a,1.15*lean+(i%3)*.32);}tip*=1+.33*pulse(2.82,2.99,3.33,3.43,t);}
 O.position.copy(moveP);O.scale.set(tip*.86,tip*(1+.50*fall),tip*.88);O.updateMatrix();blades.setMatrixAt(i,O.matrix);
 const tint=cGreen.clone().lerp(cGold,turn).lerp(cBrown,season*(.35+.64*b.color)).lerp(cDeep,sm(3.45,4.8,t)*.83);blades.setColorAt(i,tint.multiplyScalar(1.18));}
 blades.instanceMatrix.needsUpdate=true;blades.instanceColor.needsUpdate=true;}

 // Pale petals descend from the flowers independently before autumn; the ash uses the same time-only seed.
 const plantMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.83,metalness:0,side:T.DoubleSide});
 function singlePetal(){const p=[0,-.50,0,-.27,-.04,.065,-.22,.30,.17,0,.46,.13,.29,.21,.13,.32,-.10,.08,0,.02,.19],ix=[0,1,6,1,2,6,2,3,6,3,4,6,4,5,6,5,0,6],g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(Array.from({length:7},(_,i)=>i===0?[.84,.44,.65]:[1,.79-.10*i/6,.88]).flat(),3));g.setIndex(ix);g.computeVertexNormals();return g;}
 const petMat=plantMat.clone(),petals=new T.InstancedMesh(singlePetal(),petMat,190),petSeed=Array.from({length:190},(_,i)=>({head:clusters[i%clusters.length].p.clone(),start:rr(1.17,1.82),life:rr(.74,1.45),a:rr(0,tau),r:rr(.09,.20),wind:rr(.30,1.07),d:rr(2.55,5.0)}));petals.frustumCulled=false;foliage.add(petals);
 function petalsAt(t){petals.visible=t>1.17&&t<2.61;if(!petals.visible)return;let n=0;for(const p of petSeed){if(t<p.start||t>=p.start+p.life)continue;const k=cl((t-p.start)/p.life),f=sm(0,.06,k)*(1-sm(.68,1,k)),s=f*p.r,a=p.a+k*4;tmp.copy(p.head).add(V((Math.cos(a)+.37*k)*p.wind*k,p.d*(-k),Math.sin(a*1.4)*p.wind*k));tr(petals,n++,tmp,s,p.a+k*7,a,p.a*.73+k*4.1);}petals.count=n;petals.instanceMatrix.needsUpdate=true;petals.visible=n>0;}
 // Healing pollen streams are pale green emanation from lowest flowering boughs, curved down to each ally's chest.
 const greenMat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.FrontSide,uniforms:{tm:{value:0},power:{value:0}},vertexShader:`varying vec2 U;varying vec3 P,N;void main(){U=uv;P=(modelMatrix*vec4(position,1.)).xyz;N=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,fragmentShader:`uniform float tm,power;varying vec2 U;varying vec3 P,N;`+n3+`void main(){float u=U.x,rim=abs(dot(normalize(cameraPosition-P),normalize(N)));float noise=fb(vec3(U.x*8.-tm*1.3,U.y*5.,2.));float ripple=pow(.5+.5*sin(39.*u-22.*tm+noise*4.),4.);float tip=pow(max(0.,sin(u*3.14159)),.62);vec3 col=mix(vec3(.052,.22,.089),vec3(.50,1.19,.67),.25+.57*ripple+.19*(1.-rim));gl_FragColor=vec4(col,power*tip*(.17+.48*rim)*(.44+.56*noise));`+fragEnd+'}'});
 const stems=[],streamPts=[],curveArr=[];function curveTube(p,q,sign){const mid=p.clone().lerp(q,.55).add(V(sign*.71,.55,sign*.27)),curve=path([p,p.clone().lerp(mid,.45),mid,mid.clone().lerp(q,.70),q]);return curve;}
 for(let i=0;i<2;i++){const ap=allies[i].p,goal=V(ap.x-X,1.46,ap.z-Z);for(let j=0;j<2;j++){const start=V((i?1:-1)*(1.75+.32*j),4.5+.54*j,1.6-.37*j),p=curveTube(start,goal,i?1:-1);curveArr.push(p);const g=new T.TubeGeometry(p,35,.13-.045*j,7,false),gg=g.attributes.position;for(let k=0;k<gg.count;k++){const s=Math.floor(k/8)/35,ctr=p.getPointAt(Math.min(1,s));let x=gg.getX(k),y=gg.getY(k),z=gg.getZ(k),tip=Math.sin(pi*s)**.54;gg.setXYZ(k,ctr.x+(x-ctr.x)*tip,ctr.y+(y-ctr.y)*tip,ctr.z+(z-ctr.z)*tip);}g.computeVertexNormals();
 const o=add(g,greenMat,particles);o.renderOrder=3;stems.push(o);}}
 // Rim on the specific allies only. Give each mannequin its own shallow emissive material, original shell preserved.
 const registry=[];for(const ally of allies){ally.e.root.traverse(m=>{if(m.isMesh){const before=m.material,mat=before.clone();mat.emissive=C(0x62c28a);mat.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance*=.18+.82*pow(1.-abs(dot(normal,normalize(vViewPosition))),1.75);');};m.material=mat;registry.push({m,mat,before,int:mat.emissiveIntensity});}});}
 const lamp=new T.PointLight(0x72c88b,0,7,2);lamp.position.set(X,.92,Z);E.add(lamp);const crownLight=new T.PointLight(0xf6bacf,0,9,2);crownLight.position.set(X+1.1,5,Z+1.8);E.add(crownLight);
 const seedObj=add(new T.DodecahedronGeometry(1,0),new T.MeshStandardMaterial({color:0xb08a4b,roughness:.64,metalness:.09,emissive:0x387641,emissiveIntensity:.22}),E,'Hạt gieo');seedObj.castShadow=true;
 // Grass rises blade by blade as the seed lands, runs outward then yellows by radial position.
 function grassG(){const p=[],c=[],idx=[];for(let j=0;j<3;j++){const a=1.94*j+.4,ca=Math.cos(a),sa=Math.sin(a),base=p.length/3;for(let i=0;i<=4;i++){const u=i/4,w=(1-u)*.068,d=.07+.29*u*u;for(let k of [-1,1]){p.push(ca*d+sa*w*k,u*(.65+.10*Math.sin(j)),sa*d-ca*w*k);let tone=.49+.45*u;c.push(tone,tone*.99,tone*.83);}if(i<4){const v=base+i*2;idx.push(v,v+1,v+2,v+1,v+3,v+2);}}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(idx);g.computeVertexNormals();return g;}
 const NG=780,grass=new T.InstancedMesh(grassG(),plantMat,NG),grassSeeds=Array.from({length:NG},()=>{let a=rr(0,tau),r=rr(.3,5.85),q=rr(.53,1.04);return {p:V(Math.cos(a)*r,.024,Math.sin(a)*r),r,d:rr(.21,.48)*q,a,h:rr(.71,1.12),phase:rr(0,tau)};});grass.frustumCulled=false;ground.add(grass);
 function grassAt(t){grass.visible=t>.43&&t<5.24;if(!grass.visible)return;for(let i=0;i<NG;i++){const s=grassSeeds[i],u=sm(.43+s.r*.034,.55+s.r*.039,t),a=sm(2.15+.14*s.r/5.85,2.57+.08*s.r/5.85,t),v=1-sm(3.88+s.r*.12,5.23,t),size=s.d*u*v,sw=.14*Math.sin(Math.min(t,2.5)*2.5+s.phase)*(1-sm(2.2,2.5,t));tr(grass,i,s.p,size,sw,s.a,sw*.6,size*s.h,size);grass.setColorAt(i,C(0x488056).lerp(C(0xc09c54),a).lerp(C(0x65573a),sm(3.2,4.15,t)));}grass.instanceMatrix.needsUpdate=true;grass.instanceColor.needsUpdate=true;}
 const fieldMat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{tm:{value:0}},vertexShader:'varying vec2 U;void main(){U=(uv-.5)*2.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform float tm;varying vec2 U;`+n3+`void main(){vec2 p=U*6.2;float r=length(p),a=atan(p.y,p.x),n=fb(vec3(p*1.8,2.)),grain=n3(vec3(p*13.,1.));float swell=smoothstep(.40,.73,tm);float grow=1.-smoothstep(6.*swell-.38,6.*swell+.06,r);float grass=pow(n,1.16)*(.36+.64*grain)*grow;float aut=smoothstep(2.11,2.62,tm);float ash=smoothstep(3.38,3.82,tm)*(1.-smoothstep(5.18,5.85,tm));float tracer=(1.-smoothstep(.035,.14,abs(r-5.90*swell)))*pow(n,1.4)*(1.-smoothstep(.70,1.02,tm));float seam=pow(max(0.,cos(a*11.+r*2.4+n*7.)),30.)*n*(1.-smoothstep(.6,5.35,r));
 vec3 c=mix(vec3(.033,.15,.077),vec3(.163,.102,.031),aut);c=mix(c,vec3(.048,.047,.032),ash*.8);gl_FragColor=vec4(c+.25*tracer*vec3(.22,.67,.35),clamp(grass*.76+tracer*.7+ash*.22*seam,0.,1.)*(1.-smoothstep(5.17,5.84,tm)));`+fragEnd+'}'});
 const field=add(new T.PlaneGeometry(12.4,12.4),fieldMat,ground);field.rotation.x=-pi/2;field.position.y=.012;
 // The sole surviving green sprout after the ashes: two leaves and a real crooked stalk.
 const sprout=new T.Group();ground.add(sprout);const leafSproutM=new T.MeshStandardMaterial({vertexColors:true,roughness:.69,side:T.DoubleSide,color:0x80b75e});
 const sg=path([[0,.0,0],[.022,.25,.0],[.008,.62,.045],[.10,.89,.03]]);const stalk=add(new T.TubeGeometry(sg,14,.037,6,false),new T.MeshStandardMaterial({color:0x47864d,roughness:.8}),sprout);
 for(const s of [-1,1]){const o=add(leafG,leafSproutM,sprout);o.position.set(s*.18,s===1?.59:.78,.045);o.rotation.set(pi/2-.46,s*.54,-s*.94);o.scale.set(.53,.57,.53);}

 // A small number of independent world-space wisps render dust in groups; leaves keep the strong motion silhouette.
 const N=1420,ps=new Float32Array(N*3),attrs=new Float32Array(N*4),gg=new T.BufferGeometry();gg.setAttribute('position',new T.BufferAttribute(ps,3).setUsage(T.DynamicDrawUsage));gg.setAttribute('grain',new T.BufferAttribute(attrs,4).setUsage(T.DynamicDrawUsage));gg.boundingSphere=new T.Sphere(V(0,6,0),16);
 const pMat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{tm:{value:0}},vertexShader:`attribute vec4 grain;varying vec3 G;void main(){G=grain.yzw;vec4 v=modelViewMatrix*vec4(position,1.);gl_PointSize=clamp(grain.x*960./max(1.,-v.z),1.,100.);gl_Position=projectionMatrix*v;}`,fragmentShader:`varying vec3 G;void main(){vec2 u=gl_PointCoord*2.-1.;float r=dot(u,u);if(r>1.)discard;float soft=exp(-4.0*r)*(1.-smoothstep(.64,1.,r)),hard=pow(max(0.,1.-r),.63);vec3 pollen=mix(vec3(.074,.44,.15),vec3(.60,1.53,.66),G.y);vec3 soot=mix(vec3(.056,.046,.029),vec3(.45,.403,.31),G.y);vec3 c=mix(pollen,soot,G.z);gl_FragColor=vec4(c,mix(soft,.55*hard+.45*soft,G.z)*G.x);`+fragEnd+'}'});
 const pp=new T.Points(gg,pMat);pp.frustumCulled=false;pp.renderOrder=4;particles.add(pp);
 const psd=Array.from({length:N},(_,i)=>({u:rand(),v:rand(),w:rand(),a:rr(0,tau),h:rr(.3,1),r:rr(.0,1),d:rr(.02,.075),j:i%4,p:twigtip[i%twigtip.length].p.clone()}));
 function dust(t){let n=0;const emit=(x,y,z,s,a,l,k)=>{if(a<.002||y<.02||n>=N)return;const j=n*3,f=n*4;ps[j]=x;ps[j+1]=y;ps[j+2]=z;attrs[f]=s;attrs[f+1]=a;attrs[f+2]=l;attrs[f+3]=k;n++;};
 for(let i=0;i<N;i++){const s=psd[i];if(i<380){const force=pulse(1.17,1.35,1.87,2.04,t);if(force<.001)continue;let u=(s.u+(t-1.08)*(.78+.25*s.h))%1,g=curveArr[s.j].getPoint(Math.min(1,u)),w=.08+.21*s.v;emit(g.x+w*Math.cos(s.a+u*7),g.y+w*Math.sin(s.a+t*4),g.z+w*Math.sin(s.a+u*6),s.d*(.6+.8*s.w),force*Math.sin(pi*u)*(.65+.31*s.u),s.h,0);}
 else if(i<650){const force=pulse(.41,.53,.95,1.3,t);if(force<.001)continue;let age=cl((t-.44)/.72),r=(.45+5.34*age)*(.85+.17*s.u);emit(Math.cos(s.a)*r,.065+(1-age)*s.v*.5*Math.sin(pi*age),Math.sin(s.a)*r,s.d*.82,force*(.35+.40*s.w),s.h,0);}
 else {const birth=3.45+(1-cl(s.p.y/H))*1.43+s.u*.38,age=t-birth;if(age<0||age>1.34)continue;const drift=age*(1.0+2.15*s.v),p=s.p;emit(p.x+drift+.17*Math.sin(age*5+s.a),Math.max(.02,p.y-age*(.36+.54*s.h)-.29*age*age),p.z+.27*age*(s.w-.5)*3,.034+.067*s.d*7,sm(0,.07,age)*(1-sm(.46,1.34,age))*(.26+.55*s.v)*(1-sm(5.60,6,t)),.34+.66*s.w,1);}}
 for(let i=0;i<psd.length;i+=9){const s=psd[i],force=pulse(2.84,3.08,3.42,3.68,t);if(force<.001)continue;const b=bladesSeed[i%MAX],u=sm(2.80,3.45,t);dive(b,u,moveP);emit(moveP.x,Math.max(.025,moveP.y),moveP.z,.065+.11*s.h,force*.44,s.h,1);}
 gg.setDrawRange(0,n);gg.attributes.position.needsUpdate=gg.attributes.grain.needsUpdate=true;pp.visible=n>0;}
 const sootN=27,smokeG=new T.IcosahedronGeometry(1,1),smokeMat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.FrontSide,uniforms:{tm:{value:0},power:{value:0}},vertexShader:`varying vec3 P,N,W;void main(){P=position;vec4 v=instanceMatrix*vec4(position,1.);mat3 im=mat3(instanceMatrix);N=normalize(mat3(modelMatrix)*im*(normal/vec3(dot(im[0],im[0]),dot(im[1],im[1]),dot(im[2],im[2]))));W=(modelMatrix*v).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(W,1.);}`,fragmentShader:`varying vec3 P,N,W;uniform float tm,power;`+n3+`void main(){float facing=abs(dot(normalize(cameraPosition-W),normalize(N)));float n=fb(P*3.1+vec3(tm*.34,-tm*.75,tm*.32));vec3 c=mix(vec3(.057,.048,.040),vec3(.27,.235,.194),.36+.63*n);gl_FragColor=vec4(c,power*pow(facing,.9)*smoothstep(.30,.83,n)*.58);`+fragEnd+'}'});
 const smoke=new T.InstancedMesh(smokeG,smokeMat,sootN);smoke.frustumCulled=false;particles.add(smoke);smoke.renderOrder=2;const soot=Array.from({length:sootN},()=>({u:rr(0,1),r:rr(.28,.9),v:rr(.48,1.42),x:rr(-1.92,1.8),z:rr(-1.78,1.6)}));
 function ashes(t){const f=pulse(3.49,3.75,5.22,5.93,t);smoke.visible=f>.001;if(!smoke.visible)return;smoke.material.uniforms.tm.value=t;smoke.material.uniforms.power.value=f;const dry=sm(3.48,5.5,t);
 for(let j=0;j<sootN;j++){const s=soot[j],a=(s.u+(t-3.5)*s.v*.32)%1,y=(1-dry)*9.2+s.r*1.7+.55*Math.sin(a*pi),p=V(s.x+a*(2.0+s.v*1.45),y,s.z+.3*Math.cos(a*pi+s.v)),rad=s.r*(.37+.87*a);tr(smoke,j,p,rad*(1.35+a),.17,s.u*5,.14,rad*.70,rad);}smoke.instanceMatrix.needsUpdate=true;}
 let dim=0;const save=[],b4=scene.onBeforeRender,a4=scene.onAfterRender;scene.onBeforeRender=function(...args){b4?.apply(this,args);save.length=0;const env=scene.children.find(o=>o.userData?.key?.isDirectionalLight);if(dim>0&&env)for(const o of env.children)if(o.isHemisphereLight||o.isDirectionalLight){save.push([o,o.intensity]);o.intensity*=1-dim;}};scene.onAfterRender=function(...args){for(const [o,v] of save)o.intensity=v;save.length=0;a4?.apply(this,args);};
 const origin=V(X,.06,Z),seedFrom=V(),seedAt=V();const allyGlow=C(0x63c789);
 return {update(t){
  dim=.22*pulse(2.34,2.56,2.79,2.94,t);
  const arm=sm(0,.17,t),throwing=sm(.18,.41,t),grow=sm(.40,1.20,t),heal=pulse(1.05,1.30,1.92,2.11,t),attack=pulse(2.71,2.85,3.02,3.20,t);
  caster.pose({cui:.035+.12*throwing-.11*grow+.21*attack,van:-.18*arm+.23*grow-.32*attack,vaiP:[-.58-1.12*arm+.57*throwing-.69*attack,.33+.17*grow,0],khuyuP:.91+.34*arm-.72*throwing+.20*attack,vaiT:[-.08-1.31*grow+.99*sm(1.84,2.4,t),.15+.24*grow,0],khuyuT:.50+.55*grow-.48*attack});
  caster.worldHand('P');caster.j.tayP.getWorldPosition(seedFrom);
  const f=(cl((t-.15)/.33))**1.45;seedAt.copy(seedFrom).lerp(origin,f);seedAt.y+=.81*Math.sin(pi*f);seedObj.position.copy(seedAt);seedObj.rotation.set(t*4,t*3.1,t*2.2);seedObj.scale.setScalar(.175*(1-sm(.475,.535,t)));seedObj.visible=t<.535;
  if(t<1.27||!full||lastTime<1.25){woody(Math.min(t,5.55));full=t>=1.25;}bU.tm.value=t;wood.visible=t>.475&&t<5.56;lastTime=t;
  bloomAt(t);leavesAt(t);petalsAt(t);grassAt(t);dust(t);ashes(t);
  let pulseHeal=heal*(.87+.13*Math.sin(t*9));greenMat.uniforms.tm.value=t;greenMat.uniforms.power.value=pulseHeal;for(const o of stems)o.visible=pulseHeal>.003;
  lamp.intensity=2.3*pulse(.42,.72,1.15,1.31,t)+5.1*pulseHeal+.64*pulse(5.55,5.80,5.97,6,t);crownLight.intensity=4.5*pulse(1.04,1.23,1.81,2.23,t);
  for(const x of registry){x.mat.emissive.copy(allyGlow);x.mat.emissiveIntensity=.09*pulse(0,.20,2.9,3.45,t)+.31*pulseHeal;}
  for(const {e,p,i} of sorted){let ally=allies.some(o=>o.i===i);const watch=sm(.41,.96,t)*(1-sm(2.3,2.8,t)),hold=pulse(2.50,2.70,2.81,2.98,t),hit=ally?0:pulse(3.04+i%3*.035,3.18+i%3*.025,3.35,3.73,t),lean=ally?heal*.13:0;let r=Math.hypot(p.x-X,p.z-Z),delta=.22*hit;
   e.root.position.set(p.x+(p.x-X)/Math.max(r,.4)*delta,0,p.z+(p.z-Z)/Math.max(r,.4)*delta);
   e.pose({cui:-.14*watch+.62*hit-.05*hold-lean,cuiDau:-.40*watch-.22*hold+.17*hit,nghieng:(i%2?1:-1)*.15*hit,y:.082*hit,vaiP:[-.12*watch-.87*hit-.22*heal*+ally,.12+.34*hit+.24*heal*+ally,0],vaiT:[-.18*watch-.57*hit,.12+.18*hit+.16*heal*+ally,0],duiP:-.19*hit,goiP:.35*hit});}
  fieldMat.uniforms.tm.value=t;field.visible=t>.40&&t<5.84;sprout.visible=t>5.30;sprout.scale.setScalar(.11+.89*sm(5.30,5.87,t));
 },dispose(){scene.onBeforeRender=b4;scene.onAfterRender=a4;for(const [o,v] of save)o.intensity=v;save.length=0;for(const x of registry){x.mat.dispose();x.m.material=x.before;}}};
}

