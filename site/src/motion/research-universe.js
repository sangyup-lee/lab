let disposeResearchUniverse=()=>{};
function mountResearchUniverse(){
 disposeResearchUniverse();const root=document.querySelector('.research-universe');if(!root)return;
 const canvas=root.querySelector('canvas'),ctx=canvas.getContext('2d'),tooltip=root.querySelector('.universe-tooltip');
 canvas.dataset.motion='Organic Research Convergence — Atmospheric Soft Particle · Version 4';
 const renderer=ctx?new OrganicResearchConvergence(ctx,bead):null;
 const list=document.querySelector('[data-universe-list]'),grid=list.querySelector('.hy-grid'),live=root.querySelector('.universe-live');
 const mq=matchMedia('(prefers-reduced-motion: reduce)'),cleanups=[],pointers=new Map();
 const beads=new Map();
 function bead(color){
   if(beads.has(color))return beads.get(color);
   const sprites=convergenceCreateSprites(color);if(sprites)beads.set(color,sprites);return sprites;
 }
 let disposed=false,raf=0,last=null,time=0,visible=true,playing=!mq.matches,yaw=0,pitch=-.15,zoom=1,w=1000,h=600,drag=null,tap=null,touch=false,pinch=null,selected=null,hovered=null,domain='all',model=buildResearchUniverse(projectSeed),screen=[],poll=0,request=null,revision=JSON.stringify(projectSeed);
 const pointer={x:0,y:0,tx:0,ty:0,force:0,target:0};
 const filters={query:'',pillar:'all',projectTag:'all',status:'all',featured:'all'};
 let motionDelta=0;
 const pointerSettling=()=>!mq.matches&&(renderer?.settling||Math.abs(pointer.force-pointer.target)>.002||(pointer.target>0&&Math.hypot(pointer.x-pointer.tx,pointer.y-pointer.ty)>.2));
 function resetPointer(){pointer.target=pointer.force=0;}
 const listen=(el,name,fn,options)=>{el.addEventListener(name,fn,options);cleanups.push(()=>el.removeEventListener(name,fn,options));};
 let matchingIds=new Set(model.nodes.map(p=>p.id));
 const matches=p=>!!p&&matchingIds.has(p.id);
 let tooltipWidth=250,tooltipHeight=70,tooltipMeasure=true,tooltipKey='',pixelRatio=0;
 function updatePanel(){
   const info=root.querySelector('[data-convergence-selection]'),p=model.nodes.find(p=>p.id===selected);
   if(info){info.hidden=!p;info.innerHTML=p?'<h3>'+projectEscape(p.title)+'</h3>':'';}
   for(const card of document.querySelectorAll('[data-project-id]')){card.dataset.selected=String(card.dataset.projectId===selected);card.dataset.hovered=String(card.dataset.projectId===hovered);}
   for(const b of root.querySelectorAll('[data-project-choice]'))b.setAttribute('aria-pressed',String(b.dataset.projectChoice===selected));
 }
 function select(id){selected=model.nodes.some(p=>p.id===id&&matches(p))?id:null;updatePanel();draw();live.textContent=selected?`Selected: ${model.nodes.find(p=>p.id===selected).title}`:'';}
 function applyFilters(){
   matchingIds=new Set(model.nodes.filter(p=>projectMatchesFilters(p,{...filters,domain},researchData)).map(p=>p.id));
   if(hovered&&!matchingIds.has(hovered))hovered=null;
   if(renderer?.held&&!matchingIds.has(renderer.held.id))renderer.releaseHold();
   if(selected&&!matches(model.nodes.find(p=>p.id===selected)))selected=null;
   for(const b of root.querySelectorAll('[data-domain]'))b.setAttribute('aria-pressed',String(b.dataset.domain===domain));
   list.querySelector('[data-project-filter="domain"]').value=domain;
   list.querySelector('[data-project-filter="projectTag"]').value=filters.projectTag;
   for(const b of list.querySelectorAll('[data-project-tag-filter]'))b.setAttribute('aria-pressed',String(b.dataset.projectTagFilter===filters.projectTag));
   let n=0;for(const card of grid.querySelectorAll('[data-project-id]')){const p=model.nodes.find(p=>p.id===card.dataset.projectId);card.hidden=!matches(p);if(!card.hidden)n++;}
   for(const b of root.querySelectorAll('[data-project-choice]'))b.hidden=!matches(model.nodes.find(p=>p.id===b.dataset.projectChoice));
   let featuredCount=0;for(const card of document.querySelectorAll('[data-featured-projects] [data-project-id]')){const p=model.nodes.find(p=>p.id===card.dataset.projectId);card.hidden=!matches(p);if(!card.hidden)featuredCount++;}
   document.querySelector('[data-featured-empty]').hidden=featuredCount>0;
   list.querySelector('.filter-status').textContent=`${n} ${n===1?'result':'results'}`;
   live.textContent=n?'':`No projects with confirmed ${domain==='all'?'matching':domain} relevance in this filter.`;updatePanel();draw();
 }
 function cards(){
   grid.replaceChildren();
   document.querySelector('[data-featured-projects]').innerHTML=model.nodes.filter(p=>p.featured).map(p=>renderProjectCard(p,true,true)).join('');
   grid.innerHTML=model.nodes.map(p=>renderProjectCard(p,true,true)).join('');
   applyFilters();mountResearchGraphics();
 }
 function updateTooltip(){
   const p=screen.find(p=>p.id===hovered&&p.matched);if(tooltip.hidden!==!p)tooltip.hidden=!p;if(!p)return;
   const key=revision+'|'+p.id;if(tooltipKey!==key){
    tooltipKey=key;const areas=(researchData.areas||[]).filter(a=>(p.researchAreaIds||[]).includes(a.id)).map(a=>a.title),tags=projectTagDefinitions().filter(tag=>projectTagIds(p).includes(tag.id)).map(tag=>tag.title);
    tooltip.innerHTML='<span>'+projectEscape(p.title)+'</span>'+((areas.length||tags.length)?'<small>'+[areas.join(' · '),tags.join(' · ')].filter(Boolean).map(projectEscape).join('<br>')+'</small>':'');tooltipMeasure=true;
   }
   if(tooltipMeasure){tooltipWidth=tooltip.offsetWidth||250;tooltipHeight=tooltip.offsetHeight||70;tooltipMeasure=false;}
   const left=Math.max(4,Math.min(w-tooltipWidth-4,p.x+16))+'px',top=Math.max(4,Math.min(h-tooltipHeight-4,p.y-tooltipHeight-16))+'px';
   if(tooltip.style.left!==left)tooltip.style.left=left;if(tooltip.style.top!==top)tooltip.style.top=top;
 }
 function paint(){
   if(!ctx||disposed)return;
   const targetDpr=Math.min(devicePixelRatio||1,window.innerWidth<600?1.25:1.5)*(renderer.level<1?.8:1);
   pixelRatio+=(targetDpr-pixelRatio)*(1-Math.exp(-Math.max(motionDelta,0)*.8));
   if(Math.abs(canvas.width/w-pixelRatio)>.12){canvas.width=Math.round(w*pixelRatio);canvas.height=Math.round(h*pixelRatio);ctx.setTransform(pixelRatio,0,0,pixelRatio,0,0);}
   screen=renderer.render(model,{w,h,time,dt:motionDelta,yaw:yaw+.10+Math.sin(time*.13)*.08,pitch:pitch,roll:0,zoom,pointer,focus:hovered||selected,selected,hovered,domain,matches,reduced:mq.matches});
   const count=String(screen.length),matching=String(matchingIds.size);
   if(canvas.dataset.projectCount!==count)canvas.dataset.projectCount=count;
   if(canvas.dataset.matchingProjects!==matching)canvas.dataset.matchingProjects=matching;
   if(pointer.target>0&&!drag){
    const id=screenHit(pointer.tx,pointer.ty)?.id||null;
    if(id!==hovered){hovered=id;renderer.holdProject(id);canvas.dataset.projectHover=String(Boolean(id));updatePanel();}
   }
   updateTooltip();motionDelta=0;
 }
 function draw(){if(!raf&&visible&&!document.hidden)raf=requestAnimationFrame(renderFrame);}
 function renderFrame(now){raf=0;motionDelta=last===null?1/60:Math.min(.05,(now-last)/1000);last=now;paint();if((playing||pointerSettling())&&visible&&!document.hidden)raf=requestAnimationFrame(tick);else last=null;}
 function tick(now){raf=0;if(!visible||document.hidden)return;const dt=last===null?0:Math.min(.05,(now-last)/1000),ease=1-Math.exp(-dt*4.5),forceEase=1-Math.exp(-dt*4.5);if(playing&&!drag)time+=dt;pointer.x+=(pointer.tx-pointer.x)*ease;pointer.y+=(pointer.ty-pointer.y)*ease;pointer.force+=(pointer.target-pointer.force)*forceEase;last=now;motionDelta=dt;paint();if(playing||pointerSettling())raf=requestAnimationFrame(tick);else last=null;}
 function sync(){cancelAnimationFrame(raf);raf=0;last=null;const b=root.querySelector('[data-universe-action="play"]');if(b){b.textContent=playing?'Pause':'Play';b.setAttribute('aria-pressed',String(!playing));}if((playing||pointerSettling())&&visible&&!document.hidden&&ctx)raf=requestAnimationFrame(tick);}
 function pointerTarget(e){if(e.pointerType==='touch'||mq.matches)return;const p=position(e);if(pointer.target===0&&pointer.force<.01){pointer.x=p.x;pointer.y=p.y;}pointer.tx=p.x;pointer.ty=p.y;pointer.target=1;if(!raf)sync();}
 function clearPointer(){pointer.target=0;if(!raf)sync();}
 function resize(){renderer?.releaseHold(true);tooltipMeasure=true;const r=canvas.getBoundingClientRect();w=r.width;h=r.height;pixelRatio=Math.min(devicePixelRatio||1,window.innerWidth<600?1.25:1.5)*(renderer?.level<1?.8:1);canvas.width=Math.round(w*pixelRatio);canvas.height=Math.round(h*pixelRatio);ctx?.setTransform(pixelRatio,0,0,pixelRatio,0,0);draw();}
 function position(e){const r=canvas.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top};}
 function screenHit(x,y,touch=false){const locked=renderer?.held&&screen.find(p=>p.id===renderer.held.id);if(locked?.matched&&Math.hypot(locked.x-x,locked.y-y)<Math.max(touch?18:12,locked.r+12))return locked;let found=null;for(const q of screen)if(q.matched&&Math.hypot(q.x-x,q.y-y)<Math.max(touch?18:12,q.r+12)&&(!found||q.depth>found.depth))found=q;return found;}
 function hit(e){const p=position(e);return screenHit(p.x,p.y,e.pointerType==='touch');}
 function hover(e){const p=hit(e),id=p?.id||null;canvas.dataset.projectHover=String(Boolean(p));renderer?.holdProject(id);if(hovered!==id){hovered=id;updatePanel();}updateTooltip();if(!raf)sync();}
 function release(){renderer?.releaseHold();const ids=[...pointers.keys()];pointers.clear();drag=null;tap=null;pinch=null;canvas.dataset.dragging='false';for(const id of ids)if(canvas.hasPointerCapture?.(id))canvas.releasePointerCapture(id);}
 function down(e){if(e.pointerType==='touch'&&!touch){const p=position(e);tap={id:e.pointerId,x:p.x,y:p.y,moved:false};return;}if(e.pointerType!=='touch'&&e.button!==0)return;clearPointer();const p=position(e);pointers.set(e.pointerId,p);canvas.setPointerCapture?.(e.pointerId);if(!drag)drag={id:e.pointerId,x:p.x,y:p.y,startX:p.x,startY:p.y,moved:false};if(pointers.size===2){const [a,b]=[...pointers.values()];pinch={distance:Math.hypot(a.x-b.x,a.y-b.y),zoom};drag.moved=true;}canvas.dataset.dragging='true';canvas.dataset.projectHover='false';e.preventDefault();}
 function move(e){if(tap&&tap.id===e.pointerId){const p=position(e);if(Math.hypot(p.x-tap.x,p.y-tap.y)>8)tap.moved=true;return;}if(!drag){pointerTarget(e);hover(e);return;}if(!pointers.has(e.pointerId))return;const p=position(e);pointers.set(e.pointerId,p);if(pinch&&pointers.size===2){const [a,b]=[...pointers.values()];zoom=Math.max(.65,Math.min(1.65,pinch.zoom*Math.hypot(a.x-b.x,a.y-b.y)/Math.max(1,pinch.distance)));draw();return;}yaw+=(p.x-drag.x)*.007;pitch=Math.max(-1.15,Math.min(1.15,pitch-(p.y-drag.y)*.006));if(Math.hypot(p.x-drag.startX,p.y-drag.startY)>5)drag.moved=true;if(drag.moved)renderer?.releaseHold();drag.x=p.x;drag.y=p.y;tooltip.hidden=true;draw();}
 function openProject(p){if(!p)return;select(p.id);location.assign(safeUniverseUrl(p.detailUrl,'#/'+p.slug));}
 function up(e){let project=null;const p=position(e);if(tap?.id===e.pointerId&&!tap.moved&&Math.hypot(p.x-tap.x,p.y-tap.y)<=8)project=hit(e);else if(drag?.id===e.pointerId&&!drag.moved&&Math.hypot(p.x-drag.startX,p.y-drag.startY)<=5)project=hit(e);release();openProject(project);}
 function action(name){if(name==='play'){playing=!playing;sync();}if(name==='in')zoom=Math.min(1.65,zoom*1.12);if(name==='out')zoom=Math.max(.65,zoom/1.12);if(name==='reset'){yaw=0;pitch=-.15;zoom=1;time=0;renderer?.reset();release();}if(name==='touch'){touch=!touch;canvas.dataset.touchRotate=String(touch);root.querySelector('[data-universe-action="touch"]')?.setAttribute('aria-pressed',String(touch));release();}draw();}
 async function refresh(){
   if(disposed||document.hidden||!visible||request)return;request=new AbortController();
   try{let response=await fetch('/api/projects',{cache:'no-store',signal:request.signal});if(response.status===404)response=await fetch('./projects.json',{cache:'no-store',signal:request.signal});if(!response.ok)return;const records=await response.json();if(disposed||!Array.isArray(records))return;const next=JSON.stringify(records);if(next===revision)return;revision=next;model=buildResearchUniverse(records);model.nodes.forEach(p=>{if(!pages[p.slug])pages[p.slug]=universeDetailPage(p);});if(!model.nodes.some(p=>p.id===selected))selected=null;cards();}catch(error){if(error.name!=='AbortError')live.textContent='Showing the locally saved project data.';}finally{request=null;}
 }
 listen(root,'click',e=>{const tool=e.target.closest('[data-universe-action]'),filter=e.target.closest('[data-domain]'),choice=e.target.closest('[data-project-choice]');if(tool)action(tool.dataset.universeAction);if(filter){domain=filter.dataset.domain;applyFilters();}if(choice)select(choice.dataset.projectChoice);if(e.target.closest('.universe-clear'))select(null);});
 listen(list,'click',e=>{const b=e.target.closest('[data-project-tag-filter]'),locate=e.target.closest('[data-locate]');if(b){filters.projectTag=b.dataset.projectTagFilter;applyFilters();}if(locate){select(locate.dataset.locate);root.scrollIntoView({behavior:mq.matches?'auto':'smooth',block:'start'});}});
 listen(document.querySelector('[data-featured-projects]'),'click',e=>{const b=e.target.closest('[data-locate]');if(b){select(b.dataset.locate);root.scrollIntoView({behavior:mq.matches?'auto':'smooth',block:'start'});}});
 const filterInput=e=>{const input=e.target.closest('[data-project-filter]');if(!input)return;if(input.dataset.projectFilter==='domain')domain=input.value;else filters[input.dataset.projectFilter]=input.value;applyFilters();};
 listen(list,'input',filterInput);listen(list,'change',filterInput);
 listen(list,'click',e=>{if(!e.target.closest('[data-project-clear]'))return;Object.assign(filters,{query:'',pillar:'all',projectTag:'all',status:'all',featured:'all'});domain='all';list.querySelectorAll('[data-project-filter]').forEach(input=>input.value=input.dataset.projectFilter==='query'?'':'all');applyFilters();});
 for(const featured of document.querySelectorAll('[data-featured-projects]')){listen(featured,'pointerover',e=>{const c=e.target.closest('[data-project-id]');if(c){hovered=c.dataset.projectId;updatePanel();draw();}});listen(featured,'pointerleave',()=>{hovered=null;updatePanel();draw();});listen(featured,'focusin',e=>{const c=e.target.closest('[data-project-id]');if(c){hovered=c.dataset.projectId;updatePanel();draw();}});listen(featured,'focusout',()=>{hovered=null;updatePanel();draw();});}
 listen(grid,'pointerover',e=>{const c=e.target.closest('[data-project-id]');if(c){hovered=c.dataset.projectId;updatePanel();draw();}});listen(grid,'pointerleave',()=>{hovered=null;updatePanel();draw();});
 listen(grid,'focusin',e=>{const c=e.target.closest('[data-project-id]');if(c){hovered=c.dataset.projectId;updatePanel();draw();}});listen(grid,'focusout',()=>{hovered=null;updatePanel();draw();});
 listen(canvas,'pointerdown',down);listen(canvas,'pointermove',move);listen(canvas,'pointerup',up);listen(canvas,'pointercancel',release);listen(canvas,'lostpointercapture',release);
 listen(canvas,'pointerleave',()=>{canvas.dataset.projectHover='false';clearPointer();if(!drag){renderer?.releaseHold();hovered=null;tooltip.hidden=true;updatePanel();draw();}});
 listen(canvas,'wheel',e=>{if(!e.altKey)return;e.preventDefault();zoom=Math.max(.65,Math.min(1.65,zoom*Math.exp(-e.deltaY*.001)));draw();},{passive:false});
 listen(canvas,'keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-','Home',' ','Escape','Enter','[',']','t','T'].includes(e.key))e.preventDefault();if(['[',']'].includes(e.key)){const choices=model.nodes.filter(matches),index=choices.findIndex(p=>p.id===selected);select(choices[(index+(e.key===']'?1:-1)+choices.length)%choices.length]?.id);return;}if(['t','T'].includes(e.key)){action('touch');return;}if(e.key==='Enter'){openProject(model.nodes.find(p=>p.id===(selected||hovered)));return;}if(e.key==='ArrowLeft')yaw-=.12;if(e.key==='ArrowRight')yaw+=.12;if(e.key==='ArrowUp')pitch=Math.min(1.15,pitch+.12);if(e.key==='ArrowDown')pitch=Math.max(-1.15,pitch-.12);if(['+','='].includes(e.key))action('in');if(e.key==='-')action('out');if(e.key==='Home')action('reset');if(e.key===' ')action('play');if(e.key==='Escape')select(null);draw();});
 listen(document,'visibilitychange',()=>{if(document.hidden){release();resetPointer();}sync();if(!document.hidden)refresh();});listen(mq,'change',()=>{playing=!mq.matches;resetPointer();release();sync();draw();});
 const ro=new ResizeObserver(resize);ro.observe(canvas);const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(!visible){release();resetPointer();}sync();if(visible)refresh();});io.observe(canvas);
 if(!ctx){root.querySelector('.universe-fallback').hidden=false;canvas.hidden=true;root.querySelector('.universe-stage').style.minHeight='100px';}
 cards();resize();sync();refresh();poll=setInterval(refresh,15000);
 disposeResearchUniverse=()=>{disposed=true;request?.abort();release();cancelAnimationFrame(raf);clearInterval(poll);renderer?.dispose();beads.clear();ro.disconnect();io.disconnect();cleanups.forEach(fn=>fn());};
}
