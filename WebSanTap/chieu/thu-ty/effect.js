// THU TY · remake Kim. Twenty-four real gold wires, woven silk planes and twelve solid crescent blades.
// All motion is indexed by absolute seconds; the main shape never faces or moves the camera.
export const meta={id:'thu-ty',ten:'Thu Ty',nguoi:'Thẩm Vô Phong',he:'Kim',loai:'Chiêu E',giay:3,tha:1.12,bo:'don',moTa:'Hai ngón tay thu về hai mươi bốn sợi kim ty treo sẵn, lưới giống đàn hạc cầu khép như sen rồi bung mười hai lưỡi vàng.',nhip:[[0,'Lưới kim ty'],[.5,'Khép ấn'],[.7,'Lặng'],[.78,'Thu tơ'],[.95,'Cắt trễ'],[1.23,'Chỉ đứt'],[1.5,'Bụi vàng']]};
export function createEffect({THREE:T,scene,renderer,camera,caster,enemies,seed,rng}){
 const G=new T.Group();G.name='Thu Ty · Kim tuyến';scene.add(G);const target=enemies[0],C=new T.Vector3();
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),rnd=rng(seed^0x5d723),tau=2*Math.PI,pi=Math.PI,R=(a,b)=>a+(b-a)*rnd(),sat=x=>Math.max(0,Math.min(1,x)),mix=(a,b,u)=>a+(b-a)*u,S=(a,b,x)=>{let q=sat((x-a)/(b-a));return q*q*(3-2*q)},P=(x,c,w)=>Math.exp(-Math.pow((x-c)/w,2));
 const END=`\n#include <tonemapping_fragment>
 #include <colorspace_fragment>\n`;
 const U={t:{value:0},center:{value:C}};
 const colors={dark:new T.Color(0x8b6936),body:new T.Color(0xddbd73),ivory:new T.Color(0xfcfaf2),light:new T.Color(0xffe9a8),shadow:new T.Color(0x47351b)};
 const GLVS=`attribute float strand;varying vec2 v;varying vec3 W;varying float id;
 void main(){id=floor(strand+.5);v=uv;vec4 p=modelMatrix*vec4(position,1.);W=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`;
 const built=(fs,params={})=>new T.ShaderMaterial({vertexShader:GLVS,fragmentShader:`uniform float t;uniform vec3 center;varying vec2 v;varying vec3 W;varying float id;
  vec3 nor(){vec3 n=cross(dFdx(W),dFdy(W));return normalize(n+vec3(.000001,.000001,.000001));}
  float streak(float a,float width){return exp(-pow(a/max(.0001,width),2.));}
  vec3 dark=vec3(.258,.142,.036),body=vec3(.724,.509,.171),ivory=vec3(.974,.956,.888),light=vec3(1.,.815,.393),shadow=vec3(.063,.035,.010);
  `+fs,uniforms:U,side:T.DoubleSide,forceSinglePass:true,...params});
 // Wire material is dark on its unlit side, satin gold on its rounded lit surface.
 const wireM=built(`void main(){
 float n=floor(id+.5),u=v.x,layer=step(11.5,n),g=smoothstep(.5,.70,t);
 float hush=smoothstep(.666,.735,t)*(1.-smoothstep(.785,.833,t)),tension=smoothstep(.78,.9,t);
 vec3 normal=nor(),eye=normalize(cameraPosition-W),L=normalize(vec3(-.64,.72,.31));float lit=.20+.80*abs(dot(normal,L)),h=abs(dot(normal,normalize(eye+L))),spec=pow(h,16.);
 float braid=.87+.13*sin(v.y*12.566+u*118.+n*2.37),edge=pow(max(0.,sin(3.1415926*u)),.22);
 float frozen=t-clamp(t-.70,0.,.08);
 float speed=fract(n*.299+frozen*.97),shift=v.x-speed;
 float flow=streak(shift,.055)+.55*streak(v.x-fract(speed+.54),.038);
 float gather=streak(v.x-clamp((t-.47)/.24,0.,1.),.15)*smoothstep(.46,.53,t)*(1.-smoothstep(.68,.73,t));
 vec3 c=mix(dark,body,lit*(.6+.30*g))*braid*mix(.88,1.12,edge);
 c+=light*(.30*spec+.33*flow*(1.-hush)+.74*gather+.23*g);
 c*=mix(1.,.67,layer)*(1.-.57*hush+.16*tension);
 gl_FragColor=vec4(c,1.); ${END}}`,{side:T.FrontSide});
 // Gold veil is woven between taut adjacent spans, thin enough that the target never becomes a glowing ball.
 const silkM=built(`void main(){float i=floor(id+.5),layer=step(11.5,i),u=v.x,z=v.y,g=smoothstep(.50,.69,t),hush=smoothstep(.665,.74,t)*(1.-smoothstep(.786,.83,t)),closing=smoothstep(.78,.9,t);
 float edge=pow(max(0.,sin(u*3.1415926)),.65),span=pow(max(0.,sin(z*3.1415926)),.68);
 vec3 N=nor(),D=normalize(cameraPosition-W);float lit=.25+.75*abs(dot(N,normalize(vec3(-.62,.76,.28)))),fres=pow(1.-abs(dot(N,D)),2.);
 float bend=.08*sin(u*10.+i*.74)+.04*sin(u*21.5-i*.62);
 float rib=sin((z+bend)*41.+u*8.-i*1.7),warp=pow(.5+.5*cos(u*126.+z*13.+i),7.),fil=pow(.5+.5*rib,5.);
 float detail=.80+.16*sin(z*17.-u*8.+i*3.7);
 float mask=(.39+.37*fil+.14*warp+.19*fres)*edge*span;
 float alpha=(.21+.15*g+.115*closing)*(1.-.54*hush)*mask*(1.-.46*layer)*(1.-smoothstep(.865,.924,t));
 vec3 c=mix(dark*.76,body,.38+.58*lit)*detail+light*(.10*fil+.09*fres);
 gl_FragColor=vec4(c,alpha);${END}}`,{transparent:true,depthWrite:false,blending:T.NormalBlending});
 const cutM=built(`void main(){float i=floor(id+.5),age=t-.95-.075*i/11.;
 float burn=1.-smoothstep(.075,.26,age),u=v.x,face=v.y;float ribs=sin(face*6.283+u*12.+.24*sin(u*19.+i));
 vec3 normal=nor(),eye=normalize(cameraPosition-W),L=normalize(vec3(-.636,.736,.344));float lit=.35+.65*abs(dot(normal,L)),spec=pow(abs(dot(normal,normalize(eye+L))),9.);
 float phi=face*6.2831853,transverse=cos(phi),under=sin(phi);
 float ridges=.91+.09*cos(25.*transverse+u*6.+sin(u*13.+i)*.80);
 float thread=streak(sin(transverse*19.+u*7.+.28*sin(u*19.+i)),.27)*.10;
 float rim=smoothstep(.72,1.,abs(transverse));
 vec3 c=mix(dark*.88,body,.46+.49*lit)*ridges;
 c+=body*(.11*thread+.13*spec);
 // A narrow ivory band and a darker brass hem mark each broad cutting pane, rather than a pale solid slab.
 float core=streak(transverse-.18,.19)*pow(max(0.,sin(u*3.1415926)),.42)*burn;
 c=mix(c,ivory*(1.15+.09*spec),core*.97);
 c=mix(c,dark*.77,rim*.49);
 float peak=streak(transverse-.18,.082)*pow(max(0.,sin(u*3.1415926)),.8)*(1.-smoothstep(.05,.14,age));
 c+=ivory*.53*peak;
 float broken=smoothstep(.135+.017*sin(i),.33,age),
 fault=min(abs(u-(.295+.051*sin(i))),abs(u-(.695+.044*cos(i*1.7))));
 if(fault<.038*broken)discard;
  gl_FragColor=vec4(c*(.59+.41*burn),1.);${END}}`,{side:T.FrontSide});
 const glowM=built(`void main(){float i=floor(id+.5),age=t-.95-.075*i/11.;float span=pow(max(0.,sin(v.x*3.1415926)),.42),w=abs(2.*v.y-1.);
 float fade=exp(-6.2*w*w)*(1.-smoothstep(.65,1.,w));float op=smoothstep(0.,.045,age)*(1.-smoothstep(.14,.31,age));
 gl_FragColor=vec4(vec3(1.,.74,.31),fade*span*op*.23);${END}}`,{transparent:true,depthWrite:false,blending:T.AdditiveBlending});
 const wireAuraM=built(`void main(){float i=floor(id+.5),u=v.x,w=abs(2.*v.y-1.),g=smoothstep(.50,.69,t),hush=smoothstep(.67,.74,t)*(1.-smoothstep(.785,.83,t));
 float flow=streak(u-fract(i*.299+(t-clamp(t-.7,0.,.08))*.97),.08),edge=pow(max(0.,sin(u*3.1415926)),.37);
 float a=(.115+.085*g+.10*flow)*(1.-.58*hush)*(1.-smoothstep(.875,.92,t));gl_FragColor=vec4(vec3(1.,.73,.29),edge*exp(-5.*w*w)*(1.-smoothstep(.66,1.,w))*a);${END}}`,{transparent:true,depthWrite:false,blending:T.AdditiveBlending});
 function strip(n,J,K,m,closed=false){
  let vtx=n*(J+1)*(K+1),p=new Float32Array(vtx*3),uv=new Float32Array(vtx*2),ids=new Float32Array(vtx),indices=[];
  const row=K+1;
  for(let i=0,k=0;i<n;i++)for(let j=0;j<=J;j++)for(let d=0;d<=K;d++,k++){uv[k*2]=j/J;uv[k*2+1]=d/K;ids[k]=i;if(j<J&&d<K)indices.push(k,k+1,k+row,k+1,k+row+1,k+row);}
  let g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setAttribute('strand',new T.BufferAttribute(ids,1));g.setIndex(indices);g.boundingSphere=new T.Sphere(V(0,2,0),10);
  let o=new T.Mesh(g,m);o.frustumCulled=false;G.add(o);return {o,g,p,J,K,row};
 }
 const wires=strip(24,44,10,wireM,true),veils=strip(24,34,9,silkM),wireAura=strip(24,44,1,wireAuraM);
 wires.o.name='Đàn hạc 24 sợi';wires.o.castShadow=true;veils.o.renderOrder=1;wireAura.o.renderOrder=3;
 const blades=strip(12,46,8,cutM,true),cutGlow=strip(12,46,1,glowM);blades.o.name='12 lưỡi liềm Kim';cutGlow.o.renderOrder=4;
 const defs=Array.from({length:24},(_,i)=>({i,layer:i>=12?1:0,a:(i%12)*tau/12+(i>=12?tau/24:0),phase:(i%12)*tau/12}));
 function anchor(def,u,t,out){
  const layer=def.layer,col=S(.78+.0045*Math.cos(def.phase*3),.900+.0025*Math.sin(def.phase*3),t),grow=S(.50,.70,t),quiet=S(.70,.78,t);
  const phi=def.a+(u-.5)*(layer?-1.35:1.10)*(1+.15*grow)+(layer?-1:1)*.48*col+.10*Math.sin(2*pi*u+def.phase)*(1-grow);
  const bow=Math.pow(Math.max(0,Math.sin(pi*u)),layer?.90:.86);
  let r=(layer?.76:1.04)+(layer?1.78:2.08)*bow;
  r*=1-.035*grow;let scale=Math.pow(1-col,.98);
  let low=-1.62,high=2.05,y=mix(low,high,u)+(layer?.14:-.05)*Math.sin(pi*u);
  y+=.20*(1-grow)*Math.sin(2*pi*u+def.phase*.71)*Math.sin(pi*u);
  // The two grains of silk roll into the chest, not simply shrink at a single point.
  let swirl=Math.sin(pi*col),theta=phi+swirl*(layer?-.62:.72)*Math.sin(pi*u);
  const rr=r*scale*(1+.18*swirl*Math.sin(pi*u))*(1-.10*swirl*Math.cos(tau*u+def.phase));
  const centerY=C.y,baseY=Math.max(.055,centerY+y*Math.pow(1-col,.88)+.56*swirl*Math.sin(tau*u)+.27*swirl*Math.sin(pi*u));
  return out.set(C.x+Math.cos(theta)*rr,baseY,C.z+Math.sin(theta)*rr);
 }
 const tmp=V(),L=V(),Q=V(),D=V(),N=V(),B=V(),A=V(),A2=V(),U0=V(0,1,0),Z=V(0,0,1),vs=V(),ww=new T.Vector2();
 function write(str,i,j,k,p){let at=((i*(str.J+1)+j)*str.row+k)*3;str.p[at]=p.x;str.p[at+1]=p.y;str.p[at+2]=p.z;}
 function ringBasis(tan,ref=U0){N.crossVectors(ref,tan);if(N.lengthSq()<.00001)N.crossVectors(Z,tan);N.normalize();B.crossVectors(tan,N).normalize();}
 function buildHarps(t){
  let live=t<.924;wires.o.visible=veils.o.visible=wireAura.o.visible=live;if(!live)return;
  const g=S(.5,.70,t),shrink=1-S(.867,.923,t);
  for(const h of defs){
   for(let j=0;j<=wires.J;j++){let u=j/wires.J;
    anchor(h,u,t,Q);anchor(h,Math.min(1,u+.008),t,L);anchor(h,Math.max(0,u-.008),t,A);D.subVectors(L,A).normalize();ringBasis(D);
    const rad=(h.layer?.035:.050)*(1+.24*g)*(.68+.32*Math.pow(Math.sin(pi*u),.33))*shrink*(1-.32*S(.78,.90,t));
    for(let k=0;k<=wires.K;k++){let ang=k*tau/wires.K;tmp.copy(Q).addScaledVector(N,rad*Math.cos(ang)).addScaledVector(B,rad*Math.sin(ang));write(wires,h.i,j,k,tmp)}
    vs.subVectors(camera.position,Q);N.crossVectors(D,vs).normalize();let extra=(h.layer?.092:.136)*(1+.20*g)*shrink;
    write(wireAura,h.i,j,0,tmp.copy(Q).addScaledVector(N,extra));write(wireAura,h.i,j,1,tmp.copy(Q).addScaledVector(N,-extra));
   }
   const neighbor=defs[(h.i%12+1)%12+12*h.layer];
   for(let j=0;j<=veils.J;j++){let u=j/veils.J;
    anchor(h,u,t,A);anchor(neighbor,u,t,A2);
    const fade=1-S(.855,.924,t),active=(.70+.19*g)*(h.layer?.65:1);
    for(let k=0;k<=veils.K;k++){let v=k/veils.K;
     let f=(v-.5)*active+.5;tmp.copy(A).lerp(A2,f);
     // The membrane has a cambered surface and narrow folded hem under tension.
     let camber=Math.sin(pi*v)*Math.sin(pi*u)*(.13+.38*S(.78,.86,t))*fade;
     tmp.addScaledVector(L.subVectors(tmp,C).normalize(),camber*(h.layer?-.75:1));
     tmp.y+=camber*.14*Math.sin(u*7+h.phase);write(veils,h.i,j,k,tmp);
    }
   }
  }
  for(let s of [wires,veils,wireAura])s.g.attributes.position.needsUpdate=true;
 }
 // Twelve individual crescent blades. Oblique planes alternate, so every viewing azimuth sees wide cutting faces.
 const slashes=[];
 for(let i=0;i<12;i++){
  const theta=i*pi/12+.065*Math.sin(i*2.53),elev=[.17,.56,-.46,.31,-.62,.48,-.22,.61,-.37,.29,-.57,.39][i];
  let dir=V(Math.cos(theta)*Math.cos(elev),Math.sin(elev),Math.sin(theta)*Math.cos(elev)).normalize();
  let side=V(0,1,0).addScaledVector(dir,-dir.y).normalize(),normal=V().crossVectors(dir,side).normalize(),roll=[.08,.32,-.64,.92,-.38,.75,.34,-.75,.91,-.24,.62,-.50][i];
  side.applyAxisAngle(dir,roll);if(i%3===1)side.negate();normal.crossVectors(dir,side).normalize();
  slashes.push({i,d:dir,side,n:normal,L:5.+1.24*(.35+.65*Math.cos(i*1.8)**2),width:[.290,.247,.205,.166,.176,.192,.225,.17,.181,.16,.20,.16][i],arc:[1.15,1.07,.88,1.15,.82,1.01,.95,.97,1.14,.87,.99,1.07][i],
   off:V(.32*Math.cos(i*2.399),.25*Math.sin(i*2.399),.31*Math.sin(i*3.3)),delay:.075*i/11,spin:R(-.65,.65)});
 }
 function bladePt(h,u,t,out){let age=t-(.95+h.delay),deploy=S(-.003,.048,age),relax=S(.10,.38,age),form=(.19+.81*deploy)*(1-.26*relax),long=(u-.5)*h.L*form;
  // Staggered sweep and bending: the concave cutting edge crosses the chest rather than orbiting into a ball.
  let bow=-h.arc*(1-Math.sin(pi*u))*form;
  let travel=(.50*S(0,.12,age)+.31*relax)*(h.i%2===0?1:-1);
  out.copy(C).add(h.off).addScaledVector(h.d,long+travel).addScaledVector(h.side,bow+.20*relax).addScaledVector(h.n,.19*Math.sin(h.i)*relax);
  if(out.y<.095)out.y=.095+(out.y-.095)*.16;
  if(relax>0){let fault0=.295+.051*Math.sin(h.i),fault1=.695+.044*Math.cos(h.i*1.7),piece=u<fault0?-1:u>fault1?1:0;
   const br=S(.135+.017*Math.sin(h.i),.38,age);out.addScaledVector(h.d,piece*.26*br);out.y-=.12*Math.pow(Math.sin(pi*u),.7)*relax+(.13+.08*piece)*br;out.addScaledVector(h.n,piece*.16*br);}

  // Break from two independent grain faults, producing separated drifting curved splinters.
  return out;
 }
 function buildCuts(t){
  blades.o.visible=cutGlow.o.visible=t>=.95&&t<1.50;
  if(!blades.o.visible)return;
  for(const h of slashes){
   const age=t-(.95+h.delay),birth=S(-.003,.048,age),decay=1-S(.13,.47,age),fract=S(.135+.017*Math.sin(h.i),.33,age);
   for(let j=0;j<=blades.J;j++){let u=j/blades.J;bladePt(h,u,t,Q);bladePt(h,Math.min(1,u+.012),t,A);bladePt(h,Math.max(0,u-.012),t,A2);D.subVectors(A,A2).normalize();
    N.copy(h.n).addScaledVector(D,-h.n.dot(D)).normalize();B.crossVectors(N,D).normalize();
    let gap=Math.min(Math.abs(u-(.295+.051*Math.sin(h.i))),Math.abs(u-(.695+.044*Math.cos(h.i*1.7))));
    let neck=1.-fract*(1-S(.021,.091,gap));
    let body=Math.pow(Math.sin(pi*u),.66)*h.width*birth*decay*neck*(.62+.38*Math.sin(pi*u));let thick=body*.19;
    for(let k=0;k<=blades.K;k++){let a=k*tau/blades.K;tmp.copy(Q).addScaledVector(B,body*Math.cos(a)).addScaledVector(N,thick*Math.sin(a));write(blades,h.i,j,k,tmp)}
    const w=body*2.7;vs.subVectors(camera.position,Q);N.crossVectors(D,vs).normalize();write(cutGlow,h.i,j,0,tmp.copy(Q).addScaledVector(N,-w));write(cutGlow,h.i,j,1,tmp.copy(Q).addScaledVector(N,w));
   }
  }
  blades.g.attributes.position.needsUpdate=cutGlow.g.attributes.position.needsUpdate=true;
 }
 const lantern=new T.PointLight(0xffe6b1,0,8.6,2),secondary=new T.PointLight(0xf8dba0,0,5.2,2);G.add(lantern,secondary);
 const mesh=(g,m)=>{let o=new T.Mesh(g,m);G.add(o);return o;};
 const nodeGeo=new T.SphereGeometry(1,6,4),nodeMat=new T.MeshStandardMaterial({color:0xddbd73,metalness:.34,roughness:.40,emissive:0x695032,emissiveIntensity:.36});
 const endBeads=new T.InstancedMesh(nodeGeo,nodeMat,48);G.add(endBeads);endBeads.frustumCulled=false;const O=new T.Object3D();
 function anchors(t){endBeads.visible=t<.92;if(!endBeads.visible)return;const k=1-S(.864,.92,t);
  defs.forEach(h=>{for(let j=0;j<2;j++){anchor(h,j,t,O.position);O.rotation.set(h.phase,j*pi,0);O.scale.set(.042*k,.069*k,.042*k);O.updateMatrix();endBeads.setMatrixAt(h.i*2+j,O.matrix);}});endBeads.instanceMatrix.needsUpdate=true;}
 // A narrow, sculpted knot just before the late hit. No large round flash over the body.
 const knot=mesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:new T.Color(0xfcfaf2).multiplyScalar(1.12)}));
 const sigG=new T.PlaneGeometry(2,2),sig=new T.ShaderMaterial({uniforms:{force:{value:0}},vertexShader:`varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 v;uniform float force;void main(){float r=length(v);float a=exp(-31.*r*r)+.5*exp(-4.*abs(v.x)-35.*abs(v.y))+.5*exp(-35.*abs(v.x)-4.*abs(v.y));gl_FragColor=vec4(vec3(1.,.83,.52),a*force*(1.-smoothstep(.73,1.,r)));${END}}`,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
 const gleam=mesh(sigG,sig);gleam.renderOrder=6;
 function lighting(t){
  let g=S(.50,.70,t),quiet=S(.66,.72,t)*(1-S(.79,.86,t)),strike=P(t,.994,.062),after=S(.94,1.01,t)*(1-S(1.3,2.63,t));
  lantern.position.copy(C).add(V(-1.48,1.82,1.42));lantern.intensity=(4.6+3.8*g)*(1-.73*quiet)*(1-S(.79,.918,t))+12.6*strike+1.9*after;
  secondary.position.copy(t<.89?caster.worldHand('T'):V(C.x+.36,.62,C.z+.25));secondary.intensity=.66*g*(1-S(.70,.82,t))+2.6*strike+1.55*after;
  const k=S(.875,.903,t)*(1-S(.945,.982,t));knot.visible=k>.001;knot.position.copy(C).add(V(0,.02,.23));knot.scale.set(.13*k,.16*k,.12*k);knot.rotation.set(.35,.38,.61);
  let g2=.68*k+1.2*P(t,.959,.028);gleam.visible=g2>.003;gleam.position.copy(C).add(V(0,0,.23));gleam.quaternion.copy(camera.quaternion);gleam.scale.setScalar(.20*k+.44*P(t,.959,.036)+.12);sig.uniforms.force.value=g2;
 }
 // Floor response: two dozen satin edges create a warm reflection beneath the held lattice.
 const strikeOrigin=target.worldChest(),worldFloor=V(target.root.position.x,.016,target.root.position.z),floorGeo=new T.PlaneGeometry(8.3,8.3);floorGeo.rotateX(-pi/2);
 const floorM=new T.ShaderMaterial({uniforms:U,vertexShader:`varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform float t;varying vec2 v;
 void main(){float r=length(v),u=atan(v.y,v.x);
 float shape=exp(-3.7*r*r)*(1.-smoothstep(.72,1.,r));float streak=.52+.48*pow(abs(sin(u*5.3+r*9.)),5.);
 float gathered=smoothstep(.50,.69,t),pull=smoothstep(.78,.91,t),hush=smoothstep(.668,.735,t)*(1.-smoothstep(.788,.85,t));
 float aura=(.18+.10*gathered)*(1.-.64*hush)*(1.-pull);
 float strike=exp(-pow((t-.995)/.095,2.)),hot=shape*(aura*streak+.37*strike);
 gl_FragColor=vec4(mix(vec3(.28,.18,.052),vec3(.69,.47,.13),strike),hot);${END}}`,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
 const floorWash=mesh(floorGeo,floorM);floorWash.position.copy(worldFloor);floorWash.renderOrder=0;
 const scarM=new T.ShaderMaterial({uniforms:U,vertexShader:GLVS,fragmentShader:`uniform float t;varying vec2 v;varying vec3 W;varying float id;
 void main(){float i=floor(id+.5),u=v.x,w=v.y*2.-1.,a=t-.98-.012*i;
 float heat=smoothstep(0.,.028,a)*(1.-smoothstep(.18,1.70,a));
 float dry=heat*.72+.21*(1.-smoothstep(.8,1.95,a)),live=smoothstep(0.,.026,a)*(1.-smoothstep(1.79+.018*i,2.0,a));
 float slit=exp(-w*w*21.),glow=exp(-w*w*4.7),lip=exp(-pow((abs(w)-.32)/.13,2.));
 float edge=pow(max(0.,sin(u*3.1415926)),.45),grain=.68+.32*pow(.50+.50*sin(u*83.+i*2.7),3.);
 vec3 cool=mix(vec3(.021,.014,.006),vec3(.32,.19,.039),lip*dry);
 vec3 c=mix(cool,vec3(.83,.57,.19),lip*heat*.82+slit*heat*.55)*grain;
 gl_FragColor=vec4(c,live*edge*(.60*glow+.79*slit)*(1.-smoothstep(.83,1.0,abs(w))));${END}}`,
 side:T.DoubleSide,transparent:true,depthWrite:false});
 const scars=strip(8,36,4,scarM);scars.o.renderOrder=1;scars.o.name='Vết cắt trên nền';
 for(let i=0;i<8;i++){const h=slashes[i],a=Math.atan2(h.d.z,h.d.x)+.10*Math.sin(i*4.7),L=2.25+2.7*R(0,1),center=V(.86*Math.sin(i*2.97),.020+i*.00028,.92*Math.cos(i*2.73));
  for(let j=0;j<=scars.J;j++){let u=j/scars.J,f=(u-.5)*L,wide=(.052+.057*R(.78,1.08))*Math.pow(Math.sin(pi*u),.6);
   for(let k=0;k<=scars.K;k++){let v=k/scars.K,w=(v-.5)*2*wide+.024*Math.sin(u*12.+i)*Math.sin(pi*u);
    tmp.copy(worldFloor).add(center).add(V(Math.cos(a)*f-Math.sin(a)*w,0,Math.sin(a)*f+Math.cos(a)*w));tmp.y=.019+i*.00028;write(scars,i,j,k,tmp)}
  }}
 scars.g.attributes.position.needsUpdate=true;
 // Light dust locked between the hanging wires, little angular flecks shed at each cut, then vertical gold rain.
 const n=1150,p=new Float32Array(n*3),d=new Float32Array(n*4),pg=new T.BufferGeometry();
 pg.setAttribute('position',new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage));pg.setAttribute('grain',new T.BufferAttribute(d,4).setUsage(T.DynamicDrawUsage));pg.boundingSphere=new T.Sphere(V(0,2,0),10);
 const pm=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.NormalBlending,vertexShader:`attribute vec4 grain;varying vec4 v;void main(){v=grain;vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(grain.x*996./max(-mv.z,1.),1.,28.);}`,
 fragmentShader:`varying vec4 v;void main(){vec2 q=gl_PointCoord*2.-1.;float sn=sin(v.w),cs=cos(v.w);q=mat2(cs,-sn,sn,cs)*q;float r=length(q);float diamond=abs(q.x)*.83+abs(q.y)*1.24;float fleck=1.-smoothstep(.3,.96,diamond);float glow=exp(-4.8*r*r)*(1.-smoothstep(.7,1.,r));
 vec3 c=mix(vec3(.40,.26,.054),vec3(1.,.77,.32),v.z);gl_FragColor=vec4(c,(.83*fleck+.22*glow)*v.y);${END}}`});
 const points=new T.Points(pg,pm);points.frustumCulled=false;G.add(points);points.renderOrder=5;
 const grains=Array.from({length:n},(_,i)=>({i,a:R(0,1),b:R(0,1),c:R(0,1),q:R(0,1),phase:R(0,tau),h:R(.0,1)}));
 const shardsN=102,shardG=new T.OctahedronGeometry(1),shardM=new T.MeshStandardMaterial({color:0xddbd73,metalness:.31,roughness:.36,emissive:0x806236,emissiveIntensity:.30});
 const shards=new T.InstancedMesh(shardG,shardM,shardsN);G.add(shards);shards.frustumCulled=false;shards.name='Vảy tơ đứt';
 function dust(t){
   let count=0;for(const s of grains){let pos=V(),sz,al,heat,phase=s.phase;
    if(s.i<128){if(t>.95)continue;
     const h=defs[s.i%24],clk=t-Math.max(0,Math.min(.08,t-.70)),u=(s.a+clk*.13*(.9+.25*s.b))%1;
     anchor(h,u,Math.min(t,.92),pos);const gone=1-S(.78,.925,t),g=S(.49,.69,t);
     pos.add(V(.20*Math.sin(phase+u*8)*gone,.155*Math.cos(s.c*tau+clk*.56)*gone,.18*Math.sin(s.q*tau+clk*.46)*gone));
     sz=.033+.052*s.b;al=(.25+.35*g)*(.66+.34*Math.sin(u*pi))*(1-S(.866,.94,t));heat=.50+.32*s.c;
    }else{
     let h=slashes[(s.i-128)%12],start=.97+h.delay+.41*Math.pow(s.b,1.30),age=t-start;
     if(age<0||age>1.79)continue;
     bladePt(h,mix(.05,.95,s.a),.95+h.delay+.055,pos);pos.add(tmp.subVectors(strikeOrigin,C));
     // Once shed each mote follows one vertical line. Only the first instant supplies a small outward displacement.
     let offset=.23+.31*s.c,spread=offset+.21*S(0,.11,age);
     pos.x+=Math.cos(phase)*spread;pos.z+=Math.sin(phase)*spread;
     let y=pos.y+.06+.40*s.h-(.68+.90*s.q)*age-(.68+.25*s.b)*age*age;
     if(y<.018)continue;pos.y=y;
     sz=.024+.078*s.c**2;al=S(0,.07,age)*(1-S(.73,1.60,age))*(.52+.47*s.h)*S(.019,.19,y);
     heat=.36+.45*s.q;phase+=age*.42;
    }
    if(al<.004)continue;
    p.set(pos.toArray(),count*3);d.set([sz,al,heat,phase],count*4);count++;
   }
   pg.setDrawRange(0,count);points.visible=count>0;pg.attributes.position.needsUpdate=pg.attributes.grain.needsUpdate=true;
   shards.visible=t>1.027&&t<1.82;
   if(shards.visible){for(let i=0;i<shardsN;i++){const s=grains[128+i],h=slashes[i%12],birth=1.03+h.delay+.10*s.b,age=t-birth,g=S(0,.05,age)*(1-S(.20,.64,age)),a=Math.max(0,age);
      bladePt(h,s.a,.95+h.delay+.055,O.position);O.position.add(tmp.subVectors(strikeOrigin,C));O.position.addScaledVector(h.side,(s.c-.5)*.42+(.12+.25*s.b)*S(0,.12,a));O.position.y=Math.max(.038,O.position.y-.84*a-1.45*a*a);
      O.rotation.set(s.phase+a*3.1,s.q*tau+a*4.8,s.a*tau+a*5.3);O.scale.set(.028*g,.015*g,(.08+.13*s.a)*g);O.updateMatrix();shards.setMatrixAt(i,O.matrix);
    }shards.instanceMatrix.needsUpdate=true;}
 }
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

 function poses(t){const g=.64+.36*S(.50,.69,t),pull=g*(1-S(1.10,1.62,t)),pinch=S(.49,.7,t)*(1-S(1.09,1.65,t));
  caster.pose({vaiT:[-1.63*pull,.12+.13*pull,.75*pull],khuyuT:.12+.73*pull,vaiP:[-.10,.46,.35],khuyuP:.16,van:-.13*pull,cui:-.039*pull,cuiDau:.075*pinch});
  const hit=S(.949,1.04,t)*(1-S(1.18,1.91,t)),dip=S(.96,1.12,t)*(1-S(1.29,1.86,t)),brace=S(.78,.89,t)*(1-S(.913,.967,t));
  target.pose({cuiDau:.055*brace-.15*hit,cui:-.26*hit+.025*brace,nghieng:-.12*hit,vaiP:[-.10+.22*hit,.15+.34*hit],vaiT:[-.12-.31*hit,.14+.27*hit],y:-.09*dip,duiP:-.17*dip,goiP:.28*dip,duiT:-.11*dip,goiT:.19*dip});
  C.copy(target.worldChest());
 }
 function stop(){G.children.forEach(o=>{if(!o.isLight)o.visible=false});lantern.intensity=secondary.intensity=0;caster.pose();target.pose();sword.visible=seal.visible=false}
 return {update(t){
   if(t>=2.998){stop();return}
   poses(t);U.t.value=t;handDetail(t);sword.visible=seal.visible=t<1.115;
   buildHarps(t);anchors(t);buildCuts(t);lighting(t);floorWash.visible=t<1.40;scars.o.visible=t>.98&&t<2.998;dust(t);
 },dispose(){stop();const owned=new Set();for(let n of [G,sword,seal]){n.traverse(o=>{if(o.geometry)owned.add(o.geometry);if(o.material)owned.add(o.material);if(o.isInstancedMesh||o.isLight)o.dispose?.()});n.removeFromParent()};owned.forEach(o=>o.dispose());caster.pose();target.pose()}}
}
