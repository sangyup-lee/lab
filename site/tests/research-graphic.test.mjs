import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import {researchGraphicSVG,ResearchGraphic,researchGraphicConfig} from '../scripts/research-graphic.mjs';
import {renderProjectCard,renderProjectDetail} from '../scripts/project-content.mjs';
const projects=JSON.parse(await readFile(new URL('../src/content/projects.json',import.meta.url),'utf8'));
test('Eight distinct project concepts have the requested geometry counts, palette and SVG ratio',()=>{
 const expectations={'particle-fields':['circle',160],'orbital-systems':['ellipse',25],'behavioral-trajectories':['path',38],'dynamic-networks':['circle',70],'organic-waves':['path',30],'information-flows':['path',48],'sound-patterns':['rect',46],'market-dynamics':['rect',31]};
 assert.equal(new Set(projects.map(p=>p.graphicType)).size,8);
 for(const p of projects){const svg=researchGraphicSVG(p),[tag,n]=expectations[p.graphicType];assert.equal((svg.match(new RegExp('<'+tag+'\\b','g'))||[]).length,n);assert.ok(svg.includes('viewBox="0 0 240 150"'));assert.ok(svg.includes('#F2F2ED'));assert.ok(!/<text|<image|<foreignObject|<script/.test(svg));for(const color of p.graphicColors)assert.ok(svg.includes(color));assert.ok(!/NaN|Infinity/.test(svg));}
});
test('Seeded graphics reproduce static output, animate by type and return exactly to their base state',()=>{
 for(const p of projects){assert.equal(researchGraphicSVG(p),researchGraphicSVG(p));assert.equal(researchGraphicSVG(p,20,0),researchGraphicSVG(p));assert.notEqual(researchGraphicSVG(p,5,1),researchGraphicSVG(p));assert.equal(researchGraphicSVG({...p,graphicMotion:false},5,1),researchGraphicSVG({...p,graphicMotion:false}));}
 const p=projects[0];assert.notEqual(researchGraphicSVG(p),researchGraphicSVG({...p,graphicSeed:987654}));
 assert.deepEqual(researchGraphicConfig({...p,graphicColors:['<bad>']} ).colors,['#926B5B','#648CB8','#64766A']);
});
test('Content and preserved photos survive; Projects and details share config while Home keeps photos',async()=>{
 const before=JSON.parse(await readFile(new URL('./fixtures/pre-project-graphics.json',import.meta.url),'utf8'));
 for(const p of projects){const unchanged={...p};for(const key of ['graphicType','graphicDensity','graphicColors','graphicSeed','graphicMotion','graphicAnimationSpeed','projectMedia'])delete unchanged[key];const original=before.find(q=>q.id===p.id);assert.equal(unchanged.visibility,'published');assert.deepEqual({...unchanged,visibility:original.visibility},original);const card=renderProjectCard(p,false,true),detail=renderProjectDetail(p,projects);assert.ok(card.includes(ResearchGraphic(p)));assert.ok(detail.main.includes(ResearchGraphic(p,0,0,true)));if(p.image){assert.ok(!renderProjectCard(p).includes('data-research-graphic'));assert.ok(renderProjectCard({...p,projectMedia:'image'},false,true).includes(p.image));}}
});
test('Card motion runs only on interaction, returns to its static graphic, and respects reduced motion and visibility',async()=>{
 const code=await readFile(new URL('../src/ui/research-graphics.js',import.meta.url),'utf8'),p=projects[0],base=researchGraphicSVG(p),callbacks=new Map(),frames=new Map(),observers=[];let next=0,now=0;
 const eventTarget=()=>({events:{},addEventListener(name,fn){this.events[name]=fn;},removeEventListener(name){delete this.events[name];}});
 const trigger=eventTarget(),element={dataset:{researchGraphic:encodeURIComponent(JSON.stringify(p))},innerHTML:base,closest:()=>trigger},mq={...eventTarget(),matches:false},document={...eventTarget(),hidden:false,querySelectorAll:()=>[element]};
 class Observer{constructor(fn){this.fn=fn;observers.push(this);}observe(){}disconnect(){this.disconnected=true;}}
 const context=vm.createContext({document,matchMedia:()=>mq,IntersectionObserver:Observer,researchGraphicSVG,requestAnimationFrame:fn=>{frames.set(++next,fn);return next;},cancelAnimationFrame:id=>frames.delete(id)});
 const advance=n=>{for(let i=0;i<n;i++){now+=1000/60;const pending=[...frames.values()];frames.clear();pending.forEach(fn=>fn(now));}};
 vm.runInContext(code+';mountResearchGraphics()',context);observers[0].fn([{target:element,isIntersecting:true}]);assert.equal(frames.size,0);
 trigger.events.pointerenter();advance(45);assert.notEqual(element.innerHTML,base);assert.ok(frames.size>0);
 trigger.events.pointerleave();advance(240);assert.equal(element.innerHTML,base);assert.equal(frames.size,0);
 mq.matches=true;mq.events.change();trigger.events.pointerenter();advance(20);assert.equal(element.innerHTML,base);assert.equal(frames.size,0);
 mq.matches=false;mq.events.change();advance(20);observers[0].fn([{target:element,isIntersecting:false}]);advance(2);assert.equal(frames.size,0);assert.equal(element.innerHTML,base);
 vm.runInContext('disposeResearchGraphics()',context);assert.equal(frames.size,0);assert.ok(observers[0].disconnected);assert.deepEqual(Object.keys(trigger.events),[]);
});
