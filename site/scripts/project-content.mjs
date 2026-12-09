import {projectTagIds} from './project-tags.mjs';
import {ResearchGraphic} from './research-graphic.mjs';
export function projectEscape(value){return String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');}
export function visitorProjects(records){return records.filter(p=>p&&!p.deleted&&!['draft','private','archived'].includes(p.visibility));}
export function projectDetailHref(p){return typeof p.detailUrl==='string'&&(/^#\/project-[a-z0-9-]+$/.test(p.detailUrl)||/^https:\/\/[^\s]+$/.test(p.detailUrl))?p.detailUrl:'#/'+p.slug;}
export function projectMatchesFilters(p,f={},research={areas:[]}){
 const areas=p.researchAreaIds||[],scores=['humans','ai','society'].map(d=>p.relevance?.[d]),classified=scores.every(n=>typeof n==='number'&&Number.isFinite(n)&&n>=0&&n<=100)&&scores.reduce((a,b)=>a+b,0)>0;
 const q=(f.query||'').trim().toLocaleLowerCase();
 return visitorProjects([p]).length>0&&(!q||[p.title,...(p.keywords||[])].join(' ').toLocaleLowerCase().includes(q))&&
  (!f.projectTag||f.projectTag==='all'||projectTagIds(p).includes(f.projectTag))&&(!f.area||f.area==='all'||p.areaIds?.includes(f.area))&&(!f.researchArea||f.researchArea==='all'||areas.includes(f.researchArea))&&
  (!f.pillar||f.pillar==='all'||research.areas.some(a=>a.pillar===Number(f.pillar)&&areas.includes(a.id)))&&
  (!f.domain||f.domain==='all'||f.domain==='unclassified'&&!classified||classified&&f.domain!=='unclassified'&&p.relevance[f.domain]>0)&&
  (!f.status||f.status==='all'||(p.status||'unassigned')===f.status)&&(!f.featured||f.featured==='all'||!!p.featured===(f.featured==='yes'));
}
export function renderProjectCard(p,locate=false,graphic=false){
 const e=projectEscape,media=graphic&&(p.projectMedia!=='image'||!p.image)?ResearchGraphic(p):p.image?`<div class="media"><img alt="" height="510" loading="lazy" src="${e(p.image)}" width="768"/></div>`:'';
 return `<article class="project-card${graphic?' editorial-project':''}" data-project-id="${e(p.id)}" data-areas="${e((p.areaIds||[]).join(' '))}"><a class="project-link" href="${e(projectDetailHref(p))}">${media}<div class="card-copy"><p class="eyebrow">${e(p.cardLabel||'')}</p><h3>${e(p.title)}${graphic?'':'<span aria-hidden="true">↗</span>'}</h3><p>${e(p.summary)}</p>${graphic?`<p class="project-keywords">${(p.keywords||[]).slice(0,5).map(e).join(' · ')}</p><span class="project-explore">Explore Project</span>`:''}</div></a>${locate?`<button type="button" class="universe-locate" data-locate="${e(p.id)}">Locate in universe</button>`:''}</article>`;
}
export function renderPublicationCatalog(publications,projects){
 const e=projectEscape,visible=visitorProjects(publications),years=[...new Set(visible.map(p=>String(p.year||'')))].sort().reverse();
 return years.map(year=>`<section data-year="${e(year)}"><h2>${e(year)}</h2><ul class="record-list">${visible.filter(p=>String(p.year||'')===year).map(p=>`<li id="${e(p.id)}" data-areas="${e((p.areaIds||[]).join(' '))}"><h3>${e(p.title)}</h3><p>${e(Array.isArray(p.authors)?p.authors.join(', '):p.authors||'')}</p>${p.venue?`<p>${e(p.venue)}</p>`:''}<div data-publication-projects="${e(p.id)}">${visitorProjects(projects).filter(q=>q.relatedPublicationIds?.includes(p.id)).map(q=>`<a class="textlink" href="${e(projectDetailHref(q))}">${e(q.title)}</a>`).join('')}</div></li>`).join('')}</ul></section>`).join('');
}
export function renderProjectDetail(p,records=[],research={areas:[]},publications=[],hero=''){
 const e=projectEscape,paragraph=(title,text)=>text?`<section class="project-detail-section"><h2>${title}</h2><p>${e(text)}</p></section>`:'',list=(title,items)=>items?.length?`<section class="project-detail-section"><h2>${title}</h2><ul>${items.map(v=>`<li>${e(v)}</li>`).join('')}</ul></section>`:'';
 const areas=research.areas.filter(a=>p.researchAreaIds?.includes(a.id)),related=visitorProjects(records).filter(q=>p.relatedProjectIds?.includes(q.id)&&q.id!==p.id),pubs=publications.filter(pub=>!pub.deleted&&!['draft','private','archived'].includes(pub.visibility)&&p.relatedPublicationIds?.includes(pub.id));
 const tools=(p.researchTools||[]).filter(t=>typeof t.url==='string'&&/^https:\/\/[^\s]+$/.test(t.url));
 const overview=p.researchFocus?`<section class="project-detail-section"><h2>Project Overview</h2>${p.overview.split(/\n\n/).map(t=>`<p>${e(t)}</p>`).join('')}</section>`:paragraph('Project Overview',p.overview);
 const focus=p.researchFocus?`<section class="project-detail-section" data-project-research-focus><h2>Research Focus</h2>${p.researchFocus.split(/\n\n/).map(t=>`<p>${e(t)}</p>`).join('')}<p>${e(p.potentialVariablesNote)}</p></section>`+list('Potential User Characteristics',p.potentialUserCharacteristics)+list('Potential AI Companion Customization Attributes',p.potentialCompanionAttributes)+list('Potential Personalization Behavior Variables',p.potentialPersonalizationBehaviors):'';
 const body=overview+focus+list('Research Questions',p.researchQuestions?.length?p.researchQuestions:p.question?[p.question]:[])+paragraph('Research Methods',p.methods||p.approach)+paragraph('Expected Contributions',p.contributions)+paragraph('Key Findings',p.findings)+
  (areas.length?`<section class="project-detail-section"><h2>Research Areas</h2><ul>${areas.map(a=>`<li><a class="textlink" href="#/research/${e(a.id)}">${e(a.title)}</a></li>`).join('')}</ul></section>`:'')+list('Keywords',p.keywords)+paragraph('Project Status',p.status)+list('Researchers',p.researchers)+paragraph('Funding',p.funding)+
  (pubs.length?`<section class="project-detail-section" data-project-publications><h2>Publications</h2><ul>${pubs.map(pub=>`<li><a class="textlink" href="#/publications/${e(pub.id)}">${e(pub.title)}</a></li>`).join('')}</ul></section>`:'')+
  (tools.length?`<section class="project-detail-section"><h2>Research Tools</h2><ul>${tools.map(t=>`<li><a class="textlink" href="${e(t.url)}" rel="noopener noreferrer">${e(t.label||t.url)}</a></li>`).join('')}</ul></section>`:'')+
  (related.length?`<section class="project-detail-section"><h2>Related Projects</h2><div class="hy-grid hy-projects sub-projects">${related.map(q=>renderProjectCard(q,false,true)).join('')}</div></section>`:'');
 const detailMedia=p.projectMedia==='image'&&p.image?`<img alt="" height="510" width="768" src="${e(p.image)}">`:ResearchGraphic(p,0,0,true);
 return {title:p.title+' · CCAI Lab',active:'projects',main:`<div class="sub-page project-detail-page" data-view="${e(p.slug)}"><div class="sub-hero"><div class="wrap breadcrumb"><a href="#/projects">All projects</a></div><header class="sub-mast wrap"><div class="sub-copy"><p class="hy-label">${e(p.cardLabel||'Research project')}</p><h1>${e(p.title)}</h1>${p.titleKo?`<p class="project-korean-title" lang="ko">${e(p.titleKo)}</p>`:''}<p class="dek">${e(p.summary)}</p></div>${hero}</header></div><div class="wrap detail-art">${detailMedia}</div><div class="wrap project-detail-body">${body}</div></div>`};
}
