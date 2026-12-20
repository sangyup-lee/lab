// Living Social Ecosystem: reference geometry, canonical data and the existing lifecycle.
class ResearchAreasUniverse {
 constructor(ctx){
  this.ctx=ctx;this.states=new Map();this.screen=[];this.jobs=[];this.paint=[];this.sprites=new Map();this.cost=0;this.quality=1;this.pressure=0;this.easeQuality=1;this.lookup=new Map();this.mx=this.my=0;
 }
 setData(data){
  this.data=data;this.areas=areaUniverseLayout(data);this.groups=ecosystemGroups;
  this.nodes=this.areas.map(a=>({...a,key:'area:'+a.id,role:'area',areaIds:[a.id],radius:areaUniverseAreaRadius,seed:researchAtlasHash(a.id)}));
  this.topics=areaUniverseTopicSlots(data,this.areas);this.nodes.push(...this.topics);
  this.byId=new Map(this.nodes.map(n=>[n.key,n]));this.byArea=new Map(this.areas.map(a=>[a.id,a]));
  const keep=new Set(this.nodes.map(n=>n.key));for(const key of this.states.keys())if(!keep.has(key))this.states.delete(key);
  for(const n of this.nodes){let state=this.states.get(n.key);if(!state){state={x:0,y:0,z:0,ready:false,dx:0,dy:0,alpha:1,entry:{}};this.states.set(n.key,state);}Object.assign(state.entry,n);}
  // Decorative density is a rendering budget, never an invented research-topic count.
  const old=new Map((this.shell||[]).map(d=>[d.key,d.state]));this.decoration=[];this.shell=[];
  this.groups.forEach((g,k)=>{const count=Math.round(64*(k===2?2.72:1));for(let i=0;i<count;i++){
   const key='dust:'+g.id+':'+i,state=old.get(key)||{alpha:1,entry:{role:'decoration',color:g.color}};
   const dot={...ecosystemParticle(k,i,count),key,state,index:ecosystemSeed(i*11+k*71)};this.shell.push(dot);this.decoration.push(dot);
  }});
  for(const topic of this.topics){const g=topic.g<0?2:topic.g;this.shell.push({...ecosystemParticle(g,topic.seed%100003,100004),g,key:topic.key,topic,state:this.states.get(topic.key),index:0});
   // Reparameterize real topic shell latitude by stable ID, independently of decoration budgets.
   const d=this.shell[this.shell.length-1];if(g===2)d.lat=Math.asin(1-2*((topic.seed%100003)+.5)/100004);
  }
  this.groupDots=this.groups.map((_,g)=>this.shell.filter(d=>d.g===g));
  this.edges=[];const add=(a,b,alpha,width)=>this.edges.push({a,b,alpha,width,segments:Array.from({length:4},()=>({role:'line'}))});
  for(const area of this.areas)area.weights.forEach((weight,g)=>{if(!weight)return;const dots=this.groupDots[g],hash=researchAtlasHash(area.id);for(let k=0;k<(g===2?3:4);k++)add('area:'+area.id,dots[(hash+k*17)%dots.length].key,.085+weight*.12,.65);});
  for(const link of data.links)add('area:'+(link.areaId||link.a),link.kind==='membership'?'topic:'+link.topicId:'area:'+link.b,.22,link.kind==='membership'?.65:1);
 }
 sprite(color){
  if(this.sprites.has(color))return this.sprites.get(color);
  const sprite=document.createElement('canvas');sprite.width=sprite.height=64;const c=sprite.getContext('2d');if(!c)return null;
  const rgb=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16)).join(','),g=c.createRadialGradient(64*.35,64*.29,64*.015,32,32,64*.48);
  g.addColorStop(0,'rgba(246,246,239,.98)');g.addColorStop(.32,'rgba('+rgb+',.65)');g.addColorStop(.57,'rgba('+rgb+',.93)');g.addColorStop(.83,'rgba('+rgb+',.74)');g.addColorStop(1,'rgba('+rgb+',0)');c.fillStyle=g;c.fillRect(0,0,64,64);this.sprites.set(color,sprite);return sprite;
 }
 render({w,h,time,dt,yaw,pitch,zoom,pointer,focus,hovered=null,reduced}){
  const start=performance.now(),ctx=this.ctx,t=reduced?0:time/1.22,k=reduced?1:1-Math.exp(-dt*2.76);
  const px=pointer.force?(pointer.x/w-.5)*pointer.force:0,py=pointer.force?(pointer.y/h-.5)*pointer.force:0;this.mx+=(px-this.mx)*k;this.my+=(py-this.my)*k;
  const project=p=>ecosystemProject(p,w,h,t,this.mx,this.my,yaw,pitch+.12,zoom),domains=this.groups.map((g,i)=>ecosystemGroupPos(g,i,t)),centers=domains.map(project),unit=Math.min(w/4.9,h/4.9)*zoom;
  const active=this.byId.get(focus),parents=new Set(active?.areaIds||[]),activeDomains=new Set();for(const id of parents)for(const domain of this.byArea.get(id)?.domainIds||[])activeDomains.add(domain);
  this.screen.length=this.jobs.length=this.paint.length=0;this.lookup.clear();this.settling=false;
  const ease=reduced?1:1-Math.exp(-dt*6);this.easeQuality+=((w<600?.85:1)*this.quality-this.easeQuality)*(1-Math.exp(-dt*1.2));
  for(const n of this.nodes)if(n.role==='area'){
   const state=this.states.get(n.key),entry=state.entry,target=ecosystemAreaTarget(n,domains,t,n.seed),holding=n.key===hovered;
   // Small, continuous separation is visual layout only; no data relationship is inferred.
   for(const other of this.areas){if(other.id===n.id)continue;const b=this.states.get('area:'+other.id);if(!b.ready)continue;const dx=target.x-b.x,dy=target.y-b.y,dz=target.z-b.z,d=Math.hypot(dx,dy,dz);if(d>1e-5&&d<.32){const push=(.32-d)*.12;target.x+=dx/d*push;target.y+=dy/d*push;target.z+=dz/d*push;}}
   if(!state.ready){Object.assign(state,target);state.ready=true;}else {const follow=reduced?1:1-Math.exp(-dt*3.6);for(const a of ['x','y','z'])state[a]+=(target[a]-state[a])*follow;}
   const p=project(state);let angle=researchAreaHaloAngle(n.id,time,reduced);
   if(holding&&!state.pin&&Number.isFinite(entry.x)){state.pin={x:entry.x/w,y:entry.y/h,depth:entry.depth,scale:entry.scale,angle:entry.angle};state.resumeFrom=null;}
   if(holding&&state.pin){Object.assign(p,{x:state.pin.x*w,y:state.pin.y*h,depth:state.pin.depth,scale:state.pin.scale});angle=state.pin.angle;}
   else {
    if(state.pin){state.resumeFrom={...entry};state.resume=1;state.pin=null;state.returning=true;}
    if(state.resumeFrom){state.resume=reduced?0:state.resume*Math.exp(-dt*3.6);const from=state.resumeFrom;for(const a of ['x','y','depth','scale'])p[a]=from[a]*state.resume+p[a]*(1-state.resume);angle=ecosystemAngleBlend(from.angle,angle,state.resume);this.settling=true;if(state.resume<.001){state.resumeFrom=null;state.returning=false;}}
   }
   const desired=active?(parents.has(n.id)?1:.48):1;state.alpha+=(desired-state.alpha)*ease;
   const hover=n.key===focus?1:0;state.haloHover=(state.haloHover||0)+(hover-(state.haloHover||0))*(reduced?1:1-Math.exp(-dt*5));
   if(Math.abs(state.alpha-desired)>.002||Math.abs(state.haloHover-hover)>.001)this.settling=true;
   Object.assign(entry,p,{angle,r:Math.max(7,unit*.193)*p.scale*(1+.14*state.haloHover),haloHover:state.haloHover,alpha:state.alpha});
   this.screen.push(entry);this.jobs.push(entry);this.lookup.set(entry.key,entry);
  }
  for(const d of this.shell){
   const {g,topic,state}=d,entry=state.entry,weight=topic?1:areaUniverseSmooth((this.easeQuality-d.index+.25)/.25);if(weight<.002)continue;
   const world=ecosystemParticlePoint(d,domains[g],t),p=project(world),related=!active||(topic?topic.areaIds.some(id=>parents.has(id)):activeDomains.has(this.groups[g].id));
   const desired=related?1:.32;state.alpha+=(desired-state.alpha)*ease;if(Math.abs(state.alpha-desired)>.002)this.settling=true;
   const depth=Math.max(0,Math.min(1,(p.depth+2.1)/4.2));
   Object.assign(entry,p,{key:d.key,g,worldX:world.x,worldY:world.y,worldZ:world.z,r:Math.max(g===2?.9:1.05,unit*d.r*p.scale)*(g===2?1.52:1.4)*(topic?.key===focus?1.2:1),alpha:state.alpha*(g===2?.22+.64*depth:.68+.27*depth)*weight});
   this.jobs.push(entry);this.lookup.set(d.key,entry);if(topic)this.screen.push(entry);
  }
  ctx.clearRect(0,0,w,h);this.jobs.sort((a,b)=>a.depth-b.depth);this.paint.push(...this.jobs);
  // Split links into cached depth-sorted spans, so front shell particles occlude them too.
  for(const edge of this.edges){const a=this.lookup.get(edge.a),b=this.lookup.get(edge.b);if(!a||!b)continue;
   const related=!active||a.key===focus||b.key===focus||a.areaIds?.some(id=>parents.has(id));
   for(let j=0;j<4;j++){const span=edge.segments[j],u=j/4,v=(j+1)/4;Object.assign(span,{x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u,x2:a.x+(b.x-a.x)*v,y2:a.y+(b.y-a.y)*v,depth:a.depth+(b.depth-a.depth)*(u+v)/2,alpha:edge.alpha*(related?1:.25),width:edge.width});this.paint.push(span);}
  }
  this.paint.sort((a,b)=>a.depth-b.depth);
  if(!this.halo)this.halo=createResearchAreaHaloSprites(()=>document.createElement('canvas'),128);
  for(const p of this.paint){
   if(p.role==='line'){ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x2,p.y2);ctx.strokeStyle='#435C7A';ctx.lineWidth=p.width;ctx.globalAlpha=p.alpha;ctx.stroke();continue;}
   if(p.role==='area'){if(this.halo)drawResearchAreaHalo(ctx,this.halo,p,p.angle);continue;}
   ctx.globalAlpha=p.alpha;const sprite=this.sprite(p.color),r=p.r;if(sprite)ctx.drawImage(sprite,p.x-r,p.y-r,r*2,r*2);
   if(p.key===focus){ctx.strokeStyle=p.color;ctx.lineWidth=1;ctx.beginPath();ctx.arc(p.x,p.y,p.r+3,0,Math.PI*2);ctx.stroke();}
  }
  ctx.textAlign='center';ctx.font=`${w<500?14:16}px Arial, sans-serif`;ctx.globalAlpha=1;
  this.groups.forEach((g,i)=>{ctx.fillStyle=g.color;const p=centers[i];ctx.fillText(g.label,i===2?w*.5:p.x,i===2?Math.max(16,h*.5-unit*2.15-6):Math.max(16,p.y-g.size*unit*.94-10));});
  this.cost=this.cost*.95+(performance.now()-start)*.05;this.pressure=this.cost>10||dt>.028?this.pressure+Math.min(dt,.05):Math.max(0,this.pressure-dt*.5);if(this.pressure>3)this.quality=.8;
  return this.screen;
 }
 dispose(){this.states.clear();for(const sprite of this.sprites.values())sprite.width=sprite.height=0;this.sprites.clear();if(this.halo){for(const sprite of Object.values(this.halo))sprite.width=sprite.height=0;this.halo=null;}this.jobs.length=this.screen.length=this.decoration.length=this.shell.length=this.paint.length=0;this.lookup.clear();this.edges.length=0;this.byId.clear();this.byArea.clear();this.nodes.length=this.topics.length=this.areas.length=0;this.data=null;}
 reset(){this.mx=this.my=0;for(const s of this.states.values()){s.ready=false;s.pin=null;s.resumeFrom=null;s.returning=false;s.haloHover=0;}}
}

let disposeResearchAreasUniverse=()=>{};
function mountResearchAreasUniverse(){
 disposeResearchAreasUniverse();const root=document.getElementById('research-areas-universe');if(!root)return;
 const canvas=root.querySelector('canvas'),ctx=canvas.getContext('2d');if(!ctx)return;
 const renderer=new ResearchAreasUniverse(ctx),tooltip=root.querySelector('.universe-tooltip'),button=root.querySelector('button'),live=root.querySelector('[aria-live]'),mq=matchMedia('(prefers-reduced-motion: reduce)'),cleanups=[];
 let data=researchAreaUniverseData(researchData,researchUniverseMapping),revision=JSON.stringify(data),w=900,h=400,raf=0,last=null,t=0,visible=true,disposed=false,paused=mq.matches,drag=null,tap=null,hovered=null,selected=null,yaw=0,pitch=-.12,zoom=1,screen=[],request=null,tipDirty=true,tipWidth=250,tipHeight=50,resolution=1;
 const pointer={x:0,y:0,tx:0,ty:0,force:0,target:0},listen=(el,k,fn,options)=>{el.addEventListener(k,fn,options);cleanups.push(()=>el.removeEventListener(k,fn,options));};renderer.setData(data);
 const pending=()=>!mq.matches&&(renderer.settling||Math.abs(pointer.force-pointer.target)>.002||pointer.target>0&&Math.hypot(pointer.x-pointer.tx,pointer.y-pointer.ty)>.2);
 function draw(dt=0){
  screen=renderer.render({w,h,time:t,dt,yaw,pitch,zoom,pointer,focus:hovered||selected,hovered,reduced:mq.matches});root.dataset.ready='true';canvas.dataset.areaCount=String(data.areas.length);canvas.dataset.domainCount='3';canvas.dataset.topicCount=String(data.topics.length);
  const p=screen.find(p=>p.key===hovered);tooltip.hidden=!p;if(p){const title=p.role==='topic'?p.title+' — '+p.areaIds.map(id=>renderer.byArea.get(id)?.title).filter(Boolean).join(', '):p.title;if(tooltip.textContent!==title){tooltip.textContent=title;tipDirty=true;}if(tipDirty){tipWidth=tooltip.offsetWidth||250;tipHeight=tooltip.offsetHeight||50;tipDirty=false;}tooltip.style.left=Math.max(4,Math.min(w-tipWidth-4,p.x+15))+'px';tooltip.style.top=Math.max(4,Math.min(h-tipHeight-4,p.y-tipHeight-15))+'px';}
 }
 function schedule(){if(!raf&&!disposed&&visible&&!document.hidden&&(!paused||pending()))raf=requestAnimationFrame(frame);}
 function frame(now){raf=0;if(disposed||!visible||document.hidden)return;const dt=last===null?1/60:Math.min(.05,(now-last)/1000);last=now;if(!paused&&!drag)t+=dt*1.22;
  const k=1-Math.exp(-dt*2.4),f=1-Math.exp(-dt*(pointer.target<pointer.force?1.6:2.8));pointer.x+=(pointer.tx-pointer.x)*k;pointer.y+=(pointer.ty-pointer.y)*k;pointer.force+=(pointer.target-pointer.force)*f;draw(dt);if(resolution!==renderer.quality)resize();schedule();if(!raf)last=null;
 }
 function stop(){cancelAnimationFrame(raf);raf=0;last=null;}
 function controls(){button.textContent=paused?'Play':'Pause';button.setAttribute('aria-pressed',String(paused));}
 function resize(){tipDirty=true;resolution=renderer.quality;const r=canvas.getBoundingClientRect();w=r.width;h=r.height;const d=Math.min(devicePixelRatio||1,w<600?1.25:1.5)*(renderer.quality<1?.8:1);canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0);draw();schedule();}
 const position=e=>{const r=canvas.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top};};
 function hit(e){const p=position(e),held=screen.find(n=>n.role==='area'&&n.key===hovered);if(e.pointerType!=='touch'&&held&&Math.hypot(p.x-held.x,p.y-held.y)<Math.max(12,held.r+8))return held;let found=null,best=Infinity;for(const n of screen){const d=Math.hypot(p.x-n.x,p.y-n.y),reach=Math.max(e.pointerType==='touch'?18:12,n.r+8);if(d<reach&&d/reach<best){best=d/reach;found=n;}}return found;}
 function choose(n){
  if(!n)return;selected=n.key;live.textContent=n.title;const area=document.getElementById(n.role==='area'?n.id:n.areaIds[0]);if(!area)return;
  const topic=n.role==='topic'?[...area.querySelectorAll('.research-topics li')].find(el=>el.textContent.trim()===n.title):null,target=topic||area;target.classList.remove('research-universe-focus');void target.offsetWidth;target.classList.add('research-universe-focus');target.addEventListener('animationend',()=>target.classList.remove('research-universe-focus'),{once:true});area.scrollIntoView({behavior:mq.matches?'auto':'smooth',block:'start'});area.focus({preventScroll:true});draw();
 }
 function release(){if(drag&&canvas.hasPointerCapture?.(drag.id))canvas.releasePointerCapture(drag.id);drag=null;tap=null;canvas.classList.remove('is-dragging');}
 listen(canvas,'pointerdown',e=>{if(e.pointerType==='touch'){tap={id:e.pointerId,...position(e),moved:false};return;}if(e.button!==0)return;drag={id:e.pointerId,...position(e),start:position(e),moved:false};pointer.target=0;canvas.setPointerCapture?.(e.pointerId);canvas.classList.add('is-dragging');});
 listen(canvas,'pointermove',e=>{const p=position(e);if(tap?.id===e.pointerId){if(Math.hypot(p.x-tap.x,p.y-tap.y)>8)tap.moved=true;return;}if(drag){if(e.pointerId!==drag.id)return;yaw+=(p.x-drag.x)*.007;pitch=Math.max(-1.15,Math.min(1.15,pitch-(p.y-drag.y)*.006));if(Math.hypot(p.x-drag.start.x,p.y-drag.start.y)>5)drag.moved=true;drag.x=p.x;drag.y=p.y;hovered=null;draw();return;}
  const n=hit(e);hovered=n?.key||null;canvas.dataset.hover=String(Boolean(n));if(!mq.matches&&e.pointerType!=='touch'){if(pointer.target===0&&pointer.force<.01){pointer.x=p.x;pointer.y=p.y;}pointer.tx=p.x;pointer.ty=p.y;pointer.target=1;}draw();schedule();
 });
 listen(canvas,'pointerup',e=>{const valid=tap?.id===e.pointerId&&!tap.moved||drag?.id===e.pointerId&&!drag.moved;const node=valid?hit(e):null;release();choose(node);});
 for(const name of ['pointercancel','lostpointercapture'])listen(canvas,name,release);
 listen(canvas,'pointerleave',()=>{if(drag)return;hovered=null;pointer.target=0;canvas.dataset.hover='false';tooltip.hidden=true;draw();schedule();});
 listen(canvas,'wheel',e=>{if(!e.altKey)return;e.preventDefault();zoom=Math.max(.65,Math.min(1.65,zoom*Math.exp(-e.deltaY*.001)));draw();},{passive:false});
 listen(canvas,'keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','[',']','Enter','Escape','Home',' ','+','=','-'].includes(e.key))return;e.preventDefault();
  if(e.key==='['||e.key===']'){const i=renderer.nodes.findIndex(n=>n.key===(hovered||selected)),n=renderer.nodes[(i+(e.key===']'?1:-1)+renderer.nodes.length)%renderer.nodes.length];hovered=n?.key||null;live.textContent=n?.title||'';}
  if(e.key==='Enter')choose(screen.find(n=>n.key===(hovered||selected)));if(e.key==='Escape'){hovered=selected=null;pointer.target=0;}
  if(e.key==='ArrowLeft')yaw-=.12;if(e.key==='ArrowRight')yaw+=.12;if(e.key==='ArrowUp')pitch=Math.min(1.15,pitch+.12);if(e.key==='ArrowDown')pitch=Math.max(-1.15,pitch-.12);
  if(e.key==='Home'){yaw=0;pitch=-.12;zoom=1;t=0;hovered=selected=null;pointer.force=pointer.target=0;renderer.reset();}if(['+','='].includes(e.key))zoom=Math.min(1.65,zoom*1.12);if(e.key==='-')zoom=Math.max(.65,zoom/1.12);
  if(e.key===' '){paused=!paused;stop();controls();}draw();schedule();
 });
 listen(button,'click',()=>{paused=!paused;stop();controls();draw();schedule();});
 listen(canvas,'blur',()=>{hovered=null;tooltip.hidden=true;pointer.target=0;draw();schedule();});
 listen(document,'visibilitychange',()=>{stop();release();pointer.force=pointer.target=0;schedule();});
 listen(mq,'change',()=>{paused=mq.matches;pointer.force=pointer.target=0;stop();release();controls();draw();schedule();});
 async function refresh(){
  if(disposed||!visible||document.hidden||request)return;request=new AbortController();try{const response=await fetch('./research-area-universe.json',{cache:'no-store',signal:request.signal});if(!response.ok)return;const next=await response.json();if(!Array.isArray(next.areas)||!Array.isArray(next.topics)||!Array.isArray(next.links))return;const signature=JSON.stringify(next);if(signature!==revision&&!disposed){revision=signature;data=next;renderer.setData(data);if(!renderer.nodes.some(n=>n.key===hovered))hovered=null;if(!renderer.nodes.some(n=>n.key===selected))selected=null;draw();schedule();}}catch{}finally{request=null;}
 }
 const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;stop();if(!visible){release();pointer.force=pointer.target=0;}else{draw();schedule();refresh();}});io.observe(root);
 const ro=new ResizeObserver(resize);ro.observe(canvas);const poll=setInterval(refresh,30000);controls();resize();refresh();
 disposeResearchAreasUniverse=()=>{disposed=true;stop();release();request?.abort();clearInterval(poll);io.disconnect();ro.disconnect();cleanups.forEach(fn=>fn());renderer.dispose();};
}
