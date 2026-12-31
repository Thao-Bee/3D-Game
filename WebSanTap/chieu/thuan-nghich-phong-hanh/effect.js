export const meta={id:'thuan-nghich-phong-hanh',ten:'Thuận Nghịch Phong Hành',nguoi:'Phó Du Vân',he:'Phong',loai:'Lĩnh vực',giay:7,tha:.8,bo:'hang',moTa:'Một nan quạt chỉ hướng gió; ai chạy thuận được nâng đỡ, đốm khí cố đi ngược tự quay U về nơi sinh.',nhip:[[0,'Chỉ gió'],[.8,'Luật thuận nghịch'],[2.5,'Đốm nghịch phong'],[3.44,'Quay U'],[4.32,'Hồi khí'],[6,'Khép phiến']],camera:{pos:[9.7,9.0,16.7],look:[0,.75,0],fov:43}};
export function createEffect({THREE:T,scene,camera,caster,enemies,seed,rng}){

 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),C=x=>new T.Color(x),pi=Math.PI,tau=2*pi,r=rng(seed^0x826B6D3F),R=(a,b)=>a+(b-a)*r(),cl=x=>Math.min(1,Math.max(0,x)),mix=(a,b,u)=>a+(b-a)*u,sm=(a,b,x)=>{let q=cl((x-a)/(b-a));return q*q*(3.-2*q)},win=(a,b,c,d,t)=>sm(a,b,t)*(1-sm(c,d,t)),fin='\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
 const F=new T.Group(),base=caster.root.position.clone(),enemyBase=enemies.map(e=>e.root.position.clone()),enemyYaw=enemies.map(e=>e.root.rotation.y),up=V(0,1,0),wind=V(1,0,0);F.name='Thuận Nghịch • nơi gió ở';scene.add(F);
 const U=x=>({value:x}),clock=U(0),boundary=U(0),strength=U(0),retreat=U(0),hub=U(V()),fanPt=U(V(-.65,1.57,5.23)),windScale=U(0);
 const shader=(v,f,u={},opts={})=>new T.ShaderMaterial({vertexShader:v,fragmentShader:f,uniforms:u,...opts}),mesh=(g,m,p=F)=>{let x=new T.Mesh(g,m);p.add(x);return x};
 const noise=`float hash3(vec3 p){p=fract(p*.1031);p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hash3(i),hash3(i+vec3(1,0,0)),f.x),mix(hash3(i+vec3(0,1,0)),hash3(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash3(i+vec3(0,0,1)),hash3(i+vec3(1,0,1)),f.x),mix(hash3(i+vec3(0,1,1)),hash3(i+vec3(1)),f.x),f.y),f.z);}float fb(vec3 p){return n3(p)*.59+n3(p*2.14+vec3(1.7,-3.1,.3))*.27+n3(p*4.38+vec3(4.7,-1.,2.9))*.14;}`;
 const gvs=`varying vec3 p,w,n;varying vec2 v;void main(){p=position;v=uv;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*q;}`;
 const lamp=new T.PointLight(0xbadecc,0,14,2),pulseLamp=new T.PointLight(0xb5e5d6,0,8,2);F.add(lamp,pulseLamp);
 const allyIndex=enemyBase.map((p,i)=>({i,d:p.distanceTo(base)})).sort((a,b)=>a.d-b.d)[0].i,shootIndex=enemyBase.length-1,ally=enemies[allyIndex],shooter=enemies[shootIndex],home=enemyBase[shootIndex].clone();
 const originalBackdrop=scene.background,baseBackdrop=originalBackdrop?.isColor?originalBackdrop.clone():C(0x151820),windBackdrop=C(0x253b39),effectBackdrop=baseBackdrop.clone();
  const ground=mesh(new T.CircleGeometry(9.02,120),shader(gvs,`varying vec3 p,w,n;uniform float t,s,rad,arr;uniform vec3 hub;`+noise+`
 void main(){if(length(w.xz)>9.)discard;float q=length(w.xz-hub.xz);if(q>rad+.025)discard;float f=fb(vec3((w.x-t*.53)*.23,w.z*1.57,1.4)),g=fb(vec3((w.x-t*.63)*.54,w.z*3.52,3.2));float lane=sin(w.z*4.9+1.1*f+.64*sin((w.x-t*.55)*.70+2.0*f));float track=pow(.5+.5*lane,14.)*(.22+.78*smoothstep(.25,.82,f));float longitudinal=pow(max(0.,.5+.5*sin((w.x-t*1.89)*1.40+g*2.4)),5.)*.32;
 vec3 col=mix(vec3(.018,.035,.031),vec3(.059,.105,.087),.43*f+.36*g);col+=vec3(.095,.17,.139)*track*(.17+.52*longitudinal);float edge=exp(-pow((q-rad)/.12,2.));col+=vec3(.20,.32,.29)*edge*.37;float fade=(1.-smoothstep(rad-.045,rad+.02,q));gl_FragColor=vec4(col,s*fade*.85);`+fin+`}`,
 {t:clock,s:strength,rad:boundary,arr:retreat,hub},{transparent:true,depthWrite:false}));ground.rotation.x=-pi/2;ground.position.y=.016;ground.renderOrder=-2;ground.name='Cánh đồng hạ gió';
 const lip=mesh(new T.RingGeometry(.991,1.,180),shader(gvs,`varying vec3 p,w,n;uniform float t,s;void main(){if(length(w.xz)>9.01)discard;float a=atan(p.y,p.x);float e=.61+.39*sin(a*17.+.32*sin(a*39.));gl_FragColor=vec4(.57,.83,.79,s*e*.62);`+fin+`}`,{s:strength,t:clock},{transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}));lip.rotation.x=-pi/2;lip.position.y=.029;lip.renderOrder=.3;
 // Pleated fan from bamboo ribs, two painted faces and a clear pivot. The same
 // spirit fan remains in place after player control is returned.
 const std=(c,m=.05,g=.61)=>new T.MeshStandardMaterial({color:c,metalness:m,roughness:g});
 function makeFan(parent){let F=new T.Group(),ribs=[],panels=[];parent.add(F);let ribMat=std(0x705f47,.24,.42),paper=std(0x8db3a3,.09,.48);paper.vertexColors=true;paper.side=T.DoubleSide;
 for(let i=0;i<12;i++){let rib=mesh(new T.CylinderGeometry(.014,.020,1.13,6),ribMat,F);ribs.push(rib);if(i===11)continue;let g=new T.BufferGeometry(),a=new Float32Array(18);g.setAttribute('position',new T.BufferAttribute(a,3).setUsage(T.DynamicDrawUsage));g.setAttribute('color',new T.Float32BufferAttribute([.25,.39,.35,.51,.68,.60,.88,.93,.85,.51,.68,.60,.83,.92,.85,.91,.95,.88],3));g.setIndex([0,1,2,3,4,5]);let q=mesh(g,paper,F);q.frustumCulled=false;panels.push({g,a});}
 const pivot=mesh(new T.SphereGeometry(.052,12,8),std(0xa6946f,.52,.28),F);
 const fanC=mesh(new T.SphereGeometry(.022,9,6),new T.MeshBasicMaterial({color:0xb4fff0}),F);
 function fold(width){const band=(a,r,z)=>[Math.cos(a)*r,Math.sin(a)*r,z];for(let i=0;i<12;i++){let a=pi*.5+(i/11-.5)*width,rr=ribs[i];rr.position.set(Math.cos(a)*.56,Math.sin(a)*.56,0);rr.rotation.z=a-pi/2;if(i===11)continue;let b=pi*.5+((i+1)/11-.5)*width,z=(i%2?-1:1)*.034*(width/1.7),q=panels[i];q.a.set([...band(a,.22,z*.26),...band(b,.22,-z*.26),...band(a,1.10,z),...band(b,.22,-z*.26),...band(b,1.10,-z),...band(a,1.10,z)]);q.g.attributes.position.needsUpdate=true;q.g.computeVertexNormals();}}return {g:F,fold};}
 const held=makeFan(caster.j.tayP),spirit=makeFan(F);spirit.g.name='Phong phiến lưu ấn';const q0=new T.Quaternion(),q1=new T.Quaternion(),fanDir=V(.94,.29,-.15).normalize(),fanPos=V();
 function fan(t){let g=win(.00,.21,.53,.8,t);caster.pose({cui:.09*g,van:-.28*g,vaiP:[-.62-.61*g,.28+.64*g,-.15*g],khuyuP:.38+.17*g,vaiT:[-.23-.24*g,.18,.13],khuyuT:.39+.16*g,duiP:-.10*g,goiP:.20*g});caster.root.updateMatrixWorld(true);
 caster.j.tayP.getWorldQuaternion(q0);q1.setFromUnitVectors(up,fanDir);held.g.quaternion.copy(q1).premultiply(q0.invert());held.g.position.set(.0,-.012,.009);held.fold(mix(.26,1.78,sm(.02,.33,t)));held.g.visible=t<.80;caster.root.updateMatrixWorld(true);
 const p0=base.clone().add(V(.38,1.42,-.30)),rise=win(.72,.92,6.55,6.96,t),close=sm(6.02,6.59,t);spirit.g.visible=rise>.003;spirit.g.position.copy(p0);spirit.g.position.y+=.10*Math.sin(t*.86)*(1-close);spirit.g.quaternion.copy(q1);spirit.g.scale.setScalar(.71*rise);spirit.fold(mix(1.76,.067,close));spirit.g.updateMatrixWorld(true);spirit.g.localToWorld(fanPos.set(0,.36,0));
 fanPt.value.copy(t<.79?held.g.localToWorld(V(0,.74,0)):fanPos); }


 // Adaptation of the approved rolled bodies and longitudinal fibres. All 16
 // currents are true world-space tubes, advected toward +X, split between
 // ankle height and chest height. Their sparse interior strands add depth.
 const flows=Array.from({length:18},(_,i)=>({lane:mix(-8.1,8.1,i%9/8)+R(-.37,.37),height:i<9?R(.55,.95):R(1.7,3.0),len:R(8.5,14.5),ph:R(.0,23.0),width:i<9?R(.20,.34):R(.26,.46)}));
 const flowG=`uniform float t,ret,s,rad;uniform vec3 fanPos;attribute vec4 lane;attribute vec2 strand;varying vec3 w,N;varying vec2 st;varying float seed,B;
 void main(){float u=uv.x,v=uv.y,z0=lane.x,y0=lane.y,len=lane.z,ph=lane.w,wt=strand.x,kind=strand.y;float speed=2.16+.29*sin(ph);float x=mod(ph+t*speed,18.+len)-9.-len+u*len;float roll=ph*.53+t*.7+u*3.5;
 vec3 p=vec3(x,y0+.09*sin(u*4.3+ph+t*.56),z0+.22*sin(u*4.9+ph+t*.51)+.08*sin(u*9.3-t*.85));
 float taper=pow(max(.005,sin(3.14159265*u)),.69),ang=6.2831853*v;float outer=wt*(.63+.37*taper)*(1.+.11*sin(u*8.+ph));
 float yz=.93+.11*sin(ang*3.+roll+u*12.-t*1.7);
 if(kind<.5){p.y+=outer*.47*sin(ang)*yz;p.z+=outer*cos(ang)*(.83+.12*sin(u*5.+ph));N=normalize(vec3(0.,sin(ang)*2.,cos(ang)));}
 else{float k=kind-1.,a=k*2.09+.31*sin(u*7.3+ph+t*.65);float r=.010+.008*fract(k*.61+ph*.31);p.y+=outer*.38*sin(a)+r*taper*sin(ang);p.z+=outer*.70*cos(a)+r*taper*cos(ang);N=normalize(vec3(0.,sin(ang),cos(ang))); }
 float pull=ret*ret;vec3 delta=fanPos-p;vec3 curled=vec3(0.,.64*sin(u*3.14159)*(1.-ret)*ret,.52*sin(u*5.2+ph)*ret*(1.-ret));p=mix(p,fanPos,pull)+curled;
 w=p;st=uv;seed=ph;B=kind;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
 const bodyFS=`varying vec3 w,N;varying vec2 st;varying float seed,B;uniform float t,ret,s,rad;`+noise+`
 void main(){float u=st.x,v=st.y,a=6.2831853*v;float r=length(w.xz);if(r>9.06)discard;vec3 d=normalize(cameraPosition-w);float fres=pow(1.-abs(dot(normalize(N),d)),2.1);
 float adv=u*5.-t*2.0+seed*.39;float vapor=fb(vec3(adv,cos(a)*2.2,sin(a)*2.4+seed));float folds=fb(vec3(adv*1.61,cos(a)*4.4,seed*.21+t*.17));float streak=v+.023*sin(u*8.6+seed+t*1.63)+.057*(vapor-.50);
 float fibers=1.-smoothstep(.03,.16,abs(fract(streak*12.)-.5));float faint=pow(.5+.5*cos(a*3.+u*2.9+seed*.82),2.);
 float fade=smoothstep(0.,.22,u)*(1.-smoothstep(.77,1.,u));float clipR=(1.-smoothstep(rad-.64,rad+.02,r));clipR=mix(clipR,1.-smoothstep(8.45,9.03,r),ret);
 vec3 col=mix(vec3(.16,.27,.25),vec3(.86,.95,.90),.62*vapor+.34*fres+.18*faint);col+=vec3(.21,.33,.27)*fibers*(.12+.42*faint);
 float opacity=s*(1.-smoothstep(.85,1.,ret))*fade*clipR*(.05+.95*smoothstep(.34,.72,vapor)+.10*fres+.062*fibers*faint)*(.39+.61*folds);
 if(opacity<.006)discard;gl_FragColor=vec4(col,opacity);`+fin+`}`;
 const strandFS=`varying vec3 w,N;varying vec2 st;varying float seed,B;uniform float s,t,ret,rad;void main(){float r=length(w.xz);if(r>9.06)discard;float u=st.x,leave=1.-smoothstep(.83,1.,ret),taper=smoothstep(0.,.19,u)*(1.-smoothstep(.77,1.,u)),clipR=mix(1.-smoothstep(rad-.64,rad+.02,r),1.-smoothstep(8.45,9.03,r),ret),a=s*taper*clipR*leave*(.064+.14*pow(.5+.5*sin(u*19.-t*8.+seed),2.));gl_FragColor=vec4(.61,.83,.75,a);`+fin+`}`;
 function makeWind(detail,inner=false){let p=[],uv=[],data=[],a2=[],idx=[],countU=52;
 for(let i=0;i<flows.length;i++){let a=flows[i],n=inner?3:1;for(let j=0;j<n;j++){let start=p.length/3;for(let k=0;k<=countU;k++)for(let l=0;l<=detail;l++){p.push(0,0,0);uv.push(k/countU,l/detail);data.push(a.lane,a.height,a.len,a.ph);a2.push(a.width,inner?j+1:0);if(k<countU&&l<detail){let x=start+k*(detail+1)+l,y=x+detail+1;idx.push(x,y,x+1,x+1,y,y+1);}}}}
 let g=new T.BufferGeometry();for(let [nm,x,n] of [['position',p,3],['uv',uv,2],['lane',data,4],['strand',a2,2]])g.setAttribute(nm,new T.Float32BufferAttribute(x,n));g.setIndex(idx);let mat=shader(flowG,inner?strandFS:bodyFS,{t:clock,s:windScale,ret:retreat,rad:boundary,fanPos:fanPt},{transparent:true,depthWrite:false,side:T.FrontSide,forceSinglePass:true}),m=mesh(g,mat);m.frustumCulled=false;m.renderOrder=inner?2.4:1.2;m.name=inner?'Sợi gió trong thân':'Mười tám dòng gió thuận';return m;}
 const windBodies=makeWind(12),windThreads=makeWind(4,true);
 // Grass grows into the domain at the frame of the passing edge, then every
 // blade bends in positive X. The world-space bend is added after base/shape
 // placement so local leaf orientations cannot accidentally reverse direction.
 const gp=[],gc=[],gh=[],ga=[];const nClumps=1250;for(let i=0;i<nClumps;i++){let a=i*2.39996+R(-.15,.15),rad=8.66*Math.sqrt((i+.5)/nClumps),x=Math.cos(a)*rad,z=Math.sin(a)*rad;let n=3+i%2,h0=R(.30,.64)*(.72+.28*Math.sin(x*.9+z*.6)),seed=R(.0,2.2);for(let j=0;j<n;j++){let bx=x+R(-.14,.14),bz=z+R(-.15,.15),h=h0*R(.66,1.23),wid=R(.016,.032),angle=R(0,tau);const sid=V(Math.cos(angle),0,Math.sin(angle)),green=C(j%2?0x5f9466:0x86b07a),deep=C(0x16281f),rows=[];
 for(let k=0;k<=6;k++){let u=k/6,w=wid*Math.sin(pi*u)**.57,mid=V(bx+.026*u*u,h*u,bz+.03*Math.sin(angle)*u);rows.push([mid.clone().addScaledVector(sid,-w),mid.clone().addScaledVector(sid,w)]);}
 for(let k=0;k<6;k++)for(let [u,j] of [[k,0],[k+1,0],[k+1,1],[k,0],[k+1,1],[k,1]]){let p=rows[u][j];gp.push(...p.toArray());ga.push(bx,bz,h,seed);gh.push(u/6);let c=deep.clone().lerp(green,.28+.72*u/6).multiplyScalar(j?.91:1.05);gc.push(c.r,c.g,c.b);}}}
 const gg=new T.BufferGeometry();for(let [name,p,n] of [['position',gp,3],['tint',gc,3],['rootData',ga,4],['height',gh,1]])gg.setAttribute(name,new T.Float32BufferAttribute(p,n));
 const grass=mesh(gg,shader(`attribute vec3 tint;attribute vec4 rootData;attribute float height;uniform float t,rad,ret;uniform vec3 hub;varying vec3 c,w;varying float g,h;void main(){vec2 root=rootData.xy;float d=length(root-hub.xz);float keep=1.-smoothstep(rad-.14,rad+.06,d);vec3 p=position;
 float wave=.50+.50*sin(root.x*1.82-t*4.1+.42*sin(root.y*.98)+.12*rootData.w);float lean=(.22+.62*wave)*rootData.z*pow(height,1.77);p.x+=lean*keep;p.y*=keep;p.y-=rootData.z*.17*wave*height*height*keep;p.z+=.024*sin(root.y+t*1.2+rootData.w)*height*height;
 w=p;c=tint*(.84+.16*wave);g=keep;h=height;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,`varying vec3 c,w;varying float g,h;void main(){if(g<.015||length(w.xz)>9.)discard;vec3 col=c*(.79+.47*h)+vec3(.017,.044,.028)*pow(h,4.);gl_FragColor=vec4(col,1.);`+fin+`}`,
 {t:clock,rad:boundary,ret:retreat,hub},{side:T.DoubleSide}));grass.name='Cỏ rạp thuận +X';grass.frustumCulled=false;
 // A few drifting long leaves are additional direction cues: their positions
 // are deterministic forward advection, not orbiting the caster.
 const leafG=(()=>{let p=[],id=[],n=7;for(let k=0;k<=n;k++){let u=k/n,w=.33*Math.sin(pi*u)**.65;p.push(-w,u-.5,0,0,u-.5,.12*Math.sin(pi*u),w,u-.5,0);if(k<n){let a=k*3;id.push(a,a+3,a+1,a+1,a+3,a+4,a+1,a+4,a+2,a+2,a+4,a+5);}}let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(id);g.computeVertexNormals();return g;})();
 const leafN=128,leaf=new T.InstancedMesh(leafG,std(0x75a08a,.01,.79),leafN),leafData=Array.from({length:leafN},()=>({z:R(-8.3,8.3),a:R(0,22),y:R(.21,1.3),s:R(.056,.128),v:R(1.65,2.85),i:R(0,6.28)}));F.add(leaf);leaf.frustumCulled=false;const o=new T.Object3D();
 function leaves(t){let g=win(.04,.35,6.14,6.74,t),n=0;for(let k of leafData){if(g<.003)continue;let x=(k.a+t*k.v)%19.4-9.7,z=k.z+.17*Math.sin(t*.83+k.i),y=k.y+.12*Math.sin(t*2.33+k.i);if(Math.hypot(x,z)>8.87)continue;let a=sm(6.12,6.72,t),p=V(x,y,z).lerp(fanPt.value,a);if(p.distanceTo(hub.value)>boundary.value+.1&&a<.1)continue;o.position.copy(p);o.rotation.set(.83+.32*Math.sin(t*2.8+k.i),.42*Math.sin(t*1.61+k.i),-pi*.50+.32*Math.sin(t*2.9+k.i));o.scale.setScalar(k.s*g*(1-a));o.updateMatrix();leaf.setMatrixAt(n++,o.matrix);}leaf.count=n;leaf.visible=n>0;leaf.instanceMatrix.needsUpdate=true;}


 // Fictional magic-air mote and path; no ballistic/weapon model. The maximum
 // windward displacement is exactly 3.75 scene units, then a horizontal U.
 const start=home.clone().add(V(-.08,1.54,.38)),endPos=start.clone().add(V(.16,.04,-.19)),turnRadius=.88,straight=3.75-turnRadius,xC=start.x-straight,z0=start.z,y0=start.y;
 const t0=2.52,t1=3.17,t2=3.75,t3=4.32;
 function shotPath(t,out=V()){if(t<=t0)return out.copy(start);if(t<t1){let v=cl((t-t0)/(t1-t0)),u=1-(1-v)**2.25;return out.set(start.x-straight*u,y0+.11*Math.sin(pi*u),z0);}
 if(t<t2){let v=sm(t1,t2,t),a=-pi*.5-pi*v;return out.set(xC+turnRadius*Math.cos(a),y0+.36*Math.sin(pi*v),z0+turnRadius+turnRadius*Math.sin(a));}
 let v=cl((t-t2)/(t3-t2)),u=v*v*(1.42-.42*v);return out.set(mix(xC,endPos.x,u),mix(y0,endPos.y,u)+.07*Math.sin(pi*u),mix(z0+turnRadius*2.,endPos.z,sm(.48,1,u)));}
 // Two tapered continuous tubes follow the *one* U trajectory, showing the
 // historical shape while it is redrawn by the travelling head. Colour fades
 // between deep teal outbound and brighter silver mint on return.
 const tubeP=[],tubeN=[],tubeUV=[],tubeIDX=[];
 const np=145,ns=9;let old=null;for(let i=0;i<=np;i++){let u=i/np,t=mix(t0,t3,u),p=shotPath(t),D=shotPath(Math.min(t3,t+.012)).sub(shotPath(Math.max(t0,t-.012))).normalize();let A=old?old.clone().addScaledVector(D,-old.dot(D)).normalize():V().crossVectors(D,up).normalize();if(A.lengthSq()<.01)A.crossVectors(D,V(0,0,1)).normalize();let B=V().crossVectors(D,A).normalize();old=A;
 let w=(.025+.063*Math.sin(pi*u)**.59)*(.74+.26*sm(.0,.10,u))*(1-.53*sm(.90,1,u));for(let k=0;k<ns;k++){let a=tau*k/ns,N=A.clone().multiplyScalar(Math.cos(a)).addScaledVector(B,Math.sin(a)),q=p.clone().addScaledVector(N,w);tubeP.push(...q.toArray());tubeN.push(...N.toArray());tubeUV.push(u,k/ns);}if(i<np)for(let k=0;k<ns;k++){let x=i*ns+k,y=i*ns+(k+1)%ns;tubeIDX.push(x,y,x+ns,y,y+ns,x+ns);}}
 const tubeG=new T.BufferGeometry();for(let [k,p,n] of [['position',tubeP,3],['normal',tubeN,3],['uv',tubeUV,2]])tubeG.setAttribute(k,new T.Float32BufferAttribute(p,n));tubeG.setIndex(tubeIDX);
 const shotMat=shader(gvs,`varying vec3 p,w,n;varying vec2 v;uniform float t,draw,after;`+noise+`void main(){float u=v.x;if(u>draw+.002)discard;float gap=draw-u,lead=exp(-gap*10.);float f=abs(dot(normalize(n),normalize(cameraPosition-w)));float core=pow(f,2.7),h=pow(.5+.5*sin(u*27.-t*4.3),3.);
 vec3 deep=mix(vec3(.022,.19,.21),vec3(.08,.38,.36),smoothstep(.26,.72,u)),bright=mix(vec3(.42,.69,.62),vec3(.72,1.10,.94),smoothstep(.43,.74,u));vec3 col=mix(deep,bright,.28+.52*core+.20*lead);float a=after*(.51+.30*core+.15*h)*smoothstep(0.,.025,u);gl_FragColor=vec4(col,a);`+fin+`}`,
 {t:clock,draw:U(0),after:U(0)},{transparent:true,depthWrite:false,side:T.FrontSide,blending:T.AdditiveBlending});const route=mesh(tubeG,shotMat);route.renderOrder=4;route.name='U duy nhất · 3,75u';
 const beadMat=shader(gvs,`varying vec3 p,w,n;uniform float t;`+noise+`void main(){vec3 q=normalize(p);float f=max(0.,dot(normalize(n),normalize(cameraPosition-w)));float swirl=fb(q*4.2+vec3(t*.76,-t*.85,.34*t)),l=sin(5.2*q.y+3.4*q.x+7.2*swirl-t*3.9);float core=1.-smoothstep(.06,.30,abs(l));vec3 col=mix(vec3(.012,.06,.075),vec3(.17,.58,.54),.23+.43*swirl+.34*f);col+=vec3(.47,.83,.72)*core*.71+vec3(.24,.51,.45)*pow(1.-f,2.1);gl_FragColor=vec4(col,1.);`+fin+`}`,{t:clock});
 const bead=mesh(new T.SphereGeometry(1,32,20),beadMat);bead.name='Đốm khí nghịch';bead.renderOrder=3;const glow=mesh(new T.PlaneGeometry(2,2),shader(`varying vec2 p;void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,`varying vec2 p;uniform float a;void main(){float r=length(p);gl_FragColor=vec4(.20,.66,.59,a*exp(-5.5*r*r)*(1.-smoothstep(.67,1.,r)));`+fin+`}`,{a:U(0)},{transparent:true,depthWrite:false,blending:T.AdditiveBlending}));glow.renderOrder=3.7;
 // The air pressure at the furthest windward point rolls once around the mote,
 // a tiny curved filigree pressure line, never a second projectile.
 const bendArc=mesh(new T.TorusGeometry(.43,.014,6,52,.88*pi),new T.MeshBasicMaterial({color:0xa1ddd0,transparent:true,opacity:0,depthWrite:false}));bendArc.renderOrder=3.7;
 function projectile(t){let age=cl((t-t0)/(t3-t0)),g=win(t0,t0+.036,t3-.018,t3+.055,t),trail=win(t0,t0+.05,t3+.17,t3+.74,t);route.visible=trail>.002;route.material.uniforms.draw.value=age;route.material.uniforms.after.value=trail;
 bead.visible=glow.visible=g>.002;bead.position.copy(shotPath(t));bead.scale.setScalar((.17+.052*sm(t1,t2,t))*g);bead.rotation.y=t*.76;glow.position.copy(bead.position);glow.quaternion.copy(camera.quaternion);glow.scale.setScalar(.54*g);glow.material.uniforms.a.value=.41*g;
 const curl=win(t1+.09,t1+.24,t2-.07,t2+.04,t);bendArc.visible=curl>.002;bendArc.position.copy(shotPath(mix(t1,t2,.5)));bendArc.rotation.set(-pi/2+.16,0,pi*.47+.27*Math.sin(t*1.41));bendArc.scale.setScalar(.61+.62*curl);bendArc.material.opacity=curl*.66;}
 // One closest ally runs WITH the wind. Its trailing clouds always point +X,
 // with origins behind its actual position rather than an unrelated card.
 const originAlly=enemyBase[allyIndex].clone(),phase0=.31;function allyAt(t){let u=cl((t-.75)/(5.95-.75)),speed=1.46,dist=7.60*(u-.064*Math.sin(pi*u));return originAlly.clone().add(V(dist,0,1.35*sm(.65,1.47,t)));}const allyV=U(originAlly.clone()),allyAmt=U(0);
 function actors(t){let g=win(.60,1.10,5.95,6.37,t),phase=t*tau*2.35;ally.root.position.copy(allyAt(t));ally.root.rotation.y=pi*.5;
 ally.pose({y:.08*g*Math.abs(Math.sin(phase)),cui:.18*g,van:.19*Math.sin(phase)*g,duiP:-1.08*Math.sin(phase)*g,duiT:1.08*Math.sin(phase)*g,goiP:.21+.74*g*Math.max(0,Math.cos(phase)),goiT:.21+.74*g*Math.max(0,-Math.cos(phase)),vaiP:[1.03*Math.sin(phase)*g,.13,0],vaiT:[-1.03*Math.sin(phase)*g,.13,0],khuyuP:.37+.63*g,khuyuT:.37+.63*g});
 allyV.value.copy(ally.root.position);allyAmt.value=g;
 let aim=win(2.30,2.49,2.61,3.01,t),recoil=win(4.27,4.40,4.50,4.81,t),pre=win(2.27,2.46,4.24,4.35,t),turn=sm(2.22,2.49,t)*(1-sm(4.65,5.24,t));
 shooter.root.position.copy(home).add(V(.35*sm(4.28,4.61,t)*(1-sm(6.31,6.94,t)),0,0));shooter.root.rotation.y=mix(enemyYaw[shootIndex],-pi*.5,turn);
 shooter.pose({y:.21*recoil,cui:-.17*aim-.48*recoil,van:.18*aim-.29*recoil,vaiP:[-.78*aim-.53*recoil,.15+.33*aim+.61*recoil,0],vaiT:[-.12-.32*pre-.39*recoil,.14+.32*recoil,0],khuyuP:.28+.52*aim+.64*recoil,khuyuT:.25+.37*recoil,duiP:-.44*recoil,goiP:.7*recoil,duiT:.16*recoil,goiT:.32*recoil});
 for(let i=0;i<enemies.length;i++)if(i!==allyIndex&&i!==shootIndex){const e=enemies[i];e.root.position.copy(enemyBase[i]);e.root.rotation.y=enemyYaw[i];e.pose({cui:.06*strength.value,van:.06*Math.sin(t*.64+i)*strength.value,vaiP:[-.1*strength.value,.16+.11*strength.value,0],vaiT:[-.12*strength.value,.14+.10*strength.value,0]});}}
 const allyOutline=shader(gvs,`varying vec3 p,w,n;uniform float a;void main(){float f=pow(1.-abs(dot(normalize(n),normalize(cameraPosition-w))),.75);gl_FragColor=vec4(.29,.75,.63,a*(.33+.67*f));`+fin+`}`,{a:allyAmt},{transparent:true,depthWrite:false,side:T.BackSide});
 const temp=[];ally.root.traverse(o=>{if(o.isMesh)temp.push(o)});const outlineDup=[];for(let o of temp){let m=new T.Mesh(o.geometry,allyOutline);m.position.copy(o.position);m.quaternion.copy(o.quaternion);m.scale.copy(o.scale).multiplyScalar(1.075);m.name='Viền đồng đội thuận gió';m.renderOrder=4.4;o.parent.add(m);outlineDup.push(m);}
 const wakeGeo=new T.BufferGeometry(),wakeP=[],wakeUV=[],wakeIDX=[],wakeK=Array.from({length:4},(_,i)=>i);for(let j=0;j<wakeK.length;j++){let start=wakeP.length/3;for(let i=0;i<=58;i++)for(let k=0;k<=12;k++){wakeP.push(j,0,0);wakeUV.push(i/58,k/12);if(i<58&&k<12){let a=start+i*13+k,b=a+13;wakeIDX.push(a,b,a+1,a+1,b,b+1);}}}wakeGeo.setAttribute('position',new T.Float32BufferAttribute(wakeP,3));wakeGeo.setAttribute('uv',new T.Float32BufferAttribute(wakeUV,2));wakeGeo.setIndex(wakeIDX);
 const wake=mesh(wakeGeo,shader(`uniform vec3 root;uniform float t,a;varying vec3 w;varying vec2 v;varying float j;void main(){float u=uv.x,an=uv.y*6.2831853,k=position.x;v=uv;j=k;float h=.22+.16*k,x=root.x-(1.-u)*(2.10+.36*k),b=.29+.10*sin(k+u*6.+t*.74);vec3 p=vec3(x,h+.11*sin(u*8.+k),root.z+.18*sin(k*2.3)+.13*sin(u*8.-t*2.3+k));float taper=pow(max(.003,sin(3.14159*u)),.61);p.y+=b*.39*sin(an)*taper;p.z+=b*cos(an)*taper;w=p;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,`varying vec3 w;varying vec2 v;varying float j;uniform float t,a;`+noise+`void main(){if(length(w.xz)>9.)discard;float haze=fb(vec3(v.x*7.-t*3.8,j+cos(v.y*6.283),sin(v.y*6.283)*2.));vec3 c=mix(vec3(.077,.18,.16),vec3(.53,.77,.66),haze*.62+.25);float fade=pow(max(0.,sin(3.14159*v.x)),.60);gl_FragColor=vec4(c,a*fade*(.085+.29*haze)*(.70+.30*pow(.5+.5*sin(v.y*6.283+j),2.)));`+fin+`}`,{root:allyV,t:clock,a:allyAmt},{transparent:true,depthWrite:false,side:T.FrontSide,forceSinglePass:true}));wake.name='Vạt mây sau đồng đội';wake.renderOrder=1.5;wake.frustumCulled=false;


 function update(t){clock.value=t;fan(t);const g=sm(.025,.78,t),e=sm(6.00,6.77,t);boundary.value=Math.max(.001,9*g*(1-e));retreat.value=e;strength.value=g*(1-sm(6.55,6.94,t));windScale.value=win(.04,.370,6.48,6.94,t);hub.value.set(0,0,0).lerp(V(fanPt.value.x,0,fanPt.value.z),e);
 let q=Math.max(.001,boundary.value/9);
 if(strength.value>.001){effectBackdrop.copy(baseBackdrop).lerp(windBackdrop,strength.value);scene.background=effectBackdrop;}else scene.background=originalBackdrop;
 ground.visible=lip.visible=grass.visible=strength.value>.003;lip.position.copy(hub.value);lip.position.y=.029;lip.scale.set(boundary.value,boundary.value,boundary.value);
 windBodies.visible=windThreads.visible=windScale.value>.003;leaves(t);actors(t);for(let m of outlineDup)m.visible=allyAmt.value>.002;wake.visible=allyAmt.value>.002;
 projectile(t);lamp.position.set(0,2.5,.3);lamp.intensity=1.74*strength.value;let g2=win(t0,t0+.08,t3,t3+.22,t);pulseLamp.position.copy(bead.position).lerp(fanPt.value,e);pulseLamp.intensity=1.41*g2+win(6.04,6.18,6.56,6.88,t)*1.21;}
 return {update,dispose(){scene.background=originalBackdrop;let resources=new Set();for(let m of outlineDup)m.removeFromParent();allyOutline.dispose();for(let g of [F,held.g]){g.removeFromParent();g.traverse(o=>{if(o.geometry)resources.add(o.geometry);for(let m of [].concat(o.material||[]))resources.add(m);if(o.isLight||o.isInstancedMesh)resources.add(o);});}for(let s of resources)s.dispose?.();caster.pose();enemies.forEach((e,i)=>{e.root.position.copy(enemyBase[i]);e.root.rotation.y=enemyYaw[i];e.pose()})}};

}

