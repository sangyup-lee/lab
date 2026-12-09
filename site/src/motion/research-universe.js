let disposeResearchUniverse=()=>{};
function mountResearchUniverse(){
 disposeResearchUniverse();const root=document.querySelector('.research-universe');if(!root)return;
 const canvas=root.querySelector('canvas'),ctx=canvas.getContext('2d'),tooltip=root.querySelector('.universe-tooltip');
 canvas.dataset.motion='Interactive Research Universe';
 const list=document.querySelector('[data-universe-list]'),grid=list.querySelector('.hy-grid'),live=root.querySelector('.universe-live');
 const mq=matchMedia('(prefers-reduced-motion: reduce)'),cleanups=[],pointers=new Map();
 const beads=new Map();
 function bead(color){
   if(beads.has(color))return beads.get(color);
   const sprite=document.createElement('canvas');sprite.width=sprite.height=64;const c=sprite.getContext('2d');if(!c)return null;
   const rgb=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16));
   const tone=(light)=>'rgb('+rgb.map(n=>Math.round(light>0?n+(250-n)*light:n*(1+light))).join(',')+')';
   const gradient=c.createRadialGradient(23,21,2,32,32,31);
   gradient.addColorStop(0,tone(.68));gradient.addColorStop(.32,tone(.22));gradient.addColorStop(.64,color);gradient.addColorStop(1,tone(-.36));
   c.fillStyle=gradient;c.beginPath();c.arc(32,32,31,0,Math.PI*2);c.fill();beads.set(color,sprite);return sprite;
 }
 let disposed=false,raf=0,last=null,time=0,visible=true,playing=!mq.matches,yaw=0,pitch=-.12,zoom=1,w=1000,h=600,drag=null,tap=null,touch=false,pinch=null,selected=null,hovered=null,domain='all',model=buildResearchUniverse(projectSeed),screen=[],poll=0,request=null,revision='';
 const pointer={x:0,y:0,tx:0,ty:0,force:0,target:0};
 const projectMotion=new Map();
 const filters={query:'',pillar:'all',projectTag:'all',status:'all',featured:'all'};
 const rotationAxes=[.075,.055,.035].map(speed=>({speed:(speed+(Math.random()-.5)*.018)*(Math.random()<.5?-1:1),phase:Math.random()*Math.PI*2}));
 const offsets=Array.from({length:375},()=>({x:0,y:0}));let offsetSettling=false,motionDelta=0;
 const pointerSettling=()=>offsetSettling||Math.abs(pointer.force-pointer.target)>.002||(pointer.target>0&&Math.hypot(pointer.x-pointer.tx,pointer.y-pointer.ty)>.2);
 function resetPointer(){pointer.target=pointer.force=0;offsets.forEach(p=>{p.x=p.y=0;});offsetSettling=false;}
 const listen=(el,name,fn,options)=>{el.addEventListener(name,fn,options);cleanups.push(()=>el.removeEventListener(name,fn,options));};
 const related=id=>new Set([id,...model.links.filter(l=>l.a===id||l.b===id).map(l=>l.a===id?l.b:l.a)]);
 const matches=p=>!!p&&projectMatchesFilters(p,{...filters,domain},researchData);
 function updatePanel(){
   for(const card of document.querySelectorAll('[data-project-id]')){card.dataset.selected=String(card.dataset.projectId===selected);card.dataset.hovered=String(card.dataset.projectId===hovered);}
   for(const b of root.querySelectorAll('[data-project-choice]'))b.setAttribute('aria-pressed',String(b.dataset.projectChoice===selected));
 }
 function select(id){selected=model.nodes.some(p=>p.id===id&&matches(p))?id:null;updatePanel();draw();if(selected)live.textContent=`Selected: ${model.nodes.find(p=>p.id===selected).title}`;}
 function applyFilters(){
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
 function paintLine(a,b,alpha,width=1){if(!ctx)return;const depthScale=(a.scale+b.scale)/2;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.strokeStyle='#435C7A';ctx.globalAlpha=Math.min(1,alpha*depthScale);ctx.lineWidth=width*depthScale;ctx.stroke();}
 function draw(){
   if(!ctx)return;ctx.clearRect(0,0,w,h);
   const referenceHeight=universeReferenceHeight(window.innerWidth);
   const rotation=universeAutoRotation(time,rotationAxes),turn=yaw+rotation[0],tilt=pitch+rotation[1],roll=rotation[2],focus=selected||hovered,neighbors=focus?related(focus):null;
   const domains=universeDomainPositions(time,rotationAxes.map(a=>a.phase));
   const verticalOffset=universeViewportOffset(domains,w,h,referenceHeight,turn,tilt,zoom,roll);
   const project=p=>{const q=projectUniverseViewport(p,w,h,referenceHeight,turn,tilt,zoom,roll);q.y+=verticalOffset;return q;};
   const active=model.nodes.filter(matches),centers=domains.map(project),projected=active.map(p=>{
     const target=universeProjectTarget(p,domains,time);
     if(!projectMotion.has(p.id))projectMotion.set(p.id,{x:target.x,y:target.y,z:target.z,vx:0,vy:0,vz:0});
     const position=stepUniverseProjectMotion(projectMotion.get(p.id),target,playing?motionDelta:0);
     return {...p,...project(position)};
   });screen=projected;
   const nodesById=new Map(projected.map(p=>[p.id,p]));
   model.links.forEach(l=>{const a=nodesById.get(l.a),b=nodesById.get(l.b);if(a&&b)paintLine(a,b,focus?((l.a===focus||l.b===focus) ? .47 : .055):.22,1);});
   projected.forEach(p=>{if(!p.classified)return;p.weights.forEach((weight,i)=>{if(weight>0)paintLine(p,centers[i],focus&&p.id!==focus ? .04 : .12+weight*.32,.5+weight*1.3);});});
   const dots=[];offsetSettling=false;
   domains.forEach((d,g)=>{
     const focused=model.nodes.find(p=>p.id===focus),emphasized=domain===d.id||focused?.classified&&focused.relevance[d.id]>0;
     for(let i=0;i<125;i++){
       const v=1-2*(i+.5)/125,theta=i*2.399963+time*.065,r=.156+.104*Math.sqrt((i%29)/28),circle=Math.sqrt(1-v*v);
       const p=project({x:d.x+r*circle*Math.cos(theta)+.01*Math.sin(time*.7+i),y:d.y+r*v,z:d.z+r*circle*Math.sin(theta)});
       const dx=p.x-pointer.x,dy=p.y-pointer.y,distance=Math.hypot(dx,dy),reach=w<500?130:175;
       const push=65*Math.pow(Math.max(0,1-distance/reach),1.5)*pointer.force*Math.min(1.4,p.scale),angle=distance>.01?Math.atan2(dy,dx):i*2.399+g*2.094;
       const offset=offsets[g*125+i],tx=Math.cos(angle)*push,ty=Math.sin(angle)*push;
       const returning=Math.hypot(tx,ty)<Math.hypot(offset.x,offset.y),ease=1-Math.exp(-motionDelta*(returning?1.5:3));
       offset.x+=(tx-offset.x)*ease;offset.y+=(ty-offset.y)*ease;
       if(Math.hypot(tx-offset.x,ty-offset.y)>.06)offsetSettling=true;
       p.x+=offset.x;p.y+=offset.y;
       dots.push({...p,r:(.78+3.32*Math.pow(.5+.5*Math.sin(i*1.71+g*.83),2.5))*Math.pow(p.scale,1.5),color:d.color,alpha:Math.max(.30,Math.min(.95,.63+p.depth*.55))*((focus||domain!=='all')&&!emphasized ? .25 : 1)});
     }
   });
   projected.forEach(p=>dots.push({...p,project:true,r:(p.featured?7.5:6)*p.scale*(p.id===hovered?1.3:1),color:p.color,alpha:(neighbors&&!neighbors.has(p.id) ? .16 : p.status==='completed' ? .7 : 1)*Math.max(.35,Math.min(1,.8+p.depth*.55))}));
   dots.sort((a,b)=>a.depth-b.depth).forEach(p=>{
     ctx.globalAlpha=p.alpha;const sprite=bead(p.color);
     if(sprite){const radius=p.r*32/31;ctx.drawImage(sprite,p.x-radius,p.y-radius,radius*2,radius*2);}else{ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fillStyle=p.color;ctx.fill();}
     if(p.project){ctx.strokeStyle=p.color;ctx.lineWidth=p.id===selected?2:1;ctx.beginPath();ctx.arc(p.x,p.y,p.r+(p.id===selected?5:2),0,Math.PI*2);ctx.stroke();}
   });
   ctx.globalAlpha=1;ctx.textAlign='center';ctx.font=`${w<500?14:16}px Arial, sans-serif`;
   universeDomains.forEach((d,i)=>{ctx.fillStyle=d.color;const p=centers[i];ctx.globalAlpha=Math.max(.45,Math.min(1,.85+p.depth*.6));ctx.fillText(d.label,p.x,Math.max(20,p.y-Math.min(w*.41,referenceHeight*.39)*zoom*.31*p.scale));});ctx.globalAlpha=1;
   const unknown=projected.filter(p=>!p.classified);if(unknown.length){ctx.fillStyle='#666666';ctx.font='13px Arial, sans-serif';ctx.fillText('Unclassified',w/2,Math.min(h-10,Math.max(...unknown.map(p=>p.y))+35));}ctx.globalAlpha=1;motionDelta=0;
 }
 function tick(now){raf=0;if(!visible||document.hidden)return;const dt=last===null?0:Math.min(.05,(now-last)/1000),ease=1-Math.exp(-dt*2.4),forceEase=1-Math.exp(-dt*(pointer.target<pointer.force?1.6:2.8));if(playing&&!drag)time+=dt*1.22;pointer.x+=(pointer.tx-pointer.x)*ease;pointer.y+=(pointer.ty-pointer.y)*ease;pointer.force+=(pointer.target-pointer.force)*forceEase;last=now;motionDelta=dt;draw();if(playing||pointerSettling())raf=requestAnimationFrame(tick);else last=null;}
 function sync(){cancelAnimationFrame(raf);raf=0;last=null;const b=root.querySelector('[data-universe-action="play"]');if(b){b.textContent=playing?'Pause':'Play';b.setAttribute('aria-pressed',String(!playing));}if((playing||pointerSettling())&&visible&&!document.hidden&&ctx)raf=requestAnimationFrame(tick);}
 function pointerTarget(e){if(e.pointerType==='touch'||mq.matches)return;const p=position(e);if(pointer.target===0&&pointer.force<.01){pointer.x=p.x;pointer.y=p.y;}pointer.tx=p.x;pointer.ty=p.y;pointer.target=1;if(!raf)sync();}
 function clearPointer(){pointer.target=0;if(!raf)sync();}
 function resize(){const r=canvas.getBoundingClientRect();w=r.width;h=r.height;const d=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx?.setTransform(d,0,0,d,0,0);draw();}
 function position(e){const r=canvas.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top};}
 function hit(e){const p=position(e);return [...screen].sort((a,b)=>b.depth-a.depth).find(q=>Math.hypot(q.x-p.x,q.y-p.y)<((q.featured?10:8)*q.scale+10));}
 function hover(e){const p=hit(e);hovered=p?.id||null;canvas.dataset.projectHover=String(Boolean(p));tooltip.hidden=!p;if(p){tooltip.textContent=p.title+(p.keywords.length?' · '+p.keywords.join(', '):' · Keywords not yet supplied');tooltip.style.left=Math.max(0,Math.min(w-250,p.x+15))+'px';tooltip.style.top=Math.max(0,p.y-50)+'px';}updatePanel();draw();}
 function release(){const ids=[...pointers.keys()];pointers.clear();drag=null;tap=null;pinch=null;canvas.dataset.dragging='false';for(const id of ids)if(canvas.hasPointerCapture?.(id))canvas.releasePointerCapture(id);}
 function down(e){if(e.pointerType==='touch'&&!touch){const p=position(e);tap={id:e.pointerId,x:p.x,y:p.y,moved:false};return;}if(e.pointerType!=='touch'&&e.button!==0)return;clearPointer();const p=position(e);pointers.set(e.pointerId,p);canvas.setPointerCapture?.(e.pointerId);if(!drag)drag={id:e.pointerId,x:p.x,y:p.y,startX:p.x,startY:p.y,moved:false};if(pointers.size===2){const [a,b]=[...pointers.values()];pinch={distance:Math.hypot(a.x-b.x,a.y-b.y),zoom};drag.moved=true;}canvas.dataset.dragging='true';canvas.dataset.projectHover='false';e.preventDefault();}
 function move(e){if(tap&&tap.id===e.pointerId){const p=position(e);if(Math.hypot(p.x-tap.x,p.y-tap.y)>8)tap.moved=true;return;}if(!drag){pointerTarget(e);hover(e);return;}if(!pointers.has(e.pointerId))return;const p=position(e);pointers.set(e.pointerId,p);if(pinch&&pointers.size===2){const [a,b]=[...pointers.values()];zoom=Math.max(.65,Math.min(1.65,pinch.zoom*Math.hypot(a.x-b.x,a.y-b.y)/Math.max(1,pinch.distance)));draw();return;}yaw+=(p.x-drag.x)*.007;pitch=Math.max(-1.15,Math.min(1.15,pitch-(p.y-drag.y)*.006));if(Math.hypot(p.x-drag.startX,p.y-drag.startY)>5)drag.moved=true;drag.x=p.x;drag.y=p.y;tooltip.hidden=true;draw();}
 function openProject(p){if(!p)return;select(p.id);location.assign(safeUniverseUrl(p.detailUrl,'#/'+p.slug));}
 function up(e){let project=null;const p=position(e);if(tap?.id===e.pointerId&&!tap.moved&&Math.hypot(p.x-tap.x,p.y-tap.y)<=8)project=hit(e);else if(drag?.id===e.pointerId&&!drag.moved&&Math.hypot(p.x-drag.startX,p.y-drag.startY)<=5)project=hit(e);release();openProject(project);}
 function action(name){if(name==='play'){playing=!playing;sync();}if(name==='in')zoom=Math.min(1.65,zoom*1.12);if(name==='out')zoom=Math.max(.65,zoom/1.12);if(name==='reset'){yaw=0;pitch=-.12;zoom=1;time=0;projectMotion.clear();release();}if(name==='touch'){touch=!touch;canvas.dataset.touchRotate=String(touch);root.querySelector('[data-universe-action="touch"]')?.setAttribute('aria-pressed',String(touch));release();}draw();}
 async function refresh(){
   if(disposed||document.hidden||!visible)return;request?.abort();request=new AbortController();
   try{let response=await fetch('/api/projects',{cache:'no-store',signal:request.signal});if(response.status===404)response=await fetch('./projects.json',{cache:'no-store',signal:request.signal});if(!response.ok)return;const records=await response.json();if(disposed||!Array.isArray(records))return;const next=JSON.stringify(records);if(next===revision)return;revision=next;model=buildResearchUniverse(records);model.nodes.forEach(p=>{if(!pages[p.slug])pages[p.slug]=universeDetailPage(p);});if(!model.nodes.some(p=>p.id===selected))selected=null;cards();}catch(error){if(error.name!=='AbortError')live.textContent='Showing the locally saved project data.';}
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
 listen(canvas,'pointerleave',()=>{canvas.dataset.projectHover='false';clearPointer();if(!drag){hovered=null;tooltip.hidden=true;updatePanel();draw();}});
 listen(canvas,'wheel',e=>{if(!e.altKey)return;e.preventDefault();zoom=Math.max(.65,Math.min(1.65,zoom*Math.exp(-e.deltaY*.001)));draw();},{passive:false});
 listen(canvas,'keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-','Home',' ','Escape','Enter'].includes(e.key))e.preventDefault();if(e.key==='Enter'){openProject(model.nodes.find(p=>p.id===(selected||hovered)));return;}if(e.key==='ArrowLeft')yaw-=.12;if(e.key==='ArrowRight')yaw+=.12;if(e.key==='ArrowUp')pitch=Math.min(1.15,pitch+.12);if(e.key==='ArrowDown')pitch=Math.max(-1.15,pitch-.12);if(['+','='].includes(e.key))action('in');if(e.key==='-')action('out');if(e.key==='Home')action('reset');if(e.key===' ')action('play');if(e.key==='Escape')select(null);draw();});
 listen(document,'visibilitychange',()=>{if(document.hidden){release();resetPointer();}sync();if(!document.hidden)refresh();});listen(mq,'change',()=>{playing=!mq.matches;resetPointer();release();sync();draw();});
 const ro=new ResizeObserver(resize);ro.observe(canvas);const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(!visible){release();resetPointer();}sync();if(visible)refresh();});io.observe(canvas);
 if(!ctx){root.querySelector('.universe-fallback').hidden=false;canvas.hidden=true;root.querySelector('.universe-stage').style.minHeight='100px';}
 cards();resize();sync();refresh();poll=setInterval(refresh,15000);
 disposeResearchUniverse=()=>{disposed=true;request?.abort();release();cancelAnimationFrame(raf);clearInterval(poll);ro.disconnect();io.disconnect();cleanups.forEach(fn=>fn());};
}
