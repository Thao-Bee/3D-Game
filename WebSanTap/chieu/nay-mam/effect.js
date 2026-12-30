export const meta={id:'nay-mam',ten:'Nảy Mầm',nguoi:'Liễu Thanh Ngâm',he:'Mộc',loai:'Chiêu E',giay:3.6,tha:.67,bo:'hang',moTa:'Năm hạt roi đã gieo: mạch đất trỗi dậy, rễ mùa xuân khóa ba địch rồi tàn đi chỉ còn mầm.',nhip:[[0,'Mạch hạt'],[.23,'Vươn'],[.45,'Quấn'],[.60,'Nứt nở'],[1.8,'Thu xanh'],[3,'Mầm còn lại']]};
export function createEffect({THREE:T,scene,camera,caster,enemies,seed,rng}){
 const E=new T.Group();E.name='Nảy Mầm';scene.add(E);
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),rand=rng(seed^0x99102),R=(a,b)=>a+(b-a)*rand(),tau=Math.PI*2;
 const clamp=x=>Math.max(0,Math.min(1,x)),lerp=(a,b,u)=>a+(b-a)*u,smooth=(a,b,x)=>{let u=clamp((x-a)/(b-a));return u*u*(3-2*u)},pulse=(t,c,w)=>Math.exp(-Math.pow((t-c)/w,2));
 const mat=(c,roughness=.7,metalness=.01)=>new T.MeshStandardMaterial({color:c,roughness,metalness});
 const shadeEnd=`
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 `;
 const noise=`float h3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
 float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
 float fbm(vec3 p){return .62*n3(p)+.26*n3(p*2.13)+.12*n3(p*4.37);}`;
 const shoot=V(.02,.024,5.15),bases=enemies.map(e=>e.root.position.clone()),targets=[1,2,3];
 const specs0=[[-2.30,.50,1],[-.57,1.22,2],[1.52,.84,3],[-.98,-1.58,1],[2.27,-1.48,3]];
 const spots=specs0.map(([x,z,target],i)=>({i,p:V(x,.018,z),target,d:V(x,0,z).distanceTo(shoot),ph:R(0,tau)})).sort((a,b)=>a.d-b.d);
 spots.forEach((s,i)=>{s.rank=i;s.arr=.055+.17*i/4;s.begin=.23+.050*i/4;s.duration=.45-s.begin;});
 const light=new T.PointLight(0x8dd596,0,7.5,2),flashLight=new T.PointLight(0xcaf4c4,0,4.4,2);E.add(light,flashLight);
 const tmp=V(),dummy=new T.Object3D(),axis=V(0,1,0),tmp2=V(),q=new T.Quaternion();
 const darkwood=mat(0x3e2920,.85),brass=mat(0x6a5635,.4,.4),leather=mat(0x61412f,.82);
 function rod(rr,len,m,parent=E){const ob=new T.Mesh(new T.CylinderGeometry(rr*.82,rr,len,10),m);parent.add(ob);return ob;}
 function align(o,a,b,len=1){tmp.subVectors(b,a);o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(axis,tmp.clone().normalize());o.scale.y=tmp.length()/len}
 const handle=rod(.065,1,darkwood),ferrule=rod(.079,1,brass),grip=rod(.075,1,leather);
 const bowlN=7,segmentN=48,marks=8;
 // Rễ authored around the actual target's feet, then curl up to chest height. Ground branches add visible silhouette.
 const branches=[];
 function curve(pts){return new T.CatmullRomCurve3(pts,false,'centripetal',.48)}
 function addBranch(s,j,bind,targetAngle){
  const b=bases[s.target],p=s.p.clone(),a=targetAngle,ph=R(0,tau),ori=Math.atan2(p.z-b.z,p.x-b.x);
  let ptsB=[p.clone()],ptsA=[p.clone()];let h,rr,fold=R(.8,1.16),clock=s.begin+(j%3)*.008;
  if(bind){
   const endY=j===0?R(1.61,1.89):R(.92,1.51),turn=(j===0?1.04:.78)*tau*(j%2===0?1:-1),foot=b.clone().add(V(Math.cos(ori)*.45,0,Math.sin(ori)*.45));
   let reach=foot.clone().lerp(p,.34);reach.y=.10;ptsB.push(reach);let foot2=foot.clone();foot2.y=.24;ptsB.push(foot2);
   for(let k=0;k<=8;k++){let u=k/8,theta=ori+turn*u+a*.14,rad=lerp(.46,.38,u)+.055*Math.sin(3*theta),yy=.32+(endY-.32)*u,lean=.14*smooth(.34,1,u);
    ptsB.push(V(b.x+Math.cos(theta)*rad+lean*(b.x<0?-.8:b.x>0?.77:.13),yy,b.z+Math.sin(theta)*rad-.085*smooth(.34,1,u)));}
   let terminal=ptsB.at(-1).clone();terminal.add(V(Math.cos(ori+turn)*.20,.28,Math.sin(ori+turn)*.20));ptsB.push(terminal);
   // Before clasp, free fingers rise to one side; the main root has already grown from its own base.
   ptsA.push(reach.clone(),foot2.clone().add(V(Math.cos(ori)*.10,0,Math.sin(ori)*.10)));
   for(let k=0;k<=8;k++){let u=k/8,theta=ori+turn*u*.58+a*.12,rad=.56+.30*Math.sin(Math.PI*u),yy=.32+(endY-.28)*u;
    ptsA.push(V(b.x+Math.cos(theta)*rad,yy,b.z+Math.sin(theta)*rad));}
   let pA=ptsA.at(-1).clone();pA.add(V(Math.cos(ori+turn*.6)*.29,.30,Math.sin(ori+turn*.6)*.29));ptsA.push(pA);h=endY;rr=j===0?R(.131,.164):R(.102,.125);
  } else {
   const phi=a,dist=R(.64,1.38),tall=j===2?R(.70,1.16):R(.36,.82);let bend=R(-.82,.88),rad=R(.075,.125);
   for(let k=1;k<=8;k++){let u=k/8,th=phi+bend*Math.sin(u*2.1),r=dist*Math.pow(u,.83),y=.05+Math.sin(u*Math.PI*.58)*tall;let pos=p.clone().add(V(Math.cos(th)*r,y,Math.sin(th)*r));ptsA.push(pos);ptsB.push(pos.clone().add(V(-.085*u*Math.cos(th),-.037*u,-.085*u*Math.sin(th))));}
   h=tall;rr=rad;
  }
  const ca=curve(ptsA),cb=curve(ptsB),samples=96;
  ca.arcLengthDivisions=256;cb.arcLengthDivisions=256;ca.updateArcLengths();cb.updateArcLengths();
  let f=(clock-s.begin);branches.push({s,j,bind,rr,h,ph,clock,end:.45,R0:ca.getSpacedPoints(samples),R1:cb.getSpacedPoints(samples),ph2:R(0,tau),tw:R(-.48,.48),frags:[],leaf:null});
 }
 for(const s of spots){let a=s.ph,n=s.i%2===0?4:5;for(let j=0;j<n;j++)addBranch(s,j,j===0||(j===1&&s.i<3),a+j*tau/n);}
 // Buffer stores exact root surfaces (8-sided cross-sections, axial variation and tapered tips).
 const P=[],UV=[],MD=[],W=[];
 for(let i=0;i<branches.length;i++){const b=branches[i];b.idx=i;b.nseg=segmentN;b.start=i*segmentN*marks*6/2;for(let k=0;k<8;k++){const ang=R(0,tau);b.frags.push({a:ang,v:V(Math.cos(ang)*R(.25,.86),R(.08,.48),Math.sin(ang)*R(.25,.86)),spin:R(-4.8,4.8),age:R(0,.115),scale:R(.86,1.08)});}}
 const PV=7*(marks+1)+2,GN=branches.length*8*PV,verts=new Float32Array(GN*3),uvs=new Float32Array(GN*2),data=new Float32Array(GN*3),normal=new Float32Array(GN*3),geom=new T.BufferGeometry(),indices=[];
 for(let j=0;j<branches.length*8;j++){let o=j*PV,rs=marks+1;
  for(let i=0;i<6;i++)for(let k=0;k<marks;k++){let a=o+i*rs+k,b=a+rs;indices.push(a,a+1,b,a+1,b+1,b)}
  for(let k=0;k<marks;k++){indices.push(o+7*rs,o+k+1,o+k,o+7*rs+1,o+6*rs+k,o+6*rs+k+1)}
 }
 geom.setAttribute('position',new T.BufferAttribute(verts,3).setUsage(T.DynamicDrawUsage));geom.setAttribute('normal',new T.BufferAttribute(normal,3).setUsage(T.DynamicDrawUsage));geom.setAttribute('uv',new T.BufferAttribute(uvs,2).setUsage(T.DynamicDrawUsage));geom.setAttribute('sapData',new T.BufferAttribute(data,3).setUsage(T.DynamicDrawUsage));geom.setIndex(indices);geom.boundingSphere=new T.Sphere(V(0,1,0),12);
 const bark=mat(0xa88862,.78);bark.vertexColors=false;
 bark.onBeforeCompile=shader=>{
  shader.vertexShader='attribute vec3 sapData;varying vec3 twig;varying vec2 barkUV;varying vec3 barkPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntwig=sapData;barkUV=uv;barkPos=position;');
  shader.fragmentShader='varying vec3 twig;varying vec2 barkUV;varying vec3 barkPos;\n'+noise+'\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  // Longitudinal timber grain, interlocked with an irregular darker bark grain.
  vec2 p=barkUV; float curveNoise=fbm(vec3(p.x*7.,p.y*4.8,twig.z*3.));
  float grooves=sin(p.y*68.+p.x*9.+curveNoise*6.3+twig.z*14.);
  float ridges=pow(1.-abs(grooves),4.)*.52;
  float knot=pow(.5+.5*sin(p.y*24.6+p.x*11.+p.y*curveNoise*8.0),5.);
  float speck=fbm(vec3(p.x*19.,p.y*37.,twig.z*7.));
  vec3 barkBase=mix(vec3(.097,.054,.030),vec3(.30,.186,.111),.25+.65*speck);barkBase*=1.-.57*ridges-.19*knot;
  vec3 grey=mix(vec3(.023,.023,.021),vec3(.17,.159,.141),speck);float moss=smoothstep(.50,.85,curveNoise+smoothstep(.46,.97,p.x)*.19)*twig.x*(1.-twig.y);barkBase=mix(barkBase,vec3(.041,.19,.066),moss*.81);diffuseColor.rgb=mix(barkBase,grey,twig.y);
  `).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
  float ripple=abs(sin(barkUV.y*13.2+barkUV.x*6.0+fbm(vec3(barkUV.x*5.5,barkUV.y*6.4,twig.z*2.))*2.6+twig.z*3.7));float pixel=min(.19,fwidth(ripple));float sap=(1.-smoothstep(.020,.19+pixel*.56,ripple))*(.95-.45*pixel);
  float fracture=smoothstep(.32,.68,fbm(vec3(barkUV.x*13.5,barkUV.y*19.,twig.z*3.0)));
  totalEmissiveRadiance+=vec3(.024,.25,.037)*sap*(.49+.51*fracture)*twig.x*(1.-twig.y)*1.67;
  `);
 };
 const timber=new T.Mesh(geom,bark);timber.name='Rễ gỗ phân đoạn';timber.castShadow=true;timber.receiveShadow=true;timber.frustumCulled=false;E.add(timber);
 const tangent=V(),side=V(),up=V(0,1,0),other=V(),aPos=V(),bPos=V(),cPos=V(),dPos=V(),pA=V(),tmpB=V(),pp=V(),nA=V(),nB=V(),rot=new T.Quaternion();
 function sample(b,u,m,out){let v=clamp(u)*96,k=Math.min(95,Math.floor(v)),f=v-k;out.copy(b.R0[k]).lerp(b.R0[k+1],f);pA.copy(b.R1[k]).lerp(b.R1[k+1],f);return out.lerp(pA,m)}
 function rootGrow(b,t){return Math.pow(smooth(b.clock,b.end,t),1.10)}
 function wrap(t){return smooth(.45,.60,t)}
 function vitality(u,t,b){const on=smooth(.600,.635,t)*(.60+.62*pulse(t,.644,.045)),decay=smooth(1.80+(1-u)*.71,2.19+(1-u)*.72,t);return on*(1-decay)}
 function branchPt(b,u,t,out){const w=wrap(t);sample(b,u,w,out);
  const tight=(pulse(t,.592,.043)*.072+pulse(t,1.09,.075)*.040+pulse(t,1.61,.063)*.047)*(t>=.45?1:0)*Math.sin(u*Math.PI/2);
  if(b.bind){out.x+=(bases[b.s.target].x-out.x)*tight;out.z+=(bases[b.s.target].z-out.z)*tight;}
  else {out.y+=tight*.10;}
  return out;
 }
 function frame(b,u,t,pi,nb,sd){branchPt(b,u,t,pi);branchPt(b,Math.min(1,u+.007),t,nb);branchPt(b,Math.max(0,u-.007),t,sd);tangent.subVectors(nb,sd).normalize();
  side.crossVectors(up,tangent);if(side.lengthSq()<.0001)side.crossVectors(V(1,0,0),tangent);side.normalize();other.crossVectors(tangent,side).normalize();
 }
 const rings=Array.from({length:segmentN+1},()=>Array.from({length:marks},()=>({p:V(),n:V()})));
 const ringStride=marks+1,pieceVerts=7*ringStride+2;let vi=0;
 const originCenter=V(),fallAxis=V(),transOffset=V(),ringCenter=V(),storedN=V(),storedP=V();
 function write(p,n,u,phi,sap,dry,ph,move,matScale,center){
   if(move){storedP.copy(p).sub(center).multiplyScalar(matScale).applyQuaternion(rot).add(center).add(transOffset);storedN.copy(n).applyQuaternion(rot);p=storedP;n=storedN;}
   const v=vi*3,v2=vi*2;verts[v]=p.x;verts[v+1]=p.y;verts[v+2]=p.z;normal[v]=n.x;normal[v+1]=n.y;normal[v+2]=n.z;uvs[v2]=u;uvs[v2+1]=phi;data[v]=sap;data[v+1]=dry;data[v+2]=ph;vi++;
 }
 function drawRoots(t){vi=0;let visible=0;
  for(const b of branches){const g=rootGrow(b,t),live=g>.001&&t<3.03;if(live)visible++;
   if(live)for(let k=0;k<=segmentN;k++){let u=g*k/segmentN,rz=1-.80*Math.pow(u,1.28),tip=Math.pow(clamp((g-u)/.073),.52);
    let rootRad=b.rr*rz*(.025+.975*tip)*(1+.12*Math.sin(b.ph+u*42)+.075*Math.sin(b.ph2+u*113));frame(b,u,t,pp,aPos,bPos);
    for(let l=0;l<marks;l++){let a=l*tau/marks+b.ph2*.45+u*b.tw,r=rootRad*(1+.09*Math.sin(3*a+u*13+b.ph)+.055*Math.cos(5*a+u*23)),r0=rings[k][l];
     r0.n.copy(side).multiplyScalar(Math.cos(a)).addScaledVector(other,Math.sin(a));r0.p.copy(pp).addScaledVector(r0.n,r);}
   }
   for(let fg=0;fg<8;fg++){const piece=b.frags[fg],piv=g*(fg*6+3)/segmentN,br=1.93+(1-(fg+.5)/8)*.72+piece.age,age=Math.max(0,t-br),fade=1-smooth(.19+.1*piece.age,.34+.13*piece.age,age),move=age>0;
    if(!live||fade<.004){for(let j=0;j<pieceVerts;j++)write(b.s.p,up,0,0,0,0,0,false,0,b.s.p);continue;}
    const center=branchPt(b,piv,t,originCenter);
    if(move){fallAxis.set(Math.cos(piece.a),.25,Math.sin(piece.a)).normalize();rot.setFromAxisAngle(fallAxis,piece.spin*age);transOffset.copy(piece.v).multiplyScalar(age);transOffset.y=Math.max(.03-center.y,piece.v.y*age-4.6*age*age);}
    const dry=smooth(1.80+(1-piv)*.7,2.20+(1-piv)*.73,t);
    for(let j=0;j<=6;j++){let k=fg*6+j,u=g*k/segmentN,sp=vitality(u,t,b);for(let l=0;l<=marks;l++){let r0=rings[k][l%marks];write(r0.p,r0.n,u,l/marks,sp,dry,b.ph/tau,move,fade,center)}}
    for(let end=0;end<2;end++){let k=fg*6+end*6,u=g*k/segmentN;
     ringCenter.set(0,0,0);for(let r0 of rings[k])ringCenter.add(r0.p);ringCenter.multiplyScalar(1/marks);
     branchPt(b,Math.min(1,u+.008),t,aPos);branchPt(b,Math.max(0,u-.008),t,bPos);tangent.subVectors(aPos,bPos).normalize().multiplyScalar(end?1:-1);write(ringCenter,tangent,u,.5,0,dry,b.ph/tau,move,fade,center);
    }
   }
  }
  for(const a of Object.values(geom.attributes))a.needsUpdate=true;timber.visible=visible>0;
 }
 // Mạch chạy dưới mặt đất: một thân liên tục màu tối với đầu sáng hẹp đi dọc đúng quãng đường gieo hạt.
 const floorMat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:`varying vec2 v;varying float rank;attribute float iRank;void main(){v=uv;rank=iRank;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform float t;varying vec2 v;varying float rank;void main(){float endT=.055+.17*rank/4.,q=clamp(t/endT,0.,1.);float edge=abs(v.y-.5)*2.;
 float line=exp(-13.*edge*edge),border=pow(max(0.,1.-edge),1.7),trail=smoothstep(0.,.08,q-v.x);
 float fire=exp(-pow((v.x-q)/.07,2.))*step(0.,q-v.x+.025)*(1.-smoothstep(.21,.30,t));
 float fade=1.-smoothstep(1.9,2.7,t),after=1.-smoothstep(.23,.52,t)*.80,r=.5+.5*sin(v.x*80.+rank*13.);
 vec3 color=mix(vec3(.022,.059,.026),vec3(.18,.68,.24),(trail*.43+fire*.48)*line);float a=(.69*border*trail*after+.78*fire*line)*fade;
 gl_FragColor=vec4(color,a);${shadeEnd}}`,uniforms:{t:{value:0}}});
 let fP=[],fU=[],fR=[],fIx=[];
 for(const s of spots){const path=curve([shoot.clone(),shoot.clone().lerp(s.p,.24).add(V(s.ph*.045,0,-.12)),shoot.clone().lerp(s.p,.61).add(V(Math.sin(s.ph)*.45,0,.15)),s.p.clone()]);
  for(let k=0;k<=44;k++){const u=k/44,p=path.getPointAt(u),tang=path.getTangentAt(u),bar=V(-tang.z,0,tang.x).normalize(),wd=.03+.085*Math.sin(k*2.63+s.ph)**2;
   p.y=.008+.00035*s.rank;let offset=fP.length/3;for(let j=0;j<2;j++){let a=p.clone().addScaledVector(bar,wd*(j===0?-1:1));fP.push(...a.toArray());fU.push(u,j);fR.push(s.rank)}if(k)fIx.push(offset-2,offset,offset-1,offset-1,offset,offset+1);
  }}
 const floGeo=new T.BufferGeometry();floGeo.setAttribute('position',new T.Float32BufferAttribute(fP,3));floGeo.setAttribute('uv',new T.Float32BufferAttribute(fU,2));floGeo.setAttribute('iRank',new T.Float32BufferAttribute(fR,1));floGeo.setIndex(fIx);const veins=new T.Mesh(floGeo,floorMat);veins.renderOrder=1;E.add(veins);
 const seedMat=mat(0x557c36,.67),podGeo=new T.SphereGeometry(1,12,8),seeds=[];seedMat.emissive=new T.Color(0x4fc978);
 for(const s of spots){let ob=new T.Mesh(podGeo,seedMat);E.add(ob);ob.position.copy(s.p).add(V(0,.065,0));seeds.push(ob)}
 const earth=mat(0x3a3228,.985),earthShade=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:`varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 v;uniform float alpha;uniform float ph;uniform float sap;${noise}
 void main(){float r=length(v),th=atan(v.y,v.x),n=fbm(vec3(v*5.8,ph));float soil=(1.-smoothstep(.40,1.,r+(n-.45)*.30))*(.75+.25*n);
 float crack=1.-smoothstep(.02,.12,abs(sin(th*4.5+r*10.+4.*n)));crack*=smoothstep(.12,.27,r)*(1.-smoothstep(.72,.98,r));
 vec3 c=mix(vec3(.015,.011,.008),vec3(.065,.046,.022),n);c=mix(c,vec3(.035,.23,.070),clamp(crack*sap*.95+exp(-3.5*r*r)*sap*.31,0.,1.));
 gl_FragColor=vec4(c,alpha*soil*(.65+.26*crack));${shadeEnd}}`});
 const flats=[];let quad=new T.PlaneGeometry(2,2);quad.rotateX(-Math.PI/2);
 for(const s of spots){let m=earthShade.clone();m.uniforms={alpha:{value:0},ph:{value:s.ph},sap:{value:0}};const obj=new T.Mesh(quad,m);obj.position.copy(s.p);obj.position.y=.012;E.add(obj);obj.renderOrder=0;flats.push(obj)}
 const dirtP=[0,.13,0],dirtK=[],dirtRad=[.28,.60,.85,1.0];
 for(let j=0;j<4;j++)for(let k=0;k<24;k++){let ang=k*tau/24,rr=dirtRad[j]*(1+.15*Math.sin(ang*7.+.5*j)+.09*Math.sin(ang*3.2));
   dirtP.push(rr*Math.cos(ang),[.118,.072,.020,.002][j]+(j===3?0:.018*Math.cos(ang*5.1)),rr*Math.sin(ang));
   let v=1+j*24+k,w=1+j*24+(k+1)%24;if(j===0)dirtK.push(0,w,v);else dirtK.push(v-24,w-24,v,v,w-24,w);
 }
 const dirtGeo=new T.BufferGeometry();dirtGeo.setAttribute('position',new T.Float32BufferAttribute(dirtP,3));dirtGeo.setIndex(dirtK);dirtGeo.computeVertexNormals();
 const dirtMat=mat(0x4a3d2b,.94);
 dirtMat.onBeforeCompile=sh=>{sh.vertexShader='varying vec3 dirtLocal;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n dirtLocal=position;');
 sh.fragmentShader='varying vec3 dirtLocal;\n'+noise+'\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float n=fbm(vec3(dirtLocal.xz*15.5,dirtLocal.y*8.));float r=length(dirtLocal.xz)+.25*(n-.5);float edge=1.-smoothstep(.70,1.0,r);float dith=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.54);if(dith>edge)discard;
   diffuseColor.rgb*=.58+1.12*n;
 `);};
 const mounds=new T.InstancedMesh(dirtGeo,dirtMat,spots.length);mounds.castShadow=true;mounds.receiveShadow=true;mounds.frustumCulled=false;E.add(mounds);
 const chunks=[];for(const s of spots)for(let k=0;k<12;k++){let a=R(0,tau),r=R(.18,.47);chunks.push({s,a,r,len:R(.08,.20),h:R(.027,.075),ph:R(0,tau),v:R(.2,.73)})}
 const clod=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),earth,chunks.length);clod.castShadow=true;clod.receiveShadow=true;clod.frustumCulled=false;E.add(clod);
 function floor(t){floorMat.uniforms.t.value=t;veins.visible=t<2.7;seedMat.emissiveIntensity=.53+.24*Math.sin(t*6);
   spots.forEach((s,i)=>{let wake=smooth(s.arr-.035,s.arr+.015,t),live=1-smooth(s.begin+.015,s.begin+.09,t),sh=seeds[i];sh.visible=t<s.begin+.1;sh.scale.set(.095*live,.057*live*(.82+.20*Math.sin(t*5+s.ph)),.076*live);sh.material=seedMat;
   const soil=flats[i],sa=smooth(s.arr-.02,s.begin+.02,t)*(1-smooth(2.80,3.22,t));soil.visible=sa>.002;soil.scale.setScalar((.68+.11*(s.i%2))*(.74+.26*wake));soil.material.uniforms.alpha.value=sa*.93;soil.material.uniforms.sap.value=(.34+.50*pulse(t,s.arr,.07)+.39*pulse(t,.64,.09))*(1-smooth(1.84,2.79,t));});
   mounds.visible=t>.03&&t<3.27;
   spots.forEach((s,i)=>{let grow=smooth(s.arr-.045,s.begin+.025,t),gone=1-smooth(2.78,3.25,t);
    dummy.position.copy(s.p);dummy.position.y=.003;dummy.rotation.set(0,s.ph,0);dummy.scale.set((.58+.09*(i%2))*grow,1.75*grow*gone,(.49+.07*(i%3))*grow);dummy.updateMatrix();mounds.setMatrixAt(i,dummy.matrix)});mounds.instanceMatrix.needsUpdate=true;
   clod.visible=t>.055&&t<3.26;
   chunks.forEach((x,i)=>{const age=t-x.s.arr,u=smooth(0,.12,age),end=1-smooth(2.83,3.25,t),jump=Math.max(0,(t-x.s.begin-.025)*x.v*1.4-5*(t-x.s.begin-.025)**2);
     dummy.position.copy(x.s.p).add(V(Math.cos(x.a)*x.r*(.76+.35*u),.012+.023*u+x.h*.26+jump,Math.sin(x.a)*x.r*(.76+.35*u)));
     dummy.rotation.set(x.ph*.3+u*.38,x.a,x.ph*.52+u*.63);dummy.scale.set(x.len*u*end,x.h*u*end,x.len*.69*u*end);dummy.updateMatrix();clod.setMatrixAt(i,dummy.matrix)});
   clod.instanceMatrix.needsUpdate=true;
 }
 // Leaf with a raised rib, cupped lobes and tapered tip; petal is a different mesh, not a billboard.
 function blade(flower=false){const ps=[],cc=[],ii=[],rows=12,cols=8;
  const cold0=new T.Color(flower?0xb86781:0x173f26),cold1=new T.Color(flower?0xf5ccd9:0x69b977),rib=new T.Color(flower?0xc88d9e:0x9db962);
  for(let j=0;j<=rows;j++)for(let k=0;k<=cols;k++){let u=j/rows,v=2*k/cols-1,ww=Math.pow(Math.sin(Math.PI*u),flower?.69:.84)*(flower?.50:.35),lobe=flower?1+.09*Math.sin(u*21.4)*v*v:1+.035*Math.sin(u*43)*Math.abs(v);
    let x=ww*v*lobe,y=flower?.22*Math.sin(Math.PI*u*.83)+.16*v*v*Math.sin(Math.PI*u):.16*Math.sin(Math.PI*u)-.13*v*v*Math.sin(Math.PI*u);
    ps.push(x,y,u);let col=cold0.clone().lerp(cold1,smooth(.04,.72,u)*(.67+.29*Math.sin(u*9.7)*v*v));
    let veins=1-smooth(.020,.080,Math.abs(v)),v2=1-smooth(.018,.06,Math.abs(Math.sin(u*22.-Math.abs(v)*2.7))*.48);
    col.lerp(rib,flower?veins*.12:veins*.42+v2*.18*Math.sin(Math.PI*u));cc.push(col.r,col.g,col.b);
    if(j&&k){let idx=j*(cols+1)+k;ii.push(idx-cols-2,idx-cols-1,idx,idx-cols-2,idx,idx-1);}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(ps,3));g.setAttribute('color',new T.Float32BufferAttribute(cc,3));g.setIndex(ii);g.computeVertexNormals();return g;
 }
 const leafM=mat(0xffffff,.62);leafM.vertexColors=true;leafM.side=T.DoubleSide;leafM.roughness=.62;
 const petalM=mat(0xffffff,.54);petalM.vertexColors=true;petalM.side=T.DoubleSide;
 const leafG=blade(),petalG=blade(true),leaves=[],blooms=[],fallpetals=[];
 branches.forEach((b,i)=>{const n=b.bind?7:6;for(let j=0;j<n;j++)leaves.push({b,u:b.bind?(.69+j*.047):(.56+j*.078),ang:b.ph+j*2.39996,scale:R(.26,.49),phase:R(0,tau),age:R(0,.11),speed:R(.3,.9)})});
 for(const s of spots){const avail=branches.filter(b=>b.s===s && !b.bind);for(let j=0;j<(s.i%2===0?2:1);j++){
  let b=avail[j%avail.length];if(j===0&&s.i===1)b=branches.find(b=>b.s===s&&b.bind);if(j===0&&s.i===4)b=branches.find(b=>b.s===s&&b.bind);
  const a=.77+s.i*.08,ph=R(0,tau);let bloom={s,b,u:.97,ph,rad:R(.28,.39),a,age:R(.02,.15),n:7};blooms.push(bloom);
  for(let k=0;k<5;k++)fallpetals.push({bloom,ang:R(0,tau),r:R(.025,.16),phase:R(0,tau),sp:R(.3,.56),start:.87+k*.138+R(0,.20),sz:R(.125,.21)});
 }}
 const leafObj=new T.InstancedMesh(leafG,leafM,leaves.length+4),flower=new T.InstancedMesh(petalG,petalM,blooms.length*14+fallpetals.length),stamen=new T.InstancedMesh(new T.SphereGeometry(1,10,6),mat(0xd7bf68,.66),blooms.length*5);
 for(const [o,nm] of [[leafObj,'Lá non'],[flower,'Hoa nở và cánh hoa rơi'],[stamen,'Nhụy hoa']]){o.name=nm;o.frustumCulled=false;o.castShadow=o!==stamen;E.add(o)}
 const leafColor=new T.Color(),targetDir=V(),vtemp=V(),unitZ=V(0,0,1),flowerP=V(0,1,0);
 function instance(obj,i,pt,dir,sx,sy,sz,spin=0){dummy.position.copy(pt);dummy.quaternion.setFromUnitVectors(unitZ,dir.clone().normalize());if(spin)dummy.quaternion.multiply(q.setFromAxisAngle(unitZ,spin));dummy.scale.set(sx,sy,sz);dummy.updateMatrix();obj.setMatrixAt(i,dummy.matrix)}
 const budCenter=spots[1].p.clone().add(V(0,.025,0));
 function flora(t){let idx=0;leafObj.visible=t>.6&&t<3.55;flower.visible=t>.6&&t<3.18;stamen.visible=t>.6&&t<2.99;
   for(const l of leaves){const start=.604+l.age*.55,g=smooth(start,start+.15,t),dry=smooth(1.81+(1-l.u)*.61,2.24+(1-l.u)*.64,t),release=1.94+(1-l.u)*.62+l.age,age=Math.max(0,t-release),decay=1-smooth(.30,.60,age);
     branchPt(l.b,l.u,t,tmp);let a=l.ang+.090*Math.sin(t*3.4+l.phase)*(1-dry),fold=(1-g)*.8;
     targetDir.set(Math.cos(a),.24+fold+.17*Math.sin(l.phase),Math.sin(a));if(age>0){tmp.add(V(Math.cos(a)*age*l.speed,Math.max(.025-tmp.y,.12*age-1.8*age*age),Math.sin(a)*age*l.speed));targetDir.y+=.68*Math.sin(l.phase+7*age);}
     const sc=l.scale*g*decay;instance(leafObj,idx,tmp,targetDir,sc*(.78+.22*g),sc,sc,Math.sin(l.ang*4.)*.53+age*5.7);leafColor.setRGB(lerp(.91,.41,dry),lerp(1,.31,dry),lerp(.90,.12,dry));leafObj.setColorAt(idx++,leafColor);
   }
   // One small seedling remains after every mature root has gone. It sprouts rather than popping in.
   for(let j=0;j<4;j++){let a=j*tau/4,g=smooth(2.68,2.96,t)*(1-smooth(3.38,3.59,t)),p=budCenter.clone().add(V(0,.025+j*.018,0));targetDir.set(Math.cos(a)*.6,1.1+j*.18,Math.sin(a)*.6);instance(leafObj,idx,p,targetDir,.19*g,.21*g,.31*g);leafObj.setColorAt(idx++,leafColor.setRGB(.85,1,.82));}
   leafObj.instanceMatrix.needsUpdate=true;leafObj.instanceColor.needsUpdate=true;
   idx=0;let si=0;
   for(const w of blooms){branchPt(w.b,w.u,t,flowerP);flowerP.y+=.012;let g=smooth(.60+w.age*.20,.83+w.age*.31,t),dry=smooth(1.86+w.age,2.32+w.age,t),end=1-smooth(2.16+w.age,2.74+w.age,t);
    for(let p=0;p<14;p++){let j=p%7,layer=p<7?0:1,ang=j*tau/7+w.ph+layer*.41,dir=V(Math.cos(ang),lerp(.81,.19+layer*.23,g),Math.sin(ang)),sc=w.rad*g*end*(layer?.56:1);
      let dr=clamp((t-2.05-.033*j)/.52);let pos=flowerP.clone().add(V(Math.cos(ang)*dr*.40,-Math.min(flowerP.y-.035,1.8*dr*dr)+.014*layer,Math.sin(ang)*dr*.40));instance(flower,idx,pos,dir,sc*(1-.08*layer),sc,sc,.31*Math.sin(j*2.1+w.ph));flower.setColorAt(idx++,leafColor.setRGB(lerp(1,.63,dry),lerp(1,.50,dry),lerp(.97,.35,dry)));
    }
    for(let j=0;j<5;j++){let a=j*tau/5+w.ph;dummy.position.copy(flowerP).add(V(Math.cos(a)*.041*g,.055*g,Math.sin(a)*.041*g));dummy.rotation.set(0,a,0);dummy.scale.set(.027*g*end,.033*g*end,.027*g*end);dummy.updateMatrix();stamen.setMatrixAt(si++,dummy.matrix)}
   }
   for(const p of fallpetals){const age=t-p.start,life=p.sp+1.35,g=age>0?1-smooth(life-.26,life,age):0;let w=p.bloom;branchPt(w.b,w.u,t,flowerP);
    let d=Math.max(0,age),x=Math.cos(p.ang)*d*.31+Math.sin(d*3.1+p.phase)*d*.085,z=Math.sin(p.ang)*d*.37+Math.cos(d*2.2+p.phase)*d*.11,y=Math.max(.025-flowerP.y,-.42*d-.08*d*d);
    flowerP.add(V(x+p.r*Math.cos(p.ang),y,z+p.r*Math.sin(p.ang)));instance(flower,idx,flowerP,V(Math.cos(d*2.2+p.phase),.5*Math.sin(d*7.1+p.phase),Math.sin(d*2.2+p.phase)),p.sz*g,p.sz*g,p.sz*g,d*4.3+p.phase);flower.setColorAt(idx++,leafColor.setRGB(1,.91,.94));
   }
   flower.instanceMatrix.needsUpdate=flower.instanceColor.needsUpdate=stamen.instanceMatrix.needsUpdate=true;
 }
 // Fine points: dirt thrown off each seed, pollen, dark brown crumbs, and a small amount of soft cold green qi.
 const seedsParticle=Array.from({length:280},()=>({u:R(0,1),v:R(0,1),a:R(0,tau),ph:R(0,tau),b:spots[Math.floor(rand()*5)],x:R(.0,1)}));
 const pg=new T.BufferGeometry(),pa=new Float32Array(840),pd=new Float32Array(1120);
 pg.setAttribute('position',new T.BufferAttribute(pa,3).setUsage(T.DynamicDrawUsage));pg.setAttribute('dat',new T.BufferAttribute(pd,4).setUsage(T.DynamicDrawUsage));pg.boundingSphere=new T.Sphere(V(),9);
 const pts=new T.Points(pg,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.NormalBlending,vertexShader:`attribute vec4 dat;varying vec4 d;void main(){d=dat;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(dat.x*996./max(1.,-p.z),1.,88.);}`,
 fragmentShader:`varying vec4 d;${noise}void main(){vec2 p=gl_PointCoord*2.-1.;float r=length(p);float n=fbm(vec3(p*4.,d.w));float mask=(1.-smoothstep(.23,1.,r+(n-.48)*.27))*(1.-smoothstep(.76,1.,r));vec3 c=d.z<.5?mix(vec3(.065,.039,.022),vec3(.15,.096,.047),n):d.z<1.5?vec3(.31,.55,.18):mix(vec3(.055,.038,.022),vec3(.19,.13,.074),n);float a=mask*d.y;if(d.z>0.5)a*=exp(-r*r*3.);gl_FragColor=vec4(c,a);${shadeEnd}}`}));
 E.add(pts);pts.renderOrder=6;pts.frustumCulled=false;
 function particles(t){let n=0;for(let i=0;i<seedsParticle.length;i++){const r=seedsParticle[i],s=r.b,p=s.p,kind=i<100?0:i<180?1:2;
   let start=kind===0?s.begin+R0(r.v,.008,.16):kind===1?.60+R0(r.v,.0,.34):1.97+R0(r.v,.0,.78),age=t-start,life=kind===0?.33:kind===1?.61:.65;if(age<0||age>life)continue;
   let drift=kind===2?.40:kind===1?.23:.78,rad=.16+age*drift+r.u*.27,y=kind===0?Math.max(.025,.06+age*(.42+r.v*.85)-2.8*age*age):kind===1?.30+r.u*.94+age*.24:Math.max(.024,(.22+r.u*1.15)+age*.22-4.0*age*age);
   pa.set([p.x+Math.cos(r.a)*rad,y,p.z+Math.sin(r.a)*rad],n*3);pd.set([kind===0?.10+.23*r.x:kind===1?.022+.05*r.x:(i%4===0?.19+.17*r.x:.035+.071*r.x),Math.sin(age/life*Math.PI)**.7*(kind===0?.75:.55),kind,r.ph],n*4);n++;
 }pg.setDrawRange(0,n);pts.visible=n>0;pg.attributes.position.needsUpdate=pg.attributes.dat.needsUpdate=true;}
 const R0=(u,a,b)=>a+(b-a)*u;
 // Whip handle touches the floor; the actual hand guides the grip in world space.
 const lashN=34,lashR=6,lp=new Float32Array((lashN+1)*lashR*3),lig=[],lg=new T.BufferGeometry();
 for(let j=0;j<lashN;j++)for(let k=0;k<lashR;k++){let a=j*lashR+k,b=j*lashR+(k+1)%lashR;lig.push(a,b,a+lashR,b,b+lashR,a+lashR)}
 lg.setAttribute('position',new T.BufferAttribute(lp,3).setUsage(T.DynamicDrawUsage));lg.setIndex(lig);lg.boundingSphere=new T.Sphere(V(),9);
 const lash=new T.Mesh(lg,leather);E.add(lash);lash.frustumCulled=false;
 function weapon(t){const g=smooth(0,.055,t),stand=smooth(.21,.49,t),pose=1-stand;caster.pose({y:-.18*g*pose,cui:.42*g*pose,van:-.18*g*pose,vaiP:[-.45*g*pose-1.18*(1-pose)*(1-smooth(.62,.94,t)),.12+.32*g*pose,-.26*g*pose],khuyuP:.12-.07*g*pose,vaiT:[-.28*g*pose,.12+.48*g*pose,0],duiP:.30*g*pose,goiP:-.35*g*pose,duiT:.27*g*pose,goiT:-.36*g*pose});
  const hand=caster.worldHand('P'),end=hand.clone().add(V(.02,-.78,.05));end.lerp(shoot,g*pose);end.y=Math.max(.026,end.y);const se=hand.clone().lerp(end,.08),ee=hand.clone().lerp(end,.34),ff=hand.clone().lerp(end,.69),fe=hand.clone().lerp(end,.82);
  align(handle,hand,end);align(grip,se,ee);align(ferrule,ff,fe);const vis=t<.66;handle.visible=ferrule.visible=grip.visible=lash.visible=vis;if(!vis)return;
  const curveL=curve([end.clone(),end.clone().add(V(.12,.14*stand,.26)),end.clone().add(V(.80,.13+stand*.48,.49)),end.clone().add(V(.99,.08+stand*.30,-.18)),end.clone().add(V(.43,.052+stand*.16,-.68)),end.clone().add(V(.05,.046,-.34))]);
  for(let k=0;k<=lashN;k++){const u=k/lashN,p=curveL.getPointAt(u),d=curveL.getTangentAt(u),side=V(-d.z,0,d.x).normalize(),other=V().crossVectors(d,side),r=.044*Math.pow(1-.94*u,1.6);
   for(let j=0;j<lashR;j++){const a=j*tau/lashR;lp.set(p.clone().addScaledVector(side,r*Math.cos(a)).addScaledVector(other,r*Math.sin(a)).toArray(),(k*lashR+j)*3)}}
  lg.attributes.position.needsUpdate=true;lg.computeVertexNormals();
 }
 function react(t){enemies.forEach((e,i)=>{if(!targets.includes(i)){e.root.position.copy(bases[i]);e.pose();return}
    const pull=smooth(.45,.6,t)*(1-smooth(1.88,2.7,t)),hit=(pulse(t,.6,.040)+.33*pulse(t,1.09,.067)+.35*pulse(t,1.61,.062)),sign=i===1?-1:i===3?1:-.13;
    e.root.position.copy(bases[i]).add(V(sign*.085*pull, -.04*pull, -.045*pull));e.pose({nghieng:sign*.21*pull+sign*.035*hit,cui:-.13*pull-.035*hit,van:sign*.12*pull,vaiP:[-.22*pull,.12+.10*pull,0],vaiT:[-.27*pull,.12+.13*pull,0],khuyuP:.12+.45*pull,khuyuT:.12+.39*pull});});
 }
 function rest(){E.children.forEach(o=>{if(!o.isLight)o.visible=false});light.intensity=flashLight.intensity=0;caster.pose();enemies.forEach((e,i)=>{e.root.position.copy(bases[i]);e.pose()});}
 return {update(t){
  if(t>=3.58){rest();return}weapon(t);react(t);floor(t);drawRoots(t);flora(t);particles(t);
  light.position.set(.2,2.83,-.25);light.intensity=(1.65*smooth(.26,.43,t)-.7*smooth(.44,.57,t)+2.85*pulse(t,.63,.062))*(1-smooth(1.78,2.92,t));
  flashLight.position.copy(shoot);flashLight.position.y=.18;flashLight.intensity=1.95*pulse(t,.14,.056)*(1-smooth(.18,.25,t));
 },dispose(){rest();scene.remove(E);let gs=new Set(),ms=new Set();E.traverse(o=>{if(o.geometry)gs.add(o.geometry);if(o.material)ms.add(o.material);if(o.isInstancedMesh)o.dispose()});gs.forEach(g=>g.dispose());ms.forEach(m=>m.dispose())}}
}
