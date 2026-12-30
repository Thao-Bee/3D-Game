// Start this referee before the timer; capture only the agreed source tree at the exact deadline.
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';
const [src,locked,startS,endS]=process.argv.slice(2),start=Date.parse(startS),end=Date.parse(endS);
if(!src||!locked||!Number.isFinite(start)||end-start!==1200000)throw Error('Require src locked ISO-start ISO-end exactly 20m');
const sleep=ms=>new Promise(r=>setTimeout(r,Math.max(0,ms)));
fs.mkdirSync(locked,{recursive:true});await sleep(start-Date.now());fs.writeFileSync(path.join(locked,'start.json'),JSON.stringify({scheduled:startS,observed:new Date().toISOString()},null,2));await sleep(end-Date.now());let observed=new Date().toISOString();
const dst=path.join(locked,'source');fs.mkdirSync(dst,{recursive:true});
const exclude=new Set(['output','outputs','preview','previews','frames','node_modules','_profile','STARTER-SHA256.txt']);
const copy=(s,d)=>{for(const x of fs.readdirSync(s,{withFileTypes:true})){if(exclude.has(x.name)||x.name.startsWith('_profile_')||x.name.startsWith('.git'))continue;const p=path.join(s,x.name),q=path.join(d,x.name);if(x.isSymbolicLink())throw Error('symlink '+p);if(x.isDirectory()){fs.mkdirSync(q,{recursive:true});copy(p,q);}else fs.copyFileSync(p,q);}};
copy(src,dst);const list=[];function hash(d){for(const x of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,x.name);if(x.isDirectory())hash(p);else list.push([path.relative(dst,p).split(path.sep).join('/'),crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex')]);}}hash(dst);list.sort((a,b)=>a[0].localeCompare(b[0]));fs.writeFileSync(path.join(locked,'SHA256.txt'),list.map(x=>x[1]+'  '+x[0]).join('\n')+'\n');fs.writeFileSync(path.join(locked,'end.json'),JSON.stringify({scheduled:endS,observed,hashCompleted:new Date().toISOString(),files:list.length},null,2));
