/* Seven open silk-thin currents borrow a single coal; all geometry lives in world space. */
export const meta={id:'tu-phong',ten:'Tụ Phong',nguoi:'Phó Du Vân',he:'Phong',loai:'Chiêu E',bo:'vong',giay:3,tha:1.06,moTa:'Khép quạt, gió mượn sắc của một đốm lửa rồi trả lại bằng cả một vành lửa.',nhip:[[0,'Khép quạt'],[.23,'Gió về'],[.40,'Mượn hoả'],[.75,'Nén'],[.85,'Trả màu'],[1.12,'Lá rơi']]};
export function createEffect({THREE:T,scene,camera,caster,enemies,seed,rng}){
 const E=new T.Group();E.name='Tụ Phong';scene.add(E);
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),C=c=>new T.Color(c),rnd=rng(seed^0x65743),ran=(a,b)=>a+(b-a)*rnd(),pi=Math.PI,TA=pi*2,cl=x=>Math.max(0,Math.min(1,x)),mix=(a,b,k)=>a+(b-a)*k,sm=(a,b,t)=>{let k=cl((t-a)/(b-a));return k*k*(3-2*k)},pulse=(a,b,c,d,t)=>sm(a,b,t)*(1-sm(c,d,t));
 const end='\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
 const mesh=(g,m,parent=E)=>{const o=new T.Mesh(g,m);parent.add(o);return o;};
 const std=(c,m=.02,r=.70)=>new T.MeshStandardMaterial({color:c,metalness:m,roughness:r});
 const fireA=2.75,FIRE=V(5*Math.cos(fireA),.05,5*Math.sin(fireA)),bases=enemies.map(e=>e.root.position.clone());
 const flameLamp=new T.PointLight(0xff6018,0,7,2),draftLamp=new T.PointLight(0xb9ead8,0,9,2);E.add(flameLamp,draftLamp);
 const noise=`float hash3(vec3 p){return fract(sin(dot(p,vec3(27.1,143.7,83.3)))*42543.37);}float noise3(vec3 p){vec3 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(mix(hash3(i),hash3(i+vec3(1,0,0)),u.x),mix(hash3(i+vec3(0,1,0)),hash3(i+vec3(1,1,0)),u.x),u.y),mix(mix(hash3(i+vec3(0,0,1)),hash3(i+vec3(1,0,1)),u.x),mix(hash3(i+vec3(0,1,1)),hash3(i+1.),u.x),u.y),u.z);}float fb(vec3 p){return noise3(p)*.59+.285*noise3(p*2.07)+.125*noise3(p*4.31);}`;
 // Mesh flame, with a slowly turning darker side and three pointed lobes; not a billboard.
 const fg=new T.SphereGeometry(1,20,18);const fm=new T.ShaderMaterial({uniforms:{tm:{value:0},heat:{value:1}},vertexShader:`uniform float tm;varying vec3 P,N,W;void main(){P=position;float h=(position.y+1.)*.5;vec3 p=position;float wedge=pow(h,2.2);p.xz*=.38*(1.-.88*wedge)*(1.+.16*sin(atan(p.z,p.x)*3.+tm*4.+h*3.));p.x+=h*h*(.12*sin(h*5.+tm*6.)+.065);p.z+=h*h*.10*cos(tm*4.5+h*4.);p.y=h*(.77+.11*sin(tm*8.+p.x*6.));vec4 w=modelMatrix*vec4(p,1.);W=w.xyz;N=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`uniform float tm,heat;varying vec3 P,N,W;`+noise+`void main(){float h=.5+.5*P.y,f=abs(dot(normalize(cameraPosition-W),normalize(N)));float n=fb(P*3.8+vec3(0.,-tm*3.6,tm*.4));float fil=.5+.5*sin(P.x*9.+n*7.-h*6.+tm*2.);float core=(1.-h)*(.44+.53*fil)*(.43+.57*f);vec3 c=mix(vec3(.30,.025,.005),vec3(2.9,.34,.036),smoothstep(.08,.48,core+.22*n));c=mix(c,vec3(4.,1.95,.37),smoothstep(.43,.86,core));gl_FragColor=vec4(c,1.);`+end+'}'});
 const beacon=mesh(fg,fm);beacon.position.copy(FIRE);
 // Pleated folding fan and lacquered bamboo ribs. All fold angles use the same hinge motion.
 const fan=new T.Group();caster.j.tayP.add(fan);fan.position.set(0,-.015,.015);const ribmat=std(0x67563b,.23,.42),paper=std(0x779b86,.04,.63);paper.side=T.DoubleSide;paper.vertexColors=true;
 const panels=[],ribs=[];for(let i=0;i<12;i++){const rib=mesh(new T.CylinderGeometry(.013,.020,1.02,5),ribmat,fan);ribs.push(rib);if(i===11)continue;const g=new T.BufferGeometry(),arr=new Float32Array(18);g.setAttribute('position',new T.BufferAttribute(arr,3).setUsage(T.DynamicDrawUsage));g.setAttribute('color',new T.Float32BufferAttribute([.28,.36,.30,.52,.64,.48,.88,.92,.70,.52,.64,.48,.92,.94,.75,.88,.92,.70],3));g.setIndex([0,1,2,3,4,5]);const m=mesh(g,paper,fan);m.frustumCulled=false;panels.push({g,arr});}
 const pivot=mesh(new T.SphereGeometry(.049,8,6),std(0xc1a973,.66,.28),fan);
 function fanAt(t){const close=sm(.012,.23,t),returning=sm(1.60,2.56,t),width=mix(1.71,.075,close)+.69*returning;fan.rotation.set(-.20+.5*close,.24,-.24+.41*close);
  const band=(a,r,z)=>[Math.cos(a)*r,Math.sin(a)*r,z];
  for(let i=0;i<12;i++){let a=1.31+(i/11-.50)*width;let r=ribs[i];r.position.set(Math.cos(a)*.52,Math.sin(a)*.52,0);r.rotation.z=a-pi/2;
   if(i===11)continue;const b=1.31+((i+1)/11-.5)*width,z=(i%2?1:-1)*.026*(width/1.7);
   panels[i].arr.set([...band(a,.24,z*.25),...band(b,.24,-z*.25),...band(a,.99,z),...band(b,.24,-z*.25),...band(b,.99,-z),...band(a,.99,z)]);panels[i].g.attributes.position.needsUpdate=true;panels[i].g.computeVertexNormals();}}
 // Each current is a flattened, *closed-cross-section* swept hull, not a closed ring:
 // open leading and trailing tips, curved spine, a separate luminous lip only on one edge.
 const N=52,K=8,cur=[],Y=V(0,1,0),obj=new T.Object3D();
 const vert=`attribute float along;attribute float ring;attribute float firing;attribute float fadeU;varying float U,Q,H,F;varying vec3 P,NO;void main(){U=along;Q=ring;H=firing;F=fadeU;P=(modelMatrix*vec4(position,1.)).xyz;NO=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`;
 function airMaterial(j){return new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.FrontSide,uniforms:{tm:{value:0},force:{value:0},id:{value:j}},vertexShader:vert,fragmentShader:`uniform float tm,force,id;varying float U,Q,H,F;varying vec3 P,NO;`+noise+`
 void main(){float view=abs(dot(normalize(cameraPosition-P),normalize(NO)));float fres=pow(1.-view,1.6);float edge=pow(abs(cos(Q*6.28318)),6.);float spine=pow(max(0.,cos(Q*6.28318)),18.);float n=fb(vec3(U*9.+id,Q*3.5,tm*1.7));float flow=.50+.50*sin(U*29.-tm*14.+n*5.+id*1.4);
 float fine=pow(max(0.,sin(Q*37.+U*4.+n*2.)),13.)*(.24+.76*flow);vec3 mint=mix(vec3(.063,.12,.103),vec3(.57,.79,.68),.46*n+.32*fres+.22*edge);mint+=vec3(.9,1.4,1.16)*spine*(.40+.60*flow);
 vec3 ember=mix(vec3(.31,.027,.006),vec3(2.9,.19,.022),.28+.43*n+.22*edge);ember=mix(ember,vec3(3.5,.82,.11),spine*(.47+.45*flow));float front=H*(1.-H)*4.;vec3 c=mix(mint,ember,H)+vec3(.67,.17,.026)*front*edge;float a=mix(.065+.33*edge+.14*fres+.15*fine,.16+.44*edge+.16*fres+.18*fine,H);
 gl_FragColor=vec4(c,force*a*F*(.44+.56*smoothstep(.07,.53,n)));`+end+'}'});}
 for(let j=0;j<7;j++){const g=new T.BufferGeometry(),sz=(N+1)*(K+1),p=new Float32Array(sz*3),n=new Float32Array(sz*3),au=new Float32Array(sz),ring=new Float32Array(sz),hot=new Float32Array(sz),fade=new Float32Array(sz),ix=[];
  for(let i=0;i<=N;i++)for(let k=0;k<=K;k++){const h=i*(K+1)+k;au[h]=i/N;ring[h]=k/K;if(i<N&&k<K){const a=h,b=a+1,c=a+K+1,d=c+1;ix.push(a,b,c,b,d,c);}}
  for(const [key,arr,step] of [['position',p,3],['normal',n,3],['along',au,1],['ring',ring,1],['firing',hot,1],['fadeU',fade,1]])g.setAttribute(key,new T.BufferAttribute(arr,step).setUsage(T.DynamicDrawUsage));
  g.setIndex(ix);g.boundingSphere=new T.Sphere(V(),12);const mat=airMaterial(j),o=mesh(g,mat);o.frustumCulled=false;o.renderOrder=2;cur.push({j,g,p,n,hot,fade,o,pts:Array.from({length:N+1},()=>V()),wide:ran(.14,.24),long:ran(2.01,3.02),phase:j===0?0:ran(-.16,.16)});
 }
 const fireHeat=(j,u,t)=>{let delay=.056+.157*((j-1)/5*.68+.32*u);if(j===0)delay=.105*Math.abs(u-.045);return sm(.393+delay,.4+delay+.035,t)*(1-sm(1.04,1.72,t));};
 function center(q,u,t,out){const j=q.j,k=sm(.23,.76,t),tight=sm(.62,.85,t),rad=mix(3.75,.9375,k),base=(j+.36)/7;
  const spin=(t-.4)*5.2+3.5*sm(.53,.85,t),ang=fireA+spin+j*2.42+q.phase+q.long*(u-(j===0?.045:0))+.12*Math.sin(u*5+j)*Math.sin(pi*u);
  const h=cl(base+.28*(u-.5)),shell=(.48+.56*h),sw=.16*Math.sin(u*pi)*Math.sin(u*5.8+j*1.9);let rr=rad*shell+sw+.09*Math.sin(ang*2+j);let y=.17+h*(2.62+.92*k)+.31*Math.sin(u*2.4+j*.91)+.20*u;
  if(j===0){const reach=Math.pow(Math.max(0,Math.min(1,(1-u)/.955)),1.34)*(1-sm(.43,.68,t));rr=mix(rr,5,reach);y=mix(y,.33,reach);}
  y=Math.max(.085,y);let a=ang;
  if(t>=.85){const open=sm(.85,.968,t),blast=1-Math.pow(1-cl((t-.85)/.39),2.5),carry=sm(.85,1.44,t);
   const freezeA=fireA+(.85-.4)*5.2+3.5+j*2.42+q.phase+q.long*(u-(j===0?.045:0))+.12*Math.sin(u*5+j)*Math.sin(pi*u),capA=j*TA/7+.18+u*(TA/7*.79);
   let delta=capA-freezeA;delta=Math.atan2(Math.sin(delta),Math.cos(delta));a=freezeA+open*delta+.77*carry;rr=mix(rr,1.+5.25*blast+.18*Math.sin(pi*u)*Math.sin(3*u+j),open);
   y=mix(y,.095+.32*Math.pow(Math.sin(pi*u),.70)+.042*Math.sin(j*.8+6*u),open);}
  return out.set(Math.cos(a)*rr,y,Math.sin(a)*rr);
 }
 const tng=V(),wide=V(),thick=V(),tmp=V(),wp=V(),no=V();
 function setCurrent(q,t){const fade=pulse(.225,.32,1.055,1.59,t),force=fade*(1-.25*pulse(.735,.785,.826,.86,t));q.o.visible=force>.002;if(!q.o.visible)return;
  q.o.material.uniforms.tm.value=t;q.o.material.uniforms.force.value=force;for(let i=0;i<=N;i++)center(q,i/N,t,q.pts[i]);
  for(let i=0;i<=N;i++){const u=i/N,pt=q.pts[i],h=fireHeat(q.j,u,t),tip=Math.pow(Math.max(0,Math.sin(pi*u)),.61),hotEnd=sm(.84,.99,t);tng.subVectors(q.pts[Math.min(N,i+1)],q.pts[Math.max(i-1,0)]).normalize();
   wide.copy(Y).addScaledVector(tng,-Y.dot(tng)).normalize();thick.crossVectors(tng,wide).normalize();
   const roll=.29*Math.sin(u*6.3+q.j*1.4)+.46*hotEnd;tmp.copy(wide);wide.multiplyScalar(Math.cos(roll)).addScaledVector(thick,Math.sin(roll));thick.crossVectors(tng,wide).normalize();
   const w=(.008+tip*q.wide*(1+.26*Math.sin(u*4+q.j)))*(1+.34*hotEnd),b=w*(.21+.06*Math.sin(q.j));const tear=t>1.06?sm(1.06,1.55,t):0;
   for(let k=0;k<=K;k++){let ix=i*(K+1)+k,r=k/K*TA,cs=Math.cos(r),sn=Math.sin(r);wp.copy(pt).addScaledVector(wide,w*cs).addScaledVector(thick,b*sn);no.copy(wide).multiplyScalar(cs*.27).addScaledVector(thick,sn).normalize();const mi=ix*3;q.p[mi]=wp.x;q.p[mi+1]=wp.y;q.p[mi+2]=wp.z;q.n[mi]=no.x;q.n[mi+1]=no.y;q.n[mi+2]=no.z;q.hot[ix]=h;q.fade[ix]=Math.min(1,tip*3)*(1-tear*(.52+.48*Math.sin(u*17.+q.j+t*3.)));}
  }for(let a of ['position','normal','firing','fadeU'])q.g.attributes[a].needsUpdate=true;
 }
 // Three-sided shape with a lifted midrib, asymmetric edges and a pointed petiole.
 function leafGeo(){let p=[],co=[],id=[];for(let j=0;j<7;j++){let u=j/6,v=Math.sin(pi*u),w=v*(.34+.10*(1-u));const vs=[[-w,u-.5,.03*v],[.025*Math.sin(3*u),u-.5,.155*v],[.92*w,u-.5,-.04*v]];for(let k=0;k<3;k++){p.push(...vs[k]);co.push(...(k===1?[.95,.91,.62]:k===0?[.50,.59,.32]:[.65,.58,.31]));}if(j>0){const n=j*3;id.push(n-3,n,n-2,n,n+1,n-2,n-2,n+1,n-1,n+1,n+2,n-1);}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(co,3));g.setIndex(id);g.computeVertexNormals();return g;}
 const leafMat=std(0xffffff,.04,.68);leafMat.vertexColors=true;leafMat.side=T.DoubleSide;const leaves=new T.InstancedMesh(leafGeo(),leafMat,118);leaves.frustumCulled=false;E.add(leaves);
 const seeds=Array.from({length:118},(_,i)=>({a:ran(0,TA),r:ran(1.45,5.4),b:ran(0,TA),h:ran(.05,1),d:ran(.105,.235),vel:ran(.74,1.32),phi:ran(0,1)}));
 for(let i=0;i<seeds.length;i++)leaves.setColorAt(i,C([0x61734d,0x637064,0xa59468,0x7d8051,0x526c53][i%5]));
 function leavesAt(t){const rise=sm(.21,.72,t),exp=1-Math.pow(1-cl((t-.85)/.48),2),settle=sm(1.11,2.40,t);let n=0;
  for(const l of seeds){let a=l.a+.25*sm(.02,.21,t)+(t>.23?Math.min(t-.23,.62)*l.vel*6.8:0)+2.9*settle*l.vel,rr=mix(l.r*(1-.07*sm(.01,.23,t)),.39+1.04*l.h,rise)+exp*(2.4+2.35*l.phi),y=.045+rise*(.18+2.68*l.h)*(1-settle)+.46*Math.sin(pi*exp);
   if(t>.85)a+=.71*exp;const fade=pulse(.001,.14,2.32,2.55,t),sc=l.d*fade;if(sc<.003)continue;obj.position.set(Math.cos(a)*rr,y,Math.sin(a)*rr);obj.rotation.set(.6+l.b+t*(4.2-3.5*settle),-a+.8*l.b,a+t*l.vel*5.1);obj.scale.set(sc*(.66+.48*l.h),sc*(1+.62*rise),sc);obj.updateMatrix();leaves.setMatrixAt(n++,obj.matrix);}
  leaves.count=n;leaves.visible=!!n;leaves.instanceMatrix.needsUpdate=true;
 }
 // Flame tips shear off the *heated portions* of the wind lip, never from the cold side.
 const tf=[],TN=6,TK=6,tg=new T.BufferGeometry(),tPos=[],tUV=[],ti=[];for(let j=0;j<7;j++)for(let x=0;x<7;x++){const start=tPos.length/3,s={j,u:(x+ran(.19,.76))/7,len:ran(.23,.61),width:ran(.036,.096),phase:ran(0,TA),spin:ran(3,9)};tf.push(s);
  for(let n=0;n<=TN;n++)for(let k=0;k<=TK;k++){tPos.push(0,0,0);tUV.push(n/TN,k/TK);const c=start+n*(TK+1)+k;if(n<TN&&k<TK)ti.push(c,c+1,c+TK+1,c+1,c+TK+2,c+TK+1);}}
 const tp=new Float32Array(tPos),ta=new Float32Array(tp.length/3);tg.setAttribute('position',new T.BufferAttribute(tp,3).setUsage(T.DynamicDrawUsage));tg.setAttribute('temp',new T.BufferAttribute(ta,1).setUsage(T.DynamicDrawUsage));tg.setAttribute('uv',new T.Float32BufferAttribute(tUV,2));tg.setIndex(ti);tg.boundingSphere=new T.Sphere(V(),12);
 const tm=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{tm:{value:0}},vertexShader:`attribute float temp;varying float H;varying vec2 U;varying vec3 P;void main(){U=uv;H=temp;P=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform float tm;varying float H;varying vec2 U;varying vec3 P;`+noise+`void main(){if(H<.012)discard;float n=fb(P*6.8+vec3(tm*.8,-tm*3.7,0.));float tip=1.-U.x;float f=clamp(.22+.63*tip+.3*n-.24*abs(sin(U.y*6.283)),0.,1.);vec3 c=mix(vec3(.58,.035,.008),vec3(2.85,.43,.047),f);c=mix(c,vec3(3.9,1.48,.22),pow(f,3.)*.71);gl_FragColor=vec4(c,H*(.29+.52*n)*smoothstep(.18,.55,n+.22*tip));`+end+'}'});
 const tongues=mesh(tg,tm);tongues.frustumCulled=false;tongues.renderOrder=3;
 function tipsAt(t){const a=pulse(.395,.429,1.105,1.48,t);tongues.visible=a>.001;if(!tongues.visible)return;tm.uniforms.tm.value=t;let ix=0;
  for(const b of tf){let q=cur[b.j],p=center(q,b.u,t,V()),d=center(q,Math.min(1,b.u+.014),t,V()).sub(p).normalize(),side=V(-d.z,0,d.x).normalize(),h=fireHeat(b.j,b.u,t)*a,breath=.77+.23*Math.sin(t*b.spin+b.phase);
   let edge=Math.pow(Math.sin(pi*b.u),.65)*q.wide;p.y+=edge*.64;for(let j=0;j<=TN;j++){const u=j/TN,scale=b.width*Math.pow(1-u,.69)*(.64+.45*Math.sin(pi*u)),c=p.clone().addScaledVector(d,b.len*(u*.65+u*u*.51)*breath).addScaledVector(side,.09*Math.sin(u*6+b.phase+t*6)*u);c.y+=u*b.len*breath*(t<.85?.69:.51)+.07*Math.sin(pi*u);
    for(let k=0;k<=TK;k++){const ph=k/TK*TA,dx=scale*Math.cos(ph),mi=ix*3;tp[mi]=c.x+side.x*dx;tp[mi+1]=c.y+side.y*dx+scale*.64*Math.sin(ph);tp[mi+2]=c.z+side.z*dx;ta[ix++]=h;}}}
  tg.attributes.position.needsUpdate=tg.attributes.temp.needsUpdate=true;
 }
 // Settling sediment follows broken pinwheel furrows, with a real trailing scattering of loose leaves.
 const floorMat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{tm:{value:0}},vertexShader:'varying vec2 U;void main(){U=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform float tm;varying vec2 U;`+noise+`void main(){vec2 p=U*6.7;float r=length(p),az=atan(p.y,p.x);float n=fb(vec3(p*.93,6.2));float grain=noise3(vec3(p*19.,2.));float spin=az*5.+5.6*log(.50+r)+n*3.4;
 float furrow=pow(max(0.,cos(spin)),13.)*(.44+.56*grain);float bank=pow(max(0.,cos(spin-.35)),9.)*(.34+.66*n);
 float early=smoothstep(.02,.21,tm)*(1.-smoothstep(.76,.89,tm));float scorch=smoothstep(.862,.99,tm)*(1.-smoothstep(1.52,2.51,tm));float travel=mix(.77,6.15,smoothstep(.85,1.15,tm));
 float mask=smoothstep(.38,1.10,r)*(1.-smoothstep(5.23,6.25,r))*smoothstep(.30,.61,n);
 float ash=(furrow+bank*.47)*mask*(early*.44+scorch*smoothstep(r-.18,r+.20,travel));float freshly=exp(-pow((travel-r)/.39,2.))*scorch*mask;
 vec3 c=mix(vec3(.031,.029,.025),vec3(.21,.177,.105),bank)*(1.+.27*grain)+vec3(.83,.17,.016)*freshly;
 gl_FragColor=vec4(c,ash*.83);`+end+'}'});
 const floor=mesh(new T.PlaneGeometry(13.4,13.4),floorMat);floor.rotation.x=-pi/2;floor.position.y=.014;floor.renderOrder=1;
 const dustN=440,sp=new Float32Array(dustN*3),dt=new Float32Array(dustN*3),dg=new T.BufferGeometry();dg.setAttribute('position',new T.BufferAttribute(sp,3).setUsage(T.DynamicDrawUsage));dg.setAttribute('grain',new T.BufferAttribute(dt,3).setUsage(T.DynamicDrawUsage));dg.boundingSphere=new T.Sphere(V(),13);
 const dmat=new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:`attribute vec3 grain;varying float A,H;void main(){A=grain.y;H=grain.z;vec4 v=modelViewMatrix*vec4(position,1.);gl_PointSize=clamp(grain.x*900./max(-v.z,2.),1.,80.);gl_Position=projectionMatrix*v;}`,fragmentShader:`varying float A,H;void main(){vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p);if(r>1.)discard;float a=exp(-4.8*r)*(1.-smoothstep(.45,1.,r));vec3 c=mix(vec3(.28,.26,.185),vec3(2.8,.39,.042),H);gl_FragColor=vec4(c,A*a);`+end+'}'});
 const dust=new T.Points(dg,dmat);E.add(dust);dust.renderOrder=4;dust.frustumCulled=false;
 const bits=Array.from({length:dustN},(_,i)=>({a:ran(0,TA),r:ran(.45,5.75),s:ran(.1,1),h:ran(.04,1),g:ran(.025,.095),j:i%7,v:ran(.12,1),age:rnd()}));
 function dustAt(t){const a=pulse(.005,.14,1.75,2.54,t),suck=sm(.17,.76,t),spread=1-Math.pow(1-cl((t-.85)/.49),2.15),settle=sm(1.06,2.11,t);dust.visible=a>.002;if(!dust.visible)return;
  let i=0;for(const k of bits){let an=k.a+suck*(1.15+k.h*.9)+(t<.85?0:1.92*sm(.85,1.73,t))+.19*Math.sin(k.age*5+t*3.),r=mix(k.r*(1-.11*sm(.01,.23,t)),.24+k.v*1.14,suck)+(2.4+3.38*k.s)*spread,glow=fireHeat(k.j,k.age,t)*(.30+.70*k.v);let y=.035+(k.h**2)*2.85*suck*(1-settle)+.25*k.h*Math.sin(pi*spread);sp.set([Math.cos(an)*r,y,Math.sin(an)*r],i*3);dt.set([k.g*(1+.45*settle),a*(.29+.52*k.s),glow],i*3);i++;}
  dg.attributes.position.needsUpdate=dg.attributes.grain.needsUpdate=true;
 }
 let dim=0,env=null;const saved=[],before=scene.onBeforeRender,after=scene.onAfterRender;
 scene.onBeforeRender=function(...args){before?.apply(this,args);saved.length=0;if(dim>.001){env=scene.children.find(o=>o.userData?.key?.isDirectionalLight);if(env)for(const l of env.children)if(l.isDirectionalLight||l.isHemisphereLight){saved.push([l,l.intensity]);l.intensity*=1-dim;}}};
 scene.onAfterRender=function(...args){for(const [l,v] of saved)l.intensity=v;saved.length=0;after?.apply(this,args);};
 return {update(t){const close=sm(.01,.23,t),pull=sm(.23,.748,t),release=sm(.85,1.15,t),ret=sm(1.08,1.70,t);dim=.31*pulse(.005,.12,.235,.355,t)+.27*pulse(.702,.764,.839,.949,t);
  caster.pose({cui:.10+.15*pulse(.02,.18,.80,1.08,t),van:-.40+.63*close-.17*ret,vaiP:[-1.12+.34*close,.20+.24*(1-close),-.20],khuyuP:.94+.38*close-.28*ret,vaiT:[-.48,.16,0],khuyuT:.60});fanAt(t);
  for(let i=0;i<enemies.length;i++){const e=enemies[i],b=bases[i],angle=Math.atan2(b.z,b.x),a=angle+(.12+.04*(i%3))*pull+.12*release,R=b.length()*(1-pull)+(.98+.15*(i%2))*pull+(1.15+.26*(i%3))*release;
   e.root.position.set(Math.cos(a)*R,0,Math.sin(a)*R);e.root.rotation.y=Math.atan2(-e.root.position.x,-e.root.position.z);const skid=pull*(1-.91*ret),strike=pulse(.85,.93,1.03,1.41,t);
   e.pose({cui:.40*skid-.57*strike,nghieng:(i%2?1:-1)*(.13*skid+.11*strike),y:-.065*skid,duiP:-.36*skid,goiP:.48*skid,duiT:.16*skid,vaiP:[-.35*skid,.12+.47*skid,0],vaiT:[-.52*skid,.12+.27*skid,0]});}
  const flame=(1-sm(.394,.617,t))*(.96+.04*Math.sin(t*18));beacon.visible=flame>.003;beacon.scale.set(flame*(1+.17*sm(.32,.40,t)),flame,flame);beacon.rotation.set(0,-fireA,.48*pulse(.32,.41,.47,.61,t),'YXZ');fm.uniforms.tm.value=t;
  flameLamp.position.copy(FIRE).add(V(0,.53,0));flameLamp.intensity=flame*6.5;
  const hot=sm(.43,.67,t)*(1-sm(1.03,1.51,t));draftLamp.color.copy(C(0xa9d9c8)).lerp(C(0xff7340),sm(.40,.65,t));draftLamp.position.set(.32,1.05,.34);draftLamp.intensity=2.6*pulse(.12,.36,.73,.83,t)+17*hot+11*pulse(.85,.91,.96,1.2,t);
  for(const q of cur)setCurrent(q,t);tipsAt(t);leavesAt(t);dustAt(t);floor.visible=t>.005&&t<2.52;floorMat.uniforms.tm.value=t;
 },dispose(){scene.onBeforeRender=before;scene.onAfterRender=after;for(const [l,v] of saved)l.intensity=v;saved.length=0;}};
}
