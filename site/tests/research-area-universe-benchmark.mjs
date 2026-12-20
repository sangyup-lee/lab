// Opt-in local measurement only. Never changes production data or runtime source.
import {readFile,writeFile,mkdir} from 'node:fs/promises';
const site=new URL('../',import.meta.url),read=p=>readFile(new URL(p,site),'utf8');
const duration=Math.max(5000,Math.min(60000,Number(process.argv[2])||60000));
let app=await read('dist/app.js'),html=await read('dist/index.html');
const metrics=`<script>
const areaBenchStart=performance.now(),areaBenchCosts=[],areaBenchFrames=[],areaBenchHeap=[];let areaBenchDone=false,areaBenchLast=0;
const areaBenchTimer=setInterval(()=>{document.getElementById('area-benchmark').dataset.elapsed=String(Math.floor((performance.now()-areaBenchStart)/1000/5)*5);if(performance.memory)areaBenchHeap.push(performance.memory.usedJSHeapSize/1048576);},5000);
setTimeout(()=>{areaBenchDone=true;clearInterval(areaBenchTimer);const mean=a=>a.reduce((n,v)=>n+v,0)/Math.max(1,a.length),p95=a=>[...a].sort((a,b)=>a-b)[Math.floor(a.length*.95)];document.getElementById('area-benchmark').textContent=JSON.stringify({sceneMean:mean(areaBenchCosts),sceneP95:p95(areaBenchCosts),fps:1000/mean(areaBenchFrames),frames:areaBenchFrames.length,heapMB:areaBenchHeap,areas:document.querySelector('#research-areas-universe canvas')?.dataset.areaCount,topics:document.querySelector('#research-areas-universe canvas')?.dataset.topicCount,viewport:[innerWidth,innerHeight],durationMS:${duration}});document.getElementById('area-benchmark').dataset.done='true';},${duration});
</script>`;
app=app.replace('let disposeResearchAreasUniverse=()=>{};',`const areaBenchOriginal=ResearchAreasUniverse.prototype.render;
ResearchAreasUniverse.prototype.render=function(...args){const before=performance.now(),result=areaBenchOriginal.apply(this,args);if(!areaBenchDone&&before-areaBenchStart>2000){areaBenchCosts.push(performance.now()-before);if(areaBenchLast)areaBenchFrames.push(before-areaBenchLast);areaBenchLast=before;}return result;};
let disposeResearchAreasUniverse=()=>{};`);
html=html.replace('<head>','<head><base href="/">'+metrics).replace(/<script src="\.\/app.js[^\"]*"><\/script>/,'<script src="./__bench/research-area-universe.js"></script>').replace('<body>','<body><pre id="area-benchmark" style="position:fixed;bottom:0;left:0;background:#fafaf7;z-index:99;font-size:10px">Measuring ${duration/1000} seconds</pre>');
html=html.replace('${duration/1000}',String(duration/1000));
await mkdir(new URL('dist/__bench/',site),{recursive:true});await writeFile(new URL('dist/__bench/research-area-universe.js',site),app);await writeFile(new URL('dist/__bench/research-area-universe.html',site),html);console.log('http://127.0.0.1:4173/__bench/research-area-universe.html#/research');
