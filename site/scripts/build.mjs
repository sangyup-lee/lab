import {researchAreaHaloPNG} from './chromatic-halo-png.mjs';
import {researchAreaUniverseData,researchAreaUniverseFallback} from './research-area-universe.mjs';
import {researchAtlasData} from './research-atlas.mjs';
import {CircularParticleNavigation} from './circular-particle-navigation.mjs';
import {particleModeControl} from './particle-mode-control.mjs';
import {projectTagDefinitions} from './project-tags.mjs';
import {CCAIBrand} from './ccai-brand.mjs';
import {contactMagneticFallback} from './contact-magnetic.mjs';
import {renderHomeResearch,renderHomeProjects,renderHomePublications,renderHomePeople} from './home-content.mjs';
import {mergePeople,publicPeople,renderPeopleSections,renderMemberProfile} from './people-content.mjs';
import {renderSelectedPapers,renderAllPapers} from './publication-content.mjs';
import {researchOrbitFallback} from './research-orbits.mjs';
import { readFile, writeFile, mkdir, cp } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import {renderResearchFramework} from './research-page.mjs';
import {renderProjectDetail,renderProjectCard,renderPublicationCatalog} from './project-content.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (name) => readFile(path.join(root, name), 'utf8');
const copy = JSON.parse(await read('src/content/copy.json'));
const routes = JSON.parse(await read('src/content/routes.json'));
const projects = JSON.parse(await read('src/content/projects.json'));
const publicProjects=projects.filter(p=>!['private','draft','archived'].includes(p.visibility)&&!p.deleted);
const publicIds=new Set(publicProjects.map(p=>p.id));
const research=JSON.parse(await read('src/content/research.json'));
const researchUniverseMapping=JSON.parse(await read('src/content/research-universe-mapping.json'));
const records=JSON.parse(await read('src/content/records.json'));
const publications=records.publications.filter(p=>!p.sample&&!p.deleted&&!['draft','private','archived'].includes(p.visibility));
const escapeText = text => text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const resolveText = html => html.replace(/\{\{text:([^}]+)\}\}/g, (_,key) => {
  if (!Object.hasOwn(copy,key)) throw new Error(`Missing copy: ${key}`);
  const value = copy[key];
  if (typeof value === 'string') return escapeText(value);
  const project = projects.find(p => p.id === value.projectId);
  if (!project || typeof project[value.field] !== 'string') throw new Error(`Missing project field: ${key}`);
  if(!publicIds.has(project.id))return '';
  return escapeText(value.prefix + project[value.field] + value.suffix);
});
const publicationPreviewSamples=process.argv.includes('--preview-samples')?JSON.parse(await read('src/content/publication-samples.json')):[];
const publicationTimelineSamples=process.argv.includes('--preview-samples')?JSON.parse(await read('src/content/publication-timeline-samples.json')):[];
const peopleSeed=publicPeople(mergePeople(JSON.parse(await read('src/content/people.json')),records));
const peoplePreviewSamples=process.argv.includes('--preview-samples')&&!peopleSeed.some(p=>p.category!=='pi')?JSON.parse(await read('src/content/people-samples.json')):[];
const pages = {};
for (const [key,route] of Object.entries(routes)) {
  if(projects.some(p=>p.id===key)&&!publicIds.has(key))continue;
  let html = await read(`src/pages/${route.template}`);
  html=html.replace('{{navigation:particles:expand}}',CircularParticleNavigation('expand')).replace('{{navigation:particles:converge}}',CircularParticleNavigation('converge',research));
  if(key==='people')html=html.replace('{{people:sections}}',renderPeopleSections([...peopleSeed,...peoplePreviewSamples],research,publicProjects,publications));
  if(key==='publications')html=html.replace('{{publications:selected}}',renderSelectedPapers(publications,publicationPreviewSamples,research.areas)).replace('{{publications:all}}',renderAllPapers(publications,research.areas,publicProjects)).replace('{{publications:count}}',publications.length+' publications');
  if(key==='index')html=html.replace('{{home:research}}',renderHomeResearch(research)).replace('{{home:projects}}',renderHomeProjects(publicProjects)).replace('{{home:publications}}',renderHomePublications(publications,publicationPreviewSamples)).replace('{{home:people}}',renderHomePeople(peopleSeed));
  if(key==='projects')html=html.replace('{{projects:featured}}',publicProjects.slice().reverse().filter(p=>p.featured).map(p=>renderProjectCard(p,false,true)).join('')).replace('{{projects:area-options}}',projectTagDefinitions().map(a=>`<option value="${a.id}">${escapeText(a.title)}</option>`).join('')).replace('{{projects:area-buttons}}',projectTagDefinitions().map(a=>`<button aria-pressed="false" data-project-tag-filter="${a.id}" type="button">${escapeText(a.title)}</button>`).join(''));
  if(key==='projects'){
    const intro=copy['projects.introduction'],at=intro.indexOf('. '),lead=at<0?intro:intro.slice(0,at+1),body=at<0?'':intro.slice(at+2);
    html=html.replace('<p class="projects-introduction">{{text:projects.introduction}}</p>',`<div class="projects-introduction"><p class="projects-introduction-lead">${escapeText(lead)}</p> ${body?`<p class="projects-introduction-body">${escapeText(body)}</p>`:''}</div>`);
  }
  if(key==='research'){
    const rendered=renderResearchFramework(research,publicProjects);
    html=html.replace('{{research:orbits}}',researchAreaUniverseFallback(research,researchUniverseMapping));
    html=html.replace('{{research:framework}}',rendered.framework).replace('{{research:content}}',rendered.content);
  }
  if(key==='contact')html=html.replace('{{contact:graphic}}',contactMagneticFallback());
  const tokens = [...html.matchAll(/\{\{card:([^}]+)\}\}/g)];
  for (const [token,slug] of tokens){let card='';if(publicIds.has(slug)){try{card=await read(`src/components/cards/${slug}.html`);}catch{card=renderProjectCard(publicProjects.find(p=>p.id===slug));}}html=html.replace(token,card);}
  for(const hidden of projects.filter(p=>!publicIds.has(p.id))){
    const id=hidden.id.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
    html=html.replace(new RegExp(`<li\\b[^>]*>(?:(?!<\\/li>)[\\s\\S])*?href="#\\/${id}"(?:(?!<\\/li>)[\\s\\S])*?<\\/li>`,'g'),'');
    html=html.replace(new RegExp(`<a\\b[^>]*href="#\\/${id}"[^>]*>[\\s\\S]*?<\\/a>`,'g'),'');
  }
  if(html.includes('{{universe:cards}}')){
    const cards=publicProjects.slice().reverse().map(p=>renderProjectCard(p,false,true)).join('');
    html=html.replace('{{universe:cards}}',cards);
  }
  html = html.replace('{{controls:particle-modes:home}}',particleModeControl('data-pointer-mode')).replace('{{controls:particle-modes:people}}',particleModeControl('data-people-pointer-mode'));
  html = resolveText(html).replaceAll('{{brand:ccai}}',CCAIBrand());
  if (/\{\{[^}]+\}\}/.test(html)) throw new Error(`Unresolved template in ${key}`);
  pages[key] = {title:route.title, active:route.active, main:html};
  const project=publicProjects.find(p=>p.id===key);
  if(project)pages[key]=renderProjectDetail(project,publicProjects,research,publications,html.match(/<figure\b[\s\S]*?<\/figure>/)?.[0]||'');
}
for(const p of publicProjects)if(!pages[p.slug]){
  pages[p.slug]=renderProjectDetail(p,publicProjects,research,publications);
}
for(const p of [...peopleSeed,...peoplePreviewSamples])pages['person-'+p.id]=renderMemberProfile(p,research,publicProjects,publications);
await mkdir(path.join(root,'dist'),{recursive:true});
await cp(path.join(root,'public/assets'),path.join(root,'dist/assets'),{recursive:true});
await writeFile(path.join(root,'dist/assets/chromatic-halo-ring.png'),researchAreaHaloPNG());
await cp(path.join(root,'public/admin'),path.join(root,'dist/admin'),{recursive:true});
await cp(path.join(root,'scripts/research-graphic.mjs'),path.join(root,'dist/admin/research-graphic.mjs'));
await cp(path.join(root,'scripts/project-tags.mjs'),path.join(root,'dist/admin/project-tags.mjs'));
await cp(path.join(root,'src/styles/approved.css'),path.join(root,'dist/styles.css'));
await cp(path.join(root,'src/styles/home-hero.css'),path.join(root,'dist/home-hero.css'));
await cp(path.join(root,'src/styles/particle-mode-control.css'),path.join(root,'dist/particle-mode-control.css'));
await cp(path.join(root,'src/styles/circular-particle-navigation.css'),path.join(root,'dist/circular-particle-navigation.css'));
await cp(path.join(root,'src/styles/about-hero.css'),path.join(root,'dist/about-hero.css'));
await cp(path.join(root,'src/styles/projects-motion.css'),path.join(root,'dist/projects-motion.css'));
await cp(path.join(root,'src/styles/relocated-motion.css'),path.join(root,'dist/relocated-motion.css'));
await cp(path.join(root,'src/styles/research-framework.css'),path.join(root,'dist/research-framework.css'));
await cp(path.join(root,'src/styles/project-content.css'),path.join(root,'dist/project-content.css'));
await cp(path.join(root,'src/styles/publications.css'),path.join(root,'dist/publications.css'));
await cp(path.join(root,'src/styles/people.css'),path.join(root,'dist/people.css'));
await cp(path.join(root,'src/styles/brand.css'),path.join(root,'dist/brand.css'));
await cp(path.join(root,'src/styles/contact.css'),path.join(root,'dist/contact.css'));
const modules = ['ui/navigation.js','ui/initialize.js','motion/contact-magnetic.js','motion/home.js','motion/research-orbits.js','motion/research-areas-universe.js','motion/emergent-convergence.js','motion/research-network.js','motion/symbiosis.js','motion/co-evolution-wave.js','motion/subpages.js','ui/publications.js','ui/people.js','motion/research-universe-model.js','motion/organic-convergence-model.js','motion/organic-convergence-renderer.js','motion/research-universe.js','ui/research-graphics.js','ui/research-area-graphics.js','motion/particle-navigation.js','router.js'];
const js = '"use strict";\nconst peopleSeed='+JSON.stringify(peopleSeed).replaceAll('<','\\u003c')+';\nconst peoplePreviewSamples='+JSON.stringify(peoplePreviewSamples).replaceAll('<','\\u003c')+';\nconst researchUniverseMapping='+JSON.stringify(researchUniverseMapping)+';\nconst researchData='+JSON.stringify(research).replaceAll('<','\\u003c')+';\nconst publicationPreviewSamples='+JSON.stringify(publicationPreviewSamples).replaceAll('<','\\u003c')+';\nconst publicationTimelineSamples='+JSON.stringify(publicationTimelineSamples).replaceAll('<','\\u003c')+';\nconst publicationSeed='+JSON.stringify(publications).replaceAll('<','\\u003c')+';\nconst emergentEarthGeography='+JSON.stringify(JSON.parse(await read('src/content/earth-particles.json')))+';\nconst projectSeed='+JSON.stringify(publicProjects).replaceAll('<','\\u003c')+';\nconst pages = ' + JSON.stringify(pages).replaceAll('<','\\u003c') + ';\n' +
  (await read('scripts/research-atlas.mjs')).replace(/^export /gm,'')+'\n'+(await read('scripts/research-universe-legacy.mjs')).replace(/^export /gm,'')+'\n'+(await read('scripts/living-social-ecosystem.mjs')).replace(/^export /gm,'')+'\n'+(await read('scripts/chromatic-halo.mjs')).replace(/^export /gm,'')+'\n'+(await read('scripts/research-area-universe.mjs')).replace(/^import .*;\r?\n/gm,'').replace(/^export /gm,'')+'\n'+(await read('scripts/contact-magnetic.mjs')).replace(/^export /gm,'')+'\n'+(await read('scripts/research-orbits.mjs')).replace(/^export /gm,'')+'\n'+(await read('scripts/research-area-graphic.mjs')).replace(/^export /gm,'')+'\n'+(await read('scripts/research-graphic.mjs')).replace(/^export /gm,'')+'\n'+(await read('scripts/project-tags.mjs')).replace(/^export /gm,'')+'\n'+(await read('scripts/project-content.mjs')).replace(/^import .*;\r?\n/gm,'').replaceAll('export function','function')+'\n'+(await read('scripts/publication-content.mjs')).replace(/^import .*;\r?\n/gm,'').replace(/^export /gm,'')+'\n'+(await read('scripts/publication-knowledge.mjs')).replace(/^import .*;\r?\n/gm,'').replace(/^export /gm,'')+'\n'+(await read('scripts/people-content.mjs')).replace(/^import .*;\r?\n/gm,'').replace(/^export /gm,'')+'\n'+(await read('scripts/people-community.mjs')).replace(/^import .*;\r?\n/gm,'').replace(/^export /gm,'')+'\n'+(await read('src/ui/project-catalog.js'))+'\n'+(await Promise.all(modules.map(file=>read('src/'+file)))).join('\n');
await writeFile(path.join(root,'dist/app.js'),js);
await writeFile(path.join(root,'dist/projects.json'),JSON.stringify(publicProjects));
await writeFile(path.join(root,'dist/research-area-universe.json'),JSON.stringify(researchAreaUniverseData(research,researchUniverseMapping)));
await writeFile(path.join(root,'dist/research-atlas.json'),JSON.stringify(researchAtlasData(research)));
await writeFile(path.join(root,'dist/people.json'),JSON.stringify(peopleSeed));
await writeFile(path.join(root,'dist/publications.json'),JSON.stringify(publications));
const html = (await read('src/components/head.html')) + '<link rel="stylesheet" href="./styles.css"><link rel="stylesheet" href="./home-hero.css?v=particle-icons-1"><link rel="stylesheet" href="./particle-mode-control.css?v=2"><link rel="stylesheet" href="./about-hero.css"><link rel="stylesheet" href="./projects-motion.css"><link rel="stylesheet" href="./relocated-motion.css"><link rel="stylesheet" href="./research-framework.css?v=area-universe-1"><link rel="stylesheet" href="./project-content.css?v=convergence-1"><link rel="stylesheet" href="./publications.css"><link rel="stylesheet" href="./people.css?v=particle-icons-1"><link rel="stylesheet" href="./contact.css"><link rel="stylesheet" href="./brand.css"><link rel="stylesheet" href="./circular-particle-navigation.css?v=11"></head><body>' +
  (await read('src/components/header.html')) + '<main id="main">' + pages.index.main + '</main>' +
  (await read('src/components/footer.html')) + '<script src="./app.js?v=research-area-living-ecosystem-1"></script></body></html>';
await writeFile(path.join(root,'dist/index.html'),html.replaceAll('{{brand:ccai}}',CCAIBrand()));
await writeFile(path.join(root,'dist/build-info.json'),JSON.stringify({routes:Object.keys(pages),source:JSON.parse(await read('src/content/provenance.json'))},null,2));
console.log(`Built ${Object.keys(pages).length} visitor routes and local project editor. No database or external dependencies.`);
