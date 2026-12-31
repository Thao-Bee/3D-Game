/* Phù Sinh Nhất Phiến: an actual mountain scroll comes out of a folding fan. */
export const meta={id:'phu-sinh-nhat-phien',ten:'Phù Sinh Nhất Phiến',nguoi:'Phó Du Vân',he:'Phong',loai:'Vũ khí · Quạt',giay:4,tha:1.3,bo:'hang',moTa:'Một nét quạt, dãy núi trên giấy bước xuống sân. Mực tan, chỉ còn hạc giấy.',nhip:[[0,'Xoè tranh'],[.4,'Dừng nét'],[.7,'Núi mây ra khỏi giấy'],[1.7,'Mực loãng'],[2.43,'Hạc giấy']]};
export function createEffect({THREE:T,scene,caster,enemies,seed,rng}){
 const root=new T.Group();root.name='Phù Sinh Nhất Phiến';scene.add(root);
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),C=x=>new T.Color(x),G=(a,n)=>{let g=new T.Group();g.name=n||'';a.add(g);return g},M=(a,g,m,n='')=>{let x=new T.Mesh(g,m);x.name=n;a.add(x);return x};
 const P=Math.PI,Q=2*P,cl=u=>Math.min(1,Math.max(0,u)),L=(a,b,q)=>a+(b-a)*q,S=(a,b,t)=>{let u=cl((t-a)/(b-a));return u*u*(3-2*u)},env=(a,b,c,d,t)=>S(a,b,t)*(1-S(c,d,t)),rand=rng(seed^0xf5f);
 const tm={value:0},up=V(0,1,0),F=V(.08,0,-1).normalize(),right=V(-F.z,0,F.x).normalize(),forwardYaw=Math.atan2(F.x,F.z),anchor=V(),base=enemies.map(e=>e.root.position.clone()),saved=new Set();
 const localMat=(c,mt=0,r=.7)=>new T.MeshStandardMaterial({color:c,metalness:mt,roughness:r,side:T.DoubleSide});
 const inkDark=localMat(0x26322e,.08,.66),lacquer=localMat(0x48514b,.20,.44),boneM=localMat(0x89907e,.11,.50),pinM=localMat(0xd2ceb0,.47,.37);
 const END='\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
 const noise=`float hh(vec3 x){x=fract(x*.103);x+=dot(x,x.yxz+19.19);return fract((x.x+x.z)*x.y);}
 float nn(vec3 p){vec3 a=floor(p),r=fract(p);r=r*r*(3.-2.*r);return mix(mix(mix(hh(a),hh(a+vec3(1,0,0)),r.x),mix(hh(a+vec3(0,1,0)),hh(a+vec3(1,1,0)),r.x),r.y),mix(mix(hh(a+vec3(0,0,1)),hh(a+vec3(1,0,1)),r.x),mix(hh(a+vec3(0,1,1)),hh(a+1.),r.x),r.y),r.z);}
 float fb(vec3 p){return .56*nn(p)+.28*nn(p*2.1+2.37)+.16*nn(p*4.32-1.8);}`;
 const shader=(vs,fs,us={},params={})=>new T.ShaderMaterial({vertexShader:vs,fragmentShader:fs+END+'}',uniforms:{tm,...us},...params});
 const fsim=`varying vec2 UV;varying vec3 lp,nw;void main(){UV=uv;lp=position;nw=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
 const kern=[ // The exact same silhouettes are painted on the fan and extruded in the arena.
 [[-.78,.48,.20],[-.49,.70,.17],[-.08,.48,.20],[.27,.87,.15],[.55,.65,.15],[.80,.38,.17]],
 [[-.77,.40,.21],[-.46,.80,.155],[-.18,.65,.14],[.045,1,.172],[.35,.44,.23],[.65,.74,.15],[.845,.46,.14]],
 [[-.79,.36,.18],[-.50,.57,.22],[-.20,.40,.15],[.16,.67,.17],[.51,.72,.20],[.79,.32,.16]]];
 function massShape(q,i,j){let slope=q<0?.63+.10*Math.sin(i*2.2+j):1.01+.17*Math.cos(i*.82+j),d=q/slope;
 const power=1.85+.78*(.5+.5*Math.sin(i*2.31+j*.7)),tower=Math.exp(-1.48*Math.abs(d)**power);
 const shoulder=.49*Math.exp(-1.75*Math.abs((q-.76)/.71)**2.17),notch=.087*Math.exp(-(((q-.27)/.112)**2))*(.5+.5*Math.sin(i*1.9+j));
 return Math.max(tower,shoulder)*(1-notch)*(.99-.026*Math.sin(5.7*q+.71*i))}
 function pass(j,x){return 1-.64*Math.exp(-(((x+.31-.018*j)/.090)**2))-.50*Math.exp(-(((x-.512+.014*j)/.084)**2))}
 function peak(j,x){let s=.050;for(let i=0;i<kern[j].length;i++){let [at,h,r]=kern[j][i];s=Math.max(s,h*massShape((x-at)/r,i,j))}return Math.max(0,1-x*x)**.48*s*pass(j,x)*(.99+.018*Math.cos(30*x+j)+.014*Math.cos(77*x+j*.58))}
 const fan=G(root,'Quạt vẽ núi'),fanArt=G(fan,'Mặt giấy xếp nếp'),N=18,R=1.34,W=2.40,fanBones=[],spin=G(fan,'Gốc nan');const hub=M(spin,new T.CylinderGeometry(.083,.083,.089,16),pinM);hub.rotation.x=P/2;
 const fanVS=`uniform float openG;varying vec2 UV;varying float fSide;void main(){UV=uv;float a=(uv.x-.50)*openG,rad=mix(.19,1.34,uv.y);fSide=position.z;
 vec3 p=vec3(sin(a)*rad,cos(a)*rad,position.z*rad*(.036+.060*(1.-openG/2.40)));gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
 const pksGL=`float peakMass(float q,float i,float j){float sl=q<0.?.63+.10*sin(i*2.2+j):1.01+.17*cos(i*.82+j);float d=q/sl;
 float pw=1.85+.78*(.5+.5*sin(i*2.31+j*.7));float tower=exp(-1.48*pow(abs(d),pw)),sh=.49*exp(-1.75*pow(abs((q-.76)/.71),2.17));
 float z=(q-.27)/.112,no=.087*exp(-z*z)*(.5+.5*sin(i*1.9+j));return max(tower,sh)*(1.-no)*(.99-.026*sin(q*5.7+.71*i));}\n`+kern.map((ks,j)=>
 'float pk'+j+'(float x){float h=.05;'+ks.map(([a,h,r],i)=>'h=max(h, '+h.toFixed(3)+'*peakMass((x-('+a.toFixed(3)+'))/'+r.toFixed(3)+','+i+'. ,'+j+'.));').join('')+'float pa=(x+.31-.018*'+j+'.)/.090,pb=(x-.512+.014*'+j+'.)/.084;return h*(1.-.64*exp(-pa*pa)-.50*exp(-pb*pb))*pow(max(0.,1.-x*x),.48)*(.99+.018*cos(30.*x+'+j+'.)+.014*cos(77.*x+'+(j*.58).toFixed(3)+'));}').join('\n');
 const artM=shader(fanVS,`uniform float tm,drawn;varying vec2 UV;varying float fSide;`+noise+pksGL+`void main(){float theta=(UV.x-.5)*2.40,rad=mix(.19,1.34,UV.y);
 vec2 p=vec2(.5+.5*sin(theta)*rad/(1.34*.93204),cos(theta)*rad/1.34);
 float motion=smoothstep(.035,.40,tm);float grain=fb(vec3(p*vec2(58.,32.),2.3));
 vec3 paper=mix(vec3(.59,.62,.53),vec3(.91,.93,.83),.51+.26*grain+.19*fSide);float x=p.x*2.-1.;float n=fb(vec3(p*vec2(27.,11.),.8));float drift=motion*(.028+.017*sin(5.*p.x))+.008*(n-.5);
 float y=p.y-drift;float far=.47+.43*pk0(x),mid=.28+.5*pk1(x),near=.15+.43*pk2(x);float a=smoothstep(y-.014,y+.017,far)*(1.-smoothstep(.38,.61,far-y));
 float b=smoothstep(y-.016,y+.014,mid)*(1.-smoothstep(.12,.43,mid-y));float c=smoothstep(y-.018,y+.014,near)*(1.-smoothstep(.12,.32,near-y));float edge=exp(-100.*abs(y-mid))*(.55+.45*n);
 float dry=.72+.28*smoothstep(.19,.63,grain+n*.2);vec3 ink=vec3(.033,.052,.044);paper=mix(paper,vec3(.34,.42,.37),a*.77*drawn);paper=mix(paper,ink,(.82*b+.30*edge)*dry*drawn);paper=mix(paper,vec3(.14,.21,.17),c*.82*dry*drawn);
 // A wet calligraphic line walks to one outer pleat; it holds *still* between .40 and .70.
 float w=smoothstep(.032,.395,tm),release=1.-smoothstep(.702,.913,tm),v=clamp((UV.x-.46)/.46,0.,1.);
 float track=.535+.432*smoothstep(0.,1.,v)+.043*sin(6.283185*v)*(1.-v);
 float fw=(.011+.031*pow(sin(v*3.14159),.67))*(.80+.20*sin(v*24.+2.1*n));
 float line=(1.-smoothstep(fw,fw+.008,abs(UV.y-track)))*smoothstep(.445,.485,UV.x)*(1.-smoothstep(.921,.93,UV.x))*smoothstep(v-.045,v+.024,w);
 float drop=1.-smoothstep(.015,.051,length((UV-vec2(.921,.955))*vec2(1.23,.84)));
 float strand=(.74+.26*(.5+.5*sin((UV.y-track)*151.+5.2*v+n*3.)));paper=mix(paper,vec3(.012,.025,.021),release*max(line*strand,drop*w*w)*.87);
 float rim=(1.-smoothstep(.007,.018,abs(UV.y-.971)))*.42;paper=mix(paper,ink,rim);gl_FragColor=vec4(paper,1.);`,{openG:{value:.08},drawn:{value:1}},{side:T.DoubleSide});
 let ps=[],uv=[],ix=[];for(let k=0;k<=2*N;k++)for(let b=0;b<2;b++){let v=k/(2*N);ps.push(0,0,(k%2?-.5:.5));uv.push(v,b);if(k<2*N&&b==0){let i=k*2;ix.push(i,i+2,i+1,i+1,i+2,i+3)}}const fg=new T.BufferGeometry();fg.setAttribute('position',new T.Float32BufferAttribute(ps,3));fg.setAttribute('uv',new T.Float32BufferAttribute(uv,2));fg.setIndex(ix);fg.boundingSphere=new T.Sphere(V(0,.57,0),1.75);const screen=M(fanArt,fg,artM,'Tranh núi mực');screen.frustumCulled=false;
 const ribG=new T.CylinderGeometry(.008,.016,1.28,5),outerG=new T.CylinderGeometry(.021,.030,1.32,7),handle=M(fan,new T.CapsuleGeometry(.047,.26,4,8),lacquer);handle.position.y=-.135;
 for(let i=0;i<=N;i++){let joint=G(fan,'Nan giấy');let o=M(joint,i===0||i===N?outerG:ribG,i===0||i===N?lacquer:boneM);o.position.set(0,.65,-.036);fanBones.push(joint)}
 const lamp=new T.PointLight(0xc0dbc9,0,9,2);root.add(lamp);
 const mountains=[],heights=[2.46,3.644,2.14],widths=[4.85,4.34,4.49],depths=[1.03,1.30,.94];
 const peaksMax=kern.map((ks,j)=>Math.max(...Array.from({length:1401},(_,n)=>peak(j,(n/700)-1))));
 function crest(j,x){return .018+heights[j]*peak(j,x)/peaksMax[j]}
 function geop(j,x,v){
  const c=crest(j,x),ridge=.25*Math.sin(x*4.31+j*1.82)+.15*Math.sin(x*10.19+j*.26),s=Math.abs(v),belly=1-s**1.06;
  let prom=.31*Math.sin(x*8.06+v*2.50+j*.65)+.17*Math.sin(x*18.5+.96*v+j),fold=.5+.5*Math.sin(x*22.3+.90*Math.sin(5.5*x+j)+v*2.+j);
  let yy=c*Math.max(0,belly)**(.79+.24*fold)*(1-.095*s*(1+.67*Math.cos(x*24.3+j+v*2.6))) +.093*(1-s)*Math.max(0,1-x*x);
  let xx=widths[j]*x+yy*(.033+.075*Math.sin(x*9.+j)) +(.14*Math.sin(x*8.3+j)+.10*Math.sin(x*13.2))*s+v*.060;
  return V(xx,yy,ridge+v*depths[j]*(.63+.21*c/heights[j]+.19*(1-x*x))+.17*s*prom)}
 const landV=`varying vec2 UV;varying vec3 LP,NW;void main(){UV=uv;LP=position;NW=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
 const eraseGL=`float keepInk(vec2 uv,vec3 p,float drain,float opening){float x=uv.x*2.-1.,v=uv.y*2.-1.;float n=fb(vec3(p.x*2.62,p.y*1.95,p.z*2.25)+vec3(0.,0.,.2));
 float field=.09+.42*(1.-abs(x))+.28*(1.-abs(v))+.17*n+.13*smoothstep(.07,.92,p.y);
 float edge=smoothstep(drain*1.24-.047,drain*1.24+.085,field);float show=smoothstep(-.06,.063,opening*1.22-.77*abs(x)-.16*abs(v)-.08*n);
 return edge*show;}`;
 const landFS=`uniform float tm,fade,layer,opening;varying vec2 UV;varying vec3 LP,NW;`+noise+eraseGL+`void main(){
 float a=keepInk(UV,LP,fade,opening);if(a<.025)discard;float x=UV.x*2.-1.,v=UV.y*2.-1.;
 float n=fb(vec3(LP.x*2.65,LP.y*2.13,LP.z*2.18)+layer),m=fb(vec3(LP.x*7.+.8*n,LP.y*4.1,LP.z*4.+layer));
 vec3 normal=normalize(NW);float lit=clamp(.5+.53*dot(normal,normalize(vec3(-.65,.71,.37))),0.,1.);
 float axis=LP.x*2.55+.82*sin(LP.y*1.49+LP.x*.79+layer)+.21*sin(LP.y*4.4+LP.x*2.3)+.47*n;
 float fold=.5+.5*sin(axis*3.9);float broad=smoothstep(.19,.90,.52*lit+.30*fold+.20*n+.22*max(0.,normal.y));
 float wash=.145+.43*broad+.18*lit+.15*m;float ledge=exp(-pow((fract(axis*1.45)-.18)/.105,2.))*(.37+.63*(1.-lit));wash-=.28*ledge;
 float fibers=.5+.5*sin((axis*2.75+LP.y*.69)*10.+m*3.3);wash-=.051*smoothstep(.67,.94,fibers)*smoothstep(.18,.61,n);
 vec3 shadow=vec3(.009,.016,.018),mid=vec3(.084,.114,.106),paper=vec3(.78,.81,.75);
 vec3 k=mix(shadow,mid,smoothstep(.12,.56,wash));k=mix(k,paper,smoothstep(.47,.90,wash));
 float ivory=smoothstep(.58,.87,lit+.11*n)*smoothstep(.52,.82,fold+.18*m);k=mix(k,vec3(.89,.90,.80),.21*ivory);
 float topInk=exp(-32.*abs(v+.012*sin(LP.x*11.)))*(.56+.44*n);float rough=.5+.5*sin(LP.x*14.1+LP.y*2.9+n*6.);
 k=mix(k,vec3(.017,.026,.023),.62*topInk+.16*smoothstep(.7,.98,rough)*(1.-lit)*(.4+.6*m));
 float den=smoothstep(.12,.76,normal.x*.65+normal.z*.42+.40*(n-.48));float charcoal=(layer>.5?.41:.17)*den*(1.-.48*ivory);
 k=mix(k,vec3(.035,.049,.044),charcoal);if(layer<.5)k=mix(k,vec3(.54,.62,.57),.28);if(layer>1.5)k*=.87;
 // Water at the foot blooms into an irregular pale passage; the arena remains visible in the valleys.
 float foot=(1.-smoothstep(.055,.62+.34*(n-.5),LP.y));k=mix(k,vec3(.56,.65,.59),foot*.65);
 {float q=1.-abs(v),nb=fb(vec3(LP.x*1.7+layer*3.,LP.y*1.2-tm*.10,LP.z*1.4)),ho=smoothstep(.22,1.,q+.55*(nb-.5));float bui=.5+.5*sin(axis*3.1+LP.y*2.2+m*4.);float muc=clamp(ho*(.40+.60*bui)+.55*topInk*(.4+.6*m)+.28*pow(1.-lit,2.)*smoothstep(.12,.5,q),0.,1.);muc*=layer<.5?.55:layer<1.5?1.:.86;muc*=mix(1.,smoothstep(.30,.52,fb(vec3(LP.x*13.,LP.y*3.2,LP.z*9.))),.45*(1.-ho));vec3 giay=vec3(.80,.83,.78);k=mix(giay,vec3(.020,.032,.034),muc*.95);k=mix(k,vec3(.30,.40,.38),.22*(1.-muc)*(layer<.5?1.:.5));a*=mix(.20+.25*nb,1.,smoothstep(.02,.55,muc+.35*q));}
 float rag=.75+.24*smoothstep(.15,.63,m);float op=layer<.5?.71:layer<1.5?.94:.83;float ends=smoothstep(.004,.10,1.-abs(x));
 gl_FragColor=vec4(k,a*op*ends*rag*(1.-.84*foot)*smoothstep(.008,.19+.11*(n-.5),LP.y));`;
 const sMat=(j,mat,extra={})=>shader(landV,mat,{fade:{value:0},opening:{value:0},layer:{value:j},...extra},{side:T.DoubleSide,transparent:true,depthWrite:true,forceSinglePass:true});
 function mkGeo(p,uv,ix){let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere();return g}
 const strokeFS=`uniform float tm,fade,opening,layer;varying vec2 UV;varying vec3 LP,NW;`+noise+eraseGL+`void main(){float keep=keepInk(UV,LP,fade,opening);if(keep<.04)discard;float n=fb(vec3(LP.x*19.,LP.y*11.,LP.z*16.)),g=noiseInk;
 vec3 i=mix(vec3(.012,.020,.021),vec3(.18,.22,.19),n*.81+layer*.02);float dry=smoothstep(.12,.34,n);gl_FragColor=vec4(i,keep*(.56+.37*n)*dry);`.replace('g=noiseInk','g=0.');
 // Núi thuỷ mặc: ngọn đậm, chân tan vào sương; ba lần mực chồng nhau tạo bề dày, không phải khối đá.
 const mucFS=`uniform float tm,fade,opening,layer,lop;varying vec2 UV;varying vec3 LP,NW;`+noise+`
 float ngon(float x,float s){float h=0.;for(int i=0;i<5;i++){float f=float(i),c=-.82+.41*f+.16*sin(s*3.1+f*2.7),w=.17+.09*fract(sin(s*7.3+f*5.1)*43.7),a=(.42+.55*fract(sin(s*3.7+f*9.3)*17.3))*(1.-.45*c*c),d=(x-c)/w;d*=d<0.?1.18:.82;h=max(h,a*(exp(-1.5*pow(abs(d),1.45))+.16*exp(-pow((abs(d)-1.15)/.35,2.))));}
  return h*.86+.10*(nn(vec3(x*7.,s,1.))-.4)*smoothstep(.1,.5,h)+.045*(nn(vec3(x*23.,s,4.))-.5);}
 void main(){float x=UV.x*2.-1.,y=UV.y,s=layer*2.3+lop*1.7+1.;float n=fb(vec3(x*3.4,y*2.6-tm*.05,s)),m=fb(vec3(x*11.+n,y*7.,s+3.));float loang=.022*(n-.5)+fade*.30*(n-.35);
  float h=ngon(x,s)*(.80+.13*lop)*smoothstep(1.,.72,abs(x))-loang,d=h-y;float trong=smoothstep(-.004-.05*fade,.012+.10*fade,d);if(trong<.01)discard;
  float sau=d/max(h,.05);float dam=exp(-sau*3.1);
  float suon=ngon(x+.05*sau+.02*m,s+.0)-ngon(x-.05,s);float nep=fb(vec3(x*17.+suon*9.+y*3.,y*2.2+x*2.,s*2.));float cau=smoothstep(.50,.66,nep)*smoothstep(.95,.15,sau);
  float vien=smoothstep(.040,.004,d)*(.55+.45*smoothstep(.3,.6,m));float kho=smoothstep(.30,.55,fb(vec3(x*40.,y*9.,s)));
  float muc=clamp(dam*(.42+.35*n)+.50*cau*(.35+.65*kho)*(1.-.4*sau)+.62*vien+.22*step(0.,suon)*dam,0.,1.);muc*=layer<.5?.55:layer<1.5?1.:.85;muc*=1.-.18*lop;
  vec3 giay=mix(vec3(.80,.83,.79),vec3(.50,.58,.57),smoothstep(.1,.75,sau)),k=mix(giay,mix(vec3(.13,.19,.20),vec3(.012,.018,.020),muc),smoothstep(.04,.62,muc));
  float sgn=smoothstep(.98,.42,sau+.35*(n-.5));float a=trong*mix(.13+.30*smoothstep(.30,.0,sau),.97,smoothstep(.05,.55,muc))*sgn;
  float mo=smoothstep(fade*1.25-.10,fade*1.25+.12,.12+.75*n+.35*(1.-sau)*.6),ra=smoothstep(-.05,.10,opening*1.3-abs(x)*.8-.2*n);gl_FragColor=vec4(k,a*mo*ra*(layer<.5?.72:.93));`;
 for(let j=0;j<3;j++){const ridge=G(root,['Núi xa · mực nhạt','Núi giữa · sườn bút đậm','Núi gần · nét khoẻ'][j]);ridge.rotation.y=forwardYaw-P;
 const p=[],uv=[],ix=[],A=156,B=22;for(let a=0;a<=A;a++)for(let b=0;b<=B;b++){let x=-1+2*a/A,v=-1+2*b/B;p.push(...geop(j,x,v).toArray());uv.push(a/A,b/B);if(a<A&&b<B){let k=a*(B+1)+b;ix.push(k,k+1,k+B+1,k+1,k+B+2,k+B+1)}}
 const mat=sMat(j,landFS),m=M(ridge,mkGeo(p,uv,ix),mat,'Thân núi nổi cả hai sườn');m.renderOrder=j*2;
 const sp=[],sv=[],si=[];function mark(from,to,width,style=0){const n=style?22:58,base=sp.length/3;const dx=to[0]-from[0],dv=to[1]-from[1];for(let k=0;k<=n;k++){let u=k/n,fract=Math.sin(P*u),x=L(from[0],to[0],u)+(style?.018*Math.sin(u*4.3+j+from[0]*13)*fract:0),v=L(from[1],to[1],u)+(style?.071*Math.sin(u*5.4+from[0]*17)*fract:0),broad=width*(.014+Math.max(0,fract)**.69)*(.57+.43*(.5+.5*Math.sin(u*18+from[0]*31)));
 for(let s of [-1,1]){let xx=cl((x+1)/2+s*(style?broad*.092:0))*2-1,vv=Math.min(.997,Math.max(-.997,v+s*(style?broad*.18:broad)));let pt=geop(j,xx,vv);pt.y+=.018+style*.004;sp.push(...pt.toArray());sv.push((xx+1)*.5,(vv+1)*.5)}
 if(k<n){let h=base+k*2;si.push(h,h+1,h+2,h+1,h+3,h+2)}}}
 for(let k=0;k<5;k++){let x=-.955+k*.387;mark([x,.002],[Math.min(.97,x+.356),.019],.052+.043*rand())}
 for(let k=0;k<52;k++){let x=-.93+1.86*(k+.35*rand())/52,sg=k%4?1:-1,from=.047+.30*rand(),to=.46+.42*rand();mark([x,sg*from],[x-.05-.13*rand(),sg*to],.047+.065*rand(),1);
 if(k%3===0)mark([x+.010,sg*(from+.02)],[x-.12,sg*(to-.07)],.036,1)}
 // A handful of tiny wind-bent ink pines on actual shoulders give the rocks scale.
 function twig(A,Z,r0,r1,uv0){let z=Z.clone().sub(A).normalize(),ax=V(0,1,0);if(Math.abs(ax.dot(z))>.89)ax=V(0,0,1);let side=ax.cross(z).normalize(),per=side.clone().cross(z),base=sp.length/3;
 for(let i=0;i<=3;i++)for(let k=0;k<=5;k++){let u=i/3,a=k*Q/5,r=L(r0,r1,u);let pt=A.clone().lerp(Z,u).addScaledVector(side,Math.cos(a)*r).addScaledVector(per,Math.sin(a)*r);sp.push(...pt.toArray());sv.push(...uv0);if(i<3&&k<5){let h=base+i*6+k;si.push(h,h+6,h+1,h+1,h+6,h+7)}}}
 for(let a=0;a<(j==1?4:3);a++){let xu=[-.46,-.195,.302,.682][a]+(j-1)*.039,dep=.12+(a%3)*.095,p0=geop(j,xu,dep),w=.66+.32*((a+j)%3)/2,H=(j===1?.32:.235)*w;
 let uv0=[(xu+1)*.5,(dep+1)*.5],kink=p0.clone().add(V(-.045,H*.66,.014)),top=p0.clone().add(V(.047,H,0));twig(p0,kink,.018,.013,uv0);twig(kink,top,.013,.003,uv0);
 for(let n=0;n<3;n++){let r=H*(.49-.084*n),baseY=.42+.21*n,dir=(n+a)%2?1:-1,at=p0.clone().lerp(top,baseY),tip=at.clone().add(V(dir*r,.038,(n-1)*.035));twig(at,tip,.012,.006,uv0);
 const seg=9,b=sp.length/3;for(let k=0;k<seg;k++){let t=Q*k/seg,rx=r*(1.+.22*Math.sin(3.*t+n)),pt=tip.clone().add(V(rx*Math.cos(t),.019*Math.sin(t*3.2+a),rx*.62*Math.sin(t)));sp.push(...pt.toArray());sv.push(...uv0)}let peak=sp.length/3;sp.push(tip.x,tip.y+.037,r*.04+tip.z);sv.push(...uv0);for(let k=0;k<seg;k++)si.push(b+k,b+(k+1)%seg,peak)}}
 const im=sMat(j,strokeFS);const st=M(ridge,mkGeo(sp,sv,si),im,'Cán bút và nét tách ra');st.renderOrder=j*2+1;st.visible=m.visible=false;
 const NX=90,NY=26,rong=widths[j]*1.12,cao3=[4.3,5.2,2.9][j],g3=new T.PlaneGeometry(1,1,NX,NY),q3=g3.attributes.position;for(let i=0;i<q3.count;i++){const x=q3.getX(i)*2,y=q3.getY(i)+.5;q3.setXYZ(i,x*rong,y*cao3,[-1.1,0,1.15][j]-.75*x*x+.16*Math.sin(x*5.+j*2.)*(1-y))}g3.computeVertexNormals();
 const lan=[0,.25,.5].map((d,l)=>{const u3={fade:mat.uniforms.fade,opening:mat.uniforms.opening,layer:{value:j},lop:{value:l}};const mm=shader(landV,mucFS,u3,{side:T.DoubleSide,transparent:true,depthWrite:false});const o=M(ridge,g3,mm,'Lớp mực loang');o.position.z=-d*1.1+.25;o.position.x=(l-1)*.22;o.renderOrder=j*6+2-l;return o});
 mountains.push({j,ridge,mat,im})}
 // Low ink-wash cloud banks. Soft rolled bodies, open ends and calligraphic lines; no square sprites, no smoke balls.
 const clouds=[];const cv=`varying vec2 UV;varying vec3 LP,NW;void main(){UV=uv;LP=position;NW=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
 const cloudFS=`uniform float tm,fade,seedC;varying vec2 UV;varying vec3 LP,NW;`+noise+`void main(){
 float u=UV.x,a=UV.y*6.283185;float r=cos(a);vec3 q=vec3(u*7.3-tm*.55,r*1.45+seedC,sin(a)*1.65);
 float n=fb(q),f=fb(q*2.3+vec3(n*.8,tm*.12,0.));float face=.5+.5*dot(normalize(NW),normalize(vec3(-.23,.89,.34)));
 float stroke=.5+.5*sin(a*3.5+u*9.1+n*6.6);float w=pow(max(sin(u*3.14159),0.),.58);
 float lob=.5+.5*sin(u*13.7+seedC+1.72*n);float coverage=w*(.49+.33*(n-.46)+.20*stroke)*(.29+.74*f)*(.64+.38*lob);if(coverage<.105)discard;
 vec3 k=mix(vec3(.19,.28,.27),vec3(.79,.84,.76),.28+.48*face+.22*n);k=mix(k,vec3(.86,.91,.85),.33*stroke);
 gl_FragColor=vec4(k,fade*smoothstep(.061,.39,coverage)*(.50+.22*face));`;
 function cloudGeo(j,sg){let p=[],uv=[],ix=[],A=78,B=12;const cx=-3.50+1.61*j+sg*.37,len=1.76+.70*rand(),phase=rand()*6.28;
 for(let i=0;i<=A;i++)for(let k=0;k<=B;k++){let u=i/A,tr=cl(Math.sin(P*u)),a=Q*k/B,xx=cx+(u-.5)*len*.91,
 z=.39*Math.sin(u*4.0+phase)+.19*Math.sin(u*8.2+j)+sg*(.64+.15*Math.sin(phase)),y=.22+.26*((j+1)%3)+.09*Math.sin(phase+u*8.)+.12*Math.sin(P*u)+.081*Math.sin(u*12.+phase);
 let swell=.5+.5*Math.sin(phase*1.3+u*12.1);let r=(.086+.27*tr)*(.012+tr**.85)*(.65+.53*swell);p.push(xx+.043*Math.sin(a)*tr,y+Math.sin(a)*r*.73,z+Math.cos(a)*r*1.45);uv.push(u,k/B);if(i<A&&k<B){let h=i*(B+1)+k;ix.push(h,h+1,h+B+1,h+1,h+B+2,h+B+1)}}return mkGeo(p,uv,ix)}
 for(let j=0;j<3;j++){let g=G(root,'Mây bạch lưu '+(j+1)),geos=[],mat=shader(cv,cloudFS,{fade:{value:0},seedC:{value:j*1.46}},{side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true});
 const p=[],uv=[],ix=[];for(let k=0;k<5;k++){let c=cloudGeo(k,(k+j)%2?1:-1),o=p.length/3;p.push(...c.attributes.position.array);uv.push(...c.attributes.uv.array);ix.push(...Array.from(c.index.array,v=>v+o));c.dispose()}let body=M(g,mkGeo(p,uv,ix),mat,'Mây cuộn qua yên núi');body.renderOrder=8+j;clouds.push({g,mat})}
 // One transient brush-mass from the fan's rim into the terrain. Its pulled, dry tip splits into fibres.
 const streamRoot=G(root,'Nét mực thoát giấy');const NIB=46,FP=17,pInk=new Float32Array((NIB+1)*(FP+1)*3),uvInk=[],idxInk=[];
 for(let i=0;i<=NIB;i++)for(let j=0;j<=FP;j++){uvInk.push(i/NIB,j/FP);if(i<NIB&&j<FP){let h=i*(FP+1)+j;idxInk.push(h,h+1,h+FP+1,h+1,h+FP+2,h+FP+1)}}
 const sg=mkGeo(pInk,uvInk,idxInk);sg.attributes.position.setUsage(T.DynamicDrawUsage);sg.boundingSphere=new T.Sphere(V(),12);
 const sm=shader(fsim,`uniform float tm,life;varying vec2 UV;varying vec3 lp,nw;`+noise+`void main(){float u=UV.x,a=UV.y*6.283185;
 float dry=.5+.5*sin(a*14.+5.1*u+2.8*fb(vec3(u*8.,cos(a),tm)));float stride=smoothstep(.12,.74,dry);
 vec3 k=mix(vec3(.032,.045,.04),vec3(.59,.68,.60),.30+.49*stride+.12*sin(a));float endw=smoothstep(0.,.11,u)*(1.-smoothstep(.82,1.,u));gl_FragColor=vec4(k,life*endw*(.24+.71*stride));`,{life:{value:0}},{transparent:true,side:T.DoubleSide,forceSinglePass:true,depthWrite:false});
 let nib=M(streamRoot,sg,sm,'Nét bút bay chẻ ngọn');nib.frustumCulled=false;nib.renderOrder=8;
 function strokeAt(t,from,to){let u=env(.685,.753,1.03,1.31,t);streamRoot.visible=u>.004;if(!streamRoot.visible)return;sm.uniforms.life.value=u;let d=to.clone().sub(from);for(let i=0;i<=NIB;i++){let s=i/NIB,sc=Math.sin(P*s),w=(.018+.33*sc**.71)*u;let cen=from.clone().addScaledVector(d,s);cen.x+=.23*sc*Math.sin(s*7.-1.3);cen.y+=.49*sc-.10*sc*Math.sin(s*5.4);for(let k=0;k<=FP;k++){let a=Q*k/FP,idx=3*(i*(FP+1)+k),tilt=.31*Math.sin(s*4.);
 pInk[idx]=cen.x+w*Math.cos(a)*Math.cos(tilt);pInk[idx+1]=cen.y+w*(.37*Math.sin(a)+Math.cos(a)*Math.sin(tilt));pInk[idx+2]=cen.z+w*.25*Math.sin(a)}}sg.attributes.position.needsUpdate=true}
 // The floor keeps watery, directional brush drag marks, not a rune/sigil or a uniform rectangle.
 const floorMat=shader(fsim,`uniform float tm;varying vec2 UV;varying vec3 lp,nw;`+noise+`void main(){vec2 p=UV*2.-1.;float x=p.x*6.,d=(p.y+1.)*7.;
 float n=fb(vec3(x*1.4,d*.97,5.1)),m=fb(vec3(x*5.1,d*2.3,12.2)),rag=0.;
 float growth=smoothstep(.69,1.69,tm)*12.5,taper=smoothstep(.4,4.1,d)*(1.-.72*smoothstep(8.6,12.6,d));
 float c0=-.31+.74*sin(d*.69-.57)+.56*sin(d*1.13+.65),c1=.70-.55*cos(d*.91+.26),c2=-1.19-.48*sin(d*1.15);
 float w0=.14+.46*taper*(.51+.49*sin(d*.72));float b0=exp(-pow((x-c0+(n-.5)*.49)/w0,2.));
 float b1=exp(-pow((x-c1+.27*(n-.5))/.22,2.))*smoothstep(2.7,4.1,d)*(1.-smoothstep(7.1,9.2,d));
 float b2=exp(-pow((x-c2+.21*(n-.5))/.13,2.))*(1.-smoothstep(2.6,5.,d));
 float wet=smoothstep(d-.20,d+.26,growth)*(1.-smoothstep(1.64+.023*d,3.44+.017*d,tm));float pools=wet*(.56*b0+.42*b1+.38*b2)*smoothstep(.23,.69,n+.14*m);
 float border=smoothstep(0.,.083,UV.y)*(1.-smoothstep(.91,1.,UV.y));vec3 k=mix(vec3(.012,.022,.021),vec3(.22,.29,.26),(.23+.41*m)*b0);
 gl_FragColor=vec4(k,pools*border*.67);`.replace('j=no(vec3(0.))','j=0.'),{},{transparent:true,depthWrite:false});
 const stain=M(root,new T.PlaneGeometry(12,14),floorMat,'Dấu cọ loang trên sàn');stain.rotation.x=-P/2;stain.position.set(.02,.014,-1.15);stain.renderOrder=1;
 // A single folded-paper crane. Each facet carries a distinct paper value, not a bird-shaped billboard.
 const crane=G(root,'Một hạc giấy'),cw=[],paperM=new T.MeshStandardMaterial({vertexColors:true,roughness:.84,metalness:.02,side:T.DoubleSide,emissive:0x313a32,emissiveIntensity:.20});
 const paper=[0xe0e5d6,0xd1dbc9,0xefeee0,0xafbdb1,0x788a82,0xbccbc0,0xd8ded2];
 function faceted(parent,facets,n){let ps=[],colors=[];for(let [a,b,c,k] of facets){ps.push(...a,...b,...c);let k1=C(paper[k]);for(let i=0;i<3;i++)colors.push(k1.r,k1.g,k1.b)}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(ps,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();return M(parent,g,paperM,n)}
 const mid=[0,.185,.04],low=[0,-.115,.008],tailA=[0,.03,-.37],front=[0,.06,.28];
 faceted(crane,[[mid,[.18,.025,-.02],front,2],[mid,front,[-.18,.025,-.02],1],[mid,tailA,[.18,.025,-.02],1],[mid,[-.18,.025,-.02],tailA,2],[low,front,[.18,.025,-.02],4],[low,[-.18,.025,-.02],front,3],[low,[.18,.025,-.02],tailA,3],[low,tailA,[-.18,.025,-.02],5]],'Thân giấy xếp');
 function foldStrip(A,B,Cc,wa,wb,wc,n){let a=V(...A),b=V(...B),c=V(...Cc),f=[];for(let s of [-1,1]){
 let aa=[a.x+s*wa,a.y,a.z],bb=[b.x+s*wb,b.y,b.z],cc=[c.x+s*wc,c.y,c.z],ae=[a.x,a.y+wa*.77,a.z],be=[b.x,b.y+wb*.9,b.z],ce=[c.x,c.y+wc*.50,c.z];
 f.push([aa,bb,ae,s<0?1:3],[bb,be,ae,s<0?2:5],[bb,cc,be,s<0?1:4],[cc,ce,be,s<0?2:5])}return faceted(crane,f,n)}
 foldStrip([0,.05,.19],[.028,.43,.39],[.040,.43,.63],.077,.043,.004,'Cổ và mỏ gấp');
 foldStrip([0,.056,-.18],[-.018,.155,-.51],[-.034,.281,-.77],.074,.047,.003,'Đuôi gấp');
 for(let s of [-1,1]){const g=G(crane,s<0?'Cánh giấy trái':'Cánh giấy phải');g.position.set(s*.11,.07,-.05);
 let a=[0,-.03,.13],b=[s*.24,.12,-.08],c=[s*.84,.24,-.19],d=[s*.28,.021,-.34],e=[s*.065,-.032,-.24],f=[s*.435,.10,-.164];
 faceted(g,[[a,b,f,2],[b,c,f,1],[c,d,f,2],[d,e,f,3],[e,a,f,5],[e,d,a,6]],'Nếp gấp lớn');cw.push({g,s})}
 // Individual fibres on the feather-light paper; a small group of flecks follows the crane, never a second bird.
 const nFib=111,pa=new Float32Array(nFib*3),ca=new Float32Array(nFib*3),sa=new Float32Array(nFib),ra=Array.from({length:nFib},()=>[rand(),rand(),rand(),rand()]),dotG=new T.BufferGeometry();
 for(let [k,a,s] of [['position',pa,3],['color',ca,3],['size',sa,1]])dotG.setAttribute(k,new T.BufferAttribute(a,s).setUsage(T.DynamicDrawUsage));
 const dotM=new T.ShaderMaterial({vertexColors:true,transparent:true,depthWrite:false,vertexShader:'attribute float size;varying vec3 col;void main(){col=color;vec4 q=modelViewMatrix*vec4(position,1.);gl_PointSize=clamp(size*420./max(.3,-q.z),.01,5.7);gl_Position=projectionMatrix*q;}',fragmentShader:`varying vec3 col;void main(){float a=1.-length(gl_PointCoord*2.-1.);if(a<0.||dot(col,col)<.0001)discard;gl_FragColor=vec4(col,a*.86);`+END+'}'});
 const motes=new T.Points(dotG,dotM);motes.frustumCulled=false;root.add(motes);
 const safeHand={env:null,actor:null,h:null},qWorld=new T.Quaternion(),frontV=V();
 function handJoint(){if(caster.root.visible)return [caster.j.tayP,caster.root];let env=scene.children.find(v=>v.userData?.key&&v.userData?.floor);if(!env)return [caster.j.tayP,caster.root];if(env!==safeHand.env){
 safeHand.env=env;let key=[],cur=caster.j.tayP;while(cur!==caster.root&&cur.parent){key.unshift(cur.parent.children.indexOf(cur));cur=cur.parent}const actor=env.children.find(x=>x.isGroup&&x.children.length===1&&x.children[0].isGroup);let h=actor;for(let i of key)h=h?.children?.[i];safeHand.h=h;safeHand.actor=actor}
 return safeHand.h?[safeHand.h,safeHand.actor]:[caster.j.tayP,caster.root]}
 const retainedOrigin=V(.05,1.47,4.88),launch=V(),cTip=V(),target=new T.Vector3(),hor=V(),u0=.70,u1=1.70;
 function fanAt(t){let open=S(0,.4,t),sweep=S(.70,.96,t),rest=S(1.0,1.29,t);
 if(t<meta.tha||caster.root.visible)caster.pose(t>=1.3?{}:{cui:.15*(1-rest),van:-.50*open+.91*sweep-.35*rest,cuiDau:.04-.15*open+.13*sweep,vaiP:[-1.16-.34*open+.27*sweep,-.10+.88*open-.45*sweep,.06],khuyuP:.51+.29*open-.54*sweep+.22*rest,vaiT:[-.43,.14+.26*open-.26*sweep],khuyuT:.38+.29*open-.29*sweep});
 let [h,actor]=handJoint();actor.updateWorldMatrix(true,true);h.getWorldPosition(anchor);frontV.set(0,0,1).applyQuaternion(actor.getWorldQuaternion(qWorld));let ay=Math.atan2(frontV.x,frontV.z);
 fan.position.copy(anchor);fan.rotation.set(-.15-.22*sweep+.19*rest,ay+P-.22+1.30*sweep-.68*rest,-.36-.20*open+1.03*sweep-.56*rest,'YXZ');fan.scale.setScalar(1-.997*S(3.68,3.999,t));
 fan.updateWorldMatrix(true,true);const angle=.072+W*open*(1-.912*S(.88,1.24,t));artM.uniforms.openG.value=angle;artM.uniforms.drawn.value=1-.84*S(.70,1.05,t)+.78*S(2.92,3.49,t);
 for(let i=0;i<=N;i++)fanBones[i].rotation.z=-(i/N-.5)*angle;
 launch.set(Math.sin(angle*.42)*R,Math.cos(angle*.42)*R,0);fan.localToWorld(launch);return launch}
 const gates=[0,.060,.128];function advance(j,t){let g=S(.7+gates[j],1.66+.026*j,t),tailOffset=j*.69*Math.sin(P*cl((t-.70)/1.0))**.76;return 12.5*g-tailOffset-j*1.05*S(.82,1.58,t)}
 function terrain(t){for(let q of mountains){let j=q.j,adv=advance(j,t),sw=S(.70+gates[j],1.06+.026*j,t),gt=cl((t-.7-gates[j])/.41),fade=S(1.76+.091*j,3.20+.10*j,t);
 let fold=env(.85+gates[j],1.26+gates[j],1.45+.06*j,1.83+.06*j,t),mer=S(.70+gates[j],.98+gates[j],t);q.ridge.visible=t>.698+gates[j]&&t<3.35+.12*j;
 let from=launch.clone().lerp(retainedOrigin,S(.7,1.13,t));q.ridge.position.copy(from).addScaledVector(F,adv).addScaledVector(right,j===1?.16:-.18);q.ridge.position.y=L(from.y,.075+.074*j,mer)+.051*fold;
 q.ridge.rotation.set((.033+.023*j)*Math.sin(t*2.7+j)*fold,forwardYaw-P+.025*Math.sin(j*2.1+t*2.3)*sw,.021*Math.sin(j*1.7+t*2.)*sw,'YXZ');
 q.ridge.scale.set(.015+.985*sw*(1.+.047*fade),(.012+(.988*sw))*(1-.24*fade),.08+sw*(1.+.13*fold));
 // The leading shoulder folds in at the arena edge. Keep the 10 m run and 3 m summit, not a clipped corner.
 const edgeBend=S(1.38,1.70,t),weight=j===0?1:j===1?.32:0;q.ridge.scale.x*=1-.54*edgeBend*weight;q.ridge.scale.z*=1-.59*edgeBend*weight;
 q.mat.uniforms.opening.value=q.im.uniforms.opening.value=gt;q.mat.uniforms.fade.value=q.im.uniforms.fade.value=fade;
 const cloud=clouds[j];cloud.g.visible=q.ridge.visible&&gt>.025;cloud.g.position.copy(q.ridge.position);cloud.g.position.y+=.12+.095*j;cloud.g.rotation.copy(q.ridge.rotation);cloud.g.scale.copy(q.ridge.scale);cloud.mat.uniforms.fade.value=sw*(1-S(2.10+.08*j,2.93+.08*j,t))*(.69+.18*fold);
 }const center=mountains[1].ridge.position;target.copy(center).y+=.78*mountains[1].ridge.scale.y;strokeAt(t,launch,target);
 lamp.position.copy(launch).lerp(target,S(.74,1.16,t));lamp.position.y+=.48;lamp.intensity=2.82*env(.025,.31,.43,.68,t)+5.04*env(.70,.99,1.35,1.78,t);stain.visible=t>.7&&t<3.96;
 }
 const flt=(t)=>{let u=cl((t-2.20)/1.56);return V(.24+2.45*u-.45*Math.sin(u*Q),.98+4.70*S(2.20,3.72,t)+.14*Math.sin(u*5.8),-5.42+3.28*u+1.32*Math.sin(P*u))};
 function paperAt(t){let ur=S(2.15,2.65,t),u=cl((t-2.20)/1.53),lift=env(2.25,2.45,3.50,3.91,t);crane.visible=t>2.18&&t<3.999;
 let p=flt(t);crane.position.copy(p);let sc=ur*(1-S(3.73,3.999,t));crane.scale.setScalar(sc*1.40);crane.rotation.set(-.15+.18*Math.sin(u*3.4),-.75+1.68*u,.25*Math.sin(u*5.),'YXZ');
 for(const {g,s} of cw){g.rotation.set(.03+.30*(1-ur),s*(.14+.66*(1-ur)),s*(.22+1.09*(1-ur)+.53*Math.sin((t-2.51)*8.4)*lift),'YXZ')}
 let any=false;for(let i=0;i<nFib;i++){const [a,b,c,d]=ra[i];let loc=V(),scale=0;if(i<78){let j=i%3,q=mountains[j],born=1.75+.78*a,age=t-born,life=.37+.43*c;if(age>=0&&age<life){let u=age/life;loc.copy(q.ridge.position).add(V((b-.5)*7.8+.37*Math.sin(u*3.+a*6),.20+d*1.17+u*(.46+.48*b),.77*Math.cos(b*6.)+.56*u));scale=.023+.043*a;scale*=Math.sin(P*u)**.65}}else{let born=3.36+.43*a,age=t-born,life=.21+.25*b;if(age>=0&&age<life){let u=age/life;loc.copy(flt(born));loc.x+=(d-.50)*(u+.28);loc.y+=u*(.48+c*.38);loc.z+=u*.52;scale=(.027+.045*d)*Math.sin(P*u)**.6}}
 pa.set(loc.toArray(),i*3);let color=scale>.001?C(i<78?0x7e9288:0xdde6d5):C(0);ca.set([color.r,color.g,color.b],i*3);sa[i]=scale;any||=scale>.002}motes.visible=any;for(let a of Object.values(dotG.attributes))a.needsUpdate=true}
 let dim=0;const oldPre=scene.onBeforeRender,oldPost=scene.onAfterRender,memo=[];scene.onBeforeRender=function(...a){oldPre?.apply(this,a);if(dim>.001){let e=scene.children.find(o=>o.userData?.key?.isDirectionalLight);for(let l of e?.children||[])if(l.isDirectionalLight||l.isHemisphereLight){memo.push([l,l.intensity]);l.intensity*=1-dim}}};scene.onAfterRender=function(...a){for(const [l,k] of memo)l.intensity=k;memo.length=0;oldPost?.apply(this,a)};
 function enemyAt(t){const far=advance(0,t);for(let i=0;i<enemies.length;i++){let e=enemies[i],b=base[i],dist=retainedOrigin.clone().sub(b).dot(F)*-1,hit=S(dist-.38,dist+.87,far),extra=S(dist-.18,12.15,far),settle=S(1.74,2.49,t);
 let drag=(1.35+2.18*extra)*hit,side=.12*Math.sin((i+1)*2.442)*hit;e.root.position.copy(b).addScaledVector(F,drag).addScaledVector(right,side);e.pose({cui:-.40*hit*(1-settle),nghieng:.12*Math.sin(i*1.69)*hit*(1-settle),y:-.08*hit*(1-settle),vaiP:[-.64*hit*(1-settle),.12+.17*hit*(1-settle)],vaiT:[-.39*hit*(1-settle),.12+.11*hit*(1-settle)],duiP:-.27*hit*(1-settle),goiP:.46*hit*(1-settle),duiT:.17*hit*(1-settle)})}}
 return {update(t){root.visible=t<3.9995;tm.value=t;dim=.26*env(.37,.49,.693,.87,t);fanAt(t);terrain(t);enemyAt(t);paperAt(t)},dispose(){scene.onBeforeRender=oldPre;scene.onAfterRender=oldPost;for(const [l,k] of memo)l.intensity=k;root.removeFromParent();root.traverse(o=>{if(o.geometry)saved.add(o.geometry);for(let m of [].concat(o.material||[]))saved.add(m);if(o.isLight||o.isInstancedMesh)saved.add(o)});for(const x of saved)x?.dispose?.();caster.pose();enemies.forEach((e,i)=>{e.root.position.copy(base[i]);e.pose()})}};
}
