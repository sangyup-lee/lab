let projectCatalogSignature=JSON.stringify(projectSeed),projectCatalogStarted=false,projectCatalogRequest=null;
function applyProjectCatalogView(){
 const home=document.querySelector('.hy-home .hy-projects');
 if(home)home.innerHTML=visitorProjects(projectSeed).filter(p=>p.featured).reverse().slice(0,6).map(p=>renderProjectCard(p,false,true)).join('');
 document.querySelectorAll('[data-research-related]').forEach(slot=>{
   const related=visitorProjects(projectSeed).filter(p=>p.researchAreaIds?.includes(slot.dataset.researchRelated));
   slot.innerHTML=related.length?'<div class="research-related"><h4>Related Projects</h4><ul class="related">'+related.map(p=>`<li><a class="textlink" href="#/${projectEscape(p.slug)}">${projectEscape(p.title)}<span aria-hidden="true">↗</span></a></li>`).join('')+'</ul></div>':'';
 });
 document.querySelectorAll('[data-publication-projects]').forEach(slot=>{
   const related=visitorProjects(projectSeed).filter(p=>p.relatedPublicationIds?.includes(slot.dataset.publicationProjects));
   slot.innerHTML=related.map(p=>`<a class="textlink" href="#/${projectEscape(p.slug)}">${projectEscape(p.title)}</a>`).join('');
 });
}
async function refreshProjectCatalog(){
 if(document.hidden||projectCatalogRequest)return;projectCatalogRequest=new AbortController();
 try{
   let response=await fetch('/api/projects',{cache:'no-store',signal:projectCatalogRequest.signal});
   if(response.status===404)response=await fetch('./projects.json',{cache:'no-store',signal:projectCatalogRequest.signal});
   if(!response.ok)return;const data=await response.json();if(!Array.isArray(data))return;
   const records=visitorProjects(data),signature=JSON.stringify(records);if(signature===projectCatalogSignature)return;
   projectCatalogSignature=signature;projectSeed.splice(0,projectSeed.length,...records);
   const ids=new Set(records.map(p=>p.slug));for(const key of Object.keys(pages))if(key.startsWith('project-')&&!ids.has(key))delete pages[key];
   records.forEach(p=>{const hero=pages[p.slug]?.main.match(/<figure\b[\s\S]*?<\/figure>/)?.[0]||'';pages[p.slug]=renderProjectDetail(p,records,researchData,publicationSeed,hero);});
   const route=location.hash.split('/')[1];
   if(route?.startsWith('project-')){if(pages[route])renderPage();else{disposeSub();document.getElementById('main').innerHTML='<section class="wrap section"><h1>Project unavailable</h1><p>This project is not available to visitors.</p><a href="#/projects">View projects</a></section>';}}
   else {applyProjectCatalogView();if(document.querySelector('.hy-home'))mountResearchGraphics();}
 }catch{}finally{projectCatalogRequest=null;}
}
function mountProjectCatalog(){
 applyProjectCatalogView();refreshProjectCatalog();
 if(projectCatalogStarted)return;projectCatalogStarted=true;
 setInterval(refreshProjectCatalog,15000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshProjectCatalog();});
}
