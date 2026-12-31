import {khoi} from '../../bo-khung/cong-cu.js';
export const meta={id:'trieu-sinh-nguyet-lac',ten:'Triều Sinh Nguyệt Lạc',nguoi:'Giang Tịch Dao',he:'Thuỷ',loai:'Chiêu Q',giay:6,tha:2.6,bo:'hang',moTa:'Biển rút trước khi biển tới; trăng ở trong ngọn triều và còn lại trên mặt hồ.',nhip:[[0,'Biển rút'],[.9,'Dựng triều'],[1.5,'Lặng'],[1.9,'Đổ'],[2.3,'Vỗ'],[2.5,'Hồ trăng'],[6,'Khô']]};
// Geometry and every emitter use absolute time; 1 m = 1.25 scene units.
export function createEffect({THREE:T,scene,camera,caster,enemies,seed,rng}){
 const E=new T.Group();E.name='TRIEU SINH NGUYET LAC';scene.add(E);
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),C=x=>new T.Color(x),PI=Math.PI,M=1.25;
 const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,p)=>a+(b-a)*p,sm=(a,b,t)=>{const q=cl((t-a)/(b-a));return q*q*(3-2*q)};
 const random=rng(seed),r=(a,b)=>mix(a,b,random());
 const N={rise:.9,still:1.5,fall:1.9,hit:2.3,lake:2.5,release:meta.tha,end:meta.giay};
 const GREYBOX=false,DARK=C(0x0b2f6b),BLUE=C(0x2f7fe0),PALE=C(0xddf1ff),ml=V(),moonRadius=2*M;
 const glsl=`
 float h3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
 float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
 float fbm(vec3 p){return .62*n3(p)+.25*n3(p*2.07)+.10*n3(p*4.13)+.03*n3(p*8.21);}
 float pit(vec3 p,vec3 c,float rad){float d=length(p-normalize(c))/rad;float bowl=(1.-smoothstep(.34,.99,d));float rim=exp(-pow((d-.92)/.18,2.));return -.098*bowl+.029*rim;}
 vec3 moonColor(vec3 p){p=normalize(p);vec3 a=p*2.36+vec3(4.,7.,2.);vec3 warp=a+.38*vec3(n3(a.yzx),n3(a.zxy),n3(a.xyz));float base=fbm(warp),sea=smoothstep(.39,.64,base),cloud=fbm(p*12.+5.3);
 float crater=pit(p,vec3(-.36,.44,1.),.061)+pit(p,vec3(.29,-.48,1.),.078)+pit(p,vec3(.73,.1,1.),.038)+pit(p,vec3(-.18,-.68,1.),.042)+pit(p,vec3(.08,.64,1.),.047)+pit(p,vec3(-.66,.03,1.),.039)+pit(p,vec3(-.54,-.09,-1.),.079)+pit(p,vec3(.41,.53,-1.),.052)+pit(p,vec3(-1.,.3,.16),.073)+pit(p,vec3(1.,-.5,.2),.037)+pit(p,vec3(.6,.8,-.27),.04)+pit(p,vec3(-.29,.09,-1.),.036);
 float shade=.31+.49*sea+.051*(cloud-.5)+crater+.067*dot(p,normalize(vec3(-.5,.72,.61)));return mix(vec3(.23,.295,.39),vec3(.82,.87,.92),clamp(shade,0.,1.));}
`;
 const end=`
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 `;
 const wvs=`varying vec3 wp,wn;varying vec2 uv0;void main(){uv0=uv;vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;wn=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`;
 const SH=(fs,u,opts={})=>new T.ShaderMaterial({vertexShader:wvs,fragmentShader:fs,uniforms:u,...opts});
 const moonU={strength:{value:0},grey:{value:GREYBOX?1:0}};
 const moon=new T.Mesh(new T.SphereGeometry(1,64,40),SH(`uniform float strength,grey;varying vec3 wp,wn;${glsl}
 void main(){vec3 q=normalize(wn),eye=normalize(cameraPosition-wp);float fr=pow(1.-max(0.,dot(q,eye)),3.);
 float mu=max(0.,dot(q,eye));vec3 col=mix(moonColor(q),vec3(.27),grey)*(.49+.51*pow(mu,.33));gl_FragColor=vec4(col,strength);${end}}`,moonU,{transparent:true,depthWrite:true}));
 moon.renderOrder=2;E.add(moon);
 const haloU={power:{value:0}},halo=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.NormalBlending,uniforms:haloU,
 vertexShader:`varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 v;uniform float power;void main(){float r=length(v);float mask=exp(-pow((r-.70)/.18,2.))*(1.-smoothstep(.87,1.,r));gl_FragColor=vec4(.27,.46,.66,mask*power);${end}}`}));
 halo.renderOrder=1.6;E.add(halo);

 const waterFS=`uniform float tm,power,foamPower,splash,grey;uniform vec3 dark,blue,pale,moonCenter;varying vec3 wp,wn;varying vec2 uv0;${glsl}
 void main(){float u=uv0.x*2.-1.,v=uv0.y;vec3 eye=normalize(cameraPosition-wp),w=wp;float lift=tm*.87;
 vec3 flow=vec3(u*7.1+v*.65,v*4.-lift,w.z*.48+tm*.43);float turbulence=fbm(flow),ridges=fbm(vec3(u*26.+.45*sin(v*4.-lift),v*2.5-lift*1.26,tm*.17));
 float deep=smoothstep(.26,.75,.63*turbulence+.37*ridges);float groove=pow(.5+.5*cos(u*69.+v*5.8+12.*turbulence+1.28*sin(v*7.4-lift*2.)),3.6);
 float line=groove*(.42+.58*smoothstep(.31,.68,ridges));vec3 pert=vec3(.075*sin(u*70.+v*22.+turbulence*8.),.045*sin(v*14.+tm*3.2),.09*cos(u*35.-v*7.+6.*turbulence));
 vec3 normal=normalize(wn+pert);float fr0=pow(1.-clamp(abs(dot(normal,eye)),0.,1.),3.1),lit=.33+.46*abs(dot(normal,normalize(vec3(-.4,.8,.48))));
 float spec=pow(max(0.,dot(reflect(-normalize(vec3(-.44,.83,.32)),normal),eye)),63.);
 vec3 lower=mix(dark*.69,blue*.65,deep),upper=mix(blue*.82,vec3(.16,.40,.61),.38+.32*deep);vec3 col=mix(lower,upper,smoothstep(.28,.9,v))*lit;
 col+=mix(blue*.48,pale*.18,smoothstep(.68,.98,v))*line*(.21+.21*deep);col*=.79+.21*deep+.11*line;float lunar=pow(max(0.,dot(reflect(-eye,normal),normalize(moonCenter-w))),24.)*(.5+.5*turbulence);col+=pale*lunar*.22;
 float edgeLight=fr0*(.08+.42*smoothstep(.63,.98,v));col=mix(col,pale*.82,clamp(edgeLight+.14*spec,0.,.58));
 float micro=fbm(vec3(u*37.+w.z*.44,v*18.-tm*4.3,w.y*.41));float curlEdge=smoothstep(.91,.991,v);float bubbles=smoothstep(.34,.72,micro+.095*line);
 float crestThread=exp(-pow((v-.771)/(.011+.010*bubbles),2.))*.24*bubbles*(.45+.55*line);float foam=clamp((curlEdge*(.45+.55*bubbles)+crestThread)*foamPower*(1.-smoothstep(.91,1.,abs(u))),0.,1.);
 float splashMask=smoothstep(.73,.96,v);foam=mix(foam,clamp(splashMask*foamPower*(.30+.70*bubbles),0.,1.),splash);
 col=mix(col,pale*(.64+.27*bubbles),foam*.98);
 float bodyAlpha=(.26+.27*fr0+.18*deep+.045*line)*(1.-.65*smoothstep(.33,.95,v));
 float alpha=clamp(bodyAlpha+.62*foam+.08*lunar+.08*spec,0.,.86)*power*(1.-smoothstep(.95,1.,abs(u))*.34);
 if(splash>.5)alpha=clamp(.16+.30*fr0+.13*deep+.56*foam+.1*lunar,0.,.89)*power;
 col=mix(col,vec3(.15+.19*deep+.25*fr0+.25*foam),grey);alpha=mix(alpha,(.43+.21*fr0)*power,grey);
 gl_FragColor=vec4(col,alpha);${end}}`;

 // True volume: indexed front/back skin and all four connecting cap surfaces.
 function makeBody(nx,ny,splash=false){
  const k=(nx+1)*(ny+1),p=new Float32Array(2*k*3),uv=new Float32Array(2*k*2),indices=[];
  const idx=(s,i,j)=>s*k+j*(nx+1)+i;
  for(let s=0;s<2;s++)for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const a=idx(s,i,j);uv.set([i/nx,j/ny],a*2);
   if(i<nx&&j<ny){const b=idx(s,i+1,j),c=idx(s,i,j+1),d=idx(s,i+1,j+1);if(s===0)indices.push(a,b,c,b,d,c);else indices.push(a,c,b,b,c,d);}}
  const quad=(a,b,c,d)=>indices.push(a,b,c,b,d,c);
  for(let i=0;i<nx;i++){quad(idx(1,i,0),idx(1,i+1,0),idx(0,i,0),idx(0,i+1,0));quad(idx(0,i,ny),idx(0,i+1,ny),idx(1,i,ny),idx(1,i+1,ny));}
  for(let j=0;j<ny;j++){quad(idx(0,0,j),idx(0,0,j+1),idx(1,0,j),idx(1,0,j+1));quad(idx(1,nx,j),idx(1,nx,j+1),idx(0,nx,j),idx(0,nx,j+1));}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(indices);g.boundingSphere=new T.Sphere(V(0,3,0),19);
  const u={tm:{value:0},power:{value:0},foamPower:{value:0},splash:{value:splash?1:0},grey:{value:GREYBOX?1:0},dark:{value:DARK},blue:{value:BLUE},pale:{value:PALE},moonCenter:{value:ml}};
  const mesh=new T.Mesh(g,SH(waterFS,u,{transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:false}));mesh.renderOrder=splash?7:4;mesh.frustumCulled=false;E.add(mesh);return {mesh,g,u,p,nx,ny,k};
 }
const splash=makeBody(108,30,true),tmp=V();
 // Thân sóng: mặt cắt chữ C khép kín (lưng thoải, đỉnh, môi cuộn, bụng lõm, chân trước), kéo dài theo u, hai đầu thấp dần.
 const DUNG=[[4.0,0],[2.7,.16],[1.55,.50],[.55,.85],[-.55,1.0],[-1.75,.95],[-2.75,.76],[-3.15,.56],[-2.62,.63],[-1.75,.66],[-1.05,.52],[-.85,.30],[-1.15,.12],[-1.9,0]],DO=[[3.4,0],[2.2,.12],[1.1,.24],[.1,.36],[-1.0,.44],[-2.2,.42],[-3.4,.30],[-4.3,.10],[-3.9,.08],[-3.4,.07],[-3.0,.05],[-2.9,.03],[-3.2,.01],[-3.6,0]],NP=DUNG.length;
 const NU=140,NW=52,mc=Array.from({length:NW+1},()=>[0,0]);
 const catMat=(a,b,c,d,x)=>.5*((2*b)+(-a+c)*x+(2*a-5*b+4*c-d)*x*x+(-a+3*b-3*c+d)*x*x*x);
 function matCat(w,do_,out){const f=cl(w)*(NP-1),i=Math.min(NP-2,Math.floor(f)),x=f-i,P=k=>{const q=cl(k,0,NP-1);return [mix(DUNG[q][0],DO[q][0],do_),mix(DUNG[q][1],DO[q][1],do_)];},a=P(i-1),b=P(i),c=P(i+1),d=P(i+2);out[0]=catMat(a[0],b[0],c[0],d[0],x);out[1]=Math.max(0,catMat(a[1],b[1],c[1],d[1],x));return out;}
 const o2=[0,0];
 function songP(u,w,t,out){const rise=sm(N.rise,N.still,t),fall=sm(N.fall,N.hit+.12,t),au=Math.abs(u),dau=Math.pow(Math.max(0,1-Math.pow(au,2.6)),.62),tr=cl(fall*1.18-.18*au*au+.05*Math.sin(u*5));
  matCat(w,tr,o2);const H=6.3*M*(.02+.98*rise)*dau*(.94+.05*Math.sin(u*4.3+.6)+.025*Math.sin(u*11-1)),k=(.35+.65*rise)*(.45+.55*dau),z0=1.55+1.5*au*au-7.1*fall*(.3+.7*fall);
  const gon=.05*Math.sin(u*31+w*17-t*2.2)*Math.sin(w*PI);const cy=o2[1],uon=rise*(1-fall*.8),bat=(.70+.52*Math.exp(-(((u-.12)/.34)**2)))*uon+1-uon,lech=uon*(6.0*cy**2.6)*Math.exp(-(((u+.02)/.46)**2)),guc=uon*(2.9*cy**6*Math.exp(-(((u-.27)/.17)**2)));return out.set(u*8.6+lech,.03+Math.max(0,cy*H*bat-guc)+gon*rise,z0+o2[0]*1.12*k+gon);}
 const songG=new T.PlaneGeometry(1,1,NU,NW),songU={tm:{value:0},power:{value:0},fall:{value:0},moonC:{value:ml},moonR:{value:moonRadius}};
 const songM=new T.Mesh(songG,SH(`uniform float tm,power,fall,moonR;uniform vec3 moonC;varying vec3 wp,wn;varying vec2 uv0;${glsl}
 void main(){vec3 E=normalize(cameraPosition-wp),n=normalize(wn);float w=1.-uv0.y,u=uv0.x;if(!gl_FrontFacing)n=-n;if(dot(n,E)<0.)n=-n;
  float a=fbm(vec3(wp.x*.55,w*7.-tm*1.1,tm*.2)),b=fbm(vec3(wp.x*1.7+a*2.,w*17.-tm*2.6,3.)),soi=fbm(vec3(wp.x*3.2+b*2.5,w*9.-tm*1.8,7.));
  n=normalize(n+vec3((a-.5)*.42+(b-.5)*.3,(b-.5)*.30,(a-.5)*.25));float F=pow(1.-max(dot(n,E),0.),3.);
  float cao=clamp(wp.y/7.,0.,1.);vec3 c=mix(vec3(.010,.038,.095),vec3(.040,.17,.34),.25+.45*a+.35*cao);
  float mong=smoothstep(.30,.50,w)*smoothstep(.66,.52,w);c=mix(c,vec3(.15,.40,.58),mong*.62+.22*cao*b);
  vec3 L=normalize(moonC-wp);float g=pow(max(dot(reflect(-E,n),L),0.),30.),mo=pow(max(dot(-E,L),0.),7.);c+=vec3(.50,.66,.74)*g*.7+vec3(.15,.29,.42)*mo*(.35+.5*mong);c=mix(c,vec3(.34,.52,.62),F*.55);
  float van=smoothstep(.54,.68,soi)*(1.-smoothstep(.68,.86,soi));float moi=exp(-pow((w-.54)/.045,2.));float bot=clamp(moi*(.35+1.5*smoothstep(.34,.62,b))+van*(.16+.45*smoothstep(.22,.52,w)*smoothstep(.75,.5,w))+fall*smoothstep(.30,.62,b+.35*a)*smoothstep(.12,.38,w),0.,1.);
  float lung=smoothstep(.36,.26,w),ng=fbm(vec3(wp.x*1.5+a,w*15.-tm*1.3,9.)),re=fbm(vec3(wp.x*3.4+ng*3.,w*30.-tm*2.2,4.));float nep=.5+.5*sin(w*46.+wp.x*.55+a*9.-tm*2.6);c*=mix(1.,.62+.62*nep*nep,lung);c+=vec3(.10,.22,.30)*pow(nep,7.)*lung*.55;float dinhS=smoothstep(.325-.13*smoothstep(.34,.66,ng),.335,w)*smoothstep(.43,.35,w)*smoothstep(1.2,3.4,wp.y)*smoothstep(.30,.56,re+.55*smoothstep(.25,.33,w));bot=mix(bot,bot*.35,lung);bot=max(bot,max(dinhS*(.6+.5*b),lung*pow(nep,5.)*smoothstep(.50,.66,re)*.55));
  {float lom=smoothstep(.35,.42,w);float gan=.5+.5*sin(w*70.+a*10.+wp.x*.8-tm*3.),soc=fbm(vec3(wp.x*5.5+b*1.5,w*6.-tm*2.,11.));vec3 bung=mix(vec3(.012,.055,.12),vec3(.055,.24,.38),.55*soc+.35*mong)+vec3(.09,.20,.26)*pow(gan,5.)*.6+vec3(.10,.22,.28)*smoothstep(.55,.75,soc)*.6;c=mix(c,bung+vec3(.10,.18,.22)*F*.6,lom*.85);float moiB=exp(-pow((w-.54)/.03,2.))*smoothstep(.30,.58,b);bot=mix(bot,max(moiB*.9,smoothstep(.60,.78,soc)*.30),lom);}
  c=mix(c,vec3(.66,.77,.80)*(.72+.4*b),bot*.92);float dau=1.-smoothstep(.86,1.,abs(u*2.-1.));
  float al=(.80+.16*F)*mix(1.,.985,bot);al=max(al,bot*.95)*smoothstep(0.,.045,wp.y)*dau*power;gl_FragColor=vec4(c,al);${end}}`,songU,{transparent:true,depthWrite:true,side:T.DoubleSide,forceSinglePass:true}));songM.renderOrder=4;songM.frustumCulled=false;E.add(songM);
 function veSong(t,power){songM.visible=power>.001;if(!songM.visible)return;songU.tm.value=t<1.5?t:t<1.9?1.5+(t-1.5)*.3:t-.28;songU.power.value=power;songU.fall.value=sm(1.95,2.3,t);const a=songG.attributes.position;for(let j=0;j<=NW;j++)for(let i=0;i<=NU;i++){songP(2*i/NU-1,j/NW,t,tmp);a.setXYZ(j*(NU+1)+i,tmp.x,tmp.y,tmp.z);}a.needsUpdate=true;songG.computeVertexNormals();}
 const bui=khoi(E,150,0xc4dce6),bq=Array.from({length:150},()=>[random(),random(),random(),random()]),bp=V();bui.renderOrder=6;
 function veBui(t,power){bui.visible=power>.003;if(!bui.visible)return;const cao=sm(1.05,1.5,t);bui.dat((i,g)=>{const [a,b,c,d]=bq[i],u=(t*(.75+.6*c)+b)%1,uu=i%3?-.05+.50*a:-.75+1.5*a;songP(uu,.30+.10*d,t,bp);if(bp.y<1.2)return;g(bp.x+(.25+1.5*u)*(i%3?1:.4)+(d-.5)*.3,bp.y+.10+.55*Math.sin(u*2.6)*(.4+c)-.9*u*u,bp.z-.5*u+(c-.5)*.4,(.10+.24*c)*(1+.9*u),power*cao*.50*Math.sin(PI*Math.min(1,u*1.15+.05)),d*6)})}
 const wavePoint=(u,v,side,t,out=V())=>songP(u*.9,.54,t,out);
 function splashPoint(u,v,side,t,out=V()){
  const age=t-N.hit,launch=sm(0,.19,age),collapse=sm(.20,.60,age),au=Math.abs(u),edge=1-sm(.81,1,au);
  const ang=u*PI*.88+.045*Math.sin(u*19+v*6),crown=.66+.22*Math.pow(Math.sin(u*8.4+1.1),2)+.11*Math.sin(u*23+1.1);
  const rad=1.0+.75*launch+v*(1.40+.50*launch+age*.72)+.24*Math.sin(u*17+.6)*v*v+(side===0?1:-1)*(.025+.31*Math.pow(1-v,.8))*edge;
  let x=rad*Math.sin(ang)*1.58,z=-5.12-rad*Math.cos(ang)*.88;
  let h=5*M*crown*Math.pow(edge+.02,.45)*launch*(1-.96*collapse),y=.027+h*(v<.82?v/.82:1-.15*Math.pow((v-.82)/.18,1.55));
  y+=.16*Math.sin(u*31+v*8)*Math.sin(v*PI)*h/6.25;
  const rr=Math.hypot(x,z);if(rr>8.95){x*=8.95/rr;z*=8.95/rr;}return out.set(x,Math.max(.026,y),z);
 }
 function setBody(b,shape,t,power,foam){b.mesh.visible=power>.001;if(!b.mesh.visible)return;b.u.tm.value=t;b.u.power.value=power;b.u.foamPower.value=foam;
  for(let s=0;s<2;s++)for(let j=0;j<=b.ny;j++)for(let i=0;i<=b.nx;i++){shape(2*i/b.nx-1,j/b.ny,s,t,tmp);let k=(s*b.k+j*(b.nx+1)+i)*3;b.p[k]=tmp.x;b.p[k+1]=tmp.y;b.p[k+2]=tmp.z;}b.g.attributes.position.needsUpdate=true;b.g.computeVertexNormals();}

 // Aerated lip: closed turbulent, irregular foam bank fused to the curling water edge.
 function makeRidge(n=128,radial=10){const p=new Float32Array((n+1)*(radial+1)*3),uv=new Float32Array((n+1)*(radial+1)*2),idx=[];
  for(let i=0;i<=n;i++)for(let j=0;j<=radial;j++){const a=i*(radial+1)+j;uv.set([i/n,j/radial],2*a);
   if(i<n&&j<radial){const b=a+radial+1;idx.push(a,b,a+1,b,b+1,a+1);}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(idx);g.boundingSphere=new T.Sphere(V(0,3,0),18);
  const us={tm:{value:0},strength:{value:0},pale:{value:PALE}};
  const mesh=new T.Mesh(g,SH(`uniform float tm,strength;uniform vec3 pale;varying vec3 wp,wn;varying vec2 uv0;${glsl}
   void main(){float u=uv0.x*2.-1.;vec3 eye=normalize(cameraPosition-wp),n=normalize(wn);
   float facing=abs(dot(n,eye)),fl=fbm(wp*vec3(5.,6.,6.)+vec3(0.,-tm*.5,tm*.9));float bubbles=smoothstep(.26,.68,fl);
   float rim=pow(1.-facing,2.2),shadow=.52+.26*abs(dot(n,normalize(vec3(-.5,.8,.4))));
   vec3 col=mix(vec3(.14,.27,.40),pale*(.63+.28*bubbles),smoothstep(.23,.72,bubbles+.25*rim))*shadow;
   float alpha=strength*(.18+.73*bubbles)*(.42+.58*facing)*(1.-smoothstep(.87,1.,abs(u)));
   gl_FragColor=vec4(col,alpha);${end}}`,us,{transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true}));
  mesh.renderOrder=8;mesh.frustumCulled=false;E.add(mesh);return {p,g,mesh,us,n,radial};
 }
 const splashLip=makeRidge(112,9),ridgeP=V();
 function updateLip(lip,shape,t,power,scale){
  lip.mesh.visible=power>.001;if(!lip.mesh.visible)return;
  lip.us.strength.value=power;lip.us.tm.value=t;
  for(let i=0;i<=lip.n;i++){
   let u=2*i/lip.n-1,flow=t<1.5?t:t<1.9?1.5:t-.4;
   let v=.966+.010*Math.sin(u*22+flow*2)+.004*Math.sin(u*61.);shape(u,v,1,t,ridgeP);
   const edge=1-sm(.81,.995,Math.abs(u)),amp=(.075+.18*Math.pow(.5+.5*Math.sin(u*37+flow*2.4),1.6)+.07*Math.sin(u*83+flow*3.))*Math.max(.5,scale)*Math.pow(edge,.6)+.004;
   for(let j=0;j<=lip.radial;j++){
    let a=2*PI*j/lip.radial,fac=1+.39*Math.sin(a*3+u*41)+.17*Math.cos(a*5-u*72);
    let k=(i*(lip.radial+1)+j)*3;lip.p[k]=ridgeP.x+.035*Math.sin(a*2+u*27)*amp;lip.p[k+1]=Math.max(.026,ridgeP.y+Math.sin(a)*amp*.62*fac);lip.p[k+2]=ridgeP.z+Math.cos(a)*amp*1.64*fac;
   }
  }
  lip.g.attributes.position.needsUpdate=true;lip.g.computeVertexNormals();
 }
 // Lake surface casts reflected view rays into the procedural sphere; never copies the framebuffer.
 const reflActors=Array.from({length:6},()=>V()),floorU={actors:{value:reflActors},tm:{value:0},moonCenter:{value:ml},moonR:{value:moonRadius},moonAlpha:{value:0},grey:{value:GREYBOX?1:0},dark:{value:DARK},blue:{value:BLUE},pale:{value:PALE}};
 const floor=new T.Mesh(new T.CircleGeometry(9.12,128),SH(`uniform float tm,moonR,moonAlpha,grey;uniform vec3 moonCenter,dark,blue,pale,actors[6];varying vec3 wp,wn;${glsl}
 void main(){vec2 p=wp.xz;float d=length(p),noise=fbm(vec3(p*.95,0.)),radius=8.95;
 float early=smoothstep(0.,.13,tm)*(1.-smoothstep(.82,.94,tm)),retreat=mix(-10.7,9.7,smoothstep(0.,.90,tm));
 float edge=p.y-retreat+.22*sin(p.x*1.7+tm*4.)+.26*(noise-.5);float pre=smoothstep(-.50,.11,edge)*early;
 float wet=(1.-smoothstep(-.3,.5,edge))*smoothstep(.08,.44,tm)*(1.-smoothstep(2.05,2.5,tm));
 float advancing=mix(7.,-10.,smoothstep(1.92,2.34,tm)),lake=smoothstep(1.94,2.52,tm)*(1.-smoothstep(5.60,6.,tm)),drain=smoothstep(4.60,5.97,tm);
 radius*=1.-.995*drain;float post=smoothstep(advancing-.38,advancing+.25,p.y)*lake;
 float shelter=(1.-smoothstep(.75,1.50,length(p-vec2(-.8,5.8))))*smoothstep(1.91,2.02,tm)*(1.-smoothstep(2.17,2.39,tm));post*=1.-shelter;float shore=1.-smoothstep(radius-.42,radius,d+(.42+.75*drain)*(noise-.5));shore*=mix(1.,smoothstep(.30,.58,noise),smoothstep(.62,.98,drain));float wetR=1.-smoothstep(8.4,9.,d);
 float surface=clamp(pre+post,0.,1.)*shore,damp=wet*wetR*(1.-surface);float swell=.5+.5*sin(p.y*3.15+.56*p.x-tm*5.65+2.0*fbm(vec3(p*.61,tm*.31)));float crossSwell=.5+.5*sin(p.y*4.8-p.x*1.2+tm*3.7+noise*1.26);
 float grooves=pow(max(0.,sin(p.y*16.+4.*noise+.25*sin(p.x*3.))),11.),caustic=pow(max(0.,sin(p.x*6.7+p.y*4.+7.*fbm(vec3(p*1.7,tm*.22)))*sin(p.y*8.-p.x*3.+7.*noise)),8.);
 float r1=length(p-vec2(.1,-5.8))+.045*sin(atan(p.y+5.8,p.x-.1)*7.+tm)+.055*noise,r2=length(p-vec2(-2.1,-3.6)),lakeRipple=smoothstep(2.28,2.60,tm)*(1.-smoothstep(5.05,5.85,tm));
 float A=sin(r1*18.-(tm-2.30)*7.)*exp(-pow((r1-1.5-(tm-2.30)*2.5)/2.3,2.)),B=sin(r2*24.-(tm-2.42)*5.)*.32;
 vec3 nw=normalize(vec3(.012*sin(p.x*3.+p.y*7.+tm*1.6+noise*6.)+.009*A*lakeRipple,.997,.034*sin(p.y*10.-tm*1.7+noise*7.)+(.011*A+.004*B)*lakeRipple+.018*pre*sin(p.y*3.15+.56*p.x-tm*5.65+2.*noise)+.008*pre*sin(p.x*2.3-p.y*4.8+tm*3.7)));
 vec3 eye=normalize(cameraPosition-wp),ray=reflect(-eye,nw),to=moonCenter-wp;
 float proj=dot(to,ray),dis=proj*proj-dot(to,to)+moonR*moonR,fr=pow(1.-abs(dot(eye,nw)),3.);
 float alphaRef=.78*smoothstep(-1.1,1.1,dis)*step(0.,proj)*moonAlpha;
 vec3 col=mix(vec3(.013,.025,.040),dark*.38,.27+.36*fr+.13*noise);float lunarRough=pow(max(0.,dot(ray,normalize(to))),9.);vec3 earlyWater=mix(vec3(.013,.037,.092),vec3(.037,.110,.208),.24+.58*swell+.18*crossSwell);earlyWater+=pale*(.16*lunarRough*(.28+.72*swell)*moonAlpha+.009*crossSwell);col=mix(col,earlyWater,pre*.89);
 if(alphaRef>.002){vec3 norm=normalize(wp+ray*(proj-sqrt(max(0.,dis)))-moonCenter);vec3 refl=moonColor(norm)*(.52+.25*fr);col=mix(col,refl,alphaRef*(.82+.18*fr)*max(smoothstep(2.42,2.66,tm),pre*.64*smoothstep(.12,.50,tm)));}
 col+=pale*(exp(-pow((r1-(tm-2.3)*2.6)/.064,2.))*.10*lakeRipple+pow(max(0.,A),18.)*.045*lakeRipple);
 float figure=0.,contact=0.;
 for(int i=0;i<6;i++){vec3 a=actors[i];vec3 q=a+vec3(0.,1.43,0.)-wp;float s=dot(ray,q);vec3 miss=q-ray*max(0.,s);float body=exp(-8.*dot(miss*vec3(1.8,.62,1.8),miss*vec3(1.8,.62,1.8)))*step(0.,s);
 q=a+vec3(0.,2.03,0.)-wp;s=dot(ray,q);miss=q-ray*max(0.,s);float head=exp(-31.*dot(miss,miss))*step(0.,s);
 q=a+vec3(0.,.48,0.)-wp;s=dot(ray,q);miss=q-ray*max(0.,s);float legs=exp(-13.*dot(miss*vec3(1.4,.75,1.4),miss*vec3(1.4,.75,1.4)))*step(0.,s);
 figure=max(figure,max(max(body,head),legs));contact=max(contact,exp(-6.*dot(p-a.xz,p-a.xz))); }
 col=mix(col,vec3(.10,.14,.19),figure*.44*smoothstep(2.48,2.80,tm));col*=1.-contact*.46;
 float currents=pow(max(0.,sin(p.x*8.+tm*2.+3.*fbm(vec3(p*.8,tm*.4)))),10.)*(.1+.9*pow(max(0.,sin(p.y*4.-tm*16.+noise*4.)),6.));col+=blue*.015*pre*(.5+.5*cos(p.y*3.1+noise*2.2-tm*4.1))*smoothstep(.06,.34,pre);float bank=exp(-pow((edge+.07*sin(p.x*8.+6.*noise))/.13,2.))*early+exp(-pow((d-radius+.13)/.10,2.))*post;col=mix(col,pale*.64,bank*.12*surface);
 float alpha=surface*(.63+.23*smoothstep(2.3,2.75,tm)+.11*fr);
 vec3 mud=mix(vec3(.027,.036,.050),vec3(.075,.097,.13),noise*.6+grooves*.055);col=mix(mud,col,surface/(surface+damp+.0001));alpha+=damp*.26;col=mix(col,vec3(dot(col,vec3(.333))),grey);
 gl_FragColor=vec4(col,alpha);${end}}`,floorU,{transparent:true,depthWrite:false}));
 floor.rotation.x=-PI/2;floor.position.y=.019;floor.renderOrder=1;E.add(floor);
 const count=790,seeds=Array.from({length:count},()=>({u:r(-.97,.97),w:r(0,1),a:r(0,PI*2),h:r(.3,1),k:r(.25,1),j:r(0,1),d:r(0,1)}));
 const g=new T.BufferGeometry(),pp=new Float32Array(count*3),pa=new Float32Array(count),ps=new Float32Array(count),pk=new Float32Array(count);
 for(const [name,arr,k] of [['position',pp,3],['opacity',pa,1],['size',ps,1],['kind',pk,1]])g.setAttribute(name,new T.BufferAttribute(arr,k).setUsage(T.DynamicDrawUsage));
 g.boundingSphere=new T.Sphere(V(0,3,0),17);
 const dust=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:`attribute float opacity,size,kind;varying float a,k;void main(){a=opacity;k=kind;vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(size*1020./max(-v.z,1.),1.,96.);}`,fragmentShader:`varying float a,k;void main(){vec2 uv=gl_PointCoord*2.-1.;if(k>1.5){uv.x*=mix(1.25,2.2,smoothstep(-.25,.95,-uv.y));}float d=length(uv),f=1.-smoothstep(.70,1.,d);vec3 n=normalize(vec3(uv.x,-uv.y,sqrt(max(0.,1.-dot(uv,uv)))));
 vec3 c=mix(vec3(.05,.20,.44),vec3(.49,.66,.79),clamp(.5+.5*dot(n,normalize(vec3(-.4,.6,1.))),0.,1.));c+=vec3(.38,.46,.48)*exp(-37.*dot(uv-vec2(-.2,-.24),uv-vec2(-.2,-.24)));
 gl_FragColor=vec4(c,mix(f,exp(-4.*d*d)*f,step(.5,k)*(1.-step(1.5,k)))*a);${end}}`}));
 dust.frustumCulled=false;dust.renderOrder=9;E.add(dust);
 let cursor=0;
 function drop(pos,size,alpha,kind=0){if(alpha<.001||cursor>=count||pos.y<.025)return;const rr=Math.hypot(pos.x,pos.z);if(rr>8.99){pos.x*=8.99/rr;pos.z*=8.99/rr;}pp.set([pos.x,pos.y,pos.z],cursor*3);ps[cursor]=size;pa[cursor]=alpha;pk[cursor++]=kind;}
 function drops(t){cursor=0;if(GREYBOX){dust.visible=false;return;}
  for(let i=0;i<210;i++){const s=seeds[i],born=1.48+s.w*.53,a=t-born;if(a<0||a>1.32)continue;wavePoint(s.u,.98,1,born,tmp);tmp.y-=5.8*a*a+.25*a;tmp.z-=a*(.16+.70*s.k);tmp.x+=Math.sin(s.a)*.20*a;drop(tmp,.039+.071*s.k,(1-sm(.80,1.32,a))*.72,2);}
  for(let i=210;i<620;i++){if(i%3===1)continue;const s=seeds[i],born=2.25+.16*s.w,a=t-born;if(a<0||a>1.42)continue;splashPoint(s.u,.17+s.j*.78,0,2.43,tmp);tmp.y=Math.max(.10,tmp.y*.21)+a*(3.6+s.k*5.9)-9.0*a*a;tmp.x+=Math.sin(s.a)*a*(.8+3.1*s.h);tmp.z-=a*(.30+s.d*2.6);const mist=i>=540;drop(tmp,mist?(.13+.28*s.k)*(1+a):.024+.086*s.k,(1-sm(mist?.25:.55,1.15,a))*(mist?.16:.66),mist?1:0);}
  for(let i=660;i<count;i++){const k=seeds[i],j=(i-660)%Math.max(1,enemies.length),e=enemies[j];if(!e)continue;const born=2.025+Math.abs(rest[j].p.x)*.015+.045*k.w,a=t-born;if(a<0||a>.70)continue;tmp.copy(e.root.position);tmp.y+=.85+1.25*k.j+a*(1.0+2*k.h)-4.9*a*a;tmp.x+=Math.sin(k.a)*(.17+a*(.7+1.2*k.k));tmp.z-=.12+a*(.8+1.4*k.k);drop(tmp,.023+.049*k.k,.61*(1-sm(.30,.7,a)));}g.setDrawRange(0,cursor);dust.visible=cursor>0;for(const a of Object.values(g.attributes))a.needsUpdate=true;
 }
 const weapons=[];if(caster.j){for(const hand of [caster.j.tayP,caster.j.tayT]){
  const w=new T.Group();w.name='Twin water sabre';hand.add(w);weapons.push(w);
  const handle=new T.Mesh(new T.CylinderGeometry(.041,.046,.26,10),new T.MeshStandardMaterial({color:0x15374c,roughness:.62,metalness:.4}));handle.rotation.x=PI*.5;w.add(handle);
  const guard=new T.Mesh(new T.BoxGeometry(.22,.061,.062),new T.MeshStandardMaterial({color:0x759cb5,roughness:.31,metalness:.72}));guard.position.z=.12;w.add(guard);
  const shape=new T.Shape();shape.moveTo(-.065,.1);shape.quadraticCurveTo(-.08,.68,-.24,1.05);shape.quadraticCurveTo(.01,1,.08,.68);shape.lineTo(.072,.12);shape.closePath();
  const blade=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.018,bevelEnabled:true,bevelSize:.011,bevelThickness:.009,bevelSegments:1,steps:1,curveSegments:12}),new T.MeshStandardMaterial({color:0xadc5d2,roughness:.24,metalness:.75}));blade.rotation.x=PI/2;w.add(blade);w.rotation.x=-.55;
 }}
 const lamp=new T.PointLight(0x9bc8ff,0,13,2),surgeLamp=new T.PointLight(0x2f7fe0,0,12,2);E.add(lamp,surgeLamp);
 const rest=enemies.map(e=>({p:e.root.position.clone(),q:e.root.quaternion.clone()}));
 function acting(t){const open=sm(0,.34,t),raise=sm(.81,1.34,t),fall=sm(1.9,2.12,t),rel=sm(2.28,N.release,t),power=1-rel;
  caster.pose?.({y:4.42*raise*(1-sm(1.98,2.30,t)),cui:(.13*open-.23*raise+.34*fall)*power,van:.20*open*(1-raise)*power,vaiP:[(-.5*open-1.95*raise+1.92*fall)*power,.22+1.14*raise*power],khuyuP:(.42+.31*raise-.43*fall)*power,vaiT:[(-.56*open-1.81*raise+1.78*fall)*power,.22+1.12*raise*power],khuyuT:(.5+.28*raise-.44*fall)*power,duiP:(-.16*open-.24*raise)*power,duiT:(-.12*open-.13*raise)*power,goiP:(.23*open+.26*raise)*power,goiT:(.20*open+.13*raise)*power});
  for(let i=0;i<enemies.length;i++){const e=enemies[i],o=rest[i],hit=2.035+Math.abs(o.p.x)*.015+.012*(i%2),q=t-hit,move=sm(hit,hit+.38,t),land=sm(hit+.24,hit+.51,t),restore=sm(3.15+.08*i,4.42+.1*i,t);
   e.root.position.copy(o.p);e.root.position.x=o.p.x+Math.sign(o.p.x)*.67*move;e.root.position.z=o.p.z-(4.5+.20*Math.abs(o.p.x))*move;
   e.pose?.({y:(Math.max(0,1.25*Math.sin(PI*cl(q/.53)))-.20*land)*(1-restore),cui:(-.88*move+1.22*land)*(1-restore),nghieng:Math.sign(o.p.x)*.40*move*(1-restore),vaiP:[-1.12*move*(1-restore),.1+.58*move*(1-restore)],vaiT:[-1.02*move*(1-restore),.1+.55*move*(1-restore)],duiP:-.62*move*(1-restore),duiT:-.24*move*(1-restore),goiP:.92*land*(1-restore),goiT:.67*move*(1-restore)});
   if(t>=N.end-.001){e.root.position.copy(o.p);e.root.quaternion.copy(o.q);e.pose?.();}
  }
 }
 function moonPos(t){const up=sm(.10,.76,t),rise=sm(N.rise,N.still,t),trip=sm(N.fall,2.46,t),fade=1-sm(5.15,5.91,t);ml.set(2.02+.14*rise-1.03*trip,4.76+1.05*rise-.89*trip-.18*(1-fade),-7.55+.22*rise+.08*trip);return {rad:moonRadius*(.04+.96*up)*(.85+.15*rise)*(1-.28*trip),alpha:up*fade*(.86+.14*rise)};}
 return {update(t){t=cl(t,0,N.end);acting(t);const m=moonPos(t);moon.visible=m.alpha>.001;moon.position.copy(ml);moon.scale.setScalar(m.rad);moonU.strength.value=m.alpha;halo.visible=m.alpha>.001;halo.position.copy(ml);halo.quaternion.copy(camera.quaternion);halo.scale.setScalar(m.rad*1.41);haloU.power.value=.041*m.alpha;floor.visible=t>.001&&t<N.end-.001;floorU.tm.value=t;floorU.moonR.value=m.rad;floorU.moonAlpha.value=m.alpha;caster.root.updateMatrixWorld(true);caster.body.getWorldPosition(reflActors[0]);if(!caster.root.visible)reflActors[0].set(200.,200.,200.);for(let i=0;i<Math.min(5,enemies.length);i++){enemies[i].root.updateMatrixWorld(true);enemies[i].body.getWorldPosition(reflActors[i+1]);}
  const wp=sm(.87,.99,t)*(1-sm(2.29,2.58,t)),quiet=1-sm(1.47,1.57,t)+sm(1.90,2.07,t);veSong(t,wp);veBui(t,wp);const splashPower=sm(2.29,2.36,t)*(1-sm(2.68,2.97,t));setBody(splash,splashPoint,t,splashPower,.72+.24*(1-sm(2.47,2.73,t)));updateLip(splashLip,splashPoint,t,splashPower*.85,1.3);
  lamp.position.copy(ml);lamp.intensity=m.alpha*(.75+.66*sm(.88,1.45,t))*(.72+.28*quiet);surgeLamp.position.set(0,.7,6.3-10*sm(1.9,2.3,t));surgeLamp.intensity=(.15+.7*sm(.86,1.47,t))*wp*quiet+2.5*Math.exp(-Math.pow((t-2.31)/.044,2));drops(t);
  if(t>=N.end-.001){floor.visible=songM.visible=splash.mesh.visible=moon.visible=halo.visible=dust.visible=splashLip.mesh.visible=false;lamp.intensity=surgeLamp.intensity=0;}
 },dispose(){for(const w of weapons){w.removeFromParent();w.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});}E.removeFromParent();E.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});enemies.forEach((e,i)=>{e.root.position.copy(rest[i].p);e.root.quaternion.copy(rest[i].q);e.pose?.();});caster.pose?.();}};
}

