import {ecosystemGroups,ecosystemGroupPos,ecosystemParticle,ecosystemParticlePoint,ecosystemAreaTarget,ecosystemProject} from './living-social-ecosystem.mjs';
import {researchAtlasData,researchAtlasHash} from './research-atlas.mjs';
import {researchAreaHaloSVGDefinitions,researchAreaHaloSVGNode} from './chromatic-halo.mjs';
import {areaLegacyDomains,areaLegacyDomainPositions,areaLegacyProjectTarget,projectAreaLegacyViewport,areaLegacyReferenceHeight,areaLegacyViewportOffset} from './research-universe-legacy.mjs';
export const areaUniverseAreaRadius=7.5;
// Mix the existing H–A–S palette using the same weights that position an area.
export function areaUniverseMixedColor(weights){
 const total=weights.reduce((sum,w)=>sum+w,0);if(!total)return '#435C7A';
 return '#'+[1,3,5].map(offset=>Math.round(areaLegacyDomains.reduce((sum,d,i)=>sum+parseInt(d.color.slice(offset,offset+2),16)*weights[i],0)/total).toString(16).padStart(2,'0')).join('');
}
export function areaUniverseSmooth(x){x=Math.max(0,Math.min(1,x));return x*x*x*(x*(x*6-15)+10);}
// Data adapter only. No relation is inferred from titles, prose, pillars or project tags.
export function researchAreaUniverseData(research,mapping={areas:{}}){
 const normalized=researchAtlasData(research),topics=new Map(),links=[],ids=new Set(normalized.areas.map(a=>a.id));
 const areas=normalized.areas.map(a=>({...a,topics:a.topics.map(t=>t.id),domainIds:[...new Set((mapping.areas?.[a.id]||[]).filter(id=>areaLegacyDomains.some(d=>d.id===id)))]}));
 for(const a of normalized.areas)for(const t of a.topics){
  if(!topics.has(t.id))topics.set(t.id,{id:t.id,title:t.title,areaIds:[]});
  topics.get(t.id).areaIds.push(a.id);links.push({kind:'membership',areaId:a.id,topicId:t.id});
 }
 const related=new Set();for(const a of research.areas||[])if(ids.has(a.id))for(const id of a.relatedAreaIds||[]){
  if(id===a.id||!ids.has(id))continue;const pair=[a.id,id].sort(),key=pair.join('|');if(!related.has(key)){related.add(key);links.push({kind:'area',a:pair[0],b:pair[1]});}
 }
 return {areas,topics:[...topics.values()].sort((a,b)=>a.id.localeCompare(b.id)),links};
}

// Exactly three H–A–S domains; real areas are the former project-sized nodes.
export function areaUniverseLayout(data){
 const unknown=data.areas.filter(a=>!a.domainIds.length);
 return data.areas.map((area,i)=>{
  const weights=areaLegacyDomains.map(d=>area.domainIds.includes(d.id)?1/area.domainIds.length:0),classified=area.domainIds.length>0;
  return {...area,weights,classified,color:areaUniverseMixedColor(weights),x:classified?0:(unknown.indexOf(area)-(unknown.length-1)/2)*Math.min(.48,1.65/Math.max(1,unknown.length)),y:classified?0:.72,z:.28};
 });
}
// Topic nodes occupy the old shell's slots instead of creating area-centered spheres.
export function areaUniverseTopicSlots(data,areas){
 const byId=new Map(areas.map(a=>[a.id,a])),used=[new Set(),new Set(),new Set()];
 return data.topics.map(t=>{
  const domainIds=[...new Set(t.areaIds.flatMap(id=>byId.get(id)?.domainIds||[]))];
  const hash=researchAtlasHash(t.id),choices=domainIds.map(id=>areaLegacyDomains.findIndex(d=>d.id===id));
  const g=choices.length?choices[hash%choices.length]:-1;let slot=hash%125;
  if(g>=0){while(used[g].has(slot))slot++;used[g].add(slot);}
  return {...t,g,slot,key:'topic:'+t.id,role:'topic',seed:hash,color:g<0?'#435C7A':areaLegacyDomains[g].color};
 });
}
export function areaUniverseShell(i,count,t,out={}){
 const v=1-2*(i+.5)/count,theta=i*2.399963+t*.065,r=.156+.104*Math.sqrt((i%29)/28),circle=Math.sqrt(Math.max(0,1-v*v));
 out.x=r*circle*Math.cos(theta)+.01*Math.sin(t*.7+i);out.y=r*v;out.z=r*circle*Math.sin(theta);return out;
}
export function researchAreaUniverseFallback(research,mapping){
 const data=researchAreaUniverseData(research,mapping),areas=areaUniverseLayout(data),groups=ecosystemGroups.map((g,i)=>ecosystemGroupPos(g,i,0));
 const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
 const project=p=>ecosystemProject(p,900,400,0),parts=[researchAreaHaloSVGDefinitions()],jobs=[];
 for(let g=0;g<3;g++){const count=g===2?174:64;for(let i=0;i<count;i++){
  const d=ecosystemParticle(g,i,count),p=project(ecosystemParticlePoint(d,groups[g],0));jobs.push({depth:p.depth,svg:`<circle cx="${p.x}" cy="${p.y}" r="${Math.max(1,p.unit*d.r*p.scale)*(g===2?1.52:1.4)}" fill="${ecosystemGroups[g].color}" opacity="${g===2?.22+.64*Math.max(0,Math.min(1,(p.depth+2.1)/4.2)):.7}"/>`});
 }}
 for(const a of areas){const p=project(ecosystemAreaTarget(a,groups,0,researchAtlasHash(a.id)));jobs.push({depth:p.depth,svg:`<g><title>${esc(a.title)}</title>${researchAreaHaloSVGNode(p.x,p.y,Math.max(7,p.unit*.193)*p.scale,a.id)}</g>`});}
 for(const topic of areaUniverseTopicSlots(data,areas)){
  const g=topic.g<0?2:topic.g,d=ecosystemParticle(g,topic.seed%100003,100004),p=project(ecosystemParticlePoint(d,groups[g],0));
  jobs.push({depth:p.depth,svg:`<g><title>${esc(topic.title)}</title><circle cx="${p.x}" cy="${p.y}" r="${Math.max(1,p.unit*d.r*p.scale)*(g===2?1.52:1.4)}" fill="${ecosystemGroups[g].color}" opacity=".7"/></g>`});
 }
 for(const job of jobs.sort((a,b)=>a.depth-b.depth))parts.push(job.svg);
 ecosystemGroups.forEach((g,i)=>{const p=project(groups[i]);parts.push(`<text x="${i===2?450:p.x}" y="${i===2?17:p.y-50}" text-anchor="middle" fill="${g.color}" font-family="Arial, sans-serif" font-size="16">${g.label}</text>`);});
 return `<svg viewBox="0 0 900 400" role="img" aria-label="${data.areas.length} research areas and ${data.topics.length} registered topics in Humans, AI and Society">${parts.join('')}</svg>`;
}
