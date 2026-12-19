import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import {researchAreaUniverseFallback} from '../scripts/research-area-universe.mjs';
import {researchOrbitPoint,researchOrbitScene,researchOrbitDepthPaths,researchOrbitFallback} from '../scripts/research-orbits.mjs';
const read=p=>readFile(new URL(p,import.meta.url),'utf8');
test('Research orbit projection, 25 curves and 75 depth-sorted particles reproduce the supplied equations',()=>{
 function supplied(a,j,rx,ry){const r=.58+j*.027,b=j*.618;let x=r*Math.cos(a),y=r*.72*Math.sin(a);const tilt=j*.57,z=y*Math.sin(tilt);y*=Math.cos(tilt);const X=x*Math.cos(b)-y*Math.sin(b),Y=x*Math.sin(b)+y*Math.cos(b),xx=X*Math.cos(ry)+z*Math.sin(ry),zz=-X*Math.sin(ry)+z*Math.cos(ry),yy=Y*Math.cos(rx)-zz*Math.sin(rx),depth=Y*Math.sin(rx)+zz*Math.cos(rx),scale=4.5/(4.5-depth);return {x:450+xx*148*1.2*scale,y:200+yy*148*scale,d:depth,s:scale};}
 for(const rx of [.35,-1,2])for(const ry of [.2,1,3])for(let j=0;j<25;j++)for(const a of [0,.8,3.2])assert.deepEqual(researchOrbitPoint(a,j,rx,ry),supplied(a,j,rx,ry));
 const {orbits,dots}=researchOrbitScene(3000);assert.equal(orbits.length,25);assert.ok(orbits.every(o=>o.points.length===201));assert.equal(dots.length,75);
 for(let i=1;i<dots.length;i++)assert.ok(dots[i].d>=dots[i-1].d);
 for(const p of dots){const angle=p.j*2.399+p.k*2.094+3000*.00045*(p.j%2?1:-1);assert.equal(p.x,supplied(angle,p.j,.35,.2).x);assert.equal(p.radius,(1.3+2.9*Math.sin(p.j*1.7+p.k)**4)*p.s);assert.equal(p.alpha,.45+.45*(p.d+1.5)/3);}
 for(const o of orbits)for(const p of o.points)assert.ok(p.x>0&&p.x<900&&p.y>0&&p.y<400);
 const svg=researchOrbitFallback();assert.equal((svg.match(/<path /g)||[]).length,50);assert.equal((svg.match(/<circle /g)||[]).length,76);assert.doesNotMatch(svg,/NaN|Infinity/);
});
test('Research hero layout follows the requested sequence without changing detailed content generation',async()=>{
 const html=await read('../src/pages/research.html');let previous=-1;for(const token of ['CCAI LAB / RESEARCH','{{text:research.001}}','{{text:research.002}}','id="research-areas-universe"','Humans','{{research:framework}}','{{research:content}}']){const at=html.indexOf(token);assert.ok(at>previous);previous=at;}
 assert.ok(html.includes('tabindex="0"'));assert.doesNotMatch(html,/signature-motion|research\.introduction/);
 const js=await read('../dist/app.js'),pages=JSON.parse(js.match(/^const pages = (.*);$/m)[1]);assert.ok(pages.research.main.includes(researchAreaUniverseFallback(JSON.parse(await read('../src/content/research.json')),JSON.parse(await read('../src/content/research-universe-mapping.json')))));assert.equal((pages.research.main.match(/data-research-area-graphic=/g)||[]).length,7);
 const css=await read('../src/styles/research-framework.css');assert.match(css,/touch-action:pan-y/);assert.match(css,/border-top:1px solid #926b5b/);assert.match(css,/border-top-color:#435c7a/);
});
test('Orbits preserve elapsed speed, pause, drag axes, visibility, reduced motion, touch cancellation and cleanup',async()=>{
 const events=()=>({events:{},addEventListener(k,fn){this.events[k]=fn;},removeEventListener(k){delete this.events[k];}}),frames=new Map(),ios=[],ros=[],samples=[];let next=0;
 const drawn=[];
 const ctx={setTransform(){},clearRect(){drawn.length=0;},translate(){},scale(){},beginPath(){},lineTo(){},moveTo(){},stroke(){},arc(x,y,r){if(r!==8)drawn.push({x,y});},fill(){}};
 const classes=new Set(),canvas={...events(),getContext:()=>ctx,getBoundingClientRect:()=>({left:0,top:0,width:450,height:200}),classList:{add:k=>classes.add(k),remove:k=>classes.delete(k)},setPointerCapture(id){this.capture=id;},hasPointerCapture(id){return this.capture===id;},releasePointerCapture(){this.capture=null;}};
 const button={...events(),setAttribute(k,v){this[k]=v;}},root={dataset:{},querySelector:s=>s==='canvas'?canvas:button},mq={...events(),matches:false},doc={...events(),hidden:false,getElementById:()=>root};
 class IO{constructor(fn){this.fn=fn;ios.push(this);}observe(){}disconnect(){this.closed=true;}}
 class RO{constructor(fn){this.fn=fn;ros.push(this);}observe(){}disconnect(){this.closed=true;}}
 const context=vm.createContext({document:doc,devicePixelRatio:3,matchMedia:()=>mq,IntersectionObserver:IO,ResizeObserver:RO,researchOrbitDepthPaths,researchOrbitScene:(...args)=>{samples.push(args);return researchOrbitScene(...args);},requestAnimationFrame:fn=>{frames.set(++next,fn);return next;},cancelAnimationFrame:id=>frames.delete(id)});
 const step=now=>{const f=[...frames.values()];frames.clear();f.forEach(fn=>fn(now));};
 vm.runInContext(await read('../src/motion/research-orbits.js')+';mountResearchOrbits()',context);
 assert.equal(frames.size,0);ros[0].fn([{contentRect:{width:450,height:200}}]);assert.equal(canvas.width,900);
 ios[0].fn([{isIntersecting:true}]);step(1000);step(1020);assert.equal(samples.at(-1)[0],20);assert.ok(Math.abs(samples.at(-1)[2]-(.2+20*.00014))<1e-12);
 button.events.click();assert.equal(frames.size,0);assert.equal(button.textContent,'Play');
 const before=samples.at(-1);canvas.events.pointerdown({pointerType:'mouse',button:0,pointerId:1,clientX:100,clientY:100});canvas.events.pointermove({pointerId:1,clientX:150,clientY:130});const drag=samples.at(-1);assert.equal(drag[0],before[0]);assert.ok(drag[1]<before[1]&&drag[2]>before[2]);canvas.events.pointercancel({pointerId:1});assert.equal(canvas.capture,null);
 button.events.click();step(5000);assert.equal(samples.at(-1)[0],20);step(6000);assert.equal(samples.at(-1)[0],60); // supplied dt cap 40
 ios[0].fn([{isIntersecting:false}]);assert.equal(frames.size,0);const count=samples.length;step(7000);assert.equal(samples.length,count);
 ios[0].fn([{isIntersecting:true}]);doc.hidden=true;doc.events.visibilitychange();assert.equal(frames.size,0);doc.hidden=false;doc.events.visibilitychange();assert.equal(frames.size,1);
 mq.matches=true;mq.events.change();assert.equal(frames.size,0);assert.equal(button.textContent,'Play');
 canvas.events.keydown({key:'Home',preventDefault(){}});assert.deepEqual(samples.at(-1).slice(1),[.35,.2]);
 // Hover bends both paths and particles, then releases gradually without changing camera rotation.
 mq.matches=false;mq.events.change();step(10000);
 canvas.events.pointermove({pointerType:'mouse',clientX:225,clientY:100});
 for(let i=1;i<=50;i++)step(10000+i*16);
 const displacement=()=>{const scene=researchOrbitScene(...samples.at(-1));return Math.max(...scene.dots.map((p,i)=>Math.hypot(p.x-drawn[i].x,p.y-drawn[i].y)));};
 const hover=displacement();assert.ok(hover>5,'visible hover displacement');
 canvas.events.pointerleave();step(10816);assert.ok(displacement()>hover*.7,'return starts gently');
 for(let i=2;i<=240;i++)step(10800+i*16);
 assert.ok(displacement()<hover*.05,'particles settle back onto their original orbits');
 mq.matches=true;mq.events.change();assert.equal(frames.size,0);
 vm.runInContext('disposeResearchOrbits()',context);assert.equal(frames.size,0);assert.ok(ios[0].closed&&ros[0].closed);assert.deepEqual(Object.keys(canvas.events),[]);assert.deepEqual(Object.keys(doc.events),[]);
});

test('Central dot is between clipped rear and front geometry in the fallback',()=>{
 const svg=researchOrbitFallback();assert.ok(svg.indexOf('data-depth="back"')<svg.indexOf('<circle cx="450" cy="200" r="8"'));assert.ok(svg.indexOf('<circle cx="450" cy="200" r="8"')<svg.indexOf('data-depth="front"'));
 for(const front of [false,true])for(const o of researchOrbitScene().orbits)for(const path of researchOrbitDepthPaths(o.points,front))for(const p of path)assert.ok(front?p.d>=0:p.d<=0);
});
