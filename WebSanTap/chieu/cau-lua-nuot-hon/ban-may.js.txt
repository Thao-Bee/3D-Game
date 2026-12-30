// CẦU LỬA NUỐT HỒN — deterministic world-space VFX
export function createEffect({THREE,scene,camera,caster,enemies,origin,seed,rng,HEIGHT}) {
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
  const TAU=2*Math.PI, clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
  const mix=(a,b,t)=>a+(b-a)*t, smooth=(a,b,t)=>{const x=clamp((t-a)/(b-a));return x*x*(3-2*x);};
  const ease=x=>1-(1-clamp(x))**3, bell=x=>Math.exp(-x*x), random=rng(seed+71);
  const root=new THREE.Group();root.name='Soul-Eater effects';scene.add(root);
  const mat=(vs,fs,uniforms,extra={})=>new THREE.ShaderMaterial({vertexShader:vs,fragmentShader:fs,uniforms,transparent:true,depthWrite:false,...extra});
  const common=`
  float hash(vec3 p){p=fract(p*.3183099+vec3(.17,.53,.79));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
  float noise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
  mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
  float fbm(vec3 p){float s=0.;s+=.5*noise(p);p=p*2.07+3.1;s+=.25*noise(p);p=p*2.03+5.2;s+=.125*noise(p);p=p*2.02+7.4;s+=.0625*noise(p);return s;}
  `;
  const uvVS=`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
  const sphereVS=`varying vec3 p,n;void main(){p=position;n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
  const glowFS=`
  varying vec2 vUv;uniform vec3 color;uniform float opacity,sharp,clock;uniform float ring;
  ${common}
  void main(){vec2 p=(vUv-.5)*2.;float r=length(p);float a=atan(p.y,p.x);
  float g=exp(-r*r*sharp)*(1.-smoothstep(.63,1.,r));
  float r2=.39+.045*sin(a*7.+clock*3.)+.032*sin(a*11.-clock*4.);
  float c=exp(-pow((r-r2)*12.,2.))*.28*ring;
  gl_FragColor=vec4(color,g*opacity+c*opacity);
  }`;
  function makeGlow(color,sharp=3.5,ring=0) {
    const m=mat(uvVS,glowFS,{color:{value:new THREE.Color(color)},opacity:{value:0},sharp:{value:sharp},clock:{value:0},ring:{value:ring}},{blending:THREE.AdditiveBlending,depthTest:true});
    const o=new THREE.Mesh(new THREE.PlaneGeometry(2,2),m);o.renderOrder=4;root.add(o);o.frustumCulled=false;
    return {o,m};
  }
  function setGlow(g,pos,size,opacity,t){g.o.position.copy(pos);g.o.quaternion.copy(camera.quaternion);g.o.scale.setScalar(size);g.m.uniforms.opacity.value=opacity;g.m.uniforms.clock.value=t;g.o.visible=opacity>.004;}
  const halo=makeGlow(0xff7720,3.6,.8),innerHalo=makeGlow(0xffd867,4.1),coldHalo=makeGlow(0x7befff,4.5),flashHalo=makeGlow(0xffd991,5.0),castFlash=makeGlow(0xffb74d,5.2,.25);
  const coronaMaterial=mat(uvVS,`
    varying vec2 vUv;uniform float clock,opacity;
    ${common}
    void main(){
      vec2 p=(vUv-.5)*2.;float r=length(p);float a=atan(p.y,p.x)+clock*.18;
      float n=fbm(vec3(cos(a)*2.8,sin(a)*2.8,r*4.2-clock*.8));
      float fil=fbm(vec3(p*8.0+vec2(n,clock*.32),clock*.30));
      float jag=.52+.18*(n-.25)+.09*sin(a*6.+clock*.55);
      float w=exp(-pow((r-jag)*4.9,2.))*(1.-smoothstep(.75,1.,r));
      float melt=smoothstep(.20,.61,fil);
      vec3 c=mix(vec3(.96,.15,.012),vec3(1.,.53,.045),melt);
      gl_FragColor=vec4(c,opacity*w*(.12+.46*melt)*(1.-smoothstep(.24,.59,jag-r)));
    }`,{clock:{value:0},opacity:{value:0}},{blending:THREE.AdditiveBlending});
  const corona=new THREE.Mesh(new THREE.PlaneGeometry(2,2),coronaMaterial);corona.frustumCulled=false;corona.renderOrder=3;root.add(corona);
  const smokeMaterial=()=>mat(uvVS,`
     varying vec2 vUv;uniform float clock,opacity,age,id;
     ${common}
     void main(){vec2 p=(vUv-.5)*2.;float r=length(p);
       float n=fbm(vec3(p*2.7+vec2(age*.35,-age*.8),id+clock*.12));
       float r2=r+(.48-n)*.65;
       float den=(1.-smoothstep(.28,.99,r2))*(.32+.68*smoothstep(.18,.67,n));
       vec3 color=mix(vec3(.084,.064,.070),vec3(.33,.125,.049),.24*(1.-age)+.20*n);
       gl_FragColor=vec4(color,den*opacity*(1.-smoothstep(.75,1.,r)));
     }`,{clock:{value:0},opacity:{value:0},age:{value:0},id:{value:0}});
  const smokePuffs=Array.from({length:20},(_,i)=>{
    const m=smokeMaterial();m.uniforms.id.value=i*.6;
    const o=new THREE.Mesh(new THREE.PlaneGeometry(2,2),m);o.frustumCulled=false;o.renderOrder=1;root.add(o);return {o,m};
  });
  const orbMaterial=mat(sphereVS,`
    varying vec3 p,n;uniform float clock,heat,opacity,collapse;
    ${common}
    void main(){
      vec3 q=normalize(p);float a=atan(q.z,q.x)+clock*.45+(q.y+.5)*.9;
      vec3 w=vec3(cos(a),q.y,sin(a));
      vec3 warp=vec3(fbm(w*3.+clock*.47),fbm(w*3.-clock*.38+18.),fbm(w*4.+9.));
      float m=fbm(w*3.55+warp*2.7+vec3(0.,-clock*.94,0.));
      float cell=abs(sin(9.5*(m+.31*q.y+clock*.073)));
      float veins=pow(1.-cell,3.7);
      float flecks=pow(noise(w*15.+warp*5.-clock*1.15),4.);
      float fre=pow(1.-max(0.,n.z),2.6);
      float fire=smoothstep(.20,.66,m)+.12*sin(a*4.+q.y*9.+clock*3.);
      vec3 c=mix(vec3(.90,.12,.008),vec3(1.,.53,.035),clamp(fire,0.,1.));
      c=mix(c,vec3(1.,.92,.40),smoothstep(.38,.91,fire)*.87+veins*.24);
      c+=vec3(.12,.08,.012)*(fre*.52+flecks*.50);
      c=mix(c,vec3(1.,.83,.30),.15*pow(max(n.z,0.),2.));
      c=mix(c,vec3(1.,.93,.63),clamp(heat*.33+collapse*.43,0.,1.));
      gl_FragColor=vec4(c,opacity);
    }`,{clock:{value:0},heat:{value:0},opacity:{value:1},collapse:{value:0}},{transparent:false,depthWrite:true});
  const orb=new THREE.Mesh(new THREE.SphereGeometry(1,56,36),orbMaterial);root.add(orb);
  // Each flame and soul ribbon is a camera-facing strip along a true 3D curve.
  // The strip's edge width and shape are regenerated analytically every frame.
  class Ribbon {
    constructor(segments,material,order=6){
      this.n=segments;this.geo=new THREE.BufferGeometry();
      this.p=new Float32Array((segments+1)*2*3);const uv=new Float32Array((segments+1)*4);let ix=[];
      for(let i=0;i<=segments;i++){uv.set([0,i/segments,1,i/segments],i*4);if(i<segments){const k=i*2;ix.push(k,k+1,k+2,k+1,k+3,k+2);}}
      this.geo.setAttribute('position',new THREE.BufferAttribute(this.p,3).setUsage(THREE.DynamicDrawUsage));this.geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));this.geo.setIndex(ix);
      // Renderer transparent depth sorting must use the CURRENT curve, not a first-frame cached bounds center.
      this.geo.boundingSphere=new THREE.Sphere(V(),25);
      this.m=material;this.o=new THREE.Mesh(this.geo,material);this.o.frustumCulled=false;this.o.renderOrder=order;root.add(this.o);this.hide();
    }
    hide(){this.o.visible=false;}
    draw(path,width,clock,opacity=1,ember=0,twist=0){
      if(opacity<.004){this.hide();return;}this.o.visible=true;
      if(this.m.uniforms.clock)this.m.uniforms.clock.value=clock;
      if(this.m.uniforms.opacity)this.m.uniforms.opacity.value=opacity;
      if(this.m.uniforms.ember)this.m.uniforms.ember.value=ember;
      const pts=[];for(let j=0;j<=this.n;j++)pts.push(path(j/this.n));
      for(let j=0;j<=this.n;j++){
        const cp=pts[j],tan=pts[Math.min(this.n,j+1)].clone().sub(pts[Math.max(0,j-1)]).normalize();
        const view=camera.position.clone().sub(cp).normalize();
        let normal=tan.clone().cross(view).normalize();if(normal.lengthSq()<.01)normal.set(1,0,0);
        if(twist)normal.applyAxisAngle(tan,twist*Math.sin(j/this.n*Math.PI));
        const w=width(j/this.n),a=cp.clone().addScaledVector(normal,-w),b=cp.clone().addScaledVector(normal,w);
        this.p.set(a.toArray(),j*6);this.p.set(b.toArray(),j*6+3);
      }
      this.geo.boundingSphere.center.copy(pts[Math.floor(this.n/2)]);this.geo.attributes.position.needsUpdate=true;
    }
  }
  function flameMat(id,fire=1){
    return mat(uvVS,`
    varying vec2 vUv;uniform float clock,opacity,id,ember;
    ${common}
    void main(){
      vec2 u=vUv;float n=fbm(vec3(u.x*4.,u.y*6.-clock*2.6,id*.17));
      float x=abs(u.x*2.-1.+.20*sin(u.y*12.-clock*6.+id)*u.y+.13*(n-.42));
      float edge=1.-smoothstep(.52+.19*n,.98,x);
      float life=smoothstep(0.,.06,u.y)*(1.-smoothstep(.76,1.,u.y));
      float core=pow(max(0.,1.-x),2.7);
      vec3 c=mix(vec3(.95,.10,.008),vec3(1.,.56,.028),sqrt(core));
      c=mix(c,vec3(1.,.97,.61),pow(core,1.5)*(1.-u.y*.72)*.88);
      float detail=smoothstep(.20,.58,n);
      gl_FragColor=vec4(c,edge*life*opacity*(.57+detail*.43));
    }`,{clock:{value:0},opacity:{value:0},id:{value:id},ember:{value:fire}},{side:THREE.DoubleSide});
  }
  function spiritMat(id,kind=0){
    return mat(uvVS,`
     varying vec2 vUv;uniform float clock,opacity,id,ember,kind;
     ${common}
     void main(){vec2 uv=vUv;float n=fbm(vec3(uv.x*5.,uv.y*9.-clock*1.8,id*.33));
       float x=abs(uv.x*2.-1.+.09*sin(uv.y*20.-clock*6.+id));
       float edge=1.-smoothstep(.38+n*.23,.99,x);
       float stripe=pow(max(0.,1.-x),2.2);
       float streak=.6+.4*sin(uv.y*43.-clock*8.+id+n*5.);
       vec3 color=mix(vec3(.025,.52,.66),vec3(.58,1.,.99),stripe);
       color=mix(color,vec3(1.,.68,.20),ember*smoothstep(.55,1.,uv.y)*.85);
       float fade=smoothstep(0.,.055,uv.y)*(1.-smoothstep(.95,1.,uv.y));
       float a=opacity*edge*fade*(.34+.6*n+.14*streak);
       if(kind>.5){a=opacity*edge*fade; color=mix(vec3(.18,.73,.83),vec3(.82,1.,.97),stripe);color=mix(color,vec3(1.,.8,.3),ember*smoothstep(.68,1.,uv.y));}
       if(kind>1.5){a=opacity*edge*fade*(.70+.25*stripe);color=mix(vec3(.11,.64,.67),vec3(.78,1.,.96),.30+stripe*.55+n*.17);color=mix(color,vec3(1.,.80,.26),ember*.7);}
       gl_FragColor=vec4(color,a);
     }`,{clock:{value:0},opacity:{value:0},id:{value:id},ember:{value:0},kind:{value:kind}},{side:THREE.DoubleSide,blending:kind>1.5?THREE.NormalBlending:THREE.AdditiveBlending});
  }
  const flameRibbons=Array.from({length:15},(_,i)=>({r:new Ribbon(30,flameMat(i),7),a:i*2.399963,b:mix(-.77,.82,(i+.4)/15),v:random(),phase:random()*TAU}));
  const fireThreads=Array.from({length:4},(_,i)=>new Ribbon(34,flameMat(i+20),8));
  const suctionThreads=Array.from({length:5},(_,i)=>new Ribbon(32,spiritMat(i+18,1),7));
  const extinguishThreads=Array.from({length:21},(_,i)=>new Ribbon(9,flameMat(i+92),9));
  const finalVortex=Array.from({length:6},(_,i)=>new Ribbon(38,flameMat(i+115),9));
  const orbitSparks=Array.from({length:18},(_,i)=>new Ribbon(12,flameMat(i+140),8));
  const castArcs=Array.from({length:3},(_,i)=>new Ribbon(20,flameMat(i+172),8));
  function trailMat(id){
    return mat(uvVS,`
       varying vec2 vUv;uniform float clock,opacity,id;
       ${common}
       void main(){vec2 uv=vUv;float n=fbm(vec3(uv.x*4.,uv.y*8.-clock*3.,id));
         float x=abs(uv.x*2.-1.+.14*sin(uv.y*12.-clock*8.+id));
         float edge=1.-smoothstep(.42+n*.24,1.,x);
         float h=pow(max(0.,1.-x),2.2)*(.22+.78*uv.y);
         vec3 c=mix(vec3(.96,.10,.012),vec3(1.,.53,.045),h);
         c=mix(c,vec3(1.,.94,.49),h*h*.88);
         float life=smoothstep(0.,.23,uv.y)*(1.-smoothstep(.93,1.,uv.y));
         gl_FragColor=vec4(c,opacity*edge*life*(.61+.39*n));
       }
    `,{clock:{value:0},opacity:{value:0},id:{value:id}},{side:THREE.DoubleSide});
  }
  const flightRibbons=Array.from({length:3},(_,i)=>new Ribbon(36,trailMat(i+31),7));
  const groundMat=mat(uvVS,`
    varying vec2 vUv;uniform float clock,opacity,energy,pulse,ignite;
    ${common}
    void main(){
      vec2 p=(vUv-.5)*2.;float r=length(p);float a=atan(p.y,p.x);
      float n=fbm(vec3(p*12.,clock*.15));
      float dia=exp(-pow((r-.77)*160.,2.))*(.35+.65*step(.15,sin(a*21.)));
      float r2=exp(-pow((r-.695)*95.,2.))*(.45+.50*sin(a*12.+clock*.3));
      float sig=exp(-pow((r-.735)*48.,2.))*step(.94,cos(a*35.))* .7;
      float wind=sin(a*5.+r*31.+clock*2.4+n*2.)*.5+.5;
      float spiral=pow(wind,10.)*smoothstep(.08,.21,r)*(1.-smoothstep(.56,.74,r))*.19;
      float radial=exp(-r*r*8.5)*.23;
      float outR=exp(-pow((r-(.24+.38*pulse))*46.,2.))*(1.-pulse)*.55;
      float wave=exp(-pow((r-mix(.04,.84,ignite))*56.,2.))*(1.-ignite)*.88;
      float unveil=smoothstep(r-.16,r+.08,.09+.82*ignite);
      float x=((dia*.38+r2*.20+sig*.45+spiral+radial+outR*energy)*unveil+wave);
      vec3 cold=vec3(.105,.49,.58),warm=vec3(1.,.24,.035);
      vec3 c=mix(cold,warm,.68+energy*.28);
      gl_FragColor=vec4(c,x*opacity*(1.-smoothstep(.86,1.,r)));
    }`,{clock:{value:0},opacity:{value:0},energy:{value:0},pulse:{value:0},ignite:{value:0}},{blending:THREE.AdditiveBlending,side:THREE.DoubleSide});
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(9.6,9.6),groundMat);ground.rotation.x=-Math.PI/2;ground.position.set(0,.022,0);ground.renderOrder=2;root.add(ground);
  const lightDiskMat=mat(uvVS,`varying vec2 vUv;uniform float strength;void main(){float r=length((vUv-.5)*2.);float g=exp(-r*r*4.)*(1.-smoothstep(.65,1.,r));gl_FragColor=vec4(1.,.31,.038,g*strength);}`,{strength:{value:0}},{blending:THREE.AdditiveBlending});
  const lightDisk=new THREE.Mesh(new THREE.PlaneGeometry(5.4,5.4),lightDiskMat);lightDisk.rotation.x=-Math.PI/2;lightDisk.position.y=.017;lightDisk.renderOrder=1;root.add(lightDisk);
  const pointLight=new THREE.PointLight(0xff6d21,0,9,1.7);root.add(pointLight);
  const soulLights=Array.from({length:3},()=>{const o=new THREE.PointLight(0x65e5f0,0,3.5,1.75);root.add(o);return o;});
  const ghostMats = index => mat(sphereVS,`
    varying vec3 p,n;uniform float clock,opacity,ember,id;
    ${common}
    void main(){
      vec3 nn=normalize(n);float fres=pow(1.-max(0.,nn.z),2.);
      float fog=fbm(normalize(p)*5.+vec3(0.,clock*1.5,id));
      vec3 c=mix(vec3(.09,.50,.58),vec3(.77,1.,.97),.36+fog*.42+fres*.44);
      c=mix(c,vec3(1.,.78,.30),ember*.82);
      vec2 l=(nn.xy-vec2(-.32,.18))/vec2(.145,.215);l.y+=l.x*.30;
      vec2 r=(nn.xy-vec2(.32,.18))/vec2(.145,.215);r.y-=r.x*.30;
      vec2 mouth=(nn.xy-vec2(0.,-.34))/vec2(.071,.128);
      float face=max(1.-smoothstep(.66,1.02,dot(l,l)),1.-smoothstep(.66,1.02,dot(r,r)));
      face=max(face,(1.-smoothstep(.66,1.02,dot(mouth,mouth)))*.85)*smoothstep(.20,.58,nn.z);
      c=mix(c,vec3(.020,.095,.125),face*.92);
      gl_FragColor=vec4(c,opacity*(.68+.30*fres));
    }`,{clock:{value:0},opacity:{value:0},ember:{value:0},id:{value:index}},{depthWrite:false});
  const ghostGeo=new THREE.SphereGeometry(1,36,26);
  const ghostP=ghostGeo.attributes.position;for(let i=0;i<ghostP.count;i++){const y=ghostP.getY(i),s=1.-.30*Math.max(0.,-y);ghostP.setX(i,ghostP.getX(i)*s);ghostP.setZ(i,ghostP.getZ(i)*(.86+.12*s));}ghostGeo.computeVertexNormals();
  const schedule=[0,3,1,4,2,5].map((i,k)=>({i,start:1.48+k*.35,arrival:3.10+k*.405,k}));
  const ghostList=schedule.map(({i,start,arrival,k})=>{
    const e=enemies[i],a=Math.atan2(e.root.position.x,e.root.position.z);
    const head=new THREE.Mesh(ghostGeo,ghostMats(i));root.add(head);head.renderOrder=11;head.frustumCulled=false;
    const body=new Ribbon(32,spiritMat(i+40,2),10),left=new Ribbon(21,spiritMat(i+50),8),right=new Ribbon(21,spiritMat(i+60),8),crest=new Ribbon(16,spiritMat(i+181),10);
    const outer=new Ribbon(42,spiritMat(i+70),3),inner=new Ribbon(42,spiritMat(i+80,1),4);
    const soulGlow=makeGlow(0x7beae8,4.4);
    const sourceGlow=makeGlow(0x50f5ea,4.5,.4);
    const lickGlow=makeGlow(0xffdc8c,5.3,.3),intakeGlow=makeGlow(0x9bffff,5.4);
    const wispA=new Ribbon(38,spiritMat(i+160),5),wispB=new Ribbon(38,spiritMat(i+166),5);
    const ringM=mat(uvVS,`varying vec2 vUv;uniform float opacity,clock;void main(){vec2 p=(vUv-.5)*2.;float r=length(p),a=atan(p.y,p.x);float g=exp(-pow((r-.72)*45.,2.))*(.65+.35*cos(a*9.+clock*5.))+exp(-pow((r-.50)*18.,2.))*.16;gl_FragColor=vec4(.20,.95,.92,g*opacity);}`,{opacity:{value:0},clock:{value:0}},{blending:THREE.AdditiveBlending,side:THREE.DoubleSide});
    const ring=new THREE.Mesh(new THREE.PlaneGeometry(1.45,1.45),ringM);ring.rotation.x=-Math.PI/2;ring.position.copy(e.root.position);ring.position.y=.028;root.add(ring);
    const echoMat=mat(sphereVS,`
      varying vec3 p,n;uniform float opacity;void main(){float rim=pow(1.-max(0.,normalize(n).z),2.6);gl_FragColor=vec4(.20,.92,.94,opacity*(rim*.81+.06));}
    `,{opacity:{value:0}},{blending:THREE.AdditiveBlending});
    const echo=e.body.clone();echo.traverse(o=>{if(o.isMesh){o.material=echoMat;o.castShadow=false;o.receiveShadow=false;}});echo.renderOrder=4;root.add(echo);
    const arms=[-1,1].map((sign,index)=>({sign,pivot:V(sign*.28,1.59,0),items:e.body.children.slice(5+index*10,10+index*10).map(o=>({o,p:o.position.clone(),q:o.quaternion.clone()}))}));
    return {e,i,k,start,arrival,a,head,body,left,right,crest,outer,inner,soulGlow,sourceGlow,lickGlow,intakeGlow,wispA,wispB,ring,ringM,echo,echoMat,arms,phase:random()*TAU,source:V()};
  });
  const orbRings=schedule.map((x,i)=>{
    const m=mat(uvVS,`
      varying vec2 vUv;uniform float opacity,clock;void main(){float a=vUv.x*6.283;
        float soft=.34+.66*pow(.5+.5*sin(a*3.-clock*5.),1.7);float fade=.45+.55*sin(vUv.y*3.1416);
        gl_FragColor=vec4(1.,.63,.24,opacity*soft*fade);}
    `,{opacity:{value:0},clock:{value:0}},{blending:THREE.AdditiveBlending});
    const o=new THREE.Mesh(new THREE.TorusGeometry(1,.015,6,84),m);root.add(o);o.renderOrder=8;return {o,m};
  });
  function flarePath(t){
    const p=clamp((t-.32)/.88);
    const e=p*p*(3.-2.*p);
    const hand=handAt(.32);return V(mix(hand.x,0,e)-.20*Math.sin(Math.PI*p),mix(hand.y,3.12,e)+.77*Math.sin(Math.PI*p)**2,mix(hand.z,0,e));
  }
  const arrivals=schedule.map(s=>s.arrival);
  function sphereCenter(t){if(t<.32)return handAt(t);
    if(t<1.2)return flarePath(t);
    return V(.05*Math.sin((t-1.2)*1.9)*(1.-smooth(5.50,6.25,t)),3.12+.13*Math.sin((t-1.2)*3.2)+.14*smooth(5.15,5.50,t),.05*Math.sin((t-1.2)*2.4));}
  function sphereRadius(t){
    if(t<.32)return .13*smooth(.02,.28,t)+.025;
    let growth=.21*smooth(.32,1.26,t)+.15;
    for(const a of arrivals)growth+=.122*smooth(a-.015,a+.22,t)+.066*bell((t-a-.055)/.116);
    growth+=.018*Math.sin(t*12.)*smooth(.48,1.12,t);
    return Math.max(.01,growth*(1.-smooth(5.50,6.23,t)));
  }
  function soulPath(g,p,t,c){
    p=clamp(p); const base=g.e.root.position,angle=g.a + .30*Math.sin(p*Math.PI)+1.73*p*p+.19*Math.sin(p*Math.PI*2+g.phase)*Math.sin(Math.PI*p);
    const r=mix(3.44,Math.max(.12,sphereRadius(t)*.54),p**1.07)+.25*Math.sin(p*TAU);
    const h=mix(1.58,c.y,p)+.87*Math.sin(p*Math.PI)+.19*Math.sin(p*TAU+g.phase)*Math.sin(p*Math.PI);
    let out=V(Math.sin(angle)*r+c.x*p,h,Math.cos(angle)*r+c.z*p);
    if(p<.17)out.addScaledVector(g.source.clone().sub(V(base.x,1.58,base.z)),1.-smooth(0,.17,p));
    return out;
  }
  function soulProgress(g,t){const q=clamp((t-g.start-.18)/(g.arrival-g.start-.18));return Math.pow(q,1.23);}
  // Particle reservoir: analytic births, trajectories and lifetimes; no dependence on previous frame.
  const particlesN=1300,positions=new Float32Array(particlesN*3),col=new Float32Array(particlesN*3),params=new Float32Array(particlesN*3);
  const pointGeo=new THREE.BufferGeometry();
  for(const [key,value] of [['position',positions],['col',col],['parameter',params]])pointGeo.setAttribute(key,new THREE.BufferAttribute(value,3).setUsage(THREE.DynamicDrawUsage));
  const pointMat=mat(`
     attribute vec3 col,parameter;varying vec3 vCol;varying vec2 vInfo;
     void main(){vCol=col;vInfo=parameter.yz;vec4 mv=modelViewMatrix*vec4(position,1.);
     gl_Position=projectionMatrix*mv;gl_PointSize=clamp(parameter.x*360.*projectionMatrix[1][1]/max(1.,-mv.z),1.,54.);}
  `,`varying vec3 vCol;varying vec2 vInfo;
       void main(){vec2 p=(gl_PointCoord-.5)*2.;float r=length(p);float soft=exp(-r*r*4.7)*(1.-smoothstep(.78,1.,r));
       float core=exp(-r*r*14.);float star=max(0.,1.-abs(p.x)*4.-abs(p.y)) + max(0.,1.-abs(p.y)*4.-abs(p.x));
       float a=mix(soft, max(soft*.46,star*.80+core*.25),vInfo.y);
       gl_FragColor=vec4(mix(vCol,vec3(1.,1.,.82),core*.65*vInfo.y),vInfo.x*a);}
  `,{}, {blending:THREE.AdditiveBlending});
  const points=new THREE.Points(pointGeo,pointMat);points.frustumCulled=false;points.renderOrder=12;root.add(points);
  let pn=0;
  function part(p,size,alpha,color,kind=1){
    if(alpha<=.008 || size<=0 || pn>=particlesN)return;
    positions.set(p.toArray(),pn*3);col.set(color,pn*3);params.set([size,alpha,kind],pn*3);pn++;
  }
  const data=Array.from({length:512},()=>({a:random()*TAU,y:random()*2-1,r:random(),u:random(),v:random(),s:random()}));
  function dir(d,a=d.a){return V(Math.sqrt(1-d.y*d.y)*Math.cos(a),d.y,Math.sqrt(1-d.y*d.y)*Math.sin(a));}
  function warm(f){return [1,mix(.20,.82,f),mix(.015,.22,f)];}
  function soulColor(f){return [mix(.12,.64,f),.97,1.0];}
  // Caster arm articulation from supplied mesh hierarchy; no edits to mannequin geometry.
  const arm=caster.body.children.slice(5,10).map(o=>({o,p:o.position.clone(),q:o.quaternion.clone()}));
  const armPivot=V(-.28,1.59,0),axis=V(1,0,0);
  function armPitch(t){return -1.36*smooth(0,.24,t)+1.27*smooth(.43,.97,t);}
  function bodyPitch(t){return .10*smooth(.08,.28,t)-.13*smooth(.33,.65,t)+.03*smooth(.65,1.10,t);}
  function handAt(t){return V(-.43,1.01,.04).sub(armPivot).applyAxisAngle(axis,armPitch(t)).add(armPivot).add(V(0,.10,.13)).applyAxisAngle(axis,bodyPitch(t)).applyAxisAngle(V(0,1,0),caster.root.rotation.y).add(caster.root.position);}
  function pose(t){
    let pitch=armPitch(t);
    let qu=new THREE.Quaternion().setFromAxisAngle(axis,pitch);
    for(const {o,p,q} of arm){o.position.copy(p).sub(armPivot).applyQuaternion(qu).add(armPivot);o.quaternion.copy(qu).multiply(q);}
    caster.body.rotation.x=bodyPitch(t);
    for(const g of ghostList){
      const grow=smooth(g.start,g.start+.22,t),drop=smooth(g.arrival-.05,g.arrival+.5,t);
      const strain=grow*(1.-drop);
      g.e.body.rotation.x=.12*strain+.29*drop+Math.sin(t*20+g.phase)*.037*strain;
      g.e.body.rotation.z=.065*strain*Math.sin(t*13+g.phase);
      g.e.body.position.y=-.038*strain-.10*drop;
      for(const arm of g.arms){const pitch=-.24*strain-.06*drop,roll=arm.sign*(.27*strain+.08*Math.sin(t*8+g.phase)*strain);const qq=new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch,0,roll));for(const {o,p,q} of arm.items){o.position.copy(p).sub(arm.pivot).applyQuaternion(qq).add(arm.pivot);o.quaternion.copy(qq).multiply(q);}}
      g.e.body.updateWorldMatrix(true,false);g.source.copy(g.e.body.localToWorld(g.e.chest.clone()));
    }
  }
  function update(t,frame){
    pose(t);
    const c=sphereCenter(t),R=sphereRadius(t);
    const fadeOut=1.-smooth(6.16,6.25,t),energy=clamp(arrivals.reduce((s,a)=>s+smooth(a-.02,a+.20,t),0)/6);
    const kick=arrivals.reduce((s,a)=>s+bell((t-a-.04)/.12),0),collapse=smooth(5.48,6.16,t);
    const alive=t>.015&&t<6.25;
    orb.visible=alive;orb.position.copy(c);orb.scale.setScalar(R);orb.rotation.set(.35*Math.sin(t*1.7),t*.8,t*.13);
    orbMaterial.uniforms.clock.value=t;orbMaterial.uniforms.heat.value=.18+energy+kick*.7;orbMaterial.uniforms.collapse.value=collapse;
    setGlow(halo,c,R*3.05,(.50+energy*.36+kick*.28)*fadeOut,t);
    setGlow(innerHalo,c,R*1.58,(.36+kick*.48+collapse*.65)*fadeOut,t);
    setGlow(coldHalo,c,R*2.26,(.16*energy+kick*.31)*(1.-collapse)*fadeOut,t);
    corona.visible=alive;corona.position.copy(c);corona.position.addScaledVector(camera.position.clone().sub(c).normalize(),-.03);corona.quaternion.copy(camera.quaternion);corona.scale.setScalar(R*2.14);
    coronaMaterial.uniforms.clock.value=t;coronaMaterial.uniforms.opacity.value=(.39+.22*energy+.14*kick)*fadeOut;
    for(let i=0;i<smokePuffs.length;i++){
      const d=data[i+272],s=smokePuffs[i],cycle=.79+d.v*.82;
      let birth=Math.floor((Math.min(t,6.08)+d.u*cycle)/cycle)*cycle-d.u*cycle,age=t-birth;
      let life=cycle;
      const q=clamp(age/life),vis=(birth>=.8&&birth<6.18)?Math.sin(q*Math.PI)**.8*(.05+.055*energy):0;
      const r=sphereRadius(birth),pos=sphereCenter(birth).addScaledVector(dir(d,d.a+birth*.58),r*(1.23+.60*q)).add(V(q*.26, .24+q*(.69+d.r*.66),q*.13));
      s.o.visible=vis>.004&&age>=0&&age<life;s.o.position.copy(pos);s.o.quaternion.copy(camera.quaternion);s.o.rotateZ(d.a+q*.70);
      s.o.scale.setScalar((.18+r*.51+q*.22)*(.7+d.s*.6));s.m.uniforms.opacity.value=vis;s.m.uniforms.age.value=q;s.m.uniforms.clock.value=t;
    }
    const peak=bell((t-6.19)/.055);
    setGlow(flashHalo,c,1.72,peak*.56,t);
    setGlow(castFlash,handAt(.31),.56,bell((t-.335)/.075)*.68,t);
    pointLight.position.copy(c);pointLight.intensity=alive?(4.6+R*10+kick*3.1+collapse*3.2)*smooth(0,.18,t)*fadeOut:0;
    lightDisk.position.x=c.x;lightDisk.position.z=c.z;lightDiskMat.uniforms.strength.value=(.055+R*.14+kick*.085)*smooth(.37,1.15,t)*fadeOut;
    const groundOn=smooth(1.05,1.65,t)*(1.-smooth(5.80,6.97,t));ground.visible=groundOn>.002;
    const recent=arrivals.filter(a=>a<t).at(-1)??0;
    groundMat.uniforms.clock.value=t;groundMat.uniforms.opacity.value=groundOn*(.63+.14*energy);groundMat.uniforms.energy.value=energy;
    groundMat.uniforms.pulse.value=recent?clamp((t-recent)/.6):1;groundMat.uniforms.ignite.value=ease((t-1.02)/.72);
    for(let i=0;i<flameRibbons.length;i++){
      const f=flameRibbons[i],a=f.a+t*(.59+.12*f.v),b=f.b;
      const v=V(Math.sqrt(1-b*b)*Math.cos(a),b,Math.sqrt(1-b*b)*Math.sin(a));
      const tang=V(-Math.sin(a),.08,Math.cos(a)).normalize();
      const life=.65+.35*Math.sin(t*(7+f.v*4)+f.phase)**2;
      const length=R*(.62+f.v*.47)*life*(1.+.17*energy+.22*kick+.34*collapse);
      f.r.draw(u=>c.clone().addScaledVector(v,R*.81+length*(.29*u+.26*Math.sin(Math.PI*u)))
        .addScaledVector(tang,length*(.16*u+u*u*.91+.27*Math.sin(u*Math.PI*1.55+t*7+f.phase)*u))
        .add(V(0,length*(.38+u*.69)*u,0)),
          u=>R*(.27+.14*f.v)*(1.-u)**.69*(.68+.88*Math.sin(Math.PI*u)),t,(alive?1:0)*fadeOut*(.65+.32*life),0,.42*Math.sin(t*2+f.phase));
    }
    for(let i=0;i<fireThreads.length;i++){
      const w=fireThreads[i],a=t*(1.35+i*.15)+i*1.571,b=.44*Math.sin(i*2.3+t*.65);
      w.draw(u=>{let ang=a+u*(1.65+.22*i),r=R*(1.14+.37*Math.sin(u*Math.PI)+.07*Math.sin(t*8+i));
        return c.clone().add(V(r*Math.cos(ang),R*(b+.4*Math.sin(ang+i)*Math.sin(u*Math.PI)),r*Math.sin(ang)));},
        u=>R*.031*Math.sin(Math.PI*u)**.66,t,alive?fadeOut*(.48+.20*kick):0);
    }
    for(let i=0;i<suctionThreads.length;i++){
      const rib=suctionThreads[i],a=t*2.8+i*1.256,b=.32*Math.sin(i*3.3+t);
      rib.draw(u=>{const ang=a+u*(2.1+i*.10),r=R*(1.72-.64*u+.18*Math.sin(u*Math.PI));return c.clone().add(V(r*Math.cos(ang),R*(b+.44*Math.sin(ang+i)*u),r*Math.sin(ang)));},u=>R*.059*Math.sin(Math.PI*u)**.70,t,alive?smooth(1.7,2.45,t)*(1.-smooth(5.15,5.53,t))*(.22+.45*kick):0,.7);
    }
    for(let i=0;i<finalVortex.length;i++){
      const f=finalVortex[i],cp=clamp((t-5.48)/.75),baseR=Math.max(.035,1.47*(1.-ease(cp*.83)));
      f.draw(u=>{const a=i*TAU/6+t*3.5+u*2.9,r=baseR*(.63+.89*u);return c.clone().add(V(r*Math.cos(a),r*(.18*Math.sin(a+i)+.2*u),r*Math.sin(a)));},u=>.064*(1.-cp)*Math.sin(Math.PI*u)**.7,t,Math.sin(cp*Math.PI)**.75*.78);
    }
    for(let i=0;i<orbitSparks.length;i++){
      const d=data[15+i],f=orbitSparks[i],period=.60+d.v*.72,age=(t+d.u*period)%period,life=age/period;
      const birth=t-age,br=sphereRadius(Math.max(0,birth));
      const path=u=>{let q=Math.max(0,life-.14*(1.-u)),ang=d.a+birth*.9+q*(1.2+d.s*.7);return sphereCenter(birth).addScaledVector(dir(d,ang),br*(1.+q*.78)+q*(.18+d.r*.29)).add(V(0,q*q*(.35+d.s*.7),0));};
      f.draw(path,u=>.018*(.7+d.r)*Math.sin(Math.PI*u)**.6,t,alive&&birth>.13?Math.sin(Math.PI*life)**.6*.66:0);
    }
    for(let i=0;i<castArcs.length;i++){const a=t*11.+i*TAU/3,r=.26*(1.-.39*smooth(.17,.32,t));castArcs[i].draw(u=>c.clone().add(V(r*Math.cos(a+u*2.0),r*.55*Math.sin(a+i+u*4.)+.08,r*Math.sin(a+u*2.0))),u=>.028*Math.sin(Math.PI*u)**.7,t,smooth(.03,.13,t)*(1.-smooth(.29,.40,t))*.84);}
    for(let i=0;i<3;i++){
      const age=t-.32;const p=clamp(age/.88);let fade=smooth(0,.13,age)*(1.-smooth(1.21,1.46,t));
      const back=(.70-.14*i)*(1.-smooth(1.20,1.46,t)),begin=Math.max(0,p-back);
      flightRibbons[i].draw(u=>{const pt=flarePath(.32+.88*mix(begin,p,u));
        const n=Math.sin(u*Math.PI)*(.04+.09*i);return pt.add(V(n*Math.sin(i*2.1+t*7-u*4.5),n*Math.cos(i*2.1+t*7-u*4.5),0));},
        u=>(i===0?.155:.067)*Math.sin(Math.PI*u)**.53*(.38+.62*u),t,(i===0?.94:.69)*fade);
    }
    const lightCandidates=[];
    for(let j=0;j<ghostList.length;j++){
      const g=ghostList[j],progress=soulProgress(g,t),out=smooth(g.start,g.start+.20,t),end=1.-smooth(g.arrival-.12,g.arrival+.04,t);
      const live=out*end,drain=out*(1.-smooth(g.arrival+.02,g.arrival+.36,t));
      const source=g.source;
      const echoP=smooth(g.start-.035,g.start+.30,t),echoAlpha=smooth(g.start-.08,g.start+.095,t)*(1.-smooth(g.start+.12,g.start+.39,t));
      g.echo.visible=echoAlpha>.003;g.echo.position.copy(g.e.root.position).add(V(-Math.sin(g.a)*echoP*.25,.06+echoP*.23,-Math.cos(g.a)*echoP*.25));g.echo.rotation.set(g.e.body.rotation.x,g.e.root.rotation.y,g.e.body.rotation.z,'YXZ');g.echo.scale.setScalar(1.015+echoP*.026);g.echoMat.uniforms.opacity.value=echoAlpha*.74;
      lightCandidates.push({p:source,w:drain*(.72+.35*Math.sin(t*7+g.phase)**2)});
      g.ring.visible=drain>.004;g.ringM.uniforms.opacity.value=drain*.68;g.ringM.uniforms.clock.value=t;
      setGlow(g.sourceGlow,source,.61,drain*.51,t);
      const hp=soulPath(g,progress,t,c);
      const contact=soulPath(g,.88,t,c),intensity=bell((t-g.arrival+.13)/.085),gulp=bell((t-g.arrival-.018)/.09);
      setGlow(g.intakeGlow,contact,.49+R*.21,intensity*.53,t);
      setGlow(g.lickGlow,contact,.74+R*.18,gulp*.73,t);const sz=(.245+.065*Math.sin(progress*Math.PI))*smooth(g.start+.03,g.start+.26,t)*(1.-smooth(.80,1.,progress)*.70);
      g.head.visible=live>.004;g.head.position.copy(hp);g.head.scale.set(sz*.84,sz*1.19,sz*.85);
      g.head.quaternion.setFromAxisAngle(V(0,1,0),g.a);
      g.head.material.uniforms.clock.value=t;g.head.material.uniforms.opacity.value=live;
      g.head.material.uniforms.ember.value=smooth(.74,1.,progress);
      setGlow(g.soulGlow,hp,Math.max(.18,sz*2.9),live*.44,t);
      const backT=soulPath(g,Math.max(0,progress-.06),t,c).sub(hp).normalize();
      g.crest.draw(u=>hp.clone().add(V(0,sz*(.68+u*.97),0)).addScaledVector(backT,sz*u*.77).add(V(sz*.30*Math.sin(u*2.7+t*7+g.phase)*u,0,0)),u=>sz*.30*Math.sin(Math.PI*u)**.54,t,live*.71,smooth(.68,1.,progress));
      const tailStart=progress-(.27+.037*Math.sin(t*3+g.phase));
      const pth=u=>{const q=mix(tailStart,progress,u);let v=soulPath(g,Math.max(0,q),t,c);if(q<0)v.y+=q*2.5;return v;};
      g.body.draw(u=>{
        let v=pth(u);v.y-=sz*(.24+.77*u*u);return v;
      },u=>sz*(.09+1.48*Math.exp(-Math.pow((u-.74)*3.1,2.)))*Math.sin(Math.PI*clamp(.06+u*.89))**.42,t,live*.97,smooth(.68,1.,progress),.22);
      for(const [k,rib] of [[-1,g.left],[1,g.right]]){
        rib.draw(u=>{const v=pth(u),w=(.12+.37*Math.sin(Math.PI*u))*Math.sin(Math.PI*u);
          const angle=g.a+progress*.9;
          return v.add(V(k*Math.cos(angle)*w,-.22*Math.sin(u*Math.PI)-.09,k*-Math.sin(angle)*w));},
          u=>sz*.37*Math.sin(Math.PI*u)**.71,t,live*.82,smooth(.70,1.,progress),k*.42);
      }
      let startProgress=0,endProgress=progress;
      if(t>=g.arrival){startProgress=smooth(g.arrival,g.arrival+.36,t);endProgress=1;}
      if(endProgress<.008){g.outer.hide();g.inner.hide();g.wispA.hide();g.wispB.hide();}
      else {
        const stream=u=>{let q=mix(startProgress,endProgress,u);let v=soulPath(g,q,t,c);
          let wob=(.10+.105*Math.sin(q*28.+g.phase-t*6))*Math.sin(q*Math.PI);
          v.x+=wob*Math.cos(g.a+t*6+q*13.);v.y+=wob*Math.sin(g.a+t*5+q*11.);return v;};
        g.outer.draw(stream,u=>(.115+.13*Math.sin(Math.PI*u))*Math.sin(Math.PI*clamp(.04+u*.94))**.45,t,drain*.63,smooth(.65,1.,progress),.45);
        g.inner.draw(stream,u=>(.020+.021*Math.sin(u*Math.PI*2+g.phase-t*4)**2)*Math.sin(Math.PI*u)**.45,t,drain*.78,smooth(.64,1.,progress));
        for(const [sign,rib] of [[1,g.wispA],[-1,g.wispB]]){
          rib.draw(u=>{const q=mix(startProgress,endProgress,u),v=soulPath(g,q,t,c),a=g.a+q*13.+t*3.8;
            const w=.08+.14*Math.sin(Math.PI*u);return v.add(V(sign*Math.cos(a)*w,sign*Math.sin(a)*w,w*.4*Math.sin(a)));},
            u=>.060*Math.sin(Math.PI*u)**.66,t,drain*.23,smooth(.68,1.,progress),.4*sign);
        }
      }
      const ring=orbRings[j],ra=t-g.arrival;ring.o.visible=ra>=0&&ra<.32;
      if(ring.o.visible){let v=dir(data[j],g.a+1.2);v.y=.24;v.normalize();ring.o.quaternion.setFromUnitVectors(V(0,0,1),v);
        ring.o.position.copy(c).addScaledVector(v,.08);ring.o.scale.setScalar(R*(1.04+.94*ease(ra/.32)));ring.m.uniforms.opacity.value=.66*(1.-smooth(0,.32,ra));ring.m.uniforms.clock.value=t;}
    }
    lightCandidates.sort((a,b)=>b.w-a.w);for(let i=0;i<soulLights.length;i++){soulLights[i].position.copy(lightCandidates[i].p);soulLights[i].intensity=lightCandidates[i].w*2.3;}
    pn=0;
    // Helical heat motes circling and shedding from the furnace.
    for(let i=0;i<120;i++){
      const d=data[i],period=.48+d.v*.83,age=((t+.01+d.u*period)%period+period)%period,life=age/period;
      if(!alive)continue;
      const start=t-age;if(start<0||start>6.18)continue;
      const startC=sphereCenter(start),startR=sphereRadius(start),a=d.a+start*.9+life*(.85+d.s*.85),v=dir(d,a);
      const p=startC.clone().addScaledVector(v,startR*(1.0+life*.9)+life*(.13+d.r*.28)).add(V(0,life*life*(.37+d.s*.72),0));
      const f=Math.sin(Math.PI*life)**.55;
      part(p,(.040+d.r*.085)*(1.-life*.43),f*(.42+.39*d.s)*fadeOut,warm(d.u));
    }
    // Charging sparks converge into the caster's palm, then the heat wakes the floor vortex.
    for(let i=0;i<40;i++){const d=data[100+i],q=clamp((t-.02)/.32),a=d.a+t*10,dv=dir(d,a);if(t>.40)continue;
      const pos=handAt(t).addScaledVector(dv,(.52+d.r*.30)*(1.-ease(q))+.055);
      part(pos,.035+d.r*.065,smooth(.02,.12,t)*(1.-smooth(.26,.40,t))*.72,warm(d.v));}
    for(let i=0;i<44;i++){const d=data[250+i],period=.8+d.v*.8,q=(t/period+d.u)%1,a=d.a+q*.6;const r=mix(4.1,.8,q);const pos=V(Math.cos(a)*r,.045+.43*q*q,Math.sin(a)*r);
      part(pos,.029+d.r*.059,groundOn*Math.sin(q*Math.PI)**.8*.19,warm(.32),1);}
    // Incandescent comet fragments: true release path echoes and asymmetric sparks.
    for(let i=120;i<190;i++){
      const d=data[i],birth=.23+d.u*.99,age=t-birth,life=.37+d.v*.55;
      if(age<0||age>life)continue;
      const p=flarePath(birth).addScaledVector(dir(d,d.a),age*(.32+d.r*.63)).add(V(0,age*.62,age*.26));
      part(p,(.041+d.r*.071)*(1.-age/life*.64),.92*(1.-smooth(0,life,age)),warm(d.v));
    }
    for(const g of ghostList){
      const p=soulProgress(g,t),vis=smooth(g.start+.08,g.start+.30,t)*(1.-smooth(g.arrival+.02,g.arrival+.35,t));
      for(let i=0;i<24;i++){
        const d=data[190+g.k*24+i],q=p*(d.u*.95+.02)+.035*Math.sin(t*5+d.a);
        if(t<g.start||t>g.arrival+.35)continue;
        const pp=clamp(q+(t>g.arrival?smooth(g.arrival,g.arrival+.35,t)*.6:0));
        const pos=soulPath(g,pp,t,c).addScaledVector(dir(d,d.a+t*2+d.u*4),(.07+d.r*.16)*Math.sin(Math.PI*pp));
        part(pos,.035+d.v*.066,vis*(.45+.33*Math.sin(t*9+d.a)**2),soulColor(d.r),1);
      }
      // Convergence flash made from small hot and blue radial chips—one discrete response per victim.
      for(let i=0;i<26;i++){
        const d=data[334+i],age=t-g.arrival,life=.20+d.v*.43;if(age<0||age>life)continue;
        const q=age/life,a=d.a+g.a*1.7;
        const pos=sphereCenter(g.arrival).addScaledVector(dir(d,a),sphereRadius(g.arrival)*(.71+.90*q)+q*(.3+d.r*.44)).add(V(0,q*.22,0));
        part(pos,.059+d.r*.13,.94*(1.-q)**.8,i%3===0?soulColor(d.r):warm(d.v));
      }
    }
    // Extinction: fast collapse, then cinders that drift with inertia and cooling.
    for(let i=0;i<155;i++){
      const d=data[357+i],birth=5.98+d.u*.34,age=t-birth,life=.64+d.v*.75;
      if(age<0||age>life)continue;const q=age/life;
      const a=d.a+q*.9,v=dir(d,a),p=sphereCenter(birth).addScaledVector(v,sphereRadius(birth)*(1.+d.r*.4)+age*(.36+d.s*1.24));
      p.y+=age*(.40+d.s*.65)-age*age*(.6+d.r*.9);
      part(p,(.065+d.r*.14)*(1.-q*.58),(.64+.36*d.s)*(1.-q)**1.05,warm(1.-q));
      if(i%5===0)part(p,.22+d.v*.18,.15*(1.-q),warm(.15),0);
    }
    for(let i=0;i<extinguishThreads.length;i++){
      const d=data[400+i],birth=6.04+d.u*.22,age=t-birth,life=.49+d.v*.63,rib=extinguishThreads[i];
      const path=u=>{const a0=Math.max(0,age-.11*(1.-u)),q=a0/life,p=sphereCenter(birth).addScaledVector(dir(d,d.a+q*.8),sphereRadius(birth)*(1.+d.r*.4)+a0*(.50+d.s*1.37));p.y+=a0*(.4+d.s*.65)-a0*a0*(.6+d.r*.9);return p;};
      rib.draw(path,u=>(.012+.014*d.r)*Math.sin(Math.PI*u)**.6,t,age>=0&&age<life?.86*(1.-age/life):0);
    }
    pointGeo.setDrawRange(0,pn);for(const name of ['position','col','parameter'])pointGeo.attributes[name].needsUpdate=true;
  }
  return {update};
}

