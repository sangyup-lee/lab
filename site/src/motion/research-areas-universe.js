// Research Universe 18689b0 renderer restored around three fixed H–A–S domains.
// Geometry functions are an identifier-only copy in research-universe-legacy.mjs.
class ResearchAreasUniverse {
 constructor(ctx){
  this.ctx=ctx;this.states=new Map();this.screen=[];this.jobs=[];this.sprites=new Map();this.sample={};this.cost=0;this.quality=1;this.pressure=0;this.easeQuality=1;
  // Original random-axis ranges, fixed seeds for reproducible comparison/reset.
  this.axes=[{speed:.075,phase:0},{speed:-.055,phase:2.094},{speed:.035,phase:4.188}];
 }
 setData(data){
  this.data=data;this.lastFocus=undefined;this.areas=areaUniverseLayout(data);this.groups=areaLegacyDomains;
  this.nodes=this.areas.map(a=>({...a,key:'area:'+a.id,role:'area',areaIds:[a.id],radius:areaUniverseAreaRadius}));
  this.topics=areaUniverseTopicSlots(data,this.areas);this.nodes.push(...this.topics);
  this.byId=new Map(this.nodes.map(n=>[n.key,n]));this.byArea=new Map(this.areas.map(a=>[a.id,a]));
  const keep=new Set(this.nodes.map(n=>n.key));for(const key of this.states.keys())if(!keep.has(key))this.states.delete(key);
  for(const n of this.nodes){let s=this.states.get(n.key);if(!s){s={x:0,y:0,z:0,vx:0,vy:0,vz:0,ready:false,dx:0,dy:0,alpha:1,entry:{}};this.states.set(n.key,s);}Object.assign(s.entry,n);}
  const slots=new Map(this.topics.filter(t=>t.g>=0).map(t=>[t.g+':'+t.slot,t]));
  this.decoration=[];this.shell=[];
  for(let g=0;g<3;g++)for(let i=0;i<125;i++){
   const topic=slots.get(g+':'+i),state=topic?this.states.get(topic.key):{dx:0,dy:0,alpha:1,entry:{role:'decoration',color:areaLegacyDomains[g].color}};
   const dot={g,i,count:Math.max(125,...this.topics.filter(t=>t.g===g).map(t=>t.slot+1)),topic,state};this.shell.push(dot);if(!topic)this.decoration.push(dot);
  }
  for(const t of this.topics)if(t.g<0||t.slot>=125)this.shell.push({g:t.g,i:t.slot,count:Math.max(125,t.slot+1),topic:t,state:this.states.get(t.key)});
 }
 sprite(color){
  if(this.sprites.has(color))return this.sprites.get(color);
  const sprite=document.createElement('canvas');sprite.width=sprite.height=64;const c=sprite.getContext('2d');if(!c)return null;
  const rgb=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16)),tone=light=>'rgb('+rgb.map(n=>Math.round(light>0?n+(250-n)*light:n*(1+light))).join(',')+')';
  const g=c.createRadialGradient(23,21,2,32,32,31);g.addColorStop(0,tone(.68));g.addColorStop(.32,tone(.22));g.addColorStop(.64,color);g.addColorStop(1,tone(-.36));
  c.fillStyle=g;c.beginPath();c.arc(32,32,31,0,Math.PI*2);c.fill();this.sprites.set(color,sprite);return sprite;
 }
 render({w,h,time,dt,yaw,pitch,zoom,pointer,focus,hovered=null,reduced}){
  const start=performance.now(),ctx=this.ctx,rotation=areaLegacyAutoRotation(time,this.axes),turn=yaw+rotation[0],tilt=pitch+rotation[1],roll=rotation[2];
  const referenceHeight=areaLegacyReferenceHeight(typeof window==='undefined'?w:window.innerWidth),domains=areaLegacyDomainPositions(time,this.axes.map(a=>a.phase));
  const verticalOffset=areaLegacyViewportOffset(domains,w,h,referenceHeight,turn,tilt,zoom,roll);
  // Desktop uses the original camera unchanged. Uniform fitting only prevents clipping in a short mobile hero.
  const mobileFit=w<600?Math.min(1,(h-18)/Math.min(w*.41,referenceHeight*.39)/1.65):1;
  const project=p=>{const q=projectAreaLegacyViewport(p,w,h,referenceHeight,turn,tilt,zoom,roll);q.y+=verticalOffset;q.x=w/2+(q.x-w/2)*mobileFit;q.y=h/2+(q.y-h/2)*mobileFit;return q;};
  const centers=domains.map(project),active=this.byId.get(focus),parents=new Set(active?.areaIds||[]),activeDomains=new Set();
  for(const id of parents)for(const d of this.byArea.get(id)?.domainIds||[])activeDomains.add(d);
  this.screen.length=this.jobs.length=0;this.settling=false;
  const ease=reduced?1:1-Math.exp(-dt*6),lookup=new Map();
  this.easeQuality+=((w<600?.85:1)*this.quality-this.easeQuality)*(1-Math.exp(-dt*1.2));
  const displace=(p,s,g)=>{
   const dx=p.x-pointer.x,dy=p.y-pointer.y,distance=Math.hypot(dx,dy),reach=w<500?130:175;
   const push=reduced?0:65*Math.pow(Math.max(0,1-distance/reach),1.5)*pointer.force*Math.min(1.4,p.scale),angle=distance>.01?Math.atan2(dy,dx):g*2.094;
   const tx=Math.cos(angle)*push,ty=Math.sin(angle)*push,returning=Math.hypot(tx,ty)<Math.hypot(s.dx,s.dy),k=reduced?1:1-Math.exp(-dt*(returning?1.5:3));
   s.dx+=(tx-s.dx)*k;s.dy+=(ty-s.dy)*k;if(Math.hypot(tx-s.dx,ty-s.dy)>.06)this.settling=true;p.x+=s.dx;p.y+=s.dy;
  };
  for(const n of this.nodes)if(n.role==='area'){
   const s=this.states.get(n.key),target=areaLegacyProjectTarget(n,domains,time);
   const holding=n.key===hovered,entry=s.entry;
   if(holding&&!s.pin&&Number.isFinite(entry.x)){s.pin={x:entry.x/w,y:entry.y/h,depth:entry.depth,scale:entry.scale};s.vx=s.vy=s.vz=0;}
   if(!s.ready){Object.assign(s,target);s.ready=true;}else if(!holding)stepAreaLegacyProjectMotion(s,target,reduced?0:dt);
   const p=project(s);
   if(holding&&s.pin){Object.assign(p,{x:s.pin.x*w,y:s.pin.y*h,depth:s.pin.depth,scale:s.pin.scale});s.returning=false;}
   else {
    if(s.pin){s.pin=null;s.returning=true;}
    if(s.returning){const k=reduced?1:1-Math.exp(-dt*3);for(const axis of ['x','y','depth','scale'])p[axis]=entry[axis]+(p[axis]-entry[axis])*k;if(Math.hypot(p.x-entry.x,p.y-entry.y)>.01)this.settling=true;else if(dt>0)s.returning=false;}
   }
   const desired=active?(parents.has(n.id)?1:.16):1;s.alpha+=(desired-s.alpha)*ease;if(Math.abs(s.alpha-desired)>.002)this.settling=true;
   const haloTarget=n.key===focus?1:0;s.haloHover=(s.haloHover||0)+(haloTarget-(s.haloHover||0))*(reduced?1:1-Math.exp(-dt*8));if(Math.abs(s.haloHover-haloTarget)>.001)this.settling=true;
   Object.assign(entry,p,{r:n.radius*p.scale*mobileFit*(1+.3*s.haloHover),haloHover:s.haloHover,alpha:s.alpha*Math.max(.35,Math.min(1,.8+p.depth*.55))});
   this.screen.push(entry);this.jobs.push(entry);lookup.set(entry.key,entry);
  }
  for(const dot of this.shell){
   const {g,i,count,topic,state}=dot,entry=state.entry;
   const weight=topic?1:areaUniverseSmooth((this.easeQuality-i/125+.1)/.2);if(weight<.002)continue;
   let p;if(g>=0){const d=domains[g],local=areaUniverseShell(i,count,time,this.sample);p=project({x:d.x+local.x,y:d.y+local.y,z:d.z+local.z});}
   else {const area=this.byArea.get(topic.areaIds[0]);p=project(areaLegacyProjectTarget(area,domains,time));p.x+=Math.sin(i*2.399)*18;p.y+=Math.cos(i*2.399)*18;}
   displace(p,state,g);
   const related=!active||(topic?topic.areaIds.some(id=>parents.has(id)):activeDomains.has(domains[g]?.id)),desired=related?1:.25;
   state.alpha+=(desired-state.alpha)*ease;if(Math.abs(state.alpha-desired)>.002)this.settling=true;
   Object.assign(entry,p,{r:(.78+3.32*Math.pow(.5+.5*Math.sin(i*1.71+Math.max(0,g)*.83),2.5))*Math.pow(p.scale,1.5)*mobileFit*(topic?.key===focus?1.3:1),alpha:Math.max(.30,Math.min(.95,.63+p.depth*.55))*state.alpha*weight});
   this.jobs.push(entry);if(topic){this.screen.push(entry);lookup.set(topic.key,entry);}
  }
  ctx.clearRect(0,0,w,h);
  const line=(a,b,alpha,width=1)=>{const scale=(a.scale+b.scale)/2;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.strokeStyle='#435C7A';ctx.globalAlpha=Math.min(1,alpha*scale);ctx.lineWidth=width*scale*mobileFit;ctx.stroke();};
  for(const a of this.areas){const p=lookup.get('area:'+a.id);a.weights.forEach((weight,i)=>{if(weight>0)line(p,centers[i],active&&!parents.has(a.id)?.04:.12+weight*.32,.5+weight*1.3);});}
  for(const l of this.data.links){const a=lookup.get('area:'+(l.areaId||l.a)),b=lookup.get(l.kind==='membership'?'topic:'+l.topicId:'area:'+l.b);if(a&&b)line(a,b,active?(a.key===focus||b.key===focus||parents.has(l.areaId)?.47:.055):.22,l.kind==='membership'?.65:1);}
  this.jobs.sort((a,b)=>a.depth-b.depth);
  for(const p of this.jobs){
   if(p.role==='area'){
    if(!this.halo)this.halo=createResearchAreaHaloSprites(()=>document.createElement('canvas'),128);
    if(this.halo)drawResearchAreaHalo(ctx,this.halo,p,researchAreaHaloAngle(p.id,time,reduced));
    continue;
   }
   ctx.globalAlpha=p.alpha;const sprite=this.sprite(p.color),r=p.r*32/31;if(sprite)ctx.drawImage(sprite,p.x-r,p.y-r,r*2,r*2);
   if(p.key===focus){ctx.strokeStyle=p.color;ctx.lineWidth=2;ctx.beginPath();ctx.arc(p.x,p.y,p.r+5*mobileFit,0,Math.PI*2);ctx.stroke();}
  }
  ctx.textAlign='center';ctx.font=`${w<500?14:16}px Arial, sans-serif`;
  areaLegacyDomains.forEach((d,i)=>{ctx.fillStyle=d.color;const p=centers[i];ctx.globalAlpha=Math.max(.45,Math.min(1,.85+p.depth*.6));const y=p.y-Math.min(w*.41,referenceHeight*.39)*zoom*.31*p.scale*mobileFit;ctx.fillText(d.label,p.x,Math.max(16,y));});ctx.globalAlpha=1;
  this.cost=this.cost*.95+(performance.now()-start)*.05;this.pressure=this.cost>10||dt>.028?this.pressure+Math.min(dt,.05):Math.max(0,this.pressure-dt*.5);if(this.pressure>3)this.quality=.8;
  return this.screen;
 }
 dispose(){this.states.clear();this.sprites.clear();if(this.halo){for(const sprite of Object.values(this.halo))sprite.width=sprite.height=0;this.halo=null;}this.jobs.length=this.screen.length=this.decoration.length=this.shell.length=0;}
 reset(){for(const s of this.states.values()){s.ready=false;s.dx=s.dy=0;s.pin=null;s.returning=false;s.haloHover=0;}}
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
