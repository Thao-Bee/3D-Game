import * as THREE from './vendor/three.module.js';
import { createEffect } from './effect.js';
export const WIDTH=1280, HEIGHT=720, FPS=60, DURATION=7, FRAME_COUNT=FPS*DURATION, SEED=0x41c6ce57;
const cv=document.createElement('canvas'), gl=cv.getContext('webgl2',{alpha:false,antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});
if(!gl)throw Error('WebGL2 unavailable');
const renderer=new THREE.WebGLRenderer({canvas:cv,context:gl,antialias:true,alpha:false});
renderer.setPixelRatio(1);renderer.setSize(WIDTH,HEIGHT,false);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;document.body.appendChild(cv);
const scene=new THREE.Scene();scene.background=new THREE.Color(0x151820);scene.fog=new THREE.Fog(0x151820,21,48);
const camera=new THREE.PerspectiveCamera(39,WIDTH/HEIGHT,.1,90);camera.position.set(9.6,8.4,15.8);camera.lookAt(0,.85,0);
const ambient=new THREE.HemisphereLight(0xd8e6ff,0x25252b,1.45);scene.add(ambient);
const key=new THREE.DirectionalLight(0xfff0dd,2.35);key.position.set(-7,12,6);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-12,right:12,top:12,bottom:-12,near:.2,far:36});key.shadow.normalBias=.035;scene.add(key);
const fill=new THREE.DirectionalLight(0x9bb6e4,.45);fill.position.set(9,5,-5);scene.add(fill);
const mat=(color,metalness=.08,roughness=.7)=>new THREE.MeshStandardMaterial({color,metalness,roughness});
const floor=new THREE.Mesh(new THREE.PlaneGeometry(100,100),mat(0x343942,0,.86));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
const grid=new THREE.GridHelper(40,40,0x434a51,0x434a51);grid.position.y=.006;grid.material.transparent=true;grid.material.opacity=.24;scene.add(grid);
function mannequin(color,jointColor){
 const root=new THREE.Group(), body=new THREE.Group();root.add(body);
 const shell=mat(color,.12,.62),joint=mat(jointColor,.06,.72);
 const sphere=new THREE.SphereGeometry(1,20,14),cyl=new THREE.CapsuleGeometry(1,1,5,12);
 function ball(x,y,z,sx,sy,sz,m=shell,parent=body){const o=new THREE.Mesh(sphere,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
 function limb(a,b,r,m=shell,parent=body){const v1=new THREE.Vector3(...a),v2=new THREE.Vector3(...b),dir=v2.clone().sub(v1);const o=new THREE.Mesh(cyl,m);o.position.copy(v1.clone().add(v2).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.clone().normalize());o.scale.set(r,dir.length()/3,r);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
 ball(0,1.46,0,.29,.35,.17);ball(0,1.05,0,.24,.20,.15);limb([0,1.52,0],[0,1.88,0],.09,joint);ball(0,2.03,0,.165,.218,.155);ball(0,1.26,0,.11,.13,.11,joint);
 for(const s of [-1,1]){const ax=s*.28,ex=s*.40,wx=s*.43;ball(ax,1.59,0,.11,.11,.11,joint);limb([ax,1.58,0],[ex,1.30,.025],.083);ball(ex,1.30,.025,.075,.075,.075,joint);limb([ex,1.30,.025],[wx,1.03,.04],.071);ball(wx,1.01,.04,.075,.10,.07);const hx=s*.15,kx=s*.18,fx=s*.23;ball(hx,.97,0,.1,.1,.1,joint);limb([hx,.97,0],[kx,.52,0],.1);ball(kx,.52,0,.085,.085,.085,joint);limb([kx,.52,0],[fx,.13,0],.078);ball(fx,.085,.07,.11,.08,.19);}
 const chest=new THREE.Vector3(0,1.47,0),head=new THREE.Vector3(0,2.03,0);
 return {root,body,chest,head,worldChest:()=>root.localToWorld(chest.clone()),worldHead:()=>root.localToWorld(head.clone())};
}
const caster=mannequin(0x8b9ba5,0x46515c);caster.root.position.set(-.8,0,5.8);caster.root.rotation.y=Math.atan2(.8,-5.8);scene.add(caster.root);
const enemies=[];for(let i=0;i<6;i++){const a=(i+.32)*Math.PI/3, e=mannequin(0x787e8b,0x4e5360);e.root.position.set(3.45*Math.sin(a),0,3.45*Math.cos(a));e.root.rotation.y=a+Math.PI;scene.add(e.root);enemies.push(e);}
const origin=new THREE.Vector3(0,1.42,0);
function rng(seed=SEED){let x=seed>>>0;return()=>{x+=0x6d2b79f5;let t=x;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
const effect=createEffect({THREE,scene,renderer,camera,caster,enemies,origin,seed:SEED,rng,WIDTH,HEIGHT,FPS,DURATION,FRAME_COUNT});
let lastFrame=0;function renderFrame(f){lastFrame=Math.max(0,Math.min(FRAME_COUNT-1,Math.floor(f)));effect?.update?.(lastFrame/FPS,lastFrame);renderer.render(scene,camera);return lastFrame;}
const dbg=gl.getExtension('WEBGL_debug_renderer_info');
window.environmentInfo=()=>({three:THREE.REVISION,userAgent:navigator.userAgent,webgl:gl.getParameter(gl.VERSION),vendor:dbg?gl.getParameter(dbg.UNMASKED_VENDOR_WEBGL):gl.getParameter(gl.VENDOR),renderer:dbg?gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),width:cv.width,height:cv.height,seed:SEED,duration:DURATION,fps:FPS});
window.renderFrame=renderFrame;window.getFramePNG=()=>cv.toDataURL('image/png').split(',')[1];
window.benchmark=async(seconds=12)=>{let times=[],gpu=[],i=0;const ext=gl.getExtension('EXT_disjoint_timer_query_webgl2'),pending=[];for(let j=0;j<60;j++){renderFrame(j);gl.finish();}
 const t0=performance.now();while(performance.now()-t0<seconds*1000){let q=ext?gl.createQuery():null,start=performance.now();if(q)gl.beginQuery(ext.TIME_ELAPSED_EXT,q);renderFrame(i%FRAME_COUNT);if(q){gl.endQuery(ext.TIME_ELAPSED_EXT);pending.push(q);}gl.finish();times.push(performance.now()-start);i++;
  if(pending.length&&gl.getQueryParameter(pending[0],gl.QUERY_RESULT_AVAILABLE)){let item=pending.shift(),v=gl.getQueryParameter(item,gl.QUERY_RESULT);if(!gl.getParameter(ext.GPU_DISJOINT_EXT))gpu.push(v/1e6);gl.deleteQuery(item);}
  if((i&15)===0)await new Promise(r=>setTimeout(r,0));}
 const elapsed=performance.now()-t0;for(const q of pending)gl.deleteQuery(q);const stats=a=>{const s=[...a].sort((x,y)=>x-y),at=p=>s[Math.min(s.length-1,Math.ceil(s.length*p)-1)]??null;return {count:s.length,mean:s.length?s.reduce((x,y)=>x+y,0)/s.length:null,p50:at(.5),p95:at(.95),p99:at(.99),max:s.at(-1)??null};};
 return {elapsedMs:elapsed,frames:i,fps:i*1000/elapsed,frameWallMs:stats(times),gpuTimerMs:stats(gpu),gpuTimerAvailable:!!ext,memory:renderer.info.memory,drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles,jsHeap:performance.memory?.usedJSHeapSize??null,environment:window.environmentInfo()};};
renderFrame(0);window.__ready=true;if(!new URLSearchParams(location.search).has('capture')){let start=performance.now();function loop(t){renderFrame(((t-start)*FPS/1000)%FRAME_COUNT);requestAnimationFrame(loop);}requestAnimationFrame(loop);}
