export const meta = {
  id:'thien-ti-kiem-tran',ten:'Thiên Ti Kiếm Trận',nguoi:'Thẩm Vô Phong',he:'Kim',loai:'Chiêu Q',
  bo:'vong',giay:4.5,tha:2.1,
  moTa:'Hắn dệt một chiếc lồng bằng tơ kiếm, quay lưng rồi búng tay. Cái chết đến sau khi chiếc lồng đã biến mất.',
  nhip:[[0,'Phóng kiếm'],[.3,'Dệt'],[1,'Bụi chạm tơ'],[1.4,'Búng · trống'],[1.5,'Cắt'],[1.7,'Trượt'],[2.1,'Thu kiếm']]
};
/* The gold cage is geometry: four overlapping looms, not a sphere texture or screen-aligned net.
   Metres in the script multiply by 1.25. The loom folds towards the far rim of the arena. */
export function createEffect({THREE:T,scene,camera,caster,enemies,seed,rng}) {
 const group=new T.Group();group.name='Thiên Ti Kiếm Trận';scene.add(group);
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),C=n=>new T.Color(n), R=rng(seed^0x2ee171), range=(a,b)=>a+(b-a)*R();
 const pi=Math.PI,tau=2*pi,cl=x=>Math.max(0,Math.min(1,x)),mix=(a,b,q)=>a+(b-a)*q;
 const S=(a,b,t)=>{let q=cl((t-a)/(b-a));return q*q*(3-2*q)};
 const W=(a,b,c,d,t)=>S(a,b,t)*(1-S(c,d,t)), fract=x=>x-Math.floor(x);
 const U={value:0}, UP=V(0,1,0), apex=V(.25,8.75,-4.85), lens=V(),tmp=V(),aux=V(),tmp2=V(),Q=new T.Quaternion(), o=new T.Object3D();
 const resources=new Set();function geo(g){resources.add(g);return g}function mat(m){resources.add(m);return m}
 function add(g,m,name,parent=group){const v=new T.Mesh(geo(g),m);v.name=name;parent.add(v);return v}
 const end='\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
 const shader=(vs,fs,opt={})=>mat(new T.ShaderMaterial({uniforms:{tm:U},vertexShader:vs,fragmentShader:fs,...opt}));
 const stone=C(0x454b54),basalt=C(0x24272d),gold=C(0xc9a227),silk=C(0xffe9a8),dark=C(0x604621);
 const targetRest=enemies.map(e=>e.root.position.clone());
 const held=new T.Group(),sky=new T.Group();caster.j.tayP.add(held);group.add(sky);held.name='Kiếm trong tay';sky.name='Một thanh kiếm trên không';
 const metal=mat(new T.MeshStandardMaterial({color:0xe3cc86,metalness:.67,roughness:.3,vertexColors:true})), bron=mat(new T.MeshStandardMaterial({color:0xc9a227,metalness:.72,roughness:.28})),leather=mat(new T.MeshStandardMaterial({color:0x423423,metalness:.12,roughness:.75}));
 function makeSword(parent){const p=[],co=[],ix=[];const profiles=[[-.09,.016],[.12,.125],[.39,.102],[1.15,.066],[1.48,.004]];
  for(const [y,w] of profiles){for(const [x,z,b] of [[-w,0,.65],[0,w*.52,1.05],[w,0,.68],[0,-w*.52,.94]]){p.push(x,y,z);co.push(b,b*.96,b*.78)}}
  for(let i=0;i<profiles.length-1;i++)for(let s=0;s<4;s++){let a=i*4+s,b=i*4+(s+1)%4;ix.push(a,b,a+4,b,b+4,a+4)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(co,3));g.setIndex(ix);g.computeVertexNormals();const blade=add(g,metal,'Lưỡi có sống',parent);blade.castShadow=true;
  let grip=add(new T.CylinderGeometry(.042,.037,.32,8),leather,'Chuôi lụa',parent);grip.position.y=-.21;
  let guard=add(new T.OctahedronGeometry(1,0),bron,'Chắn tay',parent);guard.scale.set(.245,.079,.082);
  const knot=add(new T.OctahedronGeometry(.075,0),bron,'Đầu chuôi',parent);knot.position.y=-.405;
 }
 makeSword(held);makeSword(sky);
 const pop=new T.PointLight(0xffdf83,0,11,2), overhead=new T.PointLight(0xffcc66,0,8,2);group.add(pop,overhead);
 const build={p:[],n:[],a:[],b:[],ix:[]};
 function put(g,n,size,arr){g.setAttribute(n,new T.Float32BufferAttribute(arr,size))}
 function geom(d){let g=new T.BufferGeometry();put(g,'position',3,d.p);put(g,'normal',3,d.n);put(g,'aWire',4,d.a);put(g,'bWire',4,d.b);g.setIndex(d.ix);g.computeBoundingSphere();return g}
 const stick=V(),side=V(),normal=V(),point=V();
 function wire(d,path,n,width,from,span,tint,lay,style,key){
  const ps=Array.from({length:n+1},(_,i)=>path(i/n));let base=d.p.length/3;
  for(let j=0;j<=n;j++){let f=j/n;stick.subVectors(ps[Math.min(j+1,n)],ps[Math.max(j-1,0)]).normalize();side.crossVectors(stick,Math.abs(stick.y)>.92?tmp.set(1,0,0):UP).normalize();normal.crossVectors(stick,side).normalize();
   const rad=width*(.28+.72*(Math.sin(pi*f)**.47))*(.91+.09*Math.sin(f*5.71+key));
   for(let k=0;k<4;k++){const c=Math.cos(k*pi*.5),s=Math.sin(k*pi*.5);const nn=aux.copy(side).multiplyScalar(c).addScaledVector(normal,s);point.copy(ps[j]).addScaledVector(nn,rad);d.p.push(point.x,point.y,point.z);d.n.push(nn.x,nn.y,nn.z);d.a.push(f,from,span,tint);d.b.push(lay,style,key,rad);
    if(j<n){let a=base+j*4+k,b=base+j*4+(k+1)%4;d.ix.push(a,b,a+4,b,b+4,a+4)}
   }}}
 const strandMat=shader(`attribute vec4 aWire,bWire;varying vec4 va;varying vec4 vb;varying vec3 w;varying vec3 nn;uniform float tm;uniform vec3 touchPoint;
 void main(){float L=bWire.x;float v=aWire.x;float d=length(position-touchPoint);float age=tm-1.105-d*.027;
 float tension=sin(age*97.)*exp(-max(0.,age)*17.)*smoothstep(-.022,.014,age)*sin(v*3.14159);float tw=(L-.9)*.022*(tm-.3);
 mat2 rot=mat2(cos(tw),-sin(tw),sin(tw),cos(tw));vec3 p=position;p.xz=rot*p.xz; p+=normalize(vec3(p.x+.13,.40+.18*sin(v*3.142),p.z+1.7))*(tension*.056);
 va=aWire;vb=bWire;w=p;nn=normalize(normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
 `uniform float tm;uniform vec3 touchPoint;varying vec4 va;varying vec4 vb;varying vec3 w;varying vec3 nn;void main(){
 float progress=clamp((tm-va.y)/va.z,0.,1.);if(va.x>progress||tm<va.y)discard;
 float travel=exp(-pow((progress-va.x)/.052,2.))*(1.-smoothstep(.96,1.,progress));float d=length(w-touchPoint);float wave=exp(-pow((tm-1.105-d*.027)/.023,2.));
 float facing=abs(dot(normalize(nn),normalize(cameraPosition-w))),key=.50+.50*dot(normalize(nn),normalize(vec3(-.73,.85,.37)));
 float tier=va.w*(.78+.22*sin(va.x*8.+vb.z));float h=clamp(w.y/5.,0.,1.);float lateral=clamp(1.-abs(w.x)*.12,.35,1.);
 float lit=.43*key+.35*facing+.22*h;float silk=clamp(tier*(.33+.96*lit),0.,1.);silk*=.71+.29*lateral;
 vec3 col=mix(vec3(.046,.027,.005),vec3(.85,.604,.198),pow(silk,1.1));
 col+=vec3(.40,.32,.13)*pow(max(0.,facing*key),6.)*tier+.06*vec3(1.,.63,.19);
 col*=mix(.62+.17*vb.x,1.,vb.y*.57);col+=(vec3(1.20,.88,.36)*travel+vec3(.87,.61,.21)*wave)*(.42+.58*tier);gl_FragColor=vec4(col,1.);`+end+'}');
 // Four unequal looms: outer unsupported ribs, tilted crossing ribs, hanging hems, inner brocade.
 const touch={p:V()};
 const counts=[24,38,58,80];const layers=[];
 const heights=[8.75,5.48,4.14,3.48], radii=[5.30,4.88,4.26,3.86], starts=[.30,.395,.525,.666];
 function surface(l,phi,lat,rOff=0){const h=heights[l],rr=radii[l]*Math.sin(lat*pi*.5)*(1+.027*Math.sin(3*phi+.6*l)+.018*Math.sin(5*phi-.5*l))+rOff;
  const cosine=Math.max(0,Math.cos(lat*pi*.5)),topDepth=[-4.85,-2.97,-2.26,-1.47][l];
  const tip=l===0?Math.exp(-lat*lat*43.):0;
  const y=l===0?.12+4.91*cosine+3.72*tip:.12+(h-.12)*cosine;
  const z=l===0?(-2.20*(cosine**2)-2.65*tip):topDepth*(cosine**2);
  return V(.25*cosine*cosine+rr*Math.cos(phi),y,z+rr*Math.sin(phi));
 }
 for(let l=0;l<4;l++){let d={p:[],n:[],a:[],b:[],ix:[]},n=counts[l];
  for(let i=0;i<n;i++){
   let hero=l===0&&i%3===0, sector=Math.floor(i/(l<2?3:5)),part=i%(l<2?3:5),clusters=Math.ceil(n/(l<2?3:5));
   let phi=(sector+.08*Math.sin(sector*1.73+l*.9))/clusters*tau+part*(l<2?.043:.055)+l*.25+range(-.019,.019);
   let sign=((sector%2)^(l%2))?-1:1, t0=starts[l]+.026*fract(sector*.618+l*.27)+.008*part;
   let span=.179+.016*part+.072*R(), phase=range(0,6.28), path;
   if(l<=1||part===0){
    const lean=sign*(l===0?range(.35,.78):range(.69,1.35)),f0=l===0?(hero?.006:.085+.024*part):(.015+.035*R());
    path=f=>{let q=mix(f0,.985+.014*Math.sin(phase),f),a=phi+lean*(Math.sin(q*pi*.71)**1.17)+sign*.052*Math.sin(2*pi*q+phase)*Math.sin(pi*q);return surface(l,a,q)};
   }else if((l===2||l===3)&&part>=2){
    const tier=l===2?.48:.65,lo=tier+(sector%3)*.083+.015*part,wide=(l===3?.55:.80);
    const bulge=range(.060,.108),rise=range(-.045,.050);
    path=f=>{const q=lo+bulge*Math.sin(pi*f)+rise*(f-.5);const a=phi+wide*(f-.50)*sign;
      return surface(l,a,q,.018*Math.cos(pi*2*f+phase));};
   }else{
    const q0=range(.17,.48),q1=range(.79,1),swing=range(.54,1.22)*sign,lower=.11+.035*part;
    path=f=>{let q=mix(q0,q1,f)+lower*Math.sin(pi*f),a=phi+(f-.5)*swing+.042*Math.sin(2*pi*f+phase)*Math.sin(pi*f);return surface(l,a,q,.035*Math.sin(2*pi*f+phase))};
   }
   let width=hero?.035:part===0?.027:range(.012,.020),tint=hero?.96:part===0?.84:range(.29,.66);
   if(l===2&&i===16)touch.p.copy(path(.64));
   const pathWeave=l===1&&part!==0||l>=2&&part===1 ? f=>path(1-f):path;
   wire(d,pathWeave,l<2?48:33,width,t0,Math.min(span,.998-t0),tint,l,hero?1:0,phase);
  }
  const m=add(geom(d),strandMat,'Lớp tơ '+(l+1)+' / '+n);m.userData.strands=n;layers.push(m);
 }

 strandMat.uniforms.touchPoint={value:touch.p};
 // Gossamer is woven between selected inner warp pockets, not draped over a whole sphere.
 // A narrow tapered patch carries fine crossing fibres; transparent openings remain for the pose to read.
 const veils=[];
 const silkM=shader(`attribute vec4 weave;varying vec4 vWeave;varying vec2 q;varying vec3 w;uniform float tm;void main(){
  q=uv;vWeave=weave;vec3 p=position;float twist=(weave.x-.9)*.022*(tm-.3);
  p.xz=mat2(cos(twist),-sin(twist),sin(twist),cos(twist))*p.xz;w=p;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
 `varying vec4 vWeave;varying vec2 q;varying vec3 w;uniform float tm;
 float thread(float phase){float ds=abs(fract(phase)-.5);float aa=max(fwidth(phase),.035);return 1.-smoothstep(.055,.055+aa,ds);}
 void main(){float r=q.x,from=vWeave.z,phase=vWeave.w;
  float born=smoothstep(from+.07*r,from+.07*r+.105,tm);if(born<=0.)discard;
  vec3 N=normalize(cross(dFdx(w),dFdy(w)));float graze=1.-abs(dot(normalize(cameraPosition-w),N));
  float bell=pow(max(0.,sin(3.14159*q.y)*sin(3.14159*r)),.59);
  float warp=thread(q.y*9.5+r*1.6+.125*sin(r*8.+phase));
  float weft=thread(q.y*4.3-r*21.+.23*sin(q.y*5.+phase));
  float shot=pow(max(0.,.5+.5*sin(r*9.-q.y*2.1+phase)),2.);
  float alpha=bell*born*(.115+.32*warp+.115*weft)*(.68+.32*graze)*(.72+.28*shot);
  vec3 col=mix(vec3(.23,.135,.020),vec3(.88,.65,.235),.22+.46*graze+.28*warp);gl_FragColor=vec4(col,alpha);
 `+end+'}',{transparent:true,side:T.DoubleSide,depthWrite:false,forceSinglePass:true});
 for(const l of [1,2,3]){
  let pp=[],uu=[],ww=[],ix=[];const num=l===1?5:l===2?8:11,ns=18,nv=8;
  for(let i=0;i<num;i++){let phase=i*2.399+l*.49,ay=tau*i/num+l*.29,sg=i%2?1:-1,top=[0,.18,.23,.26][l]+.075*Math.sin(phase),bot=[0,.80,.85,.92][l]+.028*Math.cos(phase),width=[0,.074,.115,.148][l]*(.83+.15*Math.sin(phase*2)),base=pp.length/3;
   for(let j=0;j<=ns;j++)for(let k=0;k<=nv;k++){
    let u=j/ns,v=k/nv,lat=mix(top,bot,u),wa=width*(.12+.88*Math.pow(Math.sin(pi*u),.74)),theta=ay+sg*(.48*u+.23*Math.sin(pi*u))+(v-.5)*2*wa;
    let p=surface(l,theta,lat,-.037-.027*Math.sin(pi*u)*Math.cos(v*pi));pp.push(p.x,p.y,p.z);uu.push(u,v);ww.push(l,i,starts[l]+.037+.04*fract(i*.381),phase);
    if(j<ns&&k<nv){let a=base+j*(nv+1)+k,b=a+nv+1;ix.push(a,b,a+1,a+1,b,b+1)}
   }
  }let g=new T.BufferGeometry();put(g,'position',3,pp);put(g,'uv',2,uu);put(g,'weave',4,ww);g.setIndex(ix);let m=add(g,silkM,'Mô tơ đan · lớp '+l);m.renderOrder=1;veils.push(m);
 }
 const cutD={p:[],n:[],a:[],b:[],ix:[]},groundD={p:[],n:[],a:[],b:[],ix:[]};
 const bindInv=enemies.map(e=>{e.root.updateMatrixWorld(true);return new T.Matrix4().copy(e.j.hong.matrixWorld).invert()}),bindNow=enemies.map(()=>new T.Matrix4());
 const bindCuts=t=>{if(t<1.50||t>2.43)return;for(let i=0;i<enemies.length;i++){enemies[i].root.updateMatrixWorld(true);bindNow[i].multiplyMatrices(enemies[i].j.hong.matrixWorld,bindInv[i])}};
 const cutMat=shader(`attribute vec4 aWire,bWire;varying vec4 va;varying vec4 vb;varying float surf;uniform mat4 bodyPose[6];uniform float tm;
 void main(){float age=tm-aWire.y;float q=clamp(age/aWire.z,0.,1.);vec3 p=position;
  float head=min(1.,q*4.6),tail=smoothstep(.22,1.,q)*.97;
  float f=clamp((aWire.x-tail)/max(.012,head-tail),0.,1.),taper=.08+.92*pow(max(0.,sin(3.14159*f)),.59);p-=normal*bWire.w*(1.-taper);
  vec3 n=normal;if(bWire.x>.5){int slot=int(floor(bWire.x+.5))-1;mat4 M=bodyPose[slot];p=(M*vec4(p,1.)).xyz;n=mat3(M)*n;}
  p.y+=bWire.y>1.5?.095*q*q*(.35+.65*sin(bWire.z)):0.;p.x+=bWire.y>1.5?q*.077*sin(bWire.z):0.;
  surf=abs(dot(normalize(cameraPosition-p),normalize(n)));
  va=aWire;vb=bWire;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
 `uniform float tm;varying vec4 va;varying vec4 vb;varying float surf;void main(){
 float age=tm-va.y,q=age/va.z;if(q<=0.||q>=1.)discard;float head=min(1.,q*4.6),tail=smoothstep(.22,1.,q)*.97;
 if(va.x>head||va.x<tail)discard;float blade=smoothstep(tail,tail+.06,va.x)*(1.-smoothstep(head-.033,head,va.x));
 float hot=exp(-pow((va.x-head+.04)/.095,2.));float fuel=(1.-smoothstep(.26,.96,q))*.76;
 vec3 col=mix(vec3(.38,.24,.057),vec3(1.18,1.08,.89),fuel);col*=.53+.47*surf;col+=vec3(.48,.44,.33)*hot;
 gl_FragColor=vec4(col,(.25+.75*blade)*(.8+.2*va.w)*(1.-smoothstep(.81,1.,q)));`+end+'}',{transparent:true,side:T.DoubleSide,depthWrite:false});
 function slice(a,b,width,start,dur,style,tint=.85){let ph=range(0,tau);wire(cutD,q=>a.clone().lerp(b,q),14,width,start,dur,tint,0,style,ph)}
 for(let i=0;i<29;i++){
  let a=range(0,tau),r=i===0?0:range(.13,4.7),cy=range(.23,3.04),cx=r*Math.cos(a),cz=r*Math.sin(a)-.37;
  let f=V(Math.cos(a+range(-1.7,1.7)),range(-.65,.72),Math.sin(a+range(-1.7,1.7))).normalize(),len=range(.48,2.52)*(i<5?1.35:1),start=1.5+.151*r/4.80,center=V(cx,cy,cz);
  slice(center.clone().addScaledVector(f,-.46*len),center.clone().addScaledVector(f,.54*len),range(.014,.029)*(i<4?1.93:1),start,range(.115,.22),2)
 }
 // Broadest three strokes are still flat-tapered needles, never a flower at the centre.
 for(const [i,[x,y,z,dx,dy,dz]] of [[0,.89,-.65,1.,.28,.24],[-.28,1.63,.35,.42,-.19,-.88],[.65,.46,1.22,.65,.42,-.14]].entries()){
  let c=V(x,y,z),d=V(dx,dy,dz).normalize();
  slice(c.clone().addScaledVector(d,-2.35+i*.19),c.clone().addScaledVector(d,2.14-i*.13),.053-i*.007,1.508+.019*i,.17+.011*i,2);
 }
 for(let i=0;i<enemies.length;i++)for(let j=0;j<4;j++){
  const wy=[1.46,1.30,.99,1.79][j],rx=[.30,.21,.19,.14][j]*1.13,rz=rx*.67,an=range(0,tau),sg=(j%2?-1:1),rim=.30+.05*R(),base=targetRest[i];
  wire(cutD,f=>{let th=an+(f-.5)*(3.0+.3*j);return V(base.x+rx*Math.cos(th),wy+sg*(f-.5)*rim,base.z+rz*Math.sin(th))},28,.019,1.594+i*.003+j*.007,range(.40,.55),.94,i+1,1,an)
 }
 cutMat.uniforms.bodyPose={value:bindNow};
 const cuts=add(geom(cutD),cutMat,'Cắt xuyên không khí và sáu hình nhân');
 // One polygonal terrain patch cut by shared oblique planes: neighbouring stones have matching boundaries,
 // distinct slide vectors, freshly exposed golden faces and a cool rough upper surface.
 let cells=[Array.from({length:17},(_,i)=>{let a=tau*i/17;return [Math.cos(a)*(4.75+.23*Math.sin(a*3)),Math.sin(a)*(4.51+.26*Math.cos(a*2))-.12]})];
 const planes=[[-.34,-3.30],[-.31,-1.41],[-.37,.05],[-.29,1.86],[-.33,3.41],[1.09,-2.7],[1.04,-.39],[1.1,1.45],[1.13,3.62],[.32,-1.71],[.39,2.19]];
 function clip(poly,nx,nz,c,pos){let out=[];for(let i=0;i<poly.length;i++){let a=poly[i],b=poly[(i+1)%poly.length],da=(a[0]*nx+a[1]*nz-c)*pos,db=(b[0]*nx+b[1]*nz-c)*pos;if(da>=-.000001)out.push(a);if((da<0)!==(db<0)){const q=da/(da-db);out.push([mix(a[0],b[0],q),mix(a[1],b[1],q)])}}return out}
 for(const [a,c] of planes){let next=[],nx=Math.cos(a),nz=Math.sin(a);for(const cell of cells){let u=clip(cell,nx,nz,c,1),v=clip(cell,nx,nz,c,-1);if(u.length>2)next.push(u);if(v.length>2)next.push(v)}cells=next}
 const tile={p:[],n:[],a:[],b:[],ix:[]};
 for(let j=0;j<cells.length;j++){const poly=cells[j];let x=poly.reduce((sum,p)=>sum+p[0],0)/poly.length,z=poly.reduce((sum,p)=>sum+p[1],0)/poly.length,rad=Math.hypot(x,z),k=range(0,tau);
  const sx=(.10+.13*Math.sin(j*2.4))*Math.cos(k),sz=(.14+.15*Math.cos(j*3.1))*Math.sin(k),up=range(.075,.48)*(.12+.88*(1-S(2.6,4.82,rad))),color=range(.67,1),when=1.64+.053*rad/4.5;
  function tv(px,py,pz,N,side,bright){tile.p.push(px,py,pz);tile.n.push(...N);tile.a.push(sx,up,sz,when);tile.b.push(side,color,k,bright);return tile.p.length/3-1}
  const ce=tv(x,.014,z,[0,1,0],0,1);
  for(let i=0;i<poly.length;i++){let a=poly[i],b=poly[(i+1)%poly.length],nn=V(b[1]-a[1],0,a[0]-b[0]).normalize().toArray();
   let a1=tv(a[0],.014,a[1],[0,1,0],0,1),b1=tv(b[0],.014,b[1],[0,1,0],0,1);tile.ix.push(ce,b1,a1);
   const onCut=planes.some(([angle,dist])=>Math.abs(a[0]*Math.cos(angle)+a[1]*Math.sin(angle)-dist)<.001&&Math.abs(b[0]*Math.cos(angle)+b[1]*Math.sin(angle)-dist)<.001);
   let cap=onCut?(.49+.46*S(4.9,1.4,Math.hypot((a[0]+b[0])*.5,(a[1]+b[1])*.5))):.010;
   let off=tile.p.length/3;tv(a[0],.014,a[1],nn,1,cap);tv(b[0],.014,b[1],nn,1,cap);tv(a[0],-.36,a[1],nn,1,0);tv(b[0],-.36,b[1],nn,1,0);
   tile.ix.push(off,off+1,off+2,off+1,off+3,off+2)
  }
 }
 for(const [a,c] of planes){const v=V(Math.cos(a),0,Math.sin(a)),di=V(-v.z,0,v.x),ctr=v.clone().multiplyScalar(c);let half=Math.sqrt(4.50**2-c*c)*.93,lo=ctr.clone().addScaledVector(di,-half),hi=ctr.clone().addScaledVector(di,half);lo.y=hi.y=.038;
  wire(groundD,q=>lo.clone().lerp(hi,q),24,range(.018,.037),1.505+.045*Math.abs(c),range(.32,.48),.87,0,0,a)}
 const groundCuts=add(geom(groundD),cutMat,'Trảm tuyến khắc trên nền');
 const placeholder=geo(new T.DataTexture(new Uint8Array([58,62,71,255]),1,1));placeholder.needsUpdate=true;
 const floorUniform={value:placeholder},floorInv={value:new T.Matrix4()};
 const rockMat=mat(new T.MeshStandardMaterial({color:0x5b626d,roughness:.84,metalness:0,side:T.DoubleSide}));
 rockMat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{tm:U,uArenaFloor:floorUniform,uInvArena:floorInv});
  s.vertexShader='attribute vec4 aWire,bWire;varying vec4 vTile;varying vec2 vFloorUV;varying vec3 orig;uniform float tm;uniform mat4 uInvArena;\n'+s.vertexShader;
  s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',`
   float d=smoothstep(aWire.w,2.09,tm),back=smoothstep(2.64,4.19,tm),q=d*(1.-back);
   vec3 transformed=position+vec3(aWire.x,aWire.y,aWire.z)*q;transformed.y-=.030*(1.-q);
   vec3 envp=(uInvArena*modelMatrix*vec4(position,1.)).xyz;vFloorUV=vec2(.5+envp.x/22.,.5-envp.z/22.);vTile=bWire;orig=position;`);
  s.fragmentShader='varying vec4 vTile;varying vec2 vFloorUV;varying vec3 orig;uniform float tm;uniform sampler2D uArenaFloor;\n'+s.fragmentShader;
  s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec3 base=texture2D(uArenaFloor,vFloorUV).rgb*diffuseColor.rgb*(.95+.055*vTile.y);
   diffuseColor.rgb=mix(base,vec3(.027,.021,.012),vTile.x);`);
  s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   float grain=fract(sin(dot(floor(orig.xz*36.),vec2(127.1,311.7)))*43758.545);
   float edge=pow(vTile.w,2.)*(.62+.38*sin(orig.x*3.+orig.z*1.2+vTile.z)*.5+.19)*(.93+.07*grain);
   totalEmissiveRadiance+=vTile.x*edge*(1.-smoothstep(2.02,3.74,tm))*vec3(1.17,.72,.15);`);
 };
 function readFloor(env){const donor=env?.userData?.floor?.material?.map;if(donor){floorUniform.value=donor;floorInv.value.copy(env.matrixWorld).invert()}else{floorUniform.value=placeholder;floorInv.value.identity()}}
 const tiles=add(geom(tile),rockMat,'Mảng sàn xẻ phẳng và mặt cắt nguội dần');tiles.receiveShadow=true;tiles.userData.cells=cells.length;
 const beadMat=mat(new T.MeshStandardMaterial({color:0xffe9a8,roughness:.32,metalness:.54,emissive:0xc9a227,emissiveIntensity:.31}));
 const bead=add(new T.IcosahedronGeometry(.075,1),beadMat,'Hạt bụi chạm dây');
 const fallCount=390,attrP=[],attrR=[];for(let i=0;i<fallCount;i++){let a=range(0,tau),r=4.71*Math.sqrt(R());
  attrP.push(r*Math.cos(a),range(.45,4.6)*(1-.08*r),r*Math.sin(a)-.42);attrR.push(range(2.01,2.77),range(.68,1.54),range(.21,1),range(0,tau))}
 const dustGeo=geo(new T.BufferGeometry());put(dustGeo,'position',3,attrP);put(dustGeo,'grainData',4,attrR);
 const dustM=shader(`attribute vec4 grainData;varying float alpha,heat;uniform float tm;void main(){float q=(tm-grainData.x)/grainData.y;vec3 p=position;
 float v=clamp(q,0.,1.);p.y=mix(p.y,.018,v*v);alpha=step(0.,q)*(1.-step(1.,q))*smoothstep(0.,.12,q)*(1.-smoothstep(.76,1.,q))*(.23+.77*grainData.z);
 heat=.28+.72*grainData.z;vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp((.012+.034*grainData.z)*1040./max(1.,-mv.z),1.,9.);}`,
 `varying float alpha,heat;void main(){vec2 q=gl_PointCoord*2.-1.;float d=length(q);if(alpha<.005||d>1.)discard;
 vec3 c=mix(vec3(.21,.13,.025),vec3(.98,.77,.32),heat);gl_FragColor=vec4(c,alpha*(1.-smoothstep(.27,1.,d)));`+end+'}',{transparent:true,depthWrite:false});
 const dust=new T.Points(dustGeo,dustM);dust.name='Bụi Kim rơi thẳng';dust.frustumCulled=false;group.add(dust);
 const chipG=geo(new T.IcosahedronGeometry(1,0)),chipMat=mat(new T.MeshStandardMaterial({color:0x8b784d,roughness:.80,metalness:.24}));
 const chips=new T.InstancedMesh(chipG,chipMat,67);chips.name='Mảnh mép sàn';chips.castShadow=true;chips.receiveShadow=true;chips.frustumCulled=false;group.add(chips);
 const chipSeeds=Array.from({length:67},()=>{let a=range(0,tau),r=4.51*Math.sqrt(R());return [Math.cos(a)*r,Math.sin(a)*r,range(1.75,2.61),range(.32,.94),range(.48,1.45),range(0,tau),range(.027,.115),range(-.26,.26)]});
 for(let i=0;i<chipSeeds.length;i++)chips.setColorAt(i,basalt.clone().lerp(gold,range(.04,.39)));
 function motes(t){bead.visible=t>=.976&&t<1.25;let s=S(.976,1.105,t);bead.position.copy(touch.p).add(tmp.set(.35,1.13,.43).multiplyScalar(1-s));bead.scale.setScalar(.92*(1-S(1.105,1.25,t)));
  dust.visible=t>=2.01&&t<4.31;chips.visible=t>=1.76&&t<3.89;if(!chips.visible)return;let n=0;
  for(const [x,z,born,len,h,k,rad,d] of chipSeeds){let q=(t-born)/len;if(q<=0||q>=1.32)continue;let f=Math.min(1,q),weak=1-S(.89,1.32,q);
   o.position.set(x+d*f,h*Math.sin(pi*f)+.030,z+.12*Math.sin(k)*f);o.rotation.set(k+2.4*f,k*.71+1.3*f,k*.31);o.scale.set(rad*weak,rad*(.19+.08*Math.sin(k))*weak,rad*.65*weak);o.updateMatrix();chips.setMatrixAt(n++,o.matrix)}
  chips.count=n;chips.instanceMatrix.needsUpdate=true;
 }
 const worldBg=scene.background?.clone();let dim=0,restore=[],tempBG=null;
 const pre=scene.onBeforeRender,post=scene.onAfterRender;
 // The arena can be reparented between preloaded effects. Touch its exposure only for this scene's render, then restore.
 scene.onBeforeRender=function(...args){pre?.apply(this,args);const env=scene.children.find(x=>x.userData?.key&&x.userData?.floor);readFloor(env);if(dim<=0)return;restore.length=0;
  if(env)for(const n of env.children)if(n.isLight){restore.push([n,n.intensity]);n.intensity*=1-dim}
  if(scene.background?.isColor){tempBG=scene.background.clone();scene.background.multiplyScalar(1-dim)}
 };
 scene.onAfterRender=function(...args){for(const [n,i] of restore)n.intensity=i;restore.length=0;if(tempBG){scene.background.copy(tempBG);tempBG=null}post?.apply(this,args)};
 const releaseAt=.092;
 function pose(t){
   let gather=W(0,.046,.082,.255,t),lift=W(.04,.195,.33,.78,t),look=W(.16,.35,.91,1.18,t),turn=S(1.002,1.315,t);
   let finger=W(1.04,1.26,1.438,1.85,t),snap=W(1.38,1.401,1.422,1.50,t),catching=W(3.50,3.87,4.01,4.34,t);
   let step=S(1.36,1.98,t),angle=pi*(.97*turn+.018*Math.sin(step*pi)),stride=Math.sin(step*pi);
   caster.pose({y:-.07*gather-.027*stride,z:-.25*step,xoay:angle,cui:.16*gather-.17*lift+.036*turn,van:-.28*gather+.29*lift-.11*finger,
    cuiDau:-.30*look+.052*turn,vaiP:[-.32-.62*gather-2.36*lift-.48*catching,.15+.17*gather+.19*lift+.20*catching,.28*gather],
    khuyuP:.24+.76*gather+.47*catching,vaiT:[-.17-1.14*finger+.14*snap,.17+.59*finger-.18*snap,.29*finger],
    khuyuT:.14+.81*finger-.24*snap,duiP:-.30*gather-.23*stride,goiP:.50*gather+.23*stride,duiT:.12*gather+.22*stride,goiT:.25*gather});
   caster.root.updateMatrixWorld(true);
   for(let i=0;i<enemies.length;i++){let e=enemies[i],recoil=W(1.56+.012*(i%3),1.74,1.89,2.37,t),catchNet=W(.50+.027*i,.94,1.39,1.51,t);
    e.pose({y:-.12*recoil,cui:-.22*recoil,nghieng:.08*Math.sin(i+1)*recoil,van:.23*Math.sin(i+.2)*recoil,cuiDau:-.23*catchNet+.20*recoil,
     vaiP:[-.26*catchNet-.69*recoil,.13+.18*catchNet+.16*recoil],khuyuP:.13+.45*recoil,vaiT:[-.38*catchNet-.59*recoil,.13+.10*catchNet+.34*recoil],khuyuT:.22*recoil,
     duiP:-.15*recoil,goiP:.29*recoil,duiT:.16*recoil,goiT:.14*recoil});
   }
 }
 const anchor=V();pose(releaseAt);caster.j.tayP.getWorldPosition(anchor);const idleQ=new T.Quaternion();caster.j.tayP.getWorldQuaternion(idleQ);
 const rel=V(.004,-.01,-.01),aQuat=new T.Quaternion(),bQuat=new T.Quaternion(),yawQ=new T.Quaternion(),rxQ=new T.Quaternion(),localQ=new T.Quaternion();
 const safeReturns={env:null,hand:null};
 function actualReturnHand(){ // On release, the playable mannequin replaces the original. Read its corresponding joint when present.
   if(caster.root.visible)return caster.j.tayP;
   const env=scene.children.find(x=>x.userData?.key&&x.userData?.floor);
   if(!env)return caster.j.tayP;
   if(env!==safeReturns.env){safeReturns.env=env;let original=caster.j.tayP,keys=[];while(original!==caster.root&&original.parent){keys.unshift(original.parent.children.indexOf(original));original=original.parent}
    const real=env.children.find(x=>x.isGroup&&!x.isLight&&x.children.length===1&&x.children[0].isGroup);
    let hand=real;for(const k of keys)hand=hand?.children?.[k];safeReturns.hand=hand||null;
   }return safeReturns.hand||caster.j.tayP;
 }
 function swords(t){
   held.position.copy(rel);held.rotation.set(-1.02,.06,.19);held.visible=t<releaseAt||(t>=3.94&&caster.root.visible);
   sky.visible=t>=releaseAt&&(t<3.94||(!caster.root.visible&&t<4.46))&&(t<1.4||t>=1.5);
   const liftScale=1+.88*S(releaseAt,.30,t)*(1-S(3.18,3.94,t));const reappear=t>=1.5&&t<1.69?S(1.50,1.67,t):1;sky.scale.setScalar(liftScale*reappear*(caster.root.visible?1:1-S(4.33,4.46,t)));sky.position.copy(anchor);localQ.setFromEuler(held.rotation);aQuat.copy(idleQ).multiply(localQ);
   const spin=.31*S(.31,2.92,t),wob=.027*Math.sin(t*4.2)*W(.24,.42,2.8,3.4,t);bQuat.setFromEuler(new T.Euler(.06+wob,spin+.38,-.028,'YXZ'));
   if(t<.30){let q=cl((t-releaseAt)/(.30-releaseAt)),p=1-(1-q)**2.35;tmp2.set(0,1.48,0).applyQuaternion(bQuat).multiplyScalar(liftScale);sky.position.lerp(lens.copy(apex).sub(tmp2),p);sky.quaternion.copy(aQuat).slerp(bQuat,S(releaseAt,.29,t))}
   else {sky.position.copy(apex).sub(tmp2.set(0,1.48,0).applyQuaternion(bQuat).multiplyScalar(liftScale));sky.position.y-=.49*S(2.16,3.22,t);sky.quaternion.copy(bQuat);if(t>=3.18){let r=S(3.18,3.94,t);const h=actualReturnHand();h.getWorldPosition(lens);h.getWorldQuaternion(aQuat).multiply(localQ);sky.position.lerp(lens,r*r);sky.quaternion.slerp(aQuat,r)}}
 }
 return {update(t){U.value=t;pose(t);swords(t);let voidTime=t>=1.4&&t<1.5;
  group.visible=true;for(let l=0;l<layers.length;l++)layers[l].visible=t>=starts[l]&&t<1.4;
  dim=.30*W(.30,.73,1.56,2.22,t);
  overhead.position.set(apex.x,apex.y-.6,apex.z);overhead.intensity=voidTime?0:1.46*W(.16,.3,1.2,1.4,t);
  pop.position.set(.05,1.3,-1.1);pop.intensity=voidTime?0:1.8*W(.34,.77,1.27,1.4,t)+11.4*W(1.5,1.522,1.53,1.594,t);
  for(let i=0;i<veils.length;i++)veils[i].visible=t>=starts[i+1]+.037&&t<1.4;bindCuts(t);cuts.visible=t>=1.5&&t<2.25; groundCuts.visible=t>=1.5&&t<2.29;tiles.visible=t>=1.697&&t<4.19;motes(t);
 },dispose(){held.removeFromParent();group.removeFromParent();for(const [n,i] of restore)n.intensity=i;restore.length=0;if(tempBG&&scene.background)scene.background.copy(tempBG);scene.onBeforeRender=pre;scene.onAfterRender=post;resources.forEach(x=>x.dispose?.());pop.dispose?.();overhead.dispose?.();}};
}
