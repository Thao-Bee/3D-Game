// ĐOẠN HUYỀN · sân tập WebGL2. Mét kịch bản × 1,25 = đơn vị thế giới.
// Dây, đợt sóng, mặt tinh thể, điểm vỡ và phản lực đều xác định theo thời gian tuyệt đối.
export const meta={id:'doan-huyen',ten:'Đoạn Huyền',nguoi:'Cố Hàn Y',he:'Băng',loai:'Chiêu E',giay:4.5,tha:.46,bo:'hang',moTa:'Nàng dứt đứt một dây đàn; tiếng đứt đông cứng thành một triều băng.',nhip:[[0,'Móc dây'],[.2,'Lặng'],[.25,'Đứt dây'],[.3,'Sóng băng'],[.45,'Tĩnh'],[3.5,'Rạn và vỡ']]};
export function createEffect({THREE:T,scene,camera,caster,enemies,seed,rng}){
 const G=new T.Group();G.name='Đoạn Huyền';scene.add(G);
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), rnd=rng(seed+76), tau=2*Math.PI;
 const clamp=x=>Math.max(0,Math.min(1,x)), mix=(a,b,p)=>a+(b-a)*p, smooth=(a,b,x)=>{let u=clamp((x-a)/(b-a));return u*u*(3-2*u)};
 const wf=V(0,0,1).applyQuaternion(caster.root.quaternion).normalize(),right=V(-wf.z,0,wf.x),o=caster.root.position.clone().addScaledVector(wf,.62);
 function point(r,a){return o.clone().addScaledVector(wf,Math.cos(a)*r).addScaledVector(right,Math.sin(a)*r)}
 const st=(c,r=.65,m=.02)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m});
 const rim=st(0xbfc8cb,.27),light=new T.PointLight(0xbff3ff,0,5.2,2);G.add(light);
 const spec=[];
 // Clumps follow separated braided lanes; preserve sightlines through the center to the player.
 for(let k=0;k<17;k++){
   const rr=1.1+Math.sqrt((k+.2+rnd()*.45)/17)*6.20, an=(k*.61803399%1-.5)*1.72+(rnd()-.5)*.11;
   const nn=k%4===0?3:2;
   for(let j=0;j<nn;j++){
     let a=an+(rnd()-.5)*(.12+j*.13),r=rr+j*(rnd()-.5)*.5,b=point(r,a);
     let h=(.35+1.94*Math.pow(r/7.5,.99))*(j===0?(.89+.14*rnd()):(.30+.39*rnd()));
     let rad=(.155+.22*r/7.5)*(j?.78:1),yaw=rnd()*tau;
     const habit=.73+.4*rnd(),yawOut=a+.14+j*.56*Math.sin(k*13.1+j*4.7),tilt=new T.Quaternion().setFromUnitVectors(V(0,1,0),V(Math.sin(yawOut),1/Math.tan(Math.PI/6),-Math.cos(yawOut)).normalize());
     h*=1.-.22*smooth(4.,6.,r)*(1.-smooth(.10,.46,Math.abs(a)));
     const hit=.25+.177*Math.pow(r/7.5,1.05),br=3.50+.12*rnd();spec.push({r,a,b,rad,h,yaw,tilt,habit,hit,br});
   }
 }
 const glassEnd=`
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 `;
 let tile=null;scene.traverse(n=>{if(!tile&&n.geometry?.type==='CircleGeometry'&&n.material?.map)tile=n.material.map});
 const uTime={value:0},iv=`attribute vec2 faceuv;attribute float iceType,iseed,btime;varying float ph,faultAt;varying vec2 uvf;varying float typ;varying vec3 P,N,W;
 void main(){vec3 shaped=position;shaped.y+=sin(3.1415926*position.y)*(.096*sin(iseed*.77+position.y*4.)+.047*position.x*cos(iseed*2.7));shaped.xz+=position.y*position.y*vec2(.31*sin(iseed*3.5),.38*cos(iseed*2.1));vec4 local=instanceMatrix*vec4(shaped,1.); vec4 world=modelMatrix*local; P=position;W=world.xyz;
 vec3 nn=normal;mat3 m=mat3(instanceMatrix);nn/=max(vec3(.000001),vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2])));N=normalize(mat3(modelMatrix)*m*nn);uvf=faceuv;typ=iceType;ph=iseed;faultAt=btime;gl_Position=projectionMatrix*viewMatrix*world;}`;
 const fsIce=`uniform float t;uniform sampler2D tiles;uniform float haveTile;varying float ph,faultAt;varying vec2 uvf;varying float typ;varying vec3 P,N,W;
 float hs(vec2 p){return fract(sin(dot(p,vec2(53.39,67.23)))*9781.346);}
 void main(){
 vec3 n=normalize(N),v=normalize(cameraPosition-W),l=normalize(vec3(-.57,.83,.36));
 float capOpen=smoothstep(faultAt,faultAt+.073,t);if(typ>.5 && capOpen<.005)discard;float fr=pow(1.-abs(dot(n,v)),2.25),sky=clamp(dot(n,l)*.5+.5,0.,1.),f=clamp(P.y,0.,1.);
 float line=min(uvf.x,1.-uvf.x),rw=max(fwidth(uvf.x),.001),edge=(1.-smoothstep(0.,min(.19,rw*1.0+.010),line));
 float top=smoothstep(.74,1.,f),grain=sin(dot(P,vec3(14.,58.,7.)))*.014;
 vec3 body=mix(vec3(.011,.115,.191),vec3(.51,.91,1.0),.60*pow(sky,1.45)+.13*f+grain);
 vec3 refr=reflect(-v,n);float sheen=pow(max(dot(refr,normalize(vec3(-.54,.80,.28))),0.),36.);
 float bevel=edge*(.18+.45*sky+.32*fr);float fog=.12*(1.-smoothstep(.12,.76,f))+.045*top;
 // Dynamic fracture surfaces use object-space coordinates; no drifting during the held note.
 float split=smoothstep(3.50,3.61,t), fault=abs(f-(.42+.08*P.x-.10*P.z))+.0001;
 float u1=fract(ph*.6273),u2=fract(ph*.1443),u3=fract(ph*.8331);
 float fx=dot(P.xz,vec2(cos(ph),sin(ph))),fy=P.y,cy=.25+.38*u1;
 float axis=fy-(cy+.15*fx+.033*abs(2.3*fx-u2)+.045*abs(4.*fx+u3));
 float dx=fwidth(axis);float thin=(1.-smoothstep(.0012, min(.020,dx*.83+.004),abs(axis)))*(1.-smoothstep(-.8,.96,fx));
 float cross=fy-(cy-.07-.12*fx+.023*abs(4.6*fx-u3));float brc=(1.-smoothstep(.0007,min(.014,fwidth(cross)+.002),abs(cross)))*smoothstep(-.12,.24,fx)*(1.-smoothstep(.57,.90,fx));thin=(thin*.64+brc*.52)*(.5+.4*u2+split*.69);
 vec3 refrRay=refract(-v,n,1./1.31);vec3 inter=W+refrRay*min(3.4,W.y/max(.17,-refrRay.y));vec2 fuv=vec2(inter.x,-inter.z)/22.+.5;
 float tileTone=dot(texture2D(tiles,clamp(fuv,0.,1.)).rgb,vec3(.25,.55,.2));
  vec3 col=body*(.48+.36*sky)+(.32+.27*fr)*vec3(.10,.37,.49);
 col*=mix(1.,.91+.48*tileTone,haveTile);
 float vial=pow(clamp(1.-abs(fx)*.81,0.,1.),3.)*smoothstep(.17,.8,fy);
 col+=vec3(.008,.057,.087)*vial;
 col+=vec3(.66,.90,1.0)*(bevel*.72+sheen*.75+thin*.48)+top*vec3(.08,.12,.13);
 if(typ>.5){col=mix(col,vec3(.19,.48,.61),.27+.16*split);}
 float alpha=clamp(.22+.34*fr+.18*sky+fog+bevel*.38+sheen*.28+thin*.24+typ*.20,.22,.90);
 gl_FragColor=vec4(col,alpha*mix(1.,capOpen,typ));${glassEnd}
 }`;
 const iceMat=new T.ShaderMaterial({vertexShader:iv,fragmentShader:fsIce,uniforms:{t:uTime,tiles:{value:tile},haveTile:{value:tile?1:0}},transparent:true,depthWrite:false,side:T.FrontSide});
 function iceSegment(slab){ // Continuous oblique cut faces; six true side planes + six chisel facets.
  let ps=[],uv=[],cc=[];const verts=(a,b,c,b2,kind=0)=>{for(let v of [a,b,c,...(b2?[a,c,b2]:[])]){ps.push(...v[0]);uv.push(...v[1]);cc.push(kind)}};
  const cuts=[0,.32,.66,1];const p=(k,h,edge=0)=>{
    let a=k*tau/6, r=h<=.11?mix(.71,1,h/.11):h<=.74?mix(1,.81,(h-.11)/.63):mix(.81,.018,(h-.74)/.26);
    let y=h+(h>0&&h<1?.08*Math.cos(a+.54)*Math.sin(h*Math.PI)+.034*Math.sin(a*2-.43)*Math.sin(h*Math.PI):0);
    return [[r*Math.cos(a)+h*h*.59,y,r*Math.sin(a)+h*h*.28],[edge,h]]};
  const lo=cuts[slab],hi=cuts[slab+1], band=[lo,...[.11,.74].filter(f=>f>lo&&f<hi),hi];
  for(let j=0;j<band.length-1;j++){for(let k=0;k<6;k++){let k2=(k+1)%6;
    verts(p(k,band[j],0),p(k,band[j+1],0),p(k2,band[j+1],1),p(k2,band[j],1));}}
  for(let k=1;k<5;k++){verts(p(0,lo),p(k,lo),p(k+1,lo),null,1);verts(p(0,hi),p(k+1,hi),p(k,hi),null,1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(ps,3));g.setAttribute('faceuv',new T.Float32BufferAttribute(uv,2));g.setAttribute('iseed',new T.InstancedBufferAttribute(Float32Array.from(spec.map((v,i)=>i+.74)),1));g.setAttribute('btime',new T.InstancedBufferAttribute(Float32Array.from(spec.map(v=>v.br)),1));g.setAttribute('iceType',new T.Float32BufferAttribute(cc,1));g.computeVertexNormals();return g;
 }
 const meshes=[0,1,2].map((j)=>{const m=new T.InstancedMesh(iceSegment(j),iceMat,spec.length);m.name='Lăng trụ băng '+j;m.frustumCulled=false;m.renderOrder=4+j;G.add(m);return m});
  const shadowDepth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});shadowDepth.onBeforeCompile=shader=>{
   shader.vertexShader='attribute float iseed;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.y+=sin(3.1415926*position.y)*(.096*sin(iseed*.77+position.y*4.)+.047*position.x*cos(iseed*2.7));transformed.xz+=position.y*position.y*vec2(.31*sin(iseed*3.5),.38*cos(iseed*2.1));');
   shader.fragmentShader=shader.fragmentShader.replace('void main() {','void main() {\nvec2 cell=mod(floor(gl_FragCoord.xy),4.);float dith=fract(.25*cell.x+.5*cell.y+.1875*floor(cell.x*.5));if(dith>.26)discard;');
 };
 meshes.forEach(m=>{m.castShadow=true;m.customDepthMaterial=shadowDepth});

 const O=new T.Object3D(),centerScratch=V(),qvx=new T.Quaternion();
 for(let i=0;i<spec.length;i++) {let s=spec[i];s.rq=s.tilt.multiply(new T.Quaternion().setFromAxisAngle(V(0,1,0),s.yaw));
 s.phase=rnd()*tau;s.sz=.78+.32*rnd();s.cache=[new T.Matrix4(),new T.Matrix4(),new T.Matrix4()];s.phase2=rnd();s.drop=[];
 for(let j=0;j<3;j++){const ang=rnd()*tau;s.drop.push({ax:V(Math.cos(ang),.33,Math.sin(ang)).normalize(),v:V(Math.sin(ang)*(.5+1.35*rnd()),.15+j*.31+rnd()*.52,Math.cos(ang)*(.5+1.35*rnd())),spin:(rnd()-.5)*8})}
 }
 // Normalise the actual vertical terminal height, not the inclined axis length: tallest ice tip = 1.8 m.
 let tallFactor=Infinity;spec.forEach((s,i)=>{const x=(.59+.31*Math.sin((i+.74)*3.5))*s.rad,z=(.28+.38*Math.cos((i+.74)*2.1))*s.rad*s.sz;
 const slope=V(0,s.h,0).applyQuaternion(s.rq).y,offset=V(x,0,z).applyQuaternion(s.rq).y;tallFactor=Math.min(tallFactor,(2.25-offset)/slope)});spec.forEach(s=>{s.h*=tallFactor});
 function icePose(s,j,t,out){
   const dt=Math.max(0,t-s.br),u=clamp((t-s.hit)/Math.min(.029,.44999-s.hit)),grow=smooth(0,.77,u)+.078*Math.sin(Math.PI*clamp((u-.50)/.50));
   const grav=6.7,k=dt>0?1-smooth(.34+.05*s.phase2,Math.min(.64+.035*s.phase2,4.199-s.br),dt):1;
   let f=k*(u>0?1:0),sc=s.drop[j],cy=[.16,.49,.84][j],center=centerScratch.set(0,s.h*cy*grow,0).applyQuaternion(s.rq),oldY=center.y;
   out.scale.set(s.rad*f,s.h*grow*f,s.rad*s.sz*f);out.quaternion.copy(s.rq);
   out.position.copy(s.b);if(dt>0){
     out.quaternion.premultiply(qvx.setFromAxisAngle(sc.ax,sc.spin*(.22+j*.38)*dt));
     const lift=Math.max(-oldY+.025,sc.v.y*dt-grav*dt*dt);out.position.add(center).addScaledVector(sc.v,dt);out.position.y=s.b.y+Math.max(.015,oldY+lift);
     center.set(0,s.h*grow*cy*f,0).applyQuaternion(out.quaternion);out.position.sub(center);
   }
   out.updateMatrix();return out;
 }
 const sorted=spec.map((s,i)=>i);function drawIce(t){uTime.value=t;sorted.sort((a,b)=>spec[b].b.distanceToSquared(camera.position)-spec[a].b.distanceToSquared(camera.position));for(let j=0;j<3;j++){let m=meshes[j];m.visible=t>.25&&t<4.20;if(!m.visible)continue;
   for(let i=0;i<spec.length;i++){const idx=sorted[i];m.geometry.attributes.iseed.setX(i,idx+.74);m.geometry.attributes.btime.setX(i,spec[idx].br);let mx=spec[idx].cache[j].copy(icePose(spec[idx],j,t,O).matrix);m.setMatrixAt(i,mx);}m.geometry.attributes.iseed.needsUpdate=m.geometry.attributes.btime.needsUpdate=m.instanceMatrix.needsUpdate=true;}}

 // Transmission pool and fractured caustic. Each patch is attached to one actual crystal and its light direction.
 const plane=new T.PlaneGeometry(1,1);plane.rotateX(-Math.PI/2);
 const fm=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.FrontSide,
 vertexShader:`varying vec2 v;varying float phase;void main(){v=uv*2.-1.;vec4 vtx=instanceMatrix*vec4(position,1.);phase=instanceMatrix[3].x*3.7+instanceMatrix[3].z*1.73;gl_Position=projectionMatrix*modelViewMatrix*vtx;}`,
 fragmentShader:`varying vec2 v;varying float phase;uniform float t;float h(vec2 p){return fract(sin(dot(p,vec2(61.7,191.9)))*4573.4);} 
 float noise(vec2 q){vec2 s=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(s),h(s+vec2(1,0)),f.x),mix(h(s+vec2(0,1)),h(s+1.),f.x),f.y);}
 void main(){vec2 p=v;float r=length(p);float mask=1.-smoothstep(.48,1.,r);float n=noise(p*6.+phase)+.42*noise(p*18.);
 float rib=abs(abs(p.x+.13*sin(p.y*5.+phase)+.065*n)-.20+.18*p.y);float fil=exp(-rib*26.)*smoothstep(-.94,-.26,p.y)*(1.-smoothstep(.43,1.,p.y));
 float shard=pow(max(0.,sin(7.*p.y-13.*p.x+2.6*n+phase)),13.)*mask;
 float pool=exp(-5.6*r*r);vec3 color=mix(vec3(.009,.030,.034),vec3(.22,.61,.78),clamp(fil*.87+shard*.28+.19*pool,0.,1.));
 gl_FragColor=vec4(color,mask*(.20*pool+.42*fil+.23*shard)*smoothstep(.26,.44,t)*(1.-smoothstep(3.66,4.18,t))); ${glassEnd}}`,uniforms:{t:uTime}});
 const fpool=new T.InstancedMesh(plane,fm,spec.length);G.add(fpool);fpool.renderOrder=1;fpool.frustumCulled=false;
 function drawFloor(t){fpool.visible=t>.25&&t<4.2;if(!fpool.visible)return;for(let i=0;i<spec.length;i++){const s=spec[i],v=smooth(s.hit,s.hit+.054,t);O.position.copy(s.b).add(V(s.h*.23,.009+(i%6)*.0007,-s.h*.205));
 O.quaternion.setFromAxisAngle(V(0,1,0),2.49+s.phase2*.16);O.scale.set((.42+s.rad*1.9)*v,1,s.h*1.14*v);O.updateMatrix();fpool.setMatrixAt(i,O.matrix)}fpool.instanceMatrix.needsUpdate=true;}

 const home=enemies.map(e=>e.root.position.clone()),roots=home.map(p=>{const v=p.clone().sub(caster.root.position),d=v.length();return d>7.43?caster.root.position.clone().addScaledVector(v,7.43/d):p.clone()});
 const tip=V(),tmp=V(),q=new T.Quaternion(),z=V(0,1,0);
 const qin=new T.Group();qin.name='Cổ cầm';qin.position.copy(o).addScaledVector(wf,-.04);qin.position.y=1.22;qin.rotation.y=caster.root.rotation.y;G.add(qin);
 function box(x,y,z,m,p,at=[0,0,0]){const g=new T.Mesh(new T.BoxGeometry(x,y,z),m);g.position.set(...at);p.add(g);return g}
 // A lacquered seven-string qin, with a narrower waist, shaped shoulder and two jade bridges.
 const profile=[[-1.16,.134],[-1.09,.194],[-.93,.214],[-.79,.172],[-.68,.205],[-.27,.226],[.14,.229],[.53,.213],[.59,.162],[.71,.171],[1.03,.184],[1.13,.110]];
 const ps=[],qinIndices=[];for(let i=0;i<profile.length;i++){const [x,w]=profile[i];for(let k=0;k<8;k++){const a=tau*(k+.5)/8;ps.push(x,.075*Math.cos(a),w*Math.sin(a));if(i){const b=i*8+k,n=i*8+(k+1)%8;qinIndices.push(b-8,n-8,n,b-8,n,b)}}}
 let gg=new T.BufferGeometry();gg.setAttribute('position',new T.Float32BufferAttribute(ps,3));gg.setIndex(qinIndices);gg.computeVertexNormals();let board=new T.Mesh(gg,st(0x432c24,.26,.12));qin.add(board);
 for(let xx of [-.87,.87])box(.039,.053,.35,st(0x806c4e,.29,.48),qin,[xx,.072,0]);
 const dots=new T.InstancedMesh(new T.SphereGeometry(1,8,5),st(0xd9d7bc,.37,.38),11);qin.add(dots);const md=new T.Object3D();for(let i=0;i<11;i++){md.position.set(mix(-.77,.76,(i/10)**1.12),.072,.159);md.scale.set(.015,.007,.015);md.updateMatrix();dots.setMatrixAt(i,md.matrix);}
 function rod(a,b,rr,m,parent){let g=new T.Mesh(new T.CylinderGeometry(rr,rr,1,6),m);parent.add(g);align(g,a,b);return g}
 function align(g,a,b){tmp.subVectors(b,a);g.position.copy(a).lerp(b,.5);g.scale.y=tmp.length();g.quaternion.setFromUnitVectors(z,tmp.normalize())}
 const strings=[];for(let k=0;k<7;k++){const zz=(k-3)*.045;if(k===2)continue;strings.push(rod(V(-.88,.115,zz),V(.88,.115,zz),.006,rim,qin))}
 const a=V(-.88,.116,-.045),b=V(.88,.116,-.045);
 // A swept acoustic shell, open at the tips; three distinct longitudinal profiles give it volume.
 const wave=new T.Group();G.add(wave);wave.position.copy(o);wave.rotation.y=caster.root.rotation.y+Math.PI;
 let vi=[],va=[],ii=[];for(let j=0;j<=88;j++){const ang=(j/88-.5)*2.02,s=Math.sin(Math.PI*j/88);
 for(let k=0;k<5;k++){const dep=[0,.021,.060,.104,.153][k]*s,rr=1-dep;vi.push(Math.sin(ang)*rr, [.14,.27,.42,.20,.08][k]*s+.015,-Math.cos(ang)*rr);va.push(j/88,k/4);if(j&&k<4){let x=j*5+k;ii.push(x-5,x,x+1,x-5,x+1,x-4)}}}
 let wg=new T.BufferGeometry();wg.setAttribute('position',new T.Float32BufferAttribute(vi,3));wg.setAttribute('uv',new T.Float32BufferAttribute(va,2));wg.setIndex(ii);wg.computeVertexNormals();
 const wm=new T.ShaderMaterial({vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 v;uniform float power;void main(){
 float end=smoothstep(0.,.14,v.x)*(1.-smoothstep(.86,1.,v.x)),crest=exp(-abs(v.y-.17)*12.);float mist=.6+.23*cos(v.x*52.+v.y*15.)+.17*sin(v.x*88.-v.y*8.);
 float haze=exp(-v.y*2.4);vec3 c=mix(vec3(.14,.40,.48),vec3(.78,1.,1.1),crest*.81+mist*.13);
 gl_FragColor=vec4(c,power*end*(.87*crest+.43*haze*mist)); ${glassEnd}}`,uniforms:{power:{value:0}},transparent:true,side:T.DoubleSide,depthWrite:false});
 const wo=new T.Mesh(wg,wm);wave.add(wo);

 // Painterly vapour, suspended flakes, and bubble inclusions share one draw per blend mode.
 function motes(n,blend,order){const g=new T.BufferGeometry(),p=new Float32Array(3*n),c=new Float32Array(3*n),v=new Float32Array(4*n);
  const att=(name,ar,d)=>g.setAttribute(name,new T.BufferAttribute(ar,d).setUsage(T.DynamicDrawUsage));att('position',p,3);att('vc',c,3);att('vd',v,4);
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:blend,vertexShader:`attribute vec3 vc;attribute vec4 vd;varying vec3 color;varying vec4 dat;void main(){color=vc;dat=vd;vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(vd.x*996./max(1.,-mv.z),1.,108.);}`,
  fragmentShader:`varying vec3 color;varying vec4 dat;
  float h(vec2 p){return fract(sin(dot(p,vec2(53.31,71.7)))*473.71);}float nn(vec2 p){vec2 f=fract(p);f=f*f*(3.-2.*f);vec2 q=floor(p);return mix(mix(h(q),h(q+vec2(1,0)),f.x),mix(h(q+vec2(0,1)),h(q+1.),f.x),f.y);}
  void main(){vec2 q=gl_PointCoord*2.-1.;float r=length(q);float a=0.;vec3 col=color;
  if(dat.z<.5){float n=.64*nn(q*2.9+dat.w)+.26*nn(q*6.7-dat.w)+.10*nn(q*14.+dat.w*2.);float edge=r+.55*(.5-n);a=(1.-smoothstep(.27,1.,edge))*smoothstep(.24,.72,n)*(1.-smoothstep(.68,1.,r));col*=.72+.58*n;}
  else if(dat.z<1.5){float phi=atan(q.y,q.x)+dat.w;float angle=mod(phi+.523599,1.047198)-.523599;vec2 ray=vec2(cos(angle),abs(sin(angle)))*r;float needle=exp(-26.*ray.y),branch=exp(-33.*abs(ray.y-.57*(ray.x-.31)))*smoothstep(.29,.44,ray.x)*(1.-smoothstep(.56,.74,ray.x));a=(.14*exp(-r*5.)+.84*max(needle,branch))*(1.-smoothstep(.52,.99,r));}
  else {float edge=exp(-abs(r-.61)*6.),shine=exp(-20.*dot(q-vec2(-.30,-.30),q-vec2(-.30,-.30)));a=(edge*.48+shine*.80+.10)*(1.-smoothstep(.68,.99,r));}
  gl_FragColor=vec4(col,clamp(a*dat.y,0.,1.)); ${glassEnd}}`});
  let obj=new T.Points(g,m);obj.renderOrder=order;obj.frustumCulled=false;G.add(obj);
  return {n,p,c,v,g,obj,i:0,put(x,y,z,r,g1,b,sz,al,kind,ph){if(this.i>=n||al<.006||sz<=0)return;const i=this.i++;p.set([x,y,z],3*i);c.set([r,g1,b],3*i);v.set([sz,al,kind,ph],4*i)},end(){g.setDrawRange(0,this.i);obj.visible=this.i>0;for(let a of Object.values(g.attributes))a.needsUpdate=true;this.i=0}}
 }
 const fog=motes(540,T.NormalBlending,3),bubble=motes(780,T.NormalBlending,3.3),snow=motes(500,T.AdditiveBlending,8);fog.obj.name='Hơi lạnh';bubble.obj.name='Bọt khí';snow.obj.name='Hoa tuyết';
 const parts=Array.from({length:590},()=>({a:rnd(),b:rnd(),c:rnd(),d:rnd(),e:rnd(),f:rnd(),g:rnd(),i:Math.floor(rnd()*spec.length)}));
 function drawAir(t){
  const breath=smooth(-.04,.04,t)*(1-smooth(.22,.29,t)),frost=smooth(.26,.46,t)*(1-smooth(3.94,4.22,t));
  const rt=t<.2?t:t<.25?.2:t-.05;
  for(let i=0;i<110;i++){let p=parts[i],age=(p.b+t*(1.84+p.a*.51))%1,ang=((i%4)/3-.5)*2.5+.28*Math.sin(age*5+(i%4)*1.3)+(p.c-.5)*.22;
   let rr=(.32+3.50*(1-age))*(.68+.42*p.e),fr=point(rr,ang);let y=.09+.94*Math.pow(age,6)+.17*p.e;
   let al=.36*breath*Math.sin(age*Math.PI)**.7;fog.put(fr.x,y,fr.z,.20,.40,.48,.37+.39*p.d,al,0,p.a*9+t*.4);
  }
  for(let i=110;i<202;i++){let p=parts[i],pos=point(.6+4.1*p.e,(p.c-.5)*2.70);let y=.19+2.83*((p.b+.98-rt*(.21+.26*p.d)+10)%1);pos.addScaledVector(right,.08*Math.sin(rt*4.2+p.a*8));
   const al=.66*(1-smooth(.25,.44,t))*(.45+p.g*.55);snow.put(pos.x,y,pos.z,.45,.76,.86,(i%9===0?.145+.078*p.f:.05+.074*p.f),al*(i%9===0?1.31:1),1,p.c*3+rt*.5);
  }
  if(t>=.25&&t<.48){const r=7.5*Math.pow(clamp((t-.25)/.177),1/1.05),a=smooth(.25,.285,t)*(1.-smooth(.398,.478,t));
   for(let i=0;i<95;i++){const p=parts[350+i],ang=(p.a-.5)*1.97,margin=Math.sin(p.a*Math.PI),b=point(Math.max(0,r-(.05+.42*p.c)*margin),ang);let yy=.10+(p.g*.34+.08)*margin;
    fog.put(b.x,yy,b.z,.39,.60,.65,(.12+.39*p.d)*(.5+.5*margin),.56*a*margin,0,p.b*17.);if(i%3===0)snow.put(b.x,yy+.08*p.f,b.z,.49,.78,.87,.031+.041*p.b,a*margin*.68,1,p.f);}
  }
  for(let i=0;i<220;i++){let p=parts[i],s=spec[p.i],v=smooth(s.hit,s.hit+.06,t),u=(p.b+t*(.052+.055*p.c))%1,ang=tau*p.e+.18*t;
   let radius=(.28+.76*u)*(s.rad*2.0+.25),x=s.b.x+radius*Math.sin(ang),z=s.b.z+radius*.70*Math.cos(ang),y=.045+(.08+.12*p.f)*Math.sin(Math.PI*u);
   let release=(1+1.8*smooth(3.55,3.82,t))*(1-smooth(3.86,4.21,t));
   fog.put(x,y+(t>3.61?.36*(t-3.61):0),z,.28,.515,.59,(.30+.92*p.d)*(.65+.45*u),frost*v*Math.sin(Math.PI*u)*.25*release,0,p.g*23+u*.55);
  }
  if(t>.25&&t<4.2)for(let i=0;i<294;i++){const p=parts[i+20],s=spec[p.i];let yy=.11+p.b*.72,ang=p.e*tau,x=s.rad*(.03+.46*p.a)*Math.cos(ang)+.3*yy*yy*s.rad,z=s.rad*s.sz*(.03+.46*p.a)*Math.sin(ang)+.17*yy*yy*s.rad;
   let j=yy<.32?0:yy<.66?1:2,mx=s.cache[j],el=mx.elements,sc=Math.hypot(el[0],el[1],el[2]);if(sc<.001)continue;
   tmp.set(x/s.rad,yy,z/(s.rad*s.sz)).applyMatrix4(mx);bubble.put(tmp.x,tmp.y,tmp.z,.38,.73,.83, (.025+.078*p.c**2)*clamp(sc/s.rad),.52+.23*p.f,2,0);
  }
  for(let i=0;i<126;i++){let p=parts[i+212],s=spec[p.i],age=t-(s.br+.02+.14*p.e);if(age<0||age>.58)continue;
   let ang=tau*p.a,dy=.16+.85*p.d+age*(1.35*p.d+.4)-5.6*age*age;
   let x=s.b.x+s.h*.23*Math.sin(s.a)+Math.sin(ang)*age*(.32+1.5*p.c),z=s.b.z-s.h*.23*Math.cos(s.a)+Math.cos(ang)*age*(.32+1.5*p.c);
   let a=1-smooth(.20,.58,age);snow.put(x,Math.max(.025,dy),z,.39,.75,.81,.026+.042*p.f,a*.77,1,p.d*3);
  }
  fog.end();snow.end();bubble.end();
 }
 const frostLight=new T.PointLight(0xabe8ff,0,4.2,2);G.add(frostLight);
 // Use an enclosing back-facing dusk shell, not the shared scene's exposure or lights.
 const shad=new T.MeshBasicMaterial({color:0x0a1420,transparent:true,opacity:0,side:T.BackSide,depthTest:false,depthWrite:false,toneMapped:false});
 const hush=new T.Mesh(new T.SphereGeometry(17,16,10),shad);hush.renderOrder=110;hush.frustumCulled=false;G.add(hush);
 const gl=new T.ShaderMaterial({vertexShader:`varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 v;uniform float a;void main(){float r=length(v);float s=exp(-45.*r*r)+.58*exp(-abs(v.x)*65.-abs(v.y)*6.)+.75*exp(-abs(v.y)*53.-abs(v.x)*4.8)+.13*exp(-6.7*r*r);gl_FragColor=vec4(vec3(.80,1.36,1.74),s*a*(1.-smoothstep(.76,1.,r))); ${glassEnd}}`,uniforms:{a:{value:0}},transparent:true,depthWrite:false,blending:T.AdditiveBlending});
 const glint=new T.Mesh(new T.PlaneGeometry(1,1),gl);glint.renderOrder=9;G.add(glint);
 const bead=new T.Mesh(new T.SphereGeometry(1,12,8),new T.MeshBasicMaterial({color:new T.Color(.82,1.40,1.65)}));G.add(bead);
 const pm=st(0xb5c4bd,.44,.12);const fi=new T.Group();caster.j.tayP.add(fi);fi.position.set(0,-.045,.015);let hookA=V(-.008,-.010,.005),hookB=V(.003,-.07,.07),hookC=V(.015,-.048,.099);rod(hookA,hookB,.024,pm,fi);rod(hookB,hookC,.019,pm,fi);
 const sq=st(0xc5dce2,.30,.35);sq.emissive=new T.Color(.30,.65,.81);
 const ptr=V(),breakPos=V(),wt=V(),toQ=V();breakPos.set(-.543,.744,-.001);
 // Tubular silk response: the break propagates away from the finger before the two free tips settle.
 const whipP=new Float32Array(2*13*6*3),whipG=new T.BufferGeometry(),wi=[];for(let side=0;side<2;side++)for(let j=0;j<12;j++)for(let k=0;k<6;k++){let b=(side*13+j)*6+k,cc=(side*13+j)*6+(k+1)%6;wi.push(b,b+6,cc,cc,b+6,cc+6)}
 whipG.setAttribute('position',new T.BufferAttribute(whipP,3).setUsage(T.DynamicDrawUsage));whipG.setIndex(wi);whipG.boundingSphere=new T.Sphere(V(),3);const whip=new T.Mesh(whipG,sq);qin.add(whip);
 const pts=Array.from({length:13},()=>V()),normal=V(),binormal=V(),tangent=V(),axis=V(0,0,1);
 function pluckTube(ml,mr,t){
   const age=Math.max(0,t-.25);
   for(let s=0;s<2;s++){let pa=s===0?a:b,pb=s===0?ml:mr,dir=s===0?1:-1;
    for(let j=0;j<=12;j++){let u=j/12,p=pts[j].copy(pa).lerp(pb,u);let env=(age>0?Math.exp(-age*12)*smooth(0,.014,age):0)*Math.sin(Math.PI*u/2)*dir;
      let packet=Math.exp(-Math.pow((1.-u-age*7.5)/.42,2.)),osc=Math.sin(age*71.0+u*7.8);p.z+=env*packet*.145*osc;p.y+=env*packet*.118*Math.sin(age*75.+u*9.);}
    for(let j=0;j<=12;j++){let p=pts[j];tangent.subVectors(pts[Math.min(12,j+1)],pts[Math.max(0,j-1)]).normalize();normal.crossVectors(axis,tangent).normalize();binormal.crossVectors(tangent,normal);
      let rr=.010+.0035*(1.-clamp(age/.12)),off=((s*13+j)*6)*3;
      for(let k=0;k<6;k++){const c=rr*Math.cos(k*tau/6),sn=rr*Math.sin(k*tau/6);whipP[off++]=p.x+c*normal.x+sn*binormal.x;whipP[off++]=p.y+c*normal.y+sn*binormal.y;whipP[off++]=p.z+c*normal.z+sn*binormal.z;}
    }
   }
   whipG.attributes.position.needsUpdate=true;whipG.computeVertexNormals();
 }

 function snap(t,bow,pluck){
  const held=1-smooth(.25,.29,t),recoil=smooth(.25,.29,t),tail=clamp((Math.min(t,.45)-.25)/.22),ring=Math.exp(-10*tail)*Math.sin(15.5*tail);
  caster.root.updateMatrixWorld(true);qin.updateMatrixWorld(true);fi.localToWorld(ptr.copy(hookC));qin.worldToLocal(ptr);
  // Contact occurs at the fingertip; constrain Z to the original bridge offset while the string is taut.
  tip.copy(ptr);tip.z=mix(-.045,tip.z,.94);tip.y=Math.max(.14,tip.y);
  const rel=1-smooth(.245,.278,t);tip.lerp(breakPos,1-rel);
  const ml=tip.clone().lerp(a,.50*recoil);const mr=tip.clone().lerp(b,.54*recoil);ml.y=mix(tip.y,.119,recoil)+ring*.093;mr.y=mix(tip.y,.119,recoil)-ring*.12;
  ml.z+=ring*.075;mr.z-=ring*.08;pluckTube(ml,mr,Math.min(t,.45));
  sq.emissiveIntensity=.11+.78*bow*held+.51*Math.exp(-Math.pow((t-.261)/.021,2.));fi.visible=t<4.2;
  qin.localToWorld(wt.copy(t<.25?tip:breakPos));const strobe=t<.35?Math.exp(-Math.pow((t-.265)/.023,2.)):0;bead.visible=t>.071&&t<.345;bead.position.copy(wt);bead.scale.setScalar(.018+.035*bow*held+.037*strobe);glint.position.copy(wt);glint.quaternion.copy(camera.quaternion);glint.scale.setScalar(.29*held+.78*strobe+.09);
  gl.uniforms.a.value=.43*bow*held+1.27*strobe;glint.visible=t<.35;frostLight.position.copy(wt);frostLight.intensity=1.5*bow*held+5.7*strobe;
  hush.position.copy(camera.position);shad.opacity=.19*smooth(.025,.16,t)*(1-smooth(.239,.282,t));hush.visible=shad.opacity>.001;
 }
 function rest(){qin.visible=wave.visible=fi.visible=bead.visible=glint.visible=hush.visible=fpool.visible=false;meshes.forEach(m=>m.visible=false);
 [fog,bubble,snow].forEach(p=>p.obj.visible=false);frostLight.intensity=light.intensity=0;frostLight.position.copy(o);light.position.copy(o);caster.pose();enemies.forEach((e,i)=>{e.root.position.copy(home[i]);e.pose()})}
 return {update(t){if(t>=4.20){rest();return}const bow=smooth(0,.195,t),pluck=1-smooth(.25,.45,t),play=1-smooth(3.67,4.19,t);caster.pose({vaiP:[(-.95-.78*bow*pluck)*play,.12+play*.28,-.72*bow*pluck],khuyuP:.12+play*(.32+.34*bow*pluck),vaiT:[-play,.12+.41*play,0],khuyuT:.12+.23*play,cui:.12*play,van:-.08*play});
  let qend=1.-smooth(3.91,4.20,t);qin.scale.set(Math.max(.001,qend),Math.max(.04,qend),Math.max(.04,qend));qin.visible=qend>.001;snap(t,bow,pluck);
  const rad=7.5*Math.pow(clamp((t-.25)/.177),1/1.05);wave.visible=t>.249&&t<.448;wave.scale.set(rad,1,rad);wm.uniforms.power.value=1.08*(1-smooth(.422,.45,t));
  light.position.copy(point(t<.45?mix(.8,4.5,smooth(.25,.45,t)):4.5,0));light.position.y=.65;light.intensity=(2.6+.96*(1-smooth(.40,.45,t)))*(smooth(.25,.33,t)-smooth(3.5,4.2,t));
  drawIce(t);drawFloor(t);drawAir(t);
  enemies.forEach((e,i)=>{const d=roots[i].clone().sub(o);d.y=0;let h=.25+.177*(d.length()/7.5),f=smooth(h,Math.min(.45,h+.046),t),re=smooth(3.52,4.16,t);let g=f-re; e.root.position.copy(roots[i]).addScaledVector(d.normalize(),(.64+.11*Math.sin(i*2.1))*g).lerp(home[i],re);
   e.pose({cui:-(.17+.055*(i%3))*g,nghieng:.043*(i-2)*g,duiP:.07*g,goiP:.105*g,vaiT:[-(i%2?.44:.78)*g,.12+.19*g,.10*g],vaiP:[-(i%2?.67:.25)*g,.12+.18*g,-.09*g],khuyuT:.12+.16*g,khuyuP:.12+.11*g})})
 },dispose(){rest();caster.j.tayP.remove(fi);scene.remove(G);const geo=new Set(),materials=new Set([shadowDepth]);for(const node of [fi,G])node.traverse(n=>{if(n.geometry)geo.add(n.geometry);if(n.material)materials.add(n.material);if(n.isInstancedMesh)n.dispose()});geo.forEach(x=>x.dispose());materials.forEach(x=>x.dispose());}};
}
