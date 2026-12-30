// KHÔ VINH ĐỒNG MẠCH · Liễu Thanh Ngâm / Mộc · a complete place, an absolute-time biological network.
export const meta={id:'kho-vinh-dong-mach',ten:'Khô Vinh Đồng Mạch',nguoi:'Liễu Thanh Ngâm',he:'Mộc',loai:'Lĩnh vực',bo:'vong',giay:7,tha:.8,moTa:'Rừng xanh và rừng úa chung một nhịp tim. Kẻ đứng lại bị rễ giữ, độc lan theo một mạch gỗ; người cùng phe nhận lại sức sống.',nhip:[[0,'Khép rừng'],[.8,'Đồng mạch'],[2.5,'Phạm luật'],[3.15,'Truyền độc'],[6,'Khô vinh thu mạch']],camera:{pos:[9.1,7.6,17.8],look:[0,1.2,0],fov:52}};
export function createEffect({THREE:T,scene,camera,caster,enemies,rng,seed}){
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),C=x=>new T.Color(x),U=value=>({value}),P=Math.PI,TA=2*P,cl=x=>Math.max(0,Math.min(1,x)),S=(a,b,t)=>{let f=cl((t-a)/(b-a));return f*f*(3-2*f)},L=(a,b,q)=>a+(b-a)*q,RR=rng(seed^0x62b18a23),R=(a,b)=>L(a,b,RR()),E=new T.Group();scene.add(E);
const homes=enemies.map(e=>e.root.position.clone()),homeQ=enemies.map(e=>e.root.quaternion.clone()),casterP=caster.root.position.clone(),ally=homes.reduce((k,p,i)=>p.distanceTo(casterP)<homes[k].distanceTo(casterP)?i:k,0),source=(ally+4)%homes.length,targets=[(source+homes.length-1)%homes.length,(source+1)%homes.length],targetStart=[3.09,3.31],targetEnd=[3.78,4.12];
const up=V(0,1,0),ux=V(1,0,0),d0=V(),d1=V(),d2=V(),tmp=new T.Object3D(),Y=new T.Quaternion();
const N=`float hs(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.z)*p.y);}float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1)),f.x),f.y),f.z);}float fb(vec3 p){return .58*n3(p)+.28*n3(p*2.04+7.1)+.14*n3(p*4.19-2.8);}`;
const end=`
#include <tonemapping_fragment>
#include <colorspace_fragment>
`;
const fieldGL=`float divide(vec2 p,float t){float a=.27+.24*sin((t-.8)*.72);return dot(p,vec2(cos(a),sin(a)))+.92*sin(p.y*.49+t*.92)+.38*cos(p.x*.61-p.y*.27)-.83*sin((t-.65)*.83);}float dryAt(vec2 p,float t){return smoothstep(-.57,.62,divide(p,t));}`;
function divideJS(x,z,t){let a=.27+.24*Math.sin((t-.8)*.72);return x*Math.cos(a)+z*Math.sin(a)+.92*Math.sin(z*.49+t*.92)+.38*Math.cos(x*.61-z*.27)-.83*Math.sin((t-.65)*.83)}
function mat(u,v,f,opts={}){return new T.ShaderMaterial({uniforms:u,vertexShader:v,fragmentShader:f,...opts})}function add(g,m,p=E){let o=new T.Mesh(g,m);o.frustumCulled=false;p.add(o);return o}
const commonV=`varying vec3 worldP;varying vec2 UV;void main(){UV=uv;vec4 p=modelMatrix*vec4(position,1.);worldP=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`;
const domainU={t:U(0),k:U(0)};
let groundMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.94,metalness:0,transparent:true,depthWrite:false,side:T.FrontSide});
groundMat.onBeforeCompile=sh=>{sh.uniforms.realmTime=domainU.t;sh.uniforms.realmPower=domainU.k;sh.vertexShader='varying vec3 realmP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrealmP=(modelMatrix*vec4(position,1.)).xyz;');sh.fragmentShader='uniform float realmTime,realmPower;varying vec3 realmP;\n'+N+'\n'+fieldGL+'\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
vec2 p=realmP.xz;float t=realmTime,r=length(p),grain=fb(vec3(p*3.9,.53)),soft=fb(vec3(p*.67,3.22)),moss=smoothstep(.29,.75,soft*.65+grain*.35);
float dry=dryAt(p,t);float fibers=pow(.5+.5*cos(p.x*13.-p.y*8.+6.3*grain),3.)*.18;
vec3 living=mix(vec3(.014,.040,.025),vec3(.052,.145,.064),moss);
vec3 autumn=mix(vec3(.065,.041,.023),vec3(.191,.117,.060),moss*.87+.13*fibers);
vec3 color=mix(living,autumn,dry);
float dirt=n3(vec3(p*19.,3.15));color*=(.74+.34*grain+.14*dirt)*.76;
float heart=exp(-r*r*.84),beat=exp(-pow((abs(fract((t-.8)/1.2+.5)-.5))/.13,2.))*smoothstep(.8,1.0,t);
color=mix(color,vec3(.075,.098,.042),.32*heart);color+=vec3(.07,.11,.035)*heart*beat*.28; 
float grow=smoothstep(0.,.70,t),withdraw=smoothstep(6.,6.99,t),edge=(1.-smoothstep(9.*grow-.27,9.*grow+.02,r))*(1.-smoothstep(8.7,8.99,r));
float fade=(1.-smoothstep(.4,.96,withdraw+(grain-.50)*.27));color=mix(color,vec3(.052,.049,.043)*(1.+.24*grain),withdraw*.7);
diffuseColor.rgb=color;diffuseColor.a*=edge*fade*realmPower;`);};
const terrain=add(new T.CircleGeometry(9,132),groundMat);terrain.rotation.x=-P/2;terrain.position.y=.014;terrain.receiveShadow=true;terrain.renderOrder=0;
const bgOriginal=scene.background?.isColor?scene.background.clone():null,bgForest=C(0x193a2e),bgDusk=C(0x3a3021),bgMix=C(0x151820);
const fogM=mat({t:U(0),k:U(0)},commonV,`varying vec3 worldP;varying vec2 UV;uniform float t,k;`+N+fieldGL+`void main(){float d=length(worldP.xz);float n=fb(worldP*.59+vec3(.03*t,-t*.02,.1*t));float edge=exp(-pow((d-8.65)/.83,2.));float h=exp(-worldP.y*1.8)*(1.-smoothstep(2.4,4.1,worldP.y));float dry=dryAt(worldP.xz,t);vec3 col=mix(vec3(.095,.23,.17),vec3(.34,.225,.105),dry);float a=k*edge*h*(.055+.11*n);gl_FragColor=vec4(col,a);`+end+`}`,{side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true});
let fog=add(new T.CylinderGeometry(8.82,8.82,4.0,128,8,true),fogM);fog.position.y=2;fog.renderOrder=-1;
const lampA=new T.PointLight(0xb9ed98,0,12,2),lampB=new T.PointLight(0xeac18c,0,12,2);lampA.position.set(-3.4,2.15,.24);lampB.position.set(3.4,1.72,-.45);E.add(lampA,lampB);
function worldTime(t){let k=S(0,.78,t)*(1-S(6.04,6.99,t)),bg=S(0,.65,t)*(1-S(6,6.96,t));domainU.t.value=t;domainU.k.value=k;terrain.visible=k>.002;if(bgOriginal&&scene.background?.isColor){bgMix.copy(bgForest).lerp(bgDusk,.23+.12*Math.sin(t*.53));scene.background.copy(bgOriginal).lerp(bgMix,bg);}fogM.uniforms.t.value=t;fogM.uniforms.k.value=k;fog.visible=k>.003;let phase=(t-.8)/1.2+.5,dist=Math.abs(phase-Math.floor(phase)-.5),pulse=Math.exp(-Math.pow(dist/.17,2));lampA.intensity=k*(4.85+.89*pulse);lampB.intensity=k*(3.16+.34*pulse);}


// Actual wooden paths. A vein graph, not a projected glyph.
const paths=[],tips=[],netRam=[],path=(controls,r0,r1,kind,start,finish,route=0,seed0=R(0,TA))=>{let curve=new T.CatmullRomCurve3(controls,false,'centripetal'),len=curve.getLength();let s={curve,len,r0,r1,kind,start,finish,route,key:seed0};paths.push(s);return s};
const polar=(a,r,y=.047)=>V(r*Math.cos(a),y,r*Math.sin(a)),hpos=i=>homes[i].clone().setY(.055);const ringAngles=homes.map(p=>Math.atan2(p.z,p.x));const rootStart=V(0,.075,0);
function mainRoot(i){let a=ringAngles[i],hp=hpos(i),sign=(i%2?1:-1);let nodes=[rootStart.clone(),polar(a+sign*.17,.85,.06),polar(a-sign*.24,1.74,.10),polar(a+sign*.17,2.55,.059),hp];nodes[0].y=.064;let s=path(nodes,.165,.081,0,.14,.91+i*.024,i===ally?4:0);let bloom=path([hp,polar(a+sign*.13,4.64,.055),polar(a-sign*.13,5.90,.067),polar(a+sign*.10,7.26,.061),polar(a,8.78,.047)],.095,.039,0,.50,1.52+i*.038);return [s,bloom];}
for(let i=0;i<homes.length;i++)netRam.push(mainRoot(i));
function rootAtRadius(i,rr){let best=V(),err=1e6;for(const path of netRam[i])for(let k=0;k<=40;k++){let p=path.curve.getPointAt(k/40),v=Math.abs(Math.hypot(p.x,p.z)-rr);if(v<err){err=v;best.copy(p)}}best.y=.05;return best;}
// Leaf-like side veins branch from the primary root ribs and merge into other roots with curved joints.
for(let i=0;i<6;i++){let a=ringAngles[i],b=ringAngles[(i+1)%6];let dif=Math.atan2(Math.sin(b-a),Math.cos(b-a));
for(let j=0;j<3;j++){let f=.18+.30*j,rr=1.45+2.13*j+R(-.24,.29),aa=a+R(-.09,.11),bb=a+dif*.49+R(-.17,.14),cc=a+dif+R(-.08,.10);let A=rootAtRadius(i,rr),B=polar(bb,rr+.62+R(-.25,.26),.073),D=rootAtRadius((i+1)%6,rr+.32);path([A,polar(L(aa,bb,.45),rr+.24,.044),B,polar(L(bb,cc,.58),rr+.51,.054),D],.074-j*.011,.035,1,.49+.15*j+.026*i,1.47+.14*j+.024*i);}
for(let j=0;j<5;j++){let rr=R(2.2,7.1),ang=a+R(-.18,.18),sign=j%2?1:-1;let A=rootAtRadius(i,rr),B=polar(ang+sign*R(.12,.24),rr+R(.24,.61),.045),C=polar(ang+sign*R(.33,.53),Math.min(8.45,rr+R(.35,1.15)),.045);path([A,B,C],R(.038,.066),.012,1,.65+rr*.065,1.62+rr*.055);}
}
// Source and two nearby destinations share these physical, visible, forked arcs.
const links=[];for(let j=0;j<2;j++){let a=ringAngles[source],b=ringAngles[targets[j]],delta=Math.atan2(Math.sin(b-a),Math.cos(b-a));let A=hpos(source),B=polar(a+delta*.22,3.55+.22*j,.08),C=polar(a+delta*.52,4.0-.12*j,.083),D=polar(a+delta*.81,3.66,.059),Q=hpos(targets[j]);
links.push(path([A,B,C,D,Q],.172,.132,0,.48,1.35,j+1));path([C,polar(a+delta*.49,4.85,.061),polar(a+delta*.61,5.40,.041)],.068,.021,1,1.02,1.80);}
const rimSeg=26,rimStep=TA/rimSeg;
for(let i=0;i<rimSeg;i++){let a=(i+.14)*rimStep,b=a+rimStep*1.04,birth=((i+rimSeg-6)%rimSeg)/rimSeg*.49;
for(let k=0;k<2;k++){let r0=8.72+.055*Math.sin(i*1.83),d=(k===0?.0:.13),a0=a+.025*k;let rib=[polar(a0,r0+d,.11+.055*k),polar(a+.33*rimStep,r0-.14+d,.21+.065*k*Math.sin(i)),polar(a+.66*rimStep,r0+.05+d,.09+.12*(k===1?1:0)),polar(b,r0+d,.13+.035*k)];path(rib,.19-.048*k,.17-.04*k,2,birth,birth+.29);}
}
const crownSites=[];
for(let i=0;i<17;i++){let a=(i+.52)*TA/17+R(-.08,.08),p0=polar(a,8.64,.14),v=polar(a,1,0),side=V(-v.z,0,v.x);let height=R(1.44,2.82),p1=p0.clone().addScaledVector(v,-.19);p1.y=height*.39;let p2=p0.clone().addScaledVector(v,-.31).addScaledVector(side,R(-.48,.48));p2.y=height*.71;let p3=p0.clone().addScaledVector(v,-.46).addScaledVector(side,R(-.68,.68));p3.y=height;
let birth=.12+R(0,.25),endT=.65+R(0,.22);path([p0,p1,p2,p3],R(.13,.23),.033,3,birth,endT);crownSites.push({p:p3.clone(),key:i,base:p0.clone(),birth:endT-.12,scale:R(.68,1.05)});
for(let j=0;j<3;j++){let ang=a+(j-1)*1.12+R(-.20,.20),q=p1.clone().lerp(p2,.17+.25*j),brEnd=q.clone().add(V(Math.cos(ang)*R(.43,.77),R(.40,.78),Math.sin(ang)*R(.43,.77)));let mid=q.clone().lerp(brEnd,.44);mid.y-=.11;path([q,mid,brEnd],R(.035,.071),.012,3,birth+.19+R(0,.08),endT+.12);crownSites.push({p:brEnd,key:i,base:p0.clone(),birth:endT-.04,scale:R(.49,.78)});}
for(let j=0;j<2;j++){let aa=a+(j===0?.31:-.27);path([p0,polar(aa,8.31,.16),polar(aa+(j===0?.15:-.15),7.77,.048)],.13,.025,2,birth-.07,endT-.12);}
}
// Three real growing sprouts lock the stationary rule-breaker's feet.
const bindPaths=[],BIND=homes[source],aBind=ringAngles[source];
for(let i=0;i<3;i++){let a=i*TA/3+.52,rr=.18+.07*i,pts=[];for(let j=0;j<11;j++){let u=j/10,r=rr*(1-.21*u),th=a+u*(TA*1.23+i*.35);pts.push(V(BIND.x+Math.cos(th)*r,.036+u*(.70+.20*i),BIND.z+Math.sin(th)*r));}bindPaths.push(path(pts,.083,.026,4,2.50+.09*i,3.16+.08*i,3));crownSites.push({p:pts.at(-1).clone(),key:30+i,base:BIND.clone(),birth:3.02+i*.08,scale:.30,bind:true});}
// A low intertwining heart embedded in the earth, not a towering obstruction.
for(let i=0;i<7;i++){let a=i*TA/7,pts=[];for(let j=0;j<=11;j++){let u=j/11,th=a+u*1.9,rad=.17+u*.71;pts.push(V(Math.cos(th)*rad,.059+.19*Math.sin(P*u),Math.sin(th)*rad));}path(pts,.13,.031,5,.20+.022*i,.79+.018*i);}
const PP=[],NN=[],UV=[],CENT=[],DATA=[],STYLE=[],IDX=[];
for(let b of paths){let n=Math.max(8,Math.min(80,Math.ceil(b.len/(b.kind===3?.093:.135)))),K=b.kind===3?9:8,q=b.curve.getSpacedPoints(n),j0=PP.length/3;
for(let j=0;j<=n;j++){let u=j/n,rad=L(b.r0,b.r1,u)*(.85+.15*Math.cos(u*8.3+b.key))* (1+.095*Math.sin(21*u+b.key));if(b.kind===5)rad*=1+.08*Math.sin(u*TA);
let c=q[j].clone();if(b.kind!==3&&b.kind!==4&&b.kind!==5)c.y=Math.max(c.y,rad*.50);let tangent=q[Math.min(n,j+1)].clone().sub(q[Math.max(0,j-1)]).normalize(),axis=V().crossVectors(Math.abs(tangent.y)>.94?ux:up,tangent).normalize(),other=V().crossVectors(tangent,axis).normalize();
for(let k=0;k<=K;k++){let a=k/K*TA+b.key*.32+.26*u,rr=rad*(1+.10*Math.sin(3*a+7*u+b.key)+.04*Math.sin(7*a-11*u)),off=axis.clone().multiplyScalar(Math.cos(a)*rr).addScaledVector(other,Math.sin(a)*rr),pos=c.clone().add(off),nor=off.clone().normalize();
PP.push(pos.x,pos.y,pos.z);NN.push(nor.x,nor.y,nor.z);UV.push(u,k/K);CENT.push(c.x,c.y,c.z);DATA.push(u,Math.hypot(c.x,c.z),b.start,b.finish);STYLE.push(b.kind,b.key,b.route,b.len);if(j<n&&k<K){let v=j0+j*(K+1)+k,w=v+K+1;IDX.push(v,v+1,w,w,v+1,w+1);}}
}}
let rootsG=new T.BufferGeometry();for(let [k,f,n] of [['position',PP,3],['normal',NN,3],['uv',UV,2],['centerline',CENT,3],['birth',DATA,4],['styleData',STYLE,4]])rootsG.setAttribute(k,new T.Float32BufferAttribute(f,n));rootsG.setIndex(IDX);
const barkM=mat({t:U(0)},`uniform float t;attribute vec3 centerline;attribute vec4 birth,styleData;varying vec2 v;varying vec3 w,n;varying vec4 st,b;varying float ageP,pulse,ash;
void main(){v=uv;st=styleData;b=birth;float g=smoothstep(b.z,b.w,t);ageP=g;float fade=smoothstep(6.+.06*sin(st.y),6.94-.04*cos(st.y),t);ash=fade;float local=fract((t-.8-b.y/7.6)/1.2+.5)-.5;pulse=exp(-pow(local/.13,2.))*smoothstep(.78,1.0,t)*(1.-fade);
float tip=smoothstep(b.x-.005,b.x+.085,g);vec3 p=centerline+(position-centerline)*tip*(1.+.065*pulse)*(1.-.54*fade);
float tree=step(2.5,st.x)*(1.-step(3.5,st.x));p.y-=mix(.34,centerline.y+.14,tree)*fade*fade;if(st.x>3.5&&st.x<4.5)p.y-=centerline.y*fade*.90;vec4 q=modelMatrix*vec4(p,1.);w=q.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*q;}`,
`uniform float t;varying vec2 v;varying vec3 w,n;varying vec4 st,b;varying float ageP,pulse,ash;`+N+fieldGL+`
void main(){if(v.x>ageP+.005||w.y<.009)discard;
float grain=fb(vec3(v.x*8.,v.y*5.0,st.y*.61)),fine=n3(vec3(v.x*29.,v.y*37.,st.y*1.3));
float vein=sin(v.y*56.+v.x*6.8+grain*5.2+st.y*.8);float fiber=pow(1.-abs(vein),4.);float knot=pow(.5+.5*sin(v.y*21.+v.x*16.0+grain*5.),6.);
vec3 ivo=mix(vec3(.125,.086,.040),vec3(.59,.49,.30),.46+.44*grain),oak=mix(vec3(.033,.020,.011),vec3(.205,.116,.047),.31+.56*grain);
float type=step(1.5,st.x)*step(st.x,3.5);vec3 col=mix(ivo,oak,type);col*=.75+.25*fine-.29*fiber-.13*knot;
if(st.x>3.5&&st.x<4.5){col=mix(ivo,vec3(.076,.24,.075),.34+.27*grain);}
if(st.x>4.5)col=mix(ivo,vec3(.36,.31,.17),.48);
float facing=.31+.63*max(0.,dot(normalize(n),normalize(vec3(-.42,.80,.43))));col*=facing;
float under=pow(max(0.,n.y),.9);float sap=pow(max(0.,.5+.5*cos(v.y*19.+v.x*4.8+st.y*2.+grain*2.5)),7.);float conducting=(.26+.74*under)*pulse;
col+=vec3(.54,.52,.18)*conducting*(.40+.60*sap)*(1.-type*.67);
float a=t-(st.z<1.5?3.09:3.31),lengthTime=st.z<1.5?.69:.81;
float front=clamp(a/lengthTime,-.25,1.35),pause=1.-smoothstep(5.72,6.25,t);float at=v.x,adv=front-at,tip=exp(-pow(adv/.080,2.));float residual=smoothstep(.005,.16,adv)*.57;float poison=step(.5,st.z)*(1.-step(2.5,st.z))*smoothstep(-.035,.09,a)*(tip*.91+residual)*pause;
if(st.z>2.5&&st.z<3.5){float f=1.-clamp((t-2.83)/.30,0.,1.);poison=(.22+.75*exp(-pow((v.x-f)/.16,2.)))*smoothstep(2.73,2.88,t)*pause;}
vec3 poisonC=mix(vec3(.36,.14,.55),vec3(.82,.59,1.12),.18+.72*tip);col=mix(col,poisonC,clamp(poison*(.87+.13*under),0.,.92));col+=poisonC*.31*poison*sap;
if(st.z>3.5){col+=vec3(.035,.39,.085)*conducting*.78;}
vec3 soot=mix(vec3(.042,.037,.030),vec3(.19,.162,.114),fine);col=mix(col,soot,ash*.96);if(ash>.71&&grain<(.24+.49*ash))discard;
gl_FragColor=vec4(col,1.);`+end+`}`);
let roots=add(rootsG,barkM);roots.name='Wooden venation (physical graph)';
function rootTime(t){roots.visible=t>.004&&t<6.99;barkM.uniforms.t.value=t;}


// Ground is actual bending blades, with the seasonal boundary flowing through each individual patch.
function bladeG(){let p=[],uv=[],idx=[];for(let j=0;j<4;j++){let a=j*1.93+.19,ca=Math.cos(a),sa=Math.sin(a),base=p.length/3;for(let i=0;i<=4;i++){let u=i/4,w=.062*(1-u)**.82,d=.038+.32*u*u,h=.78+.19*Math.sin(j*2.8);for(let k of [-1,1]){p.push(ca*d+sa*w*k,u*h,sa*d-ca*w*k);uv.push(k<0?0:1,u);}if(i<4){let z=base+i*2;idx.push(z,z+1,z+2,z+1,z+3,z+2);}}}let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;}
const plantVS=`attribute vec4 plantData;varying vec2 q;varying vec3 w,n;varying float dry,fade,grain;uniform float t,leaf;`+fieldGL+`void main(){q=uv;vec3 origin=instanceMatrix[3].xyz;grain=plantData.w;dry=dryAt(origin.xz,t);float grow=smoothstep(plantData.x,plantData.y,t),end=smoothstep(6.04+plantData.z*.12,6.87,t);fade=grow*(1.-end);vec3 p=position;float h=uv.y;float sway=sin(t*1.82+grain*8.87)*(.05+.025*sin(t*.41));p.x+=sway*h*h;p.z+=.026*sin(t*2.12+grain*11.)*h*h;
p.y*=grow*(1.-.70*end)*(1.-.35*dry*leaf);p.xz*=mix(.80,1.0,grow)*(1.-.7*end);if(leaf>.5){p*=grow*(1.-.82*end);p.y+=.12*dry*h*h;}
vec4 m=instanceMatrix*vec4(p,1.);if(leaf>.5)m.y-=end*.4;m.y=max(.016,m.y);w=(modelMatrix*m).xyz;n=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
const plantFS=`varying vec2 q;varying vec3 w,n;varying float dry,fade,grain;uniform float t,leaf;`+N+`void main(){if(fade<.003||w.y<.020)discard;float h=q.y;float fiber=fb(vec3(q.x*3.0,h*4.0,grain*8.3));vec3 green=mix(vec3(.018,.081,.029),vec3(.11,.29,.089),h*.64+.32*fiber);vec3 straw=mix(vec3(.075,.048,.021),vec3(.36,.249,.103),h*.78+.17*fiber);vec3 col=mix(green,straw,dry);
float vein=exp(-abs(q.x-.5)*19.)*(.12+.15*sin(h*16.+fiber));col+=mix(vec3(.07,.15,.035),vec3(.16,.11,.037),dry)*vein*leaf;
float light=.42+.58*abs(dot(normalize(n),normalize(vec3(-.46,.78,.42))));col*=light*(.80+.20*fiber);float r=smoothstep(6.02,6.82,t);col=mix(col,vec3(.092,.075,.050),r);
if(r>.35&&fiber<r*.66)discard;gl_FragColor=vec4(col,1.);`+end+`}`;
function plantPool(geo,num,leaf){let aa=new T.InstancedBufferAttribute(new Float32Array(num*4),4);geo.setAttribute('plantData',aa);let m=mat({t:U(0),leaf:U(leaf)},plantVS,plantFS,{side:T.DoubleSide,forceSinglePass:true});let o=new T.InstancedMesh(geo,m,num);o.frustumCulled=false;E.add(o);return{o,aa,m};}
let ng=1650,grass=plantPool(bladeG(),ng,0),used=0;
for(let i=0;i<ng;i++){let a=TA*RR(),r=Math.sqrt(RR())*8.88,x=r*Math.cos(a),z=r*Math.sin(a);if(r<.56||homes.some(p=>(x-p.x)**2+(z-p.z)**2<.21)||casterP.distanceTo(V(x,0,z))<.60)continue;let nearRoot=false;for(let theta of ringAngles){let dif=Math.atan2(Math.sin(a-theta),Math.cos(a-theta));if(Math.abs(dif)<.036&&r>1.1&&r<8.2)nearRoot=true;}if(nearRoot&&RR()<.83)continue;
let sc=R(.17,.34)*(r>6.7?1.32:r<2.4?.80:1.),h=R(.72,1.16);tmp.position.set(x,.018,z);tmp.rotation.set(0,R(0,TA),0);tmp.scale.set(sc,sc*h,sc);tmp.updateMatrix();grass.o.setMatrixAt(used,tmp.matrix);let birth=.05+r*.069+R(0,.13);grass.aa.setXYZW(used++,birth,birth+R(.14,.28),RR(),RR());}
grass.o.count=used;
function leafG(){const p=[0,0,0,-.28,.32,.027,0,.30,.081,.29,.32,.026,-.20,.61,.038,0,.64,.075,.19,.61,.036,0,.95,-.018],uv=[.5,0,0,.32,.5,.3,1,.32,.07,.61,.5,.64,.94,.61,.5,1],ix=[0,1,2,0,2,3,1,4,2,2,4,5,2,5,3,3,5,6,4,7,5,5,7,6];let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g;}
let NL=crownSites.length*21,leaves=plantPool(leafG(),NL,1),leafN=0;
for(let s of crownSites){let num=s.bind?12:21;for(let j=0;j<num;j++){let a=TA*RR(),r=Math.sqrt(RR())*.49*s.scale,offset=V(Math.cos(a)*r,R(-.10,.23)*s.scale,Math.sin(a)*r),pos=s.p.clone().add(offset),scale=R(.18,.39)*s.scale;if(s.bind)scale*=1.7;tmp.position.copy(pos);tmp.rotation.set(R(-.55,.72),a,R(-1.42,1.42));tmp.scale.set(scale,scale*R(.83,1.22),scale);tmp.updateMatrix();leaves.o.setMatrixAt(leafN,tmp.matrix);let birth=s.birth+R(-.09,.13);leaves.aa.setXYZW(leafN++,birth,birth+R(.13,.28),RR(),RR());}}
leaves.o.count=leafN;
function plantTime(t){grass.o.visible=leaves.o.visible=t>.045&&t<6.94;grass.m.uniforms.t.value=leaves.m.uniforms.t.value=t;}
function body(t){let press=S(0,.27,t)*(1-S(.53,.80,t));caster.pose({cui:.29*press,vaiP:[-.31-.80*press,.23,.15],khuyuP:.27+.45*press,vaiT:[-.21-.54*press,.30,-.12],khuyuT:.18+.42*press,duiP:-.18*press,goiP:.27*press,cuiDau:.17*press});
// The breaker really stops, while the other test dummies keep small ground-bound steps until the poison reaches them.
for(let i=0;i<enemies.length;i++){let e=enemies[i],h=homes[i],targetI=targets.indexOf(i),pulse=0,inf=S(2.79,3.07,t)*(1-S(5.90,6.73,t));
if(i===source)pulse=inf;else if(targetI>=0)pulse=S(targetEnd[targetI]-.06,targetEnd[targetI]+.12,t)*(1-S(5.93,6.74,t));
let walking=(i===source?1-S(2.28,2.50,t):1-.80*pulse)*(i===ally?.08:1)*(1-S(6.21,6.88,t))*S(.77,1.19,t),a=t*2.32+i*1.83,step=.185*walking;
e.root.position.set(h.x+step*Math.sin(a),h.y,h.z+step*.57*Math.cos(a));e.root.quaternion.copy(homeQ[i]);let clasp=i===source?S(2.5,2.98,t)*(1-S(6.0,6.55,t)):0;
e.pose({y:.023*Math.abs(Math.sin(a))*walking,cui:.18*pulse+.09*clasp,nghieng:.11*Math.sin(a)*pulse,van:.08*Math.sin(a)*walking,vaiP:[-.16-.18*pulse,.12+.37*pulse,.10*clasp],vaiT:[-.16-.12*pulse,.12+.33*pulse,-.12*clasp],khuyuP:.15+.49*pulse+.25*clasp,khuyuT:.17+.34*pulse,goiP:.27*walking*Math.max(0.,Math.sin(a)),goiT:.27*walking*Math.max(0.,-Math.sin(a)),duiP:.15*Math.cos(a)*walking,duiT:-.15*Math.cos(a)*walking,cuiDau:.17*pulse});if(t>=6.98){e.root.position.copy(h);e.pose();}}
}
// Gentle, per-actor colored rim; no shared material changes.
let actorRims=[],restore=[];enemies.forEach((e,i)=>{let strength=U(0),tint=U(C(0xffffff));actorRims.push({strength,tint});let seen=new Set();e.root.traverse(o=>{if(o.material?.isMeshStandardMaterial)seen.add(o.material)});for(let m of seen){let before=m.onBeforeCompile,cache=m.customProgramCacheKey;m.onBeforeCompile=function(sh,...rest){before?.call(this,sh,...rest);sh.uniforms.kvRim=strength;sh.uniforms.kvTint=tint;sh.fragmentShader='uniform float kvRim;uniform vec3 kvTint;\n'+sh.fragmentShader.replace('#include <opaque_fragment>','outgoingLight+=kvTint*kvRim*pow(max(0.,1.-abs(dot(normalize(normal),normalize(vViewPosition)))),2.5);\n#include <opaque_fragment>');};m.customProgramCacheKey=()=>'kv-rule-rim-v1';m.needsUpdate=true;restore.push(()=>{m.onBeforeCompile=before;m.customProgramCacheKey=cache;m.needsUpdate=true})}});
const healthyColor=C(0xb6ef9e),poisonColor=C(0xd5bef0);function actorTime(t){let phase=(t-.8)/1.2,cyc=phase-Math.floor(phase),f=1-S(6.0,6.67,t);
for(let i=0;i<actorRims.length;i++){let p=actorRims[i],targetI=targets.indexOf(i);p.strength.value=0;if(i===ally){p.tint.value.copy(healthyColor);p.strength.value=S(.8,1.14,t)*f*(.22+.24*Math.sin(P*cyc)**2);}else if(i===source){p.tint.value.copy(poisonColor);p.strength.value=.63*S(2.74,3.02,t)*f;}else if(targetI>=0){p.tint.value.copy(poisonColor);p.strength.value=.49*S(targetEnd[targetI]-.06,targetEnd[targetI]+.19,t)*f;}}
}


// Living light packets are anchored to the same root spline used to render wood.
const CNT=520,gp=new T.BufferGeometry(),pPos=new T.BufferAttribute(new Float32Array(CNT*3),3).setUsage(T.DynamicDrawUsage),pInfo=new T.BufferAttribute(new Float32Array(CNT*4),4).setUsage(T.DynamicDrawUsage),pColor=new T.BufferAttribute(new Float32Array(CNT*3),3).setUsage(T.DynamicDrawUsage);gp.setAttribute('position',pPos);gp.setAttribute('data',pInfo);gp.setAttribute('tint',pColor);
const motesM=mat({},`attribute vec4 data;attribute vec3 tint;varying vec4 v;varying vec3 tc;void main(){v=data;tc=tint;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=clamp(data.x*695./max(.5,-p.z),1.1,19.);gl_Position=projectionMatrix*p;}`,`varying vec4 v;varying vec3 tc;void main(){vec2 p=gl_PointCoord-.5;float a=v.w,ca=cos(a),sa=sin(a);p=mat2(ca,-sa,sa,ca)*p;float r=length(p*vec2(1.,1.+.77*v.z));float mask=(1.-smoothstep(.19,.49,r))*v.y;if(mask<.006)discard;vec3 col=tc*(.72+.28*exp(-r*4.));gl_FragColor=vec4(col,mask);`+end+`}`,{transparent:true,depthWrite:false});let motes=new T.Points(gp,motesM);motes.frustumCulled=false;motes.renderOrder=6;E.add(motes);
const Ash=Array.from({length:155},(_,i)=>({path:paths[Math.floor(RR()*paths.length)],u:R(.12,.99),phase:R(0,TA),life:R(.34,.80),born:6+R(0,.48),r:R(.021,.063),x:R(-.26,.26),z:R(-.26,.26)}));
const pollen=Array.from({length:55},()=>({a:R(0,TA),r:R(3.7,8.71),h:R(.15,1.77),phase:R(0,TA),life:R(.07,.18),s:R(.016,.047)}));
let pcur=0;function mot(p,size,alpha,kind,r,g,b,a=0){if(pcur>=CNT||alpha<.006||p.y<.025||p.x*p.x+p.z*p.z>81.2)return;pPos.setXYZ(pcur,p.x,p.y,p.z);pInfo.setXYZW(pcur,size,alpha,kind,a);pColor.setXYZ(pcur++,r,g,b);}
function packet(t){pcur=0;const life=S(.78,1.02,t)*(1-S(5.9,6.35,t)),phase=(t-.8)/1.2,cy=phase-Math.floor(phase);
if(t>.8&&t<6.35){for(let i=0;i<6;i++){let [a,b]=netRam[i],dist=cy*(a.len+b.len);for(let j=0;j<5;j++){let len=dist-j*.15;if(len<0)continue;let path=len<a.len?a:b,u=len<a.len?len/a.len:(len-a.len)/b.len;if(u>S(path.start,path.finish,t))continue;path.curve.getPointAt(cl(u),d0);d0.y+=.119+(.12*(1-u))*(path===a?.8:.5);let fade=life*(1-j/5)*.78;mot(d0,(j===0?.174:.086)-j*.006,fade,.18,.88,1.03,.55);}}
}
// Purple infection head and its trail follow the two actual wooden routes.
for(let i=0;i<2;i++){let age=t-targetStart[i],p=age/(targetEnd[i]-targetStart[i]),rr=links[i];if(age<0||p>1.34)continue;for(let j=0;j<11;j++){let u=p-.025*j;if(u<0||u>1)continue;rr.curve.getPointAt(u,d0);d0.y+=.135+.022*Math.sin(j*1.2);let op=(1-j/12)*(.58+.40*Math.sin(P*cl(p))) *(1-S(1.02,1.34,p));mot(d0,j===0?.208:.105,op,.18,.84,.52,1.15);}}
if(t>2.67&&t<3.21){let p=cl((t-2.67)/.43);for(let i=0;i<16;i++){let q=p-.022*i;if(q<0||q>1)continue;let a=TA*(q*1.79+i*.039),rad=.29+.11*Math.sin(q*P),h=homes[source];d0.set(h.x+rad*Math.cos(a),.11+1.46*(1-q),h.z+rad*Math.sin(a));mot(d0,.091,.70*(1-i/18),.30,.73,.48,1.04,a);}}
if(t>.84&&t<6.60){let h=enemies[ally].root.position;for(let i=0;i<29;i++){let f=(phase*.94+i/29)%1;f=(f+1)%1;let a=f*TA*1.02+i*2.39996+t*.30,rad=.27+.22*Math.sin(f*P);d0.set(h.x+rad*Math.cos(a),.06+f*1.94,h.z+rad*Math.sin(a));mot(d0,.094+.045*Math.sin(i*2.7)**2,.76*life*(.3+.7*Math.sin(P*f)),.28,.37,1.14,.39,a);}}
for(let o of pollen){if(t<.62||t>6.71)continue;let a=o.a+.10*Math.sin(t*.91+o.phase)+t*.027,rad=o.r+.25*Math.sin(t*.67+o.phase);d0.set(rad*Math.cos(a),o.h+.23*Math.sin(t*.67+o.phase),rad*Math.sin(a));let dry=S(-.6,.62,divideJS(d0.x,d0.z,t));let f=S(.62,.91,t)*(1-S(6.1,6.72,t))*(.15+.36*Math.sin(t*.8+o.phase)**2);mot(d0,o.s,f,.42,L(.48,.72,dry),L(.68,.51,dry),L(.34,.24,dry),o.phase+t);}
for(let o of Ash){let age=t-o.born,q=age/o.life;if(q<=0||q>=1)continue;o.path.curve.getPointAt(o.u,d0);let f=Math.sin(P*q);d0.x+=o.x*q;d0.z+=o.z*q;d0.y=Math.max(.035,d0.y*(1-q*q)+.16*Math.sin(P*q)-.31*q*q);mot(d0,o.r,f*.54,.66,.32,.27,.19,o.phase+q*3.)}
gp.setDrawRange(0,pcur);motes.visible=pcur>0;pPos.needsUpdate=pInfo.needsUpdate=pColor.needsUpdate=true;}
const heartM=mat({t:U(0),k:U(0)},commonV,`uniform float t,k;varying vec2 UV;varying vec3 worldP;`+N+`void main(){vec2 p=worldP.xz;float r=length(p);float phase=fract((t-.8)/1.2+.5)-.5;float beat=exp(-pow(phase/.135,2.))*smoothstep(.78,1.0,t);
float n=fb(vec3(p*7.5,t*.10));float a=k*exp(-r*r*3.2)*(.10+.58*beat)*(.47+.53*n);if(a<.004)discard;gl_FragColor=vec4(vec3(.40,.60,.24),a);`+end+`}`,{transparent:true,depthWrite:false,blending:T.AdditiveBlending});let heart=add(new T.PlaneGeometry(2.85,2.85),heartM);heart.rotation.x=-P/2;heart.position.y=.025;heart.renderOrder=1;
// A small planted whip acknowledges the root-caster's action, then the actual app gives control back at 0.8.
const weapon=new T.Group();caster.j.tayP.add(weapon);weapon.rotation.set(-.20,0,-.12);const wood=new T.MeshStandardMaterial({color:0x573b23,roughness:.87});let handle=add(new T.CylinderGeometry(.042,.053,.43,9),wood,weapon);handle.position.y=-.19;let gripCurve=new T.CatmullRomCurve3([V(0,-.35,0),V(.06,-.61,.06),V(.15,-.95,.24),V(.33,-1.17,.46),V(.55,-1.18,.60)]);let coil=add(new T.TubeGeometry(gripCurve,18,.025,6,false),wood,weapon);

// Thin channels under the withdrawn roots; revealed only as the root becomes ash.
let cracksP=[],cracksUV=[],cracksI=[];for(let path of paths){if(path.kind===3||path.kind===4)continue;let n=Math.max(6,Math.ceil(path.len/.18)),base=cracksP.length/3,pps=path.curve.getSpacedPoints(n);for(let j=0;j<=n;j++){let u=j/n,c=pps[j].clone(),axis=V().crossVectors(up,pps[Math.min(n,j+1)].clone().sub(pps[Math.max(0,j-1)])).normalize(),w=L(path.r0,path.r1,u)*(.45+.24*Math.sin(path.key+u*16));for(let k of [-1,1]){let p=c.clone().addScaledVector(axis,w*k);cracksP.push(p.x,.032,p.z);cracksUV.push(u,k<0?0:1)}if(j<n){let i=base+j*2;cracksI.push(i,i+2,i+1,i+1,i+2,i+3);}}}let crackG=new T.BufferGeometry();crackG.setAttribute('position',new T.Float32BufferAttribute(cracksP,3));crackG.setAttribute('uv',new T.Float32BufferAttribute(cracksUV,2));crackG.setIndex(cracksI);let crackM=mat({t:U(0)},commonV,`uniform float t;varying vec3 worldP;varying vec2 UV;`+N+`void main(){float g=smoothstep(6.03,6.43,t)*(1.-smoothstep(6.63,6.98,t));float n=fb(vec3(worldP.xz*9.3,.54));float a=g*(1.-smoothstep(.12,.50,abs(UV.y-.5)+.13*(n-.5)))*(.43+.56*n);if(a<.003)discard;vec3 col=mix(vec3(.018,.016,.012),vec3(.078,.066,.049),n);gl_FragColor=vec4(col,a);`+end+`}`,{transparent:true,side:T.DoubleSide,depthWrite:false,forceSinglePass:true});let cracks=add(crackG,crackM);cracks.renderOrder=.9;function crackTime(t){cracks.visible=t>6.03&&t<6.98;crackM.uniforms.t.value=t;}
function dispose(){if(bgOriginal&&scene.background?.isColor)scene.background.copy(bgOriginal);for(let fn of restore)fn();let deps=new Set();for(let g of [weapon,E]){g.traverse(o=>{if(o.geometry)deps.add(o.geometry);if(o.material)deps.add(o.material)});g.removeFromParent()}for(let d of deps)d.dispose();caster.pose();enemies.forEach((e,i)=>{e.root.position.copy(homes[i]);e.root.quaternion.copy(homeQ[i]);e.pose()})}
return{update(t){t=cl(t/7)*7;body(t);worldTime(t);rootTime(t);plantTime(t);actorTime(t);packet(t);crackTime(t);heart.visible=t>.20&&t<6.92;heartM.uniforms.t.value=t;heartM.uniforms.k.value=S(.20,.78,t)*(1-S(6.0,6.90,t));},dispose};}

