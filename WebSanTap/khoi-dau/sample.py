# Windows existing psutil; optionally nvidia-smi already installed. No installs/settings.
import argparse, datetime, json, time, shutil, subprocess
import psutil
p=argparse.ArgumentParser();p.add_argument('--pid',type=int);p.add_argument('--seconds',type=float,default=20);p.add_argument('--out',required=True);p.add_argument('--interval',type=float,default=1);a=p.parse_args()
rows=[];start=time.monotonic();psutil.cpu_percent(None);seen={};nvs=shutil.which('nvidia-smi')
while time.monotonic()-start<a.seconds:
 procs=[]
 if a.pid:
  try:
   q=psutil.Process(a.pid);procs=[q]+q.children(recursive=True)
  except psutil.Error:pass
 rss=0;cpu=0;alive=[]
 for q in procs:
  try:
   if q.pid not in seen:seen[q.pid]=q;q.cpu_percent(None)
   cpu+=seen[q.pid].cpu_percent(None);rss+=q.memory_info().rss;alive.append(q.pid)
  except psutil.Error:pass
 g=None
 if nvs:
  try:
   s=subprocess.check_output([nvs,'--query-gpu=utilization.gpu,memory.used','--format=csv,noheader,nounits'],text=True,timeout=2,creationflags=getattr(subprocess,'CREATE_NO_WINDOW',0));g=s.strip()
  except Exception:pass
 rows.append({'utc':datetime.datetime.now(datetime.timezone.utc).isoformat(),'elapsed':time.monotonic()-start,'system_cpu_percent':psutil.cpu_percent(None),'system_memory_percent':psutil.virtual_memory().percent,'system_memory_used_bytes':psutil.virtual_memory().used,'tree_cpu_percent_all_cores':cpu if a.pid else None,'tree_rss_bytes':rss if a.pid else None,'browser_pids':alive,'nvidia_gpu_util_percent_memory_MiB':g})
 time.sleep(a.interval)
with open(a.out,'w',encoding='utf-8') as f:json.dump(rows,f,indent=2)
