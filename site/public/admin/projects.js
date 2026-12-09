'use strict';
import {projectTagDefinitions,projectTagIds} from './project-tags.mjs';
import {ResearchGraphic,researchGraphicTypes} from './research-graphic.mjs';
let csrf='',projects=[],revision='',current=null;
const el=id=>document.getElementById(id),message=text=>el('message').textContent=text;
for(const tag of projectTagDefinitions()){const label=document.createElement('label'),input=document.createElement('input');input.type='checkbox';input.dataset.projectTag=tag.id;label.append(input,document.createTextNode(tag.title));el('project-tag-options').append(label);}
function graphicPreview(){const graphicColors=el('graphic-colors').value.split(',').map(s=>s.trim()).filter(Boolean);el('graphic-preview').innerHTML=ResearchGraphic({id:el('project-id').value,graphicType:el('graphic-type').value,graphicColors,graphicSeed:el('graphic-seed').value,graphicDensity:Number(el('graphic-density').value),graphicMotion:el('graphic-motion').checked,graphicAnimationSpeed:Number(el('graphic-speed').value)});}
for(const type of researchGraphicTypes)el('graphic-type').append(new Option(type.replaceAll('-',' '),type));
el('graphic-settings').addEventListener('input',graphicPreview);el('graphic-settings').addEventListener('change',graphicPreview);
el('graphic-palette').addEventListener('change',()=>{if(el('graphic-palette').value)el('graphic-colors').value=el('graphic-palette').value;graphicPreview();});
async function api(path,options={}){const response=await fetch('/api/admin/'+path,{credentials:'same-origin',...options,headers:{'Content-Type':'application/json','X-CSRF-Token':csrf,...options.headers}});const data=await response.json();if(!response.ok)throw new Error(data.error||'Request failed');return data;}
function choose(id){
 current=projects.find(p=>p.id===id)||null;const p=current||{relevance:{},visibility:'draft'};
 document.querySelectorAll('[data-project-tag]').forEach(input=>input.checked=projectTagIds(p).includes(input.dataset.projectTag));
 for(const [field,key] of [['project-id','id'],['project-title','title'],['project-title-ko','titleKo'],['project-summary','summary'],['project-question','question'],['project-approach','approach'],['project-status','status'],['project-visibility','visibility'],['project-detail','detailUrl'],['project-image','image'],['project-label','cardLabel']])el(field).value=p[key]??'';
 el('project-id').readOnly=!!current;el('project-keywords').value=(p.keywords||[]).join(', ');
 for(const d of ['humans','ai','society'])el(d+'-score').value=p.relevance?.[d]??'';
 el('project-featured').checked=!!p.featured;el('project-deleted').checked=!!p.deleted;
 for(const area of ['ai','css'])el('area-'+area).checked=p.areaIds?.includes(area)||false;
 for(const field of ['overview','methods','contributions','findings','funding','researchFocus','potentialVariablesNote'])el('project-'+field).value=p[field]||'';
 for(const key of ['potentialUserCharacteristics','potentialCompanionAttributes','potentialPersonalizationBehaviors'])el('project-'+key).value=(p[key]||[]).join('\n');
 el('project-questions').value=(p.researchQuestions||[]).join('\n');el('project-researchers').value=(p.researchers||[]).join('\n');el('project-publications').value=(p.relatedPublicationIds||[]).join(', ');el('project-tools').value=(p.researchTools||[]).map(t=>t.label+' | '+t.url).join('\n');
 document.querySelectorAll('[data-research-area]').forEach(input=>input.checked=p.researchAreaIds?.includes(input.dataset.researchArea)||false);
 el('graphic-type').value=p.graphicType||'particle-fields';el('graphic-colors').value=(p.graphicColors||['#926B5B','#648CB8','#64766A']).join(', ');el('graphic-seed').value=p.graphicSeed??1001;el('graphic-density').value=p.graphicDensity||160;el('graphic-speed').value=p.graphicAnimationSpeed||.4;el('graphic-motion').checked=p.graphicMotion!==false;el('project-media').value=p.projectMedia||'graphic';el('graphic-palette').value='';graphicPreview();
 el('project-related').replaceChildren();for(const record of projects.filter(r=>r.id!==p.id)){const option=new Option(record.title,record.id);option.selected=p.relatedProjectIds?.includes(record.id)||false;el('project-related').append(option);}
}
async function load(){const data=await api('projects');projects=data.projects;revision=data.revision;el('project-picker').replaceChildren();projects.forEach(p=>el('project-picker').append(new Option(p.title+(p.deleted?' [hidden]':''),p.id)));choose(projects[0]?.id);el('login').hidden=true;el('editor').hidden=false;}
el('login').addEventListener('submit',async event=>{event.preventDefault();try{const password=el('password').value;el('password').value='';const data=await api('login',{method:'POST',body:JSON.stringify({password})});csrf=data.csrf;await load();message('Signed in.');}catch(error){message(error.message);}});
el('project-picker').addEventListener('change',()=>choose(el('project-picker').value));
el('new-project').addEventListener('click',()=>{choose(null);message('New project starts as a draft.');el('project-id').focus();});
el('logout').addEventListener('click',async()=>{try{await api('logout',{method:'POST',body:'{}'});csrf='';projects=[];el('editor').hidden=true;el('login').hidden=false;message('Signed out.');}catch(error){message(error.message);}});
el('project-form').addEventListener('submit',async event=>{
 event.preventDefault();const id=el('project-id').value.trim();const p={...(current||{source:'administrator',publicationStatus:'requires-rights-review'}),id,slug:id};
 for(const [field,key] of [['project-title','title'],['project-title-ko','titleKo'],['project-summary','summary'],['project-question','question'],['project-approach','approach'],['project-image','image'],['project-label','cardLabel']])p[key]=el(field).value.trim();
 p.detailUrl=el('project-detail').value.trim()||'#/'+id;p.keywords=el('project-keywords').value.split(',').map(s=>s.trim()).filter(Boolean);p.relevance={};for(const d of ['humans','ai','society'])p.relevance[d]=el(d+'-score').value===''?null:Number(el(d+'-score').value);
 p.status=el('project-status').value||null;p.visibility=el('project-visibility').value;p.featured=el('project-featured').checked;p.deleted=el('project-deleted').checked;p.areaIds=['ai','css'].filter(a=>el('area-'+a).checked);p.relatedProjectIds=[...el('project-related').selectedOptions].map(o=>o.value);
 p.projectTagIds=[...document.querySelectorAll('[data-project-tag]:checked')].map(input=>input.dataset.projectTag);
 p.researchAreaIds=[...document.querySelectorAll('[data-research-area]:checked')].map(input=>input.dataset.researchArea);
 for(const field of ['overview','methods','contributions','findings','funding','researchFocus','potentialVariablesNote'])p[field]=el('project-'+field).value.trim();
 for(const key of ['potentialUserCharacteristics','potentialCompanionAttributes','potentialPersonalizationBehaviors'])p[key]=el('project-'+key).value.split('\n').map(s=>s.trim()).filter(Boolean);
 p.researchQuestions=el('project-questions').value.split('\n').map(s=>s.trim()).filter(Boolean);p.researchers=el('project-researchers').value.split('\n').map(s=>s.trim()).filter(Boolean);p.relatedPublicationIds=el('project-publications').value.split(',').map(s=>s.trim()).filter(Boolean);p.researchTools=el('project-tools').value.split('\n').filter(s=>s.trim()).map(s=>{const at=s.indexOf('|');return at<0?{label:s.trim(),url:s.trim()}:{label:s.slice(0,at).trim(),url:s.slice(at+1).trim()};});
 p.graphicType=el('graphic-type').value;p.graphicColors=el('graphic-colors').value.split(',').map(s=>s.trim()).filter(Boolean);p.graphicSeed=Number(el('graphic-seed').value);p.graphicDensity=Number(el('graphic-density').value);p.graphicMotion=el('graphic-motion').checked;p.graphicAnimationSpeed=Number(el('graphic-speed').value);p.projectMedia=el('project-media').value;
 if(!current&&projects.some(r=>r.id===id)){message('This project ID already exists.');return;}
 const next=current?projects.map(r=>r.id===current.id?p:r):[...projects,p];
 message('Saving and rebuilding preview…');const save=event.submitter;save.disabled=true;
 try{await api('projects',{method:'PUT',body:JSON.stringify({projects:next,revision})});await load();el('project-picker').value=id;choose(id);message('Saved. Visitor pages update within 15 seconds. Draft and private projects stay hidden.');}catch(error){message(error.message);}finally{save.disabled=false;}
});
api('session').then(async data=>{csrf=data.csrf;await load();}).catch(()=>{});
