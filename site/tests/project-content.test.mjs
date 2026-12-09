import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import {visitorProjects,projectMatchesFilters,renderProjectDetail,renderPublicationCatalog} from '../scripts/project-content.mjs';
const read=async name=>JSON.parse(await readFile(new URL('../src/content/'+name,import.meta.url),'utf8'));
const records=await read('projects.json'),research=await read('research.json');
test('All eight projects are published by user approval; unknown status/relevance and existing editorial flags survive',async()=>{
 const before=JSON.parse(await readFile(new URL('./fixtures/pre-project-content.json',import.meta.url),'utf8'));
 assert.equal(records.length,8);assert.equal(visitorProjects(records).length,8);
 for(const p of before){const now=records.find(q=>q.id===p.id);for(const field of ['id','slug','detailUrl','image','featured','status','relevance','relatedProjectIds'])assert.deepEqual(now[field],p[field]);assert.ok(now.overview&&now.researchQuestions.length===3&&now.methods);}
 const drafts=records.filter(p=>p.source==='user-supplied-project-candidate');assert.equal(drafts.length,5);assert.ok(drafts.every(p=>p.visibility==='published'));
 assert.ok(drafts.every(p=>p.status===null&&!p.featured&&Object.values(p.relevance).every(v=>v===null)&&!p.findings&&!p.funding&&!p.researchers.length));
});
test('Search, pillar, area, domain, status and featured filters compose using a single predicate',()=>{
 const p=visitorProjects(records).find(p=>p.id==='project-ai-assisted-journalism');
 const f={query:'sycophancy',pillar:'0',researchArea:'human-ai-interaction',domain:'ai',status:p.status||'unassigned',featured:p.featured?'yes':'no'};
 assert.equal(projectMatchesFilters(p,f,research),true);
 for(const override of [{query:'no matching keyword'},{pillar:'99'},{researchArea:'ai-ai-interaction'},{status:'completed'},{featured:p.featured?'no':'yes'}])assert.equal(projectMatchesFilters(p,{...f,...override},research),false);
 assert.equal(projectMatchesFilters({...p,visibility:'draft'},f,research),false);
 const multi={...p,researchAreaIds:['human-ai-interaction','computational-social-science']};assert.equal(projectMatchesFilters(multi,{pillar:'1',researchArea:'computational-social-science'},research),true);
});
test('Details show provided content and real relationships while hiding missing optional fields and private links',()=>{
 const p=visitorProjects(records)[0],page=renderProjectDetail(p,records,research,[]);
 for(const title of ['Project Overview','Research Questions','Research Methods','Research Areas','Keywords','Project Status'])assert.ok(page.main.includes(title));
 for(const title of ['Expected Contributions','Key Findings','<h2>Funding','<h2>Researchers','<h2>Publications','<h2>Research Tools'])assert.ok(!page.main.includes(title));
 const privateProject={...records[3],visibility:'draft'},privateId=privateProject.id;const privateRecords=records.map(q=>q.id===privateId?privateProject:q);
 const safe=renderProjectDetail({...p,title:'<unsafe>',relatedProjectIds:[privateId],researchTools:[{label:'unsafe',url:'javascript:alert(1)'}]},privateRecords,research,[]);
 assert.ok(safe.main.includes('&lt;unsafe&gt;'));assert.ok(!safe.main.includes('javascript:'));assert.ok(!safe.main.includes('#/'+privateId));
 const pub={id:'pub-real',title:'A registered publication',visibility:'published'};
 const linked=renderProjectDetail({...p,relatedPublicationIds:[pub.id]},records,research,[pub]);assert.ok(linked.main.includes('A registered publication'));
 assert.ok(!renderProjectDetail({...p,relatedPublicationIds:[pub.id]},records,research,[{...pub,visibility:'private'}]).main.includes(pub.title));
 const catalog=renderPublicationCatalog([{...pub,year:2026}], [{...p,relatedPublicationIds:[pub.id]}]);assert.ok(catalog.includes('data-year="2026"'));assert.ok(catalog.includes('id="pub-real"'));assert.ok(catalog.includes('#/'+p.slug));
 assert.equal(renderPublicationCatalog([{...pub,visibility:'private'}],records),'');
});
test('A catalog refresh updates Home, Research and detail pages without exposing drafts',async()=>{
 const graphic=(await readFile(new URL('../scripts/research-graphic.mjs',import.meta.url),'utf8')).replace(/^export /gm,'');
 const common=graphic+'\n'+(await readFile(new URL('../scripts/project-content.mjs',import.meta.url),'utf8')).replace(/^import .*;\n/gm,'').replaceAll('export function','function');
 const controller=await readFile(new URL('../src/ui/project-catalog.js',import.meta.url),'utf8');
 const draft={...records[3],id:'synthetic-private-project',slug:'synthetic-private-project',title:'Synthetic private project',visibility:'draft'};const before=visitorProjects(records),updated=structuredClone(before);updated[0].title='Edited public project fixture';updated[1].visibility='private';
 const home={innerHTML:''},slot={dataset:{researchRelated:'human-ai-interaction'},innerHTML:''};
 const context=vm.createContext({projectSeed:structuredClone(before),pages:Object.fromEntries(before.map(p=>[p.slug,{main:''}])),researchData:research,publicationSeed:[],location:{hash:'#/index'},document:{hidden:false,querySelector:()=>home,querySelectorAll:selector=>selector==='[data-research-related]'?[slot]:[]},AbortController,fetch:async()=>({ok:true,status:200,json:async()=>[...updated,draft]})});
 vm.runInContext(common+'\n'+controller,context);await vm.runInContext('refreshProjectCatalog()',context);
 assert.ok(home.innerHTML.includes('Edited public project fixture'));assert.ok(!home.innerHTML.includes(before[1].title));assert.ok(slot.innerHTML.includes('Edited public project fixture'));
 assert.ok(context.pages[before[0].slug].main.includes('Edited public project fixture'));assert.ok(!context.pages[before[1].slug]);
 assert.ok(!home.innerHTML.includes(draft.title)&&!context.pages[draft.slug]);
});
