import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import vm from 'node:vm';
import {researchAreaGraphicIds,researchAreaScene,researchAreaSVG,ResearchAreaGraphic} from '../scripts/research-area-graphic.mjs';
import {renderResearchFramework} from '../scripts/research-page.mjs';
import {renderResearchFramework as previous} from './fixtures/pre-area-graphics-research-page.mjs';
const read=async p=>readFile(new URL(p,import.meta.url),'utf8');
test('Six research graphics have exact requested geometry, palette, independent forms and stable static rendering',()=>{
 const scenes=researchAreaGraphicIds.map(id=>researchAreaScene(id));
 const count=(i,kind)=>scenes[i].filter(s=>s.kind===kind).length;
 assert.equal(count(0,'circle'),330);assert.equal(count(0,'bezier'),13);
 assert.equal(count(1,'ellipse'),21);assert.equal(count(1,'circle'),22);
 scenes[1].filter(s=>s.kind==='ellipse').forEach((e,j)=>{assert.equal(e.rx,85+j*6);assert.equal(e.ry,25+j*2.3);assert.equal(e.rotation,j*.19);});
 assert.equal(count(2,'circle'),115);assert.ok(count(2,'line')>0);
 assert.equal(count(3,'line'),66);assert.equal(count(3,'circle'),95);
 assert.equal(count(4,'line'),36);assert.equal(count(4,'circle'),72);
 assert.equal(count(5,'circle'),46*24);assert.ok(count(5,'line')<30);
 for(const id of researchAreaGraphicIds){const svg=researchAreaSVG(id);assert.equal(svg,researchAreaSVG(id));assert.match(svg,/viewBox="0 0 800 340"/);assert.doesNotMatch(svg,/<text|<image|<script|NaN|Infinity/);assert.notDeepEqual(researchAreaScene(id,20),researchAreaScene(id));}
 assert.equal(new Set(researchAreaGraphicIds.map(researchAreaSVG)).size,6);
});
test('All scenes keep curves, moving nodes and orbital extents inside the logical frame',()=>{
 const within=(x,y,r=0)=>{assert.ok(x-r>=0&&x+r<=800,`x=${x} r=${r}`);assert.ok(y-r>=0&&y+r<=340,`y=${y} r=${r}`);};
 for(const id of researchAreaGraphicIds)for(const t of [0,7,30,120])for(const s of researchAreaScene(id,t,1)){
  assert.ok(['#926B5B','#648CB8','#64766A','#435C7A'].includes(s.color));assert.ok(s.alpha>0&&s.alpha<=1);
  if(s.kind==='circle')within(s.x,s.y,s.r);
  else if(s.kind==='ellipse'){const x=Math.hypot(s.rx*Math.cos(s.rotation),s.ry*Math.sin(s.rotation)),y=Math.hypot(s.rx*Math.sin(s.rotation),s.ry*Math.cos(s.rotation));within(s.x-x,s.y-y);within(s.x+x,s.y+y);}
  else s.points.forEach(p=>within(...p));
 }
});
test('Only six old image wrappers change; all research prose, layout, project links and original image files survive',async()=>{
 const data=JSON.parse(await read('../src/content/research.json')),projects=JSON.parse(await read('../src/content/projects.json'));
 const before=previous(data,projects),after=renderResearchFramework(data,projects);
 assert.equal(after.framework,before.framework);
 const old=before.content.match(/<div class="media"><img[^>]+><\/div>/g);assert.equal(old.length,6);
 let expected=before.content;data.areas.forEach((a,i)=>{expected=expected.replace(old[i],ResearchAreaGraphic(a.id));});assert.equal(after.content,expected);
 for(const image of new Set(old.map(s=>s.match(/src="\.\/assets\/([^"]+)"/)[1])))await access(new URL('../public/assets/'+image,import.meta.url));
});
test('Research animation stops offscreen/hidden, resumes without a time jump, supports reduced motion and disposes cleanly',async()=>{
 const events=()=>({events:{},addEventListener(k,fn){this.events[k]=fn;},removeEventListener(k){delete this.events[k];}}),frames=new Map(),ios=[],ros=[];let next=0,now=0,draws=0;
 const ctx={setTransform(){},clearRect(){draws++;},translate(){},scale(){},beginPath(){},arc(){},fill(){},ellipse(){},moveTo(){},bezierCurveTo(){},lineTo(){},stroke(){}};
 const canvas={getContext:()=>ctx},element={...events(),dataset:{researchAreaGraphic:researchAreaGraphicIds[0]},querySelector:()=>canvas,removeAttribute(k){if(k==='data-animated')delete this.dataset.animated;}},mq={...events(),matches:false},doc={...events(),hidden:false,querySelectorAll:()=>[element]};
 class IO{constructor(fn){this.fn=fn;ios.push(this);}observe(){}disconnect(){this.closed=true;}}
 class RO{constructor(fn){this.fn=fn;ros.push(this);}observe(){}disconnect(){this.closed=true;}}
 const context=vm.createContext({document:doc,devicePixelRatio:3,matchMedia:()=>mq,IntersectionObserver:IO,ResizeObserver:RO,researchAreaScene,requestAnimationFrame:fn=>{frames.set(++next,fn);return next;},cancelAnimationFrame:id=>frames.delete(id)});
 const advance=n=>{for(let i=0;i<n;i++){now+=1000/60;const fs=[...frames.values()];frames.clear();fs.forEach(fn=>fn(now));}};
 vm.runInContext(await read('../src/ui/research-area-graphics.js')+';mountResearchAreaGraphics()',context);
 ros[0].fn([{target:element,contentRect:{width:400,height:340}}]);assert.equal(canvas.width,800);assert.equal(frames.size,0);
 ios[0].fn([{target:element,isIntersecting:true}]);advance(12);assert.ok(draws>1);assert.equal(element.dataset.animated,'true');
 ios[0].fn([{target:element,isIntersecting:false}]);const count=draws;advance(12);assert.equal(draws,count);assert.equal(frames.size,0);
 ios[0].fn([{target:element,isIntersecting:true}]);doc.hidden=true;doc.events.visibilitychange();advance(6);assert.equal(frames.size,0);
 doc.hidden=false;doc.events.visibilitychange();advance(4);assert.ok(draws>count);
 mq.matches=true;mq.events.change();advance(6);assert.equal(frames.size,0);assert.equal(element.dataset.animated,undefined);
 vm.runInContext('disposeResearchAreaGraphics()',context);assert.ok(ios[0].closed&&ros[0].closed);assert.deepEqual(Object.keys(element.events),[]);
});
