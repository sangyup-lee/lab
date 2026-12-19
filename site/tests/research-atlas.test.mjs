import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {researchAtlasData,researchAtlasParticles,researchAtlasSVGParticles} from '../scripts/research-atlas.mjs';
import {CircularParticleNavigation} from '../scripts/circular-particle-navigation.mjs';
const research=JSON.parse(readFileSync(new URL('../src/content/research.json',import.meta.url),'utf8'));
test('Every registered area and topic maps to exactly one particle with stable IDs, equal cores and no fabricated topics',()=>{
 const before=JSON.stringify(research),data=researchAtlasData(research),p=researchAtlasParticles(research);
 assert.equal(p.filter(p=>p.role==='core').length,research.areas.length);
 assert.equal(p.filter(p=>p.role==='satellite').length,research.areas.reduce((n,a)=>n+a.topics.length,0));
 assert.equal(new Set(p.map(p=>p.id)).size,p.length);
 assert.equal(new Set(p.filter(p=>p.role==='core').map(p=>p.r)).size,1);
 for(const area of data.areas){
  const group=p.filter(p=>p.areaId===area.id),core=group.find(p=>p.role==='core');
  assert.ok(core);assert.equal(group.length,area.topics.length+1);
  assert.deepEqual(group.filter(p=>p.role==='satellite').map(p=>p.topicId).sort(),area.topics.map(t=>t.id).sort());
  for(const sat of group.filter(p=>p.role==='satellite'))assert.ok(core.r/sat.r>=3.8&&core.r/sat.r<=4.6);
 }
 assert.equal(JSON.stringify(research),before);assert.deepEqual(researchAtlasData(data),data);
 const reversed=structuredClone(research);reversed.areas.reverse();reversed.areas.forEach(a=>a.topics.reverse());
 assert.deepEqual(researchAtlasParticles(reversed),p);
 assert.equal((CircularParticleNavigation('converge',research).match(/<circle /g)||[]).length,p.length);
});
test('Data additions, removals, empty topics, visibility and color overrides automatically change atlas output',()=>{
 const a={id:'area-a',title:'A',topics:['Topic one','Topic two'],question:'Not a topic',keywords:['Not a registered topic']};
 const input={areas:[a,{id:'area-b',title:'B',topics:[],color:'#926B5B'}]};
 assert.equal(researchAtlasParticles(input).length,4);
 const before=researchAtlasData(input);a.topics.push('New topic');assert.equal(researchAtlasParticles(input).length,5);
 const after=researchAtlasData(input);for(const topic of before.areas[0].topics)assert.ok(after.areas[0].topics.some(t=>t.id===topic.id));
 assert.equal(after.areas.find(a=>a.id==='area-b').color,'#926B5B');
 input.areas.push({id:'area-c',title:'C',topics:[{id:'recorded-topic-id',title:'Actual topic'}]});assert.equal(researchAtlasParticles(input).length,7);
 a.topics.splice(0,1);assert.equal(researchAtlasParticles(input).length,6);
 input.areas[1].visibility='private';assert.equal(researchAtlasParticles(input).length,5);
 assert.equal(researchAtlasParticles({areas:[]}).length,0);
 const duplicates=researchAtlasData({areas:[{id:'d',title:'D',topics:['Same','Same']}]});assert.equal(new Set(duplicates.areas[0].topics.map(t=>t.id)).size,2);
});
test('Higher density scales all particles without omission; exported SVG safely carries source identities',()=>{
 const dense={areas:Array.from({length:40},(_,i)=>({id:'area-'+i,title:'Area '+i,topics:Array.from({length:20+i%5},(_,j)=>'Topic '+j)}))};
 const p=researchAtlasParticles(dense);assert.equal(p.length,dense.areas.reduce((n,a)=>n+a.topics.length+1,0));
 assert.ok(p.find(p=>p.role==='core').r<2.25);
 for(const q of p){assert.ok(q.r>0&&Number.isFinite(q.x)&&Number.isFinite(q.y));assert.ok(Math.hypot(q.x-30,q.y-30)+q.r<27);}
 const svg=researchAtlasSVGParticles({areas:[{id:'safe',title:'A "quoted" & <title>',topics:['<topic>']}]});
 assert.ok(svg.includes('data-research-area-id="safe"'));assert.ok(svg.includes('data-research-topic-id='));assert.ok(svg.includes('&lt;title>'));assert.doesNotMatch(svg,/NaN|undefined|<title>|<topic>/);
});
