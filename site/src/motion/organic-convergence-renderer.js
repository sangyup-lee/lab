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
 gc.fillStyle=halo;gc.fillRect(0,0,128,128);return {base,glow};
}
// Canvas 2.5D: shared ribbon samples, depth-sorted translucent strips and cached sprites.
class OrganicResearchConvergence {
 constructor(ctx,bead){this.ctx=ctx;this.bead=bead;this.states=new Map();this.slots=new Map();this.rows=[];this.bands=[];this.dust=[];this.screen=[];this.commands=[];this.model=null;this.level=1;this.cost=0;this.slow=0;this.projected=new Map();}
 setModel(model){
  if(this.model===model)return;this.model=model;
  this.slots=new Map(convergenceLayout(model).map(p=>[p.id,p]));
  const ids=new Set(model.nodes.map(p=>p.id));for(const id of this.states.keys())if(!ids.has(id))this.states.delete(id);
  this.focusLinks=new Map(model.nodes.map(p=>[p.id,[]]));
  for(const link of model.links){this.focusLinks.get(link.a)?.push(link);this.focusLinks.get(link.b)?.push(link);}
  for(const p of model.nodes){if(!this.projected.has(p.id))this.projected.set(p.id,{});Object.assign(this.projected.get(p.id),p);}
  for(const id of this.projected.keys())if(!ids.has(id))this.projected.delete(id);
 }
 reset(){this.states.clear();}
 dispose(){this.states.clear();this.projected.clear();this.slots.clear();this.rows.length=this.bands.length=this.dust.length=this.commands.length=0;this.model=null;}
 configure(w,count){
  const q=convergenceQuality(w,count,this.level),key=[q.samples,q.filaments,q.dust].join(':');this.quality=q;
  if(key===this.key)return;this.key=key;this.rows=[];this.bands=[];this.dust=[];
  for(let g=0;g<3;g++){
   const count=Math.min(q.filaments,convergenceStrands[g].length);
   const rows=Array.from({length:q.samples+1},()=>({center:{},edge:{},lines:Array.from({length:count},()=>({})),left:{},right:{}}));this.rows.push(rows);
   const bandSize=q.samples/16;
   for(let i=0;i<16;i++)this.bands.push({kind:'ribbon',g,start:Math.round(i*bandSize),end:Math.round((i+1)*bandSize),depth:0});
   for(let i=0;i<q.dust;i++)this.dust.push({kind:'dust',g,index:i,depth:0,world:{},point:{}});
  }
 }
 render(model,options){
  const start=performance.now();this.setModel(model);
  const {w,h,time,dt,yaw,pitch,roll,zoom,pointer,focus,selected,hovered,domain,matches,reduced}=options;
  this.configure(w,model.nodes.length);const q=this.quality,ctx=this.ctx;
  ctx.clearRect(0,0,w,h);ctx.lineCap='round';ctx.lineJoin='round';const sample={},cursor={x:reduced?0:(pointer.x/w-.5)*pointer.force,y:reduced?0:(pointer.y/h-.5)*pointer.force};
  // Fit the changing 3D ribbon envelope, including width, rather than crop the world.
  const extent=[];
  for(let g=0;g<3;g++)for(let i=0;i<=q.samples;i++){
   const row=this.rows[g][i],u=i/q.samples;
   convergenceRibbon(g,u,0,time,q.spread,row.center,cursor);convergenceRibbon(g,u,1,time,q.spread,row.edge,cursor);
   row.edge.x-=row.center.x;row.edge.y-=row.center.y;row.edge.z-=row.center.z;
   if(i%6===0){extent.push({x:row.center.x+row.edge.x,y:row.center.y+row.edge.y,z:row.center.z+row.edge.z},{x:row.center.x-row.edge.x,y:row.center.y-row.edge.y,z:row.center.z-row.edge.z});}
  }
  const px=(pointer.x/w-.5)*2,py=(pointer.y/h-.5)*2;
  const project=convergenceProjector(w,h,yaw+px*.27*pointer.force,pitch+py*.175*pointer.force,roll,zoom,extent);
  for(let g=0;g<3;g++)for(let i=0;i<=q.samples;i++){
   const row=this.rows[g][i];
   for(let f=0;f<row.lines.length;f++){
    const profile=convergenceStrands[g],position=f/(row.lines.length-1)*(profile.length-1),low=Math.floor(position),fraction=position-low;
    const v=profile[low]+((profile[low+1]??profile[low])-profile[low])*fraction,u=i/q.samples;
    convergenceRibbon(g,u,v+.045*Math.sin(u*12+f*1.6+time*.22),time,q.spread,sample,cursor);
    project(sample,row.lines[f]);
   }
   Object.assign(row.left,row.lines[0]);Object.assign(row.right,row.lines.at(-1));
  }
  const targets=[];this.settling=false;
  for(const p of model.nodes){
   let state=this.states.get(p.id);if(!state){state={x:0,y:0,z:0,vx:0,vy:0,vz:0,target:{},alpha:1,glow:0,ready:false};this.states.set(p.id,state);}
   convergenceProjectTarget(p,this.slots.get(p.id),time,q.spread,state.target,cursor);targets.push(state.target);
  }
  this.collisionChecks=convergenceSeparate(targets,.105+Math.max(0,model.nodes.length-40)*.0003);
  this.screen.length=0;const emphasis=focus?model.nodes.find(p=>p.id===focus):null;
  for(const p of model.nodes){
   const s=this.states.get(p.id);if(!s.ready){Object.assign(s,s.target);s.ready=true;}else stepUniverseProjectMotion(s,s.target,dt*1.7);
   const point=this.projected.get(p.id);project(s,point);
   point.matched=matches(p);const desired=point.matched?focus&&focus!==p.id?.31:1:.1;
   const ease=reduced?1:1-Math.exp(-Math.max(dt,0)*4.5);
   s.alpha+=(desired-s.alpha)*ease;point.alpha=s.alpha;
   const highlighted=p.id===hovered||p.id===selected;s.glow+=((highlighted?1:0)-s.glow)*ease;
   if(Math.abs(s.alpha-desired)>.002||Math.abs(s.glow-(highlighted?1:0))>.002)this.settling=true;
   const slot=this.slots.get(p.id);point.glow=s.glow;point.light=slot.light;point.breath=.72+.28*Math.sin(time*slot.speed*.78+slot.seed);
   point.u=s.target.u;point.lane=s.target.lane;point.zoffset=s.target.zoffset;
   point.r=q.nodeRadius*point.scale*slot.size*(1+s.glow*.31);point.kind='project';point.project=true;this.screen.push(point);
  }
  // Screen-space decluttering is spatially partitioned too; every project keeps its node.
  const gap=Math.max(15,Math.min(24,w/Math.max(15,model.nodes.length*.45)));
  const before=this.screen.map(p=>({x:p.x,y:p.y}));convergenceSeparate(this.screen,gap,2);
  this.screen.forEach((p,i)=>{const dx=p.x-before[i].x,dy=p.y-before[i].y,d=Math.hypot(dx,dy),limit=28;if(d>limit){p.x=before[i].x+dx/d*limit;p.y=before[i].y+dy/d*limit;}p.x=Math.max(14,Math.min(w-14,p.x));p.y=Math.max(20,Math.min(h-30,p.y));});
  for(const p of this.screen)p.surfaceVisibility=p.zoffset<0?.86:1;
  this.commands.length=0;
  for(const band of this.bands){const a=this.rows[band.g][band.start].left,b=this.rows[band.g][band.end].right;band.depth=(a.depth+b.depth)/2;this.commands.push(band);}
  for(const dust of this.dust){
   const i=dust.index*3+dust.g,u=(i*.61803398875+time*[.017,.028,.013][dust.g])%1,v=Math.sin(i*2.399)*.94+Math.sin(time*.45+i*1.37)*.17;
   convergenceRibbon(dust.g,u,v,time,q.spread,dust.world,cursor);project(dust.world,dust.point);dust.depth=dust.point.depth;dust.alpha=convergenceEdgeFade(u,dust.g);dust.radius=.5+i%5*.24;this.commands.push(dust);
  }
  this.commands.push(...this.screen);this.commands.sort((a,b)=>a.depth-b.depth);
  for(const command of this.commands){
   if(command.kind==='ribbon'){
    const g=command.g,rows=this.rows[g],active=domain===universeDomains[g].id||emphasis?.weights?.[g]>0;
    const emphasisAlpha=domain!=='all'?(active?1:.7):focus?.7:1,near=Math.max(0,Math.min(1,(command.depth+1.5)/3));
    ctx.fillStyle=universeDomains[g].color;
    for(let i=command.start;i<command.end;i++){
     ctx.globalAlpha=(.037+near*.068)*emphasisAlpha*convergenceEdgeFade((i+.5)/q.samples,g);
     const a=rows[i].left,b=rows[i].right,c=rows[i+1].right,d=rows[i+1].left;
     ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.lineTo(c.x,c.y);ctx.lineTo(d.x,d.y);ctx.closePath();ctx.fill();
    }
    // Share one moving gradient across a depth band; no per-filament gradient allocation.
    const u0=command.start/q.samples,u1=command.end/q.samples,color=universeDomains[g].color;
    const a=rows[command.start].left,b=rows[command.end].left;
    let ink=color;if((convergenceEdgeFade(u0,g)<.999||convergenceEdgeFade(u1,g)<.999)&&Math.hypot(b.x-a.x,b.y-a.y)>.01){
     ink=ctx.createLinearGradient(a.x,a.y,b.x,b.y);for(let k=0;k<=4;k++)ink.addColorStop(k/4,convergenceRGBA(color,convergenceEdgeFade(u0+(u1-u0)*k/4,g)));
    }
    ctx.strokeStyle=ink;
    for(let f=0;f<rows[0].lines.length;f++){
     const profile=convergenceStrands[g],index=f/(rows[0].lines.length-1)*(profile.length-1),low=Math.floor(index),v=profile[low]+((profile[low+1]??profile[low])-profile[low])*(index-low);
     ctx.globalAlpha=(.11+near*.25)*(1-Math.abs(v)*.23)*emphasisAlpha;ctx.lineWidth=(f%4===0?1.35:.63)*(.65+near*.55);
     ctx.beginPath();for(let i=command.start;i<=command.end;i++){const p=rows[i].lines[f];i===command.start?ctx.moveTo(p.x,p.y):ctx.lineTo(p.x,p.y);}ctx.stroke();
    }
   }else if(command.kind==='dust'){
    const p=command.point,near=Math.max(0,Math.min(1,(command.depth+1.5)/3));ctx.globalAlpha=(.16+near*.58)*(focus?.7:1)*command.alpha;ctx.fillStyle=universeDomains[command.g].color;ctx.beginPath();ctx.arc(p.x,p.y,command.radius*p.scale,0,Math.PI*2);ctx.fill();
   }else{
    const p=command,r=p.r,a=p.alpha*p.surfaceVisibility,sprite=this.bead(p.color);
    if(sprite){
     const halo=r*(2.5+p.light*.8+p.breath*.25+p.glow*1.1);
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
  if(this.slow>2.5&&this.level===1){this.level=.65;this.slow=0;}
  return this.screen;
 }
}
