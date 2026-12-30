import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import {fileURLToPath} from 'node:url';
const dir=path.dirname(fileURLToPath(import.meta.url)),args=process.argv.slice(2),arg=(k,d)=>{const e=args.find(a=>a.startsWith(k+'='));if(e)return e.slice(k.length+1);const i=args.indexOf(k);return i<0?d:args[i+1]};
const chieu=arg('--chieu');if(!chieu)throw Error('Thieu --chieu <ma-chieu>');
const root=path.dirname(dir);
const mode=arg('--mode','preview'),out=path.resolve(arg('--out',path.join(dir,'output'))),browser=arg('--browser',process.env.TEST_BROWSER),browserArgs=process.env.TEST_BROWSER_ARGS?JSON.parse(process.env.TEST_BROWSER_ARGS):[];
if(!browser)throw Error('Set TEST_BROWSER or --browser absolute path.');
fs.mkdirSync(out,{recursive:true});
const profile=path.join(out,'_profile_'+process.pid);
const server=http.createServer((req,res)=>{try{const p=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname));if(!p.startsWith(root+path.sep))throw Error('path');const ext=path.extname(p);res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.png':'image/png','.jpg':'image/jpeg','.json':'application/json','.glsl':'text/plain','.svg':'image/svg+xml','.webp':'image/webp'})[ext]||'application/octet-stream');res.end(fs.readFileSync(p));}catch{res.writeHead(404).end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/bo-khung/index.html?capture=1&chieu='+chieu+(arg('--cam')?'&cam='+arg('--cam'):'');
const launch=['--headless','--no-first-run','--no-default-browser-check','--disable-dev-shm-usage','--disable-background-timer-throttling','--disable-renderer-backgrounding','--hide-scrollbars','--remote-debugging-port=0','--user-data-dir='+profile,'--window-size=1280,720','--no-sandbox',...browserArgs,'about:blank'];
const child=spawn(browser,launch,{stdio:['ignore','ignore','pipe'],windowsHide:true});const captureLog=fs.createWriteStream(path.join(out,'browser.log'));child.stderr.pipe(captureLog);
let socket,pending=new Map(),seq=0,exited=false;child.once('exit',()=>{exited=true});const wait=ms=>new Promise(r=>setTimeout(r,ms));const deadline=Date.now()+30000;
async function call(method,params={}){const id=++seq;return new Promise((resolve,reject)=>{let tm=setTimeout(()=>{pending.delete(id);reject(Error('CDP timeout '+method));},180000);pending.set(id,{resolve,reject,tm});socket.send(JSON.stringify({id,method,params}));});}
try{
 let port;while(Date.now()<deadline){if(exited)throw Error('Browser exited; see browser.log');try{port=parseInt(fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split('\n')[0]);if(port)break;}catch{}await wait(100);}
 if(!port)throw Error('No CDP port');let targets=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();let target=targets.find(x=>x.type==='page');if(!target)throw Error('No page');
 socket=new WebSocket(target.webSocketDebuggerUrl);await new Promise((r,j)=>{socket.addEventListener('open',r,{once:true});socket.addEventListener('error',j,{once:true});});socket.addEventListener('message',ev=>{let m=JSON.parse(ev.data);let p=pending.get(m.id);if(p){clearTimeout(p.tm);pending.delete(m.id);m.error?p.reject(Error(m.error.message)):p.resolve(m.result);}});
 const evalJS=async expression=>{const r=await call('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true,allowUnsafeEvalBlockedByCSP:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;};
 await call('Page.enable');await call('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});await call('Page.navigate',{url});
 let ready=false;for(let tries=0;tries<200;tries++){try{if(await evalJS('window.__ready===true')){ready=true;break;}}catch{}await wait(100);}if(!ready)throw Error('Scene failed to initialize');
 const info=await evalJS('window.environmentInfo()');fs.writeFileSync(path.join(out,'environment.json'),JSON.stringify({...info,node:process.version,os:process.platform,browserPath:browser,browserPid:child.pid},null,2));console.log(JSON.stringify(info));
  if(info.shaderErrors.length)throw Error('Loi shader: '+info.shaderErrors.join('\n'));
  const N=info.frames;let frames=mode==='full'?Array.from({length:N},(_,i)=>i):mode==='sheet'?Array.from({length:12},(_,i)=>Math.round((i+.5)*N/12)):arg('--frames','0').split(',').map(Number);
  const fd=path.join(out,'frames');fs.mkdirSync(fd,{recursive:true});let peak={trang:0},st={};
  for(let i=0;i<frames.length;i++){const f=frames[i];const b=await evalJS('window.renderFrame('+f+');window.getFramePNG()');fs.writeFileSync(path.join(fd,'f'+String(f).padStart(4,'0')+'.png'),Buffer.from(b,'base64'));const g=await evalJS('({...window.glare(),...window.stats()})');if(g.trang>peak.trang)peak={khung:f,...g};for(const k of ['calls','triangles','points'])st[k]=Math.max(st[k]||0,g[k]);if(i%60===0)console.log('khung '+f+' '+JSON.stringify(g));}
  const inf2=await evalJS('window.environmentInfo()');if(inf2.shaderErrors.length)throw Error('Loi shader: '+inf2.shaderErrors.join('\n'));
  fs.writeFileSync(path.join(out,'so-do.json'),JSON.stringify({chieu,choiNhat:peak,nangNhat:st},null,1));console.log('Choi nhat '+JSON.stringify(peak)+' | nang nhat '+JSON.stringify(st));
  if(mode==='full'){const ff=process.env.TEST_FFMPEG||'ffmpeg';const enc=spawnSync(ff,['-hide_banner','-loglevel','error','-y','-framerate','60','-i',path.join(fd,'f%04d.png'),'-c:v','libx264','-preset','fast','-crf','18','-pix_fmt','yuv420p','-movflags','+faststart',path.join(out,'final.mp4')],{stdio:'inherit',windowsHide:true});if(enc.status!==0)throw Error('Khong xuat duoc mp4 (anh PNG van con)');}
}finally{try{if(socket?.readyState===1){socket.send(JSON.stringify({id:++seq,method:'Browser.close'}));await wait(350);socket.close();}}catch{}if(!exited)child.kill();server.close();captureLog.end();await wait(200);try{fs.rmSync(profile,{recursive:true,force:true,maxRetries:2,retryDelay:100})}catch{}}
