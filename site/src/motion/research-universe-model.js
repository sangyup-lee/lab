// Public data only. Missing editorial scores are never inferred from prose/areas.
const universeDomains=[
 {id:'humans',label:'Humans',color:'#926B5B',x:-.605,y:.275,z:.198},
 {id:'ai',label:'AI',color:'#648CB8',x:.605,y:.275,z:-.198},
 {id:'society',label:'Society',color:'#64766A',x:0,y:-.473,z:.11}
];
function universeDetailPage(p){
 if(typeof renderProjectDetail==='function')return renderProjectDetail(p,projectSeed,researchData,publicationSeed,pages[p.slug]?.main.match(/<figure\b[\s\S]*?<\/figure>/)?.[0]||'');
 const e=value=>String(value||'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 return {title:p.title+' · CCAI Lab',active:'projects',main:`<div class="sub-page"><div class="sub-hero"><div class="wrap breadcrumb"><a href="#/projects">Projects</a></div><header class="sub-mast wrap"><div class="sub-copy"><h1>${e(p.title)}</h1><p class="dek">${e(p.summary)}</p></div></header></div><section class="wrap section">${p.question?`<h2>Research question</h2><p>${e(p.question)}</p>`:''}${p.approach?`<h2>Approach</h2><p>${e(p.approach)}</p>`:''}</section></div>`};
}
function safeUniverseUrl(url,fallback){
 return typeof url==='string'&&(/^#\/project-[a-z0-9-]+$/.test(url)||/^https:\/\/[^\s]+$/.test(url))?url:fallback;
}
function publicUniverseProjects(records){
 return records.filter(p=>p&&p.visibility!=='private'&&p.visibility!=='draft'&&p.visibility!=='archived'&&!p.deleted).map(p=>{
   const scores=universeDomains.map(d=>p.relevance?.[d.id]);
   const classified=scores.every(n=>typeof n==='number'&&Number.isFinite(n)&&n>=0&&n<=100)&&scores.reduce((a,b)=>a+b,0)>0;
   const total=classified?scores.reduce((a,b)=>a+b,0):0,weights=classified?scores.map(n=>n/total):null;
   const winner=classified?scores.indexOf(Math.max(...scores)):-1;
   return {...p,detailUrl:safeUniverseUrl(p.detailUrl,'#/'+p.slug),keywords:Array.isArray(p.keywords)?p.keywords.filter(k=>typeof k==='string'&&k.trim()):[],relatedProjectIds:Array.isArray(p.relatedProjectIds)?p.relatedProjectIds:[],classified,weights,color:winner<0?'#435C7A':universeDomains[winner].color};
 });
}
function buildResearchUniverse(records){
 const projects=publicUniverseProjects(records),unknown=projects.filter(p=>!p.classified);
 const nodes=projects.map(p=>{
   const position=p.classified?universeDomains.reduce((q,d,i)=>({x:q.x+d.x*p.weights[i],y:q.y+d.y*p.weights[i],z:q.z+d.z*p.weights[i]}),{x:0,y:0,z:0}):{x:(unknown.indexOf(p)-(unknown.length-1)/2)*Math.min(.48,1.65/Math.max(1,unknown.length)),y:.72,z:.28};
   return {...p,...position};
 });
 const links=[];
 nodes.forEach((a,i)=>nodes.slice(i+1).forEach(b=>{
   const shared=a.keywords.filter(k=>b.keywords.some(v=>v.trim().toLowerCase()===k.trim().toLowerCase()));
   const explicit=a.relatedProjectIds.includes(b.id)||b.relatedProjectIds.includes(a.id);
   if(shared.length||explicit)links.push({a:a.id,b:b.id,shared,explicit});
 }));
 return {nodes,links};
}
const universePivot=universeDomains.reduce((p,d)=>({x:p.x+d.x/3,y:p.y+d.y/3,z:p.z+d.z/3}),{x:0,y:0,z:0});
function universeAutoRotation(t,axes){
 return axes.map(a=>a.speed*t+.65*(Math.sin(t*.05+a.phase)-Math.sin(a.phase))+.20*(Math.sin(t*.11+a.phase*.7)-Math.sin(a.phase*.7)));
}
function universeDomainPair(cycle,phases){
 const seed=phases.reduce((n,p,i)=>n+p*(i+1),0),random=Math.sin((cycle+1)*127.1+seed*311.7)*43758.5453;
 return [[0,1],[0,2],[1,2]][Math.floor((random-Math.floor(random))*3)];
}
function universeDomainPositions(t,phases){
 const cycle=Math.floor(t/12),u=(t-cycle*12)/12,pull=.18*Math.pow(Math.sin(Math.PI*u),2),[a,b]=universeDomainPair(cycle,phases);
 const positions=universeDomains.map(d=>({...d})),distance=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z);
 const lengths=[distance(positions[0],positions[1]),distance(positions[0],positions[2]),distance(positions[1],positions[2])];
 // Convex pair motion plus a smooth common contraction keeps every pair
 // at or below its original distance, including the unselected group.
 const scale=1/(1+pull*(Math.max(...lengths)/Math.min(...lengths)-1));
 for(const axis of ['x','y','z']){
   positions[a][axis]+=pull*(universeDomains[b][axis]-universeDomains[a][axis]);
   positions[b][axis]+=pull*(universeDomains[a][axis]-universeDomains[b][axis]);
 }
 const contracted=positions.map(p=>({...p,x:(p.x-universePivot.x)*scale,y:(p.y-universePivot.y)*scale,z:(p.z-universePivot.z)*scale}));
 // Each group follows its own inclined orbit, rather than only rotating the
 // original triangle. All orbital angles start at zero for a stable reset.
 const orbital=contracted.map((p,i)=>{
   const phase=phases[i]||0;
   const yaw=t*(.105+i*.013)+.2*(Math.sin(t*.13+phase)-Math.sin(phase));
   const pitch=.65*(Math.sin(t*(.17+i*.017)+phase)-Math.sin(phase));
   const roll=t*(.055-i*.012);
   const x=p.x*Math.cos(yaw)+p.z*Math.sin(yaw),z=p.z*Math.cos(yaw)-p.x*Math.sin(yaw);
   const y=p.y*Math.cos(pitch)-z*Math.sin(pitch),depth=p.y*Math.sin(pitch)+z*Math.cos(pitch);
   return {...p,x:x*Math.cos(roll)-y*Math.sin(roll),y:x*Math.sin(roll)+y*Math.cos(roll),z:depth};
 });
 const center=orbital.reduce((q,p)=>({x:q.x+p.x/3,y:q.y+p.y/3,z:q.z+p.z/3}),{x:0,y:0,z:0});
 const centered=orbital.map(p=>({...p,x:p.x-center.x,y:p.y-center.y,z:p.z-center.z}));
 const pairs=[[0,1],[0,2],[1,2]],radius=p=>Math.hypot(p.x,p.y,p.z);
 // Keep the user's previous maximum-spacing constraint and viewport envelope.
 const bound=Math.min(1,...pairs.map(([a,b],i)=>lengths[i]/Math.max(1e-9,distance(centered[a],centered[b]))),Math.max(...contracted.map(radius))/Math.max(1e-9,...centered.map(radius)));
 return centered.map(p=>({...p,x:universePivot.x+p.x*bound,y:universePivot.y+p.y*bound,z:universePivot.z+p.z*bound}));
}
function universeProjectPosition(p,domains){
 return p.classified?domains.reduce((q,d,i)=>({x:q.x+d.x*p.weights[i],y:q.y+d.y*p.weights[i],z:q.z+d.z*p.weights[i]}),{x:0,y:0,z:0}):p;
}
function universeProjectTarget(p,domains,t){
 const anchor=universeProjectPosition(p,domains);
 let seed=2166136261;for(const c of String(p.id))seed=Math.imul(seed^c.charCodeAt(0),16777619)>>>0;
 const phase=seed/4294967296*Math.PI*2,speed=.28+(seed%97)/500;
 // Bounded independent XYZ drift leaves the domain triangle while retaining
 // the recorded relevance position as its anchor. No new data relationships.
 return {x:anchor.x+.105*Math.sin(t*speed+phase)+.025*Math.sin(t*.17+phase*2),
   y:anchor.y+.08*Math.cos(t*speed*.79+phase*1.7),
   z:anchor.z+.28*Math.sin(t*speed*.63+phase*2.3)+.035*Math.cos(t*.21+phase)};
}
function stepUniverseProjectMotion(state,target,dt){
 const omega=4.5,decay=Math.exp(-omega*dt);
 for(const axis of ['x','y','z']){
   const velocity='v'+axis,offset=state[axis]-target[axis],c=state[velocity]+omega*offset;
   state[axis]=target[axis]+(offset+c*dt)*decay;
   state[velocity]=(state[velocity]-omega*c*dt)*decay;
 }
 return state;
}
function projectUniversePoint(p,w,h,yaw,pitch,zoom=1,roll=0){
 const px=p.x-universePivot.x,py=p.y-universePivot.y,pz=p.z-universePivot.z;
 const x=px*Math.cos(yaw)+pz*Math.sin(yaw),z=pz*Math.cos(yaw)-px*Math.sin(yaw);
 const y=py*Math.cos(pitch)-z*Math.sin(pitch),depth=py*Math.sin(pitch)+z*Math.cos(pitch);
 const rx=x*Math.cos(roll)-y*Math.sin(roll),ry=x*Math.sin(roll)+y*Math.cos(roll);
 const perspective=1/(1-depth*.62),unit=Math.min(w*.41,h*.39)*zoom;
 return {x:w/2+rx*unit*perspective,y:h*.45+ry*unit*perspective,depth,scale:perspective};
}
function universeReferenceHeight(viewportWidth){
 return viewportWidth<=760?390:Math.max(380,Math.min(620,viewportWidth*.46));
}
function projectUniverseViewport(p,w,h,referenceHeight,yaw,pitch,zoom=1,roll=0){
 const projected=projectUniversePoint(p,w,referenceHeight,yaw,pitch,zoom,roll);
 // Remove empty canvas margins without shrinking the projected world or beads.
 projected.y+=h*.5-referenceHeight*.45;
 return projected;
}
function universeViewportOffset(domains,w,h,referenceHeight,yaw,pitch,zoom=1,roll=0){
 let top=Infinity,bottom=-Infinity;
 for(const d of domains)for(let i=0;i<96;i++){
   const z=1-2*(i+.5)/96,a=i*2.399963,r=Math.sqrt(1-z*z);
   const p=projectUniverseViewport({x:d.x+.28*r*Math.cos(a),y:d.y+.28*z,z:d.z+.28*r*Math.sin(a)},w,h,referenceHeight,yaw,pitch,zoom,roll),bead=4.1*Math.pow(p.scale,1.5);
   top=Math.min(top,p.y-bead);bottom=Math.max(bottom,p.y+bead);
 }
 const margin=36;
 if(bottom-top>h-2*margin)return h/2-(top+bottom)/2;
 return Math.max(margin-top,Math.min(0,h-margin-bottom));
}
