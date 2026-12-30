// PHÙ VÂN ĐẠI MỘNG — Phó Du Vân, Phong. All state sampled from absolute seconds.
export const meta={id:'phu-van-dai-mong',ten:'Phù Vân Đại Mộng',nguoi:'Phó Du Vân',he:'Phong',loai:'Chiêu Q',giay:6.5,tha:1.6,bo:'dam',moTa:'Một đám mây mơ giữa sân, mượn lam của nước và tím của sét rồi trở về màu trắng.',nhip:[[0,'Mây xuống'],[1,'Vòi gió'],[1.4,'Chạm đất'],[2.14,'Mượn nước'],[3.25,'Mượn sét'],[4.4,'Đứt lốc'],[4.7,'Trả lại mây']],camera:{pos:[8.6,6.2,15.8],look:[0,2.1,-.72],fov:53}};
export function createEffect({THREE:T,scene,camera,caster,enemies,rng,seed}){
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),U=value=>({value}),P=Math.PI,TA=2*P,cl=x=>Math.max(0,Math.min(1,x)),S=(a,b,t)=>{let k=cl((t-a)/(b-a));return k*k*(3-2*k)},L=(a,b,k)=>a+(b-a)*k,RR=rng(seed^0x71b2da21),rd=(a,b)=>L(a,b,RR()),C=x=>new T.Color(x);
const G=new T.Group();scene.add(G);
const rootPos=caster.root.position.clone(),homes=enemies.map(e=>e.root.position.clone()),tmp=new T.Object3D(),q0=V(),q1=V(),q2=V(),q3=V(),center=V(),base=V(),sky=V(),axis=V(),up=V(0,1,0),xUnit=V(1,0,0),zUnit=V(0,0,1);
const water=V(-1.83,.022,-.42),spark=V(.98,.028,-1.04);
const E=`
#include <tonemapping_fragment>
#include <colorspace_fragment>
`;
const N=`
float hash(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.z)*p.y);}
float noise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1)),f.x),f.y),f.z);}
float fbm(vec3 p){return .58*noise(p)+.29*noise(p*2.04+6.2)+.13*noise(p*4.13-9.7);}
`;
function mat(uniforms,vertexShader,fragmentShader,attrs={}){return new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,...attrs})}
function mesh(geo,m,parent=G){let o=new T.Mesh(geo,m);o.frustumCulled=false;parent.add(o);return o}
function plan(t,target){let f=cl((t-1.4)/3);target.set(-3.78+7.3081*f,.0,.15-1.32*f-.48*Math.sin(P*f));return target}
const TOP=8.75;
// Funnel centerline bends under its own lag; canopy is broad enough to remain over both ends of the course.
function spine(t,u,out){let p=cl(u),lag=(.17+.51*p)*p,travel=Math.min(t,4.4),move=S(1.35,1.92,t);plan(travel-lag,out);out.y=.035+TOP*p;out.x+=.75*Math.sin(p*TA-.24)*Math.sin(P*p)*move+.30*p*Math.sin(t*.83);out.z+=.49*Math.sin((p+.10)*TA+t*.67)*Math.sin(P*p)*move+.20*p*Math.sin(t*.83+.74);return out;}
const flowUV=`varying vec2 uv0;void main(){uv0=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const worldV=`varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`;
// A stratiform cloud bank, full 16-unit diameter. Density is evaluated in world space: three
// wind-sheared decks, silver-lit crests, deep charcoal underside and ragged, thinning edge.
const cloudM=mat({time:U(0),uOrigin:U(V()),halfBox:U(V(8.0,1.48,7.45)),amp:U(0),blu:U(0),vio:U(0),ripple:U(0),flash:U(0),eyeFunnel:U(V())},
`varying vec3 worldOut;void main(){worldOut=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(worldOut,1.);}`,
`varying vec3 worldOut;uniform vec3 uOrigin,halfBox,eyeFunnel;uniform float time,amp,blu,vio,ripple,flash;`+N+`
float deck(float y,float center,float width){float q=(y-center)/width;return exp(-q*q);}
void main(){vec3 eye=cameraPosition-uOrigin,dr=normalize(worldOut-cameraPosition),inv=1./dr;
vec3 aa=(-halfBox-eye)*inv,bb=(halfBox-eye)*inv,en=min(aa,bb),ex=max(aa,bb);
float begin=max(0.,max(max(en.x,en.y),en.z)),stop=min(min(ex.x,ex.y),ex.z);if(stop<=begin)discard;
float ds=(stop-begin)/17.,trans=1.;float jitter=.10+.80*hash(vec3(floor(gl_FragCoord.xy),3.57));vec3 sum=vec3(0.);
for(int i=0;i<17;i++){if(trans<.06)break;vec3 loc=eye+dr*(begin+(float(i)+jitter)*ds),p=loc/halfBox*vec3(8.,1.48,7.45);
float r=length(p.xz/vec2(7.87,7.30));if(r>1.18)continue;
float q=atan(p.z,p.x),rot=.09*time+.19*r;
vec2 warp=p.xz+vec2(.46*sin(p.z*.8+rot),.32*cos(p.x*.52-rot));
float big=fbm(vec3(warp*.43,.12*time+1.4)),lobe=noise(vec3(warp*.76,p.y*.9));float speck=noise(vec3(warp*1.82,p.y*2.6-.11*time));
float fringe=r+(big-.5)*.25+.037*sin(q*11.+1.2)+.023*sin(q*21.-time*.15);
float footprint=(1.-smoothstep(.67,1.04,fringe))*(1.-smoothstep(.87,1.,max(abs(p.x)/8.,abs(p.z)/7.45)));if(footprint<.002)continue;
float shelf=-.15+.32*sin(warp.x*.52+warp.y*.34)+.43*(big-.5)+.17*(lobe-.5);
float high=deck(p.y,shelf+.49+.16*lobe,.48)*(.34+.76*lobe);
float mid=deck(p.y,shelf+.03,.40)*(.31+.75*big);
float low=deck(p.y,shelf-.49+.11*sin(warp.x*.87+1.3),.34)*(.30+.63*noise(vec3(warp*.88,p.y*1.2+4.)));
float filament=deck(p.y,shelf-.70+.13*sin(warp.y*.79),.19)*(.20+.80*speck)*smoothstep(.57,.96,r);
float n=clamp(.40*big+.35*lobe+.25*speck,0.,1.);float patches=smoothstep(.18,.72,n);
float bank=max(high*.89,mid*.98)+low*.63+filament*.34;
vec2 near=loc.xz-(eyeFunnel.xz-uOrigin.xz);float funnel=exp(-dot(near,near)*.095)*ripple;
float dip=deck(p.y,-.93,.32)*funnel*.44;
float density=(bank*(.31+.69*patches)+dip)*footprint;
float top=smoothstep(-.47,1.12,p.y+.36*(big-.5));float scallop=smoothstep(.24,.79,.52*lobe+.48*speck);
float silver=clamp(.035+.70*top+.25*scallop+.12*smoothstep(.68,1.,r),0.,1.);
vec3 c=mix(vec3(.018,.027,.040),vec3(.63,.70,.76),silver);
c=mix(c,vec3(.93,.99,1.03),pow(top,1.55)*(.25+.33*scallop));
c*=.62+.49*scallop;
float belt=(.16+.84*funnel)*(.26+.74*big);
c=mix(c,vec3(.10,.29,.58)+c*vec3(.27,.48,.68),blu*belt*.78);
c=mix(c,vec3(.21,.105,.43)+c*vec3(.39,.25,.65),vio*belt*.85);
c+=vec3(.09,.055,.15)*flash*funnel*scallop;
float a=1.-exp(-density*ds*2.38*amp);sum+=c*a*trans;trans*=1.-a;
}float a=1.-trans;if(a<.004)discard;gl_FragColor=vec4(sum/max(.001,a),a);`+E+`}`,{transparent:true,depthWrite:false,side:T.BackSide});
const cloud=mesh(new T.BoxGeometry(1,1,1),cloudM);cloud.name='Tầng mây bạc 16 đơn vị — ba tầng';cloud.renderOrder=5;
// Hanging condensation under the altitude-9 deck. Thin ragged banks have depth and
// remain readable in the game's low forward camera, even when the cloud lid lies overhead.
const apronM=mat({t:U(0),ctr:U(V()),boxHalf:U(V(7.15,2.57,6.62)),amp:U(0),blu:U(0),vio:U(0)},worldV,
`varying vec3 w;uniform vec3 ctr,boxHalf;uniform float t,amp,blu,vio;`+N+`
void main(){vec3 dr=normalize(w-cameraPosition),eye=cameraPosition-ctr,inv=1./dr,aa=(-boxHalf-eye)*inv,bb=(boxHalf-eye)*inv,en=min(aa,bb),ex=max(aa,bb);
float lo=max(0.,max(en.x,max(en.y,en.z))),hi=min(ex.x,min(ex.y,ex.z));if(hi<=lo)discard;
float dt=(hi-lo)/10.,tr=1.;vec3 rgb=vec3(0.);float jitter=.17+.66*hash(vec3(floor(gl_FragCoord.xy),1.6));
for(int i=0;i<10;i++){if(tr<.13)break;vec3 p=eye+dr*(lo+(float(i)+jitter)*dt);
float h=clamp((p.y+boxHalf.y)/(2.*boxHalf.y),0.,1.);float r=length(p.xz/vec2(6.98,6.39));
if(r>1.)continue;float edge=(1.-smoothstep(.70,1.,r))*(1.-smoothstep(.87,1.,max(abs(p.x)/boxHalf.x,abs(p.z)/boxHalf.z)));
if(edge<.002)continue;
vec2 shear=p.xz+vec2(.55*p.y,.28*p.y)+vec2(.12*t,-.16*t);
float field=fbm(vec3(shear*vec2(.48,.66),p.y*.55+.14*t));
float fine=noise(vec3(shear*vec2(1.19,1.75),p.y*.80));
float c0=(h-.40-.13*sin(shear.x*.52+2.*field))/.17;float curtain=exp(-c0*c0);
float c1=(h-.78-.09*sin(shear.y*.51))/.18;float upper=exp(-c1*c1);
float feathers=smoothstep(.39,.77,field*.75+fine*.25);
float hanging=pow(feathers,1.35)*smoothstep(.09,.42,h)*(1.-smoothstep(.94,1.,h));
float density=amp*edge*(.42*curtain*feathers+.27*upper*(.24+.76*field)+.14*hanging);
vec3 c=mix(vec3(.048,.064,.083),vec3(.46,.55,.61),.28+.52*field+.18*fine);
c=mix(c,vec3(.12,.28,.45)+c*.31,blu*.66);c=mix(c,vec3(.24,.13,.39)+c*.29,vio*.68);
float a=1.-exp(-density*dt*.91);rgb+=c*a*tr;tr*=1.-a;}
float a=1.-tr;if(a<.005)discard;gl_FragColor=vec4(rgb/max(.001,a),a);`+E+`}`,{transparent:true,depthWrite:false,side:T.BackSide});
const apron=mesh(new T.BoxGeometry(1,1,1),apronM);apron.name='Sương chân mây loang, kéo dài theo trọng lực';apron.scale.set(14.3,5.14,13.24);apron.renderOrder=1.8;
const shadowM=mat({t:U(0),ctr:U(V()),amp:U(0)},worldV,`varying vec3 w;uniform vec3 ctr;uniform float t,amp;`+N+`void main(){vec2 d=(w.xz-ctr.xz)/vec2(8.,7.3);float r=length(d);float q=fbm(vec3(w.xz*.31,.13*t));float a=amp*(1.-smoothstep(.54,.98,r+(q-.5)*.20))*(.38+.38*q);if(a<.005)discard;gl_FragColor=vec4(vec3(.012,.017,.023),a);`+E+`}`,{transparent:true,depthWrite:false});
const shadow=mesh(new T.PlaneGeometry(18,18),shadowM);shadow.rotation.x=-P/2;shadow.position.y=.020;shadow.renderOrder=-1;

let cloudF=0,waterF=0,thunderF=0,windF=0,lowEnd=0;function body(t){let fold=S(.43,.94,t),rest=S(1.25,1.6,t);caster.pose({cui:.14*Math.sin(P*cl(t/.48))+.04*(1-rest),cuiDau:-.29*Math.sin(P*cl(t/.70)),vaiP:[-.58-.55*(1-rest),.24,-.17],khuyuP:.78-.48*rest,vaiT:[-.19-.89*Math.sin(P*cl(t/.8)),.32,0],khuyuT:.38+.58*Math.sin(P*cl(t/.81)),van:-.23*fold*(1-rest)});}
// Wooden ribbed hand fan actually closes as the yawn finishes.
const fan=new T.Group();caster.j.tayP.add(fan);let wood=new T.MeshStandardMaterial({color:0x5c4630,roughness:.43}),paper=new T.MeshStandardMaterial({color:0xb2d7c6,side:T.DoubleSide,roughness:.85});fan.position.set(0,-.03,.02);fan.rotation.set(-1.1,.1,-.23);const ribs=[],sheets=[];for(let i=0;i<10;i++){let hinge=new T.Group();fan.add(hinge);const rib=mesh(new T.BoxGeometry(.015,.61,.017),wood,hinge);rib.position.y=.30;ribs.push(hinge);if(i<9){let g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(12),3));g.setIndex([0,1,2,1,3,2]);let m=mesh(g,paper,fan);sheets.push(m)}}
function closefan(t){let fold=S(.44,.97,t),spread=L(1.40,.082,fold);for(let i=0;i<10;i++)ribs[i].rotation.z=spread*(2*i/9-1);for(let i=0;i<9;i++){let a=-ribs[i].rotation.z,b=-ribs[i+1].rotation.z,ar=sheets[i].geometry.attributes.position;ar.setXYZ(0,Math.sin(a)*.24,Math.cos(a)*.24,0);ar.setXYZ(1,Math.sin(b)*.24,Math.cos(b)*.24,0);ar.setXYZ(2,Math.sin(a)*.60,Math.cos(a)*.60,.028*Math.sin(i*P));ar.setXYZ(3,Math.sin(b)*.60,Math.cos(b)*.60,.020*Math.cos(i*P));ar.needsUpdate=true;sheets[i].geometry.computeVertexNormals()}}
const lamp=new T.PointLight(0xbfe9e4,0,9,2),groundLamp=new T.PointLight(0xbfe9e4,0,7,2);G.add(lamp,groundLamp);const whiteC=C(0xcbeff1),blueC=C(0x4e9eff),violetC=C(0xb18dff);
function cloudPhase(t){spine(t,1,sky);let down=S(0,.99,t),late=S(4.7,6.5,t),w=S(2.43,2.64,t),l=S(3.58,3.75,t);waterF=w*(1-S(5.31,6.28,t));thunderF=l*(1-S(5.45,6.45,t));cloudF=S(.0,.17,t)*(1-S(5.72,6.5,t));cloudM.uniforms.eyeFunnel.value.copy(sky);sky.x*=.25;sky.z*=.35;sky.y=9.+1.17*(1-down)+late*.76+.055*Math.sin(t*.91);
cloud.position.copy(sky);let horizontal=L(.86,1.0,down)*(1-.22*S(5.96,6.49,t));let bx=8.*horizontal,by=1.45*(1-.26*S(6.1,6.49,t)),bz=7.45*horizontal;
cloud.scale.set(bx*2,by*2,bz*2);cloudM.uniforms.halfBox.value.set(bx,by,bz);cloudM.uniforms.uOrigin.value.copy(sky);cloudM.uniforms.amp.value=cloudF;cloudM.uniforms.time.value=t;cloudM.uniforms.blu.value=waterF;cloudM.uniforms.vio.value=thunderF;cloudM.uniforms.ripple.value=S(1.,1.34,t)*(1-S(5.5,6.18,t));cloudM.uniforms.flash.value=.32*thunderF*Math.max(0,Math.sin(t*7.5))**24;cloud.visible=cloudF>.004;spine(t,.53,q0);lamp.position.copy(q0);lamp.intensity=cloudF*S(1.18,1.59,t)*(8.4+2.4*waterF+1.6*thunderF)*(1-S(4.7,5.85,t));lamp.color.copy(whiteC).lerp(blueC,.73*waterF).lerp(violetC,.54*thunderF);
apron.position.set(sky.x,7.26-.50*down+.51*late,sky.z);apronM.uniforms.ctr.value.copy(apron.position);apronM.uniforms.t.value=t;apronM.uniforms.amp.value=cloudF*(.92-.33*S(1.40,1.88,t))*(1-S(5.70,6.48,t));apronM.uniforms.blu.value=waterF;apronM.uniforms.vio.value=thunderF;apron.visible=apronM.uniforms.amp.value>.004;
shadowM.uniforms.amp.value=cloudF*.53;shadowM.uniforms.t.value=t;shadowM.uniforms.ctr.value.copy(sky);shadow.visible=cloudF>.004;}
// The rain path is authored from the wind spine, not a screen-facing cone.


// Genuine open, rolled helical air bodies, cut into overlapping longitudinal currents.
// The accepted Tụ Phong's soft Fresnel, moving fibre lines and cloudy texture are adapted
// to the taller tapered form. Thin outer banks and denser inner currents share the same spine.
const NJ=18,NN=47,KK=12;const bands=[],winds=[];const bandSeed=Array.from({length:NJ},(_,j)=>({h0:cl((j+.35)/NJ-.30),h1:cl((j+.35)/NJ+.34),a:(j*2.399963)%TA,span:rd(3.95,7.25),roll:rd(-.63,.69),r:rd(.91,1.075),v:rd(2.2,3.45),w:rd(.80,1.21)}));
function rradius(t,u,l=0){let h=cl(u),r=.47+1.62*Math.pow(h,1.43)+.067*Math.sin(h*8.0+t*1.49+l*.69)+.045*Math.sin(h*18.3-t*.86);let pin=S(4.4,4.69,t)*Math.exp(-Math.pow((h-.51)/.11,2));return Math.max(.065,r*(1+.09*l)* (1-.92*pin));}
const windShader=`attribute vec3 windData;varying vec2 st;varying vec3 w,nn;varying float h,jv;void main(){st=uv;h=windData.x;jv=windData.y;w=(modelMatrix*vec4(position,1.)).xyz;nn=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
const windFS=`varying vec2 st;varying vec3 w,nn;varying float h,jv;uniform float t,layer,k,down,breakage,waterH,thunderH;`+N+`
float linea(float a,float freq,float wid){float x=a*freq,ds=abs(fract(x)-.5),aa=clamp(fwidth(x),.025,.27);return 1.-smoothstep(wid,wid+aa,ds);}
void main(){float u=st.x,v=st.y,a=v*6.283185,flow=u*5.7-t*4.8+jv*.71;
vec2 rings=vec2(cos(a),sin(a));float wis=fbm(vec3(flow,rings*2.65+jv)),wh=fbm(vec3(flow*1.77,rings.y*4.2,jv*.71+t*.22));
float ridge=abs(dot(normalize(nn),normalize(cameraPosition-w))),fres=pow(1.-ridge,2.25);
float phase=v+.030*sin(u*8.9+jv+t*2.1)+.079*(wis-.5)+.021*sin(u*23.-t*8.+jv);
float fibres=linea(phase,10.,.11)*(.22+.78*smoothstep(.24,.80,wis))+.18*linea(phase*.995+.042*wh,23.,.050);
float lanes=pow(.5+.5*cos(a*3.+u*2.2+.83*sin(u*3.+jv)),2.1);
float veil=(.26+.74*wis)*(.43+.57*lanes);
float taper=pow(smoothstep(0.,.20,u)*(1.-smoothstep(.71,1.,u)),.67);
float foot=smoothstep(max(0.,1.-down)-.025,max(0.,1.-down)+.125,h);if(down>.985)foot=1.;
float cut=mix(1.,smoothstep(.09,.18,abs(h-.51)),breakage);
float wf=1.-smoothstep(waterH-.09,waterH+.11,h+.055*sin(a-h*10.+t*5.+jv));
float vf=(1.-smoothstep(thunderH-.10,thunderH+.12,h+.073*cos(a+h*8.7-t*4.8+jv)));
wf*=1.-smoothstep(4.95,6.22,t);vf*=1.-smoothstep(4.86,6.11,t);float streak=.38+.62*pow(.5+.5*cos(v*15.7+u*4.3+wh*2.0+jv),1.2);
vec3 dark=vec3(.035,.071,.083),light=vec3(.52,.68,.72);
dark=mix(dark,vec3(.025,.085,.22),wf*.88);light=mix(light,vec3(.17,.44,.86),wf*.91);
dark=mix(dark,vec3(.076,.036,.17),vf*.90);light=mix(light,vec3(.45,.21,.86),vf*(.75+.25*streak));
float mixV=clamp(.18+.48*wis+.28*fres+.27*lanes,0.,1.);vec3 c=mix(dark,light,mixV);
c+=light*(.14+.16*fres)*fibres*(.35+.65*lanes);
float alpha=(.10+.30*veil+.09*fres+.16*fibres)*taper*foot*cut*k*(.37+.63*smoothstep(.14,.74,wh+.13*wis))*(1.-.23*layer);
if(alpha<.005)discard;gl_FragColor=vec4(c,alpha);`+E+`}`;
for(let l=0;l<2;l++){let pv=[],nv=[],uv=[],at=[],ix=[];let segs=[];for(let j=l;j<NJ;j+=2){let b=bandSeed[j],offset=pv.length/3;segs.push({b,j,offset});for(let i=0;i<=NN;i++)for(let k=0;k<=KK;k++){let u=i/NN;pv.push(0,0,0);nv.push(0,1,0);uv.push(u,k/KK);at.push(L(b.h0,b.h1,u),j,l);if(i<NN&&k<KK){let a=offset+i*(KK+1)+k,c=a+KK+1;ix.push(a,c,a+1,a+1,c,c+1)}}}
let geo=new T.BufferGeometry(),p=new T.Float32BufferAttribute(pv,3).setUsage(T.DynamicDrawUsage),n=new T.Float32BufferAttribute(nv,3).setUsage(T.DynamicDrawUsage);
geo.setAttribute('position',p);geo.setAttribute('normal',n);geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setAttribute('windData',new T.Float32BufferAttribute(at,3));geo.setIndex(ix);
let M=mat({t:U(0),layer:U(l),k:U(0),down:U(0),breakage:U(0),waterH:U(-1),thunderH:U(-1)},windShader,windFS,{transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true});
let o=mesh(geo,M);o.name=l?'Thớ gió ngoài loang':'Thớ gió trong đậm';o.renderOrder=3+l*.20;winds.push({o,p,n,M,segs});}
const locV=V(),pathA=V(),pathB=V(),pathC=V(),liftV=V(),broadV=V(),tangV=V();
function windPath(t,b,j,u,l,out){
let h=L(b.h0,b.h1,cl(u)),a=b.a+b.span*u+t*b.v+.17*Math.sin(u*6.1+j+t*.8);
spine(t,h,out);let r=rradius(t,h,l-.5)*b.r*(1+.055*Math.sin(u*8.2+j));
let post=S(4.7,6.12,t),cut=S(4.44,4.69,t),high=h>=.51;
out.y+=(high?1:-1)*cut*.37;out.y=high?L(out.y,8.74+(h-.51)*.8,post):L(out.y,.13+.40*h,post);
r*=high?L(1,.67,post):L(1,2.5,post);
a+=post*2.3;
out.x+=r*Math.cos(a);out.z+=r*Math.sin(a);return out;
}
function flowGeometry(t){let down=S(1.,1.32,t)*.91+.09*S(1.389,1.40,t),seam=S(4.48,4.70,t),post=S(4.7,6.12,t),fade=1-S(5.15,6.26,t);
windF=S(1.,1.15,t)*fade*(1-.23*S(4.4,4.67,t)*(1-S(4.70,4.95,t)));
for(let l=0;l<winds.length;l++){let {o,p,n,M,segs}=winds[l];o.visible=windF>.004;M.uniforms.t.value=t;M.uniforms.k.value=windF;M.uniforms.down.value=down;M.uniforms.breakage.value=seam;
M.uniforms.waterH.value=L(-.24,1.25,cl((t-2.14)/.50));M.uniforms.thunderH.value=L(-.24,1.25,cl((t-3.25)/.50));if(!o.visible)continue;
for(let {b,j,offset} of segs)for(let i=0;i<=NN;i++){let u=i/NN,h=L(b.h0,b.h1,u);windPath(t,b,j,u,l,pathC);
windPath(t,b,j,Math.max(0,u-.006),l,pathA);windPath(t,b,j,Math.min(1,u+.006),l,pathB);
tangV.subVectors(pathB,pathA).normalize();
liftV.copy(up).addScaledVector(tangV,-tangV.y).normalize();broadV.crossVectors(tangV,liftV).normalize();
let roll=b.roll+.24*Math.sin(u*7.+j*.71+t);locV.copy(liftV).multiplyScalar(Math.cos(roll)).addScaledVector(broadV,Math.sin(roll));liftV.copy(locV).normalize();broadV.crossVectors(tangV,liftV).normalize();
let tap=Math.pow(Math.max(0,Math.sin(P*u)),.64),pin=rradius(t,h,l)/Math.max(.12,.47+1.62*Math.pow(h,1.43));
let width=(.17+.43*Math.pow(h,.73))*b.w*(.19+.81*tap)*Math.min(1,pin+.18);width*=h>.51?1-.24*post:1+.40*post;
for(let k=0;k<=KK;k++){let a=TA*k/KK,ripple=.94+.10*Math.sin(a*3.0+j+u*12.-t*5),sv=Math.sin(a),co=Math.cos(a),idx=offset+i*(KK+1)+k;
locV.copy(pathC).addScaledVector(liftV,width*.94*sv*ripple).addScaledVector(broadV,width*.48*co);
p.setXYZ(idx,locV.x,Math.max(.026,locV.y),locV.z);locV.copy(liftV).multiplyScalar(sv*.49).addScaledVector(broadV,co).normalize();n.setXYZ(idx,locV.x,locV.y,locV.z);
}}
p.needsUpdate=n.needsUpdate=true;}
groundLamp.position.copy(base);groundLamp.position.y=.47;groundLamp.color.copy(whiteC).lerp(blueC,.90*waterF).lerp(violetC,.55*thunderF);groundLamp.intensity=6.1*S(1.4,1.64,t)*(1-S(4.46,5.22,t));}

// Ground witnesses: water pool and one electric root; actual world geometry with flowing specular facets.
let poolM=mat({t:U(0),fade:U(0),pos:U(water.clone())},worldV,`varying vec3 w;uniform float t,fade;uniform vec3 pos;`+N+`void main(){vec2 q=w.xz-pos.xz;vec2 z=q*vec2(.78,1.02);float r=length(z),a=atan(z.y,z.x),noise1=fbm(vec3(q*2.4,.2*t));float contour=1.05+.11*sin(a*5.0+.7)+.10*cos(a*3.0+t*.09)+.044*noise1;float mask=(1.-smoothstep(contour-.08,contour,r))*fade;if(mask<.004)discard;float v=smoothstep(.30,.67,noise1);float wave=sin((r-.15*noise1)*24.-t*3.7+2.1*sin(a*2.0));float gl=pow(max(0.,wave),8.)*.64;float glass=pow(1.-abs(dot(normalize(cameraPosition-w),vec3(0.,1.,0.))),4.);vec3 col=mix(vec3(.015,.034,.061),vec3(.10,.21,.31),v*.6);col+=vec3(.17,.41,.55)*gl*(.12+.60*glass)*exp(-r*.43)+vec3(.11,.26,.32)*exp(-abs(r-contour+.048)*26.);gl_FragColor=vec4(col,mask*.90);`+E+`}`,{transparent:true,depthWrite:false,side:T.DoubleSide});let pool=mesh(new T.PlaneGeometry(3.25,2.55),poolM);pool.position.copy(water);pool.rotation.x=-P/2;pool.renderOrder=0;
const floorM=mat({t:U(0),pos:U(V()),trail:U(0),k:U(0),blu:U(0),vio:U(0)},worldV,`varying vec3 w;uniform float t,trail,k,blu,vio;uniform vec3 pos;`+N+`void main(){if(length(w.xz)>8.94)discard;vec2 q=w.xz-pos.xz;float r=length(q),a=atan(q.y,q.x);if(r>4.25)discard;float grain=fbm(vec3(w.xz*1.87,.24));float st=(a*1.7+r*2.3-t*2.8+grain*1.89);float arms=pow(.5+.5*cos(st),9.)*exp(-r*.34)*smoothstep(.22,.7,r);float r0=exp(-abs(r-.61)*3.53);float r1=exp(-abs(r-1.63)*2.)*grain*grain;float shade=exp(-r*.85);vec3 clr=mix(vec3(.16,.28,.27),vec3(.06,.25,.62),blu*.8);clr=mix(clr,vec3(.29,.093,.48),vio*.7);float value=k*(1.-smoothstep(3.24,4.25,r))*(.16*shade+.31*arms+.28*r0+.09*r1);gl_FragColor=vec4(clr*value*1.4,1.);`+E+`}`,{transparent:true,depthWrite:false,blending:T.AdditiveBlending});
let floor=mesh(new T.PlaneGeometry(9.,9.),floorM);floor.rotation.x=-P/2;floor.position.y=.035;floor.renderOrder=1;
// Natural soot/dust spiral trace follows the travelled path. No stationary spell glyph.
let stainM=mat({t:U(0),k:U(0)},worldV,`varying vec3 w;uniform float t,k;`+N+`void main(){vec2 p=w.xz;float f=clamp((p.x+3.78)/7.3081,0.,1.),z=.15-1.32*f-.48*sin(f*3.14159),d=abs(p.y-z);float travelled=1.4+3.*f;float age=t-travelled;float g=fbm(vec3(p*3.1,.35));float ridge=pow(.5+.5*cos(d*13.-p.x*4.3+g*6.1),6.);float alpha=smoothstep(0.,.13,age)*(1.-smoothstep(1.4,4.02,age))*exp(-d*d*.79)*(.21+.39*ridge)*k;alpha*=smoothstep(-4.48,-3.75,p.x)*(1.-smoothstep(3.44,4.06,p.x))*(1.-smoothstep(8.55,8.93,length(p)));if(alpha<.002)discard;gl_FragColor=vec4(vec3(.075,.082,.071)*(1.+g),alpha);`+E+`}`,{transparent:true,depthWrite:false});let trail=mesh(new T.PlaneGeometry(18,18),stainM);trail.rotation.x=-P/2;trail.position.y=.024;trail.renderOrder=0;
// Delicate branching lightning uses independent seeded polygonal paths, never a smooth ribbon.
const linePts=new Float32Array(180*2*3),lineCol=new Float32Array(180*2*3),lineGeo=new T.BufferGeometry(),lPos=new T.BufferAttribute(linePts,3).setUsage(T.DynamicDrawUsage),lCol=new T.BufferAttribute(lineCol,3).setUsage(T.DynamicDrawUsage);lineGeo.setAttribute('position',lPos);lineGeo.setAttribute('color',lCol);
const LMat=mat({},`attribute vec3 color;varying vec3 col;void main(){col=color;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,`varying vec3 col;void main(){gl_FragColor=vec4(col,1.);`+E+`}`,{transparent:true,depthWrite:false,blending:T.AdditiveBlending});let electric=new T.LineSegments(lineGeo,LMat);electric.renderOrder=6;electric.frustumCulled=false;G.add(electric);
const arcPts=Array.from({length:12},()=>V()),bseed=Array.from({length:99},()=>RR());
function lineAdd(n,a,b,k,blue=.7){if(n>=180)return n;let b0=n*6;linePts[b0]=a.x;linePts[b0+1]=a.y;linePts[b0+2]=a.z;linePts[b0+3]=b.x;linePts[b0+4]=b.y;linePts[b0+5]=b.z;lineCol[b0]=lineCol[b0+3]=k*.78;lineCol[b0+1]=lineCol[b0+4]=k*.27;lineCol[b0+2]=lineCol[b0+5]=k*(1.05+blue);return n+1;}
function arcs(t){let n=0;let age=t-3.25;if(t<3.34){let light=(1-S(3.15,3.34,t))*(.43+.22*Math.sin(t*9.)**2);for(let j=0;j<9;j++){let a=j/9,angle=.99*Math.sin(j*2.13),yy=.037+.033*Math.sin(j*1.89+t*2.1);arcPts[j].set(spark.x+(a-.5)*1.54,yy,spark.z+angle*.26+.08*Math.sin(t*5.+j));if(j)n=lineAdd(n,arcPts[j-1],arcPts[j],light*2.1);}for(let j=1;j<8;j+=2){let a=arcPts[j],angle=.53+1.93*j;q2.copy(a).add(V(.32*Math.sin(angle),.025,.32*Math.cos(angle)));n=lineAdd(n,a,q2,light*.78)}}
let u0=S(3.25,3.75,t),last=S(4.4,4.62,t);if(t>3.25&&t<4.62){for(let m=0;m<3;m++){let cyc=(t-3.25-m*.17)/(.60+.13*m),q=cl(cyc-Math.floor(cyc)),f=(.14+.64*Math.sin(P*q))*S(3.25,3.51,t)*(1-last);let visible=cyc>=0&&q>.16&&q<.49?Math.sin(P*cl((q-.16)/.33))*(1-last):0;if(visible<.025)continue;let rot=t*(1.2+.37*m)+m*2.23,top=Math.max(.12,u0);for(let j=0;j<12;j++){let h=cl((.05+j/11*.73)*top),a=rot+h*8.6+.75*(bseed[(j+13*m)%bseed.length]-.5);spine(t,h,arcPts[j]);let rad=rradius(t,h,1)*(.76+.26*bseed[j+8*m]);arcPts[j].add(V(Math.cos(a)*rad,(bseed[j+2*m]-.5)*.22,Math.sin(a)*rad));if(j){let k=(.35+.65*Math.sin(P*j/12))*visible*2.1*f;n=lineAdd(n,arcPts[j-1],arcPts[j],k);if(j%4===0){q2.copy(arcPts[j]).add(V(.29*Math.cos(a),.19,.26*Math.sin(a)));n=lineAdd(n,arcPts[j],q2,k*.59)}}}}}lineGeo.setDrawRange(0,n*2);lPos.needsUpdate=lCol.needsUpdate=true;electric.visible=n>0;}
function groundFx(t){plan(t,base);pool.visible=t<2.88;poolM.uniforms.fade.value=1-S(2.12,2.78,t);poolM.uniforms.t.value=t;floor.position.set(base.x,.035,base.z);floorM.uniforms.pos.value.copy(base);floorM.uniforms.t.value=t;floorM.uniforms.k.value=S(1.4,1.62,t)*(1-S(4.4,5.45,t));floorM.uniforms.blu.value=S(2.14,2.53,t);floorM.uniforms.vio.value=S(3.25,3.78,t);floor.visible=floorM.uniforms.k.value>.004;stainM.uniforms.t.value=t;stainM.uniforms.k.value=1-S(5.82,6.45,t);trail.visible=t>1.42&&t<6.48;arcs(t);}


const approach=homes.map((h,i)=>{let k=1.4,d=99;for(let j=0;j<=120;j++){let t=1.4+3*j/120;let p0=plan(t,V());let dist=Math.hypot(h.x-p0.x,h.z-p0.z);if(dist<d){d=dist;k=t}}
let arrive=Math.max(1.4,k-.43),n=plan(arrive,V()),a=Math.atan2(h.z-n.z,h.x-n.x);
return {d,arrive,a,r:rd(.59,.85),h:2.45+3.75*((i*.618034+.42)%1),speed:rd(2.9,4.02),capture:d<3.47};});
function getOrbit(t,i,p,ang){let o=approach[i],release=4.70,T0=Math.min(t,release),age=Math.max(0,T0-o.arrive),state=S(0,.45,age);
let a=o.a+(Math.min(T0,4.41)-o.arrive)*o.speed;let lift=S(.09,1.02,age);
let yy=o.h*lift*(.95+.05*Math.sin(a*.75+i)),u=cl((yy+.95)/TOP);let r=rradius(Math.min(t,4.37),u,0)*o.r;
if(!o.capture){p.copy(homes[i]).lerp(hyp(i,T0),.21*state*(1-S(.06,.92,Math.max(0,age-1.05)))*(1-S(5.36,6.49,t)));return a;}
if(t<=release){spine(T0,u,p);p.set(p.x+Math.cos(a)*r,yy,p.z+Math.sin(a)*r);if(t>4.4){let cr=S(4.4,4.69,t);p.x+=.15*Math.cos(a)*cr;p.z+=.15*Math.sin(a)*cr;}p.lerp(homes[i],1-state);return a;}
let late=cl((t-release)/(1.04+.22*((i*.381967+.6)%1))),theta=a+late*(3.3+.38*Math.sin(i)),outR=r+(1.22+.20*Math.sin(i))*Math.sin(late*P*.84);
spine(release,u,p);p.set(p.x+outR*Math.cos(theta),yy*(1-late*late),p.z+outR*Math.sin(theta));p.lerp(homes[i],S(5.94,6.49,t));return theta;}

function hyp(i,t){let p=plan(t,V());p.y=0;return p}
const rims=[],restores=[];enemies.forEach((e,i)=>{let u=U(0),bc=U(C(0xbeeae4)),found=new Set();rims.push([u,bc]);e.root.traverse(o=>{if(o.material?.isMeshStandardMaterial)found.add(o.material)});for(const m of found){const orig=m.onBeforeCompile,key=m.customProgramCacheKey;m.onBeforeCompile=function(sh,...r){orig?.call(this,sh,...r);sh.uniforms.pvRim=u;sh.uniforms.pvCol=bc;sh.fragmentShader='uniform float pvRim; uniform vec3 pvCol;\n'+sh.fragmentShader.replace('#include <opaque_fragment>','outgoingLight+=pvCol*pvRim*pow(max(0.,1.-abs(dot(normalize(normal),normalize(vViewPosition)))),2.2);\n#include <opaque_fragment>');};m.customProgramCacheKey=()=>'pvRim-v1';m.needsUpdate=true;restores.push(()=>{m.onBeforeCompile=orig;m.customProgramCacheKey=key;m.needsUpdate=true})}});
const originalR=enemies.map(e=>e.root.quaternion.clone()),yawQ=new T.Quaternion();function puppet(t){for(let i=0;i<enemies.length;i++){let e=enemies[i],o=approach[i],age=t-o.arrive,wr=S(0,.35,age)*(1-S(5.6,6.48,t));let lifting=o.capture?wr:.17*wr;let angle=getOrbit(t,i,q1,0),m=Math.min(1,8.75/Math.max(.001,Math.hypot(q1.x,q1.z)));q1.x*=m;q1.z*=m;e.root.position.copy(q1);let spin=angle+.25*P;yawQ.setFromAxisAngle(up,spin);e.root.quaternion.copy(originalR[i]).slerp(yawQ,lifting);let wobble=Math.sin(angle*1.3),fall=t>4.7?Math.sin(P*cl((t-4.7)/1.17)):0;if(wr<.0001){e.pose();rims[i][0].value=0;continue;}e.pose({cui:.17*wr-.16*lifting+.32*fall,nghieng:(.18+.20*wobble)*lifting,van:.23*Math.sin(angle+.3)*lifting,vaiP:[-.34-.86*lifting,.14+.63*lifting,.23*wobble*lifting],vaiT:[-.31-.66*lifting,.16+.71*lifting,-.2*wobble*lifting],khuyuP:.20+.66*lifting,khuyuT:.19+.84*lifting,duiP:(-.18-.34*wobble)*lifting,duiT:(-.11+.29*wobble)*lifting,goiP:.53*lifting,goiT:.45*lifting,cuiDau:.22*wr});rims[i][0].value=wr*(o.capture?.66:.22);rims[i][1].value.copy(whiteC).lerp(blueC,waterF*.65).lerp(violetC,thunderF*.68);}}
const leavesN=165,leadSeed=Array.from({length:leavesN},(_,i)=>({a:rd(0,TA),h:rd(.028,.96),r:rd(.70,1.53),s:rd(.035,.115),f:rd(1.12,2.59),phase:rd(0,TA),lag:rd(0,.66)}));let lg=new T.BufferGeometry();lg.setAttribute('position',new T.Float32BufferAttribute([-.52,0,0,0,.75,0,.45,.14,0,0,-.45,.08,0,.13,.16],3));lg.setIndex([0,4,1,1,4,2,2,4,3,3,4,0]);lg.computeVertexNormals();const leafMesh=new T.InstancedMesh(lg,new T.MeshStandardMaterial({color:0xffffff,vertexColors:false,side:T.DoubleSide,roughness:.81}),leavesN);leafMesh.frustumCulled=false;leafMesh.instanceMatrix.setUsage(T.DynamicDrawUsage);G.add(leafMesh);for(let i=0;i<leavesN;i++)leafMesh.setColorAt(i,new T.Color().setHSL(rd(.085,.17),rd(.18,.36),rd(.31,.57)));leafMesh.count=0;
function leaves(t){let k=0;for(let p of leadSeed){let age=t-1.40-p.lag;if(age<=0||t>6.36)continue;let grow=S(0,.62,age);let stop=S(4.70,5.89,t),h=cl((p.h+.14*Math.sin(age*1.45+p.phase)))*grow;h*=1-stop;let r=rradius(Math.min(t,4.37),h,1)*p.r*(1+.43*stop);let a=p.a+Math.min(age,Math.max(0.,4.55-1.4-p.lag))*p.f+stop*1.45;spine(Math.min(t,4.43),h,q1);let y=(q1.y+.037)*Math.pow(1.-stop,1.27)+.03;q2.copy(q1);q2.set(q1.x+Math.cos(a)*r,y,q1.z+Math.sin(a)*r);if(q2.x*q2.x+q2.z*q2.z>=79.7)continue;let amp=grow*(1-S(6.12,6.38,t));tmp.position.copy(q2);tmp.rotation.set(1.37*Math.sin(a+p.phase),a*1.6,1.3*Math.cos(a*1.14));tmp.scale.set(p.s*amp,p.s*amp*1.7,p.s*amp);tmp.updateMatrix();leafMesh.setMatrixAt(k++,tmp.matrix);}leafMesh.count=k;leafMesh.visible=k>0;leafMesh.instanceMatrix.needsUpdate=true;}
const NPT=610,part=Array.from({length:NPT},(_,i)=>{let kind=i<340?0:i<510?1:2;return{kind,a:rd(0,TA),p:rd(0,1),r:rd(.64,1.55),z:rd(.018,.086),s:rd(1.44,2.9),lag:rd(0,.75),w:rd(0,TA)};});
const pGeo=new T.BufferGeometry(),pPos=new T.BufferAttribute(new Float32Array(NPT*3),3).setUsage(T.DynamicDrawUsage),pAttr=new T.BufferAttribute(new Float32Array(NPT*4),4).setUsage(T.DynamicDrawUsage),pHue=new T.BufferAttribute(new Float32Array(NPT*3),3).setUsage(T.DynamicDrawUsage);pGeo.setAttribute('position',pPos);pGeo.setAttribute('a',pAttr);pGeo.setAttribute('tint',pHue);
let partM=mat({},`attribute vec4 a;attribute vec3 tint;varying vec4 z;varying vec3 c;void main(){z=a;c=tint;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=clamp(a.x*695./max(.5,-p.z),1.1,14.);gl_Position=projectionMatrix*p;}`,`varying vec4 z;varying vec3 c;void main(){vec2 q=gl_PointCoord-.5;float co=cos(z.z),si=sin(z.z);vec2 u=mat2(co,-si,si,co)*q;float d=length(u*vec2(1.,1.18+.87*z.w));float a=(1.-smoothstep(.09,.5,d))*z.y;if(a<.012)discard;gl_FragColor=vec4(c*(.86+.28*(1.-d)),a);`+E+`}`,{transparent:true,depthWrite:false});let parts=new T.Points(pGeo,partM);parts.frustumCulled=false;parts.renderOrder=6;G.add(parts);
function particles(t){let k=0;for(let p of part){let birth=(p.kind===0?1.4:p.kind===1?2.14:3.25)+p.lag*.82,age=t-birth;if(age<=0||t>6.37)continue;let grow=S(0,.39,age),after=S(4.70,6.14,t),fade=1-S(5.46,6.36,t),h=(.06+.91*p.p)*grow*(p.p>.54?1:1-.86*after);let cut=S(4.44,4.70,t);if(cut>.3&&Math.abs(h-.51)<.12*cut)continue;if(p.p>.54)h=L(h,1.,after);if(p.kind>0){let hMax=cl((t-(p.kind===1?2.14:3.25))/.50);h=Math.min(h,hMax);}
let a=p.a+Math.min(t,4.47)*p.s+after*1.43+p.w*.33;spine(Math.min(t,4.43),h,q1);let r=rradius(t,h,1)*p.r*(p.p>.54?1-.69*after:1+.64*after),rise=S(0,.21,age),y=(q1.y+.08)*(p.p>.54?1.+.13*after:Math.pow(1-after,.77));if(p.kind===1&&age<.52){let absorb=S(0,.52,age);q1.lerp(water,1-absorb);r*=absorb;y*=absorb;}pPos.setXYZ(k,q1.x+r*Math.cos(a),Math.max(.027,y),q1.z+r*Math.sin(a));pAttr.setXYZW(k,p.z*(1+.3*grow),fade*rise*(.34+.46*Math.sin(p.w+a)**2)*(p.p>.54?1-S(5.34,6.09,t):1),a,p.kind===0?.26:1);
if(p.kind===0)pHue.setXYZ(k,.50,.57,.50);else if(p.kind===1)pHue.setXYZ(k,.34,.74,1.14);else pHue.setXYZ(k,.72,.52,1.24);k++;}
pGeo.setDrawRange(0,k);parts.visible=k>0;pPos.needsUpdate=pAttr.needsUpdate=pHue.needsUpdate=true;}


// Volumetric-seeded wisp cards soften the outside of the physical 3D wind shells. Actual centers follow the helix.
const MIST=110,ms=Array.from({length:MIST},(_,i)=>({a:rd(0,TA),u:rd(.025,.96),k:rd(.87,1.31),s:rd(.58,1.55),w:rd(1.18,2.4),o:rd(0,TA)}));
let mg=new T.PlaneGeometry(2,2),mi=new T.InstancedBufferAttribute(new Float32Array(MIST*4),4).setUsage(T.DynamicDrawUsage),mc=new T.InstancedBufferAttribute(new Float32Array(MIST*3),3).setUsage(T.DynamicDrawUsage);mg.setAttribute('st',mi);mg.setAttribute('tone',mc);
let mmat=mat({t:U(0)},`attribute vec4 st;attribute vec3 tone;varying vec4 v;varying vec2 q;varying vec3 rgb;void main(){v=st;rgb=tone;q=position.xy;vec4 p=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);float a=st.w,c=cos(a),s=sin(a);vec2 xx=mat2(c,-s,s,c)*vec2(position.x*st.x,position.y*st.y);p.xy+=xx;gl_Position=projectionMatrix*p;}`,`uniform float t;varying vec4 v;varying vec2 q;varying vec3 rgb;`+N+`void main(){float r=length(q);if(r>1.)discard;float n=fbm(vec3(q*3.1+vec2(-t*.18,t*.08),v.w*2.3));float f=(1.-smoothstep(.25,.98,r+(n-.5)*.24))*smoothstep(.15,.73,n)*exp(-r*r*1.5);float g=(1.-smoothstep(.35,.95,r))*v.z*.88*f;if(g<.006)discard;vec3 c=rgb*mix(.60,1.03,n);gl_FragColor=vec4(c,g);`+E+`}`,{transparent:true,depthWrite:false});let mist=new T.InstancedMesh(mg,mmat,MIST);mist.frustumCulled=false;mist.instanceMatrix.setUsage(T.DynamicDrawUsage);G.add(mist);mist.renderOrder=4.45;
function vapors(t){let n=0;let grow=S(1.4,1.67,t),late=S(4.7,6.35,t),a0=grow*(1-S(5.76,6.32,t));if(a0<.004){mist.visible=false;return;}for(let p of ms){let u=p.u*kFall(t,p.u),tear=S(4.43,4.70,t);if(tear>.34&&Math.abs(u-.51)<.155*tear)continue;let ang=p.a+(Math.min(t,4.45)*p.w)+late*1.8,rr=rradius(t,u,1)*p.k*((p.u>.51?1-.55*late:1+.64*late));spine(Math.min(t,4.62),u,q1);let y=q1.y*(1-late*(p.u<.51?.77:-.25))+.11+(p.u>.51?.27:-.16)*tear;let x=q1.x+rr*Math.cos(ang),z=q1.z+rr*Math.sin(ang);let b=t>=2.14&&cl((t-2.14)/.5)>=u?1:0,l=t>=3.25&&cl((t-3.25)/.5)>=u?.61+.24*Math.sin(ang*2+p.o):0;let white=1-S(4.87,6.13,t);
let rgb=q3.set(.55,.69,.68).lerp(q2.set(.22,.47,.67),b*white*.87).lerp(q2.set(.51,.26,.73),l*white);
tmp.position.set(x,y,z);tmp.rotation.set(0,0,0);tmp.scale.setScalar(1);tmp.updateMatrix();mist.setMatrixAt(n,tmp.matrix);let f=p.s*(.74+.44*Math.sin(p.o+t*.92)**2)*(1+.44*late);
mi.setXYZW(n,f*(.89+.37*Math.sin(p.a)),f*.37, a0*(.19+.15*Math.cos(p.o+ang)**2)*(1-.19*u),.5*Math.sin(ang)+.2*p.o);mc.setXYZ(n,rgb.x,rgb.y,rgb.z);n++;}
mist.count=n;mist.visible=n>0;mist.instanceMatrix.needsUpdate=mi.needsUpdate=mc.needsUpdate=true;mmat.uniforms.t.value=t;}
function kFall(t,u){return u>.51?L(1,1.06,S(4.7,6.1,t)):1-S(4.7,5.76,t)*.63;}

// Denser inner wind: march through a bounded real volume; deform its centreline with the same lagged spline.
const volumeMat=mat({t:U(0),center:U(V()),halfBox:U(V(3.60,4.50,3.25)),spine4:U(Array.from({length:7},()=>V())),alpha:U(0),waterH:U(-.25),thunderH:U(-.25),down:U(0),pinch:U(0)},`varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,`varying vec3 w;uniform float t,alpha,waterH,thunderH,down,pinch;uniform vec3 center,halfBox,spine4[7];`+N+`
vec3 path(float u){float j=clamp(u,0.,.9999)*6.;int k=int(floor(j));return mix(spine4[k],spine4[k+1],fract(j));}
void main(){vec3 dir=normalize(w-cameraPosition),eye=cameraPosition-center,inv=1./dir,a=(-halfBox-eye)*inv,b=(halfBox-eye)*inv,aa=min(a,b),bb=max(a,b);float lo=max(0.,max(aa.x,max(aa.y,aa.z))),hi=min(bb.x,min(bb.y,bb.z));if(hi<=lo)discard;float dt=(hi-lo)/13.,tr=1.;vec3 outc=vec3(0.);
for(int i=0;i<13;i++){if(tr<.08)break;vec3 p=cameraPosition+dir*(lo+(float(i)+.5)*dt);float h=clamp((p.y-spine4[0].y)/(spine4[6].y-spine4[0].y+.001),0.,1.);vec3 sp=path(h);if(p.y>spine4[6].y+.045||p.y<spine4[0].y)continue;vec2 local=p.xz-sp.xz;float rad=length(local);float r=(.52+1.90*pow(h,1.43)+.067*sin(h*8.0+t*1.49))*(1.-pinch*.84*exp(-69.*(h-.51)*(h-.51)));
float angle=atan(local.y,local.x);float scaleRad=rad/max(.08,r);if(scaleRad>1.19)continue;float a1=angle*2.0+h*10.8-t*3.8,a2=angle*3.0-h*16.3+t*2.85;float f=fbm(vec3(local/r*3.3,h*7.9-t*.46));float layer=.5+.5*sin(a1+(f-.5)*3.6),second=.5+.5*cos(a2+f*4.1);
float body=exp(-abs(scaleRad-.69-.12*sin(a1)) *5.3)*(.13+.65*layer*layer+.20*second)*(.39+.61*f);float inside=(1.-smoothstep(.72,1.18,scaleRad));float edge=(1.-smoothstep(.92,1.,h))*smoothstep(.012,.093,h);
float foot=smoothstep(max(0.,1.-down)-.02,max(0.,1.-down)+.18,h);if(down>.95)foot=1.;
float gate=mix(1.,smoothstep(.09,.185,abs(h-.51)),pinch);float density=alpha*body*edge*inside*foot*gate*1.85;
if(density<.004)continue;vec3 dark=vec3(.075,.105,.12),light=vec3(.51,.66,.69);float waterFront=1.-smoothstep(waterH-.09,waterH+.12,h+.13*sin(angle+h*6.283185-t*2.1));float thunderFront=1.-smoothstep(thunderH-.09,thunderH+.12,h+.14*cos(angle-h*6.4-t*3.4));
waterFront*=1.-smoothstep(4.95,6.22,t);thunderFront*=1.-smoothstep(4.86,6.11,t);dark=mix(dark,vec3(.025,.080,.17),waterFront);light=mix(light,vec3(.22,.53,.88),waterFront);dark=mix(dark,vec3(.067,.036,.13),thunderFront*.88*second);light=mix(light,vec3(.48,.25,.97),thunderFront*.92*second);
float lighting=clamp(.19+.51*layer+.24*f+.12*cos(angle+.35),0.,1.);vec3 cc=mix(dark,light,lighting);float opacity=1.-exp(-density*dt);outc+=cc*opacity*tr;tr*=1.-opacity;}
float opa=1.-tr;if(opa<.008)discard;gl_FragColor=vec4(outc/max(.001,opa),opa);`+E+`}`.replace('TAU','6.283185'),{side:T.FrontSide,transparent:true,depthWrite:false});
let volume=mesh(new T.BoxGeometry(1,1,1),volumeMat);volume.renderOrder=2;
function windVolume(t){let v=volumeMat.uniforms;volume.visible=t>1.0&&t<5.04;if(!volume.visible)return;v.t.value=t;v.alpha.value=S(1.,1.36,t)*(1-S(4.59,4.78,t));v.waterH.value=L(-.24,1.25,cl((t-2.14)/.5));v.thunderH.value=L(-.24,1.25,cl((t-3.25)/.5));v.pinch.value=S(4.40,4.69,t);v.down.value=S(1.,1.32,t)*.91+.09*S(1.389,1.4,t);for(let i=0;i<7;i++)spine(t,i/6,v.spine4.value[i]);volume.position.copy(v.spine4.value[3]);volume.scale.set(7.20,9.0,6.50);v.center.value.copy(volume.position);v.halfBox.value.set(3.60,4.50,3.25);}

function dispose(){for(let cb of restores)cb();let dep=new Set();for(let g of [fan,G]){g.traverse(o=>{if(o.geometry)dep.add(o.geometry);if(o.material)dep.add(o.material)});g.removeFromParent()}for(let d of dep)d.dispose();caster.pose();enemies.forEach((e,i)=>{e.root.position.copy(homes[i]);e.root.quaternion.copy(originalR[i]);e.pose()})}
return {update(t){t=cl(t/6.5)*6.5;body(t);closefan(t);cloudPhase(t);groundFx(t);flowGeometry(t);puppet(t);leaves(t);particles(t);vapors(t);windVolume(t)},dispose};}

