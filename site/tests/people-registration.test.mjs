import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {peopleName,publicPeople,renderPeopleSections,renderMemberProfile} from '../scripts/people-content.mjs';
const people=JSON.parse(await readFile(new URL('../src/content/people.json',import.meta.url),'utf8'));
const added=people.filter(p=>p.source==='user-provided-people-registration');
test('15 supplied members have unique bilingual identities and the correct groups',()=>{
 assert.equal(added.length,15);assert.equal(new Set(people.map(p=>p.id)).size,people.length);
 for(const [category,count] of [['doctoral',2],['masters',6],['digital-analytics',7]])assert.equal(added.filter(p=>p.category===category).length,count);
 assert.equal(peopleName(added.find(p=>p.nameKo==='허우 밍이')),'Hou MingYi (허우 밍이)');
 assert.ok(added.every(p=>p.name&&p.nameKo&&publicPeople([p]).length===1));
});
test('Only supplied interests are stored; absent profile information remains empty',()=>{
 assert.deepEqual(added.find(p=>p.nameKo==='우가은').interests,[]);
 assert.deepEqual(added.find(p=>p.nameKo==='김해인').interests,['Human-AI Interaction','Personalization','Memory']);
 assert.deepEqual(added.find(p=>p.nameKo==='최지연').interests,['Natural Language Processing','Recommender system']);
 for(const p of added){assert.ok(!p.photo&&!p.bio&&!p.email&&!p.degree);assert.deepEqual(p.education,[]);assert.deepEqual(p.projectIds,[]);assert.deepEqual(p.publicationIds,[]);}
});
test('Cards and profile pages display every supplied bilingual name and Digital Analytics group',()=>{
 const html=renderPeopleSections(publicPeople(people),{areas:[]},[],[]);
 assert.ok(html.includes('Digital Analytics'));assert.ok(!html.includes('Demo member'));
 for(const p of added){assert.ok(html.includes(peopleName(p)));assert.ok(renderMemberProfile(p,{areas:[]},[],[]).main.includes(peopleName(p)));}
});
test('Preview build has actual members and profile routes without legacy demo members',async()=>{
 const app=await readFile(new URL('../dist/app.js',import.meta.url),'utf8');
 assert.match(app,/const peoplePreviewSamples\s*=\s*\[\]/);
 for(const p of added)assert.ok(app.includes('person-'+p.id));
 assert.ok(!app.includes('person-member-demo-a'));
});
