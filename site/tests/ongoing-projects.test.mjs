import test from 'node:test';import assert from 'node:assert/strict';import vm from 'node:vm';import {readFile} from 'node:fs/promises';
import {researchGraphicSVG} from '../scripts/research-graphic.mjs';import {renderProjectDetail,projectMatchesFilters} from '../scripts/project-content.mjs';import {researchRelatedProjects} from '../scripts/research-page.mjs';
const read=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),'utf8'));
const data=await read('../src/content/projects.json'),before=await read('./fixtures/pre-ongoing-projects.json'),research=await read('../src/content/research.json');
const topics=['project-ai-confidence-verification','project-digital-phenotyping-mental-health','project-ai-investment-information-trust','project-ai-goal-pursuit-alignment-deception'];
test('Three new records and one de-duplicated ongoing update preserve all unrelated projects and existing editorial scores',()=>{
 assert.equal(data.filter(p=>before.some(old=>old.id===p.id)||topics.includes(p.id)).length,before.length+3);assert.equal(new Set(data.map(p=>p.id)).size,data.length);
 for(const old of before){const now=data.find(p=>p.id===old.id);if(old.id!==topics[3])assert.deepEqual(now,old);else for(const key of ['id','slug','detailUrl','relevance','featured','relatedProjectIds','image'])assert.deepEqual(now[key],old[key]);}
 for(const id of topics){const p=data.find(p=>p.id===id);assert.equal(p.status,'ongoing');assert.equal(p.visibility,'published');assert.ok(p.titleKo&&p.overview&&p.methods);assert.ok(p.researchQuestions.length>=4);assert.ok(!p.findings&&!p.funding&&!p.researchers.length&&!p.relatedPublicationIds.length);if(id!==topics[3]){assert.equal(Object.values(p.relevance).reduce((a,b)=>a+b,0),100);assert.equal(p.featured,false);}}
});
test('Four distinct graphics animate smoothly and new content appears in details, area links, filters and classified universe nodes',async()=>{
 const source=await readFile(new URL('../src/motion/research-universe-model.js',import.meta.url),'utf8');const model=vm.runInNewContext(source+';buildResearchUniverse(input)',{input:data});
 const graphics=new Set();for(const id of topics){const p=data.find(p=>p.id===id),svg=researchGraphicSVG(p);graphics.add(svg);assert.notEqual(svg,researchGraphicSVG(p,8,1));assert.ok(!/NaN|Infinity/.test(svg));const detail=renderProjectDetail(p,data,research).main;assert.ok(detail.includes(p.titleKo));assert.ok(detail.includes(p.title.replaceAll('&','&amp;')));assert.ok(model.nodes.some(n=>n.id===id));for(const areaId of p.researchAreaIds){assert.ok(projectMatchesFilters(p,{researchArea:areaId},research));assert.ok(researchRelatedProjects(research.areas.find(a=>a.id===areaId),data).includes('#/'+p.slug));}if(id!==topics[3])assert.equal(model.nodes.find(n=>n.id===id).classified,true);}
 assert.equal(graphics.size,4);assert.equal((researchGraphicSVG(data.find(p=>p.id===topics[3])).match(/stroke-dasharray=/g)||[]).length,7);
});
