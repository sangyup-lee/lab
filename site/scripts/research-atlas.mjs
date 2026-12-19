// Canonical input: research.json areas[].topics, never descriptions or project tags.
export function researchAtlasHash(value){let h=2166136261;for(const c of String(value)){h^=c.codePointAt(0);h=Math.imul(h,16777619);}return h>>>0;}
export function researchAtlasData(research){
 const visible=item=>!item.deleted&&!['private','draft','archived'].includes(item.visibility)&&!['private','draft','archived'].includes(item.status);
 const palette=['#926B5B','#648CB8','#64766A','#435C7A'];
 const areas=(research?.areas||[]).filter(visible).map(area=>{
  if(typeof area.id!=='string'||!area.id)throw new Error('Research Atlas requires an existing area ID');
  const counts=new Map();
  const topics=(area.topics||[]).filter(t=>typeof t==='string'||visible(t)).map(topic=>{
   const title=typeof topic==='string'?topic:topic.title||topic.name;
   if(typeof title!=='string'||!title.trim())throw new Error('Research Atlas topic requires a registered title');
   const key=typeof topic==='object'&&topic.id?String(topic.id):'topic-'+researchAtlasHash(title.normalize('NFC')).toString(16);
   const occurrence=(counts.get(key)||0)+1;counts.set(key,occurrence);
   return {id:typeof topic==='object'&&topic.id?key:area.id+'-'+key+(occurrence>1?'-'+occurrence:''),title};
  }).sort((a,b)=>a.id.localeCompare(b.id));
  const explicit=area.representativeColor||area.color;
  return {id:area.id,title:area.title,color:/^#[0-9a-f]{6}$/i.test(explicit||'')?explicit:palette[researchAtlasHash(area.id)%palette.length],topics};
 }).sort((a,b)=>a.id.localeCompare(b.id));
 if(new Set(areas.map(a=>a.id)).size!==areas.length)throw new Error('Duplicate Research Atlas area ID');
 for(const a of areas)if(new Set(a.topics.map(t=>t.id)).size!==a.topics.length)throw new Error('Duplicate Research Atlas topic ID');
 return {areas};
}
export function researchAtlasParticles(research){
 const {areas}=researchAtlasData(research);
 if(!areas.length)return [];
 // Scale to the available circular footprint, never truncate areas or topics.
 const demand=areas.reduce((n,a)=>n+Math.PI*(2.75+.66*1.65*Math.sqrt(a.topics.length)+.5)**2,0);
 const scale=Math.min(1,Math.sqrt(Math.PI*23**2*.72/demand));
 const coreRadius=2.75*scale,satelliteRadius=.66*scale;
 const groups=areas.map((area,i)=>{
  const extent=coreRadius+satelliteRadius*1.65*Math.sqrt(area.topics.length)+.5*scale;
  const phase=i*2.399963+.22,radial=Math.sqrt((i+.5)/areas.length)*Math.max(0,26-extent);
  return {area,extent,x:30+radial*Math.cos(phase),y:30+radial*Math.sin(phase)};
 });
 // Deterministic variable-radius packing; sorting by ID makes display reordering inert.
 for(let pass=0;pass<Math.max(12,Math.min(90,Math.round(630/areas.length)));pass++){
  for(let i=0;i<groups.length;i++)for(let j=i+1;j<groups.length;j++){
   const a=groups[i],b=groups[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),min=a.extent+b.extent+.6*scale;
   if(d<min){const ux=d?dx/d:1,uy=d?dy/d:0,push=(min-d)*.48;a.x-=ux*push;a.y-=uy*push;b.x+=ux*push;b.y+=uy*push;}
  }
  for(const g of groups){const dx=g.x-30,dy=g.y-30,d=Math.hypot(dx,dy),limit=Math.max(0,26-g.extent);if(d>limit){g.x=30+dx/d*limit;g.y=30+dy/d*limit;}}
 }
 const unit=id=>researchAtlasHash(id)/4294967295;
 const tint=(hex,a)=>'#'+[0,1,2].map(i=>Math.round(parseInt(hex.slice(1+i*2,3+i*2),16)*(1-a)+[250,250,247][i]*a).toString(16).padStart(2,'0')).join('');
 return groups.flatMap(g=>{
  const common={areaId:g.area.id,group:g.area.id,extent:g.extent,motionScale:scale,coreX:g.x,coreY:g.y};
  const core={...common,id:'atlas-area-'+g.area.id,name:g.area.title,role:'core',x:g.x,y:g.y,r:coreRadius,color:g.area.color,opacity:.9,dx:0,dy:0,seed:unit(g.area.id)*6,inertia:.8+.4*unit(g.area.id+'inertia')};
  return [core,...g.area.topics.map((topic,j)=>{
   const u=unit(topic.id),phase=j*2.399963+unit(g.area.id)*6.28;
   const inner=coreRadius+satelliteRadius+.4*scale,outer=Math.max(inner,g.extent-.6*scale);
   const distance=inner+(outer-inner)*Math.sqrt((j+.5)/g.area.topics.length),x=g.x+distance*Math.cos(phase),y=g.y+distance*Math.sin(phase);
   return {...common,id:'atlas-topic-'+g.area.id+'-'+topic.id,topicId:topic.id,name:topic.title,role:'satellite',x,y,r:satelliteRadius*(.93+.14*u),color:tint(g.area.color,.03+.13*u),opacity:.48+.3*unit(topic.id+'opacity'),dx:(g.x-x)*.12,dy:(g.y-y)*.12,seed:u*6,inertia:.8+.4*unit(topic.id+'inertia')};
  })];
 });
}
export function researchAtlasAttributes(p){
 const f=n=>Number(n.toFixed(4));
 return {cx:f(p.x),cy:f(p.y),r:f(p.r),fill:p.color,opacity:f(p.opacity),'data-particle-id':p.id,'data-particle-name':p.name,'data-particle-role':p.role,'data-particle-group':p.group,'data-research-area-id':p.areaId,...(p.topicId?{'data-research-topic-id':p.topicId}:{}),'data-particle-seed':f(p.seed),'data-particle-inertia':f(p.inertia),'data-particle-extent':f(p.extent),'data-particle-motion-scale':f(p.motionScale),style:`--particle-dx:${f(p.dx)}px;--particle-dy:${f(p.dy)}px;--particle-delay:0ms;--particle-shadow-x:1px;--particle-shadow-y:2px;--particle-shadow-blur:3px;--particle-shadow-alpha:.18`};
}
export function researchAtlasSVGParticles(research){
 const escape=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
 return researchAtlasParticles(research).map(p=>'<circle '+Object.entries(researchAtlasAttributes(p)).map(([key,value])=>`${key}="${escape(value)}"`).join(' ')+'/>').join('');
}
