// Opt-in local benchmark pages, generated only inside ignored dist/__bench.
// Usage: node tests/convergence-benchmark.mjs (after build, from site).
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const site=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>readFile(path.join(site,p),'utf8');
const app=await read('dist/app.js'),html=await read('dist/index.html');
const baselineRef=process.argv.find(a=>a.startsWith('--baseline='))?.slice(11)||'49e9947';
if(!/^[0-9a-f]{7,40}$/.test(baselineRef))throw Error('Expected a baseline commit ID');
const replacements=await Promise.all(['organic-convergence-model.js','organic-convergence-renderer.js','research-universe.js'].map(async file=>({
 current:await read('src/motion/'+file),prior:execFileSync('git',['show',baselineRef+':site/src/motion/'+file],{cwd:path.dirname(site),encoding:'utf8'})
})));
const records=JSON.parse(await read('src/content/projects.json')).filter(p=>!p.deleted&&!['draft','private','archived'].includes(p.visibility));
await mkdir(path.join(site,'dist/__bench'),{recursive:true});
for(const mode of ['baseline','organic'])for(const count of [records.length,30,50,100]){
 const data=Array.from({length:count},(_,i)=>i<records.length?records[i]:{...records[i%records.length],id:'benchmark-only-'+i,slug:'project-benchmark-'+i,title:'TEST ONLY '+i,detailUrl:'#/project-benchmark-'+i,relatedProjectIds:[]});
 const begin=app.indexOf('const projectSeed='),end=app.indexOf(';\nconst pages = ',begin);
 let bundle=app.slice(0,begin)+'const projectSeed='+JSON.stringify(data)+app.slice(end);
 if(mode==='baseline'){
  for(const {current,prior} of replacements){if(!bundle.includes(current))throw Error('Cannot isolate original module');bundle=bundle.replace(current,prior);}
 }
 bundle=bundle.replaceAll('mountProjectCatalog();','/* isolated benchmark records */')
  .replaceAll('sync();refresh();poll=setInterval(refresh,15000);','sync();')
  .replaceAll('if(visible)refresh();','').replaceAll('if(!document.hidden)refresh();','');
 bundle=bundle.replace('function mountResearchUniverse(){',`const measuredRender=OrganicResearchConvergence.prototype.render;
 OrganicResearchConvergence.prototype.render=function(...args){const start=performance.now(),result=measuredRender.apply(this,args);if(!done&&start-started>2000)sceneCosts.push(performance.now()-start);return result;};
 function mountResearchUniverse(){`);
 await writeFile(path.join(site,`dist/__bench/${mode}-${count}.js`),bundle);
 const metric=`<script>
 const nativeRAF=requestAnimationFrame.bind(window),times=[],costs=[],sceneCosts=[],longs=[],heapSamples=[];let lastSample=0,started=performance.now(),done=false;
 const duration=Math.max(8500,Math.min(120000,Number(new URLSearchParams(location.search).get('duration'))||8500));
 const memoryTimer=setInterval(()=>{if(performance.memory)heapSamples.push(performance.memory.usedJSHeapSize/1048576);},5000);
 window.requestAnimationFrame=callback=>nativeRAF(t=>{const start=performance.now();callback(t);if(done||start-started<2000)return;if(t!==lastSample){if(lastSample)times.push(t-lastSample);lastSample=t;}costs.push(performance.now()-start);});
 let observer;try{observer=new PerformanceObserver(list=>longs.push(...list.getEntries().map(e=>e.duration)));observer.observe({type:'longtask',buffered:false});}catch{}
 setTimeout(()=>{done=true;observer?.disconnect();clearInterval(memoryTimer);const mean=a=>a.reduce((n,v)=>n+v,0)/Math.max(1,a.length),p95=a=>[...a].sort((a,b)=>a-b)[Math.floor(a.length*.95)]||0;document.getElementById('benchmark-result').textContent=JSON.stringify({mode:'${mode}',count:${count},duration,frames:times.length,fps:1000/mean(times),frameMean:mean(times),frameP95:p95(times),sceneMean:mean(sceneCosts),sceneP95:p95(sceneCosts),callbackMean:mean(costs),callbackP95:p95(costs),longTasks:longs.length,longTaskMax:Math.max(0,...longs),heapMB:performance.memory?performance.memory.usedJSHeapSize/1048576:null,heapSamples,renderedNodes:document.querySelector('.research-universe canvas')?.dataset.projectCount,viewport:[innerWidth,innerHeight],dpr:devicePixelRatio});document.getElementById('benchmark-result').dataset.done='true';},duration);
 </script>`;
 const page=html.replace(/<script src="\.\/app.js[^\"]*"><\/script>/,`<script src="./__bench/${mode}-${count}.js"></script>`)
  .replace('<head>','<head><base href="/">'+metric)
  .replace('<body>',`<body><pre id="benchmark-result" style="position:fixed;bottom:0;left:0;z-index:100;background:white;font-size:10px">Measuring ${mode} ${count}</pre>`);
 await writeFile(path.join(site,`dist/__bench/${mode}-${count}.html`),page);
}
console.log('Generated eight isolated benchmark pages. No source or production records changed.');
