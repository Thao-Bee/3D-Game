export const meta={id:'cau-lua-nuot-hon',ten:'Cầu lửa nuốt hồn',he:'Hoả',loai:'Chiêu E',giay:7,bo:'vong',roiCu:true};
/* SOULEATER — explicitly time-indexed stylized 3D VFX.
   Art direction: incandescent ember/obsidian core and cold opaline spirits.
   Every emitter is analytical (no dependence on preceding frames). */
export function createEffect({THREE:T,scene,camera,caster,enemies,origin,seed,rng}) {
 const E=new T.Group(); E.name='SOULEATER VFX'; scene.add(E);
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), C=(x)=>new T.Color(x);
 const TAU=Math.PI*2, clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), mix=(a,b,x)=>a+(b-a)*x;
 const smooth=(a,b,x)=>{let y=clamp((x-a)/(b-a));return y*y*(3-2*y)}, ease=(x)=>x*x*(3-2*x);
 const rnd=rng(seed), random=(a,b)=>mix(a,b,rnd()), randDir=()=>{let y=random(-1,1),a=random(0,TAU),r=Math.sqrt(1-y*y);return V(Math.cos(a)*r,y,Math.sin(a)*r)};
 const camPos=camera.position.clone(), cq=camera.quaternion.clone();
 const camUp=V(0,1,0).applyQuaternion(cq),camRight=V(1,0,0).applyQuaternion(cq);
 const rotZ=new T.Quaternion(), zaxis=V(0,0,1);
 const billboard=(obj,twist=0)=>{obj.quaternion.copy(cq);if(twist)obj.quaternion.multiply(rotZ.setFromAxisAngle(zaxis,twist));};
 const glslNoise=`
 float hash(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
 float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
 float fbm(vec3 p){return .62*n3(p)+.26*n3(p*2.13)+.12*n3(p*4.37);}
 `;
 const fragmentEnd=`
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 `;
 const mat=(vs,fs,u={},opts={})=>new T.ShaderMaterial({uniforms:u,vertexShader:vs,fragmentShader:fs,...opts});
 const plane=new T.PlaneGeometry(2,2);
 const basicVS=`varying vec2 v;varying float wy;varying float phang;void main(){v=uv*2.-1.;wy=(modelMatrix*vec4(position,1.)).y;phang=abs(normalize(mat3(modelMatrix)*vec3(0.,0.,1.)).y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
 function disc(fs,u={},opts={}){fs='varying float wy;varying float phang;\n'+fs.replace('#include <tonemapping_fragment>','gl_FragColor.a*=mix(smoothstep(0.,.55,wy),1.,step(.98,phang));\n #include <tonemapping_fragment>');const o=new T.Mesh(plane,mat(basicVS,fs,u,{transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,...opts})); E.add(o);return o;}
 const coreVS=`varying vec3 p; varying vec3 wnormal; varying vec3 world;void main(){p=position;vec4 w=modelMatrix*vec4(position,1.);world=w.xyz;wnormal=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`;
 const coreFS=`uniform float tm;uniform float pulse;uniform float gulp;uniform vec3 gulpDir;uniform vec3 ballCenter;varying vec3 p;varying vec3 wnormal;varying vec3 world;
 ${glslNoise}
 void main(){
 vec3 q=normalize(p),look=normalize(cameraPosition-world);float facing=max(0.,dot(look,normalize(wnormal)));float rim=pow(1.-facing,2.2);
 vec3 a=q*4.1;float theta=.5*tm+q.y*1.8;a.xz=mat2(cos(theta),-sin(theta),sin(theta),cos(theta))*a.xz;
 float n=fbm(a+vec3(0.,-tm*1.5,tm*.24));
 float wave=sin(a.y*3.2+a.x*1.1+5.8*n-tm*2.7);
 float veins=1.-smoothstep(.07,.38,abs(wave));float flux=clamp(n*.85+veins*.53+.13*sin(q.y*8.-tm*3.),0.,1.);
 vec3 dark=vec3(.17,.003,.001), red=vec3(.95,.035,.003), orange=vec3(3.,.38,.015), hot=vec3(5.0,2.4,.24);
 vec3 col=mix(dark,red,smoothstep(.12,.42,flux));col=mix(col,orange,smoothstep(.42,.74,flux));col=mix(col,hot,smoothstep(.72,.97,flux));
 col+=vec3(2.,.31,.012)*rim*(.45+.55*n);col*=1.+pulse*.43;float impact=pow(max(0.,dot(normalize(world-ballCenter),normalize(gulpDir))),5.5)*gulp;col=mix(col,vec3(.18,2.25,3.0)+vec3(.3,2.5,2.8)*veins,impact*.87);
 gl_FragColor=vec4(col,1.); ${fragmentEnd} }`;
 const core=new T.Mesh(new T.SphereGeometry(1,48,32),mat(coreVS,coreFS,{tm:{value:0},pulse:{value:0},gulp:{value:0},gulpDir:{value:V(1,0,0)},ballCenter:{value:V()}})); E.add(core);
 // Distinct turbulent corona surrounding surface, volumetric flame wisps on the silhouette.
 const corona=disc(`uniform float tm;uniform float intensity;varying vec2 v;${glslNoise}
 void main(){float r=length(v),a=atan(v.y,v.x);float turbulence=fbm(vec3(cos(a)*4.5,sin(a)*4.5,tm*1.5+r*4.));
 float tip=.68+.20*turbulence+.06*sin(a*11.+tm*3.8);float f=(1.-smoothstep(tip-.23,tip,r))*smoothstep(.34,.56,r);
 float bands=pow(max(0.,.5+.5*sin(a*17.+tm*3.+turbulence*9.+r*10.)),.8);
 float alpha=f*(.25+.75*bands)*(1.-smoothstep(.9,1.,r))*intensity;
 vec3 col=mix(vec3(1.5,.045,.002),vec3(3.2,.65,.012),1.-smoothstep(tip-.17,tip,r));gl_FragColor=vec4(col,alpha*.73); ${fragmentEnd} }`,
 {tm:{value:0},intensity:{value:0}});
 const glow=disc(`uniform float intensity;uniform vec3 tint;varying vec2 v;void main(){float r=length(v);float a=exp(-7.5*r*r)*(1.-smoothstep(.75,1.,r));gl_FragColor=vec4(tint,a*intensity); ${fragmentEnd} }`,
 {intensity:{value:0},tint:{value:C(0xff6806).multiplyScalar(2.8)}});
 const nova=disc(`uniform float intensity;varying vec2 v;void main(){float r=length(v);float a=atan(v.y,v.x);
 float f=exp(-21.*r*r)+pow(max(0.,cos(a*4.)),42.)*exp(-5.*r)*(1.-smoothstep(.75,1.,r))*.9;
 gl_FragColor=vec4(2.5,1.65,.5,f*intensity); ${fragmentEnd} }`,{intensity:{value:0}});
 const dustCore=disc(`uniform float intensity;uniform float tm;varying vec2 v;${glslNoise}
 void main(){float r=length(v),a=atan(v.y,v.x);float n=fbm(vec3(v*5.,tm*1.3));float l=exp(-6.*r*r)*smoothstep(.05,.6,n)*(1.-smoothstep(.75,1.,r));gl_FragColor=vec4(.95,.07,.004,l*intensity); ${fragmentEnd} }`,
 {intensity:{value:0},tm:{value:0}});
 // Curved tongues of orange/red fire lofted from the surface. Camera-facing volume slices
 // are located and oriented in 3D, with birth/death and billow phase driven by absolute time.
 const flameFS=`uniform float tm;uniform float strength;uniform float phase;varying vec2 v;${glslNoise}
 void main(){float h=(v.y+1.)*.5;float shift=.32*sin(h*6.5+phase+tm*4.)*h+.15*sin(h*12.-tm*5.+phase)*h;
 float w=.61*pow(max(0.,1.-h),.58);float n=fbm(vec3(v*4.,tm*2.+phase));float x=abs(v.x-shift)/(w+.025);
 float mask=(1.-smoothstep(.35,1.05,x+(n-.5)*.42))*smoothstep(0.,.15,h)*(1.-smoothstep(.82,1.,h));
 vec3 col=mix(vec3(1.0,.025,.001),vec3(2.8,.45,.009),pow(max(0.,1.-x),1.4)*(1.-h));
 col=mix(col,vec3(3.7,1.65,.05),exp(-9.*x*x)*exp(-4.*h));
 gl_FragColor=vec4(col,mask*strength*(.62+.38*n)); ${fragmentEnd} }`;
 const flameSlices=Array.from({length:16},(_,i)=>({sprite:disc(flameFS,{tm:{value:0},strength:{value:0},phase:{value:i*4.382}}),d:randDir(),a:random(0,TAU),sp:random(.7,1.8),v:random(.4,1)}));
 const smokeFS=`uniform float tm;uniform float strength;uniform float phase;varying vec2 v;${glslNoise}
 void main(){float r=length(v);float n=fbm(vec3(v*3.4,tm*.45+phase));float mask=exp(-3.5*r*r)*(1.-smoothstep(.7,1.,r))*smoothstep(.23,.72,n);
 vec3 col=mix(vec3(.035,.027,.033),vec3(.18,.061,.024),n*n);gl_FragColor=vec4(col,mask*strength); ${fragmentEnd} }`;
 const smokeSlices=Array.from({length:7},(_,i)=>disc(smokeFS,{tm:{value:0},strength:{value:0},phase:{value:i*3.19}},{blending:T.NormalBlending}));
 // Local effect pool: thin broken luminous spiral on floor, soft light falloff.
 const pool=disc(`uniform float tm;uniform float strength;uniform float radius;varying vec2 v;${glslNoise}
 void main(){float r=length(v),a=atan(v.y,v.x);float sw=sin(3.*a+tm*2.1-r*22.);
 float b=exp(-pow((r-.82)/.017,2.))*(.17+.83*smoothstep(-.45,.4,sin(a*6.+tm*.7)));
 float inside=exp(-pow((r-.56)/.012,2.))*(.25+.75*smoothstep(.2,.7,sin(a*11.-r*10.-tm*1.2)));
 float spiral=pow(max(0.,sw),13.)*exp(-pow((r-.6)/.19,2.))*.26;
 float diffuse=exp(-5.7*r*r)*.25;
 float vfx=(b+inside*.5+spiral+diffuse)*(1.-smoothstep(.84,1.,r))*strength;
 gl_FragColor=vec4(mix(vec3(1.4,.08,.005),vec3(4.,1.05,.08),b),vfx); ${fragmentEnd} }`,
 {tm:{value:0},strength:{value:0},radius:{value:1}});pool.rotation.x=-Math.PI/2;pool.position.y=.019;
 // A single expanding field from touchdown; flowing embers reverse at the perimeter
 // then contract towards the point of suction. The line bands stay beneath the targets.
 const field=disc(`uniform float tm;uniform float strength;uniform float sweep;varying vec2 v;${glslNoise}
 void main(){float r=length(v),a=atan(v.y,v.x);float n=fbm(vec3(cos(a)*6.,sin(a)*6.,tm*.7));
 float border=exp(-pow((r-.88)/.012,2.))*(.35+.65*smoothstep(-.3,.8,sin(a*15.+tm)));
 float pressure=exp(-pow((r-sweep)/.036,2.))*.85*smoothstep(.025,.14,sweep)*(1.-smoothstep(.80,.93,sweep));
 float th=3.*a+r*21.+tm*4.7+n*2.;float currents=pow(max(0.,sin(th)),20.)*smoothstep(.18,.40,r)*(1.-smoothstep(.80,.92,r))*.24;
 float broken=(.25+.75*sin(9.*a+tm*2.)*sin(9.*a+tm*2.));
 vec3 col=mix(vec3(.42,.025,.007),vec3(1.5,.32,.035),max(border,pressure));
 gl_FragColor=vec4(col,strength*(border*.36+pressure*.72+currents*broken)); ${fragmentEnd} }`,
 {tm:{value:0},strength:{value:0},sweep:{value:0}});
 field.rotation.x=-Math.PI/2;field.position.y=.012;field.scale.setScalar(4.0);
 const extractionFS=`uniform float intensity;uniform float tm;varying vec2 v;${glslNoise}
 void main(){float r=length(v),a=atan(v.y,v.x);float n=fbm(vec3(v*4.,tm*2.));
 float center=exp(-7.*r*r)*(1.-smoothstep(.7,1.,r));float spiral=exp(-pow((r-.34-.12*sin(a*2.+tm*6.))/ .07,2.))*pow(max(0.,sin(a*3.+tm*6.)),2.);
 gl_FragColor=vec4(.04,.62,1.24,intensity*(center*.68+spiral*.34)*(.6+.4*n)*(1.-smoothstep(.8,1.,r))); ${fragmentEnd} }`;
 const extractGlows=enemies.map(()=>disc(extractionFS,{intensity:{value:0},tm:{value:0}}));
 const targetFS=`uniform float intensity;uniform float tm;varying vec2 v;
 void main(){float r=length(v),a=atan(v.y,v.x);float f=exp(-pow((r-.73)/.035,2.))*(.25+.75*pow(.5+.5*sin(a*5.-tm*5.),2.))+exp(-7.*r*r)*.12;
 gl_FragColor=vec4(.04,.86,1.28,f*intensity); ${fragmentEnd} }`;
 const targets=enemies.map(e=>{let p=disc(targetFS,{intensity:{value:0},tm:{value:0}});p.rotation.x=-Math.PI/2;p.position.copy(e.root.position);p.position.y=.025;p.scale.setScalar(.67);return p;});
 const flashField=disc(`uniform float force;uniform float rad;varying vec2 v;
 void main(){float r=length(v);float w=.025+.04*(1.-rad);float f=exp(-pow((r-rad)/w,2.))*(1.-smoothstep(.8,1.,r));gl_FragColor=vec4(2.3,.52,.055,force*f); ${fragmentEnd} }`,{force:{value:0},rad:{value:0}});
 flashField.rotation.x=-Math.PI/2;flashField.position.y=.031;flashField.scale.setScalar(3.6);
 // Shared, camera-facing tapered geometry. Multi-layer ribbons keep bright filaments separated
 // from wider translucent envelopes and make flowing trajectories legible from the fixed shot.
 function makeRibbon(n, warm=false, mode=0){
  const g=new T.BufferGeometry(),p=new Float32Array((n+1)*6),uv=new Float32Array((n+1)*4),idx=[];
  for(let j=0;j<=n;j++){uv.set([j/n,0,j/n,1],j*4);if(j<n){let k=j*2;idx.push(k,k+1,k+2,k+1,k+3,k+2);}}
  g.setAttribute('position',new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(idx);g.boundingSphere=new T.Sphere(V(0,0,0),100);
  const shader=mat(`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  `uniform float tm;uniform float opacity;uniform float warm;uniform float phase;uniform float mode;varying vec2 v;
  void main(){float edge=abs(v.y-.5)*2.;float fade=smoothstep(0.,.14,v.x)*(1.-smoothstep(.91,1.,v.x));
  float flow=.77+.23*sin(v.x*27.-tm*10.+phase);float colEdge=exp(-edge*edge*(mode>1.5?2.7:mode>0.5?10.:3.9))*(1.-smoothstep(.76,1.,edge));
  float folds=.87+.13*sin(v.x*44.-tm*18.+phase+edge*2.);
  vec3 aqua=mix(vec3(.015,.22,.32),vec3(.085,1.36,1.62),pow(max(0.,1.-edge),1.6));
  vec3 ember=mix(vec3(1.2,.075,.004),vec3(5.4,2.35,.28),pow(max(0.,1.-edge),2.5));
  if(mode>1.5)aqua=mix(vec3(.018,.16,.29),vec3(.04,.78,.94),pow(max(0.,1.-edge),.8)); vec3 rgb=mix(aqua,ember,warm);gl_FragColor=vec4(rgb,opacity*fade*colEdge*flow*folds); ${fragmentEnd} }`,
  {tm:{value:0},opacity:{value:0},warm:{value:warm?1:0},phase:{value:random(0,TAU)},mode:{value:mode}},{transparent:true,depthWrite:false,blending:mode===2?T.NormalBlending:T.AdditiveBlending,side:T.DoubleSide});
  const mesh=new T.Mesh(g,shader);mesh.frustumCulled=false;mesh.renderOrder=mode===2?2:3; E.add(mesh);
  return {mesh,shader,n,p,g};
 }
 const _tangent=V(),_view=V(),_side=V(),_oldSide=V();
 function updateRibbon(r,path,width,op,t,warm=null){
  r.mesh.visible=op>.002;if(!r.mesh.visible)return;
  r.shader.uniforms.tm.value=t;r.shader.uniforms.opacity.value=op;if(warm!==null)r.shader.uniforms.warm.value=warm;
  const pts=[];for(let j=0;j<=r.n;j++)pts.push(path(j/r.n));_oldSide.set(0,0,0);
  for(let j=0;j<=r.n;j++){
   const p=pts[j];_tangent.subVectors(pts[Math.min(j+1,r.n)],pts[Math.max(j-1,0)]).normalize();_view.subVectors(camPos,p).normalize();_side.crossVectors(_tangent,_view);if(_side.lengthSq()<.0001&&j>0)_side.copy(_oldSide);else _side.normalize();if(j>0&&_side.dot(_oldSide)<0)_side.negate();_oldSide.copy(_side);const w=width(j/r.n);
   for(let k=0;k<2;k++){const sg=k===0?-1:1,rpos=(j*2+k)*3;r.p[rpos]=p.x+_side.x*w*sg;r.p[rpos+1]=p.y+_side.y*w*sg;r.p[rpos+2]=p.z+_side.z*w*sg;}
  }
  r.g.attributes.position.needsUpdate=true;
 }
 const throwRibbon=makeRibbon(42,true,0),throwCore=makeRibbon(42,true,1),throwCurl=makeRibbon(42,true,0),throwCurl2=makeRibbon(42,true,1);
 const rings=Array.from({length:4},()=>makeRibbon(72,true,1));
 const burnIn=Array.from({length:6},()=>makeRibbon(48,false,1));
 const soulStarts=[1.52,1.84,2.12,2.34,2.68,2.91],soulDur=[1.48,1.45,1.44,1.49,1.51,1.62];
 const hits=soulStarts.map((x,i)=>x+soulDur[i]);
 const basePositions=enemies.map(e=>e.root.position.clone());
 const angles=basePositions.map(p=>Math.atan2(p.z,p.x));
 function spiritPath(i,q,t) {
  q=clamp(q);let b=basePositions[i],a=angles[i]+2.58*Math.pow(q,1.72)+.115*Math.sin(q*11.-t*4.5+i)*Math.sin(q*Math.PI);
  const r=3.45*Math.pow(1.-q,1.04);
  const y=1.45+.32*q+1.25*Math.pow(Math.sin(Math.PI*q),.86)+.145*Math.sin(q*13.+i-t*4.5)*Math.sin(q*Math.PI);
  return V(Math.cos(a)*r,y,Math.sin(a)*r);
 }
 // Sculpted ghost head billboards with pear silhouette, two eyes, vapor edge, and tapering tendrils.
 const skullFS=`uniform float tm;uniform float strength;uniform float phase;varying vec2 v;${glslNoise}
 float line(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));}
 void main(){vec2 q=v;
 float sway=.10*sin(q.y*8.+tm*6.+phase)*(1.-smoothstep(.0,.6,q.y));
 float noise=fbm(vec3(q*7.,tm*1.9+phase));
 // High hood, tapering torso and fluid split skirt. Arm tips curl into translucent wisps.
 float hood=length(vec2((q.x-.02)/.295,(q.y-.50)/.34));
 float head=1.-smoothstep(.82,1.08,hood+(noise-.5)*.11);
 float bw= .39*pow(clamp((q.y+1.)/1.12,0.,1.),.67)*(1.-.3*smoothstep(.00,.42,q.y));
 float body=(1.-smoothstep(bw*.62,bw+.075,abs(q.x-sway)))*smoothstep(-1.,-.83,q.y)*(1.-smoothstep(.13,.40,q.y));
 vec2 st=vec2(.22,.19),el=vec2(.47,-.015),en=vec2(.51+.08*sin(tm*7.+phase),-.39+.08*cos(tm*7.+phase));
 vec2 ar=vec2(abs(q.x),q.y);float arm=max(1.-smoothstep(.04,.115,line(ar,st,el)),1.-smoothstep(.015,.075,line(ar,el,en)));
 float alpha=max(max(head,body),arm*.78);
 float fr=exp(-pow((hood-.82)/.19,2.));float face=exp(-length((q-vec2(.01,.48))*vec2(4.7,5.6))*1.6);
 float eye1=exp(-length((q-vec2(-.095,.52))*vec2(13.,29.))*1.12),eye2=exp(-length((q-vec2(.115,.52))*vec2(13.,29.))*1.12);
 float mouth=exp(-length((q-vec2(.013,.355))*vec2(24.,13.))*1.25);
 float veils=.5+.5*sin(q.x*19.+q.y*5.+noise*7.+tm*3.);
 vec3 col=mix(vec3(.012,.17,.30),vec3(.05,.85,1.12),noise*.68+veils*.22);
 col+=vec3(.15,1.22,1.42)*fr;col*=1.-.80*face;
 col+=max(eye1,eye2)*vec3(.66,2.6,2.8)+mouth*vec3(.02,.49,.53);
 col+=vec3(.04,.44,.57)*pow(veils,6.)*body;
 gl_FragColor=vec4(col,alpha*strength*(.8+.2*noise)); ${fragmentEnd} }`;
 const soulGlowFS=`uniform float strength;varying vec2 v;void main(){float r=length(v);gl_FragColor=vec4(.06,.65,.85,exp(-5.*r*r)*(1.-smoothstep(.8,1.,r))*strength); ${fragmentEnd} }`;
 const soulHeads=[];
 for(let i=0;i<6;i++){
  const head=disc(skullFS,{tm:{value:0},strength:{value:0},phase:{value:i*3.7}},{blending:T.NormalBlending});head.renderOrder=7;
  const halo=disc(soulGlowFS,{strength:{value:0}});
  const main=makeRibbon(52,false,2),filament=makeRibbon(52,false,1),sweep=makeRibbon(40),sweep2=makeRibbon(36),armL=makeRibbon(20),armR=makeRibbon(20);
  soulHeads.push({head,halo,main,filament,sweep,sweep2,armL,armR});
 }
 // Lightweight GPU point sprites. Different exponents for ember sharpness and turquoise soul wisps.
 const count=1050, particles={p:new Float32Array(count*3),c:new Float32Array(count*3),s:new Float32Array(count),a:new Float32Array(count),k:new Float32Array(count)};
 const pg=new T.BufferGeometry();
 for(const [key,attr] of [['p','position'],['c','tint'],['s','size'],['a','alpha'],['k','kind']])pg.setAttribute(attr,new T.BufferAttribute(particles[key],['p','c'].includes(key)?3:1).setUsage(T.DynamicDrawUsage));
 const pm=mat(`attribute vec3 tint;attribute float size,alpha,kind;varying vec3 vc;varying float va,vk;void main(){vc=tint;va=alpha;vk=kind;vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(size*1010./max(-mv.z,1.),1.,160.);}`,
 `varying vec3 vc;varying float va,vk;void main(){vec2 q=gl_PointCoord*2.-1.;float r=length(q);
 float fog=exp(-5.*r*r)*(1.-smoothstep(.72,1.,r));float sharp=exp(-8.*r*r)+.25*exp(-2.*r*r);
 float star=max(exp(-abs(q.x)*24.-abs(q.y)*4.),exp(-abs(q.y)*24.-abs(q.x)*4.));float s=mix(fog,(sharp+vk*.35*star)*(1.-smoothstep(.7,1.,r)),step(.5,vk));
 gl_FragColor=vec4(vc,s*va); ${fragmentEnd} }`,{}, {transparent:true,depthWrite:false,blending:T.AdditiveBlending});
 pg.boundingSphere=new T.Sphere(V(0,0,0),100);const pp=new T.Points(pg,pm);pp.frustumCulled=false;pp.renderOrder=4;E.add(pp);
 const seeds=Array.from({length:count},()=>({d:randDir(),a:random(0,TAU),b:random(0,TAU),u:rnd(),v:rnd(),w:rnd(),r:random(.1,1)}));
 let cursor=0;
 function particle(p,r,g,b,s,a,k){if(cursor>=count)return;const n=cursor++;particles.p.set([p.x,p.y,p.z],n*3);particles.c.set([r,g,b],n*3);particles.s[n]=s;particles.a[n]=a;particles.k[n]=k;}
 function finalizeParticles(){for(let i=cursor;i<count;i++){particles.a[i]=0;particles.s[i]=0;}for(const attr of Object.values(pg.attributes))attr.needsUpdate=true;}
 const clock=(a,b,t)=>smooth(a,a+.13,t)*(1.-smooth(b-.16,b,t));
 // Effect-only local illumination, never changes any lights or camera from the shared scene.
 const emberLight=new T.PointLight(0xff6b12,0,6,2); E.add(emberLight);
 const casterBody=caster.body; const originalCasterRotation=casterBody.rotation.clone();
 const restPose=(body)=>body.children.map(m=>({m,p:m.position.clone(),q:m.quaternion.clone()}));
 const casterRest=restPose(casterBody),enemyRest=enemies.map(e=>restPose(e.body));
 function armPose(rest,side,angle,flare=0){
  const shoulder=V(side*.28,1.59,0),q=new T.Quaternion().setFromAxisAngle(V(1,0,0),angle),q2=new T.Quaternion().setFromAxisAngle(V(0,0,1),flare*side);q2.multiply(q);
  for(const o of rest){const p=o.p;if(p.x*side<.27||p.y<.99)continue;o.m.position.copy(p).sub(shoulder).applyQuaternion(q2).add(shoulder);o.m.quaternion.copy(q2).multiply(o.q);}
  return V(side*.43,1.01,.04).sub(shoulder).applyQuaternion(q2).add(shoulder);
 }
 const hPose=(t)=>-.86*smooth(.02,.22,t)-.74*smooth(.18,.34,t)+1.60*smooth(.54,1.16,t);
 const launchHand=V(.43,1.01,.04).sub(V(.28,1.59,0)).applyAxisAngle(V(1,0,0),hPose(.34)).add(V(.28,1.59,0));
 caster.root.updateMatrixWorld(true); const start=caster.root.localToWorld(launchHand.clone());
 const landing=V(0,1.78,0),center=V(),_x=V(),_y=V();
 function flight(t){let q=clamp((t-.34)/.94);q=smooth(0,1,q);let p=start.clone().lerp(landing,q);p.y+=.62*Math.sin(Math.PI*q);p.x+=.30*Math.sin(Math.PI*q);return p;}
 function orbUp(t){let p=t<.34?caster.body.localToWorld(casterRest.find(o=>o.p.x>.40&&o.p.y>1.&&o.p.y<1.03).m.position.clone()):t<1.28?flight(t):landing.clone();if(t>=1.28){p.y+=.11*Math.sin((t-1.28)*3.5)*smooth(1.28,1.6,t);p.x+=.034*Math.sin(t*4);p.z+=.034*Math.cos(t*4);}return p;}
 function bendMannequin(rest,body,pitch,roll,drop,reach,reach2,spread) {
  body.rotation.set(0,0,0);body.position.set(0,0,0);
  for(const o of rest){o.m.position.copy(o.p);o.m.quaternion.copy(o.q);}
  armPose(rest,1,reach,spread);armPose(rest,-1,reach2,spread);
  let pivot=V(0,.97,0),quat=new T.Quaternion().setFromEuler(new T.Euler(pitch,0,roll)),shift=V(0,-drop,-drop*.39);
  for(const o of rest){let p=o.p,m=o.m,side=Math.sign(p.x);
   const leg=(Math.abs(p.x)<.265&&Math.abs(p.x)>.10&&p.y<.985);
   if(!leg){m.position.sub(pivot).applyQuaternion(quat).add(pivot).add(shift);m.quaternion.premultiply(quat);continue;}
   const hip=V(side*.15,.97-drop,-drop*.39),knee=V(side*.18,.52-drop*.19,drop*1.08),foot=V(side*.23,.13,0);
   if(p.y>.90){m.position.copy(hip);}
   else if(p.y>.60){m.position.copy(hip).lerp(knee,.5);m.quaternion.setFromUnitVectors(V(0,1,0),knee.clone().sub(hip).normalize());}
   else if(p.y>.43){m.position.copy(knee);}
   else if(p.y>.19){m.position.copy(knee).lerp(foot,.5);m.quaternion.setFromUnitVectors(V(0,1,0),foot.clone().sub(knee).normalize());}
  }
 }
 function bodyAnim(t) {
  let lean=(smooth(0,.28,t)-smooth(.34,.74,t))*.18;
  bendMannequin(casterRest,casterBody,-lean+.10*(smooth(.34,.45,t)-smooth(.55,1.0,t)),-.03*lean,.014*lean,hPose(t),-.29*(smooth(0,.33,t)-smooth(.66,1.21,t)),0);
  caster.root.updateMatrixWorld(true);
  for(let i=0;i<6;i++){
   const e=enemies[i],q=clamp((t-soulStarts[i])/soulDur[i]),s=smooth(soulStarts[i]-.17,soulStarts[i]+.37,t),collapse=smooth(.59,1.,q);
   let pull=s*(1-collapse),f=smooth(.81,1.,q),grimace=.049*Math.sin(t*14+i)*pull;
   bendMannequin(enemyRest[i],e.body,-.22*pull+.49*collapse+grimace,Math.sin(i*7.)*(.06*pull+.12*collapse),.23*collapse,-.91*pull+.06*collapse,-.71*pull+.03*collapse,.23*pull);
  }
 }
 return {update(t,frame){cq.copy(camera.quaternion);camPos.copy(camera.position);camUp.set(0,1,0).applyQuaternion(cq);camRight.set(1,0,0).applyQuaternion(cq);
  bodyAnim(t); center.copy(orbUp(t));cursor=0;
  const summon=smooth(0,.19,t),launch=smooth(.16,.34,t),land=smooth(1.04,1.28,t);
  let absorbed=0,pulse=0;
  for(const h of hits){absorbed+=smooth(h-.035,h+.18,t);pulse+=Math.exp(-Math.pow((t-h)/.12,2.));}
  const collapse=smooth(5.15,5.78,t),ending=1.-smooth(5.69,5.90,t),power=(.12+.14*launch+.16*land+.137*absorbed+.023*Math.sin(t*10)*land+.056*pulse)*summon*(1.-.97*collapse)*ending;
  const flare=smooth(4.40,4.72,t)*(1.-smooth(4.84,5.15,t));
  core.visible=power>.004;core.position.copy(center);core.scale.setScalar(Math.max(.002,power));core.rotation.set(t*.40,t*.83,t*.22);core.material.uniforms.tm.value=t;core.material.uniforms.pulse.value=Math.min(2,pulse+flare);
  corona.visible=core.visible;corona.position.copy(center);billboard(corona,t*.17);corona.scale.setScalar(power*1.75);corona.material.uniforms.tm.value=t;corona.material.uniforms.intensity.value=(.67+.22*flare)*ending;
  glow.visible=core.visible;glow.position.copy(center);billboard(glow);glow.scale.setScalar(power*3.8+.03);glow.material.uniforms.intensity.value=(.51+.13*pulse+.18*flare)*summon*ending;
  nova.position.copy(center);billboard(nova,t*.32);nova.scale.setScalar(.45+1.6*Math.max(0,flare)+.38*pulse+(1.12*Math.exp(-Math.pow((t-5.77)/.065,2.))));nova.material.uniforms.intensity.value=clamp(.22*pulse+.34*flare+1.4*Math.exp(-Math.pow((t-5.77)/.07,2.)),0,1.8);nova.visible=nova.material.uniforms.intensity.value>.004;
  dustCore.position.copy(center);billboard(dustCore,t*.21);dustCore.scale.setScalar(power*2.65+.5);dustCore.material.uniforms.tm.value=t;dustCore.material.uniforms.intensity.value=.27*land*ending;dustCore.visible=core.visible&&t>1.05;
  for(let i=0;i<flameSlices.length;i++){
   const f=flameSlices[i],age=(t*f.sp+f.a/TAU)%1,d=f.d.clone().applyAxisAngle(V(0,1,0),t*.65+f.a);
   const outward=d.clone().multiplyScalar(.50).add(V(0,.84,0)).normalize();
   f.sprite.visible=core.visible;f.sprite.position.copy(center).addScaledVector(d,power*(.72+age*.40)).addScaledVector(outward,power*age*.34);
   billboard(f.sprite,Math.atan2(-outward.dot(camRight),outward.dot(camUp)+.4));f.sprite.scale.set(power*(.23+.22*f.v)*(1.-.24*age),power*(.54+.56*f.v),1);
   f.sprite.material.uniforms.tm.value=t;f.sprite.material.uniforms.strength.value=summon*ending*(.25+.47*Math.sin(Math.PI*age))*(.6+.4*land);
  }
  for(let i=0;i<smokeSlices.length;i++){
   const p=smokeSlices[i],a=(i*2.399+t*.57),age=(t*.44+i/7)%1;
   p.visible=t>1.05&&t<6.97;p.position.copy(center).add(V(Math.cos(a)*(.20+power*age),power*.75+age*(.45+1.15*power),Math.sin(a)*(.2+power*age)));
   if(t>5.79)p.position.add(V(.3*(t-5.79)*Math.sin(a),.45*(t-5.79),.3*(t-5.79)*Math.cos(a)));
   billboard(p,a*.51);p.scale.setScalar((.27+age*.56+power*.38)*(.6+.4*land));p.material.uniforms.tm.value=t;p.material.uniforms.strength.value=(.19+.15*flare)*Math.sin(Math.PI*age)*land*(1.-smooth(6.35,6.98,t));
  }
  emberLight.position.copy(center);emberLight.intensity=power*8+2*flare;
  pool.visible=t>1.04&&t<5.97;pool.scale.setScalar((1.65+absorbed*.17)*(.8+.2*land)*(1.-.58*collapse));pool.material.uniforms.tm.value=t;pool.material.uniforms.strength.value=land*ending*(.42+.09*absorbed+.12*pulse);
  let fieldIn=land*(1.-smooth(4.8,5.8,t));
  field.visible=fieldIn>.001;field.material.uniforms.tm.value=t;field.material.uniforms.strength.value=fieldIn*(.36+.040*absorbed);
  let ext=smooth(1.04,1.80,t),reverse=1.-((Math.max(0,t-1.80)*.70)%1);
  field.material.uniforms.sweep.value=mix(.08,.90,ext)*(t<1.80?1.:reverse);
  // Soft orange ripples on each swallow and last tiny extinguishing pulse.
  let recent=-100;for(let h of hits)if(t>=h)recent=t-h;if(t>=5.77)recent=t-5.77;
  flashField.visible=recent>=0&&recent<.7;flashField.material.uniforms.force.value=recent>=0&&recent<.7?.34*(1.-recent/.7):0;flashField.material.uniforms.rad.value=clamp(.16+recent*1.23);
  const tf=clock(.27,1.45,t);updateRibbon(throwRibbon,u=>flight(t-.47*(1-u)),u=>Math.sin(Math.PI*u)*(.22+.19*u),tf*.57,t);
  updateRibbon(throwCore,u=>flight(t-.43*(1-u)).add(V(0,.015,0)),u=>Math.sin(Math.PI*u)*.06,tf*.75,t);
  for(let j=0;j<2;j++){let rr=j?throwCurl2:throwCurl;updateRibbon(rr,u=>flight(t-.52*(1-u)).add(V(.1*Math.sin(t*9+u*15+j*3)*Math.sin(Math.PI*u),.12*Math.cos(t*8+u*14+j*3)*Math.sin(Math.PI*u),.10*Math.sin(u*13+j*3)*Math.sin(Math.PI*u))),u=>Math.sin(Math.PI*u)*(.045+.047*u),tf*(.37+j*.08),t);}
  for(let j=0;j<4;j++){
   const ring=rings[j],a0=t*(j%2?-2.4:2.8)+j*1.57,beta=.34*Math.sin(j*1.8+t*.34)+j*.32;
   let op=j>1?0:land*(1.-smooth(4.3,4.9,t))*(.24+.03*absorbed+.1*pulse);
   updateRibbon(ring,u=>{const a=a0+u*(3.2+j*.35),rr=power*(1.48+j*.22)*(1+.06*Math.sin(a*5+j));return center.clone().add(V(Math.cos(a)*rr,Math.sin(a)*rr*Math.sin(beta)+.13*Math.sin(u*TAU+j),Math.sin(a)*rr*Math.cos(beta)));},u=>power*.090*Math.sin(Math.PI*u),op,t);
  }
  for(let i=0;i<6;i++){
   let s=soulHeads[i],raw=clamp((t-soulStarts[i])/soulDur[i]),q=.58*raw+.42*Math.pow(raw,1.75),travel=clock(soulStarts[i]-.10,hits[i]+.10,t),hfade=smooth(0,.12,q)*(1.-smooth(.82,1,q))*travel;
   const eg=extractGlows[i],marker=targets[i],drain=smooth(soulStarts[i]-.28,soulStarts[i]+.12,t)*(1.-smooth(.50,.95,q));
   eg.visible=drain>.002;eg.position.copy(enemies[i].root.position).add(V(0,1.43,0));billboard(eg,t*.8+i);eg.scale.setScalar(.62+.21*Math.sin(q*Math.PI));eg.material.uniforms.tm.value=t;eg.material.uniforms.intensity.value=drain*.72;
   marker.visible=eg.visible;marker.material.uniforms.intensity.value=drain*.55;marker.material.uniforms.tm.value=t;
   let p=spiritPath(i,q,t),prev=spiritPath(i,Math.max(0,q-.025),t),tangent=p.clone().sub(prev).normalize();
   let screenUp=tangent.dot(camUp),screenRight=tangent.dot(camRight),tw=Math.atan2(-screenRight,Math.abs(screenUp)+.44)*.78+.045*Math.sin(q*13+i);
   let rad=(.60+.19*Math.sin(q*Math.PI))*(.68+.32*(1.-smooth(.73,1.,q)));
   s.head.visible=hfade>.004;s.halo.visible=s.head.visible;
   s.head.position.copy(p).addScaledVector(camUp,-.50*rad*Math.cos(tw)).addScaledVector(camRight,.50*rad*Math.sin(tw));
   billboard(s.head,tw);s.head.scale.set(rad*(1.-.18*smooth(.65,.91,q)),rad*(1.+.30*smooth(.45,.91,q)),1);s.head.material.uniforms.tm.value=t;s.head.material.uniforms.strength.value=hfade*.97;
   s.halo.position.copy(p);billboard(s.halo);s.halo.scale.setScalar(.68*(1.-.40*smooth(.7,1,q)));s.halo.material.uniforms.strength.value=hfade*.35;
   const lo=Math.min(q,smooth(.77,1.,q)*.77),span=Math.max(0,q-lo);
   const f=(u)=>spiritPath(i,lo+span*u,t);
   const wid=(u)=>Math.pow(u,.72)*(.21+.15*Math.sin(q*2.9))*Math.pow(Math.sin(Math.PI*u),.45)*(1.-.58*smooth(.8,1,q));
   updateRibbon(s.main,f,u=>wid(u)*1.55,travel*.88,t);
   updateRibbon(s.filament,f,u=>wid(u)*.42,travel*.68,t);
   for(let j=0;j<2;j++){let w=j?s.sweep2:s.sweep;
    updateRibbon(w,u=>{let z=f(u),phase=(u*TAU*1.4+t*7+i+j*3.14),offset=.15*Math.sin(Math.PI*u)*Math.sin(phase);return z.add(V(Math.cos(angles[i])*offset,.17*Math.cos(phase)*Math.sin(Math.PI*u),Math.sin(angles[i])*offset));},u=>wid(u)*(.49-j*.12),travel*(.48-.17*j),t);
   }
   const side=V(-tangent.z,0,tangent.x).normalize();
   for(let sign of [-1,1]){let arm=sign<0?s.armL:s.armR;
    updateRibbon(arm,u=>p.clone().addScaledVector(tangent,-.13-.28*(1-u)).addScaledVector(side,sign*(.08+.35*Math.sin(Math.PI*u))*(1.-.5*smooth(.7,1,q))).add(V(0,-.17+.18*u+.05*Math.sin(u*8+t*8+i),0)),u=>.071*Math.sin(Math.PI*u),hfade*.17,t);
   }
   // Turquoise motes follow individual souls, shrinking and warming on approach.
   for(let j=0;j<43;j++){
    const k=seeds[i*43+j],l=clamp(q-k.u*.63),p=spiritPath(i,l,t),spread=(.06+.25*k.u)*(1.-.7*l);
    p.add(V(k.d.x*spread*Math.sin(k.a+t*7),k.d.y*spread,k.d.z*spread*Math.cos(k.b+t*7)));
    const aa=travel*(.12+.25*k.v)*smooth(0,.07,q-k.u*.35)*(1.-smooth(.82,1,q));
    particle(p,.025+.07*l,.70+.4*l,1.40,.025+.045*k.w,aa,k.v>.89?1:0);
   }
  }
  for(let i=0;i<6;i++){
   let age=t-hits[i],fade=age<0?0:(1.-smooth(.24,.53,age))*(.6+.4*smooth(0,.06,age));
   updateRibbon(burnIn[i],u=>{let a=angles[i]+2.2+t*2.6+u*4.5,rr=power*(1.08+.48*u)*(1.-clamp(age)*.38);return center.clone().add(V(Math.cos(a)*rr,.40*rr*Math.sin(a*1.1)+power*(u-.4),Math.sin(a)*rr));},u=>power*(.11+.05*Math.sin(u*TAU))*Math.sin(Math.PI*u),fade*.93,t, smooth(.15,.50,age));
  }
  // Stable spherical fire surface corona and detached flame tips. At impact, particles escape tangentially.
  for(let i=258;i<528;i++){
   const k=seeds[i],phase=(t*(.7+k.v*1.5)+k.u)%1,rot=t*(.55+k.w*.6)+k.a,lat=k.b+t*.35;
   let d=k.d.clone();d.applyAxisAngle(V(0,1,0),rot);
   let rr=power*(.93+.47*phase+.10*Math.sin(t*11+k.a));
   let p=center.clone().addScaledVector(d,rr);p.y+=power*.34*phase;
   let a=summon*ending*(.35+.55*Math.sin(Math.PI*phase))*(.45+.55*k.r);
   const heat=1.-phase;particle(p,.72+1.7*heat,.06+.58*heat,.004+.03*heat,power*(.085+.15*k.w)*(.8+.65*phase),a*.52,k.u>.83?1:0);
  }
  // Fast orbiting streak sparks increase as souls are consumed.
  for(let i=528;i<713;i++){
   const k=seeds[i],ph=(t*(.62+k.v*.43)+k.u)%1,a=k.a+t*(2.4+.9*k.v),rr=power*(1.15+1.1*ph);
   let p=center.clone().add(V(Math.cos(a)*rr,k.d.y*rr+.18*ph,Math.sin(a)*rr));
   let strength=land*ending*(.18+.08*absorbed+.1*pulse);
   particle(p,3.3,.56+.8*k.w,.035,power*(.035+.055*k.w),strength*(1-ph)*(.4+.6*k.r),1);
  }
  let hitI=0,best=0;
  for(let i=0;i<6;i++){let a=t-hits[i],g=Math.exp(-Math.pow((a-.015)/.128,2.));if(g>best){best=g;hitI=i;}}
  core.material.uniforms.gulp.value=best*.87;
  core.material.uniforms.gulpDir.value.copy(spiritPath(hitI,.85,t)).sub(center).normalize();
  core.material.uniforms.ballCenter.value.copy(center);
  // Six independent radial swallow flares, plus final collapsing ember shower.
  for(let j=0;j<6;j++)for(let kidx=0;kidx<20;kidx++){
   const age=t-hits[j],k=seeds[713+j*20+kidx];if(age<0||age>.65)continue;
   const p=landing.clone().addScaledVector(k.d,(.46+.09*j)+age*(1.4+k.v*1.55));p.y+=age*.65-.5*age*age;
   let heat=smooth(.04,.22,age);particle(p,mix(.12,3.5,heat),mix(1.65,.75+k.u*1.1,heat),mix(2.2,.055,heat),.047+.075*k.w,(1-age/.65)**1.5,1);
  }
  for(let i=833;i<count;i++){
   const k=seeds[i],age=t-(5.64+.18*k.u);if(age<0)continue;
   const p=landing.clone().addScaledVector(k.d,.13+age*(.22+1.85*k.v));p.y+=age*(.55+k.u*.78)-age*age*.70;
   if(p.y<.05)p.y=.05+.025*Math.sin(age*12+k.b);
   particle(p,.9+1.85*k.u,.07+.7*k.w,.008,.04+.09*k.r,(1.-smooth(.30+.27*k.v,1.16+.27*k.w,age))*(.45+.55*Math.sin(8*age+k.a)**2),1);
  }
  finalizeParticles();
 }};
}
