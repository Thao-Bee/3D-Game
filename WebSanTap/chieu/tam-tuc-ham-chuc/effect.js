/* Tam Túc Hàm Chúc — spirit of the Xích Ô spear. Geometry and timing are authored in world space. */
export const meta={id:'tam-tuc-ham-chuc',ten:'Tam Túc Hàm Chúc',nguoi:'Hạ Chước Hoa',he:'Hoả',loai:'Vũ khí · Xích Ô',bo:'vong',giay:4.5,tha:.9,moTa:'Quạ ba chân tách khỏi mũi thương, thắp năm đèn rồi đem lửa về.',nhip:[[0,'Xù lông'],[.5,'Thắp năm đèn'],[1.8,'Thu cánh'],[2.1,'Xuyên tâm'],[2.35,'Ngũ chúc'],[2.8,'Về thương']]};
import {khoi} from '../../bo-khung/cong-cu.js';
export function createEffect({THREE:T,scene,camera,caster,enemies,rng,seed}){
 const root=new T.Group();root.name='Tam Túc Hàm Chúc';scene.add(root);
 const G=(p,n)=>{const g=new T.Group();g.name=n||'';p.add(g);return g},V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),C=x=>new T.Color(x),P=Math.PI,TA=P*2,S=(a,b,t)=>{let u=Math.min(1,Math.max(0,(t-a)/(b-a)));return u*u*(3-2*u)},mix=(a,b,v)=>a+(b-a)*v,cl=t=>Math.max(0,Math.min(1,t)),env=(a,b,c,d,t)=>S(a,b,t)*(1-S(c,d,t)),R=rng((seed^0xcf33ca)>>>0),rand=(a,b)=>mix(a,b,R());
 const mesh=(p,g,m,n)=>{const x=new T.Mesh(g,m);x.name=n||'';p.add(x);return x},tm={value:0},privateResources=new Set();
 const glEnd='\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
 const vertexSolid=new T.MeshStandardMaterial({vertexColors:true,metalness:.21,roughness:.62,envMapIntensity:.75,emissive:0x301205,emissiveIntensity:.53,side:T.DoubleSide});
 const wingSolid=vertexSolid.clone();wingSolid.metalness=.18;wingSolid.roughness=.69;
const noise=`
float hs(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float no(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return no(p)*.56+no(p*2.05+4.71)*.28+no(p*4.19-1.73)*.16;}
vec3 fire(float h){vec3 dark=vec3(.178,.007,.0025),red=vec3(.90,.039,.007),body=vec3(2.45,.29,.024),gold=vec3(3.15,1.08,.102),ivory=vec3(4.,2.92,1.75);h=clamp(h,0.,1.);vec3 a=mix(dark,red,smoothstep(.04,.36,h));a=mix(a,body,smoothstep(.31,.62,h));a=mix(a,gold,smoothstep(.58,.83,h));return mix(a,ivory,smoothstep(.84,.99,h));}
`;
 const plumeShader=shader=>{shader.uniforms.tm=tm;shader.vertexShader='attribute vec2 plume; varying vec2 plumeQ;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n plumeQ=plume;');shader.fragmentShader='uniform float tm;varying vec2 plumeQ;\n'+noise+shader.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 {float u=plumeQ.x<0.?.22:plumeQ.x,k=plumeQ.x<0.?.4:abs(plumeQ.y);vec3 q=vViewPosition*1.9;float n=fb(vec3(q.xy*2.6,u*4.-tm*5.)),m=fb(vec3(u*9.-tm*9.,plumeQ.y*2.6,n*3.));
 if(plumeQ.x>=0.&&smoothstep(.52,1.,u)*(.45+.55*k)>.28+.95*m)discard;float h=.30+.34*u+.30*n+.22*(1.-k)*u-.10;totalEmissiveRadiance+=fire(h)*(.16+.52*u);}`).replace('#include <color_fragment>',`#include <color_fragment>
 if(plumeQ.x>=0.){float u=plumeQ.x,k=plumeQ.y;float ft=sin(67.*u-11.*abs(k)+1.32*sin(u*8.+k*3.));
 float vaneMask=smoothstep(.52,.91,ft);float warm=.65+.23*(1.-abs(k))+.12*vaneMask;
 diffuseColor.rgb*=warm;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.24,.064,.013),.36*smoothstep(.73,1.,abs(k))*(.47+.53*u));
 float rachis=1.-smoothstep(.012,.07,abs(k));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.02,.47,.106),rachis*.45);}
 `);};vertexSolid.onBeforeCompile=plumeShader;wingSolid.onBeforeCompile=plumeShader;
 const eyeMat=new T.MeshBasicMaterial({color:0xfff5d3,toneMapped:false});
 const glowMat=new T.MeshStandardMaterial({vertexColors:true,metalness:.44,roughness:.45,emissive:0xc87522,emissiveIntensity:.32,side:T.DoubleSide});
 const blackGold=[0x3a1d14,0x91431b,0xe8a53d,0xffe4a3], gold=[0x552119,0xa84b16,0xfcb64e,0xffe8a2], dusk=[0x301a1e,0x68342a,0xbd6c2a,0xe2a150], bronze=[0x2d1b19,0x6b3827,0xb57336,0xe1ae61];
 const sph=new T.SphereGeometry(1,18,12);
 function batch(){let p=[],c=[],uv=[],idx=[];return{v(v,k,br=1,u=-1,s=0){uv.push(u,s);p.push(v.x,v.y,v.z);const a=k.isColor?k:C(k);c.push(a.r*br,a.g*br,a.b*br);return p.length/3-1},tri(a,b,d){idx.push(a,b,d)},quad(a,b,d,e){idx.push(a,b,d,a,d,e)},geo(){let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('plume',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();return g}}}
 function colorBetween(a,b,t){return C(a).lerp(C(b),cl(t))}
 function loft(B,rows,cols,fn){let vs=[];for(let i=0;i<=rows;i++){vs[i]=[];for(let j=0;j<=cols;j++){let r=fn(i/rows,j/cols,i,j);vs[i][j]=B.v(r[0],r[1],r[2]??1,r[3]??-1,r[4]??0)}}for(let i=0;i<rows;i++)for(let j=0;j<cols;j++)B.quad(vs[i][j],vs[i+1][j],vs[i+1][j+1],vs[i][j+1])}
 function hull(B,center,size,pal,lift=0){const o=V(...center),h=V(...size);loft(B,14,28,(u,v)=>{let a=TA*v,l=P*(u-.5),sn=Math.sin(l),co=Math.cos(l),dr=V(sn,co*Math.sin(a),co*Math.cos(a)),q=V(dr.x*h.x,dr.y*h.y,dr.z*h.z);q.y+=lift*dr.z;let k=.56+.34*dr.y+.12*dr.z+.065*Math.sin(a*7.+u*13.);return[q.add(o),colorBetween(pal[0],pal[2],k),.92+.12*dr.y]})}
 function bone(B,pa,pb,ra,rb,pal){let A=V(...pa),E=V(...pb),d=E.clone().sub(A).normalize(),w=V(0,1,0);if(Math.abs(w.dot(d))>.88)w=V(0,0,1);let x=w.cross(d).normalize(),y=x.clone().cross(d);loft(B,1,7,(u,v)=>{let a=TA*v,r=mix(ra,rb,u);return[A.clone().lerp(E,u).addScaledVector(x,Math.cos(a)*r).addScaledVector(y,Math.sin(a)*r),colorBetween(pal[0],pal[2],.43+.33*Math.cos(a)+.15*u)]})}
 function vane(B,a,b,ww,pal,skew=0,arch=.054,bank=0){
  let A=V(...a),Z=V(...b),d=Z.clone().sub(A),span=V(d.z,0,-d.x).normalize();span.y=bank;span.normalize();
  let levels=[-1,-.80,-.46,-.10,0,.085,.43,.80,1], vs=[];const L=19;
  for(let i=0;i<=L;i++){let u=i/L,sine=Math.sin(P*u),si=Math.pow(Math.max(0,sine),.67),w=ww*(.035+si*(.70+.47*u)),p=A.clone().lerp(Z,u).addScaledVector(span,skew*si*u);p.y+=arch*sine;
   vs[i]=[];for(let k=0;k<levels.length;k++){let s=levels[k],crest=1-Math.abs(s),r=p.clone().addScaledVector(span,w*s*(s>0?1:.83));r.y+=si*(.040*crest+.024*crest**7);r.addScaledVector(d,-.055*Math.abs(s)*si);let value=.23+.45*(1-u)+.13*Math.cos(10.*u+s*2.)+.07*Math.sin(39.*u+Math.abs(s)*11.);
   let col=colorBetween(pal[0],pal[2],value);if(k===4)col.lerp(C(pal[3]),.33+.19*u);if(k===3||k===5)col.lerp(C(pal[1]),.29);if(k===0||k===8)col.lerp(C(pal[2]),.34+.36*u);if(u>.84)col.lerp(C(pal[3]),.30*S(.84,1,u));vs[i][k]=B.v(r,col,1,u,s)}}
  for(let i=0;i<L;i++)for(let k=0;k<8;k++)B.quad(vs[i][k],vs[i][k+1],vs[i+1][k+1],vs[i+1][k]);
 }
 // Solid raven anatomy. Short fan tail, deep corvid bill, two primaries fans and three taloned feet.
 const crow=G(root,'Xích Ô · quạ ba chân'),wings=[],head=G(crow,'Đầu quạ'),tail=G(crow,'Đuôi quạ ngắn');
 const body=batch();hull(body,[0,.02,.02],[.235,.239,.432],gold,.055);hull(body,[0,.158,.282],[.194,.225,.258],blackGold,.099);
 for(let k=0;k<8;k++){let a=TA*k/8;vane(body,[.152*Math.cos(a),.148*Math.sin(a)+.05,.13],[.185*Math.cos(a),.148*Math.sin(a)-.053,-.36],.086,k%2?gold:blackGold,.011,-.018)}
 for(let k=-2;k<=2;k++){let m=k/2;vane(body,[.13*m,.115,.35],[.19*m,-.132,.14-.08*Math.abs(m)],.068,k%2?blackGold:bronze,m*.008,.012,.78)}for(let side of [-1,1])for(let j=0;j<8;j++){let u=j/7;vane(body,[side*(.129+.061*Math.sin(P*u)),.165-.115*u,.19-.31*u],[side*(.185+.031*Math.sin(P*u)),-.006-.094*u,-.045-.32*u],.066,j%3===1?dusk:blackGold,side*.012,.027,.70*side)}// Broad overlapping contour feathers hug the chest in three dimensions, rather than a polished gold egg.
 for(let row=0;row<3;row++)for(let j=0;j<10;j++){const th=(j+.46*(row%2))*TA/10,z0=.30-.149*row;
  loft(body,9,8,(u,v)=>{let side=v*2.-1,spread=Math.sin(P*u)**.67,angle=th+side*(.17+.14*(1-u))*spread-.100*u,z=z0-.214*u+.026*Math.abs(side)*spread;
  let rz=Math.sqrt(Math.max(.09,1-((z-.02)/.455)**2)),lift=(.004+.007*Math.sin(P*u)*(1-Math.abs(side))+.004*(1-row*.2)),cs=Math.cos(angle),sn=Math.sin(angle);
  let k=.49+.16*Math.cos(th-.8)+.09*(1-Math.abs(side))+.13*(1-u)-.065*Math.sin(phaseJ(j)+u*4.),shade=colorBetween(0x855022,0xffc252,k);shade.lerp(C(0x975522),.34*S(.65,1,u));
  return[V(cs*(.238*rz+lift),.035+sn*(.247*rz+lift)+.044*(z/.44),z),shade,1,u,side]})}
 function phaseJ(j){return j*1.17}
 mesh(crow,body.geo(),vertexSolid,'Thân và lông cổ');head.position.set(0,.281,.413);
 const hd=batch();hull(hd,[0,.006,.001],[.171,.160,.206],gold,.009);
 function bill(B,lower){const pa=lower?[0x1e1419,0x38211a,0x774722]:[0x291c22,0x503123,0x9e6d3c];loft(B,16,14,(u,v)=>{let a=TA*v,k=Math.pow(1-u,.76),w=(lower?.092:.121)*k+.002,y=(lower?-.022:.013)+(lower?.026:.049)*Math.sin(P*u)-.112*u*u;
 return[V(Math.cos(a)*w,y+Math.sin(a)*(lower?.034:.058)*k,.107+.300*u),colorBetween(pa[0],pa[2],.27+.49*(.5+.5*Math.sin(a))+.16*u)]})}bill(hd,false);bill(hd,true);
 for(let s of [-1,1]){hull(hd,[s*.135,.051,.072],[.042,.053,.104],[0x21181e,0x492616,0x775226]);vane(hd,[s*.11,.119,.091],[s*.147,.105,-.13],.038,blackGold,.024,.025);let eye=mesh(head,sph,eyeMat,'Mắt trắng');eye.position.set(s*.170,.063,.089);eye.scale.set(.027,.032,.041)}
 mesh(head,hd.geo(),vertexSolid,'Mỏ ngắn khoằm và đầu');const tailB=batch();
 for(let i=-3;i<=3;i++){let k=i/3;vane(tailB,[k*.073,.062,-.27],[k*.24,.102-.056*Math.abs(k),-.72+.16*Math.abs(k)],.064,i%2?gold:blackGold,0,.036)}mesh(tail,tailB.geo(),wingSolid,'Bảy lông đuôi xòe');
 const legs=[];
 for(let k=0;k<3;k++){const a=[[-.195,-.09,-.075],[.022,-.123,.284],[.189,-.09,-.043]][k],leg=G(crow,'Chân '+(k+1)),b=batch();leg.position.set(...a);if(k===1)leg.scale.y=1.15;hull(b,[0,-.015,.005],[.061,.110,.068],blackGold,-.018);
 const xx=(k-1)*.105,zz=k===1?.173:-.097;
 const j=[xx*.52,-.18,-.055],ank=[xx,-.36,zz],toe=[xx,-.393,zz+.084];bone(b,[0,-.039,0],j,.042,.029,bronze);bone(b,j,ank,.039,.026,gold);bone(b,ank,toe,.025,.020,bronze);
 for(let d=-1;d<=1;d++){let f=[xx+d*.061,-.412,zz+.177-(Math.abs(d)*.031)],g=[f[0]+d*.013,-.435,f[2]+.022];bone(b,toe,f,.019,.012,gold);bone(b,f,g,.012,.002,dusk)}
 bone(b,ank,[xx,-.39,zz-.069],.018,.004,gold);mesh(leg,b.geo(),vertexSolid,'Móng quạ');legs.push(leg)}
 for(let s of [-1,1]){
 const arm=G(crow,'Cánh '+(s<0?'trái':'phải')),outer=G(arm,'Phiến cánh ngoài');arm.position.set(s*.17,.086,.094);outer.position.set(s*.6325,.048,.124);
 const B=batch(),O=batch();
 // Cambered continuous underwing: the feather tips remain separate, but not a skeletal comb from behind.
 function wingSkin(out,dstLo,dstHi,isArm){loft(out,16,12,(u,v)=>{let xx=mix(dstLo,dstHi,u),y=.016+.055*Math.sin(P*v)+.022*Math.sin(P*u),edge=isArm?.15+.048*u:.12-.08*u,
 chord=isArm?.45-.027*u:.47*(1-.76*S(.12,1,u)),z=edge-chord*v-.11*u*u;
 return[V(s*xx,y-.039*v,z),colorBetween(0x51271b,0xcf7c29,.28+.39*(1-v)+.19*u+.055*Math.sin(14*u))]})}
 wingSkin(B,.003,.67,true);wingSkin(O,-.04,.76,false);hull(B,[s*.18,.045,.006],[.23,.057,.118],blackGold,.008);
 for(let i=0;i<8;i++){let q=i/7;vane(B,[s*(.018+.53*q),.054+.027*q,.099+.075*q],[s*(.104+.57*q),-.017-.064*Math.sin(P*q),-.40+.10*q],.095-.013*q,i%3===0?gold:blackGold,s*.033,.049)}
 for(let i=0;i<8;i++){let q=i/7;vane(B,[s*(.015+.52*q),.084,.12+.04*q],[s*(.11+.55*q),.030,-.185+.12*q],.069,i%2?gold:blackGold,s*.018,.034)}
 for(let i=0;i<9;i++){let q=i/8,tipX=.825-.43*q*q-.11*Math.cos(P*q),tipZ=.065-.80*q+.105*Math.sin(P*q);
 vane(O,[s*(.016+.055*(1-q)),.026+(1-q)*.025,.033-.17*q],[s*tipX,.012-.089*Math.sin(P*q)+.083*(1-q),tipZ],.083+.017*Math.sin(P*q),i%3===0?gold:blackGold,s*(.067+.028*q),.030+.023*(1-q))}
 for(let i=0;i<6;i++){let q=i/5;vane(O,[s*.005,.064,.04-.14*q],[s*(.40-.19*q),.023,.04-.34*q],.067,i%2?gold:blackGold,s*.037,.041)}
 mesh(arm,B.geo(),wingSolid,'Lông thứ cấp và lông phủ');mesh(outer,O.geo(),wingSolid,'Chín lông sơ cấp');
 wings.push({s,arm,outer})}
 // Prop anchored to the living hand; the bird finds this exact perch again if the player moves.
 const spear=G(root,'Thương Xích Ô'),perch=G(spear,'Chỗ quạ đậu');perch.position.set(0,1.75,0);
 const staff=batch();bone(staff,[0,-.95,0],[0,1.50,0],.038,.037,dusk);bone(staff,[0,-.28,0],[0,.19,0],.054,.052,bronze);
 for(let i=0;i<6;i++)bone(staff,[0,.92+i*.077,0],[0,.956+i*.077,0],.050,.050,gold);
 loft(staff,14,8,(u,v)=>{let a=TA*v,r=Math.pow(Math.sin(P*u),.70)*(.129-.055*u)+.004;return[V(r*Math.cos(a),1.33+.46*u,.48*r*Math.sin(a)),colorBetween(0x4b2b21,0xffd983,.45+.48*Math.sin(a)+.082*u)]});mesh(spear,staff.geo(),vertexSolid,'Thân thương');
 const quills=[];for(let i=0;i<6;i++){let q=G(spear,'Lông khóa chân thương'),geo=batch(),a=TA*i/6;q.position.set(.04*Math.cos(a),1.40,.04*Math.sin(a));vane(geo,[0,0,0],[.18*Math.cos(a),.34,.18*Math.sin(a)],.048,gold,0,.026);mesh(q,geo.geo(),wingSolid);quills.push(q)}

 // Closed flame envelopes, painted by the approved Xích Ô palette. Plane light is only the cast light on stone.
 const fireVS=`varying vec2 U;varying vec3 PP;uniform float tm,tip,seedA;void main(){U=uv;PP=position;float z=uv.y,a=uv.x*6.283185;
 float twist=.38*sin(z*3.4-tm*5.1+seedA)+.23*sin(z*6.+tm*2.+seedA);float ca=cos(twist),sa=sin(twist);
 vec3 q=position;q.xz=mat2(ca,-sa,sa,ca)*q.xz;q.x+=z*z*.28*sin(z*6.7+tm*4.8+seedA);q.z+=z*z*.24*sin(z*4.5+tm*3.5+seedA);gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}`;
 const fireFS=`uniform float tm,tip,seedA,fade;varying vec2 U;varying vec3 PP;`+noise+`void main(){float a=U.x*6.283185,z=U.y;
 vec2 v=vec2(cos(a),sin(a));float n=fb(vec3(v*2.7,z*4.2-tm*4.3+seedA)),m=fb(vec3(v*8.+n*1.9,z*8.-tm*7.8+seedA));
 float swirl=.5+.5*sin(a*3.+z*3.5+n*7.2-tm*1.6+seedA);
 float top=.42+.26*n+.22*swirl+.14*m;float cut=top-z;if(cut<-.025)discard;
 float rim=pow(abs(sin(a*2.+2.1*n+z)),2.);float internal=.5+.5*sin(a*4.+m*6.-z*5.+tm*2.1);
 float ember=.007+.20*n+.105*m+.285*smoothstep(-.05,.5,cut)+.14*swirl+.087*exp(-z*4.)+.11*pow(internal,3.)-.11*rim;
 float h=min(mix(.80,.775,tip),ember);gl_FragColor=vec4(fire(h),fade*smoothstep(-.025,.065,cut)*(.85+.15*m));`+glEnd+'}';
 function flameGeo(){let p=[],uv=[],is=[],A=36,B=16;for(let i=0;i<=A;i++)for(let j=0;j<=B;j++){let a=i/A*TA,z=j/B,
 r=(.28+.74*Math.pow(Math.max(0,Math.sin(P*z)),.74))*(1-.78*z)*(1+.13*Math.sin(a*3.+z*4.)+.08*Math.cos(a*5.-z*4.));p.push(r*Math.cos(a),z,r*Math.sin(a));uv.push(i/A,z);if(i<A&&j<B){let x=i*(B+1)+j;is.push(x,x+1,x+B+1,x+1,x+B+2,x+B+1)}}let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(is);g.computeBoundingSphere();return g}
 const flameG=flameGeo();
 function flame(p,n,k){const m=new T.ShaderMaterial({vertexShader:fireVS,fragmentShader:fireFS,uniforms:{tm,seedA:{value:.7+k*2.27},tip:{value:k>=5?1:0},fade:{value:1}},transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true});return mesh(p,flameG,m,n)}
 const lamps=[],startA=.715,orbitR=6.25,orbitT=t=>cl((t-.50)/1.30),ang=t=>startA+TA*orbitT(t);
 function orbit(t){let a=ang(t),u=orbitT(t);let lift=S(1.665,1.80,t);return V(orbitR*Math.sin(a)-2.05*lift,2.25+.95*u+.25*Math.sin(TA*u+.18)+1.25*lift,orbitR*Math.cos(a)-2.10*lift)}
 const lamBody=batch();
 loft(lamBody,12,40,(u,v)=>{let a=v*TA,k=.12+.20*Math.pow(u,.72),wave=.025*u*u*(.55+.45*Math.cos(5*a));return[V(k*Math.cos(a),u*.174+wave,k*Math.sin(a)),colorBetween(bronze[0],bronze[3],.17+.48*u+.22*Math.pow(.5+.5*Math.sin(5*a),3))]});
 loft(lamBody,5,40,(u,v)=>{let a=TA*v,k=.322*(1-u);return[V(k*Math.cos(a),.183-.046*Math.sin(P*u)+.018*Math.cos(5*a)*(1-u),k*Math.sin(a)),colorBetween(0x482017,0xee922e,.38+.44*(1-u))]});
 for(let j=0;j<3;j++){let a=TA*j/3;bone(lamBody,[.10*Math.cos(a),.002,.10*Math.sin(a)],[.175*Math.cos(a),-.085,.175*Math.sin(a)],.027,.010,bronze)}
 const lampG=lamBody.geo();
 const shaftLight=new T.PointLight(0xff8b32,0,8,2),blastLight=new T.PointLight(0xff7021,0,10,2);root.add(shaftLight,blastLight);
 const jetWake=[];for(let i=0;i<5;i++){let drop=.62+.26*i,at=2.35+.08*i,q=orbit(drop),center=V(q.x*.75,1.25,q.z*.75),lamp=G(root,'Chúc '+(i+1)),cup=mesh(lamp,lampG,glowMat,'Chén đèn'),f=flame(lamp,'Lửa đèn',i);f.position.y=.145;
 const pillar=G(root,'Cột hỏa '+(i+1)),pl=flame(pillar,'Cột nhỏ hướng tâm',i+5),sleeve=flame(pillar,'Lưỡi lửa tiền cảnh',i+15);sleeve.position.set(.13,.03,.074);pillar.position.copy(center);lamps.push({i,drop,at,spawn:q,center,lamp,cup,f,pillar,pl,sleeve})}
 const floorVS=`varying vec2 U;void main(){U=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,floorFS=`uniform float tm,te,heat,phase;varying vec2 U;`+noise+`void main(){float r=length(U);float n=fb(vec3(U*6.4+phase,phase));float m=no(vec3(U*19.,phase));float b=exp(-3.6*r*r);float lip=exp(-pow((r*.93+.079*sin(atan(U.y,U.x)*5.+phase)-.32)/.145,2.));
 float ash=smoothstep(.52,.78,n+.22*m)*b*te;float glow=heat*b*(.55+.35*n+.10*m);float a=clamp(ash*.73+glow*.63,0.,.79)*(1.-smoothstep(.76,1.,r));
 vec3 k=mix(vec3(.035,.018,.015),mix(vec3(.65,.091,.015),vec3(1.14,.345,.045),lip*.42+n*.27),clamp(glow*1.28,0.,1.));gl_FragColor=vec4(k,a);`+glEnd+'}';
 const floorG=new T.PlaneGeometry(2.8,2.8);for(let q of lamps){let m=new T.ShaderMaterial({uniforms:{tm,te:{value:0},heat:{value:0},phase:{value:q.i*1.37}},vertexShader:floorVS,fragmentShader:floorFS,transparent:true,depthWrite:false});q.pool=mesh(root,floorG,m,'Ánh đèn và tro dưới sàn');q.pool.rotation.x=-P/2;q.pool.position.set(q.center.x,.017,q.center.z);q.pool.renderOrder=1}
 const fallingFeatherG=batch();vane(fallingFeatherG,[0,0,-.22],[.11,.029,.64],.105,gold,-.060,.095);const falling=mesh(root,fallingFeatherG.geo(),wingSolid,'Sợi lông rũ khỏi thương');
 // Thin iridescent edge restricted to the falling feather, never applied to the large fire masses.
 const rimB=batch();for(let s of [-1,1]){let A=V(0,0,-.22),Z=V(.11,.029,.64),d=Z.clone().sub(A),span=V(d.z,0,-d.x).normalize();let last;
  let kcols=[0xb6a475,0xc08b7e,0xa394b0,0x76a4aa,0x90aa7c];for(let i=0;i<=19;i++){let u=i/19,c=Math.sin(P*u),p=A.clone().lerp(Z,u).addScaledVector(span,-.060*c*u+s*.098*c**.7);p.y+=.095*c+.004;
  if(last)bone(rimB,last.toArray(),p.toArray(),.006,.006,[kcols[(i+1)%5],kcols[(i+2)%5],kcols[i%5],0xc5bda9]);last=p}}
 mesh(falling,rimB.geo(),glowMat,'Viền ngũ sắc rất nhạt');
 const N=188,pts=new Float32Array(N*3),col=new Float32Array(N*3),radii=new Float32Array(N),pointsG=new T.BufferGeometry();
 for(let [key,arr,sz] of [['position',pts,3],['color',col,3],['size',radii,1]])pointsG.setAttribute(key,new T.BufferAttribute(arr,sz).setUsage(T.DynamicDrawUsage));
 const speck=new T.ShaderMaterial({vertexColors:true,transparent:true,depthWrite:false,uniforms:{},vertexShader:`attribute float size;varying vec3 vc;void main(){vc=color;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=clamp(size*430./max(.2,-p.z),.03,9.);gl_Position=projectionMatrix*p;}`,fragmentShader:`varying vec3 vc;void main(){vec2 p=gl_PointCoord*2.-1.;float k=1.-dot(p,p);if(k<=0.||dot(vc,vc)<.0001)discard;gl_FragColor=vec4(vc,min(1.,k*1.7));`+glEnd+'}'});
 const sparks=new T.Points(pointsG,speck);sparks.frustumCulled=false;root.add(sparks);let rr=Array.from({length:N},()=>[R(),R(),R(),R(),R()]);
 const resting=V(),hand=V(),up=V(0,1,0),aim=V(),endDive=V(-2.83,1.56,-7.13),retMid=V(-6.3,3.63,-.19),hover=orbit(1.80),origin=caster.root.position.clone();
 endDive.set(-hover.x,0,-hover.z).normalize().multiplyScalar(7.38);endDive.y=1.37;
 const safeReturns={env:null,hand:null};
 function actualReturnHand(){ // On release, the playable mannequin replaces the original. Read its corresponding joint when present.
   if(caster.root.visible)return caster.j.tayP;
   const env=scene.children.find(x=>x.userData?.key&&x.userData?.floor);
   if(!env)return caster.j.tayP;
   if(env!==safeReturns.env){safeReturns.env=env;let original=caster.j.tayP,keys=[];while(original!==caster.root&&original.parent){keys.unshift(original.parent.children.indexOf(original));original=original.parent}
    const real=env.children.find(x=>x.isGroup&&!x.isLight&&x.children.length===1&&x.children[0].isGroup);
    safeReturns.actor=real;let hand=real;for(const k of keys)hand=hand?.children?.[k];safeReturns.hand=hand||null;
   }return safeReturns.hand||caster.j.tayP;
 }
 let perchYaw=0;const qactor=new T.Quaternion(),forward=V();
 function getPerch(t){if(t<meta.tha||caster.root.visible)caster.pose(t>=meta.tha ? {} : {van:-.18+.36*S(.09,.48,t),vaiP:[-.72-.59*env(.06,.36,.57,.88,t),.36,0],khuyuP:.57-.21*env(.04,.40,.53,.86,t),vaiT:[-.31,.27],khuyuT:.47,cui:.14*(1-S(.23,.49,t)),cuiDau:.15-.32*S(.23,.48,t),goiP:.15});
  caster.root.updateMatrixWorld(true);const hj=actualReturnHand(),actor=hj===caster.j.tayP?caster.root:safeReturns.actor;actor.updateWorldMatrix(true,true);hj.getWorldPosition(hand);forward.set(0,0,1).applyQuaternion(actor.getWorldQuaternion(qactor));const y=perchYaw=Math.atan2(forward.x,forward.z);
  aim.set(-.37+.12*env(.05,.31,.54,.83,t),.74,.53+.13*env(.06,.27,.50,.83,t)).normalize().applyAxisAngle(up,y);
  spear.scale.setScalar(1-.997*S(4.28,4.497,t));spear.position.copy(hand);spear.quaternion.setFromUnitVectors(up,aim);spear.updateMatrixWorld(true);perch.getWorldPosition(resting);resting.y+=.265;
 }
 function bezier(A,B,C,D,u){let a=(1-u)**3,b=3*(1-u)**2*u,c=3*(1-u)*u*u,d=u**3;return V(A.x*a+B.x*b+C.x*c+D.x*d,A.y*a+B.y*b+C.y*c+D.y*d,A.z*a+B.z*b+C.z*c+D.z*d)}
 function xyz(t){if(t<.22)return resting.clone().add(V(0,.035*Math.sin(t*38),0));
  if(t<.5){let a=resting.clone(),b=a.clone().add(V(.52,1.15,-.82)),d=orbit(.5),c=d.clone().add(V(-1.19,.36,.24));return bezier(a,b,c,d,S(.22,.5,t))}
  if(t<=1.80)return orbit(t);
  if(t<2.1)return hover.clone();
  if(t<2.30){let k=S(2.1,2.3,t),h=hover.clone();const p=h.lerp(endDive,k);p.y=mix(hover.y,1.37,S(0,.57,k))+.10*Math.sin(P*k);return p}
  if(t<2.94){let u=S(2.30,2.94,t),A=endDive.clone(),D=resting.clone().add(V(0,.16,0));return bezier(A,retMid,resting.clone().add(V(-3.92,1.51,-.97)),D,u)}
  return resting.clone().add(V(0,.16*(1-S(2.94,3.1,t))+.019*Math.sin((t-3.14)*7.)*S(3.05,3.25,t),0))}
 const birdYaws=[-.91,.16];function angleLerp(a,b,k){let d=Math.atan2(Math.sin(b-a),Math.cos(b-a));return a+d*k}
 const trailN=19,trailP=new Float32Array(trailN*2*3),trG=new T.BufferGeometry(),trC=[];
 {let ix=[],uv=[];for(let i=0;i<trailN;i++){for(let j=0;j<2;j++){uv.push(i/(trailN-1),j);trC.push(.95,.29,.06)}if(i<trailN-1){let a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}}trG.setAttribute('position',new T.BufferAttribute(trailP,3).setUsage(T.DynamicDrawUsage));trG.setAttribute('uv',new T.Float32BufferAttribute(uv,2));trG.setIndex(ix)}
 const trM=new T.ShaderMaterial({vertexShader:'varying vec2 U;void main(){U=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 U;void main(){float a=pow(1.-U.x,2.)*sin(U.y*3.14159)*.45;gl_FragColor=vec4(vec3(1.2,.29,.04),a);`+glEnd+'}',transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true});let tr=mesh(root,trG,trM,'Trace courte du plongeon');tr.frustumCulled=false;
 function birdAt(t){const p=xyz(t),v=xyz(t+.002).sub(xyz(t-.002)),travel=Math.atan2(v.x,v.z);const roostYaw=perchYaw-.67,orbYaw=P*.5+ang(Math.max(.5,Math.min(1.8,t))),diveYaw=Math.atan2(endDive.x-hover.x,endDive.z-hover.z);
 let yaw=t<.50?angleLerp(roostYaw,orbYaw,S(.20,.5,t)):t<=1.8?orbYaw:t<2.1?angleLerp(angleLerp(orbYaw,1.03,S(1.8,1.98,t)),diveYaw,S(2.03,2.10,t)):t<2.30?diveYaw:t<2.94?angleLerp(t<2.37?diveYaw:travel,t<2.37?travel:roostYaw,t<2.37?S(2.30,2.37,t):S(2.71,2.94,t)):roostYaw;
 let flapIn=env(.16,.44,.51,.66,t),stroke=(t-.62)/.26*TA,phase=((stroke/TA)%1+1)%1,periodic=phase<.24?mix(-.98,.94,S(0,.24,phase)):phase<.45?mix(.94,.16,S(.24,.45,phase)):phase<.77?.16:mix(.16,-.98,S(.77,1,phase)),beat=env(.40,.54,1.76,1.84,t),glide=beat*.13,hold=S(1.78,1.93,t)*(1-S(2.28,2.41,t)),land=env(2.31,2.52,2.83,3.06,t),active=S(.17,.40,t)*(1-S(2.76,3.03,t));
 let scale=mix(.54,1,S(.03,.45,t))*(1-.31*S(2.88,3.12,t));crow.scale.setScalar(scale);crow.position.copy(p);
 let bank=(.34+.37*Math.sin(ang(t)*1.7))*beat+(.14+.11*Math.sin(t*15))*land-.20*env(2.1,2.14,2.26,2.36,t),pitch=-.20*flapIn+.15*beat-.45*env(2.1,2.14,2.21,2.32,t)-.12*land;
 const pitchToPath=-Math.atan2(v.y,Math.max(1e-8,Math.hypot(v.x,v.z)));const diving=env(2.08,2.125,2.26,2.316,t);
 pitch=mix(pitch,Math.max(-.77,Math.min(.96,pitchToPath)),diving);crow.rotation.set(pitch,yaw,bank+.27*diving,'YXZ');let fold=1-active+(.87-.265*diving)*hold;
 for(const {s,arm,outer} of wings){let wingUp=.12+.52*flapIn+.64*periodic*beat*(.9-.46*glide)+.37*Math.cos((t-2.42)*TA/.23)*land+.085*Math.sin(t*29)*env(3.12,3.23,3.48,3.64,t);
 arm.position.y=.086-.082*fold;arm.position.z=.094-.081*fold;arm.scale.set(1-.20*fold,1,1-.07*fold);arm.rotation.set(-.10+.16*fold,s*(.012+1.12*fold),s*(wingUp-.31*fold),'YZX');outer.rotation.set(.13+.16*fold,s*(.10+1.25*fold+.12*(1-periodic)*beat),s*(.10-.25*periodic*beat-.36*fold),'YZX')}
 head.rotation.set(-.10+.23*env(1.78,2.0,2.08,2.18,t)+.16*env(3.15,3.36,3.50,3.78,t),.19*Math.sin(t*4.25),-.046*Math.sin(t*7));
 tail.rotation.z=.18*Math.sin(t*26)*env(3.10,3.24,3.53,3.64,t);tail.rotation.x=.10+.12*Math.sin(stroke)*beat+.37*hold;
 for(let k=0;k<legs.length;k++){const outward=(k-1)*.062;legs[k].rotation.set(-.40*active-.62*env(2.08,2.12,2.27,2.38,t)+.49*hold+.15*Math.sin(stroke+k*.51)*beat,outward,outward)}
 shaftLight.position.copy(p).add(V(-.39,.65,.61));shaftLight.intensity=(2.05+2.55*active)*(1-.34*hold);shaftLight.color.setHex(0xffb14d);
 tr.visible=t>2.105&&t<2.37;if(tr.visible){let end=new T.Vector3();for(let i=0;i<trailN;i++){let f=i/(trailN-1),h=xyz(Math.max(2.10,t-.079*f)),w=.125*Math.sin(P*f)**.65*env(2.10,2.15,2.28,2.37,t);for(let k=0;k<2;k++){end.copy(h);end.y+= (k?1:-1)*w-.01;let idx=(i*2+k)*3;trailP[idx]=end.x;trailP[idx+1]=end.y;trailP[idx+2]=end.z}}trG.attributes.position.needsUpdate=true}
 for(let i=0;i<6;i++){let q=quills[i],a=i*TA/6,z=.17+.85*env(.015,.16,.23,.36,t)+.23*env(3.06,3.26,3.46,3.59,t);q.scale.set(1+.61*z,1-.11*z,1+.61*z);q.rotation.z=Math.cos(a)*z*.26;q.rotation.x=-Math.sin(a)*z*.26}
 let leaf=cl((t-3.19)/1.22),flick=S(3.19,3.30,t);falling.visible=t>3.19&&t<4.48;
 if(falling.visible){falling.position.copy(resting).add(V(-.12+flick*(.22+.30*Math.sin(leaf*TA)+.62*leaf),-leaf*1.26-.08,.17+.26*Math.sin(leaf*TA*1.13)));falling.rotation.set(.13+leaf*.90,leaf*5.1,.41*Math.sin(leaf*TA*2.));falling.scale.setScalar(flick*(1-S(4.22,4.50,t)))}
 return p}
 function lampAt(t){let intensity=0;const bary=V();for(const q of lamps){let age=t-q.drop,burst=t-q.at,fall=S(0,.17,age),g=S(-.012,.075,age),off=1-S(-.016,.09,burst),signal=env(1.80,1.99,q.at,q.at+.095,t);
 q.lamp.visible=g*off>.002;q.lamp.position.copy(q.spawn).lerp(q.center,fall);q.lamp.scale.setScalar(g*Math.max(.01,off));q.lamp.quaternion.setFromUnitVectors(up,V(-.48*q.center.x/5,.96,-.48*q.center.z/5).normalize());q.lamp.quaternion.slerp(new T.Quaternion(),1-signal);
 q.f.scale.set(.25+.037*Math.sin(t*17+q.i),.71+.095*Math.sin(t*13+q.i*.5),.25);q.f.material.uniforms.fade.value=.94;
 const h=env(-.001,.059,.20,.62,burst);q.pillar.visible=h>.002;q.pillar.position.set(q.center.x,.065,q.center.z);
 let incline=.13+.42*S(.015,.25,burst);q.pillar.quaternion.setFromUnitVectors(up,V(-incline*q.center.x/4.7,1,-incline*q.center.z/4.7).normalize());
 let y=.5+3.7*S(-.001,.12,burst),r=.42+.52*h;q.pl.scale.set(r*.42,y*.50*(.65+.35*h),r*.42);q.pl.material.uniforms.fade.value=h;q.sleeve.scale.set(r*.30,y*.36,r*.30);q.sleeve.material.uniforms.fade.value=h*.73;
 let heat=g*(.42+.13*Math.sin(t*12+q.i))*(1-S(-.02,.19,burst))+1.24*h;let ash=S(.04,.19,burst)*(1-S(.34,1.60,burst));q.pool.visible=heat+ash>.014;q.pool.material.uniforms.heat.value=heat;q.pool.material.uniforms.te.value=ash;q.pool.scale.setScalar(.57+.51*S(.01,.21,burst));
 bary.addScaledVector(q.center,h*h);intensity+=h*h}blastLight.intensity=7.5*Math.min(intensity,2.4);if(intensity>0)blastLight.position.copy(bary.multiplyScalar(1/intensity)).y=1.02;else blastLight.position.set(0,1.02,0)}
 function ptAt(t,bird){let any=false;for(let i=0;i<N;i++){const [a,b,c,d,e]=rr[i];let p=V(),s=0,h=.57;if(i<125){let qi=i%5,q=lamps[qi],age=t-q.at-.076*a,life=.29+.39*c;const u=cl(age/life);if(age>0&&age<life){let ang=b*TA,rad=u*(.44+1.09*e);p.copy(q.center);p.x+=Math.sin(ang)*rad-q.center.x*.15*u;p.z+=Math.cos(ang)*rad-q.center.z*.15*u;p.y=.25+(.58+2.12*c)*Math.sin(P*u*.79)+.22*u;s=(.032+.079*d)*Math.sin(P*u)**.50;h=.24+.52*(1-u)}}else{let born=.28+a*1.57,age=t-born,life=.18+.36*c;if(age>0&&age<life){let u=age/life;p.copy(xyz(born));p.x+=(b-.5)*.53*u;p.y-=(.12+.56*e)*u*u;p.z+=(d-.5)*.66*u;s=(.023+.040*b)*(1-u);h=.56+.16*(1-u)}}pts.set(p.toArray(),i*3);radii[i]=s;let kc=s>0?colorBetween(0x832910,0xffb44d,h):C(0);col.set([kc.r,kc.g,kc.b],i*3);if(s>.002)any=true}sparks.visible=any;for(const a of Object.values(pointsG.attributes))a.needsUpdate=true}
 let dim=0;const origBefore=scene.onBeforeRender,origAfter=scene.onAfterRender,saved=[];
 scene.onBeforeRender=function(...args){origBefore?.apply(this,args);if(dim>.001){let sceneEnv=scene.children.find(x=>x.userData?.key?.isDirectionalLight);for(const l of sceneEnv?.children||[]){if(l.isDirectionalLight||l.isHemisphereLight){saved.push([l,l.intensity]);l.intensity*=1-dim}}}};
 scene.onAfterRender=function(...args){for(const [l,k] of saved)l.intensity=k;saved.length=0;origAfter?.apply(this,args)};
 const waking=flame(root,'Lửa thu nhỏ trước khi quạ tỉnh',24);
 const duoi=[khoi(root,90,0xff4a10,{cong:true,sang:.95}),khoi(root,40,0xffb04a,{cong:true,sang:1.0})],dq=Array.from({length:90},()=>[R(),R(),R(),R(),R()]);duoi.forEach(o=>o.renderOrder=6);
 function veDuoi(t){const m0=env(.10,.35,2.75,3.05,t);duoi.forEach((o,l)=>o.dat((i,g)=>{const [a,b,c,d,e]=dq[i],u=(t*(1.5+.8*d)+a)%1,age=u*(l?.16:.42),s=t-age;if(s<.06||m0<.01)return;const p=xyz(s),v=xyz(s+.01).sub(xyz(s-.01));v.y=0;v.normalize();const ngang=(b-.5)*2*(e<.6?.62:.18)*(1-.5*u);g(p.x-v.z*ngang,p.y+(c-.5)*.22+.45*u*u,p.z+v.x*ngang,(l?.13:.20+.20*c)*(1-.55*u),m0*(l?.42:.36)*(1-u)*(1-u),a*6+u*2)}))}
 const cotL=[khoi(root,170,0xff3c0a,{cong:true,sang:1.0}),khoi(root,120,0xffa234,{cong:true,sang:1.1}),khoi(root,60,0x2a1a18)],cq=Array.from({length:170},()=>[R(),R(),R(),R()]);cotL.forEach((o,l)=>o.renderOrder=l===2?4:5);
 function veCot(t){cotL.forEach((o,l)=>o.dat((i,g)=>{const q=lamps[i%5],[a,b,c,d]=cq[i],T0=q.at+a*(l===2?.34:.30)-.01,T1=(l===2?.75:.34)+.26*b,u=(t-T0)/T1;if(u<=0||u>=1)return;const cao=(l===1?2.0:l===0?3.3:4.1)*(.45+.75*c),e=1-(1-u)**1.7,y=.12+cao*e,xo=d*TA+u*2.6+y*.9,rad=(l===1?.10:.20)+(l===2?.42:.26)*Math.sin(P*Math.min(1,y/3.2))*(.5+b),ng=.16*y;g(q.center.x*(1-ng*.13)+Math.cos(xo)*rad,y,q.center.z*(1-ng*.13)+Math.sin(xo)*rad,(l===1?.24:l===0?.36:.46)*(.55+.6*b)*(l===2?.6+.9*u:1.1-.55*u),(l===2?.34:l===1?.62:.50)*Math.sin(P*u**.6),d*6+u*3)}))}
 const at=t=>{tm.value=t;veDuoi(t);veCot(t);root.visible=t<4.4995;getPerch(t);dim=.23*env(1.80,1.99,2.27,2.46,t);const bird=birdAt(t);const sleep=S(4.08,4.49,t);crow.scale.multiplyScalar(1-.987*sleep);crow.position.y-=.18*sleep;shaftLight.intensity*=1-sleep;
 spear.scale.setScalar(1-.997*S(4.28,4.497,t));if(t<4.28)spear.scale.setScalar(1);const wake=(1-S(.018,.31,t))*.66;waking.visible=wake>.003;waking.position.copy(resting).y-=.29;waking.scale.set(wake*.37,wake*.98,wake*.37);lampAt(t);ptAt(t,bird);
 for(let i=0;i<enemies.length;i++){let e=enemies[i],p=e.root.position,q=lamps.reduce((a,b)=>Math.hypot(p.x-a.center.x,p.z-a.center.z)<=Math.hypot(p.x-b.center.x,p.z-b.center.z)?a:b);let h=env(q.at,q.at+.045,q.at+.10,q.at+.37,t);e.pose({cui:-.26*h,nghieng:((i%2)?1:-1)*h*.14,vaiT:[-.46*h,.12+.12*h],vaiP:[-.28*h,.12+.17*h],goiT:.19*h,y:-.057*h})}};
 return{update:at,dispose(){scene.onBeforeRender=origBefore;scene.onAfterRender=origAfter;for(let [l,k] of saved)l.intensity=k;saved.length=0;root.removeFromParent();root.traverse(o=>{if(o.geometry)privateResources.add(o.geometry);for(let m of [].concat(o.material||[]))privateResources.add(m);if(o.isLight||o.isInstancedMesh)privateResources.add(o)});for(const r of privateResources)r?.dispose?.();caster.pose();enemies.forEach(e=>e.pose())}};
}
