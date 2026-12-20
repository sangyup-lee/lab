import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {performance} from 'node:perf_hooks';
import * as model from '../scripts/research-area-universe.mjs';
import * as legacy from '../scripts/research-universe-legacy.mjs';
import * as ecosystem from '../scripts/living-social-ecosystem.mjs';
import * as halo from '../scripts/chromatic-halo.mjs';
import {execFileSync} from 'node:child_process';
import {researchAtlasHash} from '../scripts/research-atlas.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const research=JSON.parse(read('src/content/research.json')),mapping=JSON.parse(read('src/content/research-universe-mapping.json')),data=model.researchAreaUniverseData(research,mapping),source=read('src/motion/research-areas-universe.js');
function canvasContext(){return {...Object.fromEntries(['clearRect','beginPath','moveTo','lineTo','stroke','fill','arc','drawImage','fillText','setTransform','fillRect','save','restore','translate','rotate','putImageData'].map(k=>[k,()=>{}])),createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4)};},createRadialGradient(){return {addColorStop(){}};}};}
function context(extras={},script=source){const c=vm.createContext({performance,...model,...legacy,...ecosystem,...halo,researchUniverseMapping:mapping,researchAtlasHash,document:{createElement:()=>({getContext:()=>canvasContext()})},...extras});vm.runInContext(script+';this.Engine=ResearchAreasUniverse;',c);return c;}
const options=(extra={})=>({w:1100,h:489,time:0,dt:1/60,yaw:0,pitch:-.12,zoom:1,pointer:{x:550,y:244.5,force:0},focus:null,reduced:false,...extra});
test('Canonical areas and registered topics map exactly to real nodes; no inferred area or topic relationships',()=>{
 assert.equal(data.areas.length,7);assert.equal(data.topics.length,51);assert.equal(data.links.length,51);assert.ok(data.links.every(l=>l.kind==='membership'));
 assert.deepEqual(data.areas.map(a=>a.id).sort(),research.areas.map(a=>a.id).sort());
 assert.deepEqual(data.topics.map(t=>t.title).sort(),research.areas.flatMap(a=>a.topics).sort());
 const fixture={areas:[{id:'one',title:'A',topics:[{id:'shared',title:'Shared'},'Same title']},{id:'two',title:'B',relatedAreaIds:['one','unknown'],topics:[{id:'shared',title:'Shared'},'Same title']},{id:'private',title:'Private',visibility:'private',topics:['hidden']}]};
 const graph=model.researchAreaUniverseData(fixture);assert.equal(graph.areas.length,2);assert.equal(graph.topics.length,3);assert.equal(graph.topics.find(t=>t.id==='shared').areaIds.length,2);assert.equal(graph.links.filter(l=>l.kind==='area').length,1);
});
test('Recovered geometry source is exactly commit 18689b0, with only exports and identifier namespacing',()=>{
 const original=execFileSync('git',['show','18689b0:site/src/motion/research-universe-model.js'],{cwd:new URL('../../',import.meta.url),encoding:'utf8'});
 const geometry=original.slice(original.indexOf('const universeDomains='),original.indexOf('function universeDetailPage'))+original.slice(original.indexOf('const universePivot='));
 const expected=geometry.replaceAll('universe','areaLegacy').replaceAll('Universe','AreaLegacy').replace(/^(const|function) /gm,'export $1 ');
 const actual=read('scripts/research-universe-legacy.mjs').split('\n').slice(1).join('\n');assert.equal(actual.replaceAll('\r',''),expected.replaceAll('\r',''));
 assert.equal(legacy.areaLegacyDomains.length,3);assert.deepEqual(legacy.areaLegacyDomains.map(d=>d.id),['humans','ai','society']);
});
test('Seven areas stay inside the three-domain world; approved mappings normalize without inferred scores',()=>{
 const areas=model.areaUniverseLayout(data);assert.equal(areas.length,7);assert.ok(areas.every(a=>Math.abs(a.weights.reduce((s,v)=>s+v,0)-1)<1e-10));
 assert.deepEqual(areas.find(a=>a.id==='human-ai-interaction').weights,[.5,.5,0]);
 assert.equal(areas.find(a=>a.id==='human-ai-interaction').color,'#7b7c8a');
 assert.equal(areas.find(a=>a.id==='ai-society-coevolution').color,'#737a7f');
 assert.equal(areas.find(a=>a.id==='ai-agency-autonomy').color,'#648cb8');
 assert.ok(model.areaUniverseTopicSlots(data,areas).every(t=>t.g<0||t.color===legacy.areaLegacyDomains[t.g].color));
 const unset=model.areaUniverseLayout(model.researchAreaUniverseData(research));assert.ok(unset.every(a=>!a.classified&&a.weights.every(w=>w===0)));
 for(const t of [0,6,12,35]){const domains=legacy.areaLegacyDomainPositions(t,[0,2.094,4.188]);assert.equal(domains.length,3);for(const a of areas)assert.ok(Object.values(legacy.areaLegacyProjectTarget(a,domains,t)).every(Number.isFinite));}
});
test('Reference particle and gold gradients are cached; all area/topic identities survive rotation and depth sorting',()=>{
 let gradients=0;const spriteContext={...canvasContext(),createRadialGradient(...args){gradients++;return {addColorStop(){}};}},c=context({document:{createElement:()=>({getContext:()=>spriteContext})}}),r=new c.Engine(canvasContext());r.setData(data);
 r.render(options());const cached=gradients;for(let i=1;i<100;i++)r.render(options({time:i/30}));assert.equal(gradients,cached);assert.equal(cached,new Set(r.jobs.filter(p=>p.role!=='area').map(p=>p.color)).size+3);assert.ok(r.halo?.ring&&r.halo?.core);
 assert.equal(r.screen.filter(n=>n.role==='area').length,7);assert.equal(r.screen.filter(n=>n.role==='topic').length,51);assert.equal(r.screen.length,58);assert.equal(r.groups.length,3);assert.equal(r.jobs.filter(n=>n.role==='topic').length,51);assert.ok(r.jobs.some(n=>n.role==='decoration'));assert.ok(r.screen.every(n=>n.role!=='decoration'));
 for(let i=1;i<r.jobs.length;i++)assert.ok(r.jobs[i].depth>=r.jobs[i-1].depth);assert.ok(Math.max(...r.screen.map(n=>n.depth))-Math.min(...r.screen.map(n=>n.depth))>.4);
});
test('Hover emphasizes recorded memberships, while additions/removals preserve retained motion states',()=>{
 const c=context(),r=new c.Engine(canvasContext());r.setData(data);r.render(options());const area=r.screen.find(n=>n.role==='area'),state=r.states.get(area.key),color=area.color;
 for(let i=0;i<90;i++)r.render(options({focus:area.key}));assert.ok(r.screen.filter(n=>!n.areaIds.includes(area.id)).every(n=>n.alpha<.5));assert.ok(r.screen.filter(n=>n.areaIds.includes(area.id)).every(n=>n.alpha>.35));
 const next=model.researchAreaUniverseData({...research,areas:[...research.areas,{id:'test-area',title:'TEST ONLY',topics:['TEST topic']}]},mapping);r.setData(next);r.render(options());assert.equal(r.states.get(area.key),state);assert.equal(r.screen.find(n=>n.key===area.key).color,color);assert.equal(r.screen.length,60);
 const removed=model.researchAreaUniverseData({...research,areas:research.areas.filter(a=>a.id!==area.id)},mapping);r.setData(removed);r.render(options());assert.equal(r.states.has(area.key),false);r.dispose();assert.equal(r.states.size,0);assert.equal(r.sprites.size,0);
});

test('Larger area nodes hold their screen position on hover while domains keep moving, then resume smoothly',()=>{
 const c=context(),r=new c.Engine(canvasContext());r.setData(data);r.render(options());
 const area={...r.screen.find(n=>n.role==='area')},other={...r.screen.find(n=>n.role==='area'&&n.key!==area.key)};
 assert.ok(area.r/area.scale>7.5);const shell={...r.jobs.find(n=>n.role==='decoration')};
 for(let i=1;i<=120;i++)r.render(options({time:i/60,focus:area.key,hovered:area.key}));
 const held=r.screen.find(n=>n.key===area.key);for(const axis of ['x','y','depth','scale','angle'])assert.equal(held[axis],area[axis]);
 assert.ok(Math.hypot(r.screen.find(n=>n.key===other.key).x-other.x,r.screen.find(n=>n.key===other.key).y-other.y)>1);
 assert.ok(r.jobs.some(n=>n.role==='decoration'&&Math.hypot(n.x-shell.x,n.y-shell.y)>1));assert.equal(r.groups.length,3);
 r.render(options({time:2.02}));const released={...r.screen.find(n=>n.key===area.key)};
 assert.ok(Math.hypot(released.x-area.x,released.y-area.y)>0);assert.ok(Math.hypot(released.x-area.x,released.y-area.y)<15);
 for(let i=1;i<=180;i++)r.render(options({time:2.02+i/60,focus:area.key}));
 assert.ok(Math.hypot(r.screen.find(n=>n.key===area.key).x-area.x,r.screen.find(n=>n.key===area.key).y-area.y)>5);
 assert.equal(r.states.get(area.key).pin,null);r.reset();assert.ok([...r.states.values()].every(s=>!s.pin&&!s.returning));
});
test('Stable IDs and data reorder do not alter layouts; 7/12/24 areas and 51/120/240 topics remain finite without omission',()=>{
 const reverse=model.researchAreaUniverseData({...research,areas:[...research.areas].reverse()},mapping);assert.deepEqual(model.areaUniverseLayout(reverse),model.areaUniverseLayout(data));
 for(const count of [7,12,24]){
  const fixture=model.researchAreaUniverseData({areas:Array.from({length:count},(_,i)=>({id:'area-'+i,title:'TEST '+i,topics:Array.from({length:10},(_,j)=>'Topic '+j)}))});
  const c=context(),r=new c.Engine(canvasContext());r.setData(fixture);
  for(const [w,h] of [[331,147],[1100,489]])for(let i=0;i<30;i++){r.render(options({w,h,time:i*.5,yaw:i*.1}));assert.equal(r.screen.length,count*11);for(const p of r.screen)assert.ok([p.x,p.y,p.r,p.depth].every(Number.isFinite));}
  assert.ok(r.groups.length===3&&r.decoration.length<=375);r.dispose();
 }
});
function lifecycle(){
 const events=()=>({listeners:new Map(),addEventListener(k,f){if(!this.listeners.has(k))this.listeners.set(k,new Set());this.listeners.get(k).add(f);},removeEventListener(k,f){this.listeners.get(k)?.delete(f);},fire(k,e={}){for(const f of this.listeners.get(k)||[])f(e);}});
 const classes=()=>({add(){},remove(){}}),ctx=canvasContext(),canvas={...events(),dataset:{},classList:classes(),getContext:()=>ctx,getBoundingClientRect:()=>({left:0,top:0,width:1100,height:489}),setPointerCapture(){},hasPointerCapture:()=>false},button={...events(),setAttribute(){}},tooltip={hidden:true,textContent:'',style:{},offsetWidth:200,offsetHeight:40},live={textContent:''};
 const root={dataset:{},querySelector:s=>s==='canvas'?canvas:s==='button'?button:s==='.universe-tooltip'?tooltip:live},areas=new Map(research.areas.map(a=>[a.id,{classList:classes(),offsetWidth:1,querySelectorAll:()=>a.topics.map(title=>({textContent:title,classList:classes(),offsetWidth:1,addEventListener(){}})),addEventListener(){},scrollIntoView(){this.scrolled=true;},focus(){this.focused=true;}}]));
 const doc={...events(),hidden:false,getElementById:id=>id==='research-areas-universe'?root:areas.get(id),createElement:()=>({getContext:()=>ctx})},mq={...events(),matches:false},frames=new Map(),timers=new Map(),observers=[];let serial=0,now=0;
 const c=context({document:doc,researchData:research,devicePixelRatio:2,matchMedia:()=>mq,requestAnimationFrame:f=>{frames.set(++serial,f);return serial;},cancelAnimationFrame:id=>frames.delete(id),setInterval:f=>{timers.set(++serial,f);return serial;},clearInterval:id=>timers.delete(id),AbortController,fetch:async()=>({ok:false}),ResizeObserver:class{constructor(f){this.f=f;observers.push(this);}observe(){this.f();}disconnect(){this.disconnected=true;}},IntersectionObserver:class{constructor(f){this.f=f;observers.push(this);}observe(){}disconnect(){this.disconnected=true;}}});
 const run=s=>vm.runInContext(s,c),step=n=>{for(let i=0;i<n;i++){now+=1000/60;const jobs=[...frames.values()];frames.clear();jobs.forEach(f=>f(now));}};return {run,step,frames,timers,observers,canvas,doc,button,mq,areas,tooltip};
}
test('Clicking a hovered gold node releases the hold and restores the scene without requiring pointer leave',()=>{
 const h=lifecycle();
 h.run(`
  const originalRender=ResearchAreasUniverse.prototype.render;
  let rendered=[];
  ResearchAreasUniverse.prototype.render=function(options){
   rendered=originalRender.call(this,options);
   return rendered;
  };
  mountResearchAreasUniverse();
 `);
 const snapshot=()=>h.run("rendered.filter(node=>node.role==='area').map(node=>({...node}))");
 const target=snapshot()[0];
 const cursor={pointerType:'mouse',pointerId:1,button:0,clientX:target.x,clientY:target.y};
 h.canvas.fire('pointermove',cursor);
 h.step(60);
 const held=snapshot();
 assert.equal(h.tooltip.hidden,false);
 assert.ok(held.find(node=>node.key!==target.key).alpha<.6);
 assert.equal(held.find(node=>node.key===target.key).angle,target.angle);
 h.canvas.fire('pointerdown',cursor);
 h.canvas.fire('pointerup',cursor);
 assert.equal(h.areas.get(target.id).scrolled,true);
 assert.equal(h.tooltip.hidden,true);
 assert.equal(h.canvas.dataset.hover,'false');
 h.step(120);
 const restored=snapshot();
 assert.ok(restored.every(node=>node.alpha>.99&&node.haloHover<.01));
 assert.notEqual(restored.find(node=>node.key===target.key).angle,target.angle);
 h.run('disposeResearchAreasUniverse()');
});
test('Keyboard selection scrolls to real content, drags do not navigate, reduced/hidden/offscreen states stop and cleanup is complete',()=>{
 const h=lifecycle();h.run('mountResearchAreasUniverse()');h.step(3);assert.equal(h.canvas.dataset.areaCount,'7');assert.equal(h.canvas.dataset.topicCount,'51');assert.equal(h.frames.size,1);
 h.canvas.fire('keydown',{key:']',preventDefault(){}});assert.ok(h.tooltip.textContent);h.canvas.fire('keydown',{key:'Enter',preventDefault(){}});assert.equal([...h.areas.values()].filter(a=>a.scrolled).length,1);
 for(const area of h.areas.values())area.scrolled=false;
 h.canvas.fire('pointerdown',{pointerType:'mouse',pointerId:1,button:0,clientX:900,clientY:400});
 h.canvas.fire('pointermove',{pointerType:'mouse',pointerId:1,clientX:970,clientY:435});
 h.canvas.fire('pointerup',{pointerType:'mouse',pointerId:1,clientX:970,clientY:435});assert.equal([...h.areas.values()].filter(a=>a.scrolled).length,0);
 h.canvas.fire('keydown',{key:'Home',preventDefault(){}});const c=context(),r=new c.Engine(canvasContext());r.setData(data);r.render(options());const a=r.screen.find(n=>n.role==='area');
 h.canvas.fire('pointerdown',{pointerType:'touch',pointerId:2,clientX:a.x,clientY:a.y});h.canvas.fire('pointerup',{pointerType:'touch',pointerId:2,clientX:a.x,clientY:a.y});assert.equal([...h.areas.values()].filter(a=>a.scrolled).length,1);
 for(const area of h.areas.values())area.scrolled=false;h.canvas.fire('pointerdown',{pointerType:'touch',pointerId:3,clientX:a.x,clientY:a.y});h.canvas.fire('pointermove',{pointerType:'touch',pointerId:3,clientX:a.x,clientY:a.y+30});h.canvas.fire('pointerup',{pointerType:'touch',pointerId:3,clientX:a.x,clientY:a.y+30});assert.equal([...h.areas.values()].filter(a=>a.scrolled).length,0);
 h.doc.hidden=true;h.doc.fire('visibilitychange');assert.equal(h.frames.size,0);h.doc.hidden=false;h.doc.fire('visibilitychange');h.step(2);assert.equal(h.frames.size,1);
 h.observers[0].f([{isIntersecting:false}]);assert.equal(h.frames.size,0);h.observers[0].f([{isIntersecting:true}]);h.step(2);
 h.mq.matches=true;h.mq.fire('change');h.step(2);assert.equal(h.frames.size,0);h.run('disposeResearchAreasUniverse()');assert.equal(h.frames.size,0);assert.equal(h.timers.size,0);assert.ok(h.observers.every(o=>o.disconnected));
 for(const el of [h.canvas,h.doc,h.button,h.mq])for(const list of el.listeners.values())assert.equal(list.size,0);
});


test('Reference orbital, sphere and projection equations match; Society encloses exchanging Humans and AI',()=>{
 const reference=readFileSync(new URL('../../references/Research_Area_Antique_Gold.html',import.meta.url),'utf8');
 const c=vm.createContext({});vm.runInContext(reference.slice(reference.indexOf('function orbitPoint('),reference.indexOf('function draw(ms)'))+';this.orbit=orbitPoint;this.group=groupPos;',c);
 for(const t of [0,1,5,10,30,120])for(let g=0;g<2;g++){
  const expected=c.group(ecosystem.ecosystemGroups[g],g,t),actual=ecosystem.ecosystemGroupPos(ecosystem.ecosystemGroups[g],g,t);
  for(const a of ['x','y','z'])assert.equal(actual[a],expected[a]);
  for(let i=0;i<125;i++){const p=ecosystem.ecosystemParticlePoint(ecosystem.ecosystemParticle(g,i,125),actual,t);assert.ok(Math.hypot(p.x,p.y,p.z)<1.99*.94);}
 }
 const left=ecosystem.ecosystemGroupPos(ecosystem.ecosystemGroups[0],0,0),right=ecosystem.ecosystemGroupPos(ecosystem.ecosystemGroups[0],0,10);assert.ok(left.x<0&&right.x>0);
 const cloud=Array.from({length:174},(_,i)=>ecosystem.ecosystemParticlePoint(ecosystem.ecosystemParticle(2,i,174),{},3));assert.ok(cloud.some(p=>p.z>1.7)&&cloud.some(p=>p.z< -1.7));assert.ok(cloud.every(p=>Math.hypot(p.x,p.y,p.z)>1.7));
 const engine=new (context().Engine)(canvasContext());engine.setData(data);engine.render(options());const society=engine.jobs.filter(n=>n.g===2),areas=engine.screen.filter(n=>n.role==='area');assert.ok(society.some(p=>p.depth>Math.max(...areas.map(a=>a.depth))));assert.ok(society.some(p=>p.depth<Math.min(...areas.map(a=>a.depth))));
 assert.ok(engine.paint.some(n=>n.role==='line'));for(let i=1;i<engine.paint.length;i++)assert.ok(engine.paint[i].depth>=engine.paint[i-1].depth);
 const angle=ecosystem.ecosystemAngleBlend(6.27,.01,.99);assert.ok(Math.abs(angle-6.27)<.1||Math.abs(angle+Math.PI*2-6.27)<.1);
});

test('Long holds and rapid hover changes freeze only one halo and resume by the shortest angle without a jump',()=>{
 const r=new (context().Engine)(canvasContext());r.setData(data);r.render(options());
 for(let cycle=0;cycle<12;cycle++){
  const key=r.nodes[cycle%r.areas.length].key,before={...r.screen.find(n=>n.key===key)};
  r.render(options({time:cycle*120+.2,hovered:key,focus:key}));
  r.render(options({time:cycle*120+100,hovered:key,focus:key}));const held={...r.screen.find(n=>n.key===key)};
  for(const axis of ['x','y','depth','scale','angle'])assert.ok(Math.abs(held[axis]-before[axis])<1e-9);
  const otherAngles=r.screen.filter(n=>n.role==='area'&&n.key!==key).map(n=>n.angle);assert.ok(otherAngles.some(a=>a!==held.angle));
  r.render(options({time:cycle*120+100.016}));const released=r.screen.find(n=>n.key===key);
  const angularStep=Math.abs(Math.atan2(Math.sin(released.angle-held.angle),Math.cos(released.angle-held.angle)));assert.ok(angularStep<.2);
  assert.ok(Math.hypot(released.x-held.x,released.y-held.y)<30);
 }
});
