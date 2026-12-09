import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';import {createHash} from 'node:crypto';import vm from 'node:vm';
import {contactMagneticColors,contactMagneticScene,contactMagneticFallback} from '../scripts/contact-magnetic.mjs';
const read=p=>readFile(new URL(p,import.meta.url),'utf8');
test('CON-04 preserves the supplied 170-particle positions, attraction, palette and distance links',()=>{
 assert.deepEqual(contactMagneticColors,['#926B5B','#648CB8','#64766A','#435C7A']);
 for(const t of [0,3000,38000])for(const f of [0,.4,1]){
  const mx=530,my=140,scene=contactMagneticScene(t,mx,my,f);assert.equal(scene.particles.length,170);
  for(const p of scene.particles){const i=p.i,a=i*2.399963+t*.000045,r=15+Math.sqrt(i/170)*145,x=450+r*2.55*Math.cos(a)+18*Math.sin(t*.0004+i),y=185+r*Math.sin(a)+14*Math.cos(t*.0005+i*.7),d=Math.hypot(x-mx,y-my),w=f*Math.exp(-d*d/26000);assert.equal(p.x,x+(mx-x)*w*.68);assert.equal(p.y,y+(my-y)*w*.68);assert.equal(p.w,w);assert.equal(p.g,i%4);}
  let count=0;for(let i=0;i<170;i++)for(let j=i+1;j<170;j++)if(Math.hypot(scene.particles[i].x-scene.particles[j].x,scene.particles[i].y-scene.particles[j].y)<55)count++;assert.equal(scene.links.length,count);
  for(const l of scene.links){const d=Math.hypot(l.a.x-l.b.x,l.a.y-l.b.y);assert.equal(l.alpha,(.18+.5*Math.max(l.a.w,l.b.w))*(1-d/55));assert.equal(l.color,l.a.g===l.b.g?contactMagneticColors[l.a.g]:'#435C7A');}
 }
 const svg=contactMagneticFallback();assert.equal((svg.match(/<circle /g)||[]).length,170);assert.doesNotMatch(svg,/NaN|Infinity/);
});
test('Contact uses supplied copy and registered email without fabricated location or contacts',async()=>{
 const app=await read('../dist/app.js'),pages=JSON.parse(app.match(/^const pages = (.*);$/m)[1]),html=pages.contact.main;
 for(const text of ['CCAI LAB / CONTACT','Contact.','Every connection begins with a conversation.','Connect','Collaborate','Create',"Let's Connect.",'Find Our Lab.','A home for ideas, inquiry, and discovery.','Understanding Human, AI, and Society.'])assert.ok(html.includes(text),text);
 const emails=[...html.matchAll(/href="(mailto:[^"]+)"/g)].map(m=>m[1]);assert.equal(emails.length,5);assert.ok(emails.every(s=>s.startsWith('mailto:sangyuplee@yonsei.ac.kr')));
 assert.doesNotMatch(html,/<iframe|tel:|maps\.google|<dt>Office|<dt>Phone|Lab email pending/);
});
test('Contact runtime smooths attraction, restores it, pauses offscreen and cleans up; reduced motion is static',async()=>{
 const code=await read('../src/motion/contact-magnetic.js');
 function setup(reduced=false){
  const element=()=>({events:{},addEventListener(k,f){this.events[k]=f;},removeEventListener(k){delete this.events[k];},setAttribute(k,v){this[k]=v;}}),frames=new Map(),samples=[],ios=[],ros=[];let sequence=0;
  const ctx=new Proxy({},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)}),canvas={...element(),getContext:()=>ctx,getBoundingClientRect:()=>({left:0,top:0,width:900,height:370})},button=element(),root={dataset:{},querySelector:s=>s==='canvas'?canvas:button},document={...element(),hidden:false,getElementById:()=>root},mq={...element(),matches:reduced};
  const context=vm.createContext({document,devicePixelRatio:3,matchMedia:()=>mq,contactMagneticColors,contactMagneticScene:(...args)=>{samples.push(args);return contactMagneticScene(...args);},IntersectionObserver:class{constructor(fn){this.fn=fn;ios.push(this);}observe(){}disconnect(){this.closed=true;}},ResizeObserver:class{constructor(fn){this.fn=fn;ros.push(this);}observe(){}disconnect(){this.closed=true;}},requestAnimationFrame:fn=>{frames.set(++sequence,fn);return sequence;},cancelAnimationFrame:id=>frames.delete(id)});
  vm.runInContext(code+';mountContactMagnetic()',context);
  const step=t=>{const list=[...frames.values()];frames.clear();list.forEach(fn=>fn(t));};return {context,frames,samples,canvas,button,document,mq,ios,ros,step};
 }
 const e=setup();assert.equal(e.frames.size,0);assert.equal(e.canvas.width,1800);assert.equal(e.canvas.height,740);
 e.ios[0].fn([{isIntersecting:true}]);e.step(0);e.canvas.events.pointermove({pointerType:'mouse',clientX:600,clientY:200});e.step(1000/60);
 let s=e.samples.at(-1);assert.ok(Math.abs(s[1]-(450+150*.045))<1e-10);assert.ok(Math.abs(s[3]-.035)<1e-10);
 for(let i=2;i<=100;i++)e.step(i*1000/60);const peak=e.samples.at(-1)[3];assert.ok(peak>.95);
 e.canvas.events.pointerleave();e.step(101*1000/60);assert.ok(e.samples.at(-1)[3]>peak*.95);
 for(let i=102;i<=400;i++)e.step(i*1000/60);assert.ok(e.samples.at(-1)[3]<.0001);
 e.button.events.click();assert.equal(e.frames.size,0);assert.equal(e.button.textContent,'Play motion');e.button.events.click();assert.equal(e.frames.size,1);
 e.ios[0].fn([{isIntersecting:false}]);assert.equal(e.frames.size,0);e.ios[0].fn([{isIntersecting:true}]);e.document.hidden=true;e.document.events.visibilitychange();assert.equal(e.frames.size,0);
 e.document.hidden=false;e.document.events.visibilitychange();assert.equal(e.frames.size,1);e.mq.matches=true;e.mq.events.change();assert.equal(e.frames.size,0);assert.equal(e.samples.at(-1)[3],0);
 vm.runInContext('disposeContactMagnetic()',e.context);assert.equal(e.frames.size,0);assert.ok(e.ios[0].closed&&e.ros[0].closed);assert.deepEqual(Object.keys(e.canvas.events),[]);assert.deepEqual(Object.keys(e.document.events),[]);
 const r=setup(true);r.ios[0].fn([{isIntersecting:true}]);r.canvas.events.pointermove({pointerType:'mouse',clientX:100,clientY:100});assert.equal(r.frames.size,0);assert.ok(r.button.disabled);vm.runInContext('disposeContactMagnetic()',r.context);
 const touch=setup();touch.ios[0].fn([{isIntersecting:true}]);touch.step(0);touch.canvas.events.pointermove({pointerType:'touch',clientX:100,clientY:100});touch.step(16);assert.equal(touch.samples.at(-1)[3],0);vm.runInContext('disposeContactMagnetic()',touch.context);
});
test('Contact-only work keeps every other preview route unchanged',{skip:/const publicationPreviewSamples=\[\];/.test(await read('../dist/app.js'))},async()=>{
 const pages=JSON.parse((await read('../dist/app.js')).match(/^const pages = (.*);$/m)[1]);
 const before=JSON.parse(await read('./fixtures/pre-contact-route-hashes.json'));
 for(const [key,hash] of Object.entries(before))if(key!=='contact')assert.equal(createHash('sha256').update(JSON.stringify(pages[key])).digest('hex'),hash,key);
});
