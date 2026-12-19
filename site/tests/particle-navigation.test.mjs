import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {CircularParticleNavigation} from '../scripts/circular-particle-navigation.mjs';
import {researchAtlasData,researchAtlasParticles,researchAtlasAttributes} from '../scripts/research-atlas.mjs';
const research=JSON.parse(readFileSync(new URL('../src/content/research.json',import.meta.url),'utf8'));
const source=readFileSync(new URL('../src/motion/particle-navigation.js',import.meta.url),'utf8');
function particles(mode){return [...CircularParticleNavigation(mode,research).matchAll(/<circle [^>]+/g)].map(m=>{const attr=k=>m[0].match(new RegExp(k+'="([^" ]+)"'))?.[1],style=k=>m[0].match(new RegExp('--particle-'+k+':([^p]+)px'))?.[1];return {x:+attr('cx'),y:+attr('cy'),r:+attr('r'),opacity:+attr('opacity'),dx:+style('dx'),dy:+style('dy'),role:attr('data-particle-role'),group:attr('data-research-area-id')??Number(attr('data-particle-group')),id:attr('data-particle-id'),seed:attr('data-particle-seed')===undefined?undefined:Number(attr('data-particle-seed')),inertia:Number(attr('data-particle-inertia'))||1,extent:Number(attr('data-particle-extent'))||undefined,motionScale:Number(attr('data-particle-motion-scale'))||1};});}
test('Both fields retain bounded geometry, varied ambient phases and depth; light points away from cursor',()=>{
 const c=vm.createContext({});vm.runInContext(source,c);
 function targets(mode,time,pointer,energy){c.args={mode,time,pointer,energy};c.particles=particles(mode);return vm.runInContext('livingParticleTargets(particles,args.time,args.pointer,args.energy,args.mode)',c);}
 for(const mode of ['expand','converge']){
  const base=particles(mode);assert.equal(base.length,mode==='expand'?28:research.areas.reduce((n,a)=>n+1+a.topics.length,0));
  assert.notDeepEqual(targets(mode,0,{x:30,y:30},0),targets(mode,5,{x:30,y:30},0));
  for(const pointer of [{x:0,y:0},{x:60,y:60},{x:30,y:30}])for(const energy of [0,.5,1]){
   const result=targets(mode,8,pointer,energy);
   result.forEach((p,i)=>{
    for(const k of ['x','y','r','opacity','shadowX','shadowY','blur','alpha'])assert.ok(Number.isFinite(p[k]));
    assert.ok(Math.hypot(p.x-30,p.y-30)+p.r<=27.001);
    assert.ok(Math.hypot(p.x-base[i].x,p.y-base[i].y)<=(mode==='converge'?11.001:8.501));
    assert.ok(p.r<=base[i].r*1.221);assert.ok(p.alpha>=0&&p.alpha<=.25);
    if(!energy)assert.equal(p.alpha,0);
    if(pointer.x===0)assert.ok(p.shadowX>0&&p.shadowY>0);
    if(pointer.x===60)assert.ok(p.shadowX<0&&p.shadowY<0);
   });
   for(let i=0;i<result.length;i++)for(let j=i+1;j<result.length;j++)assert.ok(Math.hypot(result[i].x-result[j].x,result[i].y-result[j].y)>.15);
  }
 }
});
function events(){const listeners=new Map();return {listeners,addEventListener(t,f){if(!listeners.has(t))listeners.set(t,new Set());listeners.get(t).add(f);},removeEventListener(t,f){listeners.get(t)?.delete(f);},fire(t,e={}){for(const f of listeners.get(t)||[])f(e);}};}
function harness(reduced=false,mode='expand'){
 const points=particles(mode),nodes=points.map(p=>{
  const attrs={cx:String(p.x),cy:String(p.y),r:String(p.r),opacity:String(p.opacity)};
  return {attrs,dataset:{particleRole:p.role,particleGroup:p.group,researchAreaId:p.role?p.group:undefined,particleId:p.id,particleSeed:p.seed,particleInertia:p.inertia,particleExtent:p.extent,particleMotionScale:p.motionScale},getAttribute:k=>attrs[k],setAttribute(k,v){attrs[k]=String(v);},style:{getPropertyValue:k=>k==='--particle-dx'?p.dx+'px':p.dy+'px',removeProperty(k){delete this[k];}}};
 });
 function attach(node){node.remove=()=>{const i=nodes.indexOf(node);if(i>=0)nodes.splice(i,1);};return node;}
 nodes.forEach(attach);
 const svg={appendChild:node=>nodes.push(attach(node))},disc={getBoundingClientRect:()=>({left:0,top:0,width:60,height:60}),querySelector:()=>svg};
 const link={...events(),dataset:{particleNavigation:mode},hidden:false,querySelector:()=>disc,querySelectorAll:()=>nodes};
 const doc={...events(),hidden:false,querySelectorAll:()=>[link]},mq={...events(),matches:reduced},frames=new Map(),observers=[];let serial=0,now=0;
 doc.createElementNS=()=>({attrs:{},dataset:{},style:{},setAttribute(k,v){this.attrs[k]=String(v);},getAttribute(k){return this.attrs[k];}});
 const c=vm.createContext({researchData:research,researchAtlasData,researchAtlasParticles,researchAtlasAttributes,document:doc,matchMedia:()=>mq,requestAnimationFrame:f=>{frames.set(++serial,f);return serial;},cancelAnimationFrame:id=>frames.delete(id),IntersectionObserver:class{constructor(cb){this.cb=cb;this.disconnected=false;observers.push(this);}observe(){}disconnect(){this.disconnected=true;}}});vm.runInContext(source,c);
 const run=s=>vm.runInContext(s,c),step=(n=1)=>{for(let i=0;i<n;i++){const jobs=[...frames.values()];frames.clear();now+=1000/60;jobs.forEach(f=>f(now));}};
 return {c,link,doc,mq,frames,nodes,observers,run,step,visible:v=>observers.at(-1).cb([{target:link,isIntersecting:v}])};
}
test('RAF pauses offscreen, while hidden and for reduced motion; routing disposal removes listeners and restores particles',()=>{
 const h=harness();h.run('mountParticleNavigation()');assert.equal(h.frames.size,0);h.visible(true);h.step(10);assert.equal(h.frames.size,1);
 const p=h.nodes[0],before=p.attrs.cx;h.step(30);assert.notEqual(p.attrs.cx,before);
 h.link.fire('pointermove',{pointerType:'mouse',clientX:0,clientY:0});h.step(150);assert.ok(+p.style.filter.match(/rgba\(67,92,122,([\d.]+)/)[1]>=.15);
 const left=p.style.filter;h.link.fire('pointermove',{pointerType:'mouse',clientX:60,clientY:60});h.step(150);assert.notEqual(p.style.filter,left);
 h.link.fire('pointerleave');h.step(180);assert.match(p.style.filter,/0\.0000\)\)/);
 h.visible(false);assert.equal(h.frames.size,0);const paused=p.attrs.cx;h.step(60);assert.equal(p.attrs.cx,paused);
 h.visible(true);h.doc.hidden=true;h.doc.fire('visibilitychange');assert.equal(h.frames.size,0);
 h.doc.hidden=false;h.doc.fire('visibilitychange');assert.equal(h.frames.size,1);
 h.mq.matches=true;h.mq.fire('change');assert.equal(h.frames.size,0);assert.equal(p.style.filter,'none');
 h.mq.matches=false;h.mq.fire('change');assert.equal(h.frames.size,1);
 h.run('disposeParticleNavigation()');assert.equal(h.frames.size,0);assert.ok(h.observers[0].disconnected);
 for(const target of [h.link,h.doc,h.mq])for(const set of target.listeners.values())assert.equal(set.size,0);
 assert.equal(h.link.dataset.living,undefined);assert.equal(+p.attrs.cx,particles('expand')[0].x);
});
test('Data changes reuse retained SVG nodes and animated positions while adding and removing exact topic records',()=>{
 const h=harness(false,'converge');h.run('mountParticleNavigation()');h.visible(true);h.step(60);
 const retained=h.nodes[0],position=retained.attrs.cx,removed=h.nodes.find(n=>n.dataset.particleRole==='satellite');
 const changed=structuredClone(research),area=changed.areas.find(a=>a.id===removed.dataset.researchAreaId);
 const removedName=researchAtlasParticles(research).find(p=>p.id===removed.dataset.particleId).name;
 area.topics=area.topics.filter(t=>t!==removedName);area.topics.push('Explicit test-only registered topic');
 changed.areas.push({id:'test-area',title:'Test-only area',topics:[]});
 h.doc.fire('ccai:research-updated',{detail:changed});
 assert.equal(h.nodes.length,59);assert.ok(h.nodes.includes(retained));assert.equal(retained.attrs.cx,position);assert.ok(!h.nodes.includes(removed));
 const identities=[...h.nodes];h.step(90);for(const n of h.nodes)assert.ok(Number.isFinite(+n.attrs.cx));
 changed.areas.reverse();changed.areas.forEach(a=>a.topics.reverse());h.doc.fire('ccai:research-updated',{detail:changed});assert.deepEqual(h.nodes,identities);
 h.mq.matches=true;h.mq.fire('change');h.doc.fire('ccai:research-updated',{detail:{areas:[]}});assert.equal(h.nodes.length,0);assert.equal(h.frames.size,0);
 h.run('disposeParticleNavigation()');
});
test('Reduced motion starts static; touch pointer movement keeps native navigation without activating the field',()=>{
 const h=harness(true);h.run('mountParticleNavigation()');h.visible(true);assert.equal(h.frames.size,0);
 h.mq.matches=false;h.mq.fire('change');h.link.fire('pointermove',{pointerType:'touch',clientX:0,clientY:0});h.step(60);
 assert.match(h.nodes[0].style.filter,/0\.0000\)\)/);h.run('disposeParticleNavigation()');
});
test('Research Atlas matches registered areas and topics with stable group structure',()=>{
 const base=particles('converge'),cores=base.filter(p=>p.role==='core');assert.equal(cores.length,research.areas.length);
 assert.doesNotMatch(CircularParticleNavigation('converge',research),/<path|<line|<ellipse/);
 for(const core of cores){const satellites=base.filter(p=>p.role==='satellite'&&p.group===core.group);assert.equal(satellites.length,research.areas.find(a=>a.id===core.group).topics.length);for(const p of satellites)assert.ok(core.r/p.r>=3.8&&core.r/p.r<=4.6);}
 const c=vm.createContext({particles:base});vm.runInContext(source,c);
 for(const t of [0,5,25,100])for(const pointer of [{x:0,y:0},{x:30,y:30},{x:60,y:60}]){
  c.args={t,pointer};const targets=vm.runInContext('livingParticleTargets(particles,args.t,args.pointer,1,"converge")',c);
  const coreTargets=targets.filter((p,i)=>base[i].role==='core');
  for(let i=0;i<coreTargets.length;i++)for(let j=i+1;j<coreTargets.length;j++)assert.ok(Math.hypot(coreTargets[i].x-coreTargets[j].x,coreTargets[i].y-coreTargets[j].y)>coreTargets[i].r+coreTargets[j].r+1);
  targets.forEach((p,i)=>{if(base[i].role!=='satellite')return;const core=targets[base.findIndex(q=>q.role==='core'&&q.group===base[i].group)];assert.ok(Math.hypot(p.x-core.x,p.y-core.y)<11);assert.ok(p.blur<core.blur);});
 }
 const h=harness(false,'converge');h.run('mountParticleNavigation()');h.visible(true);h.link.fire('pointermove',{pointerType:'mouse',clientX:5,clientY:5});h.step(180);
 for(const p of h.nodes)assert.ok(Number.isFinite(+p.attrs.cx)&&Number.isFinite(+p.attrs.r));
 h.run('disposeParticleNavigation()');assert.equal(h.frames.size,0);
});

test('Hover gathers distinct research clusters toward the cursor and returns them smoothly on leave',()=>{
 const h=harness(false,'converge');h.run('mountParticleNavigation()');h.visible(true);h.step(120);
 const cores=h.nodes.filter(n=>n.dataset.particleRole==='core'),cursor={x:43,y:24};
 const distance=()=>cores.reduce((sum,n)=>sum+Math.hypot(+n.attrs.cx-cursor.x,+n.attrs.cy-cursor.y),0);
 const resting=distance(),before=cores.map(n=>({x:+n.attrs.cx,y:+n.attrs.cy}));
 h.link.fire('pointermove',{pointerType:'mouse',clientX:cursor.x,clientY:cursor.y});h.step();
 assert.ok(Math.hypot(+cores[0].attrs.cx-before[0].x,+cores[0].attrs.cy-before[0].y)<.15);
 h.step(240);assert.ok(distance()<resting-16,'Cluster centers should visibly approach the cursor');
 const gathered=cores.map(n=>({x:+n.attrs.cx,y:+n.attrs.cy}));
 h.link.fire('pointerleave');h.step(12);
 assert.ok(cores.reduce((sum,n,i)=>sum+Math.hypot(+n.attrs.cx-gathered[i].x,+n.attrs.cy-gathered[i].y),0)/cores.length<.3,'First 200ms of release should retain inertia');
 assert.ok(distance()<resting-10,'Gathering should persist briefly rather than snap back');
 h.step(360);assert.ok(distance()>resting-3,'Clusters should return toward their ambient arrangement');
 h.run('disposeParticleNavigation()');
});
