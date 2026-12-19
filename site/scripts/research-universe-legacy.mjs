// Exact geometry recovered from commit 18689b0; identifiers namespaced only.
export const areaLegacyDomains=[
 {id:'humans',label:'Humans',color:'#926B5B',x:-.605,y:.275,z:.198},
 {id:'ai',label:'AI',color:'#648CB8',x:.605,y:.275,z:-.198},
 {id:'society',label:'Society',color:'#64766A',x:0,y:-.473,z:.11}
];
export const areaLegacyPivot=areaLegacyDomains.reduce((p,d)=>({x:p.x+d.x/3,y:p.y+d.y/3,z:p.z+d.z/3}),{x:0,y:0,z:0});
export function areaLegacyAutoRotation(t,axes){
 return axes.map(a=>a.speed*t+.65*(Math.sin(t*.05+a.phase)-Math.sin(a.phase))+.20*(Math.sin(t*.11+a.phase*.7)-Math.sin(a.phase*.7)));
}
export function areaLegacyDomainPair(cycle,phases){
 const seed=phases.reduce((n,p,i)=>n+p*(i+1),0),random=Math.sin((cycle+1)*127.1+seed*311.7)*43758.5453;
 return [[0,1],[0,2],[1,2]][Math.floor((random-Math.floor(random))*3)];
}
export function areaLegacyDomainPositions(t,phases){
 const cycle=Math.floor(t/12),u=(t-cycle*12)/12,pull=.18*Math.pow(Math.sin(Math.PI*u),2),[a,b]=areaLegacyDomainPair(cycle,phases);
 const positions=areaLegacyDomains.map(d=>({...d})),distance=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z);
 const lengths=[distance(positions[0],positions[1]),distance(positions[0],positions[2]),distance(positions[1],positions[2])];
 // Convex pair motion plus a smooth common contraction keeps every pair
 // at or below its original distance, including the unselected group.
 const scale=1/(1+pull*(Math.max(...lengths)/Math.min(...lengths)-1));
 for(const axis of ['x','y','z']){
   positions[a][axis]+=pull*(areaLegacyDomains[b][axis]-areaLegacyDomains[a][axis]);
   positions[b][axis]+=pull*(areaLegacyDomains[a][axis]-areaLegacyDomains[b][axis]);
 }
 const contracted=positions.map(p=>({...p,x:(p.x-areaLegacyPivot.x)*scale,y:(p.y-areaLegacyPivot.y)*scale,z:(p.z-areaLegacyPivot.z)*scale}));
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
 return centered.map(p=>({...p,x:areaLegacyPivot.x+p.x*bound,y:areaLegacyPivot.y+p.y*bound,z:areaLegacyPivot.z+p.z*bound}));
}
export function areaLegacyProjectPosition(p,domains){
 return p.classified?domains.reduce((q,d,i)=>({x:q.x+d.x*p.weights[i],y:q.y+d.y*p.weights[i],z:q.z+d.z*p.weights[i]}),{x:0,y:0,z:0}):p;
}
export function areaLegacyProjectTarget(p,domains,t){
 const anchor=areaLegacyProjectPosition(p,domains);
 let seed=2166136261;for(const c of String(p.id))seed=Math.imul(seed^c.charCodeAt(0),16777619)>>>0;
 const phase=seed/4294967296*Math.PI*2,speed=.28+(seed%97)/500;
 // Bounded independent XYZ drift leaves the domain triangle while retaining
 // the recorded relevance position as its anchor. No new data relationships.
 return {x:anchor.x+.105*Math.sin(t*speed+phase)+.025*Math.sin(t*.17+phase*2),
   y:anchor.y+.08*Math.cos(t*speed*.79+phase*1.7),
   z:anchor.z+.28*Math.sin(t*speed*.63+phase*2.3)+.035*Math.cos(t*.21+phase)};
}
export function stepAreaLegacyProjectMotion(state,target,dt){
 const omega=4.5,decay=Math.exp(-omega*dt);
 for(const axis of ['x','y','z']){
   const velocity='v'+axis,offset=state[axis]-target[axis],c=state[velocity]+omega*offset;
   state[axis]=target[axis]+(offset+c*dt)*decay;
   state[velocity]=(state[velocity]-omega*c*dt)*decay;
 }
 return state;
}
export function projectAreaLegacyPoint(p,w,h,yaw,pitch,zoom=1,roll=0){
 const px=p.x-areaLegacyPivot.x,py=p.y-areaLegacyPivot.y,pz=p.z-areaLegacyPivot.z;
 const x=px*Math.cos(yaw)+pz*Math.sin(yaw),z=pz*Math.cos(yaw)-px*Math.sin(yaw);
 const y=py*Math.cos(pitch)-z*Math.sin(pitch),depth=py*Math.sin(pitch)+z*Math.cos(pitch);
 const rx=x*Math.cos(roll)-y*Math.sin(roll),ry=x*Math.sin(roll)+y*Math.cos(roll);
 const perspective=1/(1-depth*.62),unit=Math.min(w*.41,h*.39)*zoom;
 return {x:w/2+rx*unit*perspective,y:h*.45+ry*unit*perspective,depth,scale:perspective};
}
export function areaLegacyReferenceHeight(viewportWidth){
 return viewportWidth<=760?390:Math.max(380,Math.min(620,viewportWidth*.46));
}
export function projectAreaLegacyViewport(p,w,h,referenceHeight,yaw,pitch,zoom=1,roll=0){
 const projected=projectAreaLegacyPoint(p,w,referenceHeight,yaw,pitch,zoom,roll);
 // Remove empty canvas margins without shrinking the projected world or beads.
 projected.y+=h*.5-referenceHeight*.45;
 return projected;
}
export function areaLegacyViewportOffset(domains,w,h,referenceHeight,yaw,pitch,zoom=1,roll=0){
 let top=Infinity,bottom=-Infinity;
 for(const d of domains)for(let i=0;i<96;i++){
   const z=1-2*(i+.5)/96,a=i*2.399963,r=Math.sqrt(1-z*z);
   const p=projectAreaLegacyViewport({x:d.x+.28*r*Math.cos(a),y:d.y+.28*z,z:d.z+.28*r*Math.sin(a)},w,h,referenceHeight,yaw,pitch,zoom,roll),bead=4.1*Math.pow(p.scale,1.5);
   top=Math.min(top,p.y-bead);bottom=Math.max(bottom,p.y+bead);
 }
 const margin=36;
 if(bottom-top>h-2*margin)return h/2-(top+bottom)/2;
 return Math.max(margin-top,Math.min(0,h-margin-bottom));
}
