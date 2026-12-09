import vm from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {publicPapers,filterPapers,publicationYears,renderSelectedPapers,renderAllPapers,publicationFlows,pubArticleURL} from '../scripts/publication-content.mjs';
import {knowledgeVisual,knowledgeTimeline,knowledgeAxisRotate,knowledgeOrbitAngle} from '../scripts/publication-knowledge.mjs';
const samples=JSON.parse(await readFile(new URL('../src/content/publication-samples.json',import.meta.url),'utf8'));
const fixture=[{id:'fixture-old',title:'Fixture <paper>',authors:['Author One'],year:2020,venue:'Fixture venue',keywords:['trust'],domains:['humans'],researchAreaIds:['human-ai-interaction'],visibility:'published',featured:true},{id:'fixture-new',title:'Other fixture',authors:['Author Two'],year:2025,type:'Conference',domains:['ai'],visibility:'published'},{id:'fixture-private',title:'Private fixture',year:2026,visibility:'private'},{id:'fixture-undated',title:'Undated fixture',visibility:'published'}];
test('PUB-03 keeps 16 layers and 640 particles on their layer lines with original sizes, opacity and colors',()=>{for(const t of [0,1500,10000]){const layers=knowledgeVisual(t);assert.equal(layers.length,16);assert.equal(layers.flatMap(l=>l.nodes).length,640);for(let k=0;k<16;k++){assert.equal(layers[k].outline.length,181);for(let j=0;j<40;j++){const a=knowledgeOrbitAngle(t,k,j),h=k*13.8+4*Math.sin(t*.00045+k*.3),r=115+34*Math.sin(k*.22),angle=.28+.15*Math.sin(t*.00016),x=r*1.9*Math.cos(a),z=r*.68*Math.sin(a),p=layers[k].nodes[j];assert.ok(Math.abs(p.x-(450+x*Math.cos(angle)-z*Math.sin(angle)))<1e-10);assert.equal(p.y,270-h+(x*Math.sin(angle)+z*Math.cos(angle))*.3);assert.equal(p.radius,.7+2.6*Math.sin(j*1.71+k)**6);assert.equal(p.alpha,.35+.45*Math.sin(j*.7)**2);}}}});
test('Timeline has one node per dated real paper, years older below recent, recorded domain colors and decorative accents',()=>{const layers=knowledgeTimeline([...fixture,...samples],0);assert.deepEqual(layers.map(l=>l.year),['2020','2025']);assert.equal(layers.flatMap(l=>l.nodes).length,2);assert.ok(layers[0].label.y>layers[1].label.y);assert.equal(layers[0].nodes[0].color,'#926B5B');assert.equal(knowledgeTimeline([{id:'x',year:2021}],0)[0].nodes[0].color,'#435C7A');assert.deepEqual(knowledgeTimeline([],0),[]);});
test('Search and year/type/area/domain filters intersect without samples or private records',()=>{assert.equal(publicPapers([...fixture,...samples]).length,3);assert.equal(filterPapers(fixture,{query:'author one',year:'2020',domain:'humans',area:'human-ai-interaction'}).length,1);assert.equal(filterPapers(fixture,{query:'trust',type:'Conference'}).length,0);assert.equal(filterPapers(fixture,{type:'Conference',domain:'ai'}).length,1);assert.equal(filterPapers(fixture,{domain:'unclassified'}).length,1);assert.deepEqual(publicationYears(fixture).map(([y])=>y),['2025','2020','Undated']);});
test('Selected samples are explicit, disabled, exact graphic densities, and automatically replaced by real featured papers',()=>{const html=renderSelectedPapers([],samples,[]);assert.equal((html.match(/<circle /g)||[]).length,180);assert.equal((publicationFlows().match(/<path /g)||[]).length,38);assert.equal((html.match(/Design placeholder/g)||[]).length,2);assert.equal((html.match(/aria-disabled="true"/g)||[]).length,4);assert.ok(!html.includes('data-pub-cite'));const actual=renderSelectedPapers(fixture,samples,[]);assert.ok(!actual.includes('Sample Publication'));assert.ok(actual.includes('Fixture &lt;paper&gt;'));assert.equal(renderSelectedPapers([],[],[]),'');});
test('Real bibliography, DOI, abstract, escaped content and explicit project relations survive rendering',()=>{const paper={...fixture[0],doi:'10.1/fixture',abstract:'<untrusted>',volume:'2',issue:'3',pages:'4–5',relatedProjectIds:['project-one']},html=renderAllPapers([paper],[],[{id:'project-one',title:'Related fixture'}]);assert.ok(html.includes('https://doi.org/10.1/fixture'));assert.ok(html.includes('Author One'));assert.ok(html.includes('&lt;untrusted&gt;'));assert.ok(html.includes('Related fixture'));assert.equal(pubArticleURL({url:'javascript:alert(1)'}),'');assert.ok(!renderAllPapers([...fixture,...samples],[],[]).includes('Sample Publication'));});

test('Built visitor bundle parses as a classic script, not an accidental ES module',async()=>{new vm.Script(await readFile(new URL('../dist/app.js',import.meta.url),'utf8'));});

test('Axis drift is a continuous rigid rotation, keeps all layers in the same canvas and preserves particle identity',()=>{
 for(const t of [0,8000,23000,67000]){const a={x:180,y:190,z:55},b={x:-90,y:35,z:-70},p=knowledgeAxisRotate(a.x,a.y,a.z,t),q=knowledgeAxisRotate(b.x,b.y,b.z,t);assert.ok(Math.abs(Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z)-Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z))<1e-10);}
 for(let t=0;t<=180000;t+=2000){const layers=knowledgeVisual(t,true);assert.equal(layers.length,16);assert.equal(layers.flatMap(l=>l.nodes).length,640);for(const p of layers.flatMap(l=>[...l.outline,...l.nodes])){assert.ok(p.x>0&&p.x<900&&p.y>0&&p.y<350);}}
 const first=knowledgeAxisRotate(0,210,0,0),later=knowledgeAxisRotate(0,210,0,18000),next=knowledgeAxisRotate(0,210,0,18016);assert.ok(Math.hypot(later.x-first.x,later.z-first.z)>1);assert.ok(Math.hypot(next.x-later.x,next.y-later.y,next.z-later.z)<.05);
});

test('Ten labeled Timeline preview samples stay excluded from real publication lists and counts',async()=>{
 const samples=JSON.parse(await readFile(new URL('../src/content/publication-timeline-samples.json',import.meta.url),'utf8'));
 assert.equal(samples.length,10);assert.equal(new Set(samples.map(p=>p.id)).size,10);assert.ok(samples.every(p=>p.sample&&p.title.startsWith('Sample ')&&!p.doi&&!p.url));assert.equal(publicPapers(samples).length,0);assert.equal(renderAllPapers(samples,[],[]),'');
 const preview=samples.map(p=>({...p,sample:false,previewOnly:true}));assert.equal(knowledgeTimeline(preview,15000,true).flatMap(l=>l.nodes).length,10);
});


test('Strata preserves all 50 publication identities, stable accent colors, layer orbits and perspective under rotation',async()=>{
 const papers=JSON.parse(await readFile(new URL('../src/content/records.json',import.meta.url),'utf8')).publications;
 const initial=knowledgeTimeline(papers,0,true),colors=new Map(initial.flatMap(l=>l.nodes).map(p=>[p.paper.id,p.color]));
 assert.equal(initial.flatMap(l=>l.nodes).length,50);assert.equal(new Set(colors.values()).size,4);
 for(const t of [0,17000,65000,180000])for(const view of [{yaw:0,pitch:0},{yaw:2,pitch:.7},{yaw:5,pitch:-.7}]){
  const layers=knowledgeTimeline(papers,t,true,view),nodes=layers.flatMap(l=>l.nodes);
  assert.equal(nodes.length,papers.length);assert.equal(new Set(nodes.map(p=>p.paper.id)).size,papers.length);
  for(const p of layers.flatMap(l=>[...l.outline,...l.nodes]))assert.ok(p.x>0&&p.x<900&&p.y>0&&p.y<350,'projection stays inside canvas');
  for(const p of nodes){assert.equal(p.color,colors.get(p.paper.id));assert.equal(p.decorativeColor,true);assert.ok(p.scale>.5&&p.scale<1.5);const q=p.orbitPoint(.1);assert.ok(Number.isFinite(q.depth)&&q.radius>0);}
  for(let i=1;i<layers.length;i++)assert.ok(layers[i].label.y<layers[i-1].label.y,'labels keep chronological order');
 }
 const one=knowledgeTimeline([papers[0]],0,true)[0].nodes[0];assert.equal(one.color,colors.get(one.paper.id),'filtering cannot change a publication accent');
});
