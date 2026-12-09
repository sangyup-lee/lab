import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
import * as content from '../scripts/publication-content.mjs';
import * as knowledge from '../scripts/publication-knowledge.mjs';
const code=await readFile(new URL('../src/ui/publications.js',import.meta.url),'utf8');
function environment(reduce=false,withPause=true,seed=[]){
 const frames=new Map(),timeouts=new Map(),intervals=new Map(),observers=[];let sequence=0,clears=0;const arcs=[],outlines=[];
 const element=()=>({events:{},dataset:{},hidden:false,value:'',style:{},classList:{add(){},remove(){}},innerHTML:'',options:[{outerHTML:'<option value="">All</option>'}],children:[],setAttribute(k,v){this[k]=v;},addEventListener(k,fn,options){(this.events[k]??=new Set()).add(fn);options?.signal?.addEventListener('abort',()=>this.events[k].delete(fn));},emit(k,e={}){for(const fn of this.events[k]||[])fn(e);}});
 const stage=element();stage.clientWidth=900;
 const canvas=element();canvas.width=900;canvas.height=350;canvas.getContext=()=>new Proxy({createRadialGradient(){return {addColorStop(){}};},clearRect(){clears++;arcs.length=0;outlines.length=0;},arc(x,y,r){arcs.push({x,y,r});},moveTo(x,y){outlines.push({x,y});},lineTo(x,y){outlines.push({x,y});}},{get:(target,key)=>target[key]??(()=>{}),set:(target,k,v)=>(target[k]=v,true)});canvas.getBoundingClientRect=()=>({left:0,top:0,width:900,height:350});stage.querySelector=()=>canvas;
 const names=['.pub-stage','.pub-tooltip','.pub-timeline-empty','.pub-timeline-access','.pub-mode-note','[data-pub-pause]','.pub-selected-grid','.pub-selected','.pub-records','.pub-results','.pub-all','.pub-citation'];const nodes=Object.fromEntries(names.map(name=>[name,name==='.pub-stage'?stage:element()]));
 if(!withPause)delete nodes['[data-pub-pause]'];
 for(const k of ['query','year','type','area','domain'])nodes['#pub-'+k]=element();
 const root=element();root.querySelector=s=>nodes[s];root.querySelectorAll=()=>[];
 const document=element();document.hidden=false;document.querySelector=()=>root;document.getElementById=()=>({focus(){},scrollIntoView(){}});nodes['.pub-all'].scrollIntoView=()=>{};
 const mq=element();mq.matches=reduce;const window=element();
 const context=vm.createContext({...content,...knowledge,AbortController,document,window,matchMedia:()=>mq,publicationSeed:seed,publicationTimelineSamples:[],publicationPreviewSamples:[],projectSeed:[],researchData:{areas:[]},devicePixelRatio:2,IntersectionObserver:class{constructor(cb){this.cb=cb;observers.push(this);}observe(){}disconnect(){this.disconnected=true;}},ResizeObserver:class{observe(){}disconnect(){}},requestAnimationFrame:fn=>{frames.set(++sequence,fn);return sequence;},cancelAnimationFrame:id=>frames.delete(id),setTimeout:fn=>{timeouts.set(++sequence,fn);return sequence;},clearTimeout:id=>timeouts.delete(id),setInterval:fn=>{intervals.set(++sequence,fn);return sequence;},clearInterval:id=>intervals.delete(id),fetch:async()=>({ok:true,json:async()=>seed}),mountResearchGraphics(){}});
 vm.runInContext(code,context);vm.runInContext('mountPublicationSearch()',context);
 return {context,frames,intervals,observers,document,mq,nodes,root,canvas,arcs,outlines,get clears(){return clears;},step(now){const list=[...frames.values()];frames.clear();list.forEach(fn=>fn(now));},flush(){const callbacks=[...timeouts.values()];timeouts.clear();callbacks.forEach(fn=>fn());}};
}
test('Hero pauses offscreen, on document hiding and Pause; reduced motion draws static and cleanup removes frames and polling',()=>{const e=environment();assert.equal(e.frames.size,0);e.observers[0].cb([{isIntersecting:true}]);assert.equal(e.frames.size,1);e.step(100);e.step(120);assert.ok(e.clears>2);e.nodes['[data-pub-pause]'].emit('click');assert.equal(e.frames.size,0);e.nodes['[data-pub-pause]'].emit('click');assert.equal(e.frames.size,1);e.observers[0].cb([{isIntersecting:false}]);assert.equal(e.frames.size,0);e.observers[0].cb([{isIntersecting:true}]);e.document.hidden=true;e.document.emit('visibilitychange');assert.equal(e.frames.size,0);e.document.hidden=false;e.document.emit('visibilitychange');assert.equal(e.frames.size,1);e.mq.matches=true;e.mq.emit('change');assert.equal(e.frames.size,0);vm.runInContext('disposePublications()',e.context);assert.equal(e.intervals.size,0);assert.equal(e.frames.size,0);assert.ok(e.observers[0].disconnected);assert.equal(e.document.events.visibilitychange.size,0);const reduced=environment(true);reduced.observers[0].cb([{isIntersecting:true}]);assert.equal(reduced.frames.size,0);vm.runInContext('disposePublications()',reduced.context);});
test('Empty Timeline does not keep an animation loop, and returning to Visual resumes without changing layout',()=>{const e=environment();e.observers[0].cb([{isIntersecting:true}]);e.root.emit('click',{target:{closest:()=>({dataset:{pubMode:'timeline'},hasAttribute:()=>false})}});e.flush();e.step(100);assert.equal(e.frames.size,0);assert.equal(e.nodes['.pub-timeline-empty'].hidden,false);e.root.emit('click',{target:{closest:()=>({dataset:{pubMode:'visual'},hasAttribute:()=>false})}});e.flush();assert.equal(e.frames.size,1);assert.equal(e.nodes['.pub-timeline-empty'].hidden,true);vm.runInContext('disposePublications()',e.context);});

test('Pointer displaces nearby particles smoothly while preserving every layer outline; leaving restores the exact orbit',()=>{
 const e=environment();e.observers[0].cb([{isIntersecting:true}]);let stamp=100,time=0;e.step(stamp);
 const point=knowledge.knowledgeVisual(0)[7].nodes[12];e.canvas.emit('pointermove',{clientX:point.x-35,clientY:point.y,pointerType:'mouse'});
 for(let i=0;i<80;i++){stamp+=16;time+=16;e.step(stamp);}
 const base=knowledge.knowledgeVisual(time,true),nodes=base.flatMap(l=>l.nodes),outlines=base.flatMap(l=>l.outline);
 const displacement=Math.max(...e.arcs.map((p,i)=>Math.hypot(p.x-nodes[i].x,p.y-nodes[i].y)));
 assert.ok(displacement>12&&displacement<39,'displacement '+displacement);assert.equal(e.arcs.length,640);assert.deepEqual(e.outlines,outlines);assert.deepEqual(e.arcs.map(p=>p.r),nodes.map(p=>p.radius));
 // Recover the projected ellipse basis independently: hovered dots must stay on it.
 for(let i=0;i<e.arcs.length;i++){
  const outline=base[Math.floor(i/40)].outline,c={x:(outline[0].x+outline[90].x)/2,y:(outline[0].y+outline[90].y)/2};
  const ax=outline[0].x-c.x,ay=outline[0].y-c.y,bx=outline[45].x-c.x,by=outline[45].y-c.y,det=ax*by-ay*bx,dx=e.arcs[i].x-c.x,dy=e.arcs[i].y-c.y;
  const u=(dx*by-dy*bx)/det,v=(ax*dy-ay*dx)/det;assert.ok(Math.abs(u*u+v*v-1)<1e-8,'hovered dot stays on its assigned layer line');
 }
 const paused=e.arcs.map(p=>({...p}));e.nodes['[data-pub-pause]'].emit('click');assert.deepEqual(e.arcs,paused);assert.equal(e.frames.size,0);e.nodes['[data-pub-pause]'].emit('click');e.step(stamp);
 e.canvas.emit('pointermove',{clientX:0,clientY:0,pointerType:'mouse'});for(let i=0;i<60;i++){stamp+=16;time+=16;e.step(stamp);}
 const away=knowledge.knowledgeVisual(time,true).flatMap(l=>l.nodes),residual=Math.max(...e.arcs.map((p,i)=>Math.hypot(p.x-away[i].x,p.y-away[i].y)));assert.ok(residual>displacement*.12&&residual<displacement,'moving far away inside the canvas must also return gradually');
 e.canvas.emit('pointerleave');for(let i=0;i<720;i++){stamp+=16;time+=16;e.step(stamp);}
 const restored=knowledge.knowledgeVisual(time,true).flatMap(l=>l.nodes);assert.ok(Math.max(...e.arcs.map((p,i)=>Math.hypot(p.x-restored[i].x,p.y-restored[i].y)))<.02);
 vm.runInContext('disposePublications()',e.context);assert.equal(e.canvas.events.pointermove.size,0);assert.equal(e.canvas.events.pointerleave.size,0);
});
test('Reduced motion and touch scroll do not introduce particle displacement',()=>{
 for(const reduce of [false,true]){const e=environment(reduce);e.observers[0].cb([{isIntersecting:true}]);e.step(100);e.canvas.emit('pointermove',{clientX:400,clientY:200,pointerType:reduce?'mouse':'touch'});e.step(116);const expected=knowledge.knowledgeVisual(reduce?0:16,true).flatMap(l=>l.nodes);assert.deepEqual(e.arcs.map(p=>({x:p.x,y:p.y})),expected.map(p=>({x:p.x,y:p.y})));vm.runInContext('disposePublications()',e.context);}
});

test('Mouse drag rotates the intact column while paused, captures/release the pointer, and keyboard resets it',()=>{
 const e=environment();e.canvas.setPointerCapture=id=>e.canvas.capture=id;e.canvas.hasPointerCapture=id=>e.canvas.capture===id;e.canvas.releasePointerCapture=()=>e.canvas.capture=null;
 e.nodes['[data-pub-pause]'].emit('click');const before=e.outlines.map(p=>({...p})),width=e.canvas.width,height=e.canvas.height;
 e.canvas.emit('pointerdown',{pointerType:'mouse',button:0,pointerId:7,clientX:100,clientY:100});
 e.canvas.emit('pointermove',{pointerType:'mouse',pointerId:7,clientX:160,clientY:130});
 assert.equal(e.canvas.capture,7);assert.notDeepEqual(e.outlines,before);assert.equal(e.arcs.length,640);assert.equal(e.canvas.width,width);assert.equal(e.canvas.height,height);
 const expected=knowledge.knowledgeVisual(0,true,{yaw:.36,pitch:.18});assert.deepEqual(e.outlines,expected.flatMap(l=>l.outline));
 e.canvas.emit('pointerup',{pointerId:7});assert.equal(e.canvas.capture,null);
 e.canvas.emit('keydown',{key:'Home',preventDefault(){}});assert.deepEqual(e.outlines,before);
 e.canvas.emit('pointerdown',{pointerType:'mouse',button:0,pointerId:8,clientX:100,clientY:100});e.document.hidden=true;e.document.emit('visibilitychange');assert.equal(e.canvas.capture,null);
 e.canvas.emit('pointerdown',{pointerType:'touch',button:0,pointerId:9,clientX:100,clientY:100});assert.equal(e.canvas.capture,null);
 vm.runInContext('disposePublications()',e.context);assert.equal(e.canvas.events.pointerdown.size,0);assert.equal(e.canvas.events.pointerup.size,0);
});

test('Removing the visible pause button keeps animation and Space pause/play working without a Visual caption',()=>{
 const e=environment(false,false);e.observers[0].cb([{isIntersecting:true}]);e.step(100);e.step(116);assert.equal(e.arcs.length,640);assert.equal(e.nodes['.pub-mode-note'].hidden,true);assert.equal(e.nodes['.pub-mode-note'].textContent,'');
 e.canvas.emit('keydown',{key:' ',preventDefault(){}});assert.equal(e.frames.size,0);e.canvas.emit('keydown',{key:' ',preventDefault(){}});assert.equal(e.frames.size,1);vm.runInContext('disposePublications()',e.context);
});


test('Knowledge Strata renders real nodes, decorative tooltip, drag and year filtering without affecting Visual',()=>{
 const seed=[{id:'strata-a',title:'First real paper',year:2020,authors:['A'],venue:'Journal'},{id:'strata-b',title:'Second real paper',year:2024,authors:['B'],venue:'Journal'}];
 const e=environment(false,true,seed);e.observers[0].cb([{isIntersecting:true}]);
 e.root.emit('click',{target:{closest:()=>({dataset:{pubMode:'timeline'},hasAttribute:()=>false})}});e.flush();
 e.nodes['[data-pub-pause]'].emit('click');assert.equal(e.arcs.length,2);
 const p=knowledge.knowledgeTimeline(seed,0,true)[0].nodes[0];e.canvas.emit('pointermove',{clientX:p.x,clientY:p.y,pointerType:'mouse'});
 assert.equal(e.nodes['.pub-tooltip'].hidden,false);assert.ok(e.nodes['.pub-tooltip'].innerHTML.includes('Research area unclassified'));
 const before=e.outlines.map(p=>({...p}));e.canvas.setPointerCapture=()=>{};e.canvas.hasPointerCapture=()=>false;
 e.canvas.emit('pointerdown',{pointerType:'mouse',button:0,pointerId:7,clientX:100,clientY:100});e.canvas.emit('pointermove',{pointerType:'mouse',pointerId:7,clientX:140,clientY:120});
 assert.notDeepEqual(e.outlines,before);assert.equal(e.arcs.length,2);e.canvas.emit('pointerup',{pointerId:7});
 e.root.emit('click',{target:{closest:()=>({dataset:{pubYear:'2024'},hasAttribute:name=>name==='data-pub-year'})}});
 assert.equal(e.nodes['#pub-year'].value,'2024');assert.equal(e.arcs.length,1);
 vm.runInContext('disposePublications()',e.context);assert.equal(e.frames.size,0);
});
