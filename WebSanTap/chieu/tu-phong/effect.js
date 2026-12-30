/* Nine layered wind currents receive fire at one contact point; all geometry lives in world space. */
export const meta={id:'tu-phong',ten:'Tụ Phong',nguoi:'Phó Du Vân',he:'Phong',loai:'Chiêu E',bo:'vong',giay:3,tha:1.06,moTa:'Khép quạt, gió mượn sắc của một đốm lửa rồi trả lại bằng cả một vành lửa.',nhip:[[0,'Khép quạt'],[.23,'Gió về'],[.40,'Mượn hoả'],[.75,'Nén'],[.85,'Trả màu'],[1.12,'Lá rơi']]};
export function createEffect({THREE:T,scene,camera,caster,enemies,seed,rng}){
 const E=new T.Group();E.name='Tụ Phong';scene.add(E);
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),C=c=>new T.Color(c),rnd=rng(seed^0x65743),ran=(a,b)=>a+(b-a)*rnd(),pi=Math.PI,TA=pi*2,cl=x=>Math.max(0,Math.min(1,x)),mix=(a,b,k)=>a+(b-a)*k,sm=(a,b,t)=>{let k=cl((t-a)/(b-a));return k*k*(3-2*k)},pulse=(a,b,c,d,t)=>sm(a,b,t)*(1-sm(c,d,t));
 const end='\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
 const mesh=(g,m,parent=E)=>{const o=new T.Mesh(g,m);parent.add(o);return o;};
 const std=(c,m=.02,r=.70)=>new T.MeshStandardMaterial({color:c,metalness:m,roughness:r});
 const fireA=2.75,FIRE=V(5*Math.cos(fireA),.05,5*Math.sin(fireA)),bases=enemies.map(e=>e.root.position.clone()),facings=enemies.map(e=>e.root.quaternion.clone());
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
const owned=new Set();const obj=new T.Object3D();const P=pi,Q=TA;const all=E;const tm={value:0};const FEND=end;
const approvedFire=`
float hs(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float no(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return no(p)*.56+no(p*2.05+4.71)*.28+no(p*4.19-1.73)*.16;}
vec3 fire(float h){vec3 dark=vec3(.178,.007,.0025),red=vec3(.90,.039,.007),body=vec3(2.45,.29,.024),gold=vec3(3.15,1.08,.102),ivory=vec3(4.,2.92,1.75);h=clamp(h,0.,1.);vec3 a=mix(dark,red,smoothstep(.04,.36,h));a=mix(a,body,smoothstep(.31,.62,h));a=mix(a,gold,smoothstep(.58,.83,h));return mix(a,ivory,smoothstep(.84,.99,h));}
`;
 // A common algebraic spine for the colour graph, the 3D swept surfaces and travelling embers.
 // u=0 and u=1 are separate endpoints. No horizontal cross-section ever forms a closed band.
 const NJ=9,NN=64;
 const attrs=Array.from({length:NJ},(_,j)=>({base:(j+.43)/NJ,phi:j===0?0:(j*2.39996+.11*Math.sin(2.17*j)),span:2.91+.97*(.5+.5*Math.sin(j*1.73+1.23)),width:.25+.13*(.5+.5*Math.sin(j*2.34+.75))}));
 function flowPoint(j,u,t,out=V()){
  t=Math.min(t,.85);const b=attrs[j],g=sm(.23,.75,t),rad=mix(3.75,.9375,Math.pow(g,2.35)),base=b.base;
  const spin=(t-.40)*4.48+1.93*sm(.48,.75,t)+1.10*sm(.73,.85,t),v=cl(.07+.79*base+.62*(u-.5)+.072*Math.sin(pi*u+j*.90)),tw=fireA+spin+b.phi+b.span*(u-(j===0?.13:0))+.13*Math.sin(u*5.9+j*.68)*Math.sin(pi*u);
  let rr=rad*(.37+.73*Math.pow(v,.76))*mix(1.13,.80,u)+.21*Math.sin(pi*u)*Math.sin(u*5+j*1.97)+.072*Math.cos(tw*2+j),height=.12+(.93+2.69*sm(.22,.50,t)+.46*g)*v+.33*Math.sin(u*3.4+j)+.24*Math.sin(tw+j*.29)+.23*u;
  if(j===0){const lead=Math.pow(cl((1-u)/.87),1.57)*(1-sm(.414,.650,t));rr=mix(rr,5,lead);height=mix(height,.34,lead)}
  return out.set(Math.cos(tw)*rr,Math.max(.075,height),Math.sin(tw)*rr);
 }
 const flowGL=`
 const float TA=6.28318530718,PI=3.14159265359;
 vec3 pathAt(float j,float u,float t){
  t=min(t,.85);float base=(j+.43)/9.;float ph=j<.5?0.:(j*2.39996+.11*sin(2.17*j)),span=2.91+.97*(.5+.5*sin(j*1.73+1.23));
  float g=smoothstep(.23,.75,t),rad=mix(3.75,.9375,pow(g,2.35)),spin=(t-.40)*4.48+1.93*smoothstep(.48,.75,t)+1.10*smoothstep(.73,.85,t);
  float h=clamp(.07+.79*base+.62*(u-.5)+.072*sin(PI*u+j*.90),0.,1.),a=2.75+spin+ph+span*(u-(j<.5?.13:0.))+.13*sin(u*5.9+j*.68)*sin(PI*u);
  float rr=rad*(.37+.73*pow(h,.76))*mix(1.13,.80,u)+.21*sin(PI*u)*sin(u*5.+j*1.97)+.072*cos(a*2.+j);
  float y=.12+(.93+2.69*smoothstep(.22,.50,t)+.46*g)*h+.33*sin(u*3.4+j)+.24*sin(a+j*.29)+.23*u;
  if(j<.5){float lead=pow(clamp((1.-u)/.87,0.,1.),1.57)*(1.-smoothstep(.414,.650,t));rr=mix(rr,5.,lead);y=mix(y,.34,lead);}
  return vec3(cos(a)*rr,max(.075,y),sin(a)*rr);
 }
 float taper(float u){return pow(max(0.,sin(PI*u)),.64);}
 void frameAt(float j,float u,float t,out vec3 p,out vec3 tang,out vec3 lift,out vec3 broad){
 p=pathAt(j,u,t);tang=normalize(pathAt(j,min(1.,u+.006),t)-pathAt(j,max(0.,u-.006),t));
 vec3 A=normalize(vec3(0.,1.,0.)-tang*tang.y),B=normalize(cross(tang,A));float roll=.44*sin(u*4.8+j*1.64+t*.9)+.10*sin(j+u*9.);
 lift=normalize(A*cos(roll)+B*sin(roll));broad=normalize(cross(tang,lift));
 }
 float spanW(float j,float u){return (.25+.13*(.5+.5*sin(j*2.34+.75)))*(.25+1.34*taper(u))*(.89+.15*sin(u*4.8+j*.83));}
 `;
 // Ignite one thread at the coal. Heat then propagates along the nine lobes and across the nearest 3D passing points.
 // The shortest-distance field is baked once, so seeking backwards always reproduces the same colour front.
 const samples=Array.from({length:NJ*(NN+1)},(_,i)=>flowPoint(Math.floor(i/(NN+1)),i%(NN+1)/NN,.4)),adj=samples.map(()=>[]);
 function link(a,b,w){adj[a].push([b,w]);adj[b].push([a,w])}
 for(let j=0;j<NJ;j++){for(let k=1;k<=NN;k++){const i=j*(NN+1)+k;link(i-1,i,samples[i-1].distanceTo(samples[i]))}}
 for(let a=0;a<NJ;a++)for(let b=a+1;b<NJ;b++){let low=Infinity,ai=0,bi=0;for(let i=0;i<=NN;i+=2)for(let k=0;k<=NN;k+=2){let ia=a*(NN+1)+i,ib=b*(NN+1)+k,d=samples[ia].distanceToSquared(samples[ib]);if(d<low){low=d;ai=ia;bi=ib}}
  link(ai,bi,.31+Math.sqrt(low)*2.72);
 }
 const distances=new Float64Array(samples.length);distances.fill(Infinity);distances[Math.round(NN*.13)]=0;const used=new Uint8Array(samples.length);
 for(let r=0;r<samples.length;r++){let k=-1,best=Infinity;for(let i=0;i<distances.length;i++)if(!used[i]&&distances[i]<best){best=distances[i];k=i}if(k<0)break;used[k]=1;for(const [d,w] of adj[k])if(best+w<distances[d])distances[d]=best+w;}
 const maxD=Math.max(...distances),arrival=Float32Array.from(distances,v=>.4+.214*Math.pow(v/maxD,.90));
 function heatTime(j,u){let f=cl(u)*NN,i=Math.floor(f),k=j*(NN+1);return mix(arrival[k+i],arrival[k+Math.min(NN,i+1)],f-i)}
 const fireHeat=(j,u,t)=>{const hit=heatTime(j,u);return sm(hit,hit+.034,t)*(1-sm(1.03,1.66,t))};
 // Each open gust is a rolled, air-filled body. Long fibre strokes, fading banks and uneven
 // nested radii, not opaque strips edged in teeth. T is absolute in both the air and the fire.
 const sh=(vs,fs,uniforms={},opts={})=>new T.ShaderMaterial({vertexShader:vs,fragmentShader:fs,uniforms:{tm,...uniforms},...opts});
 const vs=`varying vec2 v;varying vec3 p,n,W;uniform float tm;void main(){v=uv;p=position;vec4 w=modelMatrix*vec4(p,1.);W=w.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`;
 function surface(body,un={},opts={},vert=vs){return sh(vert,'uniform float tm;varying vec2 v;varying vec3 p,n,W;'+approvedFire+body+FEND+'}',un,opts)}
 const sharedWind=`uniform float tm;attribute vec3 windData;varying vec3 w,n;varying vec2 st;varying float jv,hit,tail;
 `+flowGL;
 const tubeVS=sharedWind+`void main(){float j=windData.x,u=uv.x,v=uv.y;vec3 p,d,l,b;frameAt(j,u,tm,p,d,l,b);
 float width=spanW(j,u),ang=TA*v;float sc=taper(u);float ripple=.94+.10*sin(ang*3.+j+u*12.-tm*5.);float bow=.12*sin(u*8.4-j*.7+tm*2.4)*sc;
 vec3 offset=l*(.93*width*sin(ang)*ripple+bow)+b*(width*(.40+.10*sin(u*5.+j))*cos(ang));p+=offset;
 float burst=smoothstep(.85,.99,tm);p.xz*=1.+.55*burst;p.y=mix(p.y,.13+.13*p.y,burst);
 w=p;n=normalize(l*(sin(ang)*.49)+b*cos(ang));st=uv;jv=j;hit=windData.y;tail=sc;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
 const commonFS=`uniform float tm;varying vec3 w,n;varying vec2 st;varying float jv,hit,tail;`+approvedFire+
 `float linea(float a,float freq,float width){float p=a*freq,ds=abs(fract(p)-.5);float aa=clamp(fwidth(p),.03,.28);return 1.-smoothstep(width,width+aa,ds);}
 float warmth(){return smoothstep(hit,hit+.034,tm)*(1.-smoothstep(1.03,1.66,tm));}`;
 const mistMat=sh(tubeVS,commonFS+`void main(){float u=st.x,v=st.y,a=v*6.283185,hot=warmth();
 float flow=u*5.-tm*4.5+jv*.73;vec2 dir=vec2(cos(a),sin(a));
 float wis=fb(vec3(flow,dir.x*2.4,dir.y*2.4+jv)),wh=fb(vec3(flow*1.9,dir.y*4.9,jv*.7+tm*.26));
 float ridge=abs(dot(normalize(n),normalize(cameraPosition-w))),fres=pow(1.-ridge,2.1);
 float phase=v+.023*sin(u*9.+jv+tm*2.1)+.069*(wis-.5)+.020*sin(u*22.-tm*8.+jv);
 float fibres=linea(phase,11.,.12)*(.19+.81*smoothstep(.25,.78,wis))+.21*linea(phase*.995+.048*wh,24.,.055);
 float lanes=pow(.5+.5*cos(a*3.+u*2.6+.86*sin(u*3.+jv)),2.);
 float veil=(.23+.63*wis)*(.38+.62*lanes);float crown=clamp((jv+1.)/9.,0.,1.);
 float ink=(.80+.27*(1.-crown))*(.49+.51*smoothstep(.18,.69,wh+.13*wis));
 float grow=smoothstep(.217+.009*jv,.304+.006*jv,tm),vanish=1.-smoothstep(.839,.995,tm);
 float taper=smoothstep(0.,.23,u)*(1.-smoothstep(.69,1.,u));float fade=grow*vanish*pow(taper,.65);
 vec3 air=mix(vec3(.048,.167,.130),vec3(.48,.82,.66),.35*wis+.36*fres+.26*lanes);
 air+=vec3(.31,.43,.36)*fibres*(.30+.7*lanes);float heat=.28+.32*wis+.12*lanes+.11*linea(phase,9.,.065)+.08*fres;
 vec3 rgb=mix(air,fire(heat),hot);float alpha=mix(.15+.30*veil+.12*fres+.21*fibres,.22+.24*veil+.15*fres+.26*fibres,hot);
 alpha*=fade*ink;if(alpha<.007)discard;gl_FragColor=vec4(rgb,alpha);`+FEND+'}',{},{transparent:true,depthWrite:false,side:T.FrontSide});
 function pathGeo(K,mode){let p=[],uv=[],data=[],idx=[];
  for(let j=0;j<NJ;j++){let base=p.length/3;for(let i=0;i<=NN;i++)for(let k=0;k<=K;k++){let u=i/NN;p.push(0,0,0);uv.push(u,k/K);data.push(j,heatTime(j,u),0);if(i<NN&&k<K){let a=base+i*(K+1)+k,b=a+K+1;idx.push(a,b,a+1,a+1,b,b+1)}}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('windData',new T.Float32BufferAttribute(data,3));g.setIndex(idx);g.boundingSphere=new T.Sphere(V(),12);return g;
 }
 const wind=mesh(pathGeo(16),mistMat);wind.name='9 cung gió có thớ';wind.frustumCulled=false;wind.renderOrder=1;wind.userData.arcs=NJ;
 // Forty-five spatial strands travel inside the nine currents, arranged in staggered depth; no solid outer border.
 const strandVS=sharedWind+`void main(){float j=windData.x,u=uv.x,f=windData.z,a=uv.y*TA;vec3 p,d,l,b;frameAt(j,u,tm,p,d,l,b);
 float phi=f*1.255+.34*sin(4.7*u+j+.62*f)+.195*sin(u*8.-tm*3.6+.21*f),width=spanW(j,u),t=taper(u);p+=l*width*.77*sin(phi)+b*width*.37*cos(phi);
 float rad=t*(.009+.008*fract(f*.61+j*.31))*(.69+.29*sin(5.*u+j+f));p+=rad*(l*cos(a)+b*sin(a));
 float burst=smoothstep(.85,.975,tm);p.xz*=1.+.64*burst;p.y=mix(p.y,.11+.11*p.y,burst);
 w=p;n=normalize(l*cos(a)+b*sin(a));st=uv;jv=j;hit=windData.y;tail=t;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
 const strandM=sh(strandVS,commonFS+`void main(){float h=warmth(),u=st.x,age=smoothstep(.225+.006*jv,.304+.006*jv,tm)*(1.-smoothstep(.864,.99,tm));
 float flow=.54+.46*sin(u*13.-tm*12.+jv),wave=.63+.37*flow;
 float a=smoothstep(0.,.19,u)*(1.-smoothstep(.72,1.,u))*age*(.14+.36*wave);
 vec3 color=mix(vec3(.40,.71,.57)*(.55+.45*wave),fire(.43+.31*wave),h);gl_FragColor=vec4(color,a);`+FEND+'}',{},{transparent:true,depthWrite:false,side:T.FrontSide});
 function threadGeo(){const p=[],uv=[],at=[],ix=[],R=4;for(let j=0;j<NJ;j++)for(let f=0;f<5;f++){let base=p.length/3;for(let i=0;i<=NN;i++)for(let k=0;k<=R;k++){let u=i/NN;p.push(0,0,0);uv.push(u,k/R);at.push(j,heatTime(j,u),f);if(i<NN&&k<R){let a=base+i*(R+1)+k,b=a+R+1;ix.push(a,a+1,b,a+1,b+1,b)}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('windData',new T.Float32BufferAttribute(at,3));g.setIndex(ix);g.boundingSphere=new T.Sphere(V(),12);return g}
 const fibres=mesh(threadGeo(),strandM);fibres.name='45 thớ gió theo chiều dòng';fibres.frustumCulled=false;fibres.renderOrder=2;
 // A flame is not a spike. This ruled veil folds downstream, rolls onto itself, and is eaten away by the
 // same fire ramp and multi-scale flame field as the approved Kim Ô. Each point is gated by its own heat arrival.
 const flameVS=sharedWind+`void main(){float j=windData.x,u=uv.x,v=uv.y;float curl=.5+.5*sin(u*7.7+j*2.1-tm*5.1);
 float adv=min(.17*(.56+curl)*v*v,(1.-u)*.84);vec3 p,d,l,b;frameAt(j,u+adv,tm,p,d,l,b);
 float height=(.52+.48*curl)*(.38+.67*taper(u));float w0=spanW(j,u),turn=v*(1.65+.74*curl);
 p+=l*(w0*.54+height*sin(turn)*v)+b*(w0*.13+.33*height*(1.-cos(turn))+.059*sin(u*11.+j+tm*3.)*v);
 float burst=smoothstep(.85,.985,tm);p.xz*=1.+.66*burst;p.y=mix(p.y,.15+.16*p.y,burst);
 w=p;n=normalize(l*cos(turn)+b*sin(turn));st=uv;jv=j;hit=windData.y;tail=taper(u);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
 const flameM=sh(flameVS,commonFS+`void main(){float u=st.x,z=st.y,H=warmth();if(H<.014)discard;
 float broad=fb(vec3(u*4.5+jv*.79,z*2.1,tm*-3.3));float tex=fb(vec3(12.8*u+1.61*broad+jv*1.21,z*4.6-tm*6.08,broad*2.2));
 float smokeN=fb(vec3(u*7.4+tex,jv*.91,z*2.43-tm*3.21));float roll=.5+.5*sin(u*24.5-broad*8.8-smokeN*3.4+z*3.1+jv);
 float fold=.5+.5*sin(u*51.4+tex*6.5-z*4.5+jv*2.3);float top=.195+.40*roll*roll+.21*fold*fold+.23*smokeN+.14*(tex-.5);
 float df=top-z;if(df<-.042)discard;float feather=smoothstep(-.042,.093,df)*smoothstep(0.,.13,z);float wick=exp(-abs(sin(u*37.8-broad*5.2-tex*3.1-z*3.1+jv))*5.3);
 float heat=.21+.21*tex+.30*smoothstep(0.,.63,df)+.12*wick+.11*roll+.088*exp(-z*6.);heat-=.08*(1.-smoothstep(-.04,.10,df));float endFade=smoothstep(0.,.19,u)*(1.-smoothstep(.77,1.,u));
 float alpha=H*feather*endFade*(.52+.34*tex)*(1.-smoothstep(.846,.992,tm));if(alpha<.007)discard;
 gl_FragColor=vec4(fire(heat),alpha);`+FEND+'}',{},{transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true});
 const fireCurls=mesh(pathGeo(12),flameM);fireCurls.name='Lưỡi hỏa cuộn xuôi dòng';fireCurls.frustumCulled=false;fireCurls.renderOrder=3;
const waveM=surface(`uniform float fade,skin;void main(){float z=v.y,a=v.x*6.283185;vec2 qs=vec2(cos(a),sin(a));float broad=fb(vec3(qs*3.23,z*2.-tm*3.8));float lean=z*z*(.054+.094*(broad-.5));float aa=a+lean;vec2 q=vec2(cos(aa),sin(aa));float tex=fb(vec3(q*17.9+1.51*broad,z*5.4-tm*6.25+skin));float smokeN=fb(vec3(q*7.24+tex,z*2.6-tm*3.23));
float f=.5+.5*sin(aa*15.+broad*10.+smokeN*3.7-z*1.6+skin*1.62);float g=.5+.5*sin(aa*32.+tex*6.6-z*2.+skin*3.0);
float tip=.14+.41*f*f+.29*g*g*g+.19*smokeN+.18*(tex-.5);tip*=1.-.30*skin;float d=tip-z;if(d<-.034)discard;
float opacity=smoothstep(-.034,.058,d)*fade*(.82+.18*tex);float str=exp(-abs(sin(aa*23.+broad*6.+tex*2.4-z*2.+tm*.5))*7.);
float h=.15+.15*tex+.33*smoothstep(0.,.62,d)+.16*str+.09*f+.12*exp(-z*6.);h-=.06*skin+.07*(1.-smoothstep(-.03,.12,d));gl_FragColor=vec4(fire(h),opacity*(.94-.22*skin));`,{fade:{value:1},skin:{value:0}},{side:T.DoubleSide,transparent:true,depthWrite:false});
const wg0=(()=>{let p=[],uv=[],idx=[];const N=440,K=10;for(let i=0;i<=N;i++)for(let j=0;j<=K;j++){let a=i/N*Q,z=j/K,l=.48*Math.sin(a*10.0)+.33*Math.sin(a*17+1.3)+.19*Math.sin(a*29+.9),
r=.813+.068*z+.029*z*z+.018*Math.sin(a*8+.87*z)+.016*l*z;let ax=a+.045*z*z*Math.sin(a*7.0+z*.34);p.push(Math.cos(ax)*r,z*(1.01+.10*l),Math.sin(ax)*r);uv.push(i/N,z);if(i<N&&j<K){let h=i*(K+1)+j;idx.push(h,h+K+1,h+1,h+1,h+K+1,h+K+2)}}let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g})();
const wave=mesh(wg0,waveM),wave2M=waveM.clone();wave2M.uniforms.tm=tm;wave2M.uniforms.skin.value=1;const wave2=mesh(wg0,wave2M);wave2.renderOrder=4;wave.renderOrder=5;
 // A closed low rolling rim bridges the flame skins. Its cross section stays visible even on the near
 // side, at the grazing angle where a single leaning sheet would reduce to a paper-thin line.
 const rimGeo=(()=>{const N=216,K=12,p=[],uv=[],ix=[];for(let i=0;i<=N;i++)for(let k=0;k<=K;k++){p.push(0,0,0);uv.push(i/N,k/K);if(i<N&&k<K){let a=i*(K+1)+k,b=a+K+1;ix.push(a,b,a+1,a+1,b,b+1)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.boundingSphere=new T.Sphere(V(),9);return g})();
 const rimM=sh(`uniform float tm,rr,rise;varying vec2 st;varying vec3 w;void main(){st=uv;float a=uv.x*6.283185,v=uv.y*6.283185,sec=.5+.5*cos(a*7.+sin(a*11.-tm)*.52);
 float q=.814*rr+(.11+.082*sec)*cos(v)*rise+rr*.017*sin(a*8.+.87*(.5+.5*sin(v)));
 vec3 p=vec3(cos(a)*q,.033+rise*((.104+.056*sec)*(1.+sin(v))+.024*sin(a*13.+tm*3.)),sin(a)*q);p.y=max(.014,p.y);w=p;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
 `uniform float tm,rise;varying vec2 st;varying vec3 w;`+approvedFire+`void main(){float a=st.x*6.283185,v=st.y*6.283185;vec2 d=vec2(cos(a),sin(a));
 float m=fb(vec3(d*8.33,tm*-2.1+sin(v))),grain=fb(vec3(d*19.+m,cos(v)*2.2-tm*4.23));float crest=.5+.5*sin(v);
 float roll=.5+.5*sin(a*19.-tm*4.6+m*7.2+v*1.59);float heat=.16+.26*m+.22*crest+.10*grain+.11*roll;
 gl_FragColor=vec4(fire(heat),rise*(.72+.26*grain));`+FEND+'}',{rr:{value:0},rise:{value:0}},{transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true});
 const rim=mesh(rimGeo,rimM);rim.name='Sống sóng lửa sát đất';rim.frustumCulled=false;rim.renderOrder=4;
 wave.name='Mặt sóng lửa liền, hở tâm';wave2.name='Mặt sau của vành lửa';waveM.forceSinglePass=wave2M.forceSinglePass=true;
 function drawWind(t){tm.value=t;wind.visible=fibres.visible=t>=.218&&t<.996;fireCurls.visible=t>=.4&&t<.993;
  const u=cl((t-.85)/.31),radius=mix(.91,6.25,1-(1-u)**2.25)/.939,rise=pulse(.845,.913,1.10,1.42,t),fade=rise*(1-.12*sm(1.02,1.20,t));
  rim.visible=wave.visible=wave2.visible=fade>.001;rim.rotation.y=.095+.29*sm(.85,1.29,t);rimM.uniforms.rr.value=radius;rimM.uniforms.rise.value=fade;wave.position.set(0,.030,0);wave2.position.copy(wave.position);
  wave.scale.set(radius,.84*rise,radius);wave2.scale.set(radius*.955,.69*rise,radius*.955);
  wave.rotation.y=.095+.29*sm(.85,1.29,t);wave2.rotation.y=.13+.338*sm(.85,1.34,t);waveM.uniforms.fade.value=fade;wave2M.uniforms.fade.value=fade*.65;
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
 // Settling sediment follows broken pinwheel furrows, with a real trailing scattering of loose leaves.
 const floorMat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{tm:{value:0}},vertexShader:'varying vec2 U;void main(){U=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform float tm;varying vec2 U;`+noise+`void main(){vec2 p=U*6.7;float r=length(p),az=atan(p.y,p.x);float n=fb(vec3(p*.93,6.2));float grain=noise3(vec3(p*19.,2.));float spin=az*5.+5.6*log(.50+r)+n*3.4;
 float furrow=pow(max(0.,cos(spin)),13.)*(.44+.56*grain);float bank=pow(max(0.,cos(spin-.35)),9.)*(.34+.66*n);
 float early=smoothstep(.02,.21,tm)*(1.-smoothstep(.76,.89,tm));float scorch=smoothstep(.862,.99,tm)*(1.-smoothstep(1.52,2.51,tm));float travel=mix(.77,6.15,smoothstep(.85,1.15,tm));
 float mask=smoothstep(.38,1.10,r)*(1.-smoothstep(5.23,6.25,r))*smoothstep(.30,.61,n);
 float ash=(furrow+bank*.47)*mask*(early*.29+scorch*smoothstep(r-.18,r+.20,travel));float freshly=exp(-pow((travel-r)/.39,2.))*scorch*mask;
 vec3 c=mix(vec3(.031,.029,.025),vec3(.21,.177,.105),bank)*(1.+.27*grain)+vec3(.83,.17,.016)*freshly;
 gl_FragColor=vec4(c,ash*.83);`+end+'}'});
 const floor=mesh(new T.PlaneGeometry(13.4,13.4),floorMat);floor.rotation.x=-pi/2;floor.position.y=.014;floor.renderOrder=1;
 const dustN=440,sp=new Float32Array(dustN*3),dt=new Float32Array(dustN*3),dg=new T.BufferGeometry();dg.setAttribute('position',new T.BufferAttribute(sp,3).setUsage(T.DynamicDrawUsage));dg.setAttribute('grain',new T.BufferAttribute(dt,3).setUsage(T.DynamicDrawUsage));dg.boundingSphere=new T.Sphere(V(),13);
 const dmat=new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:`attribute vec3 grain;varying float A,H;void main(){A=grain.y;H=grain.z;vec4 v=modelViewMatrix*vec4(position,1.);gl_PointSize=clamp(grain.x*900./max(-v.z,2.),1.,80.);gl_Position=projectionMatrix*v;}`,fragmentShader:`varying float A,H;void main(){vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p);if(r>1.)discard;float a=exp(-4.8*r)*(1.-smoothstep(.45,1.,r));vec3 c=mix(vec3(.28,.26,.185),vec3(2.8,.39,.042),H);gl_FragColor=vec4(c,A*a);`+end+'}'});
 const dust=new T.Points(dg,dmat);E.add(dust);dust.renderOrder=4;dust.frustumCulled=false;
 const bits=Array.from({length:dustN},(_,i)=>({a:ran(0,TA),r:ran(.45,5.75),s:ran(.1,1),h:ran(.04,1),g:ran(.025,.095),j:i%9,v:ran(.12,1),age:rnd()}));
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
  drawWind(t);leavesAt(t);dustAt(t);floor.visible=t>.005&&t<2.52;floorMat.uniforms.tm.value=t;
 },dispose(){scene.onBeforeRender=before;scene.onAfterRender=after;for(const [l,v] of saved)l.intensity=v;saved.length=0;
   for(const a of [E,fan]){a.removeFromParent();a.traverse(o=>{if(o.geometry)owned.add(o.geometry);for(const m of [].concat(o.material||[]))owned.add(m);if(o.isLight||o.isInstancedMesh)owned.add(o)})}for(const x of owned)x?.dispose?.();
   enemies.forEach((e,i)=>{e.root.position.copy(bases[i]);e.root.quaternion.copy(facings[i]);e.pose()});caster.pose();
  }};
}
