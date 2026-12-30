/* Bạch Lô Chân Không • an extinguished kiln, not a fire blast.
   Coordinates are local to the arena. The ambient field, enamel and shield are physical volumes. */
export const meta={id:'bach-lo-chan-khong',ten:'Bạch Lô Chân Không',nguoi:'Hạ Chước Hoa',he:'Hoả',loai:'Lĩnh vực',bo:'vong',giay:7,tha:.8,moTa:'Vành sứ trắng khép lại. Người còn giữ khiên cảm nhiệt trước; kẻ không chịu ra đòn cháy từ mép áo.',nhip:[[0,'Tắt lửa · khóa lò'],[.8,'Sứ lên nhiệt'],[2.5,'Chạm khiên'],[4.35,'Giấy hồng mép'],[6,'Co về mũi thương']]};
export function createEffect({THREE:T,scene,caster,enemies,seed,rng}){
 const G=(p,n)=>{let o=new T.Group();o.name=n;p.add(o);return o},V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),M=(p,g,m,n='')=>{let o=new T.Mesh(g,m);o.name=n;p.add(o);return o};
 const PI=Math.PI,TAU=PI*2,cl=v=>Math.min(1,Math.max(0,v)),mix=(a,b,k)=>a+(b-a)*k,S=(a,b,v)=>{let x=cl((v-a)/(b-a));return x*x*(3-2*x)},E=(a,b,c,d,t)=>S(a,b,t)*(1-S(c,d,t)),R=rng(seed^0xfb14),root=G(scene,'Bạch Lô Chân Không'),U=n=>({value:n});
 const tm=U(0),heat=U(0),breaks=U(0),rad=U(.02),wall=U(0),dry=U(0),soot=U(0),melt=U(0),cold=U(0),warm=U(0),burn=U(0),safe=U(0),clip=U(0),centre=U(new T.Vector2()),pWind=U(V()),BASE=enemies.map(e=>e.root.position.clone()),ori=enemies.map(e=>e.root.quaternion.clone()),casterXZ=caster.root.position.clone(),mid=V(),end=V(),worldM=new T.Matrix4(),aux=V();let killed=false;
 const sorted=BASE.map((p,i)=>({i,d:p.distanceToSquared(casterXZ)})).sort((a,b)=>a.d-b.d);const allyI=sorted[0]?.i??-1,victimI=sorted.find(x=>x.i!==allyI&&BASE[x.i].x < 0)?.i??sorted[1]?.i??-1;
 const ally=enemies[allyI],victim=enemies[victimI],sceneBg=scene.background?.isColor?scene.background.clone():null,sceneFog=scene.fog?.color?.clone();
 const sh=(vs,fs,uni={},cfg={})=>new T.ShaderMaterial({vertexShader:vs,fragmentShader:fs+'\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}',uniforms:{tm,heat,breaks,rad,wall,dry,soot,melt,cold,warm,burn,safe,clip,centre,pWind,...uni},...cfg});
 const vs='varying vec2 uv0;varying vec3 loc,wp,nrm;void main(){uv0=uv;loc=position;vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;nrm=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}';
 const noise='float ha(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);} float no(vec2 p){vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);return mix(mix(ha(a),ha(a+vec2(1,0)),b.x),mix(ha(a+vec2(0,1)),ha(a+1.),b.x),b.y);}float fb(vec2 p){return .55*no(p)+.29*no(p*2.09+11.)+.16*no(p*4.19-7.);}';
 const trans={transparent:true,depthWrite:false,side:T.DoubleSide};
 const metal=(c,r=.6,m=.25)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m});
 const kiln=G(root,'Mâm men ngà · bán kính 9');const enamel=new T.MeshStandardMaterial({color:0xd3bfa1,roughness:.76,metalness:.02,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 enamel.onBeforeCompile=s=>{Object.assign(s.uniforms,{tm,heat,breaks,rad,wall,centre,cold,safeXZ,mercy});s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 kilnWp;').replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nkilnWp=(modelMatrix*vec4(transformed,1.)).xyz;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float tm,heat,breaks,rad,wall,cold;uniform vec2 centre,safeXZ;uniform float mercy;varying vec3 kilnWp;\n'+noise).replace('#include <color_fragment>',`#include <color_fragment>
 vec2 p=kilnWp.xz-centre;float d=length(p),a=atan(p.y,p.x);if(d>rad+.055)discard;
 float edge=1.-smoothstep(rad-.08,rad+.005,d);float stain=fb(kilnWp.xz*vec2(.65,.77))*.7+.3*fb(kilnWp.zx*2.7);
 float foot=1.-smoothstep(rad*.77,rad,d);float fire=clamp(heat*.91+.11*stain,0.,1.);float circles=.85+.15*cos(d*.95+.28*stain);
 vec3 dun=mix(vec3(.098,.057,.028),vec3(.25,.163,.070),stain);vec3 bisque=mix(vec3(.49,.352,.213),vec3(.73,.65,.51),smoothstep(.12,.86,stain+foot*.15));
 vec3 col=mix(dun,bisque,fire);col*=.86+.14*circles;float edgeHeat=exp(-abs(d-rad+.12)*4.)*.25;col*=mix(.66,.34,smoothstep(rad*.05,rad*.95,d))*vec3(1.05,.95,.82);col+=vec3(.335,.175,.048)*edgeHeat;
 float refuge=(1.-smoothstep(.32,1.18,length(kilnWp.xz-safeXZ)))*mercy;col=mix(col,vec3(.34,.34,.28)+.12*stain,refuge*.79);diffuseColor=vec4(col,wall*edge*(.22+.71*heat));`);};enamel.customProgramCacheKey=()=> 'kiln-enamel-v2';
 const plate=M(kiln,new T.PlaneGeometry(18.7,18.7),enamel,'Bát sứ chịu bóng');plate.rotation.x=-PI/2;plate.position.y=.012;plate.receiveShadow=true;plate.renderOrder=1;
 // Real branching crazing in fired ceramic, not a repeated Voronoi wallpaper or a magic circle.
 const crackGeo=(()=>{let pos=[],data=[],idx=[];function line(path,w,age){let st=pos.length/3,len=0;for(let i=0;i<path.length;i++){let p=path[i],lo=path[Math.max(0,i-1)],hi=path[Math.min(path.length-1,i+1)],dx=hi[0]-lo[0],dz=hi[1]-lo[1],dl=Math.hypot(dx,dz)||1;if(i)len+=Math.hypot(p[0]-lo[0],p[1]-lo[1]);let f=i/(path.length-1),width=w*(.26+.74*Math.sin(PI*(.08+.90*f))**.59);for(let s of [-1,1]){pos.push(p[0]-dz/dl*width*s,.022,p[1]+dx/dl*width*s);data.push(s,age+f*.19,idx.length%13/13)}if(i){let k=st+i*2;idx.push(k-2,k-1,k,k-1,k+1,k)}}}
 function fiss(x,z,h,L,w,dep,age){let arr=[[x,z]],n=Math.round(4+L*1.8),hd=h;for(let i=1;i<=n;i++){hd=mix(hd,h,.23)+(R()-.5)*.54;let p=arr[arr.length-1],xx=p[0]+Math.cos(hd)*L/n,zz=p[1]+Math.sin(hd)*L/n;if(Math.hypot(xx,zz)>8.80)break;arr.push([xx,zz]);if(dep&&i>=2&&i<n-1&&(i===Math.round(n*.44)||i===Math.round(n*.77))){let m=(i%2?1:-1);fiss(xx,zz,hd+m*(.60+R()*.54),L*(.22+R()*.24),w*.56,dep-1,age+.15)}}if(arr.length>1)line(arr,w,age)}
 for(let j=0;j<22;j++){let a=(j+R()*.6)*TAU/22,rr=(j%4===0?1.35:3.3)+R()*3.45,x=Math.cos(a)*rr,z=Math.sin(a)*rr;
 for(let s=0;s<(j%3===0?4:3);s++)fiss(x,z,a+s*2.01+.4*R(),1.02+R()*2.17,.011+R()*.010,j%2===0?2:1,R()*.43)}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('crack',new T.Float32BufferAttribute(data,3));g.setIndex(idx);return g})();
 const cv='attribute vec3 crack;varying vec3 v;varying vec2 p;void main(){v=crack;p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
 let fissures=M(kiln,crackGeo,sh(cv,`varying vec3 v;varying vec2 p;uniform float rad,breaks,heat,wall;uniform vec2 centre,safeXZ;uniform float mercy;void main(){float d=length(p-centre);float a=smoothstep(v.y-.1,v.y+.12,breaks)*wall*(1.-smoothstep(rad-.16,rad,d));a*=mix(1.,smoothstep(.42,1.15,length(p-safeXZ)),mercy);if(a<.011)discard;
 vec3 c=mix(vec3(.063,.031,.014),vec3(.50,.175,.055),(.5+.5*v.x)*.32*heat);gl_FragColor=vec4(c,a*(1.-.26*abs(v.x))); `,{},trans),'Mạng nứt chân chim');fissures.renderOrder=3;
 const rimMat=sh(vs,`varying vec2 uv0;varying vec3 loc,wp,nrm;uniform float tm,wall,heat;void main(){float w=1.-smoothstep(.24,1.,abs(uv0.y*2.-1.)),ch=.5+.5*cos(uv0.x*6.28318*4.+.31*tm);
 vec3 c=mix(vec3(.58,.461,.255),vec3(1.38,1.24,.97),w*.88+.07*ch);gl_FragColor=vec4(c,wall*(.16+.84*w));`,{},trans);
 function ringGeo(){let p=[],uv=[],ix=[];for(let i=0;i<=224;i++){let a=TAU*i/224;for(let k=0;k<3;k++){let rr=[-.054,0,.054][k];p.push(Math.cos(a)*(9+rr),[.04,.066,.04][k],Math.sin(a)*(9+rr));uv.push(i/224,k/2)}if(i){let n=i*3;for(let k=0;k<2;k++)ix.push(n-3+k,n+k,n-2+k,n-2+k,n+k,n+1+k)}}let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g}
 const seal=M(root,ringGeo(),rimMat,'Vành sứ trắng');seal.renderOrder=6;
 // A sunless kiln horizon gradually replaces only this skill's original sky. Curvature and thermal
 // bands sit beyond combat, in world space; no sampling/writing the screen framebuffer.
 const domeMat=sh(vs,`varying vec3 wp,loc,nrm;varying vec2 uv0;uniform float tm,heat,wall,cold; `+noise+`void main(){vec3 d=normalize(loc);float az=atan(d.z,d.x);float yy=d.y;
 float h0=(yy-.028)/.213;float horizon=exp(-h0*h0);float s=.45+.55*fb(vec2(az*5.,yy*9.)+vec2(.08*tm,0)); vec3 top=vec3(.050,.045,.053),dusk=vec3(.245,.147,.095);
 vec3 cc=mix(top,dusk,horizon*(.70+.28*s));cc=mix(cc,vec3(.22,.14,.087),.15*exp(-yy*yy/.022));
 gl_FragColor=vec4(cc,(.30+.50*smoothstep(-.04,.14,yy))*wall*(.24+.76*heat));`,{},{transparent:true,side:T.BackSide,depthWrite:false});
 const sky=M(root,new T.SphereGeometry(63,48,24),domeMat,'Trời lò không mặt trời');sky.renderOrder=-15;sky.layers.disableAll(); /* trời dùng nền chung của sân */
 const heatMat=sh(vs,`varying vec3 wp,loc,nrm;varying vec2 uv0;uniform float tm,heat,wall; `+noise+`void main(){float a=atan(loc.z,loc.x),y=uv0.y;float stripe=fb(vec2(a*8.+.45*sin(y*4.+tm)+.21*sin(12.*y-1.65*tm),y*6.-tm*.9));
 float wind=sin(34.*y+5.0*stripe+.49*sin(a*3.+1.1*tm))*.5+.5;float mir=pow(wind,4.0)*smoothstep(.23,.76,stripe);float v=smoothstep(0.,.082,y)*(1.-smoothstep(.21,.74,y));
 vec3 c=mix(vec3(.145,.076,.032),vec3(.70,.51,.31),mir);gl_FragColor=vec4(c,wall*heat*v*(.011+.075*mir));`,{},trans);
 const haze=M(root,new T.CylinderGeometry(9.74,9.13,3.15,164,8,true),heatMat,'Không khí run ngoài vành');haze.position.y=1.565;haze.renderOrder=5;

 const shared=new Set(),matsets=[],qHand=new T.Quaternion(),dirV=V(),mount=G(root,'Thương nguội');const handle=metal(0x41382e,.62,.27),bronze=metal(0xb59670,.42,.63),ceram=metal(0xe3dbb9,.55,.08);
 const staff=M(mount,new T.CylinderGeometry(.039,.058,2.48,10),handle,'Cán');staff.position.y=.075;let collar=M(mount,new T.CylinderGeometry(.08,.054,.25,12),bronze);collar.position.y=1.33;
 {const g=new T.BufferGeometry(),p=[0,1.35,.06,-.115,1.53,0,0,2.04,0,.11,1.55,0,0,1.35,-.056,0,1.60,.085,0,1.60,-.071];g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex([0,1,5,1,2,5,2,3,5,3,0,5,4,6,1,1,6,2,2,6,3,3,6,4,0,4,1,3,4,0]);g.computeVertexNormals();M(mount,g,ceram,'Mũi thương sứ');}
 // Convex shield: front, rolled bronze hem, rivets and back rendered from the same radial plate.
 const shield=G(root,'Khiên đồng · bay hơi từ mép');const rimR=(a)=>{let s=Math.sin(a),c=Math.cos(a);return [.99*s*(.79+.19*c),1.13*c-.09*Math.pow(Math.max(-c,0),2),.04]};
 const shGeo=(()=>{let p=[],uv=[],idx=[],N=80,K=20;for(let side=0;side<2;side++)for(let k=0;k<=K;k++)for(let i=0;i<=N;i++){let a=TAU*i/N,r=k/K,[x,y]=rimR(a),dom=.25*(1-r*r);p.push(x*r,y*r,(side===0?.063+dom:-.085+dom*.58));uv.push(i/N,r);
 if(k&&i){let h=p.length/3-1,a0=h-1,a1=h-(N+1),a2=a1-1;side===0?idx.push(a2,a1,h,a2,h,a0):idx.push(a2,h,a1,a2,a0,h)}}let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g})();
 const fSteel=sh(vs,`uniform float tm,melt,soot,clip;varying vec2 uv0;varying vec3 wp,nrm,loc;`+noise+`void main(){float a=uv0.x*6.283185,r=uv0.y;vec2 pc=vec2(sin(a),cos(a))*r;
 float brush=fb(pc*18.),grain=no(pc*85.);float exposed=mix(.0,.052,melt)*(.7*sin(a*3.+1.)+.54*sin(a*8.-.3)+.65*sin(a+1.4))+.035*(brush-.5)*smoothstep(.01,.28,melt);
 float rem=1.044-1.165*melt+exposed+.028*(brush-.5)*melt;if(r>rem||clip<.007)discard;
 vec3 n=normalize(nrm);float relief=.28+.65*max(dot(n,normalize(vec3(-.41,.72,.65))),0.);float trim=smoothstep(.878,.908,r)*(1.-smoothstep(.967,.988,r));float lip=1.-smoothstep(.015,.035,abs(r-.928));
 float boss=1.-smoothstep(.133,.205,r);float ridge=exp(-abs(abs(sin(3.*a+.27*sin(3.14*r)))-(.37+.18*r))*46.)*smoothstep(.17,.25,r)*(1.-smoothstep(.77,.84,r));
 float riv=exp(-pow((r-.836)/.022,2.)-pow((fract(uv0.x*12.+.5)-.5)/.067,2.));
 vec3 face=mix(vec3(.033,.068,.081),vec3(.147,.242,.239),relief+.29*(brush-.5));vec3 brass=mix(vec3(.137,.078,.032),vec3(.66,.42,.16),.58*relief+.27*brush+.27*lip);vec3 c=mix(face,brass,clamp(trim+boss+ridge*.48+riv,0.,1.));
 c*=.88+.19*grain;c=mix(c,vec3(.26,.116,.049),soot*.46);float band=(1.-smoothstep(.003,.085,rem-r))*smoothstep(.012,.09,melt);float sootband=(1.-smoothstep(.077,.17,rem-r))*smoothstep(.018,.21,melt);c=mix(c,vec3(.118,.046,.019),.76*sootband);c=mix(c,vec3(1.01,.43,.117),band*.96);
 gl_FragColor=vec4(c,clip);`,{}, {...trans,depthWrite:true});const shPlate=M(shield,shGeo,fSteel,'Plaque et liseré');shPlate.renderOrder=4;
 // Air leaving the plate is pale and horizontal first, then lifts. No sparks or flame sprites.
 const pn=186,partGeo=new T.BufferGeometry(),pp=new Float32Array(pn*3),sz=new Float32Array(pn),al=new Float32Array(pn),kind=new Float32Array(pn),rp=[];
 for(let i=0;i<pn;i++){rp.push(Array.from({length:6},()=>R()));kind[i]=i<102?0:i<160?1:2}for(const [n,a,k]of[['position',pp,3],['sz',sz,1],['op',al,1],['kk',kind,1]])partGeo.setAttribute(n,new T.BufferAttribute(a,k));
 const particleMat=sh('attribute float sz,op,kk;varying float v,k;void main(){v=op;k=kk;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(sz*770./max(2.,-p.z),1.,12.);}',`varying float v,k;void main(){vec2 xy=(gl_PointCoord-.5)*2.;float d=dot(xy,xy);if(d>1.||v<.002)discard;float a=pow(1.-d,1.7)*v;vec3 c=k<.5?mix(vec3(.62,.47,.29),vec3(.84,.76,.61),d):k<1.5?vec3(.58,.64,.65):vec3(.34,.14,.06);gl_FragColor=vec4(c,a);`,{},trans);
 const mote=new T.Points(partGeo,particleMat);mote.name='Vapeur de métal / poussière froide';mote.frustumCulled=false;mote.renderOrder=12;root.add(mote);
 // Thermal rim is attached to every articulated mesh, not a camera-facing character silhouette.
 const shellVS=`varying vec3 wp,nr,lp;void main(){mat4 m=modelMatrix*instanceMatrix;vec4 w=m*vec4(position*1.011,1.);wp=w.xyz;lp=position;mat3 b=mat3(m);nr=normalize(cross(b[1],b[2])*normal.x+cross(b[2],b[0])*normal.y+cross(b[0],b[1])*normal.z);gl_Position=projectionMatrix*viewMatrix*w;}`;
 function shell(e,friend){if(!e)return [];let set=new Map();e.root.traverse(o=>{if(!o.isMesh)return;if(!set.has(o.geometry))set.set(o.geometry,[]);set.get(o.geometry).push(o)});let arr=[],sm=sh(shellVS,`varying vec3 wp,nr,lp;uniform float tm,safe,burn;`+noise+`void main(){vec3 n=normalize(nr),v=normalize(cameraPosition-wp);float f=pow(1.-clamp(abs(dot(n,v)),0.,1.),2.16);float ash=fb(wp.xy*5.+wp.z*.53),grain=no(wp.zy*30.);
 `+(friend?`float val=safe;if(val<.001)discard;vec3 col=mix(vec3(.26,.31,.25),vec3(.89,.87,.59),f);float opacity=val*(.048+.84*pow(f,.9));`:`float val=burn;if(val<.001)discard;float scallop=smoothstep(.14,.68,ash+.31*val);float crisp=smoothstep(.08,.77,f*(.84+.56*scallop)+.15*val);
 vec3 col=mix(vec3(.214,.032,.014),mix(vec3(.81,.036,.013),vec3(1.13,.171,.047),scallop*.53+.14*grain),crisp);float opacity=val*(.032+.92*crisp)*(.45+.55*scallop);`)+`gl_FragColor=vec4(col,opacity);`,{},{...trans,side:T.FrontSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
 for(let [geo,items]of set){shared.add(geo);let g=new T.InstancedMesh(geo,sm,items.length);g.frustumCulled=false;g.renderOrder=7;g.name=friend?'Bord protégé':'Bord porté au rouge';root.add(g);arr.push([g,items])}return arr}
 const warlp=shell(victim,false),bless=shell(ally,true);function poseHull(arr,v){for(const [g,list]of arr){g.visible=v>.008;if(!g.visible)continue;for(let i=0;i<list.length;i++)g.setMatrixAt(i,list[i].matrixWorld);g.instanceMatrix.needsUpdate=true}}
 const safem=sh(vs,`varying vec2 uv0;varying vec3 loc,wp,nrm;uniform float tm,safe;void main(){vec2 p=(uv0-.5)*2.;float rr=length(p),a=atan(p.y,p.x),rip=exp(-pow((rr-.71-.022*sin(a*3.+tm*1.9))/.09,2.));if(rr>.99)discard;vec3 c=mix(vec3(.181,.195,.16),vec3(.75,.73,.50),rip);gl_FragColor=vec4(c,safe*(1.-smoothstep(.66,.98,rr))*(.26+.38*rip));`,{},trans);
 const safeFloor=M(root,new T.PlaneGeometry(1.75,1.75),safem,'Poche tiède de l’allié');safeFloor.rotation.x=-PI/2;safeFloor.renderOrder=4;
 const handCache={env:null,j:null};function liveHand(){if(caster.root.visible)return [caster.j.tayP,caster.root];let env=scene.children.find(v=>v.userData?.key&&v.userData?.floor);if(!env)return [caster.j.tayP,caster.root];if(env!==handCache.env){handCache.env=env;handCache.j=null;for(let child of env.children){if(!child.isGroup||!child.children?.[0]?.isGroup)continue;let body=child.children[0],hong=body.children.find(c=>c.isGroup&&Math.abs(c.position.y-.97)<.015),shoulder=hong?.children?.find(c=>c.isGroup&&c.position.x<-.25),elbow=shoulder?.children?.find(c=>c.isGroup),hand=elbow?.children?.find(c=>c.isGroup);if(hand){handCache.j=[hand,child];break}}}return handCache.j||[caster.j.tayP,caster.root]}

 // Small ceramic inlays cool individually before the vacuum appears. There are no flames, jets or tongues.
 const emberGeo=new T.SphereGeometry(1,10,6),emberList=[];for(let i=0;i<7;i++){let m=new T.MeshBasicMaterial({color:0x7d3124});let o=M(mount,emberGeo,m,'Vảy đỏ tắt');let a=i*2.4;o.position.set(Math.cos(a)*.057,1.20+.046*i,Math.sin(a)*.057);o.scale.set(.038,.090,.028);emberList.push([o,m,i])}
 const ashHue=new T.Color(0x3b3932),redHue=new T.Color(0xe39755),lampshade=new T.PointLight(0xff7f3e,0,4,2);mount.add(lampshade);lampshade.position.y=1.48;
 // A small number of pearly metal vapour ribbons peel tangentially from the receding contour;
 // rounded, colourless and near the shield rather than billboards up in the air.
 const vapor=G(root,'Màng hơi kim loại tách mép'),vap=[],veilGeo=new T.BufferGeometry(),vp=[],uvs=[],ix=[];
 for(let i=0;i<=26;i++){let u=i/26;for(let k=0;k<3;k++){vp.push(u,(k-1),0);uvs.push(u,k/2)}if(i){let n=i*3;for(let k=0;k<2;k++)ix.push(n-3+k,n-2+k,n+k,n-2+k,n+1+k,n+k)}}veilGeo.setAttribute('position',new T.Float32BufferAttribute(vp,3));veilGeo.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));veilGeo.setIndex(ix);
 const vvs=`uniform float life,seedV;varying vec2 uv0;void main(){uv0=uv;float u=uv.x,ph=6.283185*(.71*u-.29*life+seedV),taper=pow(max(0.,sin(3.14159*u)),.76);vec3 p=vec3((u-.38)*(.79+.57*life),u*.19+sin(ph)*.11+(uv.y-.5)*.22*taper,cos(ph)*.14+.074*sin(9.*u+seedV));gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
 for(let i=0;i<22;i++){let rnd=[R(),R(),R(),R()],m=sh(vvs,`varying vec2 uv0;uniform float life,seedV;void main(){float u=uv0.x,v=uv0.y*2.-1.;float g=pow(max(0.,sin(3.14159*life)),.63)*pow(max(0.,sin(3.14159*u)),.70);float threads=.42+.58*pow(.5+.5*cos(12.*v+.8*u+seedV),2.);float a=g*(1.-smoothstep(.02,1.,abs(v)))*threads;float lit=smoothstep(-.38,.38,v+.20*sin(8.*u+seedV));vec3 c=mix(vec3(.10,.081,.062),vec3(.91,.82,.66),lit);c=mix(c,vec3(.69,.67,.58),.35*life);gl_FragColor=vec4(c,a*.94);`,{life:U(0),seedV:U(rnd[0])},trans);let o=M(vapor,veilGeo,m,'Voile');o.frustumCulled=false;o.renderOrder=10;vap.push({o,m,a:rnd[0]*TAU,born:2.62+2.02*(i+rnd[1]*.65)/22,len:.40+.29*rnd[2],lean:rnd[3]})}
 function veilAt(t){vapor.visible=t>2.56&&t<5.29;for(let {o,m,a,born,len,lean}of vap){let u=(t-born)/len;o.visible=u>0&&u<1;if(!o.visible)continue;let freeze=S(2.57,4.67,born),r=cl(1.045-1.16*freeze),[x,y]=rimR(a);o.position.set(x*r,y*r,.13+.1*(1-r*r));shield.localToWorld(o.position);o.position.x+=Math.cos(a+1.2)*u*(.38+.30*lean);o.position.z+=.16*u;o.position.y+=(.23+.51*lean)*u+.24*u*u;o.rotation.set(.29*Math.sin(a+u),shield.rotation.y+.40*Math.cos(a),-.21+.65*Math.sin(a)+.16*u,'YXZ');o.scale.setScalar(.84+.42*lean);m.uniforms.life.value=u}
 for(let[o,m,i]of emberList){let fade=1-S(.014+i*.027,.095+i*.028,t);m.color.copy(ashHue).lerp(redHue,fade);o.visible=t<.33}lampshade.intensity=2.12*(1-S(.015,.288,t));}

 // A second image *of the shared floor map*, not a frame grab. Outside the glaze the stone
 // joints wander by a few pixels, while the enamel inside and the figures remain undistorted.
 const mapU=U(null),invU=U(new T.Matrix4()),floorW=sh(vs,`varying vec3 wp,loc,nrm;varying vec2 uv0;uniform sampler2D sourceFloor;uniform mat4 originFloor;uniform float tm,heat,wall; `+noise+`void main(){float r=length(wp.xz),d=r-9.;if(d<.045||d>1.96)discard;
 vec2 pt=(originFloor*vec4(wp,1.)).xy;vec2 uv=.5+pt/22.;if(min(uv.x,uv.y)<0.||max(uv.x,uv.y)>1.)discard;
 float a=atan(wp.z,wp.x);vec2 warp=vec2(.0062*sin(d*16.+a*8.-tm*3.1)+.0035*sin(a*17.+tm*4.2),.0030*cos(d*25.-a*7.+tm*3.5));vec3 tex=texture2D(sourceFloor,uv+warp*heat).rgb;
 float st=(1.-smoothstep(1.03,1.96,d))*smoothstep(.045,.24,d);
 vec3 c=.060*tex*vec3(1.24,1.09,.90)+vec3(.007,.006,.005);
 gl_FragColor=vec4(c,.66*heat*wall*st);`,{sourceFloor:mapU,originFloor:invU},trans);
 const driftPlate=M(root,new T.PlaneGeometry(22,22),floorW,'Joints du sol dehors, mirage');driftPlate.position.y=.014;driftPlate.rotation.x=-PI/2;driftPlate.renderOrder=2;
 function outerHeat(){let e=scene.children.find(o=>o.userData?.floor?.material?.map),f=e?.userData?.floor;driftPlate.visible=!!f&&heat.value*wall.value>.004;if(!f)return;f.updateWorldMatrix(true,false);mapU.value=f.material.map;invU.value.copy(f.matrixWorld).invert()}

 // A character who ACTS gets a quiet pocket of cooler porcelain; the defending target never attacks.
 // This shows what the law is, instead of arbitrarily painting one of six stationary mannequins red.
 const safeXZ=U(new T.Vector2(ally?BASE[allyI].x:0,ally?BASE[allyI].z:0)),mercy=U(0);

 function action(t){for(let i=0;i<enemies.length;i++){if(i===victimI)continue;let e=enemies[i],s=i===allyI?0:(.08+.086*((i*3)%5)+.066*i);
 let punch=Math.max(E(1.65+s,1.90+s,1.99+s,2.32+s,t),.73*E(3.12+1.4*s,3.34+1.4*s,3.46+1.4*s,3.84+1.4*s,t),.65*E(4.68+s,4.97+s,5.08+s,5.39+s,t));
 let load=Math.max(E(1.46+s,1.62+s,1.72+s,1.89+s,t),.65*E(2.99+1.4*s,3.12+1.4*s,3.19+1.4*s,3.34+1.4*s,t));
 if(i===allyI){let bl=E(.76,1.83,5.98,6.72,t);e.pose({y:.028*bl-.076*load,van:.13*bl-.49*load+.87*punch,cui:.13*load+.20*punch-.033*bl,nghieng:-.12*punch,vaiP:[-.17*load-1.72*punch,.12+.24*punch],khuyuP:.12+.99*load-.09*punch,vaiT:[-.42*bl-.22*load,.12+.18*bl],khuyuT:.13+.31*bl+.4*punch,duiP:-.20*punch,goiP:.27*punch});e.root.updateWorldMatrix(true,true);poseHull(bless,safe.value)}
 else {e.pose({van:-.37*load+.62*punch,cui:.11*load+.13*punch,vaiP:[-1.52*punch,.12+.12*punch],khuyuP:.13+.73*load-.11*punch,vaiT:[-.31*punch,.14],khuyuT:.13+.32*punch});e.root.updateWorldMatrix(true,true)}}
 mercy.value=S(1.79,2.34,t)*(1.-S(5.98,6.72,t));}

 // Distant pillars are duplicated as a very faint, sheared optical image (geometry, no screen pass).
 const ghostVS=`uniform float tm,heat;varying float vy,ang;void main(){vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);ang=atan(w.z,w.x);vy=w.y;float n=sin(w.y*9.0+ang*11.-tm*4.1)+.38*sin(w.y*18.+.8*tm+ang*9.);
  vec2 r=normalize(w.xz+vec2(.001));w.xz+=vec2(-r.y,r.x)*heat*(.044+.102*n)*smoothstep(.07,.44,w.y);gl_Position=projectionMatrix*viewMatrix*w;}`;
 const mirM=sh(ghostVS,`varying float vy,ang;uniform float tm,heat,wall;void main(){float h=(1.-smoothstep(2.5,3.83,vy))*.64+.24;
 gl_FragColor=vec4(vec3(.44,.30,.195),.24*h*heat*wall*(.7+.3*sin(vy*13.+ang+tm*4.))); `,{},trans);const ghosts=[];let ghostEnv=null;
 function mirage(){let env=scene.children.find(o=>o.userData?.key&&o.userData?.floor);if(!env)return;if(env!==ghostEnv){ghostEnv=env;for(let src of env.children){if(!src.isInstancedMesh||src.count!==12)continue;let ghost=new T.InstancedMesh(src.geometry,mirM,src.count);shared.add(src.geometry);ghost.frustumCulled=false;ghost.matrixAutoUpdate=false;ghost.renderOrder=2;ghost.name='Bóng cột rung cách vành';for(let i=0;i<src.count;i++){src.getMatrixAt(i,worldM);ghost.setMatrixAt(i,worldM)}root.add(ghost);ghosts.push([ghost,src])}}
 for(let [g,s]of ghosts){g.visible=heat.value*wall.value>.01;s.updateWorldMatrix(true,false);g.matrix.copy(s.matrixWorld);g.matrixWorldNeedsUpdate=true}}
 const lamp=new T.PointLight(0xffcf8f,0,16,2);lamp.position.set(.3,3.2,-1.8);root.add(lamp);
 function people(t){const err=E(2.55,3.34,5.87,6.70,t),brace=E(1.68,2.33,3.66,4.67,t),bl=E(.75,1.83,5.98,6.72,t);
 if(ally){ally.root.position.copy(BASE[allyI]);ally.pose({y:.024*bl,van:.11*bl,cui:-.055*bl,vaiT:[-.40*bl,.14+.12*bl],khuyuT:.14+.28*bl,duiP:-.12*bl});ally.root.updateWorldMatrix(true,true);safeFloor.position.copy(ally.root.position);safeFloor.position.y=.034}
 if(victim){let reach=S(1.22,2.48,t)*(1-S(6.03,6.88,t));let po=BASE[victimI],tow=V(-po.x,0,-po.z).normalize();victim.root.position.copy(po).addScaledVector(tow,.60*reach);
 let cringe=E(4.06,4.96,5.90,6.73,t);victim.pose({y:-.12*cringe,cui:-.09*brace+.33*cringe,van:-.23*brace+.13*cringe,cuiDau:.34*cringe,nghieng:.07*err,duiP:-.26*cringe,goiP:.52*cringe,duiT:.10*cringe,vaiT:[-1.17*brace-.22*cringe,.12+.42*brace,.18],khuyuT:.11+.83*brace,vaiP:[-.56*cringe,.12+.31*cringe],khuyuP:.19+.45*cringe});victim.root.updateWorldMatrix(true,true);
 let p=victim.worldChest();shield.position.copy(victim.worldHand('T')).add(V(.045,.17,.17));shield.rotation.set(-.09-.08*brace,.08+.24*brace,-.03+.15*brace-.19*err,'YXZ');shield.scale.set(1.04,1.04,1-.91*melt.value);shield.updateWorldMatrix(true,true)}
 poseHull(warlp,burn.value);poseHull(bless,safe.value)}
 function weapon(t){let dip=E(.04,.36,.49,.75,t);if(caster.root.visible||t<.8)caster.pose(t>=.8?{}:{cui:.27*dip,vaiP:[-.29-.93*dip,.15+.18*dip,.17],khuyuP:.16+.36*dip,vaiT:[-.19-.33*dip,.12+.22*dip],khuyuT:.22+.29*dip,cuiDau:.15*dip});
 let [j,actor]=liveHand();actor.updateWorldMatrix(true,true);j.getWorldPosition(mount.position);dirV.set(0,0,1).applyQuaternion(actor.getWorldQuaternion(qHand));let yaw=Math.atan2(dirV.x,dirV.z);
 mount.visible=t<6.998;mount.rotation.set(.19+.88*dip,yaw,-.21-.20*dip,'YXZ');mount.updateWorldMatrix(true,true);end.set(0,2.04,0).applyMatrix4(mount.matrixWorld)}
 function dust(t){let bright=0,v=V();for(let i=0;i<pn;i++){let [r,a,b,c,d,e]=rp[i],u=0,op=0,size=.05;v.set(0,0,0);
 if(i<102){let rel=2.65+2.0*(r*.85+.15*r*r),life=.32+.50*c;u=(t-rel)/life;if(u>0&&u<1){let q=S(2.57,4.67,rel),rr=cl(1.041-1.155*q+.022*(c-.5)),aa=a*TAU,[x,y]=rimR(aa);v.set(x*rr,y*rr,.05+.19*(1-rr*rr));shield.localToWorld(v);
 v.x+=u*(.31+.17*d)*Math.cos(aa)+.097*Math.sin(4.2*u+5*d)*u;v.z+=u*(.13+.26*e);v.y+=(.13+.68*b)*u+.29*u*u;op=.75*Math.sin(PI*u)**.67;size=(.036+.065*b)*(1+.50*u)}}
 else if(i<160){let rel=6.0+.49*r,life=Math.min(6.98-rel,.40+.32*c);u=(t-rel)/life;if(u>0&&u<1){let aa=a*TAU,rr=3.5+5.5*d,vv=S(0,1,u);v.set(Math.cos(aa)*rr,.05+.16*b,Math.sin(aa)*rr).lerp(end,vv);v.y+=.15*Math.sin(PI*u);v.x+=.26*Math.sin(PI*u)*Math.cos(aa+.7);op=.75*Math.sin(PI*u)**.55;size=.040+.046*e}}
 else {let rel=4.28+1.13*r,life=.32+.41*d;u=(t-rel)/life;if(u>0&&u<1&&victim){let p=victim.root.position;v.set(p.x+(a-.5)*.69+.15*u,p.y+.72+1.08*b+.33*u,p.z+(c-.5)*.34+.19*u);op=.63*Math.sin(PI*u);size=.021+.029*e}}
 pp[3*i]=v.x;pp[3*i+1]=v.y;pp[3*i+2]=v.z;sz[i]=size;al[i]=op;bright+=+(op>.001)}mote.visible=bright>0;partGeo.attributes.position.needsUpdate=partGeo.attributes.op.needsUpdate=partGeo.attributes.sz.needsUpdate=true}
 function update(t){if(killed)return;tm.value=t;root.visible=t<6.9999;
 let fill=S(.015,.79,t),collect=S(6.0,6.94,t),rimcool=1-S(6.88,6.999,t);wall.value=S(.015,.10,t)*rimcool;heat.value=S(.24,1.98,t)*(1-S(6.01,6.84,t));breaks.value=S(.62,2.71,t)*(1-S(6.05,6.85,t));rad.value=.05+8.95*fill*(1-collect);
 melt.value=S(2.57,4.67,t);soot.value=S(2.39,3.39,t);clip.value=E(1.29,1.96,4.57,4.68,t);warm.value=E(.8,1.64,5.93,6.67,t);burn.value=E(3.99,4.92,5.94,6.72,t);safe.value=.86*E(.76,1.78,5.90,6.78,t);cold.value=S(5.95,6.49,t);
 weapon(t);centre.value.set(mix(casterXZ.x,0,fill)*(1-collect)+end.x*collect,mix(casterXZ.z,0,fill)*(1-collect)+end.z*collect);
 seal.position.set(centre.value.x,end.y*collect*collect,centre.value.y);seal.scale.set(rad.value/9,1,rad.value/9);seal.visible=wall.value>.001;
 kiln.visible=wall.value>.004;haze.visible=heat.value*wall.value>.005;shield.visible=clip.value>.006&&melt.value<.996;safeFloor.visible=safe.value>.008;
 people(t);action(t);dust(t);veilAt(t);mirage();outerHeat();let g=heat.value*wall.value;if(sceneBg)scene.background.copy(sceneBg).lerp(bgWarm,g*.78);if(sceneFog)scene.fog.color.copy(sceneFog).lerp(fogWarm,g*.80);lamp.intensity=5.12*g;
 }fissures.material.uniforms.safeXZ=safeXZ;fissures.material.uniforms.mercy=mercy;const bgWarm=new T.Color(0x524039),fogWarm=new T.Color(0x886b55);
 return {update,dispose(){if(killed)return;killed=true;root.removeFromParent();if(sceneBg)scene.background.copy(sceneBg);if(sceneFog)scene.fog.color.copy(sceneFog);let set=new Set();root.traverse(o=>{if(o.geometry&&!shared.has(o.geometry))set.add(o.geometry);for(let m of [].concat(o.material||[]))set.add(m);if(o.isInstancedMesh||o.isLight)set.add(o)});for(let a of set)a?.dispose?.();caster.pose?.();for(let i=0;i<enemies.length;i++){if(i<0)continue;enemies[i].root.position.copy(BASE[i]);enemies[i].root.quaternion.copy(ori[i]);enemies[i].pose?.()}}};
}

