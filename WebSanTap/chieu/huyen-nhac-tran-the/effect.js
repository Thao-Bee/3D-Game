/* Huyền Nhạc Trấn Thế — suspended inverted karst, snapped shale and a sand-hourglass. */
export const meta={id:'huyen-nhac-tran-the',ten:'Huyền Nhạc Trấn Thế',nguoi:'Thạch Trấn Nhạc',he:'Thổ',loai:'Chiêu Q',bo:'dam',giay:6,tha:2.4,moTa:'Một ngọn núi ngược đứng im trên đầu, trước khi cú hạ quyền trả nó về cát.',nhip:[[0,'Mượn núi'],[.8,'Treo'],[1.6,'Hạ quyền'],[1.72,'Trấn thế'],[3,'Nứt rạn'],[4.3,'Cát chảy']]};
export function createEffect({THREE:T,scene,camera,caster,enemies,seed,rng}){
 const E=new T.Group();E.name='Huyền Nhạc';scene.add(E);
 const CX=-1.20,CZ=-3.55,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),C=x=>new T.Color(x);
 const rand=rng(seed^0x1af1978),rr=(a,b)=>a+(b-a)*rand(),pi=Math.PI,tau=2*pi,cl=x=>Math.max(0,Math.min(1,x)),sm=(a,b,t)=>{let u=cl((t-a)/(b-a));return u*u*(3-2*u)},mix=(a,b,u)=>a+(b-a)*u,pulse=(a,b,c,d,t)=>sm(a,b,t)*(1-sm(c,d,t)),sq=x=>x*x;
 const fragEnd='\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
 const n3=`float h3(vec3 p){return fract(sin(dot(p,vec3(127.13,31.72,79.83)))*43758.528);}float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1.)),f.x),f.y),f.z);}float fb(vec3 p){return .58*n3(p)+.28*n3(p*2.07)+.14*n3(p*4.03);}`;
 const M=(g,m,p=E,name='')=>{let o=new T.Mesh(g,m);o.name=name;p.add(o);return o;};
 const mount=new T.Group();mount.name='Núi lộn ngược 20.0u';E.add(mount);
 const us={tm:{value:0},emerge:{value:0},erosion:{value:-2},fracture:{value:-3}};
 const palette=[0x8b8273,0x6d695e,0x726b62,0x8a7969,0x646265,0x928571].map(C);
 function rockMat(){const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.94,metalness:.025,side:T.DoubleSide});m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,us);sh.vertexShader='varying vec3 pRock;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npRock=position;');
 sh.fragmentShader='uniform float tm,emerge,erosion,fracture;varying vec3 pRock;\n'+n3+'\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec3 p=pRock;float wob=fb(vec3(p.x*.52,p.y*.38,p.z*.56));float grain=fb(p*3.5);float ledge=p.y*2.7+wob*5.4+p.x*.32-p.z*.21;
 float lam=1.-smoothstep(.02,.17,abs(fract(ledge)-.45));float rut=fb(vec3(p.x*2.9,p.y*.30,p.z*3.8));float slate=smoothstep(.23,.76,rut);
 diffuseColor.rgb*=.65+.41*slate+.32*grain;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.32+vec3(.03,.022,.015),lam*(.22+.54*wob));
 float az=atan(p.z+.16,p.x+.26);float fold=abs(fract(p.y*.28+wob*.19)-.5)*3.0;float crackD=abs(sin(az*6.5+p.y*.22+fold+(.5-wob)*1.4));float tip=smoothstep(p.y-.56,p.y+.12,fracture);
 float fiss=(1.-smoothstep(.014,.080,crackD))*tip;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.017,.011,.008),fiss*.94);
 float matte=erosion+1.10*wob+.25*grain; if(p.y>emerge+.28*wob||p.y<matte)discard;float flake=(1.-smoothstep(matte,matte+.33,p.y))*smoothstep(.22,.78,grain);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.225,.139),flake*.82);
 `);};return m;}
 // Sculpt whole crag into one opaque draw. Rings are offset independently; hanging spurs have ledges and breaks.
 let pos=[],cols=[],capPts=[];function tri(a,b,c,color,tone=1){const cc=color.isColor?color:C(color);for(const p of [a,b,c]){pos.push(...p);cols.push(cc.r*tone,cc.g*tone,cc.b*tone);}}
 function loft(x,z,y0,height,rmax,side,phase,major=false){const tx=[],sh=Array.from({length:side},(_,i)=>rr(.82,1.16)+.11*Math.sin(i*2.6)),tw=rr(.19,.43),dx=rr(-1.,1.),dz=rr(-.95,.50),base=major?[.006,.12,.19,.17,.37,.28,.39,.55,.46,.70,.62,.85,.76,1,.89]:[.055,.26,.35,.32,.57,.44,.77,.67,.90,1,.93];
  const levels=major?[0,.065,.10,.16,.20,.29,.345,.39,.49,.53,.615,.68,.78,.93,1]:[0,.08,.12,.25,.30,.42,.49,.61,.72,.92,1];
  for(let j=0;j<levels.length;j++){const u=levels[j];let ring=[];for(let k=0;k<side;k++){const a=phase+k*tau/side+tw*u+.058*Math.sin(j*.62+k*.76);const rad=rmax*base[j]*sh[k]*(1+.07*Math.sin(j*1.81+k*.97));const y=y0+height*u+(j===0?0:.034*height*Math.sin(k*2.01+phase)*(.4+.60*u));const x0=x+dx*u+rad*Math.cos(a)-.14*u*height,z0=z+dz*u+rad*Math.sin(a)-.17*u*height;ring.push([x0,y,z0]);}
   tx.push(ring);if(j){const low=tx[j-1];for(let k=0;k<side;k++){const k1=(k+1)%side,c=palette[(k*3+j*5+Math.floor(phase*4))%palette.length],f=.82+.16*sh[k]+.05*Math.sin(j+k);
    tri(low[k],ring[k1],ring[k],c,f);tri(low[k],low[k1],ring[k1],c,f*rr(.94,1.04));}}}
  const top=tx.at(-1),bottom=tx[0],av=(r)=>r.reduce((a,v)=>a.map((n,i)=>n+v[i]/r.length),[0,0,0]);let tc=av(top),bc=av(bottom);for(let k=0;k<side;k++){tri(tc,top[k],top[(k+1)%side],0x717059,.98);tri(bc,bottom[(k+1)%side],bottom[k],0x504d47);}if(major)capPts.push(...top);}
 loft(0,0,0,20,6.28,15,.3,true);
 const branches=[[-2.05,.65,2.05,12.8,2.42],[2.40,.08,2.85,13.9,2.24],[-.6,2.1,4.00,12.7,1.90],[.65,-1.65,4.8,13.7,2.25],[-2.8,-.5,6.9,11.4,2.21],[3.2,-.65,7.25,11.6,2.33]];
 for(let i=0;i<branches.length;i++)loft(...branches[i],8+i%3,.8+i*.81);
 const geo=(p,c)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();g.computeBoundingSphere();return g;};
 const rock=M(geo(pos,cols),rockMat(),mount,'Vách bậc và răng karst');rock.castShadow=rock.receiveShadow=true;pos=[];cols=[];
 // Wind-shaped cliff pines on little rock shelves: tapered forks and flattened asymmetric dark needle pads.
 function rod(a,b,ra,rb,c){const A=V(...a),B=V(...b),axis=V().subVectors(B,A).normalize(),U=V(0,1,0).cross(axis);if(U.lengthSq()<.001)U.set(1,0,0);U.normalize();const W=axis.clone().cross(U).normalize(),A0=[],B0=[];for(let k=0;k<6;k++){const v=U.clone().multiplyScalar(Math.cos(k*tau/6)).addScaledVector(W,Math.sin(k*tau/6));A0.push(A.clone().addScaledVector(v,ra).toArray());B0.push(B.clone().addScaledVector(v,rb).toArray());}for(let k=0;k<6;k++){let j=(k+1)%6;tri(A0[k],B0[k],B0[j],c);tri(A0[k],B0[j],A0[j],c);}}
 function needles(x,y,z,r,ang){const ring=[],inner=[],cy=C(0x52594a),sh=C(0x303c33);for(let i=0;i<10;i++){const a=ang+i*tau/10,d=r*rr(.84,1.17);ring.push([x+d*Math.cos(a),y+rr(-.03,.07),z+d*.67*Math.sin(a)]);inner.push([x+d*.52*Math.cos(a),y+r*.30+rr(-.03,.03),z+d*.39*Math.sin(a)]);}
 for(let i=0;i<10;i++){let j=(i+1)%10;tri(ring[i],inner[i],inner[j],cy,rr(.83,1.12));tri(ring[i],inner[j],ring[j],cy,.83);tri(inner[i],[x,y+r*.39,z],inner[j],cy,1.06);tri(ring[j],[x,y-.07,z],ring[i],sh);}}
 function pine(x,y,z,s,a){const d=[Math.cos(a),Math.sin(a)],P=(h,k,b=0)=>[x+s*(d[0]*k-d[1]*b),y+s*h,z+s*(d[1]*k+d[0]*b)];
 const tr=[P(0,0),P(.30,.21),P(.61,.37),P(.85,.55),P(1.12,.48)];for(let i=0;i<4;i++)rod(tr[i],tr[i+1],s*(.12-i*.020),s*(.09-i*.017),0x514238);for(let k=0;k<5;k++){const sg=k%2?1:-1,h=.32+.16*k,fork=P(h+.13,.59+(k%2)*.11,sg*(.42+.065*k));rod(P(h,.38),fork,s*.05,s*.018,0x594a3a);needles(...fork,s*(.47-.025*k),a+k);}needles(...tr.at(-1),s*.37,a+.4);}
 pine(-1.98,3.9,.71,.9,2.8);pine(2.63,5.05,.37,.95,.22);pine(-2.15,7.56,1.43,.69,1.85);for(let j=0;j<capPts.length;j+=3){const p=capPts[j];pine(p[0],p[1],p[2],rr(.75,1.18),j*.8);}
 const pines=M(geo(pos,cols),rockMat(),mount,'Tùng vách đá');pines.castShadow=true;pos=[];cols=[];
 const floorCenter=new T.Group();floorCenter.position.set(CX,0,CZ);E.add(floorCenter);
 const dry=new T.MeshStandardMaterial({vertexColors:true,roughness:.96,metalness:0,side:T.DoubleSide});
 const dummy=new T.Object3D();const setInst=(o,i,x,y,z,rx,ry,rz,sx,sy=sx,sz=sx)=>{dummy.position.set(x,y,z);dummy.rotation.set(rx,ry,rz,'YXZ');dummy.scale.set(sx,sy,sz);dummy.updateMatrix();o.setMatrixAt(i,dummy.matrix);};
 const dt=()=>new T.MeshStandardMaterial({color:0xffffff,roughness:.95,metalness:0,flatShading:true,side:T.DoubleSide});
 const grit=new T.InstancedMesh(new T.DodecahedronGeometry(1,0),dt(),93),seeds=[];grit.frustumCulled=false;floorCenter.add(grit);const leafC=[0x766f4b,0x585b44,0x807858];
 for(let i=0;i<93;i++){seeds.push({a:rr(0,tau),r:rr(1.6,7.8),y:rr(.25,2.46),b:rr(0,tau),sz:rr(.036,.14),s:rr(.35,1.2),leaf:i%3===0});grit.setColorAt(i,C(i%3===0?leafC[i%3]:[0x776d5e,0x6a655b,0x898171][i%3]));}

 // The shared floor is untouched. This closed low-relief skin lifts in three timed wavefronts; positions are genuine Y, not normal maps.
 const bands=45,sides=88,rMax=7.25,GP=new Float32Array((bands+1)*(sides+1)*3),GC=new Float32Array(GP.length),GR=new Float32Array(GP.length/3),ix=[],GZ=[];
 for(let j=0;j<=bands;j++)for(let k=0;k<=sides;k++){const i=j*(sides+1)+k,a=k*tau/sides,r=j*rMax/bands;GP[i*3]=r*Math.cos(a);GP[i*3+2]=r*Math.sin(a);GR[i]=r;GZ.push(a);const cv=C((j%9===0)?0x655d50:0x797060);let g=.82+.16*Math.sin(a*15.3+r*3)+.06*Math.sin(a*32+r*4.1);GC.set([cv.r*g,cv.g*g,cv.b*g],i*3);if(j<bands&&k<sides){const b=i+1,c=i+sides+1;ix.push(i,b,c,c,b,c+1);}}
 const gg=new T.BufferGeometry();gg.setAttribute('position',new T.BufferAttribute(GP,3).setUsage(T.DynamicDrawUsage));gg.setAttribute('color',new T.BufferAttribute(GC,3));gg.setIndex(ix);gg.computeVertexNormals();gg.boundingSphere=new T.Sphere(V(),8);
 const skin=M(gg,dry,floorCenter,'Mặt sàn gợn thật: 3 sóng');skin.receiveShadow=true;skin.frustumCulled=false;
 const geomHeight=(r,a,t)=>{if(t<1.72||t>2.94)return 0;let sum=0,g=1+.05*Math.sin(4*a)+.026*Math.sin(a*7-1);for(const [time,H] of [[1.72,1.02],[1.84,.76],[1.97,.54]]){const age=t-time;if(age<0)continue;const reach=age*12.2,w=.34+.025*r;sum+=H*Math.exp(-sq((r*g-reach)/w))*sm(.015,.06,age)*(1-sm(6.85,7.26,reach));}return sum;};
 function groundAt(t){skin.visible=t>=1.72&&t<2.73;if(!skin.visible)return;for(let i=0;i<GR.length;i++){const h=geomHeight(GR[i],GZ[i],t);GP[i*3+1]=-.24+h*(1+.12*Math.sin(GZ[i]*9+GR[i]*1.55));}gg.attributes.position.needsUpdate=true;gg.computeVertexNormals();}
 // Hinge-local slabs have chipped polygonal crowns and a darker shear plane under the lifted lip.
 let spl=[];const slabMats=[];const flatLeaf=()=>{const p=[],c=[],v=(a,b,d,col)=>{const q=C(col);for(let s of [a,b,d]){p.push(...s);c.push(q.r,q.g,q.b);}};const a=[[-.53,0,0],[-.75,.12,.31],[-.43,.22,1.64],[.17,.17,1.97],[.64,.13,1.62],[.58,.035,.26]],b=a.map(([x,y,z])=>[x,-.18+.035*z,z]);for(let j=0;j<a.length;j++){const k=(j+1)%a.length;v([0,.21,.89],a[k],a[j],j%2?0x898272:0x736d61);v(a[j],a[k],b[k],0x4b4338);v(a[j],b[k],b[j],0x5b5143);v([0,-.18,.8],b[j],b[k],0x4c483d);}return geo(p,c);};
 const slabN=49,slabs=new T.InstancedMesh(flatLeaf(),dry,slabN);slabs.frustumCulled=false;slabs.castShadow=slabs.receiveShadow=true;floorCenter.add(slabs);
 for(let j=0;j<3;j++){let n=[10,17,22][j],base=[1.22,2.93,4.90][j];for(let k=0;k<n;k++){const a=(k+.27*(j%2)+rr(-.08,.08))*tau/n;const R=base+rr(-.24,.29),sy=rr(.80,1.10);spl.push({a,R,sx:R*.64*tau/n,sy,sz:rr(.80,1.06),offset:rr(0,.032),heel:rr(.85,1.20),twist:rr(-.10,.10)});slabs.setColorAt(spl.length-1,C(0xece7d7).multiplyScalar(rr(.77,1.03)));}}
 function slabsAt(t){slabs.visible=t>1.72&&t<5.83;if(!slabs.visible)return;const rem=sm(3.5,5.80,t);for(let i=0;i<spl.length;i++){const k=spl[i],age=t-(1.72+k.R/15.8+k.offset),burst=pulse(0,.116,.17,.64,age),settle=sm(.27,.57,age)*(1-rem);const tilt=-burst*(1.17+.21*k.heel)-.045*settle;
   const ground=-.15+.24*burst-.30*(1-sm(0,.065,age))-.30*rem;setInst(slabs,i,k.R*Math.sin(k.a),ground,k.R*Math.cos(k.a),tilt,k.a+k.twist*burst,.083*Math.sin(k.a*7)*burst,k.sx,k.sy,k.sz);
   // Let the hinge settle into the floor once the highest chipped corner reaches the 1.5 m brief.
   if(burst>.12){const m=dummy.matrix.elements,cap=1.875;let h=-1;for(const v of [[-.53,0,0],[-.75,.12,.31],[-.43,.22,1.64],[.17,.17,1.97],[.64,.13,1.62],[.58,.035,.26]])h=Math.max(h,m[1]*v[0]+m[5]*v[1]+m[9]*v[2]+m[13]);if(h>cap)slabs.instanceMatrix.array[i*16+13]-=h-cap;}
  }
  slabs.instanceMatrix.needsUpdate=true;}
 // True occlusion footprint landing across the paving from the periphery in; ground only, never a screen darkener.
 const shadowMat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{tm:{value:0}},vertexShader:'varying vec2 P;void main(){P=(uv-.5)*2.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform float tm;varying vec2 P;`+n3+`void main(){vec2 p=P*9.;float r=length(p);float a=atan(p.y,p.x),w=fb(vec3(p*.27,2.));float rad=r*(.92+.085*cos(3.*a)+.045*cos(7.*a)+.05*w);float outer=1.-smoothstep(7.30,8.80,rad);float edge=(1.-smoothstep(.0,7.75,rad))*.56;float enc=smoothstep(edge,edge+.24,tm);float decay=1.-smoothstep(2.35,5.58,tm);float scar= (1.-smoothstep(.71,4.55,r))*.3*smoothstep(1.70,1.79,tm)*(1.-smoothstep(3.85,5.9,tm));gl_FragColor=vec4(.006,.009,.012,(.62*outer*enc*decay+scar)*(.85+.15*w)+.69*(1.-smoothstep(.006,.085,abs(sin(a*7.+sin(r*2.4+w*7.)*.72+w*3.1))))*smoothstep(1.72+r*.055,1.78+r*.060,tm)*(1.-smoothstep(4.2,5.72,tm))*(1.-smoothstep(5.85,7.22,r)));`+fragEnd+'}'});
 const shade=M(new T.PlaneGeometry(18,18),shadowMat,floorCenter);shade.rotation.x=-pi/2;shade.position.y=.009;shade.renderOrder=0;
 // Grey cloud, the heavy rolling ochre dust bank, and falling grit are three different things.
 // Volume lobes deform their own triangulated surfaces; alpha is eroded at glancing angles.
 const cloudBase=new T.IcosahedronGeometry(1,2),CA=cloudBase.attributes.position;for(let i=0;i<CA.count;i++){const x=CA.getX(i),y=CA.getY(i),z=CA.getZ(i),v=1+.105*Math.sin(4.3*x+2.2*z)*Math.sin(3.5*y-3*z)+.067*Math.sin(7.1*z-x*3.0);CA.setXYZ(i,x*v,y*v,z*v);cloudBase.attributes.normal.setXYZ(i,x,y,z);}cloudBase.computeBoundingSphere();
 function mistMaterial(high){return new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.FrontSide,uniforms:{tm:{value:0},strength:{value:0}},vertexShader:`varying vec3 P,N,W;varying float Id;void main(){P=position;vec4 v=instanceMatrix*vec4(position,1.);W=(modelMatrix*v).xyz;mat3 im=mat3(instanceMatrix);N=normalize(mat3(modelMatrix)*im*(normal/vec3(dot(im[0],im[0]),dot(im[1],im[1]),dot(im[2],im[2]))));Id=instanceMatrix[3][0]*.28+instanceMatrix[3][2]*.31;gl_Position=projectionMatrix*viewMatrix*vec4(W,1.);}`,fragmentShader:`varying vec3 P,N,W;varying float Id;uniform float tm,strength;`+n3+`void main(){float facing=abs(dot(normalize(cameraPosition-W),normalize(N)));float n=fb(vec3(P.x*2.65+Id,P.y*3.07-tm*.67,P.z*2.92+Id*.3));float shell=smoothstep(.14,.57,n+facing*.26);float forw=smoothstep(.36,.93,n)*.65+.35*clamp(dot(normalize(N),normalize(vec3(-.7,.94,.4)))*.5+.5,0.,1.);vec3 c=mix(`+(high?'vec3(.063,.076,.089),vec3(.275,.290,.277)':'vec3(.084,.058,.040),vec3(.57,.425,.263)')+`,forw);float cut=smoothstep(-.15,.11,W.y);gl_FragColor=vec4(c,strength*(.10+.78*facing)*shell*cut*(.22+.72*n));`+fragEnd+'}'});}
 const cfg=Array.from({length:48},(_,i)=>({a:rr(0,tau),r:rr(.0,1),h:rr(.0,1),s:rr(.58,1.2),phase:rr(0,tau),v:rr(.75,1.37)}));
 const vaporH=new T.InstancedMesh(cloudBase,mistMaterial(true),22),vaporD=new T.InstancedMesh(cloudBase,mistMaterial(false),48);for(const o of [vaporH,vaporD]){o.frustumCulled=false;o.renderOrder=3;floorCenter.add(o);}
 function fogAt(t,tip,tauAir){const maxTip=Math.max(tip,8.35),high=pulse(.015,.35,1.62,2.38,t),dust=pulse(1.712,1.90,2.55,3.38,t)+.19*pulse(3.16,3.62,4.98,5.84,t);vaporH.visible=high>.001;vaporD.visible=dust>.001;
 if(vaporH.visible){vaporH.material.uniforms.tm.value=tauAir;vaporH.material.uniforms.strength.value=high*.80;for(let i=0;i<22;i++){const q=cfg[i],a=q.a+.13*tauAir,r=2.7+4.03*q.r;setInst(vaporH,i,r*Math.cos(a)-.8,maxTip+1.8+q.h*4.2-.40*tauAir,r*Math.sin(a)-1.95,0,a,0,2.8*q.s,.66*q.s,1.64*q.s);}vaporH.instanceMatrix.needsUpdate=true;}
 if(vaporD.visible){vaporD.material.uniforms.tm.value=t;vaporD.material.uniforms.strength.value=.89*dust;
 for(let i=0;i<cfg.length;i++){const q=cfg[i],age=cl((t-1.72-.10*q.h)/1.02),travel=1-(1-age)**2.17,returning=sm(3.,3.53,t),fall=sm(2.39,3.28,t),a=q.a+.075*Math.sin(age*3+q.phase);
 const r=mix((1.02+.77*q.h)+(2.82+2.71*q.r)*travel,.35+2.2*q.r,returning),h=mix(.08+(.14+q.h*.57)*Math.sin(pi*age)+.28*age*(1-fall),.045+.14*q.h,returning);
 const sc=q.s*(.45+1.24*travel)*(1-.35*fall);setInst(vaporD,i,r*Math.cos(a),h,r*Math.sin(a),q.phase+age*2,a+.55*age,q.phase*.25,sc*(1.22+.44*q.r),sc*(.35+.39*q.h),sc*.85);}vaporD.instanceMatrix.needsUpdate=true;}}

 // Ochre runnel detached from several cliff lips. After fracture, grains converge into a neck and fan back into a pile.
 const WATER=408,SAND=1380,SPRAY=130,all=WATER+SAND+SPRAY,dp=new Float32Array(all*3),dat=new Float32Array(all*3),dg=new T.BufferGeometry();dg.setAttribute('position',new T.BufferAttribute(dp,3).setUsage(T.DynamicDrawUsage));dg.setAttribute('vertDust',new T.BufferAttribute(dat,3).setUsage(T.DynamicDrawUsage));dg.boundingSphere=new T.Sphere(V(0,11,0),27);
 const pm=new T.ShaderMaterial({depthWrite:false,transparent:true,vertexShader:`attribute vec3 vertDust;varying float Op,Light;void main(){Op=vertDust.y;Light=vertDust.z;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=clamp(vertDust.x*950./max(2.,-mv.z),1.,80.);gl_Position=projectionMatrix*mv;}`,fragmentShader:`varying float Op,Light;void main(){vec2 uv=gl_PointCoord*2.-1.;float r=dot(uv,uv);if(r>1.)discard;float a=exp(-2.61*r)*(1.-smoothstep(.63,1.,r));vec3 col=mix(vec3(.057,.043,.034),vec3(.80,.640,.409),Light);gl_FragColor=vec4(col,a*Op);`+fragEnd+'}'});
 const stream=new T.Points(dg,pm);stream.name='Thác bụi và cổ đồng hồ cát';floorCenter.add(stream);stream.frustumCulled=false;stream.renderOrder=4;
 const dustSeed=Array.from({length:all},(_,i)=>({p:rand(),u:rand(),v:rand(),w:rand(),a:rr(0,tau),b:rr(0,tau),speed:rr(.55,1.30),size:rr(.042,.116),j:i%6}));
 const ledges=[[-2.10,3.95,.68],[2.47,5.07,.43],[-2.25,7.4,1.28],[.70,4.02,2.32],[-2.65,6.91,-.9],[.64,3.7,-1.41]];
 function falling(t,air,tip){let n=0;function pt(x,y,z,size,a,f){if(a<.001||y<.015)return;let k=n++*3;dp[k]=x;dp[k+1]=y;dp[k+2]=z;dat[k]=size;dat[k+1]=a;dat[k+2]=f;}
 const wash=pulse(.02,.56,1.66,2.02,t),theSand=pulse(3.01,3.43,5.48,5.994,t),lo=sm(3.02,5.48,t),rockY=lo*23.2-2.0,late=sm(5.46,5.88,t);
 for(let i=0;i<all;i++){const s=dustSeed[i];if(i<WATER){if(!wash)continue;const l=ledges[s.j],q=(s.p+air*s.speed*.49)%1,drift=q*q*(.52+.46*s.w),height=tip+l[1];
 const x=l[0]+drift*(1.1+.45*Math.sin(4*q+s.a))+(s.w-.5)*(.18+.63*q),z=l[2]+.46*drift+.15*Math.sin(5*q+s.b);pt(x,Math.max(.02,height*(1-q*q)),z,s.size*(.55+1.19*q),wash*Math.sin(pi*q)*(.30+.44*s.v),.29+.45*s.u);}
 else if(i<WATER+SAND){if(!theSand)continue;const q=(s.p+(t-3)*(.68+.35*s.speed))%1,srcY=cl((rockY+1.8)/21)*19.8+.60,rad=.24+5.1*(srcY/20)**.81,pet=s.j*tau/6+.42*Math.sin(srcY*.43+s.j),headR=rad*(.38+.67*s.w);
 const h=(srcY*(1-q*q)+.06)*(1-.93*sm(5.30,5.94,t)),neck=Math.max(.67,srcY*.19),outer=sm(neck,srcY,h),fan=cl(1-h/neck),at=pet+.53*(s.u-.5)+.32*(1-q),ax=-.14*srcY*outer,az=-.17*srcY*outer;
 const R=.095+.14*s.v+headR*outer+fan*fan*(.52+1.45*s.w),wobble=.09*(1+q)*s.w*Math.sin(q*11+s.b);
 pt(ax+Math.cos(at)*R+wobble,h,az+Math.sin(at)*R+.095*Math.sin(q*5+s.a),s.size*(.55+.47*s.p),theSand*(.35+.53*s.v)*(.55+.45*Math.sin(pi*q)),.39+.56*s.u);}
 else {const age=t-1.72-s.v*.18;if(age<0||age>.87)continue;const R=.6+(3.5+s.w*4.1)*age;pt(Math.cos(s.a)*R,.21+(2.75+4.15*s.u)*age-8.3*age*age,Math.sin(s.a)*R,.07+s.p*.12,.71*(1-sm(.41,.86,age)),.23+.54*s.w);}}
  stream.visible=n>0;dg.setDrawRange(0,n);dg.attributes.position.needsUpdate=dg.attributes.vertDust.needsUpdate=true;}
 // Sandy scree deposit resembles the lower bulb of an hourglass; no glowing material.
 function moundG(){const p=[],c=[],S=34,L=7,ring=(j,i)=>{const u=j/L,a=i*tau/S,f=1+.10*Math.sin(5*a+u*2.1)+.06*Math.sin(8*a-u*2);return [Math.cos(a)*f*u,Math.pow(1-u,.89)*(.95+.065*Math.sin(4*a+u)),Math.sin(a)*f*u];};for(let j=0;j<L;j++)for(let k=0;k<S;k++){const a=ring(j,k),b=ring(j,k+1),d=ring(j+1,k),e=ring(j+1,k+1);for(const vv of [[a,b,d],[d,b,e]]){let sh=C(k%7===0?0x85785e:0xa08e72).multiplyScalar(rr(.87,1.05));for(const v of vv){p.push(...v);c.push(sh.r,sh.g,sh.b);}}}return geo(p,c);}
 const pile=M(moundG(),dry,floorCenter,'Cát tụ đáy');pile.receiveShadow=true;
 // Short shadow/soft cool fill on the dummies, never an emissive explosion or full-screen flash.
 const bounce=new T.PointLight(0xe8c98f,0,9,2);bounce.position.set(CX,.85,CZ);E.add(bounce);
 function tipAt(t){if(t<=.80)return mix(17.1,10,sm(0,.8,t));if(t<1.60)return 10;return mix(10,-.72,Math.pow(cl((t-1.60)/.12),1.63));}
 function freezeAt(t){return t<.8?t:t<=1.60?.8:t-.8;}
 // Two coherent falling bodies behind the discrete grains: cliff falls before the drop, then the hourglass neck.
 // These are broken tubular meshes with diffuse dust grains, not billboards or emissive streaks.
 const ST=34,SK=7,SC=6,va=[],vi=[];for(let j=0;j<SC;j++){let start=va.length/3;for(let i=0;i<=ST;i++)for(let k=0;k<=SK;k++){va.push(i/ST,k/SK,j);if(i<ST&&k<SK){let a=start+i*(SK+1)+k;vi.push(a,a+SK+1,a+1,a+1,a+SK+1,a+SK+2);}}}
 const vg=new T.BufferGeometry();vg.setAttribute('position',new T.Float32BufferAttribute(va,3));vg.setIndex(vi);vg.boundingSphere=new T.Sphere(V(0,10,0),27);
 function makeVeil(mode){const u={tm:{value:0},tipY:{value:10},height:{value:0},strength:{value:0}};const vs=`uniform float tm,tipY,height;varying vec3 P,N;varying float U,A,J;void main(){U=position.x;A=position.y*6.28318;J=position.z;float u=U,j=J,a=A;
 float ang=j*1.0472+.26*sin(j*2.71),ca=cos(ang),sa=sin(ang);float rim=.81+.19*sin(a*3.+u*9.+j*1.9);float cup=.08+.92*pow(1.-u,1.1);vec3 cp;float rx,rz;
 `+(mode===0?`float top=tipY+3.65+mod(j*1.26,3.5);float radius=1.69+.43*mod(j,3.)+.34*sin(j*2.);
  float run=(1.-u)*(1.-u);float drift=(.61+.42*sin(j))*run;cp=vec3(ca*radius+drift+run*.43*sin(u*8.+j),max(.035,top*u),sa*radius+drift*.44+run*.26*cos(u*5.+j));
  rx=(.14+.64*cup)*rim*(.80+.20*sin(9.*u+j));rz=rx*(.73+.18*sin(j));`:`float top=.68+height*19.6;float y=u*top;float neck=max(.74,top*.18);float outer=smoothstep(neck,top,y),fan=clamp(1.-y/neck,0.,1.);
  float rad=.12+(1.2+3.82*height)*(.71+.27*sin(j*1.54))*outer+.85*fan*fan;float angle=ang+.2*(1.-u)+.30*sin(height*5.+j)*outer;
  cp=vec3(-.14*top*outer+cos(angle)*rad,y,-.17*top*outer+sin(angle)*rad);rx=(.086+.10*outer+.11*fan+.22*height*outer)*rim;rz=rx*(.68+.25*sin(j+u*7.));`)+`
 cp.xz+=.05*vec2(sin(u*13.+j+tm*1.1),cos(u*16.+j-tm*.42));vec3 p=cp+vec3(cos(a)*rx,.045*sin(a*2.+u*7.+j),sin(a)*rz),nn=vec3(cos(a)/rx,.04,sin(a)/rz);
 vec4 w=modelMatrix*vec4(p,1.);P=w.xyz;N=normalize(mat3(modelMatrix)*nn);gl_Position=projectionMatrix*viewMatrix*w;}`;
 const fs=`uniform float tm,strength;varying vec3 P,N;varying float U,A,J;`+n3+`void main(){float seam=abs(dot(normalize(cameraPosition-P),normalize(N)));float sy=P.y*.67+tm*1.47;vec3 q=vec3(cos(A)*2.+J*3.47,sy,sin(A)*2.7);float n=fb(q),g=n3(vec3(cos(A)*11.+J,sy*6.,sin(A)*11.-J));float fiber=.52+.48*sin(A*9.+n*5.+U*6.+J);float veil=smoothstep(.19,.77,n*.76+fiber*.21+.12*g);float gate=smoothstep(0.,.12,U)*(1.-smoothstep(.89,1.,U));float side=.4+.6*max(0.,dot(normalize(N),normalize(vec3(-.6,.52,.76))));
 vec3 col=mix(`+(mode===0?'vec3(.092,.096,.096),vec3(.38,.346,.285)':'vec3(.117,.078,.049),vec3(.63,.469,.303)')+`,.27+.54*n+.19*side);float fill=(.20+.78*seam)*veil*(.43+.57*g);gl_FragColor=vec4(col,strength*fill*gate);`+fragEnd+'}';
 const m=M(vg,new T.ShaderMaterial({uniforms:u,vertexShader:vs,fragmentShader:fs,transparent:true,depthWrite:false,side:T.FrontSide}),floorCenter,mode?'Eo cát chảy':'Thác bụi kết khối');m.renderOrder=2;m.frustumCulled=false;return m;}
 const veils=[makeVeil(0),makeVeil(1)];
 // Low stratus below the actual clouds: contracting side banks cast an overhang without moving the game camera.
 const under=new T.InstancedMesh(cloudBase,mistMaterial(true),21);under.name='Tầng mây dưới bóng núi';floorCenter.add(under);under.frustumCulled=false;under.renderOrder=2;
 function veilAt(t,air,tip){const high=pulse(.025,.40,1.60,1.82,t),sand=pulse(3.04,3.40,5.52,5.97,t);let h=sm(3.04,5.48,t)*(1-.94*sm(5.30,5.94,t));
 for(let j=0;j<2;j++){const o=veils[j],u=o.material.uniforms;o.visible=(j?sand:high)>.001;u.tm.value=j?t:air;u.strength.value=(j?sand*.91:high*.87);u.tipY.value=tip;u.height.value=h;}
 const loom=pulse(.005,.38,1.59,1.80,t);under.visible=loom>.001;if(!under.visible)return;under.material.uniforms.tm.value=air*.70;under.material.uniforms.strength.value=loom*1.22;
 for(let i=0;i<21;i++){const v=cfg[i],a=i*2.40+.21*air,r=2.45+3.92*v.r,z=r*Math.sin(a)-1.76,x=r*Math.cos(a)-.72;
 const y=6.08-1.32*sm(0,.80,air)+.68*v.h+.22*Math.sin(a*2.1);setInst(under,i,x,y,z,.043*Math.sin(a),a,.10*Math.cos(a),1.62+1.51*v.s,.32+.60*v.h,1.06+1.07*v.r);}
 under.instanceMatrix.needsUpdate=true;}


 const enemies0=enemies.map(e=>e.root.position.clone());
 return {update(t){const tip=tipAt(t),air=freezeAt(t),fract=sm(3,4.59,t),melt=sm(3.12,5.57,t),camHit=sm(1.6,1.72,t);mount.position.set(CX,tip,CZ);mount.rotation.set(0,.08*sm(0,.80,t),-.010*camHit);mount.visible=t>.001&&t<5.62;
  us.tm.value=t;us.emerge.value=mix(-.45,24.,sm(-.03,.8,t));us.fracture.value=mix(-2,22,fract);us.erosion.value=mix(-2.15,22.3,melt);
  rock.castShadow=t>=1.715&&t<3.24;pines.castShadow=rock.castShadow;shadowMat.uniforms.tm.value=t;shade.visible=t<5.92;
  groundAt(t);slabsAt(t);fogAt(t,tip,air);falling(t,air,tip);veilAt(t,air,tip);
  const dustPile=sm(3.22,5.58,t),disp=1-sm(5.62,6.0,t);pile.visible=dustPile>.002&&disp>.001;pile.scale.set((.16+2.55*dustPile)*disp,(.04+.74*dustPile)*disp,(.17+2.24*dustPile)*disp);pile.rotation.y=.28;
  const float=sm(0,.8,t),drop=sm(1.60,1.92,t),pop=pulse(1.72,1.85,2.33,3.14,t),del=1-sm(2.86,3.65,t);grit.visible=t<3.65;
  if(grit.visible){for(let i=0;i<seeds.length;i++){const s=seeds[i],w=air*s.s,a=s.a+.18*float+.03*Math.sin(w*.7+s.b)*float+.20*drop,R=s.r+(s.s*.71+.23)*drop;
  const y=.018+s.y*float*(1-drop)+pop*(s.leaf?.49:.23)*(1+s.s*Math.sin(2*w+s.a)**2),sz=s.sz*del*sm(0,.26,t);setInst(grit,i,Math.cos(a)*R,y,Math.sin(a)*R,w*.35+s.b,w*.82+s.a,w*.29+s.b,sz*(s.leaf?1.5:1.04),sz*(s.leaf?.13:.68),sz*(s.leaf?.62:1.22));}grit.instanceMatrix.needsUpdate=true;}
  bounce.intensity=2.2*pulse(1.715,1.78,1.91,2.22,t)+.44*pulse(3.19,3.54,5.38,5.95,t);
  const up=sm(.06,.64,t),smash=sm(1.6,1.715,t),rel=sm(1.99,2.40,t);
  caster.pose({cui:-.19*up+.63*smash-.39*rel,cuiDau:-.39*up*(1-smash),van:-.26*up+.50*smash-.23*rel,vaiP:[-.33-2.24*up+2.72*smash-.40*rel,.14+.31*up-.22*smash,0],khuyuP:.25+.98*up-.51*smash-.42*rel,vaiT:[-.20-.66*up+.63*smash,.18+.15*up,0],khuyuT:.45+.23*up-.38*rel,duiP:-.23*smash*(1-rel),goiP:.40*smash*(1-rel)});
  for(let i=0;i<enemies.length;i++){const e=enemies[i],b=enemies0[i],ax=b.x-CX,az=b.z-CZ,dist=Math.hypot(ax,az),st=1.72+dist/18;let hit=pulse(st,st+.13,st+.22,st+.60,t),buzz=sm(st,st+.38,t)*(1-sm(4.4,5.9,t)),watch=sm(.17+.06*(i%4),.79,t)*(1-sm(1.60,1.75,t));const shove=(.23+.10*(i%3))*buzz;
   e.root.position.set(b.x+ax/Math.max(.3,dist)*shove,0,b.z+az/Math.max(.3,dist)*shove);e.pose({cuiDau:-(i%3===0?.77:.32)*watch,cui:-.12*watch+.63*hit,nghieng:(i%2?1:-1)*.21*hit,y:.17*hit,van:.16*Math.sin(i)*watch,vaiP:[-.20*watch-.67*hit,.12+.21*hit,0],vaiT:[-.08*watch-.34*hit,.12+.15*hit,0],duiP:-.28*hit,goiP:.49*hit});}
 }};
}

