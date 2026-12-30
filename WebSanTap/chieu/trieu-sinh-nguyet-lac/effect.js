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
 float pit(vec3 p,vec3 c,float rad){float d=length(p-normalize(c))/rad;return -.20*(1.-smoothstep(.63,1.,d))+.095*exp(-pow((d-.95)/.14,2.));}
 vec3 moonColor(vec3 p){p=normalize(p);vec3 a=p*3.8+vec3(4.,7.,2.);float n=fbm(a+.65*vec3(n3(a.yzx),n3(a.zxy),n3(a.xyz)));
 float sea=smoothstep(.34,.58,n);float mott=n3(p*37.)*.085+pit(p,vec3(-.41,.50,1.),.18)+pit(p,vec3(.3,-.52,1.),.11)+pit(p,vec3(-.54,-.09,-1.),.21)+pit(p,vec3(.41,.53,-1.),.16)+pit(p,vec3(-1.,.3,.16),.12)+pit(p,vec3(1.,-.5,.2),.20);
 float shade=.07+.68*sea+mott+.11*dot(p,normalize(vec3(-.6,1.,.9)));
 return mix(vec3(.045,.10,.22),vec3(.51,.66,.78),clamp(shade+.12,0.,1.));}`;
 const end=`
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 `;
 const wvs=`varying vec3 wp,wn;varying vec2 uv0;void main(){uv0=uv;vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;wn=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`;
 const SH=(fs,u,opts={})=>new T.ShaderMaterial({vertexShader:wvs,fragmentShader:fs,uniforms:u,...opts});
 const moonU={strength:{value:0},grey:{value:GREYBOX?1:0}};
 const moon=new T.Mesh(new T.SphereGeometry(1,64,40),SH(`uniform float strength,grey;varying vec3 wp,wn;${glsl}
 void main(){vec3 q=normalize(wn),eye=normalize(cameraPosition-wp);float fr=pow(1.-max(0.,dot(q,eye)),3.);
 vec3 col=mix(moonColor(q),vec3(.27),grey)+vec3(.10,.15,.21)*fr;gl_FragColor=vec4(col,strength);${end}}`,moonU,{transparent:true,depthWrite:true}));
 moon.renderOrder=2;E.add(moon);
 const haloU={power:{value:0}},halo=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.NormalBlending,uniforms:haloU,
 vertexShader:`varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 v;uniform float power;void main(){float r=length(v);float mask=exp(-pow((r-.70)/.18,2.))*(1.-smoothstep(.87,1.,r));gl_FragColor=vec4(.27,.46,.66,mask*power);${end}}`}));
 halo.renderOrder=1.6;E.add(halo);

 const waterFS=`uniform float tm,power,foamPower,splash,grey;uniform vec3 dark,blue,pale,moonCenter;varying vec3 wp,wn;varying vec2 uv0;${glsl}
 void main(){float u=uv0.x*2.-1.,v=uv0.y;vec3 eye=normalize(cameraPosition-wp),w=wp,flow=vec3(w.x*1.1,w.y*.73+tm*.85,w.z*.8-tm*1.05);
 float turbulence=fbm(flow),sheets=.5+.5*sin(u*23.+v*10.+turbulence*12.-tm*3.1);
 float vein=pow(max(0.,sin(u*39.+v*4.+5.*fbm(flow*1.8))),12.);
 vec3 normal=normalize(wn+(.065+.045*foamPower)*vec3(sin(w.x*9.+turbulence*9.),sin(v*38.+w.z*4.),sin(w.z*8.+w.y*7.)));
 float fres=pow(1.-clamp(abs(dot(normal,eye)),0.,1.),2.5),lambert=.22+.30*abs(dot(normal,normalize(vec3(-.55,.8,.5))));
 float spec=pow(max(0.,dot(reflect(-normalize(vec3(-.46,.83,.32)),normal),eye)),36.);
 float tint=smoothstep(.18,.79,.57*turbulence+.22*sheets+.11*v+.09*vein);
 vec3 col=mix(dark*.85,blue*1.05,tint)*(.65+lambert);float lunar=pow(max(0.,dot(reflect(-eye,normal),normalize(moonCenter-wp))),18.)*(.4+.6*sheets);col+=pale*lunar*.35;col=mix(col,pale*.83,clamp(fres*.62+spec*.24,0.,.76));
 // Attached lace and dark liquid cavities in the overturning crest.
 float lace=.08/(.10+abs(sin(u*39.+v*31.+6.*fbm(flow*3.)))*abs(sin(u*27.-v*57.+6.*fbm(flow*2.1))));
 float cells=smoothstep(.25,.64,fbm(flow*3.8+vec3(5.,0.,0.))+.28*lace);
 float crest=smoothstep(.64-.10*splash,.93,v)*(1.-smoothstep(.91,1.,abs(u)));
 float fmask=clamp(crest*(.31+.69*cells)*foamPower+.14*vein*smoothstep(.40,.98,v)*foamPower,0.,1.);
 col=mix(col,pale*(.58+.36*cells),fmask);
 float alpha=(.085+.41*fres+.14*tint+.67*fmask+.12*lunar)*(.70+.30*(1.-smoothstep(.96,1.,abs(u))))*power;
 col=mix(col,vec3(.15+.19*tint+.25*fres+.25*fmask),grey);alpha=mix(alpha,(.43+.21*fres)*power,grey);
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
 const wave=makeBody(100,44),splash=makeBody(108,30,true),tmp=V();
 function wavePoint(u,v,side,t,out=V()){
  const rise=sm(N.rise,N.still,t),fall=sm(N.fall,N.hit,t),sweep=fall*fall*.24+.76*fall,flowTime=t<1.50?t:t<1.9?1.50:t-.40,abs=Math.abs(u),edge=1-sm(.81,1,abs);
  const heightShape=(.745+.251*Math.exp(-Math.pow((abs-.43)/.285,2))+.018*Math.sin(u*12))*Math.pow(1-sm(.72,1,abs),.66);const h=7*M*(.018+.982*rise)*(1-.90*fall)*heightShape;
  const cross=v<.66?Math.pow(v/.66,.75):1-.35*Math.pow((v-.66)/.34,1.58),curl=sm(.15,.83,v);
  let x=u*7*M*(1-.09*v)*(.91+.09*rise)+.09*Math.sin(v*6+u*7)*rise;
  const dzCaster=6.25-1.2*rise-12.15*sweep-caster.root.position.z;const hole=2.6*Math.exp(-Math.pow((u+.095)/.17,4))*sm(1.86,1.93,t)*Math.exp(-Math.pow(dzCaster/1.28,2));
  let y=.032+cross*h+hole*Math.pow(1-v,.72)+edge*rise*(.27*Math.sin(u*14+v*4)+.11*Math.sin(u*37-v*13+flowTime*3))*Math.sin(PI*v)+edge*rise*.32*sm(.51,.88,v)*Math.sin(u*29+v*9);
  const back=6.25-1.2*rise-4.65*Math.pow(abs,1.65),tip=-7.35+3.45*abs;let z=back-12.15*sweep-.14*h*v-(back-tip)*sm(.28,.76,v)*Math.sqrt(Math.max(0,heightShape))*rise*(1-.77*fall)-.49*h*sm(.72,1,v);
  z+=.23*rise*Math.sin(11*u+5*v+flowTime*1.8)*Math.sin(PI*v)+.12*rise*Math.sin(21*u-v*11)*curl;
  const thick=(1.83*Math.pow(1-v,.82)+.54*Math.sin(PI*v)+.026)*(.25+.75*edge)*(.38+.62*rise);z+=(side===0?1:-1)*thick*.5;
  const rr=Math.hypot(x,z);if(rr>8.95){x*=8.95/rr;z*=8.95/rr;}return out.set(x,Math.max(.03,y),z);
 }
 function splashPoint(u,v,side,t,out=V()){
  const age=t-N.hit,launch=sm(0,.19,age),collapse=sm(.20,.60,age),au=Math.abs(u),edge=1-sm(.81,1,au);
  const ang=u*PI*.88+.045*Math.sin(u*19+v*6),crown=.66+.22*Math.pow(Math.sin(u*8.4+1.1),2)+.11*Math.sin(u*23+1.1);
  const rad=1.0+.75*launch+v*(1.40+.50*launch+age*.72)+.24*Math.sin(u*17+.6)*v*v+(side===0?1:-1)*(.025+.31*Math.pow(1-v,.8))*edge;
  let x=rad*Math.sin(ang)*1.58,z=-5.12-rad*Math.cos(ang)*.88;
  let h=5*M*crown*Math.pow(edge+.02,.45)*launch*(1-.96*collapse),y=.027+h*(v<.82?v/.82:1-.15*Math.pow((v-.82)/.18,1.55));
  y+=.16*Math.sin(u*31+v*8)*Math.sin(v*PI)*h/6.25;
  const rr=Math.hypot(x,z);if(rr>8.95){x*=8.95/rr;z*=8.95/rr;}return out.set(x,Math.max(.026,y),z);
 }
 function setBody(b,shape,t,power,foam){b.mesh.visible=power>.001;if(!b.mesh.visible)return;b.u.tm.value=b===wave?(t<1.50?t:t<1.9?1.50:t-.40):t;b.u.power.value=power;b.u.foamPower.value=foam;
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
 const waveLip=makeRidge(),splashLip=makeRidge(112,9),ridgeP=V();
 function updateLip(lip,shape,t,power,scale){
  lip.mesh.visible=power>.001;if(!lip.mesh.visible)return;
  lip.us.strength.value=power;lip.us.tm.value=t;
  for(let i=0;i<=lip.n;i++){
   let u=2*i/lip.n-1,flow=t<1.5?t:t<1.9?1.5:t-.4;
   let v=.966+.027*Math.sin(u*22+flow*2)+.007*Math.sin(u*61.);shape(u,v,1,t,ridgeP);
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
 float surface=clamp(pre+post,0.,1.)*shore,damp=wet*wetR*(1.-surface);
 float grooves=pow(max(0.,sin(p.y*16.+4.*noise+.25*sin(p.x*3.))),11.),caustic=pow(max(0.,sin(p.x*6.7+p.y*4.+7.*fbm(vec3(p*1.7,tm*.22)))*sin(p.y*8.-p.x*3.+7.*noise)),8.);
 float r1=length(p-vec2(.1,-5.8))+.045*sin(atan(p.y+5.8,p.x-.1)*7.+tm)+.055*noise,r2=length(p-vec2(-2.1,-3.6)),lakeRipple=smoothstep(2.28,2.60,tm)*(1.-smoothstep(5.05,5.85,tm));
 float A=sin(r1*18.-(tm-2.30)*7.)*exp(-pow((r1-1.5-(tm-2.30)*2.5)/2.3,2.)),B=sin(r2*24.-(tm-2.42)*5.)*.32;
 vec3 nw=normalize(vec3(.003*sin(p.x*4.+p.y*4.+tm*2.)+.009*A*lakeRipple,.997,.003*cos(p.y*5.+tm*2.)+(.011*A+.004*B)*lakeRipple+.030*pre*sin(p.y*5.+tm*13.)));
 vec3 eye=normalize(cameraPosition-wp),ray=reflect(-eye,nw),to=moonCenter-wp;
 float proj=dot(to,ray),dis=proj*proj-dot(to,to)+moonR*moonR,fr=pow(1.-abs(dot(eye,nw)),3.);
 float alphaRef=smoothstep(-.13,.08,dis)*step(0.,proj)*moonAlpha;
 vec3 col=mix(vec3(.013,.025,.040),dark*.38,.27+.36*fr+.13*noise);col=mix(col,blue*.23,pre*.62);col+=pale*.10*caustic*surface*(.04+.96*pre);
 if(alphaRef>.002){vec3 norm=normalize(wp+ray*(proj-sqrt(max(0.,dis)))-moonCenter);vec3 refl=moonColor(norm)*(.52+.25*fr);col=mix(col,refl,alphaRef*(.82+.18*fr)*smoothstep(2.42,2.66,tm));}
 col+=pale*(exp(-pow((r1-(tm-2.3)*2.6)/.064,2.))*.10*lakeRipple+pow(max(0.,A),18.)*.045*lakeRipple);
 float figure=0.,contact=0.;
 for(int i=0;i<6;i++){vec3 a=actors[i];vec3 q=a+vec3(0.,1.43,0.)-wp;float s=dot(ray,q);vec3 miss=q-ray*max(0.,s);float body=exp(-8.*dot(miss*vec3(1.8,.62,1.8),miss*vec3(1.8,.62,1.8)))*step(0.,s);
 q=a+vec3(0.,2.03,0.)-wp;s=dot(ray,q);miss=q-ray*max(0.,s);float head=exp(-31.*dot(miss,miss))*step(0.,s);
 q=a+vec3(0.,.48,0.)-wp;s=dot(ray,q);miss=q-ray*max(0.,s);float legs=exp(-13.*dot(miss*vec3(1.4,.75,1.4),miss*vec3(1.4,.75,1.4)))*step(0.,s);
 figure=max(figure,max(max(body,head),legs));contact=max(contact,exp(-6.*dot(p-a.xz,p-a.xz))); }
 col=mix(col,vec3(.10,.14,.19),figure*.44*smoothstep(2.48,2.80,tm));col*=1.-contact*.46;
 float currents=pow(max(0.,sin(p.x*8.+tm*2.+3.*fbm(vec3(p*.8,tm*.4)))),10.)*(.1+.9*pow(max(0.,sin(p.y*4.-tm*16.+noise*4.)),6.));col+=pale*.12*currents*pre;float bank=exp(-pow((edge+.07*sin(p.x*8.+6.*noise))/.13,2.))*early+exp(-pow((d-radius+.13)/.10,2.))*post;col=mix(col,pale*.64,bank*.38*surface);
 float alpha=surface*(.63+.23*smoothstep(2.3,2.75,tm)+.11*fr);
 vec3 mud=mix(vec3(.027,.036,.050),vec3(.075,.097,.13),noise*.6+grooves*.32);col=mix(mud,col,surface/(surface+damp+.0001));alpha+=damp*.26;col=mix(col,vec3(dot(col,vec3(.333))),grey);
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
  for(let i=620;i<count;i++){const s=seeds[i],born=.09+.55*s.w,a=t-born;if(a<0||a>.5)continue;tmp.set(s.u*7,.025+.13*Math.sin(PI*a/.5),mix(-7.7,7.7,s.d)+a*2.4);drop(tmp,.027+.035*s.k,.48*Math.sin(PI*a/.5));}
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
 function moonPos(t){const up=sm(.10,.76,t),rise=sm(N.rise,N.still,t),trip=sm(N.fall,2.46,t),fade=1-sm(5.15,5.91,t);ml.set(2.35-.35*rise-3.45*trip,3.48+.82*rise+.47*trip-.52*(1-fade),5.94-6.69*rise-5.76*trip);return {rad:moonRadius*(.04+.96*up)*(1-.24*trip),alpha:up*fade*(.60+.40*rise)};}
 return {update(t){t=cl(t,0,N.end);acting(t);const m=moonPos(t);moon.visible=m.alpha>.001;moon.position.copy(ml);moon.scale.setScalar(m.rad);moonU.strength.value=m.alpha;halo.visible=m.alpha>.001;halo.position.copy(ml);halo.quaternion.copy(camera.quaternion);halo.scale.setScalar(m.rad*1.41);haloU.power.value=.095*m.alpha;floor.visible=t>.001&&t<N.end-.001;floorU.tm.value=t;floorU.moonR.value=m.rad;floorU.moonAlpha.value=m.alpha;caster.root.updateMatrixWorld(true);caster.body.getWorldPosition(reflActors[0]);if(!caster.root.visible)reflActors[0].set(200.,200.,200.);for(let i=0;i<Math.min(5,enemies.length);i++){enemies[i].root.updateMatrixWorld(true);enemies[i].body.getWorldPosition(reflActors[i+1]);}
  const wp=sm(.87,.99,t)*(1-sm(2.29,2.58,t)),quiet=1-sm(1.47,1.57,t)+sm(1.90,2.07,t);setBody(wave,wavePoint,t,wp,.64+.16*quiet+.18*sm(1.90,2.22,t));const splashPower=sm(2.29,2.36,t)*(1-sm(2.68,2.97,t));setBody(splash,splashPoint,t,splashPower,.72+.24*(1-sm(2.47,2.73,t)));updateLip(waveLip,wavePoint,t,wp*sm(1.13,1.40,t)*(.60+.3*quiet),1);updateLip(splashLip,splashPoint,t,splashPower*.85,1.3);
  lamp.position.copy(ml);lamp.intensity=m.alpha*(.75+.66*sm(.88,1.45,t))*(.72+.28*quiet);surgeLamp.position.set(0,.7,6.3-10*sm(1.9,2.3,t));surgeLamp.intensity=(.15+.7*sm(.86,1.47,t))*wp*quiet+2.5*Math.exp(-Math.pow((t-2.31)/.044,2));drops(t);
  if(t>=N.end-.001){floor.visible=wave.mesh.visible=splash.mesh.visible=moon.visible=halo.visible=dust.visible=waveLip.mesh.visible=splashLip.mesh.visible=false;lamp.intensity=surgeLamp.intensity=0;}
 },dispose(){for(const w of weapons){w.removeFromParent();w.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});}E.removeFromParent();E.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});enemies.forEach((e,i)=>{e.root.position.copy(rest[i].p);e.root.quaternion.copy(rest[i].q);e.pose?.();});caster.pose?.();}};
}

