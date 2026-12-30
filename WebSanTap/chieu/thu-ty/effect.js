// Thu Ty | twelve closed filaments; times in seconds, dimensions in arena units (1.25/m).
// Linear-light palette from #FFE9A8 / #C9A227; neutral HDR is reserved for the incision.
export const meta={id:'thu-ty',ten:'Thu Ty',nguoi:'Thẩm Vô Phong',he:'Kim',loai:'Chiêu E',giay:3,tha:1.12,bo:'don',moTa:'Khi hai ngón tay khép lại, mười hai sợi kim ty bỏ lại trong không khí cùng kéo về một điểm.',nhip:[[0,'Tơ treo'],[.50,'Khép ấn'],[.70,'Căng dây'],[.78,'Thu ty'],[.95,'Cắt trễ'],[1.13,'Chỉ đứt'],[1.55,'Bụi kim rơi']]};
export function createEffect({THREE:T,scene,renderer,camera,caster,enemies,seed,rng}){
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),pi=Math.PI,TA=2*pi,sat=x=>Math.max(0,Math.min(1,x)),mix=(a,b,k)=>a+(b-a)*k,S=(a,b,x)=>{let k=sat((x-a)/(b-a));return k*k*(3-2*k)},r=rng(seed);
 const E=new T.Group();E.name='Thu Ty | kim tuyến';scene.add(E); const target=enemies[0],up=V(0,1,0),C=V(),back=V(0,0,1);
 const N=12,J=24,K=8,eye=V(),camDir=V(),buf=new T.Vector2(),DEP=V();
  // geometry is built in three banks, four individual suspended chords each.
 const strands=[],sendingHand=caster.worldHead();
 for(let i=0;i<N;i++){
  let g=Math.floor(i/4),j=i%4,q=j/3;
  const corners=[V(-3.52,0,-2.03),V(3.08,0,-2.39),V(.62,0,3.11)],l=corners[g],n=corners[(g+1)%3];
  let d=n.clone().sub(l).normalize(),cross=V(-d.z,0,d.x);
  let a=l.clone().lerp(n,.020+.54*q).addScaledVector(cross,-.19*Math.sin(j+g));
  let b=l.clone().lerp(n,.47+.511*q).addScaledVector(cross,-.66+.29*q+.09*Math.cos(g+j));
  a.y=.35+.55*(g===1?1-q:q)+.18*g;b.y=2.87+1.38*(g===1?1-q:q)+.08*Math.cos(i);
  if(a.distanceToSquared(sendingHand)>b.distanceToSquared(sendingHand)){let c=b;b=a;a=c;}
  strands.push({a,b,g,j,i,bias:.75+.35*r(),sag:.40+.25*r(),phase:r()*TA,co:cross});
 }
 const uniforms={t:{value:0}};
 // A thin wire is a closed eight-sided cross-section, not a screen-facing card.
 const endings='\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
 const meshVS=`attribute float indexOfLine;varying vec2 p;varying vec3 w;varying float lid;
 void main(){p=uv;lid=floor(indexOfLine+.5);vec4 a=modelMatrix*vec4(position,1.);w=a.xyz;gl_Position=projectionMatrix*viewMatrix*a;}`;
 const shade=(fs,more={})=>new T.ShaderMaterial({uniforms,vertexShader:meshVS,fragmentShader:'uniform float t; varying vec2 p; varying vec3 w; varying float lid;\n'+fs+'\n',side:T.DoubleSide,...more});
 const silkMaterial=shade(`void main(){
 float i=floor(lid+.5),u=p.x,edge=pow(sin(3.14159*u),.26),g=smoothstep(.5,.7,t),k=smoothstep(.5+.108*u,.565+.125*u,t);
 float clock=t-clamp(t-.70,0.,.08),wave=fract(clock*(.75+.14*mod(i,3.))+.293*i);
 float f=exp(-pow((u-wave)/.036,2.))*(.28+.72*step(.5,fract(i*.683+t*.24)));
 float head=exp(-pow((t-.525-.12*u)/.023,2.));
 vec3 rawN=cross(dFdx(w),dFdy(w));vec3 nr=rawN*inversesqrt(max(1e-16,dot(rawN,rawN))),viewDir=normalize(cameraPosition-w);
 float face=clamp(abs(dot(nr,normalize(vec3(-.34,.83,.41)))),0.,1.);
 float line=(.25+.75*face)*(.89+.11*sin(u*53.+i+4.*p.y));
 vec3 dark=vec3(.584,.361,.020),body=vec3(1.,.816,.393);
 float braid=.79+.21*pow(.5+.5*sin(p.y*12.56637+u*117.+i),2.); vec3 c=mix(dark,body,.30+.50*line)*braid*(.68+.5*face)+vec3(.60,.44,.13)*pow(max(0.,dot(reflect(-normalize(vec3(-.7,.9,.3)),nr),viewDir)),9.);
 float gliss=.76+.24*pow(.5+.5*cos(13.5*u-8.8*clock+1.7*i),2.);c*=gliss;float dim=1.-.43*smoothstep(.70,.775,t)*(1.-smoothstep(.81,.88,t));
 c=(c*(.08+.92*k)*dim+body*(.93+.85*k)*f+vec3(.60,.46,.18)*head)*(.42+.58*edge);
 gl_FragColor=vec4(c,1.); ${endings}}`);
 const knives=shade(`void main(){
 float i=floor(lid+.5),age=t-.95-.08*i/11.;
 float sep=smoothstep(.11+.024*fract(i*.743),.32,age);
 if(min(abs(p.x-(.34+.07*sin(i))),abs(p.x-(.66+.08*cos(i))))<sep*.088) discard;
 vec3 rawN=cross(dFdx(w),dFdy(w));vec3 nr=rawN*inversesqrt(max(1e-16,dot(rawN,rawN))),viewDir=normalize(cameraPosition-w);
 float l=.5+.5*abs(dot(nr,normalize(vec3(-.26,.91,.33))));float ink=pow(abs(sin(p.y*3.14159+.8)),1.6);
 float burn=1.-smoothstep(.025,.23,age);
 vec3 body=mix(vec3(.39,.226,.022),vec3(1.55,1.05,.29),l*.66);
 float principal=mod(i,4.)<.2?1.:.30;
 float core=pow(.5+.5*cos((p.y-.205)*6.28318),9.)*(.5+.5*principal);
 float flank=exp(-pow((fract(2.*p.y+.17)-.50)/.117,2.))*(.30+.42*sin(3.14159*p.x));body*=1.-flank;
 vec3 col=mix(body,vec3(6.0),core*burn*.96)+vec3(.20,.136,.035)*ink;
 gl_FragColor=vec4(col*(.44+.56*burn),1.); ${endings}}`);
 function tableTube(n,steps,sides,mat){
  let cols=sides+1,total=n*(steps+1)*cols,p=new Float32Array(total*3),uv=new Float32Array(total*2),id=new Float32Array(total),idx=[];
  for(let i=0,k=0;i<n;i++)for(let j=0;j<=steps;j++)for(let s=0;s<=sides;s++,k++){
    id[k]=i;uv[k*2]=j/steps;uv[k*2+1]=s/sides;
    if(j<steps&&s<sides)idx.push(k,k+cols,k+1,k+cols,k+cols+1,k+1);
  }
  let g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setAttribute('indexOfLine',new T.BufferAttribute(id,1));g.setIndex(idx);let o=new T.Mesh(g,mat);E.add(o);o.frustumCulled=false;o.material.side=T.DoubleSide;
  return {o,g,p,cols,steps,sides,ringLut:[]};
 }
 const thread=tableTube(N,J,K,silkMaterial), blades=tableTube(N,16,8,knives);
 const a1=V(),a2=V(),P=V(),D=V(),Su=V(),Sv=V();
 function pt(h,u,t,o){
  const g=S(.50,.70,t),c=S(.78,.90,t),s=c*c*(3-2*c),sg=h.sag*(1-g),w=Math.sin(pi*u);
  o.lerpVectors(h.a,h.b,u);o.y-=sg*w;o.addScaledVector(h.co,(.12*Math.sin(u*4+h.phase)*(1-g)+.013*Math.sin(u*11+5*h.i+37*t)*g)*w);
  o.lerp(C,s);o.addScaledVector(h.co,.44*Math.sin(pi*s)*(u-.48));o.y+=.115*Math.sin(pi*s)*Math.sin(pi*u+.27*h.i);return o;
 }
 const slit=[];
 for(let i=0;i<N;i++){
  let theta=[-17,38,119,12,146,73,-39,98,29,166,63,132][i]*pi/180,yaw=[.05,-.43,.48,-.76,.64,1.16,-1.02,-.75,.97,-.47,1.29,.13][i];
  let d=V(Math.cos(theta)*Math.cos(yaw),Math.sin(theta),Math.cos(theta)*Math.sin(yaw)).normalize();
  slit.push({d,off:V((r()-.5)*.49,(r()-.5)*.43,(r()-.5)*.49),length:i<3?3.125-i*.12:1.54+r()*.92,radius:i<3?.095:.038+r()*.024,delay:.08*i/11,birth:.95+.08*i/11});
 }
 function ring(tab,i,j,p,d,rad,flat,twist=0){
  Su.crossVectors(d,Math.abs(d.y)>.88?back:up).normalize();Sv.crossVectors(d,Su).normalize();
  let circle=tab.ringLut[i];if(!circle){circle=new Float32Array((tab.sides+1)*2);for(let q=0;q<=tab.sides;q++){let a=TA*q/tab.sides+twist;circle[2*q]=Math.cos(a);circle[2*q+1]=Math.sin(a);}tab.ringLut[i]=circle;}
  for(let k=0;k<=tab.sides;k++){let cs=circle[k*2]*rad,ss=circle[k*2+1]*rad*flat,n=((i*(tab.steps+1)+j)*tab.cols+k)*3;tab.p[n]=p.x+Su.x*cs+Sv.x*ss;tab.p[n+1]=p.y+Su.y*cs+Sv.y*ss;tab.p[n+2]=p.z+Su.z*cs+Sv.z*ss;}
 }
 // Ruled silk membranes occupy the narrow swept distance, never the empty center of a halo.
 const TW=5,MW=15,trail=(()=>{let total=N*(MW+1)*(TW+1),p=new Float32Array(total*3),uv=new Float32Array(total*2),id=new Float32Array(total),idx=[];
  for(let i=0,k=0;i<N;i++)for(let j=0;j<=MW;j++)for(let d=0;d<=TW;d++,k++){id[k]=i;uv[k*2]=j/MW;uv[k*2+1]=d/TW;if(d<TW&&j<MW)idx.push(k,k+TW+1,k+1,k+TW+1,k+TW+2,k+1);}
  let g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setAttribute('indexOfLine',new T.BufferAttribute(id,1));g.setIndex(idx);
  let m=shade(`void main(){float i=floor(lid+.5);float rim=pow(1.-p.y,1.65),edge=pow(max(0.,sin(3.14159*p.x)),.5),fine=pow(.5+.5*cos(p.y*22.+p.x*3.+i*.8),5.); float a=smoothstep(.777,.806,t)*(1.-smoothstep(.85,.919,t));gl_FragColor=vec4(vec3(.72,.48,.10),a*edge*rim*(.11+.18*fine));${endings}}`,{transparent:true,depthWrite:false,blending:T.AdditiveBlending,forceSinglePass:true});
  let o=new T.Mesh(g,m);o.frustumCulled=false;o.renderOrder=2;E.add(o);return {p,g,o};})();
 function membranes(t){trail.o.visible=t>.777&&t<.919;if(!trail.o.visible)return;
  for(let h of strands)for(let j=0;j<=MW;j++)for(let d=0;d<=TW;d++){
   pt(h,j/MW,t-.049*d/TW,P);let k=(h.i*(MW+1)*(TW+1)+j*(TW+1)+d)*3;trail.p[k]=P.x;trail.p[k+1]=P.y;trail.p[k+2]=P.z;
  }trail.g.attributes.position.needsUpdate=true;
 }
 const lantern=new T.PointLight(0xffe1a0,0,7,2);E.add(lantern);
 const fingerLight=new T.PointLight(0xffdf93,0,2,2);E.add(fingerLight);
 // The tension darkens only this region of the arena: a soft floor contact shadow
 // and the withdrawal of our own warm fill. Never cover the camera or modify shared lights.
 const contactMat=new T.ShaderMaterial({uniforms,vertexShader:`varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform float t;varying vec2 q; void main(){
 float wind=smoothstep(.695,.793,t)*(1.-smoothstep(.93,.965,t));
 vec2 s=vec2(q.x+.19*q.y,q.y-.11*q.x);
 float sweep=exp(-2.8*(s.x*s.x+.78*s.y*s.y))*(1.-smoothstep(.62,.99,max(abs(q.x),abs(q.y))));
 float threads=.78+.14*exp(-pow((s.x+.46*s.y+.06)/.067,2.))+.08*exp(-pow((s.x-.54*s.y-.30)/.084,2.));
 gl_FragColor=vec4(.006,.006,.008,.56*wind*sweep*threads); ${endings}}`,
 transparent:true,depthWrite:false,side:T.FrontSide});
 const dusk=new T.Mesh(new T.PlaneGeometry(15,14),contactMat);dusk.position.y=.008;dusk.rotation.x=-pi/2;dusk.rotation.z=.16;dusk.renderOrder=0;E.add(dusk);
 thread.o.castShadow=true;
 const lamp=(t)=>{let strike=S(.915,.947,t);lantern.position.set(C.x-1.26*(1-strike),C.y+.88*(1-strike),C.z+mix(1.62,.43,strike));
 lantern.intensity=(3.4*S(.946,.988,t)*(1-S(.99,1.16,t)))+3.4*S(.50,.666,t)*(1-S(.679,.78,t));
 fingerLight.position.copy(caster.worldHand('T'));fingerLight.intensity=.46*S(.5,.63,t)*(1-S(.7,.83,t));
 if(t>.91){fingerLight.position.set(C.x+.12,.57,C.z+.28);fingerLight.intensity=1.85*S(.944,.989,t)*(1-S(1.007,1.21,t));}
 let k=S(.697,.793,t)*(1-S(.93,.965,t));dusk.visible=k>.001;
 };
 
// Practice jian: a narrow tapered diamond blade, brass collar and restrained guard.
// The right wrist stays low, leaving the target readable over the left shoulder.
 const sword=new T.Group(),seal=new T.Group();caster.j.tayP.add(sword);caster.j.tayT.add(seal);
 const steel=new T.MeshStandardMaterial({color:0x788691,metalness:.48,roughness:.29,flatShading:true}),
 brass=new T.MeshStandardMaterial({color:0xb39559,metalness:.53,roughness:.36}),
 handle=new T.MeshStandardMaterial({color:0x31312c,metalness:.13,roughness:.76}),
 skin=new T.MeshStandardMaterial({color:0x9eafb8,metalness:.11,roughness:.61});
 const swordObj=(g,m,p)=>{let o=new T.Mesh(g,m);o.castShadow=true;o.receiveShadow=true;(p||sword).add(o);return o;};
 let bladeGeo=new T.BufferGeometry(),bp=[],bi=[];for(const [y,w,h] of [[.09,.048,.021],[.21,.070,.022],[.86,.042,.014],[1.27,.029,.009],[1.47,.0008,.0006]])bp.push(-w,y,0,0,y,h,w,y,0,0,y,-h);
 for(let j=0;j<4;j++)for(let k=0;k<4;k++){let a=j*4+k,b=j*4+(k+1)%4;bi.push(a,a+4,b,b,a+4,b+4);}
 bladeGeo.setAttribute('position',new T.Float32BufferAttribute(bp,3));bladeGeo.setIndex(bi);bladeGeo.computeVertexNormals();steel.side=T.DoubleSide;swordObj(bladeGeo,steel);
 const grip=swordObj(new T.CylinderGeometry(.036,.032,.27,10),handle);grip.position.y=-.035;
 const guard=swordObj(new T.OctahedronGeometry(1),brass);guard.scale.set(.165,.054,.058);guard.position.y=.108;
 const pommel=swordObj(new T.OctahedronGeometry(1),brass);pommel.scale.set(.05,.064,.04);pommel.position.y=-.198;
 let fingers=[];for(let i=0;i<2;i++){let g=new T.Group();seal.add(g);const b=swordObj(new T.CapsuleGeometry(.023,.115-.012*i,4,8),skin,g);b.position.y=.060-i*.005;fingers.push(g);}
 const sealQ=new T.Quaternion(),goalQ=new T.Quaternion().setFromEuler(new T.Euler(-.17,.10,.10));
 function handDetail(t){let gather=S(.49,.69,t)*(1-S(1.18,1.78,t)),pinch=S(.50,.704,t)*(1-S(1.13,1.60,t));
  sword.rotation.set(-1.58+.16*gather,.19,.02-.08*gather);
  caster.j.tayT.getWorldQuaternion(sealQ);seal.quaternion.copy(sealQ.invert().multiply(goalQ));seal.position.set(0,-.046,0);
  for(let i=0;i<2;i++){let k=i?1:-1;fingers[i].position.set(k*(.031-.011*pinch),.047,0);fingers[i].rotation.z=k*(-.27+.239*pinch);}
 }

// Ground scars have a dark cut and a single light lip; never a luminous circular decal.
 const scarShape=(()=>{let g=new T.BufferGeometry(),y=.010,p=[],color=[],idx=[];
 const dark=new T.Color(0x292419),gold=new T.Color(0xcfaa50),edge=new T.Color(0xf5dda0);
 let seeds=[];for(let i=0;i<4;i++){
  let a=[.29,-.82,-1.15,.62][i],len=[2.74,2.11,1.37,1.21][i],x=[.37,-.63,1.02,-.81][i],z=[.53,-.14,-.27,.76][i];seeds.push({x,z,a,len});
  for(let j=0;j<=12;j++){let q=j/12,rad=Math.sin(pi*q)**.78*.027*(i<3?1.35:.78),lung=Math.sin(pi*q)*.039*Math.sin(q*9.4+i),base=(q-.5)*len;for(let k=0;k<3;k++){
   let off=(k-1)*rad+lung;p.push(x+Math.cos(a)*base-Math.sin(a)*off,y+i*.0008,z+Math.sin(a)*base+Math.cos(a)*off);
   let co=k===0?dark:k===1?edge:gold;color.push(co.r,co.g,co.b);
   let n=i*39+j*3+k;if(k<2&&j<12)idx.push(n,n+1,n+3,n+3,n+1,n+4);
  }}
 }
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(color,3));g.setIndex(idx);
 let m=new T.ShaderMaterial({vertexShader:`varying vec3 col; varying vec3 pos;void main(){col=color;pos=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 col; varying vec3 pos;uniform float t; void main(){float d=length(pos.xz),age=t-.967-.033*d;
 float hot=smoothstep(0.,.047,age)*(1.-smoothstep(.04,.75+.14*sin(pos.x*3.+pos.z*2.),age));
 float a=smoothstep(0.,.029,age)*(1.-smoothstep(1.14,1.95,age));
 vec3 co=mix(vec3(.011,.008,.007),col*(1.03+.10*cos(pos.x*19.+pos.z*21.)),hot);gl_FragColor=vec4(co,a); ${endings}}`,uniforms,vertexColors:true,side:T.DoubleSide,forceSinglePass:true,transparent:true,depthWrite:false});
 let o=new T.Mesh(g,m);E.add(o);o.renderOrder=1;return o;})();
 // Fine motes are analytically located: the hanging dust pauses, and the late gold sand falls vertically.
 const dustN=276,dustSeed=Array.from({length:dustN},(_,i)=>({a:r(),b:r(),c:r(),d:r(),e:r(),h:r(),i})),
 dustPos=new Float32Array(dustN*3),dustProps=new Float32Array(dustN*4),dustG=new T.BufferGeometry();
 dustG.setAttribute('position',new T.BufferAttribute(dustPos,3).setUsage(T.DynamicDrawUsage));dustG.setAttribute('grain',new T.BufferAttribute(dustProps,4).setUsage(T.DynamicDrawUsage));
 const dustM=new T.ShaderMaterial({vertexShader:`attribute vec4 grain;varying vec4 G;void main(){G=grain;vec4 mv=modelViewMatrix*vec4(position,1.);
 gl_Position=projectionMatrix*mv;gl_PointSize=clamp(grain.x*1010./max(1.,-mv.z),1.,19.);}`,
 fragmentShader:`varying vec4 G;void main(){vec2 p=2.*gl_PointCoord-1.;float facet=abs(p.x)*.85+abs(p.y)*1.18;
 float core=1.-smoothstep(.28,.91,facet),a=core+.16*exp(-dot(p,p)*4.);
 vec3 col=mix(vec3(.37,.21,.021),vec3(1.48,.79,.141),G.z);
 gl_FragColor=vec4(col,a*G.y); ${endings}}`,depthWrite:false,transparent:true,blending:T.NormalBlending});
 const grainField=new T.Points(dustG,dustM);grainField.frustumCulled=false;grainField.renderOrder=4;E.add(grainField);
 function dust(t){
  scarShape.visible=t>.968&&t<2.96;let count=0;
  for(let h of dustSeed){
   let x,y,z,size,alpha;
   if(h.i<36){if(t>.945)continue;
    let clock=Math.min(t,.70),hue=.27+.73*S(.50,.69,t),c=S(.792,.91,t);
    x=(h.a-.5)*5.4+.05*Math.cos(h.e*TA+clock*.8);y=.55+2.92*h.b+.071*Math.sin(h.c*TA+clock*.9);z=(h.d-.5)*4.8+.04*Math.cos(h.b*TA+clock*.6);
    x=mix(x,C.x,c);z=mix(z,C.z,c);y=mix(y,C.y,c);size=.021+h.e*.021;alpha=(.12+.33*h.h)*hue*(1-S(.83,.94,t));
   }else{let j=(h.i-36)%N,cut=slit[j],begin=cut.birth+.045+.23*h.d,age=t-begin;if(age<0||age>1.66)continue;
    let prog=(h.a-.5)*cut.length*.94,spread=.16+h.b*.24,raw=(1-h.h)*.34; 
    x=cut.off.x+cut.d.x*prog+spread*Math.sin(h.e*TA);z=.33+cut.off.z+cut.d.z*prog+spread*Math.cos(h.e*TA);
    y=1.88+cut.off.y+cut.d.y*prog+raw-(1.12+1.02*h.b)*age-(1.18+.48*h.c)*age*age;
    size=.021+.058*h.e**2;alpha=S(0,.095,age)*(1-S(.86,1.56,age))*(.54+.43*h.c)*S(.012,.19,y);if(y<.01)continue;
   }
   if(alpha<.006)continue;
   let dp=count*3,ap=count*4;dustPos[dp]=x;dustPos[dp+1]=y;dustPos[dp+2]=z;dustProps[ap]=size;dustProps[ap+1]=alpha;dustProps[ap+2]=h.c;count++;
  }
  grainField.visible=count>0;dustG.setDrawRange(0,count);dustG.attributes.position.needsUpdate=true;dustG.attributes.grain.needsUpdate=true;
 }

// Delicate bloom is anisotropic: softness across each stroke only, no billboard globe.
 function sleeve(tab,isCut){
  const steps=tab.steps,cols=2,p=new Float32Array(N*(steps+1)*6),uv=new Float32Array(N*(steps+1)*4),ids=new Float32Array(N*(steps+1)*2),idx=[];
  for(let i=0,k=0;i<N;i++)for(let j=0;j<=steps;j++)for(let d=0;d<2;d++,k++){uv[k*2]=j/steps;uv[k*2+1]=d;ids[k]=i;if(j<steps&&!d)idx.push(k,k+1,k+2,k+2,k+1,k+3);}
  let g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setAttribute('indexOfLine',new T.BufferAttribute(ids,1));g.setIndex(idx);
  let m=shade(`void main(){float i=floor(lid+.5),d=abs(2.*p.y-1.),u=p.x,along=pow(max(0.,sin(3.14159*u)),.52);
  float a,falloff=exp(-5.*d*d)*(1.-smoothstep(.71,1.,d));
  ${isCut?`float age=t-.95-.08*i/11.;float k=smoothstep(-.008,.037,age)*(1.-smoothstep(.10,.29,age));
  float sep=smoothstep(.11+.024*fract(i*.743),.32,age);
  if(min(abs(p.x-(.34+.07*sin(i))),abs(p.x-(.66+.08*cos(i))))<sep*.088)discard;
  a=.39*k*(i<3.?1.:.59);`:`float g=smoothstep(.5+.101*u,.595+.11*u,t);
  float clock=t-clamp(t-.70,0.,.08);float mot=exp(-pow((u-fract(clock*(.75+.14*mod(i,3.))+.293*i))/.040,2.));
  a=(.018+.12*g+.34*mot)*(.65+.35*pow(sin(3.14159*u),.3))*(1.-smoothstep(.885,.917,t));`}
  gl_FragColor=vec4(vec3(1.32,.94,.28),falloff*along*a); ${endings}}`,{transparent:true,depthWrite:false,blending:T.AdditiveBlending,forceSinglePass:true});
  let o=new T.Mesh(g,m);o.frustumCulled=false;o.renderOrder=3;E.add(o);return {o,g,p,tab,isCut,steps};}
 const threadSleeve=sleeve(thread,false),cutSleeve=sleeve(blades,true);
 const haloP=V(),haloD=V(),haloSide=V(),haloV=V(),X0=V(),X1=V();
 function centerOf(tab,i,j,out){let k=(i*(tab.steps+1)+j)*tab.cols*3,opp=(tab.sides>>1)*3;out.set((tab.p[k]+tab.p[k+opp])*.5,(tab.p[k+1]+tab.p[k+opp+1])*.5,(tab.p[k+2]+tab.p[k+opp+2])*.5);return out;}
 function traceSleeve(s,t){
  let tab=s.tab;s.o.visible=tab.o.visible;if(!s.o.visible)return;
  for(let i=0;i<N;i++){let h=slit[i],age=t-h.birth;
   for(let j=0;j<=s.steps;j++){let u=j/s.steps;centerOf(tab,i,j,haloP);
    centerOf(tab,i,Math.max(0,j-1),X0);centerOf(tab,i,Math.min(s.steps,j+1),X1);haloD.subVectors(X1,X0);haloV.subVectors(camera.position,haloP);
    haloSide.crossVectors(haloD,haloV).normalize();
    let w=s.isCut?h.radius*(i<3?3.2:2.7)*Math.sin(pi*u)**.84*S(-.008,.037,age)*(1-S(.12,.35,age)):(.057+.047*S(.51,.68,t))*(.46+.54*Math.sin(pi*u)**.35)*(1-S(.88,.917,t));
    for(let d=0;d<2;d++){let k=((i*(s.steps+1)+j)*2+d)*3,sg=d?1:-1;s.p[k]=haloP.x+w*sg*haloSide.x;s.p[k+1]=haloP.y+w*sg*haloSide.y;s.p[k+2]=haloP.z+w*sg*haloSide.z;}
   }
  }s.g.attributes.position.needsUpdate=true;
 }

const knot=new T.Mesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:new T.Color(0xffe9a8).multiplyScalar(1.30)}));
 E.add(knot);knot.name='Mắt gút trước nhát cắt';knot.rotation.z=-.46;
 function lockKnot(t){let k=S(.86,.901,t)*(1-S(.95,.983,t));knot.visible=k>.003;if(knot.visible){knot.position.copy(C).addScaledVector(back,.36);knot.scale.set(.032*k,.083*k,.029*k);}}

function poses(t){
  let k=S(.493,.69,t)*(1-S(1.22,1.82,t)),cl=S(.67,.82,t)*(1-S(1.18,1.60,t)),hit=S(.95,1.04,t)*(1-S(1.08,1.69,t)),drop=S(.96,1.15,t)*(1-S(1.32,1.85,t));
  caster.pose({vaiT:[-.7-.78*k,.20-.24*k,-.13*k],khuyuT:.12+1.02*k,vaiP:[-.13,.40+.2*k,.4],khuyuP:.16,van:-.19*k,cui:-.037*k,cuiDau:.09*k,nghieng:.025*cl});
  let notice=S(.62,.74,t)*(1-S(.83,.90,t)),brace=S(.78,.89,t)*(1-S(.91,.96,t));
  target.pose({cuiDau:.11*notice-.035*brace,cui:-.45*hit+.025*brace,nghieng:-.12*hit,vaiP:[-.15+.33*hit,.15+.32*hit],vaiT:[-.14-.32*hit,.14+.3*hit],y:-.12*drop,duiP:-.3*drop,goiP:.58*drop,duiT:-.18*drop,goiT:.44*drop});C.copy(target.worldChest());
 }
 function update(t){poses(t);uniforms.t.value=t;lamp(t);membranes(t);handDetail(t);dust(t);lockKnot(t);
  let ww=S(.50,.70,t);camera.getWorldPosition(eye);camera.getWorldDirection(camDir);const H=renderer?.getDrawingBufferSize?renderer.getDrawingBufferSize(buf).y:720;const depthToWide=3.90*Math.tan(camera.fov*pi/360)/Math.max(1,H);thread.o.visible=t<.917;
  if(thread.o.visible)for(const h of strands)for(let j=0;j<=J;j++){let u=j/J;pt(h,u,t,P);pt(h,Math.max(0,u-.015),t,a1);pt(h,Math.min(1,u+.015),t,a2);D.subVectors(a2,a1).normalize();if(D.lengthSq()<.1)D.subVectors(h.b,h.a).normalize();
   const phys=.019+.012*ww,ideal=DEP.subVectors(P,eye).dot(camDir)*depthToWide;
   const rr=mix(phys,Math.max(.016,Math.min(.048,ideal)),ww); // 3–4 px cylindrical core at the audited 720p game distances; never expands without limit at remote zoom.
   ring(thread,h.i,j,P,D,rr*(.18+.82*Math.sin(pi*u)**.21)*(1-S(.872,.919,t)),.94,h.phase);}
  thread.g.attributes.position.needsUpdate=true;blades.o.visible=t>=.95&&t<1.46;
  if(blades.o.visible)for(let i=0;i<N;i++){let h=slit[i],age=t-h.birth,k=S(-.008,.037,age),fade=1-S(.095,.41,age),spread=k*(1+.052*S(.04,.24,age)),L=h.length*spread,rad=h.radius*k*fade;
   for(let j=0;j<=blades.steps;j++){let u=j/blades.steps;P.copy(C).addScaledVector(back,.34).add(h.off).addScaledVector(h.d,((u-.5)*L+(i%2?1:-1)*.34*S(.03,.39,age))*(1-.38*S(.09,.38,age)));// Taut cuts relax to separated, sagging lengths of spun metal; not a star simply fading out.
    const recoil=S(.125+.014*Math.sin(i),.345,age),g1=.34+.07*Math.sin(i),g2=.66+.08*Math.cos(i);
    const piece=u<g1?-1:u>g2?1:0,lo=piece<0?0:piece>0?g2:g1,hi=piece<0?g1:piece>0?1:g2,phase=sat((u-lo)/(hi-lo));
    P.addScaledVector(h.d,piece*.26*recoil);
    P.y-=recoil*(.09+.23*Math.sin(pi*phase))*(.70+.52*Math.cos(1.7*i)**2);
    P.x+=recoil*.052*Math.sin(pi*phase*1.5+i);
    ring(blades,i,j,P,h.d,rad*Math.pow(Math.sin(pi*u),1.85),.64,h.delay*15);}
  }blades.g.attributes.position.needsUpdate=true;traceSleeve(threadSleeve,t);traceSleeve(cutSleeve,t);
 }
 return {update,dispose(){
  // Includes equipment parented outside E, and shared geometry/material only once.
  const owned=new Set();for(const node of [sword,seal,E]){node.traverse(o=>{if(o.geometry)owned.add(o.geometry);if(o.isLight)owned.add(o);for(const m of [].concat(o.material||[]))owned.add(m);});node.removeFromParent();}
  for(const item of owned)item.dispose?.();caster.pose();target.pose();
 }};
}
