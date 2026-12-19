import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {CircularParticleNavigation} from '../scripts/circular-particle-navigation.mjs';
const source=readFileSync(new URL('../src/motion/particle-navigation.js',import.meta.url),'utf8');
function particles(mode){return [...CircularParticleNavigation(mode).matchAll(/<circle cx="([^"]+)" cy="([^"]+)" r="([^"]+)"[^>]+opacity="([^"]+)" style="--particle-dx:([^p]+)px;--particle-dy:([^p]+)px/g)].map(m=>({x:+m[1],y:+m[2],r:+m[3],opacity:+m[4],dx:+m[5],dy:+m[6]}));}
test('Both fields retain bounded geometry, varied ambient phases and depth; light points away from cursor',()=>{
 const c=vm.createContext({});vm.runInContext(source,c);
 function targets(mode,time,pointer,energy){c.args={mode,time,pointer,energy};c.particles=particles(mode);return vm.runInContext('livingParticleTargets(particles,args.time,args.pointer,args.energy,args.mode)',c);}
 for(const mode of ['expand','converge']){
  const base=particles(mode);assert.equal(base.length,28);
  assert.notDeepEqual(targets(mode,0,{x:30,y:30},0),targets(mode,5,{x:30,y:30},0));
  for(const pointer of [{x:0,y:0},{x:60,y:60},{x:30,y:30}])for(const energy of [0,.5,1]){
   const result=targets(mode,8,pointer,energy);
   result.forEach((p,i)=>{
    for(const k of ['x','y','r','opacity','shadowX','shadowY','blur','alpha'])assert.ok(Number.isFinite(p[k]));
    assert.ok(Math.hypot(p.x-30,p.y-30)+p.r<=27.001);
    assert.ok(Math.hypot(p.x-base[i].x,p.y-base[i].y)<=8.501);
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
function harness(reduced=false){
 const points=particles('expand'),nodes=points.map(p=>{
  const attrs={cx:String(p.x),cy:String(p.y),r:String(p.r),opacity:String(p.opacity)};
  return {attrs,getAttribute:k=>attrs[k],setAttribute(k,v){attrs[k]=String(v);},style:{getPropertyValue:k=>k==='--particle-dx'?p.dx+'px':p.dy+'px',removeProperty(k){delete this[k];}}};
 });
 const link={...events(),dataset:{particleNavigation:'expand'},hidden:false,querySelector:()=>({getBoundingClientRect:()=>({left:0,top:0,width:60,height:60})}),querySelectorAll:()=>nodes};
 const doc={...events(),hidden:false,querySelectorAll:()=>[link]},mq={...events(),matches:reduced},frames=new Map(),observers=[];let serial=0,now=0;
 const c=vm.createContext({document:doc,matchMedia:()=>mq,requestAnimationFrame:f=>{frames.set(++serial,f);return serial;},cancelAnimationFrame:id=>frames.delete(id),IntersectionObserver:class{constructor(cb){this.cb=cb;this.disconnected=false;observers.push(this);}observe(){}disconnect(){this.disconnected=true;}}});vm.runInContext(source,c);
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
test('Reduced motion starts static; touch pointer movement keeps native navigation without activating the field',()=>{
 const h=harness(true);h.run('mountParticleNavigation()');h.visible(true);assert.equal(h.frames.size,0);
 h.mq.matches=false;h.mq.fire('change');h.link.fire('pointermove',{pointerType:'touch',clientX:0,clientY:0});h.step(60);
 assert.match(h.nodes[0].style.filter,/0\.0000\)\)/);h.run('disposeParticleNavigation()');
});
