function convergenceRGBA(hex,a){const n=parseInt(hex.slice(1),16);return 'rgba('+((n>>16)&255)+','+((n>>8)&255)+','+(n&255)+','+a+')';}
// Exact cached sphere/glow gradients from the authoritative Atmospheric reference.
function convergenceCreateSprites(color,makeCanvas=()=>document.createElement('canvas')){
 const highlight={'#926B5B':'#E5D5CD','#648CB8':'#D9E6F1','#64766A':'#DBE5D9'}[color]||'#DDE3E9';
 const base=makeCanvas();base.width=base.height=128;const q=base.getContext('2d');if(!q)return null;
 const gradient=q.createRadialGradient(52,49,0,64,64,57);
 for(const [stop,ink] of [[0,highlight],[.28,convergenceRGBA(color,.70)],[.48,color],[.66,convergenceRGBA(color,.87)],[.84,convergenceRGBA(color,.27)],[1,convergenceRGBA(color,0)]])gradient.addColorStop(stop,ink);
 q.fillStyle=gradient;q.fillRect(0,0,128,128);
 const glow=makeCanvas();glow.width=glow.height=128;const gc=glow.getContext('2d');if(!gc)return null;
 const halo=gc.createRadialGradient(64,64,0,64,64,62);
 for(const [stop,alpha] of [[0,.29],[.38,.19],[.70,.07],[1,0]])halo.addColorStop(stop,convergenceRGBA(color,alpha));
 gc.fillStyle=halo;gc.fillRect(0,0,128,128);
 const micro=makeCanvas();micro.width=micro.height=48;const mc=micro.getContext('2d');if(!mc)return null;
 const mg=mc.createRadialGradient(19,17,0,24,24,23);
 for(const [stop,ink] of [[0,convergenceRGBA(highlight,.92)],[.22,convergenceRGBA(color,.70)],[.40,convergenceRGBA(color,.63)],[.60,convergenceRGBA(color,.34)],[.80,convergenceRGBA(color,.10)],[1,convergenceRGBA(color,0)]])mg.addColorStop(stop,ink);
 mc.fillStyle=mg;mc.fillRect(0,0,48,48);return {base,glow,micro};
}
// Canvas 2.5D: shared ribbon samples, depth-sorted translucent strips and cached sprites.
class OrganicResearchConvergence {
 constructor(ctx,bead){this.ctx=ctx;this.bead=bead;this.states=new Map();this.slots=new Map();this.rows=[];this.bands=[];this.sheets=[];this.sheetRows=[];this.threads=[];this.dust=[];this.screen=[];this.commands=[];this.model=null;this.level=1;this.decoration=1;this.cost=0;this.slow=0;this.fast=0;this.projected=new Map();this.extent=[];this.targets=[];this.sample={};this.cursor={};this.worldGrid={cells:new Map(),pool:[]};this.screenGrid={cells:new Map(),pool:[]};this.held=null;}
 setModel(model){
  if(this.model===model)return;this.model=model;
  this.slots=new Map(convergenceLayout(model).map(p=>[p.id,p]));
  const ids=new Set(model.nodes.map(p=>p.id));for(const id of this.states.keys())if(!ids.has(id))this.states.delete(id);
  if(this.held&&!ids.has(this.held.id))this.held=null;
  this.focusLinks=new Map(model.nodes.map(p=>[p.id,[]]));
  for(const link of model.links){this.focusLinks.get(link.a)?.push(link);this.focusLinks.get(link.b)?.push(link);}
  for(const p of model.nodes){if(!this.projected.has(p.id))this.projected.set(p.id,{});Object.assign(this.projected.get(p.id),p);}
  for(const id of this.projected.keys())if(!ids.has(id))this.projected.delete(id);
 }
 holdProject(id){
  if(this.held?.id===id)return;this.releaseHold();if(!id)return;
  const p=this.projected.get(id),s=this.states.get(id);if(!p||!s||!p.matched||!Number.isFinite(p.x))return;
  this.held={id,x:p.x,y:p.y,depth:p.depth,scale:p.scale,u:p.u,lane:p.lane,zoffset:p.zoffset,contact:{...p.contact}};s.returnPose=null;s.vx=s.vy=s.vz=0;if(s.screenOffset)Object.assign(s.screenOffset,{x:0,y:0,z:0,vx:0,vy:0,vz:0});
 }
 releaseHold(immediate=false){
  if(immediate)for(const state of this.states.values())state.returnPose=null;
  if(!this.held)return;const p=this.held,s=this.states.get(p.id);
  if(s&&!immediate)s.returnPose={x:p.x,y:p.y,z:p.scale,depth:p.depth,vx:0,vy:0,vz:0,elapsed:0};this.held=null;
 }
 reset(){this.held=null;this.states.clear();}
 dispose(){this.held=null;this.states.clear();this.projected.clear();this.slots.clear();this.rows.length=this.bands.length=this.sheets.length=this.sheetRows.length=this.threads.length=this.dust.length=this.commands.length=this.extent.length=this.targets.length=this.screen.length=0;for(const grid of [this.worldGrid,this.screenGrid]){grid.cells.clear();grid.pool.length=0;}this.model=null;}
 configure(w,count){
  const q=convergenceQuality(w,count,this.level),key=[q.samples,q.filaments,q.dust].join(':');this.quality=q;
  if(key===this.key)return;this.key=key;this.rows=[];this.bands=[];this.dust=[];this.sheets=[];this.sheetRows=[];this.threads=[];
  for(let g=0;g<3;g++){
   const count=Math.min(q.filaments,convergenceStrands[g].length);
   const profile=convergenceStrands[g],strands=Array.from({length:count},(_,f)=>{const position=f/(count-1)*(profile.length-1),low=Math.floor(position),v=profile[low]+((profile[low+1]??profile[low])-profile[low])*(position-low);return {v,alpha:1-Math.abs(v)*.23,width:f%4===0?1.35:.63,weight:1};});
   const rows=Array.from({length:q.samples+1},(_,i)=>({u:i/q.samples,fade:convergenceEdgeFade((i+.5)/q.samples,g),frame:{},center:{},edge:{},extentA:{},extentB:{},lines:Array.from({length:count},()=>({})),left:{},right:{}}));rows.strands=strands;this.rows.push(rows);
   const bandSize=q.samples/16;
   for(let i=0;i<16;i++){const start=Math.round(i*bandSize),end=Math.round((i+1)*bandSize),u0=start/q.samples,u1=end/q.samples,color=universeDomains[g].color,band={g,start,end,color,gradient:convergenceEdgeFade(u0,g)<.999||convergenceEdgeFade(u1,g)<.999,inks:Array.from({length:5},(_,k)=>convergenceRGBA(color,convergenceEdgeFade(u0+(u1-u0)*k/4,g)))};this.bands.push(band);for(let f=0;f<count;f++)this.threads.push({kind:'thread',g,f,band,depth:0});}
   const sheetRows=Array.from({length:q.sheets+1},(_,i)=>({u:i/q.sheets,frame:{},left:{},right:{},source:i*q.samples/q.sheets}));this.sheetRows.push(sheetRows);
   for(let i=0;i<q.sheets;i++)this.sheets.push({kind:'sheet',g,a:sheetRows[i],b:sheetRows[i+1],fade:convergenceEdgeFade((i+.5)/q.sheets,g),depth:0});
   for(let i=0;i<q.dust;i++){const n=i*3+g;this.dust.push({kind:'dust',g,index:i,depth:0,world:{},frame:{},point:{},u:n*.61803398875,speed:[.017,.028,.013][g],v:Math.sin(n*2.399)*.94,phase:n*1.37,radius:.65+n%5*.27+(n%13===0?.38:0),lift:.014+(n%5)*.008});}
  }
 }
 render(model,options){
  const start=performance.now();this.setModel(model);
  const {w,h,time,dt,yaw,pitch,roll,zoom,pointer,focus,selected,hovered,domain,matches,reduced}=options;
  this.configure(w,model.nodes.length);const q=this.quality,ctx=this.ctx;
  this.decoration+=(q.decoration-this.decoration)*(reduced?1:1-Math.exp(-Math.max(dt,0)*1.4));
  ctx.clearRect(0,0,w,h);ctx.lineCap='round';ctx.lineJoin='round';const sample=this.sample,cursor=this.cursor;cursor.x=reduced?0:(pointer.x/w-.5)*pointer.force;cursor.y=reduced?0:(pointer.y/h-.5)*pointer.force;
  // Fit the changing 3D ribbon envelope, including width, rather than crop the world.
  const extent=this.extent;extent.length=0;
  for(let g=0;g<3;g++)for(let i=0;i<=q.samples;i++){
   const row=this.rows[g][i],u=row.u;
   convergenceRibbonFrame(g,u,time,q.spread,row.frame,cursor);convergenceRibbonVertex(row.frame,0,row.center);convergenceRibbonVertex(row.frame,1,row.edge);
   row.edge.x-=row.center.x;row.edge.y-=row.center.y;row.edge.z-=row.center.z;
   if(i%6===0){const a=row.extentA,b=row.extentB;a.x=row.center.x+row.edge.x;a.y=row.center.y+row.edge.y;a.z=row.center.z+row.edge.z;b.x=row.center.x-row.edge.x;b.y=row.center.y-row.edge.y;b.z=row.center.z-row.edge.z;extent.push(a,b);}
  }
  const px=(pointer.x/w-.5)*2,py=(pointer.y/h-.5)*2;
  const project=convergenceProjector(w,h,yaw+px*.27*pointer.force,pitch+py*.175*pointer.force,roll,zoom,extent);
  for(let g=0;g<3;g++)for(let i=0;i<=q.samples;i++){
   const row=this.rows[g][i];
   for(let f=0;f<row.lines.length;f++){
    const strand=this.rows[g].strands[f];strand.weight=f<7?1:convergenceSmootherstep((this.decoration-.30-(f-7)*.075)/.28);if(strand.weight<.001)continue;
    const v=this.rows[g].strands[f].v,u=row.u;
    convergenceRibbonVertex(row.frame,v+.045*Math.sin(u*12+f*1.6+time*.22),sample);
    project(sample,row.lines[f]);
   }
   Object.assign(row.left,row.lines[0]);Object.assign(row.right,row.lines.at(-1));
  }
  // The sheet edges are the actual v=-1/+1 surface, independent of filament wobble.
  for(let g=0;g<3;g++)for(const row of this.sheetRows[g]){
   const frame=Number.isInteger(row.source)?this.rows[g][row.source].frame:convergenceRibbonFrame(g,row.u,time,q.spread,row.frame,cursor);
   convergenceRibbonVertex(frame,-1,sample);project(sample,row.left);convergenceRibbonVertex(frame,1,sample);project(sample,row.right);
  }
  const targets=this.targets;targets.length=0;this.settling=false;
  for(const p of model.nodes){
   let state=this.states.get(p.id);if(!state){state={x:0,y:0,z:0,vx:0,vy:0,vz:0,target:{},local:{},contact:{},parameter:{x:0,y:0,z:0,vx:0,vy:0,vz:0},parameterTarget:{},collision:{},alpha:1,glow:0,ready:false};this.states.set(p.id,state);}
   if(p.classified)convergenceProjectCoordinates(p,this.slots.get(p.id),time,state.target);else convergenceProjectTarget(p,this.slots.get(p.id),time,q.spread,state.target,cursor);state.target.pinned=this.held?.id===p.id;
   // Resolve density along the local surface coordinates, never push spheres away in world XYZ.
   const collision=state.collision;collision.x=state.target.u;collision.y=state.target.lane*.12;collision.z=(state.target.carrier+1)*2;collision.pinned=state.target.pinned;targets.push(collision);
  }
  this.collisionChecks=convergenceSeparate(targets,.035,3,this.worldGrid);
  this.screen.length=0;const emphasis=focus?model.nodes.find(p=>p.id===focus):null;
  for(const p of model.nodes){
   const held=this.held?.id===p.id?this.held:null;
   const s=this.states.get(p.id),target=s.target,parameter=s.parameter,pt=s.parameterTarget;
   pt.x=Math.max(.11,Math.min(.89,target.u+Math.max(-.014,Math.min(.014,s.collision.x-target.u))));pt.y=Math.max(-.82,Math.min(.82,target.lane+Math.max(-.14,Math.min(.14,s.collision.y/.12-target.lane))));pt.z=target.height;
   if(!s.ready){parameter.x=pt.x;parameter.y=pt.y;parameter.z=pt.z;s.ready=true;}else if(!held)stepUniverseProjectMotion(parameter,pt,reduced?1:dt*1.7);
   if(p.classified){convergenceSurfaceFrame(target.carrier,parameter.x,parameter.y,time,q.spread,s.local,cursor);convergenceLiftFromRibbon(s.local,parameter.z,s);}else{s.x=target.x;s.y=target.y;s.z=target.z;}
   const point=this.projected.get(p.id);project(s,point);if(!point.contact)point.contact={};project(p.classified?s.local.p:s,point.contact);
   point.matched=matches(p);const desired=point.matched?focus&&focus!==p.id?.31:1:.1;
   const ease=reduced?1:1-Math.exp(-Math.max(dt,0)*4.5);
   s.alpha+=(desired-s.alpha)*ease;point.alpha=s.alpha;
   const highlighted=p.id===hovered||p.id===selected;s.glow+=((highlighted?1:0)-s.glow)*ease;
   if(Math.abs(s.alpha-desired)>.002||Math.abs(s.glow-(highlighted?1:0))>.002)this.settling=true;
   const slot=this.slots.get(p.id);point.glow=s.glow;point.light=slot.light;point.breath=.72+.28*Math.sin(time*slot.speed*.78+slot.seed);
   point.u=parameter.x;point.lane=parameter.y;point.zoffset=point.depth-point.contact.depth;
   point.pinned=Boolean(held);
   if(held){point.x=held.x;point.y=held.y;point.depth=held.depth;point.scale=held.scale;point.u=held.u;point.lane=held.lane;point.zoffset=held.zoffset;Object.assign(point.contact,held.contact);}
   else if(s.returnPose&&!reduced){
    const pose=s.returnPose;if(!s.returnTarget)s.returnTarget={};const target=s.returnTarget;target.x=point.x;target.y=point.y;target.z=point.scale;
    stepUniverseProjectMotion(pose,target,dt*.65);pose.depth+=(point.depth-pose.depth)*(1-Math.exp(-dt*2.925));
    pose.elapsed+=dt;const blend=1-convergenceSmootherstep(pose.elapsed-1);
    point.x+=(pose.x-point.x)*blend;point.y+=(pose.y-point.y)*blend;point.scale+=(pose.z-point.scale)*blend;point.depth+=(pose.depth-point.depth)*blend;
    if(pose.elapsed>=2)s.returnPose=null;else this.settling=true;
   }
   else if(reduced)s.returnPose=null;
   point.r=q.nodeRadius*point.scale*slot.size*(1+s.glow*.31);point.kind='project';point.project=true;this.screen.push(point);
  }
  // Screen-space decluttering is spatially partitioned too; every project keeps its node.
  const gap=Math.max(9,Math.min(16,w/Math.max(15,model.nodes.length*.6)));
  for(const p of this.screen){p.beforeX=p.x;p.beforeY=p.y;}convergenceSeparate(this.screen,gap,2,this.screenGrid);
  for(const p of this.screen){
   if(p.pinned)continue;const dx=p.x-p.beforeX,dy=p.y-p.beforeY,d=Math.hypot(dx,dy),ratio=d>2.5?2.5/d:1,s=this.states.get(p.id);
   if(!s.screenOffset){s.screenOffset={x:0,y:0,z:0,vx:0,vy:0,vz:0};s.screenTarget={};}
   s.screenTarget.x=dx*ratio;s.screenTarget.y=dy*ratio;s.screenTarget.z=0;stepUniverseProjectMotion(s.screenOffset,s.screenTarget,reduced?1:dt*2);
   p.x=Math.max(14,Math.min(w-14,p.beforeX+s.screenOffset.x));p.y=Math.max(20,Math.min(h-30,p.beforeY+s.screenOffset.y));
  }
  for(const p of this.screen)p.surfaceVisibility=p.zoffset<0?.91:1;
  this.commands.length=0;
  for(const sheet of this.sheets){sheet.depth=(sheet.a.left.depth+sheet.a.right.depth+sheet.b.left.depth+sheet.b.right.depth)/4;this.commands.push(sheet);}
  // Moving linear fade gradients shared by strands within a band; radial sprites stay cached.
  for(const band of this.bands){const rows=this.rows[band.g],a=rows[band.start].lines[0],b=rows[band.end].lines[0];band.ink=band.color;if(band.gradient&&Math.hypot(b.x-a.x,b.y-a.y)>.01){const gradient=ctx.createLinearGradient(a.x,a.y,b.x,b.y);for(let k=0;k<=4;k++)gradient.addColorStop(k/4,band.inks[k]);band.ink=gradient;}}
  for(const thread of this.threads){if(this.rows[thread.g].strands[thread.f].weight<.001)continue;const band=thread.band,rows=this.rows[thread.g];let depth=0;for(let i=band.start;i<=band.end;i++)depth+=rows[i].lines[thread.f].depth;thread.depth=depth/(band.end-band.start+1);this.commands.push(thread);}
  for(const dust of this.dust){
   dust.weight=convergenceSmootherstep((this.decoration-dust.index/q.dust+.12)/.22);if(dust.weight<.001)continue;
   const u=(dust.u+time*dust.speed)%1,v=Math.max(-.97,Math.min(.97,dust.v+Math.sin(time*.45+dust.phase)*.10));dust.alpha=convergenceEdgeFade(u,dust.g);if(dust.alpha<.005)continue;
   convergenceSurfaceFrame(dust.g,u,v,time,q.spread,dust.frame,cursor);convergenceLiftFromRibbon(dust.frame,dust.lift+Math.sin(time*.62+dust.phase)*.009,dust.world);project(dust.world,dust.point);dust.depth=dust.point.depth;this.commands.push(dust);
  }
  for(const p of this.screen)if(p.classified&&p.zoffset>.006){const s=this.states.get(p.id);if(!s.contactJob)s.contactJob={kind:'contact'};Object.assign(s.contactJob,{depth:p.contact.depth+.004,point:p});this.commands.push(s.contactJob);}
  this.commands.push(...this.screen);this.commands.sort((a,b)=>a.depth-b.depth);
  for(const command of this.commands){
   if(command.kind==='sheet'){
    const g=command.g,active=domain===universeDomains[g].id||emphasis?.weights?.[g]>0;
    const emphasisAlpha=domain!=='all'?(active?1:.7):focus?.7:1,near=Math.max(0,Math.min(1,(command.depth+1.5)/3));
    ctx.fillStyle=universeDomains[g].color;
     ctx.globalAlpha=(.037+near*.068)*emphasisAlpha*command.fade;
     const a=command.a.left,b=command.a.right,c=command.b.right,d=command.b.left;
     ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.lineTo(c.x,c.y);ctx.lineTo(d.x,d.y);ctx.closePath();ctx.fill();
   }else if(command.kind==='thread'){
    const {g,f,band}=command,rows=this.rows[g],strand=rows.strands[f],active=domain===universeDomains[g].id||emphasis?.weights?.[g]>0;
    const emphasisAlpha=domain!=='all'?(active?1:.7):focus?.7:1,near=Math.max(0,Math.min(1,(command.depth+1.5)/3));
    ctx.strokeStyle=band.ink;ctx.globalAlpha=(.11+near*.25)*strand.alpha*emphasisAlpha*strand.weight;ctx.lineWidth=strand.width*(.65+near*.55);
    ctx.beginPath();for(let i=band.start;i<=band.end;i++){const p=rows[i].lines[f];i===band.start?ctx.moveTo(p.x,p.y):ctx.lineTo(p.x,p.y);}ctx.stroke();
   }else if(command.kind==='dust'){
    const p=command.point,near=Math.max(0,Math.min(1,(command.depth+1.5)/3)),sprite=this.bead(universeDomains[command.g].color),r=command.radius*p.scale*1.48;
    ctx.globalAlpha=(.27+near*.36)*(focus?.7:1)*command.alpha*command.weight;if(sprite?.micro)ctx.drawImage(sprite.micro,p.x-r,p.y-r,r*2,r*2);
   }else if(command.kind==='contact'){
    const p=command.point,sprite=this.bead(p.color),r=p.r*1.55;if(sprite){ctx.globalAlpha=.25*p.alpha;ctx.drawImage(sprite.glow,p.contact.x-r,p.contact.y-r*.53,r*2,r*1.06);}
   }else{
    const p=command,r=p.r,a=p.alpha*p.surfaceVisibility,sprite=this.bead(p.color);
    if(sprite){
     const halo=r*(2.35+p.light*.72+p.breath*.25+p.glow*1.1);
     ctx.globalAlpha=a*Math.min(1,p.light*(.65+p.breath*.5)+p.glow*.64);ctx.drawImage(sprite.glow,p.x-halo,p.y-halo,halo*2,halo*2);
     const radius=r*1.72;ctx.globalAlpha=a;ctx.drawImage(sprite.base,p.x-radius,p.y-radius,radius*2,radius*2);
    }else{ctx.globalAlpha=a;ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,r,0,Math.PI*2);ctx.fill();}
   }
  }
  if(focus){
   const point=this.projected.get(focus);if(point){
    ctx.strokeStyle='#435C7A';ctx.lineWidth=.8;ctx.globalAlpha=.35;ctx.beginPath();
    const slot=this.slots.get(focus),record=model.nodes.find(p=>p.id===focus);
    if(record?.classified)for(let g=0;g<3;g++)if(record.weights[g]>0){
     convergenceRibbon(g,point.u,point.lane,time,q.spread,sample,cursor);const anchor=project(sample);
     ctx.moveTo(point.x,point.y);ctx.quadraticCurveTo((point.x+anchor.x)/2+7,(point.y+anchor.y)/2-8,anchor.x,anchor.y);
    }
    for(const link of (this.focusLinks.get(focus)||[]).slice(0,model.nodes.length>60?8:16)){
     const other=this.projected.get(link.a===focus?link.b:link.a);if(!other?.matched)continue;
     ctx.moveTo(point.x,point.y);ctx.quadraticCurveTo((point.x+other.x)/2,(point.y+other.y)/2-18,other.x,other.y);
    }
    ctx.stroke();
   }
  }
  ctx.globalAlpha=1;ctx.textAlign='center';ctx.font=`${w<600?13:15}px Arial, sans-serif`;
  for(let g=0;g<3;g++){ctx.fillStyle=universeDomains[g].color;ctx.fillText(universeDomains[g].label,w*(g+.5)/3,h-9);}
  const cost=performance.now()-start;this.cost=this.cost*.95+cost*.05;
  // LOD changes decoration only; never omit or replace real project nodes.
  const overBudget=this.cost>10||dt>.028;
  this.slow=overBudget?this.slow+Math.min(dt,.05):Math.max(0,this.slow-dt*.5);
  this.fast=!overBudget&&dt>0&&dt<.022?this.fast+dt:0;
  if(this.slow>2.5&&this.level===1){this.level=.65;this.slow=0;this.fast=0;}
  if(this.fast>12&&this.level<1){this.level=1;this.fast=0;}
  return this.screen;
 }
}
