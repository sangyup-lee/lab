import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {renderResearchFramework,researchRelatedProjects} from '../scripts/research-page.mjs';
const data=JSON.parse(await readFile(new URL('../src/content/research.json',import.meta.url),'utf8'));
const projects=JSON.parse(await readFile(new URL('../src/content/projects.json',import.meta.url),'utf8'));
test('Research has two pillars and seven complete areas with working canonical and legacy targets',()=>{
 assert.equal(data.pillars.length,2);assert.deepEqual(data.areas.map(a=>a.title),['Human–AI Interaction','AI Agency & Autonomy','AI–AI Interaction','AI, Society & Co-evolution','AI Agent Societies & Collective Behavior','Computational Communication','Computational Social Science']);
 const {framework,content}=renderResearchFramework(data,projects);
 data.areas.forEach(a=>{assert.ok(a.question&&a.focus&&a.topics.length>0&&a.methods);assert.ok(framework.includes(`href="#/research/${a.id}"`));assert.ok(content.includes(`id="${a.id}"`));});
 assert.ok(content.includes('id="ai"'));assert.ok(content.includes('id="css"'));assert.ok(content.includes('href="#/projects"'));
});
test('Research links follow explicit multi-area assignments and never show private or deleted projects',()=>{
 const area=data.areas[0],fixture=[{id:'one',slug:'project-one',title:'REAL PUBLIC',researchAreaIds:[area.id,data.areas[1].id],visibility:'published'},{id:'private',slug:'project-private',title:'SECRET PRIVATE',researchAreaIds:[area.id],visibility:'private'},{id:'deleted',slug:'project-deleted',title:'DELETED',researchAreaIds:[area.id],deleted:true}];
 const html=researchRelatedProjects(area,fixture);assert.ok(html.includes('#/project-one'));assert.ok(!html.includes('SECRET'));assert.ok(!html.includes('DELETED'));
 assert.ok(researchRelatedProjects(data.areas[1],fixture).includes('REAL PUBLIC'));assert.equal(researchRelatedProjects(data.areas[2],fixture),'');
 const escaped=researchRelatedProjects(area,[{...fixture[0],title:'<unsafe> & "title"'}]);assert.ok(escaped.includes('&lt;unsafe&gt; &amp; &quot;title&quot;'));
});
test('New research IDs coexist with existing project filters and keep all links in the real dataset',()=>{
 const ids=new Set(data.areas.map(a=>a.id));projects.forEach(p=>{assert.ok((p.areaIds||[]).every(id=>['ai','css'].includes(id)));assert.ok((p.researchAreaIds||[]).every(id=>ids.has(id)));});
 const html=renderResearchFramework(data,projects).content;
 for(const match of html.matchAll(/href="#\/(project-[a-z0-9-]+)"/g))assert.ok(projects.some(p=>p.slug===match[1]));
});
