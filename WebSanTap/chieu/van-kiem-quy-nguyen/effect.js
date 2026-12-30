export const meta={id:'van-kiem-quy-nguyen',ten:'Vạn Kiếm Quy Nguyên',nguoi:'Khí linh · Hỗn Nguyên Vô Tự',he:'Vô hệ',loai:'Vũ khí Q',giay:5.5,tha:2.9,bo:'vong',moTa:'Thanh kiếm không có tên gọi tất cả những thanh kiếm bị lãng quên thành một dòng sông, rồi một đoá sen.',nhip:[[0,'Cắm Vô Tự'],[.6,'Sông kiếm'],[1.4,'Lặng'],[1.9,'Quy nguyên'],[2.9,'Nhuỵ Vô Tự'],[3.2,'Rỉ tan'],[5.5,'Tắt']]};
// All sword shapes, particles, and flight are procedural and time indexed.
export function createEffect({THREE:T,scene,camera,caster,enemies,seed,rng}){
 const E=new T.Group();E.name='SERPENT RIVER OF SWORDS';scene.add(E);
 const N={emerge:.6,river:1.4,fall:1.9,master:2.9,hit:3.15,decay:3.2,end:meta.giay},V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion(),M4=()=>new T.Matrix4(),C=x=>new T.Color(x),TAU=Math.PI*2,PI=Math.PI;
 const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,p)=>a+(b-a)*p,sm=(a,b,t)=>{let q=cl((t-a)/(b-a));return q*q*(3-2*q)},random=rng(seed),r=(a,b)=>mix(a,b,random());
 const GREYBOX=false,COUNT=60,UP=V(0,1,0),DOWN=V(0,-1,0),PALE=C(0xffe9a8);
 const glsl=`float hash(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
 float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
 float fbm(vec3 p){return .59*n3(p)+.27*n3(p*2.1)+.10*n3(p*4.2)+.04*n3(p*8.3);}`;
 const end=`
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 `;
 // 12 blade silhouettes, each with five individually scaled instances, nicking, colour and roll.
 const types=[
  {len:1.65,w:.125,curve:0,profile:[.93,.91,.85,.68,.39,0],handle:.34,guard:.29},
  {len:1.51,w:.185,curve:.01,profile:[.62,.86,1.12,.99,.53,0],handle:.36,guard:.32},
  {len:1.82,w:.076,curve:0,profile:[1,.91,.78,.56,.35,0],handle:.40,guard:.22},
  {len:1.50,w:.155,curve:.22,profile:[.88,1.05,1,.89,.58,0],handle:.37,guard:.23},
  {len:1.80,w:.132,curve:-.18,profile:[.96,.91,.85,.76,.60,0],handle:.36,guard:.35},
  {len:1.31,w:.224,curve:.025,profile:[.78,.98,1.06,.82,.53,0],handle:.32,guard:.36},
  {len:1.68,w:.102,curve:.11,profile:[.72,.93,.82,.98,.49,0],handle:.43,guard:.28},
  {len:1.39,w:.165,curve:-.05,profile:[.61,1.04,.89,.74,.40,0],handle:.34,guard:.27},
  {len:1.97,w:.090,curve:.01,profile:[1,.92,.81,.62,.26,0],handle:.43,guard:.34},
  {len:1.47,w:.198,curve:.14,profile:[.85,.84,.98,1.02,.63,0],handle:.34,guard:.27},
  {len:1.70,w:.125,curve:-.065,profile:[.83,1.03,.72,.9,.52,0],handle:.40,guard:.31},
  {len:1.55,w:.158,curve:.07,profile:[1.03,.90,.93,.65,.30,0],handle:.38,guard:.40},
 ];
 const masterType={len:2.25,w:.168,curve:0,profile:[1.06,.94,.9,.78,.47,0],handle:.46,guard:.43};
 function swordGeometry(type,kind,master=false){
  const pos=[],zone=[];
  const tri=(a,b,c,z)=>{pos.push(...a,...b,...c);zone.push(z,z,z);},quad=(a,b,c,d,z)=>{tri(a,b,c,z);tri(a,c,d,z);};
  const levels=[0,.13,.39,.68,.88,1],rings=[];
  for(let j=0;j<levels.length;j++){
   const f=levels[j],w=Math.max(.004,type.w*type.profile[j]),x=type.curve*f*f;
   const th=Math.max(.006,(master?.062:.030+.012*(kind%3))*Math.pow(1-f,.48));
   const nick=j>0&&j<5&&!master?.013*Math.sin(kind*2.1+j*5.3):0;
   rings.push([[-w+x+nick,f*type.len,0],[-.66*w+x,f*type.len,th*.64],[x,f*type.len,th],[.66*w+x,f*type.len,th*.64],[w+x-nick,f*type.len,0],[.66*w+x,f*type.len,-th*.64],[x,f*type.len,-th],[-.66*w+x,f*type.len,-th*.64]]);
  }
  for(let j=0;j<rings.length-1;j++)for(let k=0;k<8;k++){const a=rings[j],b=rings[j+1],k1=(k+1)%8;quad(a[k],a[k1],b[k1],b[k],k===0||k===3||k===4||k===7?1:0);}
  for(let k=1;k<7;k++)tri(rings[0][0],rings[0][k+1],rings[0][k],0);
  for(let k=1;k<7;k++)tri(rings[5][0],rings[5][k],rings[5][k+1],1);
  const prism=(poly,half,z)=>{const a=poly.map(([x,y])=>[x,y,half]),b=poly.map(([x,y])=>[x,y,-half]);let cx=poly.reduce((n,p)=>n+p[0],0)/poly.length,cy=poly.reduce((n,p)=>n+p[1],0)/poly.length;
   for(let i=0;i<a.length;i++){let j=(i+1)%a.length;tri([cx,cy,half],a[i],a[j],z);tri([cx,cy,-half],b[j],b[i],z);quad(a[j],a[i],b[i],b[j],z);}};
  const gd=type.guard,wing=master?.112:0.031+0.041*Math.sin(kind*2.7);
  prism([[-gd,-.04+wing],[-gd*.76,.076+wing],[-gd*.30,.025],[gd*.30,.025],[gd*.76,.076-wing],[gd,-.04-wing],[gd*.69,-.095],[0,-.060],[-gd*.70,-.095]],.057+(kind%3)*.012,2);
  function grip(y1,y2,rad1,rad2,z,facets=10){let a=[],b=[];for(let i=0;i<facets;i++){let an=TAU*i/facets;a.push([Math.cos(an)*rad1,y1,Math.sin(an)*rad1*.80]);b.push([Math.cos(an)*rad2,y2,Math.sin(an)*rad2*.80]);}
   for(let i=0;i<facets;i++){let j=(i+1)%facets;quad(a[i],a[j],b[j],b[i],z);tri([0,y2,0],b[i],b[j],z);tri([0,y1,0],a[j],a[i],z);}}
  const gh=type.handle,hr=master?.083:.046+.009*(kind%4);
  grip(-.055,-gh,hr,hr*.82,3,10);grip(-.035,-.091,hr*1.24,hr*1.17,2,10);grip(-gh+.025,-gh-.075,hr*.9,hr*1.33,4,10);grip(-gh-.075,-gh-.145,hr*1.33,hr*.44,4,10);
  if(master){prism([[-.075,-.19],[0,-.235],[.075,-.19],[.075,-.135],[0,-.10],[-.075,-.135]],.095,4);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('zone',new T.Float32BufferAttribute(zone,1));g.computeVertexNormals();g.computeBoundingSphere();return g;
 }
 const bladeVS=`attribute float zone,aRust,aErode,aSeed,aShine;varying vec3 wp,wn,lp;varying float zr,rr,er,se,sh;
 void main(){lp=position;zr=zone;rr=aRust;er=aErode;se=aSeed;sh=aShine;
 vec4 p=instanceMatrix*vec4(position,1.);vec4 w=modelMatrix*p;wp=w.xyz;
 mat3 im=mat3(instanceMatrix);vec3 n=normal/vec3(max(1e-6,dot(im[0],im[0])),max(1e-6,dot(im[1],im[1])),max(1e-6,dot(im[2],im[2])));
 wn=normalize(mat3(modelMatrix)*im*n);gl_Position=projectionMatrix*viewMatrix*w;}`;
 const bladeFS=`uniform float tm,master,grey,bladeLength;uniform vec3 pale;varying vec3 wp,wn,lp;varying float zr,rr,er,se,sh;${glsl}
 void main(){vec3 eye=normalize(cameraPosition-wp);vec3 n=normalize(wn);if(!gl_FrontFacing)n=-n;
 float grain=fbm(lp*vec3(16.,8.,27.)+vec3(se*13.,se*5.,3.));float coarse=fbm(lp*vec3(5.,3.,11.)+vec3(se*7.,3.,0.));
 float crumble=.34*n3(lp*vec3(13.,17.,16.)+vec3(se*12.))+.66*coarse;float breakup=.66*clamp((lp.y+.47)/(bladeLength+.47),0.,1.)+.34*crumble;
 if(er>.0001 && breakup<er*1.07-.034)discard;
 vec3 refl=reflect(-eye,n);float sky=smoothstep(-.52,.90,refl.y);
 float key=max(0.,dot(n,normalize(vec3(-.51,.78,.36)))),rim=pow(1.-abs(dot(n,eye)),3.);
 float glint=pow(max(0.,dot(reflect(-normalize(vec3(-.47,.83,.27)),n),eye)),38.);
 float fill=pow(max(0.,dot(reflect(-normalize(vec3(.79,.33,-.51)),n),eye)),16.);
 float edge=step(.5,zr)*(1.-step(1.5,zr)),hilt=step(1.5,zr)*(1.-step(2.5,zr)),grip=step(2.5,zr)*(1.-step(3.5,zr));
 float mirrorBand=exp(-pow((refl.x+.29+.11*sin(lp.y*3.+se*7.))/.24,2.))*(.45+.55*sky);float brushing=.84+.22*n3(lp*vec3(67.,6.,59.)+vec3(se*12.));
 vec3 metal=vec3(.042,.060,.082)*(.76+.43*se)+vec3(.095,.135,.175)*sky*.66+vec3(.18,.25,.31)*mirrorBand;
 metal+=vec3(.21,.28,.37)*fill*.65+vec3(.79,.89,.98)*glint*.83;metal+=vec3(.06,.085,.11)*rim;
 metal*=brushing*(1.-.29*exp(-pow(lp.x/(.035+.021*se),2.))*(1.-edge)*(1.-hilt));metal+=vec3(.22,.28,.34)*edge*(.36+.51*sky);
 metal+=pale*edge*(.052+.098*sky+.28*sh)*(.54+.46*smoothstep(.29,.72,grain));
 vec3 flank=vec3(.016,.022,.030)+vec3(.074,.095,.125)*sky;vec3 spine=mix(flank,metal,edge*.87);
 spine+=pale*.22*edge*(.42+.58*sh);metal=mix(metal,spine,master);
 metal=mix(metal,mix(vec3(.080,.087,.096),vec3(.11,.082,.044),master)+.12*sky+.26*glint,hilt*.81);
 float wrap=.60+.40*pow(max(0.,sin(lp.y*96.+lp.x*18.)),4.);metal=mix(metal,vec3(.025,.032,.040)*wrap+vec3(.035,.038,.040)*key,grip);
 float rustField=.64*coarse+.36*grain;
 float rustThreshold=mix(.94,.22,rr);float rustMask=smoothstep(rustThreshold-.085,rustThreshold+.085,rustField+.058*(1.-edge))*(1.-grip*.16);
 vec3 rust=mix(vec3(.047,.023,.018),vec3(.171,.071,.033),smoothstep(.18,.77,grain));rust*=.66+.56*key;rust+=vec3(.042,.023,.012)*exp(-pow((rustField-rustThreshold)/.07,2.))*rr;
 vec3 col=mix(metal,rust,rustMask);float impact=step(3.15,tm)*exp(-pow((tm-3.15-length(wp.xz)*.013)/.044,2.));col+=pale*impact*(.035+.24*edge+.12*glint)*(1.-rustMask);col+=vec3(.03,.035,.041)*pow(grain,6.)*(1.-rustMask);
 col=mix(col,vec3(.15+.21*key+.19*sky+.10*edge),grey);
 gl_FragColor=vec4(col,1.);${end}}`;
 function batch(type,n,index,master=false){
  const geo=swordGeometry(type,index,master),rs=new Float32Array(n),es=new Float32Array(n),ss=new Float32Array(n),hs=new Float32Array(n);
  for(const [k,a] of [['aRust',rs],['aErode',es],['aSeed',ss],['aShine',hs]])geo.setAttribute(k,new T.InstancedBufferAttribute(a,1).setUsage(T.DynamicDrawUsage));
  const u={tm:{value:0},master:{value:master?1:0},grey:{value:GREYBOX?1:0},pale:{value:PALE},bladeLength:{value:type.len}},mat=new T.ShaderMaterial({vertexShader:bladeVS,fragmentShader:bladeFS,uniforms:u,side:T.DoubleSide});
  
  const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});depth.onBeforeCompile=shader=>{
   shader.uniforms.vkLen={value:type.len};
   shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\n attribute float aErode,aSeed; varying vec3 vkP; varying float vkE,vkS;').replace('#include <begin_vertex>','#include <begin_vertex>\n vkP=position;vkE=aErode;vkS=aSeed;');
   const noise=glsl.replace(/\bhash\b/g,'vkHash').replace(/\bn3\b/g,'vkNoise').replace(/\bfbm\b/g,'vkFbm');
   shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\n uniform float vkLen; varying vec3 vkP; varying float vkE,vkS;\n'+noise).replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n if(vkE>.0001){float vkCoarse=vkFbm(vkP*vec3(5.,3.,11.)+vec3(vkS*7.,3.,0.));float vkCrumb=.34*vkNoise(vkP*vec3(13.,17.,16.)+vec3(vkS*12.))+.66*vkCoarse;float vkBreak=.66*clamp((vkP.y+.47)/(vkLen+.47),0.,1.)+.34*vkCrumb;if(vkBreak<vkE*1.07-.034)discard;}');
  };depth.customProgramCacheKey=()=> 'VK-RUST-DEPTH';
 const mesh=new T.InstancedMesh(geo,mat,n);mesh.customDepthMaterial=depth;mesh.frustumCulled=false;mesh.castShadow=true;mesh.receiveShadow=true;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);E.add(mesh);return {mesh,geo,u,rs,es,ss,hs,type,n};
 }
 const batches=types.map((type,i)=>batch(type,5,i)),masterBatch=batch(masterType,1,15,true);
 const mat=M4(),basis=M4(),sp=V(),tangent=V(),forward=V(),right=V(),zeroScale=V(0,0,0),unit=V(1,1,1),axis=V(),local=V();
 function orientation(dir,roll=0,fallback=V(0,0,1)){const y=dir.clone().normalize();const z=UP.clone().addScaledVector(y,-UP.dot(y));if(z.lengthSq()<.0001){z.copy(fallback).addScaledVector(y,-fallback.dot(y));}z.normalize();const x=y.clone().cross(z).normalize();const q=Q().setFromRotationMatrix(basis.makeBasis(x,y,z));if(roll)q.multiply(Q().setFromAxisAngle(UP,roll));return q;}
 const rows=[8,14,18,20],ringR=[.36,.83,1.34,1.89],tilt=[.30,.60,.89,1.14],data=[];
 const river=(u,row=0,jit=0)=>{let a=(u-.08)*TAU,dz=2*TAU*Math.cos(a),s=Math.hypot(14.5,dz);return V((u-.5)*14.5-row*1.10*dz/s+.11*jit,3.04+1.42*Math.sin(PI*u)+.73*Math.sin(TAU*u)+ .70*row+.14*jit,-1.25+2*Math.sin(a)+row*1.10*14.5/s+.14*jit);};
 const riverDir=(u)=>V(14.5,1.42*PI*Math.cos(PI*u)+.73*TAU*Math.cos(TAU*u),2*TAU*Math.cos((u-.08)*TAU)).normalize();
 const driftDir=(u,t,s)=>riverDir(u).add(V(.03*Math.sin(s*8),.11*Math.sin(t*5+s*TAU),.10*Math.sin(s*13))).normalize();
 for(let i=0;i<COUNT;i++){
  const k=i%12,j=Math.floor(i/12),type=types[k], a=i*2.3999632297+.39,rr=1.46+6.60*Math.sqrt((i+.5)/COUNT);
  let x=rr*Math.cos(a),z=rr*Math.sin(a);if(Math.hypot(x-caster.root.position.x,z-caster.root.position.z)<.75)x+=x<0?-1.0:1.0;
  const ground=V(x,.34,z),sx=r(.80,1.26),sy=r(.83,1.19),sz=r(.86,1.20),sca=V(sx,sy,sz);
  let ring=0,index=i;while(index>=rows[ring]){index-=rows[ring++];}
  const ang=TAU*(index+.5*(ring%2))/rows[ring]+.10*ring,rad=ringR[ring]*(.94+.12*random()),tt=tilt[ring]+r(-.08,.08);
  const tip=V(Math.cos(ang)*rad,.025,Math.sin(ang)*rad),plantAxis=V(-Math.cos(ang)*Math.sin(tt),-Math.cos(tt),-Math.sin(ang)*Math.sin(tt));
  const twist=r(-.13,.13),guard=tip.clone().addScaledVector(plantAxis,-type.len*sy),aFinal=orientation(plantAxis,twist,V(Math.cos(ang),0,Math.sin(ang)));const foldAxis=V(-Math.cos(ang)*Math.sin(tt*.42),-Math.cos(tt*.42),-Math.sin(ang)*Math.sin(tt*.42)),foldGuard=tip.clone().addScaledVector(foldAxis,-type.len*sy),foldQ=orientation(foldAxis,twist,V(Math.cos(ang),0,Math.sin(ang)));
  const slot=Math.floor(i/3),row=i%3-1,u=.045+.91*(slot+.35+.3*random())/20;
  const emerge=.025+.20*rr/8.1+.035*random(),fly=.60+.18*random(),arrival=1.20+.18*random(),depart=N.fall+.12*ring+.08*(index/Math.max(1,rows[ring]-1)),hit=2.17+.185*ring+.13*(index/Math.max(1,rows[ring]-1));
  const rustStart=3.20+.095*(3-ring)+r(0,.20),end=rustStart+1.58+r(-.12,.10);
  const roll=r(-.48,.48),s=r(0,1),jit=r(-.75,.75),startAxis=V(-.09*Math.cos(a),1,-.09*Math.sin(a)).normalize();
  const holdP=river(u,row,jit);holdP.y=Math.max(holdP.y,type.len*sy+1.10);const holdQ=orientation(DOWN,roll,V(Math.cos(ang+.4),0,Math.sin(ang+.4)));
  const d={i,k,j,type,ground,sca,tip,guard,plantAxis,aFinal,foldAxis,foldGuard,foldQ,ang,ring,u,row,jit,emerge,fly,arrival,depart,hit,rustStart,end,roll,s,startAxis,holdP,holdQ};
  const a0=Math.atan2(holdP.z,holdP.x),aEnd=Math.atan2(foldGuard.z,foldGuard.x),diff=Math.atan2(Math.sin(aEnd-a0),Math.cos(aEnd-a0));
  d.a0=a0;d.delta=diff+TAU*(.72+.08*ring);d.r0=Math.hypot(holdP.x,holdP.z);d.r1=Math.hypot(foldGuard.x,foldGuard.z);data.push(d);
 }

 const enemyRest=enemies.map(e=>e.root.position.clone()),enemyHits=enemyRest.map(p=>{let best=100,h=2.78;for(const d of data){if(d.ring<2)continue;const dx=d.guard.x-d.tip.x,dz=d.guard.z-d.tip.z;let u=cl(((p.x-d.tip.x)*dx+(p.z-d.tip.z)*dz)/(dx*dx+dz*dz+.0001)),dd=Math.hypot(p.x-d.tip.x-dx*u,p.z-d.tip.z-dz*u);if(dd<best){best=dd;h=d.hit;}}return h;});
 function helix(d,q){q=cl(q);let e=sm(0,1,q),ang=d.a0+d.delta*(.16*q+.84*e),radius=mix(d.r0,d.r1,e)+.27*Math.sin(PI*q);return V(Math.cos(ang)*radius,mix(d.holdP.y,d.foldGuard.y,Math.pow(q,1.22))+.20*Math.sin(PI*q),Math.sin(ang)*radius);}
 function swordPose(d,t){
  let p,q,dir,vis=t>=d.emerge&&t<d.end,rust=.66+.30*d.s,er=0,shine=0;
  const risen=sm(d.emerge,d.emerge+.32,t),plantY=mix(-d.type.len*d.sca.y-.21,d.ground.y,risen);
  const emergeP=V(d.ground.x,plantY,d.ground.z),emergeQ=orientation(d.startAxis,d.roll,V(0,0,1));
  if(t<d.fly){p=emergeP;q=emergeQ;}
  else if(t<N.river){
   const a=sm(d.fly,d.arrival,t),u=d.u-.11*(1-sm(.60,1.40,t))-.038*(1-a),target=river(u,d.row,d.jit);
   target.y=Math.max(target.y,d.type.len*d.sca.y+1.10);p=emergeP.clone().lerp(target,a);p.y+=1.32*Math.sin(PI*a);
   const dir=driftDir(u,t,d.s);
   const qq=orientation(dir,d.roll+.79*Math.sin(t*7+d.s*TAU)+d.row*.19);q=emergeQ.clone().slerp(qq,sm(0,1,a));
   rust=(.66+.30*d.s)*(1-sm(.64+.18*d.s,1.15+.22*d.s,t));shine=sm(.63,1.2,t)*(.27+.73*Math.pow(.5+.5*Math.sin(t*8+d.s*40),4));
  }else if(t<d.depart){
   p=d.holdP.clone();const along=orientation(driftDir(d.u,N.river,d.s),d.roll+.79*Math.sin(N.river*7+d.s*TAU)+d.row*.19);q=along.slerp(d.holdQ,sm(N.river,1.62,t));rust=0;shine=.14*(1-sm(1.4,1.65,t));
  }else if(t<d.hit){
   const a=cl((t-d.depart)/(d.hit-d.depart));p=helix(d,a);const pre=helix(d,Math.max(0,a-.008)),post=helix(d,Math.min(1,a+.008));
   dir=post.sub(pre).normalize();const orient=orientation(dir.lengthSq()>.001?dir:DOWN,d.roll+.3*Math.sin(a*TAU+d.s*6),V(Math.cos(d.ang),0,Math.sin(d.ang)));
   q=d.holdQ.clone().slerp(orient,sm(0,.18,a)).slerp(d.foldQ,sm(.72,1,a));rust=0;shine=.32+.31*Math.sin(a*PI);
  }else{
   const a=t-d.hit,open=sm(0,.15+.025*d.ring,a);q=d.foldQ.clone().slerp(d.aFinal,open);dir=UP.clone().applyQuaternion(q);p=d.tip.clone().addScaledVector(dir,-d.type.len*d.sca.y);p.y+=.035*Math.exp(-a*15)*Math.sin(a*45);
   rust=sm(d.rustStart,d.rustStart+.57,t);er=sm(d.rustStart+.39,d.end,t);shine=.49*Math.exp(-a/.13)*(1-rust);
  }
  // Pull the remaining rust mantle apart as flakes. Tip and hilt shadows shrink along with it.
  let s=d.sca.clone();if(t>d.rustStart+.65)s.multiplyScalar(1-.27*sm(d.rustStart+.65,d.end, t));
  if(!vis)s.set(0,0,0);
  return {p,q,sca:s,rust,er,shine,vis};
 }
 const smallMaster=.74,castForward=V(0,0,1).applyQuaternion(caster.root.quaternion).normalize(),castSide=V(1,0,0).applyQuaternion(caster.root.quaternion).normalize();
 function setCaster(t){const lift=sm(0,.14,t),press=sm(.14,.38,t),rest=sm(.43,.81,t),k=1-rest;
  caster.pose?.({y:-.065*press*k,cui:.115*press*k,vaiP:[(-1.46*lift+.025*press)*k,.12+.19*lift*k],khuyuP:(.56*lift+.10*press)*k,vaiT:[-.58*lift*k,.13+.27*press*k],khuyuT:.31*press*k,duiP:-.27*press*k,duiT:-.14*press*k,goiP:.45*press*k,goiT:.32*press*k});
  caster.root.updateMatrixWorld(true);
 }
 function plantDirection(hand){const reach=(masterType.len+.18)*smallMaster,dy=cl((.035-hand.y)/reach,-.996,-.22),xz=Math.sqrt(Math.max(.001,1-dy*dy));return castForward.clone().multiplyScalar(xz).add(V(0,dy,0)).normalize();}
 setCaster(.38);
 const plantHand=caster.worldHand?.('P')||caster.root.position.clone().add(V(0,1.5,0)),plantAxis=plantDirection(plantHand);
 const plantPos=plantHand.clone().addScaledVector(plantAxis,.18*smallMaster),plantQ=orientation(plantAxis,.06,castSide),plantTip=plantPos.clone().addScaledVector(plantAxis,masterType.len*smallMaster);plantTip.y=.035;
 setCaster(0);
 const masterSize=1.16,masterPlanted=V(0,masterType.len*masterSize+.04,0);
 function masterPose(t,hand=null){
  const upQ=orientation(DOWN,.06,V(0,0,1));let p=plantPos.clone(),q=plantQ.clone(),rust=.085,er=0,shine=.23,scale=smallMaster;
  if(t<.38){const h=hand||plantHand,goal=plantDirection(h),initial=castForward.clone().multiplyScalar(.75).add(V(0,.64,0)).addScaledVector(castSide,.13).normalize();
   const a=sm(.08,.38,t),dir=initial.lerp(goal,a).normalize();p=h.clone().addScaledVector(dir,.18*smallMaster);q=orientation(dir,.06,castSide);shine=.15+.44*Math.exp(-Math.pow((t-.38)/.05,2));
  }else if(t<N.emerge){p=plantPos.clone();q=plantQ.clone();}
  else if(t<N.river){const a=sm(.60,1.34,t);p=plantPos.clone().lerp(V(-.24,5.38,-1.73),a);p.y+=.62*Math.sin(PI*a);q=plantQ.clone().slerp(orientation(riverDir(.5),.16),a);shine=.46;scale=mix(smallMaster,1,a);}
  else if(t<N.master){p=V(-.24,5.38,-1.73);q=orientation(riverDir(.5),.16).slerp(upQ,sm(1.40,1.62,t));shine=.17+.12*sm(1.9,2.9,t);scale=1;}
  else if(t<N.hit){const a=cl((t-N.master)/(N.hit-N.master));p=V(-.24,5.38,-1.73).lerp(masterPlanted,a*a*a);q=upQ.clone();shine=.20+.34*a;scale=mix(1,masterSize,a);}
  else {p=masterPlanted.clone();q=upQ.clone();rust=.085+.915*sm(3.90,4.65,t);er=sm(4.45,5.49,t);shine=.60*Math.exp(-(t-N.hit)/.15)+.14*(1-er);scale=masterSize;}
  const s=V(scale,scale,scale);if(t>4.85)s.multiplyScalar(1-.22*sm(4.85,5.49,t));if(t>=5.499)s.set(0,0,0);
  return {p,q,sca:s,rust,er,shine,vis:t<5.499};
 }
 // Each flake is emitted from the actual posed blade surface, not from an unrelated box.
 const chips=[];
 for(const d of data)for(let k=0;k<22;k++){
  const peeling=k<11,fy=r(.06,.94),born=peeling?.68+.47*random():d.rustStart+.27+.90*fy+.13*random(),p=swordPose(d,born),a=r(-1,1);
  const origin=V(d.type.w*a*r(.55,1.05),d.type.len*fy,r(-.035,.035)).multiply(d.sca).applyQuaternion(p.q).add(p.p);
  const velocity=peeling?V(r(-.70,1.26),r(-.30,.87),r(-.56,1.4)):V(r(.68,2.28),r(.18,.89),r(-.56,.62));
  chips.push({born,origin,velocity,life:r(.55,1.30),size:r(.025,k%5===0?.117:.078)*(peeling?1:1.18),wind:peeling?0:1,z:r(.24,.70),roll:r(0,TAU),spin:r(-8,8),c:C([0x663722,0x92552d,0x482b22,0xac7850][Math.floor(random()*4)])});
 }
 for(let i=0;i<52;i++){const born=4.48+.58*random(),p=masterPose(born);const origin=V(r(-.24,.24),masterType.len*r(.03,.98),r(-.04,.04)).multiply(p.sca).applyQuaternion(p.q).add(p.p);
  chips.push({born,origin,velocity:V(r(.25,1.75),r(.15,.88),r(-.75,.70)),life:r(.4,.84),size:r(.018,.075),wind:1,z:r(.25,.75),roll:r(0,TAU),spin:r(-8,8),c:C(0x76503a)});}
 const chipMesh=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial({color:0xffffff,metalness:.12,roughness:.91}),chips.length);chipMesh.frustumCulled=false;chipMesh.instanceMatrix.setUsage(T.DynamicDrawUsage);E.add(chipMesh);
 const chipQuat=Q(),chipScale=V(),chipPos=V();
 function updateChips(t){let cur=0;if(!GREYBOX)for(const c of chips){let age=t-c.born;if(age<0||age>c.life||t>=N.end-.004)continue;
  chipPos.copy(c.origin).addScaledVector(c.velocity,age);chipPos.x+=.15*Math.sin(age*8+c.roll)*age+.32*c.wind*age*age;chipPos.y-=mix(2.75,1.58,c.wind)*age*age;if(chipPos.y<.035)continue;
  let s=c.size*(1-sm(c.life*.63,c.life,age));chipScale.set(s,s*.35,s*c.z);chipQuat.setFromEuler(new T.Euler(c.roll+age*c.spin,.7*c.roll+age*c.spin*.63,c.roll+age*c.spin*.3));
  chipMesh.setMatrixAt(cur,mat.compose(chipPos,chipQuat,chipScale));chipMesh.setColorAt(cur,c.c);cur++;
 }chipMesh.count=cur;chipMesh.visible=cur>0;chipMesh.instanceMatrix.needsUpdate=true;if(chipMesh.instanceColor)chipMesh.instanceColor.needsUpdate=true;}
 // Ground scars: dark cuts with irregular chipped edges. 60 lifting marks and 60 planted tips.
 const scarG=new T.PlaneGeometry(2,2),scarN=COUNT*2+2,scarA=new Float32Array(scarN),scarS=new Float32Array(scarN),scarGlow=new Float32Array(scarN);
 for(const [name,x] of [['aAlpha',scarA],['aSeed',scarS],['aGlow',scarGlow]])scarG.setAttribute(name,new T.InstancedBufferAttribute(x,1).setUsage(T.DynamicDrawUsage));
 const scarM=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:`attribute float aAlpha,aSeed,aGlow;varying vec2 v;varying float sa,ss,sg;void main(){v=uv*2.-1.;sa=aAlpha;ss=aSeed;sg=aGlow;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 v;varying float sa,ss,sg;${glsl}
 void main(){float yy=abs(v.y),wid=.045+.065*(1.-yy);float shift=.075*sin(v.y*11.+ss*29.)+.04*sin(v.y*25.+ss*7.);
 float line=1.-smoothstep(wid*.22,wid*1.1,abs(v.x-shift));float fork=exp(-38.*abs(abs(v.x)-.39*max(0.,v.y-.04)))*smoothstep(.08,.26,v.y)*(1.-smoothstep(.52,.82,v.y));
 float dirt=exp(-6.*dot(v,v))*smoothstep(.13,.80,fbm(vec3(v*7.,ss*13.)));
 float cut=(line+fork*.66)*(1.-smoothstep(.62,1.,yy));float a=sa*clamp(cut*.83+dirt*.38,0.,.93);
 vec3 col=mix(vec3(.022,.023,.026),vec3(.58,.49,.30),sg*exp(-140.*pow(v.x-shift,2.))*line);gl_FragColor=vec4(col,a);${end}}`});
 const scars=new T.InstancedMesh(scarG,scarM,scarN);scars.frustumCulled=false;scars.instanceMatrix.setUsage(T.DynamicDrawUsage);scars.renderOrder=2;E.add(scars);
 const roll2=Q().setFromAxisAngle(V(1,0,0),-PI/2);
 for(const d of data){scarS[d.i]=d.s;scarS[d.i+COUNT]=d.s;let a=d.ang+d.roll*2,q=Q().setFromAxisAngle(UP,a).multiply(roll2);scars.setMatrixAt(d.i,mat.compose(V(d.ground.x,.019,d.ground.z),q,V(.32+.24*d.s,.48+.25*d.s,1)));scars.setMatrixAt(d.i+COUNT,mat.compose(V(d.tip.x,.024,d.tip.z),q,V(.26+.16*d.s,.52+.30*d.s,1)));}
 scars.setMatrixAt(2*COUNT,mat.compose(V(0,.027,0),roll2,V(.94,1.42,1)));scarS[2*COUNT]=.786;scars.setMatrixAt(2*COUNT+1,mat.compose(V(plantTip.x,.025,plantTip.z),roll2,V(.52,.76,1)));scarS[2*COUNT+1]=.573;scars.instanceMatrix.needsUpdate=true;
 function updateScars(t){for(const d of data){scarA[d.i]=sm(d.emerge,d.emerge+.12,t)*(1-sm(1.4,3.4,t))*.83;scarGlow[d.i]=.12*Math.exp(-Math.pow((t-d.emerge-.10)/.10,2));scarA[d.i+COUNT]=sm(d.hit-.012,d.hit+.07,t)*(1-sm(4.16,N.end-.02,t))*.90;scarGlow[d.i+COUNT]=.56*Math.exp(-Math.pow((t-d.hit)/.072,2));}
 scarA[2*COUNT]=sm(N.hit,N.hit+.06,t)*(1-sm(4.32,5.48,t));scarGlow[2*COUNT]=.58*Math.exp(-Math.pow((t-N.hit)/.07,2));scarA[2*COUNT+1]=sm(.34,.43,t)*(1-sm(3.1,4.7,t));scarGlow[2*COUNT+1]=.47*Math.exp(-Math.pow((t-.38)/.065,2));for(const a of ['aAlpha','aGlow'])scarG.attributes[a].needsUpdate=true;scars.visible=!GREYBOX&&t>.025&&t<N.end-.013;}
 // Actual airborne spall, dust, and a few metallic sparks at every landing.
 const dustSeeds=[];
 function eventDust(pos,born,n,kind,ang=0){for(let i=0;i<n;i++){let a=ang+r(-PI,PI),sp=r(.35,2.40)*(kind===2?1.85:1);
  dustSeeds.push({p:pos.clone().add(V(r(-.16,.16),.04+r(0,.07),r(-.16,.16))),born:born+r(0,.09),life:r(.32,1.05)*(kind===2?1.17:1),vel:V(Math.sin(a)*sp,r(.4,2.5)*(kind===0?.54:1),Math.cos(a)*sp),size:(kind===0?r(.10,.30):r(.035,.16))*(kind===2?1.36:1),kind,seed:random()});}}
 for(const d of data){eventDust(V(d.ground.x,0,d.ground.z),d.emerge+.035,8,0);eventDust(d.tip,d.hit,10,1,d.ang);}
 for(let i=0;i<enemies.length;i++)eventDust(enemyRest[i].clone().add(V(0,1.1,0)),enemyHits[i],13,1);
 for(const d of data)for(let i=0;i<3;i++){let u=r(.1,.9),born=d.rustStart+.32+.78*u;dustSeeds.push({p:d.tip.clone().lerp(d.guard,1-u),born,life:r(.68,1.30),vel:V(r(.88,2.15),r(.24,.95),r(-.4,.4)),size:r(.09,.24),kind:0,seed:random()});}
 eventDust(V(0,0,0),N.hit,115,2);eventDust(plantTip,.36,43,1);
 const dp=new Float32Array(dustSeeds.length*3),da=new Float32Array(dustSeeds.length),ds=new Float32Array(dustSeeds.length),dk=new Float32Array(dustSeeds.length),dg=new T.BufferGeometry();
 for(const [name,a,k] of [['position',dp,3],['alpha',da,1],['size',ds,1],['kind',dk,1]])dg.setAttribute(name,new T.BufferAttribute(a,k).setUsage(T.DynamicDrawUsage));
 dg.boundingSphere=new T.Sphere(V(0,2,0),22);
 const dust=new T.Points(dg,new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:`attribute float alpha,size,kind;varying float a,k;void main(){a=alpha;k=kind;vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(size*1020./max(-mv.z,1.),1.,96.);}`,fragmentShader:`varying float a,k;void main(){vec2 p=gl_PointCoord*2.-1.;float d=length(p),fog=exp(-4.8*d*d)*(1.-smoothstep(.72,1.,d));float hard=exp(-9.*dot(p,p))+exp(-abs(p.x)*18.-abs(p.y)*3.)*.37;float spark=step(.5,k);
 vec3 col=mix(vec3(.19,.15,.12),vec3(.74,.63,.42),spark);gl_FragColor=vec4(col,a*mix(fog,hard,spark));${end}}`}));dust.frustumCulled=false;dust.renderOrder=8;E.add(dust);
 function updateDust(t){let cur=0;if(!GREYBOX)for(const d of dustSeeds){const a=t-d.born;if(a<0||a>d.life||t>=N.end-.005)continue;
  sp.copy(d.p).addScaledVector(d.vel,a);sp.y-=2.5*a*a;if(sp.y<.025)continue;
  const rr=Math.hypot(sp.x,sp.z);if(rr>8.98){sp.x*=8.98/rr;sp.z*=8.98/rr;}
  dp.set([sp.x,sp.y,sp.z],cur*3);da[cur]=(1-sm(d.life*.31,d.life,a))*(d.kind===0?.44:.66);ds[cur]=d.size*(d.kind===0?1+a:.86);dk[cur]=d.kind===0?0:d.seed>.40?1:0;cur++;
 }dg.setDrawRange(0,cur);dust.visible=cur>0;for(const a of Object.values(dg.attributes))a.needsUpdate=true;}
 // Camera-adaptive thin air streaks trailing the falling blades. One batched mesh, swords are the actual solid heads.
 const seg=10,vertsPer=(seg+1)*2,tp=new Float32Array(COUNT*vertsPer*3),tu=new Float32Array(COUNT*vertsPer*2),ta=new Float32Array(COUNT*vertsPer),ti=[],tg=new T.BufferGeometry();
 for(let i=0;i<COUNT;i++){const o=i*vertsPer;for(let j=0;j<=seg;j++){tu.set([j/seg,0,j/seg,1],(o+j*2)*2);if(j<seg){let k=o+j*2;ti.push(k,k+1,k+2,k+1,k+3,k+2);}}}
 tg.setAttribute('position',new T.BufferAttribute(tp,3).setUsage(T.DynamicDrawUsage));tg.setAttribute('uv',new T.BufferAttribute(tu,2));tg.setAttribute('opacity',new T.BufferAttribute(ta,1).setUsage(T.DynamicDrawUsage));tg.setIndex(ti);tg.boundingSphere=new T.Sphere(V(0,2,0),22);
 const trails=new T.Mesh(tg,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,vertexShader:`attribute float opacity;varying vec2 v;varying float a;void main(){v=uv;a=opacity;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 v;varying float a;void main(){float edge=abs(v.y*2.-1.);float op=exp(-edge*edge*5.)*(1.-smoothstep(.8,1.,edge));gl_FragColor=vec4(.66,.62,.48,a*op);${end}}`}));trails.frustumCulled=false;trails.renderOrder=5;E.add(trails);
 function updateTrails(t){let active=false;for(const d of data){let age=t-d.depart,on=!GREYBOX&&age>=0&&t<d.hit+.11,o=d.i*vertsPer;if(on)active=true;
  for(let j=0;j<=seg;j++){let u=j/seg,k=o+j*2;if(!on){ta[k]=ta[k+1]=0;continue;}
   let tt=cl(t-.18*(1-u),d.depart,d.hit),q=cl((tt-d.depart)/(d.hit-d.depart)),p=helix(d,q),pre=helix(d,Math.max(0,q-.016)),post=helix(d,Math.min(1,q+.016));
   tangent.copy(post).sub(pre).normalize();if(tangent.lengthSq()<.001)tangent.copy(DOWN);forward.copy(camera.position).sub(p).normalize();right.crossVectors(tangent,forward).normalize();if(right.lengthSq()<.001)right.set(1,0,0);
   const lead=d.i%5===0,w=(lead?.087+.11*d.s:.026+.077*d.s)*Math.pow(Math.sin(PI*u),.57),a=(lead?.26:.34)*Math.pow(u,.75)*(1-sm(d.hit,d.hit+.11,t))*sm(0,.07,age);
   right.multiplyScalar(w);tp.set([p.x-right.x,p.y-right.y,p.z-right.z,p.x+right.x,p.y+right.y,p.z+right.z],k*3);ta[k]=ta[k+1]=a;
  }
 }trails.visible=active;tg.attributes.position.needsUpdate=true;tg.attributes.opacity.needsUpdate=true;}
 // Translucent air behind the 3-dimensional river of metal, not a luminous beam.
 const mistN=72,mistP=new Float32Array((mistN+1)*2*3),mistU=[],mistI=[];
 for(let j=0;j<=mistN;j++){mistU.push(j/mistN,0,j/mistN,1);if(j<mistN){let k=j*2;mistI.push(k,k+1,k+2,k+1,k+3,k+2);}}
 function mistMesh(phase){const g=new T.BufferGeometry(),p=new Float32Array(mistP.length);g.setAttribute('position',new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage));g.setAttribute('uv',new T.Float32BufferAttribute(mistU,2));g.setIndex(mistI);g.boundingSphere=new T.Sphere(V(0,3,0),12);
  const u={strength:{value:0},tm:{value:0},phase:{value:phase}};
  const mesh=new T.Mesh(g,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:`varying vec2 v;varying vec3 wp;void main(){v=uv;wp=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform float strength,tm,phase;varying vec2 v;varying vec3 wp;${glsl}
   void main(){float t=tm;float e=abs(v.y*2.-1.);float n=fbm(vec3(v.x*13.-tm*1.8,v.y*3.,phase));float mask=exp(-4.3*e*e)*(1.-smoothstep(.66,1.,e))*smoothstep(0.,.13,v.x)*(1.-smoothstep(.88,1.,v.x))*smoothstep(.24,.69,n);
   float stream=pow(max(0.,sin(v.y*24.+v.x*19.-tm*7.+phase+n*5.)),13.)*.38;gl_FragColor=vec4(mix(vec3(.065,.091,.128),vec3(.43,.48,.54),n+stream*.62),strength*mask*(.70+.35*stream));${end}}`}));mesh.frustumCulled=false;mesh.renderOrder=3;E.add(mesh);return {mesh,g,p,u,phase};}
 const mists=[mistMesh(.3),mistMesh(3.1),mistMesh(6.7)];
 function updateMist(t){const a=sm(.62,1.04,t)*(1-sm(1.38,1.63,t));for(let k=0;k<mists.length;k++){const b=mists[k];b.mesh.visible=!GREYBOX&&a>.001;if(!b.mesh.visible)continue;b.u.strength.value=a*(.53-k*.085);b.u.tm.value=Math.min(t,1.4);
  for(let j=0;j<=mistN;j++){let u=j/mistN,p=river(u,0,0),angle=u*TAU*1.15-t*2.4+k*TAU/3;tangent.copy(riverDir(u));const side=V(-tangent.z,0,tangent.x).normalize();p.addScaledVector(side,1.24*Math.cos(angle));p.y+=.86*Math.sin(angle)+.13*Math.sin(u*19-t*5+k*2);forward.copy(camera.position).sub(p).normalize();right.crossVectors(tangent,forward).normalize();right.multiplyScalar((.63+.53*Math.sin(PI*u))*(.70+.30*Math.sin(u*12+k*2)**2));
   let o=j*6;b.p.set([p.x-right.x,p.y-right.y,p.z-right.z,p.x+right.x,p.y+right.y,p.z+right.z],o);}b.g.attributes.position.needsUpdate=true;}}

 // Glints travel along the metal river and through the unfolding petals, never filling the blade with gold.
 const shineN=COUNT*2+1,shineP=new Float32Array(shineN*3),shineA=new Float32Array(shineN),shineS=new Float32Array(shineN),shineG=new T.BufferGeometry();
 for(const [name,a,n] of [['position',shineP,3],['alpha',shineA,1],['size',shineS,1]])shineG.setAttribute(name,new T.BufferAttribute(a,n).setUsage(T.DynamicDrawUsage));
 shineG.boundingSphere=new T.Sphere(V(0,3,0),17);
 const shines=new T.Points(shineG,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:`attribute float alpha,size;varying float a;void main(){a=alpha;vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(size*1020./max(-mv.z,1.),1.,45.);}`,fragmentShader:`varying float a;void main(){vec2 p=gl_PointCoord*2.-1.;float d=length(p);float core=exp(-15.*d*d);float ray=(exp(-abs(p.x)*23.-abs(p.y)*4.2)+exp(-abs(p.y)*21.-abs(p.x)*5.7))*.31;float f=(core+ray)*(1.-smoothstep(.68,1.,d));gl_FragColor=vec4(1.06,1.02,.86,a*f);${end}}`}));
 shines.frustumCulled=false;shines.renderOrder=7;E.add(shines);
 function updateShines(t,m){let cur=0;
  function put(p,a,s){if(a<.02||cur>=shineN)return;shineP.set([p.x,p.y,p.z],cur*3);shineA[cur]=a;shineS[cur++]=s;}
  for(const d of data){const pose=framePoses[d.i];if(!pose.vis||pose.rust>.36||pose.er>.005)continue;
   const waveHit=N.hit+Math.hypot(d.guard.x,d.guard.z)*.013,waterTime=.91+.43*d.u+.055*d.row;
   const a=Math.max(.72*Math.exp(-Math.pow((t-waterTime)/.048,2)),.65*Math.exp(-Math.pow((t-d.hit)/.042,2)),.53*Math.exp(-Math.pow((t-waveHit)/.044,2)));
   if(a<.02)continue;for(let j=0;j<2;j++){local.set(d.type.w*(j===0?-.88:.88),d.type.len*(.38+.32*d.s+.07*j),.008*j).multiply(pose.sca).applyQuaternion(pose.q).add(pose.p);put(local,a*(j?.53:1),.075+.075*d.s);}
  }
  if(m.vis){const a=.75*Math.exp(-Math.pow((t-.38)/.05,2))+.74*Math.exp(-Math.pow((t-N.hit)/.043,2));local.set(0,masterType.len*.83,.04).multiply(m.sca).applyQuaternion(m.q).add(m.p);put(local,a,.22);}
  shineG.setDrawRange(0,cur);shines.visible=cur>0;for(const a of Object.values(shineG.attributes))a.needsUpdate=true;
 }
 const stones=[];
 for(const d of data)for(let j=0;j<4;j++){const emerge=j<3,origin=emerge?d.ground:d.tip,angle=r(0,TAU),size=r(.055,.126);
  stones.push({born:(emerge?d.emerge+.035:d.hit)+r(0,.045),p:V(origin.x+r(-.09,.09),.012,origin.z+r(-.09,.09)),vel:V(Math.cos(angle)*r(.3,1.9),r(.75,1.8),Math.sin(angle)*r(.3,1.9)),life:r(.35,.64),size,roll:r(0,TAU),spin:r(-8,8),tone:C([0x36373d,0x48464a,0x323439,0x605850][Math.floor(random()*4)])});}
 for(let i=0;i<27;i++){const a=r(0,TAU),s=r(0,.42);stones.push({born:N.hit+r(0,.06),p:V(Math.cos(a)*s,.02,Math.sin(a)*s),vel:V(Math.cos(a)*r(.8,3.4),r(.65,2.2),Math.sin(a)*r(.8,3.4)),life:r(.41,.75),size:r(.04,.12),roll:r(0,TAU),spin:r(-11,11),tone:C(0x454348)});}
 const stoneMesh=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial({color:0xffffff,metalness:.03,roughness:.95}),stones.length);stoneMesh.frustumCulled=false;stoneMesh.instanceMatrix.setUsage(T.DynamicDrawUsage);E.add(stoneMesh);
 function updateStones(t){let cur=0;for(const s of stones){const a=t-s.born;if(a<0||a>s.life)continue;sp.copy(s.p).addScaledVector(s.vel,a);sp.y-=4.9*a*a;if(sp.y<.025)continue;let d=s.size*(1-sm(s.life*.7,s.life,a));chipScale.set(d*1.2,d*.39,d*.77);chipQuat.setFromEuler(new T.Euler(s.roll+a*s.spin,s.roll*.7+a*s.spin*.4,a*s.spin*.61));stoneMesh.setMatrixAt(cur,mat.compose(sp,chipQuat,chipScale));stoneMesh.setColorAt(cur,s.tone);cur++;}stoneMesh.count=cur;stoneMesh.visible=cur>0;stoneMesh.instanceMatrix.needsUpdate=true;if(stoneMesh.instanceColor)stoneMesh.instanceColor.needsUpdate=true;}
 // One unique air pressure wave when Vô Tự lands. A shallow thick travelling ring, not a magic glyph.
 const waveU={alpha:{value:0},tm:{value:0},pale:{value:PALE}},shock=new T.Mesh(new T.TorusGeometry(1,.045,8,132),new T.ShaderMaterial({uniforms:waveU,transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:`varying vec3 wp,wn;varying vec2 v;void main(){v=uv;vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;wn=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`uniform float alpha,tm;uniform vec3 pale;varying vec3 wp,wn;varying vec2 v;${glsl}void main(){float f=pow(1.-abs(dot(normalize(wn),normalize(cameraPosition-wp))),2.6);float n=fbm(wp*3.3+tm*2.);float patches=.26+.74*smoothstep(.16,.72,n);gl_FragColor=vec4(mix(vec3(.19,.23,.27),mix(vec3(.59,.65,.68),pale,.20),.30+.55*f),alpha*patches*(.16+.84*f));${end}}`}));shock.rotation.x=PI/2;shock.position.y=.16;shock.renderOrder=4;E.add(shock);
 const auraU={power:{value:0}},aura=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:auraU,transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:`varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform float power;varying vec2 v;void main(){float op=exp(-v.x*v.x*9.-v.y*v.y*2.5)*(1.-smoothstep(.78,1.,abs(v.y)))*(1.-smoothstep(.72,1.,abs(v.x)));gl_FragColor=vec4(.82,.71,.44,op*power);${end}}`}));aura.renderOrder=6;E.add(aura);

 const frontU={tm:{value:0},strength:{value:0}},dustFront=new T.Mesh(new T.TorusGeometry(1,.12,10,128),new T.ShaderMaterial({uniforms:frontU,transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:`varying vec3 wp,wn;void main(){vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;wn=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`uniform float tm,strength;varying vec3 wp,wn;${glsl}void main(){vec3 eye=normalize(cameraPosition-wp),n=normalize(wn);float f=1.-abs(dot(n,eye));float v=fbm(wp*vec3(3.,5.,3.)+vec3(tm*2.,-tm*.5,0.));float a=smoothstep(.40,.76,v)*(.20+.80*(1.-f*f))*strength;vec3 c=mix(vec3(.075,.068,.058),vec3(.27,.23,.19),v);gl_FragColor=vec4(c,a);${end}}`}));
 dustFront.rotation.x=PI/2;dustFront.position.y=.12;dustFront.renderOrder=4;E.add(dustFront);
 const flashU={power:{value:0}},flash=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:flashU,transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:`varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform float power;varying vec2 v;void main(){float d=length(v),a=atan(v.y,v.x);float core=exp(-19.*d*d);float rays=pow(max(0.,cos(7.*a+.42)),18.)*exp(-4.7*d)*(1.-smoothstep(.64,1.,d));gl_FragColor=vec4(1.11,1.01,.77,(core+.68*rays)*power);${end}}`}));
 flash.position.set(0,2.32,0);flash.renderOrder=9;E.add(flash);

 // Diffuse bounce from the impinging master and quick extinguishing wound in the stone, not a glyph.
 const bounceU={power:{value:0},tm:{value:0}},bounce=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:bounceU,transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:`varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform float power,tm;varying vec2 v;${glsl}void main(){float d=length(v);float diffuse=exp(-4.8*d*d)*(1.-smoothstep(.73,1.,d));float n=.6+.4*fbm(vec3(v*4.,tm*.6));gl_FragColor=vec4(.56,.50,.35,diffuse*n*power);${end}}`}));
 bounce.rotation.x=-PI*.5;bounce.position.y=.029;bounce.renderOrder=3;E.add(bounce);
 const lamp=new T.PointLight(0xffe9a8,0,9,2),hitLamp=new T.PointLight(0xffe9a8,0,8,2);E.add(lamp,hitLamp);
 
 function actor(t){setCaster(t);
  for(let i=0;i<enemies.length;i++){const e=enemies[i],p=enemyRest[i],a=Math.atan2(p.z,p.x),hit=enemyHits[i],sw=N.hit+.38*(1-Math.pow(1-cl((p.length()-.75)/(7.3-.75)),1/3.25)),first=sm(hit,hit+.15,t),second=sm(sw,sw+.16,t),rec=sm(3.60,4.72,t),amount=.32*first+.65*second;
   e.root.position.copy(p).add(V(Math.cos(a)*amount,0,Math.sin(a)*amount));e.pose?.({y:.16*Math.sin(PI*cl((t-hit)/.27))+.20*Math.sin(PI*cl((t-sw)/.34)),cui:(-.34*first-.33*second)*(1-rec),nghieng:.13*Math.sin(i*5)*(first+second)*(1-rec),vaiP:[-.55*(first+second)*(1-rec),.13+.40*first*(1-rec)],vaiT:[-.40*(first+second)*(1-rec),.13+.34*first*(1-rec)],duiP:-.23*second*(1-rec),goiT:.47*second*(1-rec)});
   if(t>=N.end-.001){e.root.position.copy(p);e.pose?.();}
  }
 }
 const framePoses=new Array(COUNT);
 function updateBatch(b,slot,p,t,s){b.mesh.setMatrixAt(slot,mat.compose(p.p,p.q,p.sca));b.rs[slot]=p.rust;b.es[slot]=p.er;b.ss[slot]=s;b.hs[slot]=p.shine;b.u.tm.value=t;}
 return {update(t){t=cl(t,0,N.end);actor(t);for(const b of batches)b.mesh.visible=t>.025&&t<N.end-.004;
  for(const d of data){const p=swordPose(d,t);framePoses[d.i]=p;updateBatch(batches[d.k],d.j,p,t,d.s);}
  for(const b of batches){b.mesh.instanceMatrix.needsUpdate=true;for(const a of ['aRust','aErode','aSeed','aShine'])b.geo.attributes[a].needsUpdate=true;}
  const hand=caster.worldHand?.('P'),m=masterPose(t,hand);updateBatch(masterBatch,0,m,t,.37);masterBatch.mesh.visible=m.vis;masterBatch.mesh.instanceMatrix.needsUpdate=true;for(const a of ['aRust','aErode','aSeed','aShine'])masterBatch.geo.attributes[a].needsUpdate=true;
  const a=m.p.clone().addScaledVector(UP.clone().applyQuaternion(m.q),masterType.len*.5*m.sca.y);aura.position.copy(a);aura.quaternion.copy(camera.quaternion);const dir=UP.clone().applyQuaternion(m.q),camR=V(1,0,0).applyQuaternion(camera.quaternion),camU=V(0,1,0).applyQuaternion(camera.quaternion);
  aura.quaternion.multiply(Q().setFromAxisAngle(V(0,0,1),Math.atan2(-dir.dot(camR),dir.dot(camU))));aura.scale.set(.44*m.sca.x,1.5*m.sca.y,1);auraU.power.value=!GREYBOX&&m.vis?(.10+.07*m.shine)*(1-sm(4.6,5.48,t)):0;aura.visible=auraU.power.value>.002;
  lamp.position.copy(a);lamp.intensity=m.vis?( .50+.55*m.shine)*(1-sm(4.55,5.49,t)):0;if(t<1.0)hitLamp.position.copy(plantTip).add(V(0,.6,0));else hitLamp.position.set(0,.6,0);
  hitLamp.intensity=1.9*Math.exp(-Math.pow((t-.36)/.07,2))+5.2*Math.exp(-Math.pow((t-N.hit)/.056,2));
  const w=cl((t-N.hit)/.38),rr=mix(.75,7.3,1-Math.pow(1-w,3.25));shock.visible=!GREYBOX&&t>=N.hit&&t<N.hit+.38;shock.scale.set(rr,rr,2.1+rr*.23);waveU.alpha.value=.64*Math.sin(PI*Math.pow(w,.51))*(1-w);waveU.tm.value=t;
  const pressure=cl((t-N.hit)/.65),dustR=mix(.60,6.9,1-Math.pow(1-pressure,2.1));dustFront.visible=t>=N.hit+.014&&t<N.hit+.65;dustFront.scale.set(dustR,dustR,1.14);frontU.tm.value=t;frontU.strength.value=.30*sm(N.hit+.014,N.hit+.11,t)*(1-sm(N.hit+.32,N.hit+.65,t));
  flash.visible=t>=N.hit-.015&&t<N.hit+.10;flash.quaternion.copy(camera.quaternion);flash.scale.setScalar(.91+1.15*cl((t-N.hit)/.10));flashU.power.value=.91*Math.exp(-Math.pow((t-N.hit)/.030,2));bounce.visible=t>=N.hit-.01&&t<N.hit+.33;bounce.scale.setScalar(3.15+1.27*cl((t-N.hit)/.33));bounceU.power.value=.25*Math.exp(-Math.pow((t-N.hit)/.10,2));bounceU.tm.value=t;
  updateChips(t);updateDust(t);updateScars(t);updateMist(t);updateTrails(t);updateShines(t,m);updateStones(t);
  if(t>=N.end-.004){for(const b of batches)b.mesh.visible=false;masterBatch.mesh.visible=aura.visible=shock.visible=chipMesh.visible=dust.visible=scars.visible=trails.visible=shines.visible=stoneMesh.visible=dustFront.visible=flash.visible=bounce.visible=false;for(const b of mists)b.mesh.visible=false;lamp.intensity=hitLamp.intensity=0;}
 },dispose(){E.removeFromParent();E.traverse(o=>{o.geometry?.dispose();o.material?.dispose();o.customDepthMaterial?.dispose();});enemies.forEach((e,i)=>{e.root.position.copy(enemyRest[i]);e.pose?.();});caster.pose?.();}};
}

