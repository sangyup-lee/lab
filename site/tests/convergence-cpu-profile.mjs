// Optional CPU-only profile against the pre-V4 baseline, not a GPU/FPS test.
import {readFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import vm from 'node:vm';
import {performance} from 'node:perf_hooks';
const site=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>readFile(path.join(site,p),'utf8'),shared=await read('src/motion/research-universe-model.js');
const records=JSON.parse(await read('src/content/projects.json'));
const files=['organic-convergence-model.js','organic-convergence-renderer.js'];
const current=(await Promise.all(files.map(f=>read('src/motion/'+f)))).join('\n');
const prior=files.map(f=>execFileSync('git',['show','49e9947:site/src/motion/'+f],{cwd:path.dirname(site),encoding:'utf8'})).join('\n');
function setup(source,data,trace=false){
 const calls=[];let serial=0;
 const methods=Object.fromEntries(['clearRect','beginPath','moveTo','lineTo','closePath','fill','stroke','arc','drawImage','fillText','quadraticCurveTo'].map(name=>[name,(...args)=>{if(trace)calls.push([name,...args]);}]));
 methods.createLinearGradient=(...args)=>{const id=++serial;if(trace)calls.push(['gradient',id,...args]);return {id,addColorStop(...args){if(trace)calls.push(['stop',id,...args]);}};};
 const ctx=new Proxy(methods,{set(o,key,value){if(trace)calls.push(['set',key,typeof value==='object'?value.id:value]);o[key]=value;return true;}});
 const c=vm.createContext({performance,records:data});vm.runInContext(shared+'\n'+source+';this.Renderer=OrganicResearchConvergence;this.model=buildResearchUniverse(records);',c);
 const r=new c.Renderer(ctx,color=>({base:'base-'+color,glow:'glow-'+color,micro:'micro-'+color}));
 return {r,model:c.model,calls};
}
const opts=t=>({w:1100,h:410,time:t,dt:1/60,yaw:.15,pitch:-.15,roll:0,zoom:1,pointer:{x:720,y:160,force:.5},focus:null,selected:null,hovered:null,domain:'all',matches:()=>true,reduced:false});
const results=[];
for(const count of [20,30,50,100]){
 const data=Array.from({length:count},(_,i)=>({...records[i%records.length],id:'profile-'+i}));
 for(const [mode,source] of [['baseline',prior],['optimized',current]]){
  const h=setup(source,data);for(let i=0;i<12;i++)h.r.render(h.model,opts(i/60));
  const samples=[];for(let i=12;i<102;i++){h.r.level=1;const start=performance.now();h.r.render(h.model,opts(i/60));samples.push(performance.now()-start);}
  const sorted=[...samples].sort((a,b)=>a-b);results.push({mode,count,meanMs:samples.reduce((a,b)=>a+b,0)/samples.length,p95Ms:sorted[Math.floor(sorted.length*.95)]});h.r.dispose();
 }
}
console.log(JSON.stringify({note:'CPU only, no native Canvas or GPU. V4 intentionally changes the old draw trace; exact V4 equations are tested separately.',cpuOnly:results},null,2));
