import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {performance} from 'node:perf_hooks';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const source=read('src/motion/research-universe-model.js')+'\n'+read('src/motion/organic-convergence-model.js')+'\n'+read('src/motion/organic-convergence-renderer.js');
const data=JSON.parse(read('src/content/projects.json'));
function context(){const c=vm.createContext({performance,data});vm.runInContext(source+';this.Renderer=OrganicResearchConvergence;',c);return c;}
const ctx=()=>({...Object.fromEntries(['clearRect','beginPath','moveTo','lineTo','closePath','fill','stroke','arc','drawImage','fillText','quadraticCurveTo','fillRect'].map(k=>[k,()=>{}])),createLinearGradient:()=>({addColorStop(){}})});
function options(overrides={}){return {w:1100,h:410,time:0,dt:1/60,yaw:0,pitch:-.12,roll:0,zoom:1,pointer:{x:550,y:205,force:0},focus:null,selected:null,hovered:null,domain:'all',matches:()=>true,reduced:false,...overrides};}
test('Ribbon geometry is continuous, nonuniform and genuinely three dimensional',()=>{
 const c=context();for(let g=0;g<3;g++)for(let i=0;i<=40;i++){
  const a=c.convergenceRibbon(g,i/40,1,12),b=c.convergenceRibbon(g,i/40,1,12.001);
  assert.ok(Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)<.001);
  const center=c.convergenceRibbon(g,i/40,0,12);const width=Math.hypot(a.x-center.x,a.y-center.y,a.z-center.z);if(i===0||i===40)assert.ok(width<1e-12);else assert.ok(width>0);
 }
 const samples=Array.from({length:50},(_,i)=>c.convergenceRibbon(1,i/49,0,8));
 assert.ok(Math.max(...samples.map(p=>p.z))-Math.min(...samples.map(p=>p.z))>.3);
});
test('Refined surface exactly reproduces the supplied reference at equal time, cursor and unit spread',()=>{
 const c=context(),reference=vm.createContext({t:0,px:0,py:0,reduced:false});
 vm.runInContext(read('tests/fixtures/organic-convergence-surface.js'),reference);
 for(const time of [0,3.7,24])for(const cursor of [{x:0,y:0},{x:.25,y:-.2}]){
  reference.t=time;reference.px=cursor.x;reference.py=cursor.y;
  for(let g=0;g<3;g++)for(const u of [0,.1,.37,.6,1])for(const v of [-1,0,.44,1]){
   const actual=c.convergenceRibbon(g,u,v,time,1,{},cursor),expected=reference.surface(u,g,v);
   for(const axis of ['x','y','z'])assert.ok(Math.abs(actual[axis]-expected[axis])<1e-12);
  }
 }
});
test('Asymmetric quintic envelopes vanish at both ends and match the authoritative fade functions',()=>{
 const c=context(),reference=vm.createContext({t:0,px:0,py:0,reduced:false});vm.runInContext(read('tests/fixtures/organic-convergence-surface.js'),reference);
 for(let g=0;g<3;g++)for(let i=0;i<=100;i++){const u=i/100;assert.equal(c.convergenceEdgeFade(u,g),reference.edgeFade(u,g));assert.equal(c.convergenceSmootherstep(u),reference.smootherstep(u));}
 for(let g=0;g<3;g++){assert.equal(c.convergenceEdgeFade(0,g),0);assert.equal(c.convergenceEdgeFade(1,g),0);assert.ok(c.convergenceEdgeFade(.5,g)>.999);assert.ok(c.convergenceEdgeFade(.001,g)<1e-5);}
 assert.notEqual(c.convergenceEdgeFade(.12,0),c.convergenceEdgeFade(.12,1));
});
test('Version 4 local normals, lifted positions and perspective match the supplied equations',()=>{
 const c=context(),reference=vm.createContext({t:0,px:0,py:0,reduced:false,w:1100,h:410,scale:Math.min(1100/6.25,410/3.5)});vm.runInContext(read('tests/fixtures/organic-convergence-v4.js'),reference);
 for(const t of [0,3.7,24])for(const cursor of [{x:0,y:0},{x:.25,y:-.2}]){
  reference.t=t;reference.px=cursor.x;reference.py=cursor.y;
  for(let g=0;g<3;g++)for(const u of [0,.11,.37,.61,.89,1])for(const v of [-.97,0,.71]){
   const a=c.convergenceSurfaceFrame(g,u,v,t,1,{},cursor),b=reference.ribbonFrame(u,g,v);
   for(const k of ['nx','ny','nz'])assert.ok(Math.abs(a[k]-b[k])<1e-10);
   for(const height of [-.11,.014,.138]){
    const actual=c.convergenceLiftFromRibbon(a,height),expected=reference.liftFromRibbon(b,height);for(const k of ['x','y','z'])assert.ok(Math.abs(actual[k]-expected[k])<1e-12);
    const project=c.convergenceProjector(1100,410,.10+cursor.x*.54+Math.sin(t*.13)*.08,-.15+cursor.y*.35,0,1,[]),screen=project(actual),ref=reference.project(expected);
    assert.ok(Math.abs(screen.x-ref.x)<1e-10);assert.ok(Math.abs(screen.y-ref.y)<1e-10);assert.ok(Math.abs(screen.scale-ref.f)<1e-12);
   }
  }
 }
});
test('Surface-constrained motion stays on the local normal, small radii match V4 and stable IDs survive edits',()=>{
 const c=context(),model=c.buildResearchUniverse(data),r=new c.Renderer(ctx(),()=>null);
 assert.equal(c.convergenceQuality(1100,20).nodeRadius,5.4);assert.equal(c.convergenceQuality(331,20).nodeRadius,3.4);
 for(let frame=0;frame<50;frame++){
  const time=frame/30;r.render(model,options({time,dt:1/30}));
  for(const p of r.screen){const state=r.states.get(p.id),local=state.local,offset=Math.hypot(state.x-local.p.x,state.y-local.p.y,state.z-local.p.z);assert.ok(Math.abs(offset-Math.abs(state.parameter.z))<1e-10);assert.ok(offset<.14);assert.ok(Math.hypot(p.x-p.beforeX,p.y-p.beforeY)<=2.500001);}
 }
 const id=model.nodes[0].id,state=r.states.get(id),slot=r.slots.get(id);
 const changed=c.buildResearchUniverse([...data.map(p=>p.id===id?{...p,title:'TEST edit title'}:p),{...data[0],id:'test-new',title:'TEST ONLY'}]);r.render(changed,options({time:50/30}));
 assert.equal(r.states.get(id),state);assert.equal(r.slots.get(id).seed,slot.seed);assert.equal(r.slots.get(id).speed,slot.speed);assert.equal(r.screen.length,21);assert.equal(r.screen.find(p=>p.id===id).title,'TEST edit title');
 const deleted=c.buildResearchUniverse(data.map(p=>p.id===id?{...p,deleted:true}:p));r.render(deleted,options());assert.equal(r.projected.has(id),false);assert.equal(r.screen.length,19);
});
test('Atmospheric sprites use the exact transparent reference stops and no bead border/shadow gradient',()=>{
 const c=context(),gradients=[],fills=[],makeCanvas=()=>({getContext:()=>({createRadialGradient(...args){const g={args,stops:[],addColorStop(...stop){this.stops.push(stop);}};gradients.push(g);return g;},fillRect(...args){fills.push(args);}})});
 const sprites=c.convergenceCreateSprites('#648CB8',makeCanvas);assert.ok(sprites.base&&sprites.glow);
 assert.deepEqual(gradients[0].args,[52,49,0,64,64,57]);assert.deepEqual(gradients[1].args,[64,64,0,64,64,62]);
 assert.deepEqual(gradients[0].stops,[[0,'#D9E6F1'],[.28,'rgba(100,140,184,0.7)'],[.48,'#648CB8'],[.66,'rgba(100,140,184,0.87)'],[.84,'rgba(100,140,184,0.27)'],[1,'rgba(100,140,184,0)']]);
 assert.deepEqual(gradients[1].stops,[[0,'rgba(100,140,184,0.29)'],[.38,'rgba(100,140,184,0.19)'],[.7,'rgba(100,140,184,0.07)'],[1,'rgba(100,140,184,0)']]);
 assert.ok(sprites.micro);assert.deepEqual(gradients[2].args,[19,17,0,24,24,23]);
 assert.deepEqual(gradients[2].stops,[[0,'rgba(217,230,241,0.92)'],[.22,'rgba(100,140,184,0.7)'],[.4,'rgba(100,140,184,0.63)'],[.6,'rgba(100,140,184,0.34)'],[.8,'rgba(100,140,184,0.1)'],[1,'rgba(100,140,184,0)']]);
 assert.deepEqual(fills,[[0,0,128,128],[0,0,128,128],[0,0,48,48]]);
});
test('Each sphere draws only cached base/glow images; hover interpolates enlargement, glow and contextual fading',()=>{
 const c=context(),model=c.buildResearchUniverse(data),images=[];let arcs=0;
 const canvas={...ctx(),drawImage(...args){images.push(args);},arc(){arcs++;}},sprites={base:{kind:'base'},glow:{kind:'glow'},micro:{kind:'micro'}};
 const r=new c.Renderer(canvas,()=>sprites);r.render(model,options());
 assert.equal(images.length,model.nodes.length*2+r.commands.filter(p=>['dust','contact'].includes(p.kind)).length);assert.equal(arcs,0,'neither project spheres nor micro-spheres receive hard circles');
 const id=model.nodes[0].id,initial=r.screen.find(p=>p.id===id).r;
 for(let i=0;i<100;i++)r.render(model,options({focus:id,hovered:id}));
 const focused=r.screen.find(p=>p.id===id);assert.ok(focused.glow>.99);assert.ok(focused.r>initial*1.30);
 assert.ok(r.screen.filter(p=>p.id!==id).every(p=>p.alpha>.30&&p.alpha<.32));
 for(let i=0;i<120;i++)r.render(model,options());assert.ok(r.screen.find(p=>p.id===id).glow<.001);assert.ok(r.screen.every(p=>p.alpha>.99));
});
test('Sustained frame pressure lowers decoration LOD while all data spheres remain present',()=>{
 const c=context(),model=c.buildResearchUniverse(data),r=new c.Renderer(ctx(),()=>null);
 for(let i=0;i<150;i++)r.render(model,options({dt:.04,time:i*.04}));
 assert.equal(r.level,.65);assert.ok(r.decoration<.7);assert.ok(r.commands.filter(p=>p.kind==='dust').length<147);assert.equal(r.screen.length,model.nodes.length);
 assert.ok(c.convergenceQuality(331,100).nodeRadius<c.convergenceQuality(331,20).nodeRadius);
});
test('Hover pins screen position and depth across flowing ribbons, camera changes and neighbouring collisions; release rejoins smoothly',()=>{
 const c=context(),model=c.buildResearchUniverse(data),r=new c.Renderer(ctx(),()=>null);
 r.render(model,options());const id=model.nodes[0].id,otherId=model.nodes[1].id,p=r.screen.find(p=>p.id===id),before={x:p.x,y:p.y,depth:p.depth,scale:p.scale},other={...r.screen.find(p=>p.id===otherId)};
 r.holdProject(id);const held=r.held;
 for(let i=1;i<=90;i++){
  r.render(model,options({time:i/30,dt:1/30,yaw:Math.sin(i/30)*.15,pointer:{x:700+i,y:110+i,force:1},focus:id,hovered:id}));
  const p=r.screen.find(p=>p.id===id);for(const key of ['x','y','depth','scale'])assert.equal(p[key],before[key]);assert.equal(r.held,held);
 }
 const moved=r.screen.find(p=>p.id===otherId);assert.ok(Math.hypot(moved.x-other.x,moved.y-other.y)>5);
 assert.ok(r.screen.find(p=>p.id===id).glow>.99);
 r.releaseHold();r.render(model,options({time:3+1/60}));const first=r.screen.find(p=>p.id===id);
 assert.ok(Math.hypot(first.x-before.x,first.y-before.y)<1,'release should begin without a position jump');
 for(let i=2;i<190;i++)r.render(model,options({time:3+i/60}));
 assert.equal(r.held,null);assert.equal(r.states.get(id).returnPose,null);assert.equal(r.screen.length,20);
 r.holdProject(id);r.releaseHold(true);assert.equal(r.held,null);assert.equal(r.states.get(id).returnPose,null);
});
test('Collision buckets are reused and a pinned sphere is never displaced',()=>{
 const c=context(),scratch={cells:new Map(),pool:[]},points=[{x:10,y:10,pinned:true},{x:10.1,y:10.1},{x:10.3,y:10.2}];
 c.convergenceSeparate(points,5,2,scratch);assert.deepEqual(points[0],{x:10,y:10,pinned:true});assert.ok(Math.hypot(points[1].x-10,points[1].y-10)>.2);
 const cells=scratch.cells;c.convergenceSeparate(points,5,2,scratch);assert.equal(scratch.cells,cells);
});
test('One public node per record; only recorded weights determine membership, neutral records remain neutral',()=>{
 const c=context(),before=JSON.stringify(data),model=c.buildResearchUniverse(data);
 assert.equal(model.nodes.length,20);assert.equal(new Set(model.nodes.map(p=>p.id)).size,20);
 assert.equal(JSON.stringify(data),before);
 const p=c.buildResearchUniverse([{id:'one',relevance:{humans:100,ai:0,society:0}},{id:'neutral',keywords:['AI'],researchAreaIds:['human-ai-interaction']}]).nodes;
 const slot={u:.4,lane:0,seed:0},a=c.convergenceProjectTarget(p[0],slot,0,1),frame=c.convergenceSurfaceFrame(0,.4,0,0),expected=c.convergenceLiftFromRibbon(frame,.0725);
 for(const axis of ['x','y','z'])assert.ok(Math.abs(a[axis]-expected[axis])<1e-12);assert.equal(p[1].weights,null);assert.equal(p[1].color,'#435C7A');
});
test('Project nodes follow their recorded dominant ribbon continuously instead of floating in an average plane',()=>{
 const c=context(),model=c.buildResearchUniverse(data),slots=new Map(c.convergenceLayout(model).map(s=>[s.id,s]));
 const snapshot=JSON.stringify(data);let low=Infinity,high=-Infinity;
 for(const t of [0,3,9,20])for(const p of model.nodes){
  const slot=slots.get(p.id),target=c.convergenceProjectTarget(p,slot,t,1),next=c.convergenceProjectTarget(p,slot,t+.01,1);
  const carrier=p.weights.indexOf(Math.max(...p.weights)),anchor=c.convergenceRibbon(carrier,target.u,target.lane,t);
  const length=Math.hypot(target.x-anchor.x,target.y-anchor.y,target.z-anchor.z);assert.ok(Math.abs(length-Math.abs(target.height))<1e-12);assert.ok(length<.14);
  assert.ok(Math.abs(target.z-anchor.z-target.zoffset)<1e-12);
  assert.ok(Math.hypot(target.x-next.x,target.y-next.y,target.z-next.z)<.02);
  low=Math.min(low,target.z);high=Math.max(high,target.z);
 }
 assert.ok(high-low>1.3,'project nodes must occupy front and back ribbon depths');assert.equal(JSON.stringify(data),snapshot);
});
test('Reference depth offsets interleave foreground and background spheres with depth-sorted ribbons',()=>{
 const c=context();
 const r=new c.Renderer(ctx(),()=>null),model=c.buildResearchUniverse(data);let front=0,behind=0;
 for(let i=0;i<80;i++){
  r.render(model,options({time:i*.1,dt:.1}));
  for(const p of r.screen){if(p.surfaceVisibility<1)behind++;if(p.surfaceVisibility>.99)front++;}
  for(let j=1;j<r.commands.length;j++)assert.ok(r.commands[j].depth>=r.commands[j-1].depth);
 }
 assert.ok(front>0&&behind>0,'nodes must be visibly interleaved with translucent ribbons');
});
test('20/30/50/100 layouts preserve every project, finite projected positions and adapt decoration before data',()=>{
 const c=context();let firstDust=0;
 for(const count of [20,30,50,100]){
  const fixture=Array.from({length:count},(_,i)=>({...data[i%data.length],id:'fixture-'+i})),model=c.buildResearchUniverse(fixture),r=new c.Renderer(ctx(),()=>null);
  for(let i=0;i<20;i++)r.render(model,options({time:i/30}));
  assert.equal(r.screen.length,count);assert.equal(r.states.size,count);assert.equal(new Set(r.screen.map(p=>p.id)).size,count);
  for(const p of r.screen){assert.ok(Number.isFinite(p.x)&&Number.isFinite(p.y)&&Number.isFinite(p.r));assert.ok(p.x>=14&&p.x<=1086&&p.y>=20&&p.y<=380);}
  if(count===20)firstDust=r.quality.dust;else assert.ok(r.quality.dust<=firstDust);
  assert.ok(r.collisionChecks<count*count*2,'spatial grid avoids unconditional all-pairs scans');
  r.level=.65;r.render(model,options());assert.equal(r.screen.length,count);assert.ok(r.quality.filaments<14);
  r.dispose();assert.equal(r.states.size,0);assert.equal(r.projected.size,0);
 }
});
test('Filtering fades nodes without changing identity or restarting motion; updates preserve retained states',()=>{
 const c=context(),model=c.buildResearchUniverse(data),r=new c.Renderer(ctx(),()=>null);
 r.render(model,options());const id=model.nodes[0].id,state=r.states.get(id),slot=r.slots.get(id),x=state.x;
 for(let i=0;i<100;i++)r.render(model,options({matches:p=>p.id===id}));
 assert.equal(r.states.get(id),state);assert.equal(r.slots.get(id),slot);assert.equal(state.x,x);
 assert.ok(r.screen.find(p=>p.id!==id).alpha<.11);assert.equal(r.screen.find(p=>p.id===id).alpha,1);
 const next=c.buildResearchUniverse(data.slice(0,-1));r.render(next,options());assert.equal(r.states.get(id),state);assert.equal(r.states.size,19);
 assert.equal(r.projected.has(model.nodes.at(-1).id),false);
});
test('Pointer parallax, drag axes and mobile fitting affect depth without dropping nodes',()=>{
 const c=context(),model=c.buildResearchUniverse(data),r=new c.Renderer(ctx(),()=>null);
 const a=r.render(model,options()).map(p=>({...p}));const b=r.render(model,options({pointer:{x:900,y:100,force:1}}));assert.notEqual(a[0].x,b[0].x);
 for(const size of [[331,330],[1100,410]])for(const yaw of [0,1,2]){
  r.render(model,options({w:size[0],h:size[1],yaw,pitch:.7}));assert.equal(r.screen.length,20);
  r.screen.forEach(p=>assert.ok(p.x>=14&&p.x<=size[0]-14&&p.y>=20&&p.y<=size[1]-30));
 }
});
test('Only actual shared-keyword/explicit relations are rendered and feature flags do not enlarge base nodes',()=>{
 const c=context(),r=new c.Renderer(ctx(),()=>null),model=c.buildResearchUniverse(data);
 r.render(model,options());for(const p of r.screen)assert.ok(Math.abs(p.r/p.scale/r.slots.get(p.id).size-r.quality.nodeRadius)<1e-10);
 const base=r.screen.map(p=>p.r);r.render(c.buildResearchUniverse(data.map(p=>({...p,featured:!p.featured}))),options());assert.deepEqual(r.screen.map(p=>p.r),base);
 const keys=new Set(model.links.map(l=>[l.a,l.b].sort().join('|')));
 for(const links of r.focusLinks.values())for(const l of links)assert.ok(keys.has([l.a,l.b].sort().join('|')));
});

function lifecycle(){
 const handlers=()=>{const listeners=new Map();return {listeners,addEventListener(k,f){if(!listeners.has(k))listeners.set(k,new Set());listeners.get(k).add(f);},removeEventListener(k,f){listeners.get(k)?.delete(f);},fire(k,e={}){for(const f of listeners.get(k)||[])f(e);}};};
 const frames=new Map(),timers=new Map(),observers=[];let serial=0,now=0,gradients=0;
 const context2d={...ctx(),setTransform(){},createRadialGradient:()=>{gradients++;return {addColorStop(){}};}};
 const canvas={...handlers(),dataset:{},style:{},getContext:()=>context2d,getBoundingClientRect:()=>({left:0,top:0,width:1100,height:410}),hasPointerCapture:()=>false};
 const tooltip={hidden:true,style:{},textContent:'',offsetWidth:280,offsetHeight:80},live={textContent:''},fallback={hidden:true},stage={style:{}},featured={...handlers(),innerHTML:''};
 const grid={...handlers(),replaceChildren(){},querySelectorAll:()=>[],innerHTML:''},input={value:'all'},status={textContent:''};
 const list={...handlers(),querySelector:s=>s==='.hy-grid'?grid:s==='.filter-status'?status:input,querySelectorAll:()=>[]};
 const root={...handlers(),querySelector:s=>s==='canvas'?canvas:s==='.universe-tooltip'?tooltip:s==='.universe-live'?live:s==='.universe-fallback'?fallback:s==='.universe-stage'?stage:null,querySelectorAll:()=>[],scrollIntoView(){}};
 const doc={...handlers(),hidden:false,querySelector:s=>s==='.research-universe'?root:s==='[data-universe-list]'?list:s==='[data-featured-projects]'?featured:s==='[data-featured-empty]'?fallback:null,querySelectorAll:()=>[],createElement:()=>({width:0,height:0,getContext:()=>context2d})};
 const mq={...handlers(),matches:false};
 const c=vm.createContext({performance,projectSeed:data,researchData:JSON.parse(read('src/content/research.json')),window:{innerWidth:1280},document:doc,devicePixelRatio:1,matchMedia:()=>mq,
  requestAnimationFrame:f=>{frames.set(++serial,f);return serial;},cancelAnimationFrame:id=>frames.delete(id),setInterval:f=>{timers.set(++serial,f);return serial;},clearInterval:id=>timers.delete(id),AbortController,
  fetch:async()=>({ok:false,status:500}),renderProjectCard:()=>'',mountResearchGraphics(){},projectMatchesFilters:()=>true,projectEscape:String,projectTagDefinitions:()=>[],projectTagIds:()=>[],pages:{},
  ResizeObserver:class{constructor(cb){this.cb=cb;observers.push(this);}observe(){this.cb();}disconnect(){this.disconnected=true;}},
  IntersectionObserver:class{constructor(cb){this.cb=cb;observers.push(this);}observe(){this.cb([{isIntersecting:true}]);}disconnect(){this.disconnected=true;}}});
 vm.runInContext(source+'\n'+read('src/motion/research-universe.js'),c);
 const run=s=>vm.runInContext(s,c),step=n=>{for(let i=0;i<n;i++){now+=1000/60;const jobs=[...frames.values()];frames.clear();jobs.forEach(f=>f(now));}};
 return {run,step,frames,timers,canvas,doc,mq,observers,gradients:()=>gradients,targets:[canvas,doc,mq,root,list,featured,grid]};
}
test('Repeated routes retain one animation loop and clean resources; hidden/offscreen/reduced-motion pause correctly',()=>{
 const h=lifecycle();for(let route=0;route<5;route++){
  const before=h.gradients();h.run('mountResearchUniverse()');h.step(5);assert.equal(h.frames.size,1);assert.equal(h.timers.size,1);assert.equal(h.canvas.dataset.projectCount,'20');
  const cached=h.gradients();assert.equal(cached-before,9);h.step(8);assert.equal(h.gradients(),cached,'nine palette sprites must be reused across frames');
  h.doc.hidden=true;h.doc.fire('visibilitychange');assert.equal(h.frames.size,0);
  h.doc.hidden=false;h.doc.fire('visibilitychange');h.step(2);assert.equal(h.frames.size,1);
  h.observers.at(-1).cb([{isIntersecting:false}]);assert.equal(h.frames.size,0);h.observers.at(-1).cb([{isIntersecting:true}]);h.step(2);
  h.mq.matches=true;h.mq.fire('change');h.step(2);assert.equal(h.frames.size,0);
  h.mq.matches=false;h.mq.fire('change');h.step(2);assert.equal(h.frames.size,1);
  h.run('disposeResearchUniverse()');assert.equal(h.frames.size,0);assert.equal(h.timers.size,0);
  for(const target of h.targets)for(const set of target.listeners.values())assert.equal(set.size,0);
 }
 assert.ok(h.observers.every(o=>o.disconnected));
});
