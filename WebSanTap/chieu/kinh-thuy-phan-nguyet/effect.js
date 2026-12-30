export const meta={ id:'kinh-thuy-phan-nguyet', ten:'Kính Thuỷ · Phản Nguyệt', nguoi:'Giang Tịch Dao',he:'Thuỷ',loai:'Chiêu phản kích',giay:3.6,tha:1.48,bo:'don',camera:{pos:[4.65,4.85,14.45],look:[-.05,1.14,3.18],fov:37},moTa:'Nàng đưa cho nhát chém một mặt hồ; lưỡi trăng bước ra từ bóng địch trong nước.',nhip:[[0,'Áp sát'],[.60,'Giọt'],[.67,'Soi'],[.80,'Lõm'],[.85,'Lặng'],[1.05,'Trả'],[1.20,'Vỡ'],[1.33,'Chảy'],[2.3,'Trăng liền']]};
export function createEffect({THREE:T,scene,camera,caster,enemies,seed,rng}){
 const rnd=rng(seed),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),UP=V(0,1,0),TAU=2*Math.PI;
 const sat=x=>Math.max(0,Math.min(1,x)),mix=(a,b,x)=>a+(b-a)*x,S=(a,b,t)=>{let x=sat((t-a)/(b-a));return x*x*(3-2*x)},W=(a,b,c,d,t)=>S(a,b,t)*(1-S(c,d,t)),G=(t,c,s)=>Math.exp(-((t-c)**2)/(s*s)),sin=Math.sin,cos=Math.cos;
 const C = caster.root.position.clone(),enemy=enemies[0],initial=enemy.root.position.clone(),F=V(.55,0,-.835).normalize(),X=V(F.z,0,-F.x),O=C.clone().addScaledVector(F,1.34).addScaledVector(X,-.28);O.y=1.55;
 const k=V(),k2=V(), k3=V(),at=(x,y,z,out=V())=>out.copy(O).addScaledVector(X,x).addScaledVector(UP,y).addScaledVector(F,z);
 const E=new T.Group();scene.add(E);E.position.copy(O);E.rotation.y=Math.atan2(F.x,F.z);
 function obj(geom,mat,parent=E){let m=new T.Mesh(geom,mat);m.frustumCulled=false;parent.add(m);return m}
 // Physical cues, not an emissive coat: thin-film absorption, reflected horizon,
 // view-dependent grazing highlights, specular crests and an independently moving figure in the water.
 const shaderEnd=`
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 `;
 const waterVS=`
 varying vec3 vW,vN,vPos; varying vec2 vUv;
 void main(){vPos=position;vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;
 vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`;
 const optics=`
 uniform float tm,kind,opacity; varying vec3 vW,vN,vPos; varying vec2 vUv;
 float ga(float x,float w){return exp(-x*x/(w*w));}
 float sky(vec3 r){
   float skyBand=smoothstep(-.14,.35,r.y)*(.24+.15*r.y);
   float window=pow(max(0.,dot(r,normalize(vec3(-.68,.63,.38)))),10.);
   float longWindow=pow(max(0.,dot(r,normalize(vec3(.48,.72,-.51)))),17.);
   return skyBand+1.45*window+1.25*longWindow;
 }
 void main(){
    vec3 N=normalize(vN),V=normalize(cameraPosition-vW);if(dot(N,V)<0.)N=-N;
    vec2 q=vPos.xy/1.375;float t=tm;float ang=atan(q.y,q.x),r=length(q);float a=vUv.x,sect=vUv.y;
    vec2 uvw=kind<.5?q:vec2(a*1.9,sect*1.7);
    float phase=10.*uvw.x+6.*uvw.y+1.5*sin(4.*uvw.y-2.1*t)+.7*sin(5.*uvw.x+.62*t)-1.3*t;
    float f=sin(phase)+.41*sin(phase*1.91+3.*uvw.y+t*.3)+.16*sin(phase*3.28-t*.81);
    float slope=cos(phase)+.32*cos(phase*1.9+3.*uvw.y+t*.3);
    N=normalize(N+vec3(.091*slope,.072*sin(phase*1.3+t*.8),.049*f));
    float facing=max(0.,dot(N,V)),fr=.035+.965*pow(1.-facing,3.1),env=sky(reflect(-V,N)),spec=pow(max(0.,dot(reflect(-V,N),normalize(vec3(-.48,.82,.38)))),42.);
    vec3 ink=vec3(.004,.031,.144),blue=vec3(.023,.205,.695),day=vec3(.72,.875,1.);
    float th=.30+.24*f+.15*(1.-facing),line=ga(f-.37,.125)*.35+ga(f+.67,.075)*.23;
    vec3 col=mix(ink,blue,clamp(th+.21*env,.04,.94));col+=vec3(.066,.110,.130)*env;
    col=mix(col,day,clamp(.25*fr+.25*env*fr+.12*line+.51*spec,0.,.88));
    float alpha=.31+.29*fr+.13*line+.092*env;
    if(kind<.5){
      float radius=sin(vUv.y*3.14159265);
      vec2 delta=q-vec2(.09,.07);float d=length(delta),dip=smoothstep(.785,.809,t)*(1.-smoothstep(.838,.953,t)),slide=atan(delta.y,delta.x);d+=.012*d*sin(5.*slide-2.*t);float wave=clamp((t-.80)*4.9,0.,1.9);
      float excited=smoothstep(.789,.819,t)*(1.-smoothstep(.89,1.035,t)),rip=0.;
      for(int i=0;i<3;i++){float center=wave-float(i)*.115;
       rip+=ga(d-center,.021)*smoothstep(.0,.08,center);}
      rip*=excited;float dentLip=dip*ga(d-.34,.125)*(.45+.55*cos(slide+1.03));col=mix(col,vec3(.46,.66,.79),.42*dentLip);
      float rim=smoothstep(.93,.995,radius),rag=.55+.45*sin(3.*ang-3.*t+.94*sin(6.*ang));
      float wetLip=ga(radius-.971,.015)*(.40+.60*rag);
      float wake=ga(radius-(.73+.046*sin(ang*3.-t*4.)),.023)*(.30+.70*max(0.,sin(ang*2.+t)));
      col=mix(col,day,clamp(.69*wetLip+.58*rip+.23*rim*rag+.10*wake,0.,.84));
      alpha+=.21*rim+.25*rip+.08*wake;
      float draining=smoothstep(1.25,1.81,t),restX=cos(vUv.x*6.2831853)*radius,restY=sin(vUv.x*6.2831853)*radius;
      float streak=.5+.5*sin(18.*restX+1.3*sin(restY*4.+t*3.));
      float torn=1.-draining*smoothstep(.23,.64,streak);alpha*=torn*(.89+.11*rag);
      col=mix(col,day,draining*.26*(1.-streak));float leave=smoothstep(1.028,1.084,t)*(1.-smoothstep(1.13,1.251,t));
      float bow=sqrt(max(0.,1.-q.y*q.y)),seam=ga(q.x-(.57*bow-.43),.045)*smoothstep(0.,.35,bow);col=mix(col,day,seam*leave*.36);alpha*=1.-.28*leave*seam;
    }else if(kind<1.5){
      float thick=pow(max(0.,sin(a*3.14159)),.9),lip=ga(sect-.50,.054)+ga(min(sect,1.-sect),.048);
      float spine=ga(sin(sect*6.283+.88*sin(a*6.-2.*t)),.12)*thick;
      col=mix(col,day,min(.88,.80*lip+.23*spine+.08*line));alpha+=.22+.31*lip;
    }else if(kind<2.5){
      float ropes=ga(sin(vUv.y*13.+2.*sin(8.*a-t*5.)),.15);
      alpha=.24+.25*fr+.21*ropes;col=mix(col,day,.27*ropes);
    }else if(kind>4.5){
       float filament=ga(sin(sect*6.283+.4*sin(7.*a)),.19);
       col=mix(col,day,clamp(.47*filament+.28*fr+.35*spec,0.,.88));alpha=.69+.24*filament;
    }else if(kind>3.5){
       float fall=smoothstep(1.28,1.85,t),stripes=.5+.5*sin(32.*a+1.72*sin(16.*a+1.4*sect-t*.6));
       float tears=smoothstep(.06,.84,sect)*smoothstep(.30,.77,stripes)*(.58+.38*fall);
       float rimAmt=(ga(a,.011)+ga(1.-a,.011)+ga(1.-sect,.031)*(.30+.70*(1.-stripes)));
       alpha=(.30+.38*fr+.1*line+.3*rimAmt)*(1.-tears);
       col=mix(col,day,clamp(.33*rimAmt+.24*spec+.14*(1.-stripes)*fr,0.,.82));
    }else{
      float foam=ga(sect-.5,.068)*(.68+.32*sin(a*67.+t*8.));
      col=mix(col,day,min(.92,.82*foam+.19*spec));alpha+=foam*.39+.065;float turn=smoothstep(1.33,1.61,t),trough=.5-.5*sin(a*56.5487+.8*sin(a*18.85));float holes=smoothstep(.25,.72,trough)*turn*(.44+.54*sin(3.14159*sect));alpha*=1.-.96*holes;
    }
    gl_FragColor=vec4(col,clamp(alpha,0.,.96)*opacity);
    ${shaderEnd}

 }`;
 const mWater=(kind)=>{let m=new T.ShaderMaterial({vertexShader:waterVS,fragmentShader:optics,uniforms:{tm:{value:0},kind:{value:kind},opacity:{value:1}},transparent:true,depthWrite:false,side:T.DoubleSide});m.forceSinglePass=true;return m};
 const matMirror=mWater(0),matCres=mWater(1),matBridge=mWater(2),matCrown=mWater(3);

 matMirror.side=T.FrontSide;matCres.side=T.FrontSide;
 // Immutable parameter grids. Shape and tangent derivatives are evaluated on the GPU, so the
 // CPU never rebuilds thousands of water vertices or relights their normals every game frame.
 function waterGrid(nx,ny,mat,shape,instances=null){
   const pos=[],uv=[],idx=[];
   for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){pos.push(i/nx,j/ny,0);uv.push(i/nx,j/ny);if(i<nx&&j<ny){let a=j*(nx+1)+i,b=a+nx+1;idx.push(a,b,a+1,b,b+1,a+1);}}
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);
   mat.vertexShader=`varying vec3 vW,vN,vPos;varying vec2 vUv;uniform float tm;
    const float TAU=6.28318530718,PI_=3.14159265359;
    float win(float a,float b,float c,float d,float t){return smoothstep(a,b,t)*(1.-smoothstep(c,d,t));}
    ${shape}
    void main(){
      float u=uv.x,v=uv.y,t=tm;vec3 p=shape(u,v,t);
      // Evaluate the derivative a fraction inside each seam to avoid a singular cross product at the poles.
      float uu=clamp(u,.0015,.9985),vv=clamp(v,.0015,.9985);vec3 c=shape(uu,vv,t);
      vec3 du=shape(uu+.00085,vv,t)-c,dv=shape(uu,vv+.00085,t)-c;
      vec3 n=cross(dv,du);n=dot(n,n)<1.e-19?vec3(0.,0.,1.):normalize(n);
      vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vPos=p;vN=normalize(mat3(modelMatrix)*n);vUv=uv;gl_Position=projectionMatrix*viewMatrix*w;
    }`;
   let m;if(instances){geo.setAttribute('lobeData',new T.InstancedBufferAttribute(new Float32Array(instances),2));m=new T.InstancedMesh(geo,mat,instances.length/2);E.add(m);m.frustumCulled=false;}else m=obj(geo,mat);return {m,draw(t,on){m.visible=on;}};
 }
 const mirror=waterGrid(66,42,matMirror,`
 vec3 shape(float u,float v,float t){
   float a=u*TAU,b=v*PI_,r=sin(b),growth=smoothstep(.665,.78,t),fall=smoothstep(1.28,1.90,t),rad=1.375*growth;
   float x=cos(a)*r,y=sin(a)*r,hit=win(.785,.809,.838,.953,t),dr=length(vec2(x-.09,y-.07)),d=dr-(t-.795)*6.7;
   float wave=exp(-5.8*abs(d))*sin(d*20.)*win(.795,.82,.88,1.01,t);
   float wr=.029*sin(3.*a+3.2*t)+.019*sin(6.*a-4.8*t)+.007*sin(11.*a+3.*t),edge=.037*r*r*sin(3.*a+2.*t);
   float end=sin(PI_*fall),lip=(r-.959);
   return vec3(rad*x*(1.+wr)*(1.-.25*fall),rad*y*(1.+wr)*(1.-.94*fall)-1.48*fall-.24*sin(9.*x+.63*sin(7.*y))*end,
     rad*(.036+.17*(.72+.28*sin(3.*a+.7))*exp(-lip*lip/.0013))*cos(b)+edge+.034*sin(8.*x+5.*y-4.*t)*r-.50*hit*exp(-dr*dr*3.6)+.095*wave+.070*sin(14.*x-4.*fall)*end);
 }`);
 const arc=waterGrid(52,14,matCres,`
 vec3 shape(float u,float v,float t){float a=mix(-1.54,1.54,u),n=v*TAU,c=cos(a),s=sin(a),age=smoothstep(1.045,1.208,t),grow=smoothstep(1.04,1.107,t)*(1.-smoothstep(1.215,1.34,t));
   float th=pow(max(0.,sin(u*PI_)),1.04),x=1.17*c-.46-.49*th*(1.-cos(n))*.5,y=1.26*s+.15*x,z=.28*c+.112*th*sin(n);
   return vec3((x-.16*y)*grow-.30-.39*age,(y+.16*x)*grow-.05,.04+1.83*age+(z-.30*x)*grow);
 }`);
 const bridge=waterGrid(40,12,matBridge,`
 vec3 shape(float u,float v,float t){
   float age=smoothstep(1.045,1.208,t),a=TAU*v,reach=.05+1.86*age;
   float hi=.07+.37*pow(1.-u,1.8)+.105*u,fold=.07*sin(7.*u-3.*age);
   float yy=hi*sin(a)+.115*sin(3.9*u)*age;
   vec3 p=vec3(-.21+(.11-.19*age)*u+.062*cos(a)*(.85+.63*sin(PI_*u))+.31*yy,
      -.025+yy+(u*u)*.075,u*reach+.014*cos(4.*a)+fold*yy);
   return p;
 }`);
 const crown=waterGrid(128,14,matCrown,`
 vec3 shape(float u,float v,float t){
   float a=u*TAU,st=.012*(.5+.5*sin(3.*a+.9)),lag=.033*(.5+.5*cos(4.*a-.6)),s=smoothstep(1.195+st,1.32+st,t),e=smoothstep(1.33+lag,1.69+lag,t),th=.5+.5*cos(v*TAU),h=1.-th;
   float peaks=pow(.5+.5*sin(9.*a+.8*sin(3.*a)),1.72),r=(.35+s*(.57+.52*h*h)+e*.45)*(.94+.06*sin(3.*a+1.1))+.041*sin(v*TAU);
   return vec3(-.53+r*cos(a),-.50+h*s*(.28+.67*peaks)*(.83+.27*sin(4.*a+.6)+.14*cos(2.*a-.92))*(1.-.78*e)-.97*e,1.85+r*sin(a)+.019*th);
 }`);
 // Miniature articulated reflection. It has real 3-D joints; it is clipped and warped inside
 // membrane coordinates instead of showing a camera-facing picture of an enemy.
 const ghostMat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{tm:{value:0},power:{value:0}},vertexShader:`
 varying vec3 loc,nrm,wp;
 void main(){vec4 p=instanceMatrix*vec4(position,1.);loc=p.xyz;wp=(modelMatrix*p).xyz;
 vec3 s2=vec3(dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz),dot(instanceMatrix[1].xyz,instanceMatrix[1].xyz),dot(instanceMatrix[2].xyz,instanceMatrix[2].xyz));
 nrm=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*(normal/max(s2,vec3(.00001))));gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
 fragmentShader:`varying vec3 loc,nrm,wp;uniform float power,tm;void main(){float edge=length(loc.xy)/1.375;
 float mask=(1.-smoothstep(.88,.985,edge/max(.002,smoothstep(.665,.780,tm))))*power;if(mask<.004)discard;
 vec3 N=normalize(nrm),viewDir=normalize(cameraPosition-wp);float facing=abs(dot(N,viewDir)),soft=max(0.,dot(N,normalize(vec3(-.56,.68,.43))));
 float fr=pow(1.-facing,3.);vec3 c=mix(vec3(.001,.006,.022),vec3(.008,.040,.108),.19+.81*soft);
 c+=vec3(.012,.053,.091)*fr*(.56+.44*sin(7.*loc.y+tm*2.));
 float band=.5+.5*sin(loc.y*13.+.9*sin(6.*loc.x-tm*2.)-tm*4.);c*=.75+.25*band;c+=vec3(.010,.020,.028)*pow(band,9.)*(.25+.75*fr);gl_FragColor=vec4(c,mask*(.73+.18*soft));${shaderEnd}}`});
 const shadeRig=new T.InstancedMesh(new T.SphereGeometry(1,16,11),ghostMat,23);E.add(shadeRig);shadeRig.frustumCulled=false;shadeRig.renderOrder=-1;shadeRig.instanceMatrix.setUsage(T.DynamicDrawUsage);
 const part=new T.Object3D(),A=V(),B=V(),rDelta=V(),rQ=new T.Quaternion(),Z=V(0,0,1);
 function reflected(t){
   let power=W(.71,.778,1.105,1.39,t),hit=W(.785,.809,.838,.953,t);
   shadeRig.visible=power>.001;ghostMat.uniforms.tm.value=t;ghostMat.uniforms.power.value=power;if(!shadeRig.visible)return;
   let g=sat(S(.862,.971,t)-.96*S(.985,1.076,t)),swing=-.38+1.70*g;
   let n=0;
   function depth(x,y){return -.015-.50*hit*Math.exp(-3.6*((x/1.375-.09)**2+(y/1.375-.07)**2))+.026*sin(7*y+2.*t);}
   function ell(x,y,z,rx,ry,rz,q=null){part.position.set(x,y,z+depth(x,y));q?part.quaternion.copy(q):part.quaternion.identity();part.scale.set(rx,ry,rz);part.updateMatrix();shadeRig.setMatrixAt(n++,part.matrix);}
   function bone(x1,y1,z1,x2,y2,z2,r,flat=.78){A.set(x1,y1,z1);B.set(x2,y2,z2);rDelta.subVectors(B,A);let l=rDelta.length();rQ.setFromUnitVectors(UP,rDelta.normalize());ell((x1+x2)/2,(y1+y2)/2,(z1+z2)/2,r,l*.50+r*.36,r*flat,rQ);}
   ell(.082,.71,-.02,.145,.182,.092);ell(.070,.52,0,.072,.102,.050);
   ell(.050,.31,.007,.228,.285,.109);ell(.04,.074,0,.112,.129,.073);ell(.025,-.109,0,.174,.173,.096);
   // Uneven weight shift and a free shoulder give the little reflection a separate intention.
   const sx=.226,sy=.455,ex=sx+.224*cos(swing)-.037*sin(swing),ey=sy+.224*sin(swing)+.037*cos(swing);
   const wx=ex+.137*cos(swing)-.156*sin(swing),wy=ey+.137*sin(swing)+.156*cos(swing);
   ell(sx,sy,0,.080,.081,.061);bone(sx,sy,0,ex,ey,.025,.067);bone(ex,ey,.025,wx,wy,.045,.055);ell(wx,wy,.048,.058,.061,.048);
   bone(wx,wy,.049,wx+.40*cos(swing+.26),wy+.40*sin(swing+.26),.058,.026,.54);
   ell(-.138,.444,0,.068,.068,.050);bone(-.138,.444,0,-.274,.190,.02,.059);bone(-.274,.19,.02,-.204,.007,.008,.052);
   for(const d of [-1,1]){let hip=.025+d*.093,kx=.015+d*.161+.028*g,fx=.010+d*.21;
     bone(hip,-.18,0,kx,-.48,.025,.080);ell(kx,-.48,.024,.065,.064,.050);
     bone(kx,-.48,.025,fx,-.82,-.014,.057);ell(fx,-.835,.017,.069,.042,.074);
   }
   shadeRig.count=n;shadeRig.instanceMatrix.needsUpdate=true;
 }

 const dmat=new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:`
 varying vec3 n,w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*p;}`,fragmentShader:`
 varying vec3 n,w;void main(){vec3 N=normalize(n),V=normalize(cameraPosition-w),R=reflect(-V,N);
 float fres=pow(1.-abs(dot(N,V)),2.),day=smoothstep(-.10,.68,R.y),point=pow(max(0.,dot(R,normalize(vec3(-.43,.8,.41)))),15.);
 vec3 col=mix(vec3(.010,.050,.12),vec3(.17,.47,.70),day);col=mix(col,vec3(.81,.93,1.),min(.95,.50*fres+.84*point));
 gl_FragColor=vec4(col,.76+.21*fres);${shaderEnd}}`}),drop=obj(new T.SphereGeometry(1,16,12),dmat);
 const GTVertex=`varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
 const wetMat=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,vertexShader:GTVertex,uniforms:{tm:{value:0}},fragmentShader:`
 varying vec2 v;uniform float tm;
 float hump(float x,float w){return exp(-x*x/(w*w));}
 void main(){float a=atan(v.y,v.x),r=length(v);float t=tm;
    float dry=smoothstep(2.88,3.40,t);float shore=.87-.13*dry*(1.2+.8*sin(5.*a+1.))+.038*sin(3.*a+1.2)+.032*sin(7.*a-2.1)+.019*sin(11.*a+.5)+.010*sin(17.*a+1.8);
    float rim=hump(r-shore+.016,.011),mask=1.-smoothstep(shore-.012,shore+.007,r);
    vec2 pos=v-vec2(-.12,-.05);float w=sin(12.*pos.y+.9*sin(pos.x*7.-.4*t)+t*5.)+.42*sin(24.*pos.y-4.*t);
    // Only the puddle reflection: softly warp its analytic lunar silhouette with
    // broad travelling water ripples; rippled image coheres over the original time window.
    float rag=(1.-smoothstep(1.91,2.82,t));
    float broad=sin(9.*pos.y+1.3*sin(pos.x*5.4-.32*t)+t*3.8);
    float fine=sin(17.*pos.y-5.4*pos.x+t*4.2);
    vec2 moon=pos+vec2((.040*rag+.012)*broad+.012*rag*fine+.010*w,
      (.022*rag+.009)*sin(pos.x*8.1-pos.y*5.2-t*3.1)+.012*w);
    moon*=mat2(.94,-.34,.34,.94);
    float mr=length(moon*vec2(.90,1.27));
    float disk=1.-smoothstep(.354,.452,mr);
    float shade=smoothstep(.255,.397,length((moon-vec2(.14,.112))*vec2(.94,1.22)));
    float brokenLight=1.-rag*.34*(.5+.5*sin(13.*pos.y+t*4.7+.8*broad));
    float image=disk*shade*(.75+.25*cos(2.*moon.y))*brokenLight;
    float wave=0.;for(int i=0;i<5;i++){
      float fi=float(i),clock=t-1.43-fi*.14;if(clock>0.){
       vec2 ctr=vec2(sin(3.2*fi+.26)*.32,cos(6.2*fi+.13)*.23);float rr=length((v-ctr)*vec2(1.,.89)),rring=clock*(.91+.08*fi);
       wave+=hump(rr-rring,.011+.007*clock)*exp(-clock*2.4)*smoothstep(0.,.055,clock);
      }
    }
    vec3 ink=vec3(.004,.017,.040),body=vec3(.021,.071,.147);
    float silk=.5+.5*sin(v.y*9.+1.7*sin(v.x*3.)+.32*w);
    vec3 col=mix(ink,body,silk*.87)+vec3(.15,.27,.42)*(rim*.68+.50*wave);
    // Half the original reflected energy; a cool, pearl-blue body rather than a white decal.
    vec3 lunar=mix(vec3(.18,.30,.44),vec3(.33,.50,.67),.37+.34*silk+.17*(.5+.5*broad));
    float reflection=.50*image*(.68+.13*silk+.10*sin(pos.y*16.+.5*w));
    col=mix(col,lunar,reflection);float age=smoothstep(1.28,1.71,t)*(1.-smoothstep(2.88,3.43,t));
    gl_FragColor=vec4(col,mask*age*(.62+.115*image+.09*rim));${shaderEnd}}`});
 // The membrane yields under its own weight. A torn curtain replaces it (not merely an alpha fade).
 const curtainMat=mWater(4);const curtain=waterGrid(58,22,curtainMat,`
 vec3 shape(float u,float v,float t){float x=(u-.5)*2.54,top=(.17+1.02*sqrt(max(0.,1.-(x/1.29)*(x/1.29))))*(1.-.20*smoothstep(1.31,1.68,t));
   float pr=smoothstep(1.31+.06*(.5+.5*sin(6.*x)),1.88,t);top=mix(top,-1.48,pr);
   float ext=(.13+2.52*smoothstep(1.32+.055*sin(x*11.),1.64,t))*(.73+.27*(.5+.5*sin(x*9.4+1.7)));
   float by=max(-1.515,top-ext),y=mix(top,by,v);
   return vec3(x*(1.-.49*pr)+.028*v*sin(5.*x+5.4*t),y,.045+.08*sin(10.*x-1.58*v+2.*t)+.075*sin(15.*x+3.*v-t)*v+.32*v*v*smoothstep(1.47,1.68,t));
 }`);
 const crestMat=mWater(5),lobes=[];
 for(let i=0;i<9;i++){let a=(Math.PI/2+TAU*i)/9;for(let j=0;j<4;j++)a-=(9*a+.8*sin(3*a)-Math.PI/2-TAU*i)/(9+2.4*cos(3*a));lobes.push(a,.5+.5*sin(i*19.3+1.4));}
 const tips=waterGrid(13,8,crestMat,`
 attribute vec2 lobeData;
 vec3 shape(float u,float v,float t){float ar=lobeData.x,q=lobeData.y;
  float st=.012*(.5+.5*sin(3.*ar+.9)),lag=.033*(.5+.5*cos(4.*ar-.6)),s=smoothstep(1.195+st,1.32+st,t),e=smoothstep(1.33+lag,1.69+lag,t),life=win(1.237,1.338,1.43+.035*q,1.575+.035*q,t);
  float a=ar+(.15+.13*q)*u*life,dr=.29*u*u*(.65+q)*life,rr=(.35+s*1.09+e*.45)*(.94+.06*sin(3.*ar+1.1));
  float yy=-.50+s*.95*(.83+.27*sin(4.*ar+.6)+.14*cos(2.*ar-.92))*(1.-.78*e)-.97*e;
  float neck=(.035+.016*q)*(.97-.83*u+.29*pow(u,6.))*life,n=TAU*v;
  return vec3(-.53+(rr+dr)*cos(a)+neck*cos(n),yy+(.16+.23*q)*sin(u*1.72)*life+neck*.3*sin(n),1.85+(rr+dr)*sin(a)+neck*sin(n));
 }`,lobes);
 // A dim refracted pool of light under both water forms; tile lines remain visible.
 const causticMat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:GTVertex,
 uniforms:{tm:{value:0},power:{value:0}},fragmentShader:`
 varying vec2 v;uniform float tm,power;
 void main(){vec2 p=v*vec2(2.8,2.2);p+=.32*vec2(sin(p.y*1.9+tm*2.3),cos(p.x*1.4-tm*2.1));
 float x=sin(2.6*p.x+.88*sin(2.9*p.y+tm))+sin(2.3*p.y+.56*p.x-tm*1.2);
 float net=.61*exp(-13.*abs(x))+.24*exp(-6.*abs(x))+.43*exp(-13.*abs(sin(6.1*p.y-p.x+tm)+.82*cos(4.8*p.x+.63*p.y+tm*.9)));float a=exp(-3.1*dot(v,v))*(1.-smoothstep(.62,1.,length(v)));
 gl_FragColor=vec4(.12,.31,.54,net*a*power);${shaderEnd}}`});
 const caustics=obj(new T.PlaneGeometry(2,2),causticMat);caustics.rotation.x=-Math.PI/2;caustics.renderOrder=-2;caustics.position.set(-.28,-O.y+.014,.76);caustics.scale.set(2.1,2.07,1);

 const splashLight=new T.PointLight(0x83c3f4,0,7.3,2),softLight=new T.PointLight(0x6c9ed8,0,5.5,2);E.add(splashLight,softLight);
 splashLight.position.set(-.53,-.65,1.85);softLight.position.set(-.22,.1,-.62);
 // Keep the common arena's lights and camera untouched. The meniscus dims, its real light
 // ebbs, and its soft local shadow lodges briefly on the floor; there is no screen overlay.
 const dark=obj(new T.PlaneGeometry(2,2),new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:GTVertex,uniforms:{power:{value:0}},fragmentShader:`
 varying vec2 v;uniform float power;void main(){float a=exp(-2.4*dot(v,v))*(1.-smoothstep(.66,1.,length(v)));gl_FragColor=vec4(.004,.008,.016,a*power);${shaderEnd}}`}));
 dark.rotation.x=-Math.PI/2;dark.position.set(-.4,-O.y+.009,1.1);dark.scale.set(5.65,5.17,1);dark.renderOrder=-3;
 const beadCount=112;
 const beads=new T.InstancedMesh(new T.SphereGeometry(1,10,7),new T.ShaderMaterial({
 transparent:true,depthWrite:false,vertexShader:`varying vec3 n,w;void main(){vec4 pt=modelMatrix*instanceMatrix*vec4(position,1.);w=pt.xyz;
 n=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*(normal/max(vec3(.000001),vec3(dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz),dot(instanceMatrix[1].xyz,instanceMatrix[1].xyz),dot(instanceMatrix[2].xyz,instanceMatrix[2].xyz)))));gl_Position=projectionMatrix*viewMatrix*pt;}`,
 fragmentShader:`varying vec3 n,w;void main(){vec3 N=normalize(n),V=normalize(cameraPosition-w),R=reflect(-V,N);float F=pow(1.-abs(dot(N,V)),2.);
 float sky=clamp(.5+.65*R.y,0.,1.),sun=pow(max(0.,dot(R,normalize(vec3(-.46,.80,.38)))),19.);
 vec3 col=mix(vec3(.008,.042,.123),vec3(.17,.44,.72),sky*sky);col=mix(col,vec3(.76,.90,1.),clamp(.31*F+.92*sun,0.,.92));
 gl_FragColor=vec4(col,.68+.20*sun+.12*F);${shaderEnd}}`}),beadCount);
 E.add(beads);beads.frustumCulled=false;beads.renderOrder=5;beads.instanceMatrix.setUsage(T.DynamicDrawUsage);
 const motes=Array.from({length:beadCount},(_,i)=>({a:rnd()*TAU,j:rnd(),k:rnd(),v:rnd(),s:rnd()})),proxy=new T.Object3D(),velocity=V(),bp=V();
 function spray(t){
  let alive=0;
  for(let i=0;i<motes.length;i++){
    let b=motes[i],r=.013+.061*b.s**3,stretch=1;
    if(i<72){
      // Fluid tears from nine irregular lobes, not a volume of uniformly spawned dots.
      let a=(i%9+.15+.23*(b.j-.5))*TAU/9,age=t-(1.225+.14*b.k),rad=.43+.46*b.j,vr=1.20+1.95*b.v,vy=1.17+2.70*b.k;
      if(age<0)continue;let h=1.37+(b.s-.24)*.29+vy*age-6.9*age*age;
      if(h<.024)continue;
      bp.set(-.53+(rad+age*vr)*cos(a),h-O.y,1.85+(rad+age*vr)*sin(a));velocity.set(cos(a)*vr,vy-13.8*age,sin(a)*vr);
      stretch=1.15+.21*velocity.length();r*=S(0,.049,age)*(.64+.36*S(.02,.16,age));
    }else if(i<98){
      let age=t-(1.28+.53*b.j);if(age<0)continue;
      let y=1.48+.71*b.k-1.25*age-7.6*age*age;if(y<.032)continue;
      bp.set((b.v-.50)*2.15+.026*sin(t*4.+b.a),y-O.y,.08+.075*sin(b.a));velocity.set(0,-1,0);stretch=2.1+.49*age;
      r=(.018+.038*b.s)*S(0,.06,age);
    }else{
      let age=t-(.675+.059*b.k),a=b.a;if(age<0||t>1.31)continue;
      let rr=1.375*S(.667,.78,t)*(1+.015*sin(3*a+4*t)+.012*sin(6*a-5*t));
      bp.set(rr*cos(a),rr*sin(a)-.13*S(.82,1.23,t),.012+.04*sin(3*a));
      velocity.set(-.17*sin(a),-1,0);stretch=1.2+.54*b.j;r=(.020+.028*b.k)*S(0,.055,age)*(1.-S(1.10,1.31,t));
    }
    if(r<.002)continue;proxy.position.copy(bp);proxy.quaternion.setFromUnitVectors(UP,velocity.normalize());proxy.scale.set(r,r*stretch,r);proxy.updateMatrix();beads.setMatrixAt(alive++,proxy.matrix);
  }
  beads.count=alive;beads.visible=alive>0;beads.instanceMatrix.needsUpdate=true;
 }

 const pool=obj(new T.PlaneGeometry(2,2),wetMat);pool.rotation.x=-Math.PI/2;pool.position.set(-.22,-O.y+.020,.74);pool.renderOrder=1;

 function weapon(hand,len){let g=new T.Group(),inv=new T.Quaternion(),wq=new T.Quaternion(),ws=V();hand.add(g);let steel=new T.MeshStandardMaterial({color:0x93b3c3,metalness:.82,roughness:.27}),leather=new T.MeshStandardMaterial({color:0x263846,roughness:.67});let geom=new T.BufferGeometry(),pp=[],ii=[];for(let j=0;j<=20;j++){let u=j/20,wide=(.62+.50*sin(Math.PI*u))*(1-S(.71,1,u));for(let i=0;i<4;i++){let a=i*Math.PI/2;pp.push(.94*u*u+wide*cos(a),u-.5,wide*sin(a));if(j<20){let n=j*4+i,b=j*4+(i+1)%4;ii.push(n,b,n+4,b,b+4,n+4)}}}geom.setAttribute('position',new T.Float32BufferAttribute(pp,3));geom.setIndex(ii);geom.computeVertexNormals();let blade=obj(geom,steel,g);blade.position.y=len*.56;blade.scale.set(.099,len,.029);let h=obj(new T.CylinderGeometry(.037,.041,.22,8),leather,g);let guard=obj(new T.SphereGeometry(1,12,8),steel,g);guard.scale.set(.125,.035,.050);guard.position.y=.1;
 return {g,blade,len,update(h,dir,fade=1){g.position.set(0,0,0);hand.getWorldQuaternion(inv).invert();g.quaternion.copy(inv).multiply(wq.setFromUnitVectors(UP,dir.normalize()));g.scale.setScalar(1/hand.getWorldScale(ws).x);blade.scale.y=len*fade;blade.position.y=.1+len*.5*fade;blade.visible=fade>.004;}};
 }
 const steelP=weapon(caster.j.tayP,1.02),steelT=weapon(caster.j.tayT,.98),enemySteel=weapon(enemy.j.tayP,1.38);
 function actors(t){
  const app=S(.015,.61,t),strike=S(.635,.8,t),reco=S(1.197,1.54,t),settle=1-S(1.5,2.18,t),run=sin(t*26)*W(0,.10,.52,.63,t);
  const destination=at(-.56,-O.y,1.84),end=destination.clone().addScaledVector(F,3.75);
  enemy.root.position.copy(initial).lerp(destination,app).lerp(end,reco).addScaledVector(F,-.78*W(.69,.803,.87,1.04,t));enemy.root.rotation.y=Math.atan2(-F.x,-F.z);
  enemy.pose({van:(-.7+.91*strike)*W(.41,.61,1.25,1.69,t),cui:-.14*app*settle-.24*W(1.2,1.31,1.43,1.64,t),y:.19*sin(Math.PI*reco),vaiP:[-.3-2.35*W(.36,.62,.65,.81,t)-1.35*W(.66,.8,1.13,1.53,t),.35,0],khuyuP:.18+.32*W(.40,.65,.67,.80,t),vaiT:[-.37-.32*app*settle,.33,0],duiP:-.38*run,duiT:.38*run,goiP:.47*Math.max(0,-run),goiT:.47*Math.max(0,run)});
  const lower=W(.669,.845,1.37,1.94,t),stance=W(.15,.60,1.33,2.15,t),release=W(1.02,1.18,1.35,1.87,t);
  caster.pose({van:-.24*stance-.32*release,nghieng:-.075*stance,cui:-.09*stance,cuiDau:.08*stance,vaiP:[-.33-1.05*stance+.81*lower-.25*release,.13+.18*stance+.19*lower,0],khuyuP:.34+.36*stance,vaiT:[-.27-.49*stance,.14+.62*stance,0],khuyuT:.38+.37*stance,duiP:-.06*stance,goiP:.16*stance,duiT:.1*stance});
  const hp=caster.worldHand('P'),ht=caster.worldHand('T'),eh=enemy.worldHand('P'),dir=at(-.17,.54,-.02).sub(hp);
  dir.normalize().lerp(k2.copy(F).multiplyScalar(.22).addScaledVector(X,-.84).addScaledVector(UP,-.31).normalize(),lower);steelP.update(hp,dir);steelT.update(ht,k.copy(F).multiplyScalar(.60).addScaledVector(X,.47).addScaledVector(UP,.35));
  const target=at(.1,.07,0),incoming=k2.copy(F).multiplyScalar(-.30).addScaledVector(UP,.92).lerp(k3.copy(target).sub(eh).normalize(),strike);
  enemySteel.update(eh,incoming,1-W(.765,.801,1.204,1.340,t));
  return hp.clone().addScaledVector(dir,1.11);
 }
 return {update(t){
  for(const mat of [matMirror,matCres,matBridge,matCrown,curtainMat,crestMat])mat.uniforms.tm.value=t;matMirror.uniforms.opacity.value=(1-.18*W(.86,.96,1.039,1.165,t))*(1-.56*S(1.04,1.19,t))*(1-S(1.39,1.73,t));matBridge.uniforms.opacity.value=1-S(1.17,1.235,t);matCrown.uniforms.opacity.value=1-S(1.41,1.78,t);const tip=actors(t),fall=S(.603,.67,t),inside=E.worldToLocal(tip);drop.visible=t>.59&&t<.694;drop.position.copy(inside).lerp(k.set(0,0,0),fall*fall);let sq=.105*W(.59,.605,.667,.694,t);drop.scale.set(sq,sq*(1+.92*fall),sq);
  mirror.draw(t,t>.665&&t<1.92);arc.draw(t,t>1.045&&t<1.34);bridge.draw(t,t>1.055&&t<1.235);crown.draw(t,t>1.197&&t<1.78);
  let s=(.18+.82*S(1.31,2.03,t))*(1.-.37*S(2.93,3.42,t));pool.visible=t>1.28&&t<3.43;pool.scale.set(1.85*s,1.72*s,1);
  let co=W(1.295,1.48,1.69,1.94,t);curtainMat.uniforms.opacity.value=co;curtain.draw(t,co>.002);
  crestMat.uniforms.opacity.value=W(1.225,1.31,1.47,1.61,t);tips.draw(t,crestMat.uniforms.opacity.value>.002);
  caustics.visible=t>.675&&t<2.78;causticMat.uniforms.tm.value=t;causticMat.uniforms.power.value=.21*W(.674,.78,.89,1.038,t)+.40*W(1.088,1.221,1.37,1.86,t)+.09*W(1.46,1.80,2.13,2.78,t);
  wetMat.uniforms.tm.value=t;spray(t);reflected(t);splashLight.intensity=6.8*G(t,1.218,.078)+1.1*W(1.28,1.49,1.81,2.49,t);softLight.intensity=1.74*W(.65,.77,.83,.945,t)+1.4*W(1.04,1.15,1.39,1.68,t);
  dark.visible=t>.866&&t<1.245;dark.material.uniforms.power.value=.44*W(.866,.98,1.161,1.245,t);

 },dispose(){let resources=new Set();E.traverse(o=>{if(o.geometry)resources.add(o.geometry);if(o.material)resources.add(o.material);});E.removeFromParent();for(const x of resources)x.dispose();enemy.root.position.copy(initial);enemy.pose();caster.pose();for(let w of [steelP,steelT,enemySteel]){w.g.removeFromParent();w.g.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})}}};
}
