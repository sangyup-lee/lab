let disposePublications = () => {};
function mountPublicationSearch(){
 disposePublications();
 const root=document.querySelector('.publications-page');if(!root)return;
 const abort=new AbortController(),signal=abort.signal,on=(el,event,fn)=>el?.addEventListener(event,fn,{signal});
 const stage=root.querySelector('.pub-stage'),canvas=stage.querySelector('canvas'),ctx=canvas.getContext('2d'),tip=root.querySelector('.pub-tooltip'),empty=root.querySelector('.pub-timeline-empty'),access=root.querySelector('.pub-timeline-access'),note=root.querySelector('.pub-mode-note'),pause=root.querySelector('[data-pub-pause]');
 const controls=Object.fromEntries(['query','year','type','area','domain'].map(k=>[k,root.querySelector('#pub-'+k)]));
 let papers=publicPapers(publicationSeed),filtered=[],mode='visual',time=0,last=0,frame=0,visible=false,paused=false,alive=true,layers=[],fadeTimer=0,refreshTimer=0,refreshing=false;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 // Particle response is local; the column uses one shared rigid axis rotation with no scaling.
 const view={yaw:0,pitch:0};let drag=null,suppressClick=false,hoverPaperId='',hoverYear='';
 const pointer={x:450,y:175,tx:450,ty:175,active:false,strength:0},particleOffsets=new Map();
 function advancePointer(dt){const follow=1-Math.exp(-dt*7);pointer.x+=(pointer.tx-pointer.x)*follow;pointer.y+=(pointer.ty-pointer.y)*follow;pointer.strength+=((pointer.active?1:0)-pointer.strength)*(1-Math.exp(-dt*(pointer.active?5:1.15)));}
 function respondParticle(p,key,dt){
  const previous=particleOffsets.get(key);if(!previous&&pointer.strength<.001)return;
  const offset=previous||{phase:0};
  if(dt>0&&!paused&&!reduced.matches){
   const dx=p.x-pointer.x,dy=p.y-pointer.y,distance=Math.hypot(dx,dy),weight=38*Math.exp(-distance*distance/(2*120*120))*pointer.strength,denominator=Math.max(25,distance);
   const q=p.orbitPoint(.001),vx=(q.x-p.x)*1000,vy=(q.y-p.y)*1000;
   const target=Math.max(-.12,Math.min(.12,(dx/denominator*weight*vx+dy/denominator*weight*.42*vy)/Math.max(1,vx*vx+vy*vy)));
   const returning=Math.abs(target)<Math.abs(offset.phase),ease=1-Math.exp(-dt*(returning?.9:5.8));offset.phase+=(target-offset.phase)*ease;
  }
  particleOffsets.set(key,offset);const q=p.orbitPoint(offset.phase);p.x=q.x;p.y=q.y;if(mode==='timeline'){p.depth=q.depth;p.scale=q.scale;p.radius=q.radius;p.alpha=q.alpha;}
 }
 let demoYear='';
 const hasDemo=()=>papers.length===0&&publicationTimelineSamples.length>0;
 const timelineItems=()=>hasDemo()?filterPapers(publicationTimelineSamples.map(p=>({...p,sample:false,previewOnly:true})),{...f(),year:demoYear}):filtered;
 function showSample(p){const dialog=root.querySelector('.pub-citation');dialog.querySelector('h2').textContent='Sample Publication';dialog.querySelector('pre').textContent='Timeline preview only — not an actual lab publication.\n\n'+p.title+'\n'+pubAuthors(p)+'\n'+p.year+' · '+p.venue;dialog.showModal();}
 let graphicCleanup=()=>{};
 const f=()=>Object.fromEntries(Object.entries(controls).map(([k,input])=>[k,input.value]));
 function choices(input,values){const old=input.value;input.innerHTML=input.options[0].outerHTML+values.map(([v,label])=>`<option value="${pubEscape(v)}">${pubEscape(label)}</option>`).join('');input.value=values.some(([v])=>v===old)?old:'';}
 function rebuildChoices(){choices(controls.year,publicationYears(papers).map(([y])=>[y,y]));choices(controls.type,[...new Set(papers.map(p=>p.type).filter(Boolean))].sort().map(t=>[t,t]));choices(controls.area,[...researchData.areas.map(a=>[a.id,a.title]),...['ai','css'].filter(id=>papers.some(p=>(p.areaIds||[]).includes(id))).map(id=>[id,id==='ai'?'AI Use & Social Impact':'Computational Social Science (legacy)'])]);}
 function timelineAccess(){access.hidden=mode!=='timeline';access.innerHTML=publicationYears(timelineItems()).map(([year,items])=>`<button type="button" data-pub-year="${pubEscape(year)}">${pubEscape(year)} · ${items.length} publications</button>${items.map(p=>`<button type="button" data-pub-jump="${pubEscape(p.id)}">${pubEscape(p.title)} — ${pubEscape(pubAuthors(p))}, ${pubEscape(p.year||'Year not supplied')}, ${pubEscape(p.venue||p.journal||'Venue not supplied')}</button>`).join('')}`).join('');}
 function apply(){hoverPaperId=hoverYear='';filtered=filterPapers(papers,f());root.querySelector('.pub-records').innerHTML=renderAllPapers(filtered,researchData.areas,projectSeed);root.querySelector('.pub-results').textContent=papers.length?`${filtered.length} of ${papers.length} publications`:'No publication records available yet. Publication details are pending.';timelineAccess();tip.hidden=true;schedule();}
 function selected(){graphicCleanup();const grid=root.querySelector('.pub-selected-grid');grid.innerHTML=renderSelectedPapers(papers,publicationPreviewSamples,researchData.areas);root.querySelector('.pub-selected').hidden=!grid.children.length;graphicCleanup=mountPublicationSpecialGraphics(root);}
 function drawStrata(dt,width){
  const commands=[],highlight=hoverYear;
  for(const layer of layers){
   for(let i=1;i<layer.outline.length;i++){const a=layer.outline[i-1],b=layer.outline[i];commands.push({depth:(a.depth+b.depth)/2,line:true,a,b,layer});}
   for(const p of layer.nodes){respondParticle(p,'timeline:'+p.paper.id,dt);commands.push({depth:p.depth,p,layer});}
  }
  commands.sort((a,b)=>a.depth-b.depth);
  for(const c of commands){
   const emphasized=c.layer.year===highlight,dim=highlight&&!emphasized?.48:1;
   if(c.line){const depth=Math.max(0,Math.min(1,(c.depth+300)/600));ctx.beginPath();ctx.moveTo(c.a.x,c.a.y);ctx.lineTo(c.b.x,c.b.y);ctx.strokeStyle=c.layer.color;ctx.globalAlpha=(.17+.24*depth)*(emphasized?1.7:dim);ctx.lineWidth=emphasized?1.25:.8;ctx.stroke();}
   else {const p=c.p,focus=p.paper.id===hoverPaperId,r=p.radius*(focus?1.22:1),gradient=ctx.createRadialGradient(p.x-r*.32,p.y-r*.38,r*.08,p.x,p.y,r),rgb=p.color.match(/\w\w/g).map(v=>parseInt(v,16));
    gradient.addColorStop(0,'#FAFAF7');gradient.addColorStop(.35,p.color);gradient.addColorStop(1,'rgb('+rgb.map(v=>Math.round(v*.72)).join(',')+')');
    ctx.beginPath();ctx.arc(p.x,p.y,r,0,Math.PI*2);ctx.fillStyle=gradient;ctx.globalAlpha=focus?1:p.alpha*dim;ctx.fill();
   }
  }
  // Keep chronological labels readable rather than rotating them into the stack.
  const gap=layers.length>1?170/(layers.length-1)*width/900:170,step=Math.max(1,Math.ceil(15/gap));
  for(const [i,layer] of layers.entries()){
   layer.labelVisible=!(i%step&&i!==layers.length-1&&layer.year!==highlight);if(!layer.labelVisible)continue;
   const selected=layer.year===highlight;ctx.beginPath();ctx.moveTo(layer.anchor.x+8,layer.anchor.y);ctx.lineTo(layer.label.x-10,layer.label.y);ctx.strokeStyle=layer.color;ctx.globalAlpha=selected?.55:.16;ctx.lineWidth=.6;ctx.stroke();
   ctx.globalAlpha=selected?1:.82;ctx.fillStyle=selected?layer.color:'#435C7A';ctx.font=Math.min(30,12*900/width)+'px sans-serif';ctx.fillText(`${layer.year} · ${layer.nodes.length}`,layer.label.x,layer.label.y+4);
  }
 }
 function draw(dt=0){
  if(!ctx)return;
  const dpr=Math.min(devicePixelRatio||1,2),width=stage.clientWidth||900,height=width*350/900;
  if(canvas.width!==Math.round(width*dpr)||canvas.height!==Math.round(height*dpr)){canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);}
  ctx.setTransform(canvas.width/900,0,0,canvas.height/350,0,0);ctx.clearRect(0,0,900,350);
  layers=mode==='visual'?knowledgeVisual(time,true,view):knowledgeTimeline(timelineItems(),time,true,view);
  if(note){note.hidden=mode==='visual'||!hasDemo();note.textContent=hasDemo()?'Preview data · 10 sample papers'+(demoYear?' · '+demoYear:''):'';}
  empty.hidden=mode==='visual'||layers.length>0;
  empty.textContent=hasDemo()?'No sample papers match these filters.':papers.length?'No dated publications match these filters. Undated publications remain in the list below.':'No published papers yet. Timeline will appear when real publications are registered.';
  if(mode==='timeline')drawStrata(dt,width);else for(const [layerIndex,layer] of layers.entries()){ctx.beginPath();layer.outline.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.strokeStyle=layer.color;ctx.globalAlpha=.36;ctx.lineWidth=.85;ctx.stroke();for(const [nodeIndex,p] of layer.nodes.entries()){respondParticle(p,mode+':'+(p.paper?.id??layerIndex+':'+nodeIndex),dt);ctx.beginPath();ctx.arc(p.x,p.y,p.radius,0,Math.PI*2);ctx.fillStyle=p.color||layer.color;ctx.globalAlpha=p.alpha;ctx.fill();}if(mode==='timeline'){ctx.globalAlpha=.9;ctx.fillStyle='#435C7A';ctx.font=Math.min(30,12*900/width)+'px sans-serif';ctx.fillText(`${layer.year} · ${layer.nodes.length}`,layer.label.x,layer.label.y+4);}}
  ctx.globalAlpha=1;
 }
 function tick(stamp){frame=0;if(!alive||!visible||document.hidden||paused||reduced.matches){last=0;return;}const dt=last?Math.min(50,stamp-last):0;if(last)time+=dt;last=stamp;advancePointer(dt/1000);draw(dt/1000);if(mode==='visual'||layers.length)frame=requestAnimationFrame(tick);}
 function schedule(){cancelAnimationFrame(frame);frame=0;last=0;draw();if(visible&&!document.hidden&&!paused&&!reduced.matches&&alive)frame=requestAnimationFrame(tick);}
 function modeSet(next){endDrag();clearTimeout(fadeTimer);if(mode===next){stage.classList.remove('is-fading');return;}stage.classList.add('is-fading');clearTimeout(fadeTimer);fadeTimer=setTimeout(()=>{if(!alive)return;mode=next;hoverPaperId=hoverYear='';particleOffsets.clear();pointer.strength=0;stage.dataset.mode=mode;root.querySelectorAll('[data-pub-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.pubMode===mode)));canvas.setAttribute('aria-label',mode==='visual'?'Symbolic accumulation of knowledge: 16 layers and 640 particles. Not a count of publications.':hasDemo()?'Sample publication timeline. Preview data only, not actual lab publications. Use the following year and publication buttons for keyboard access.':'Publication timeline. One node per publication. Color accents are decorative for unclassified records. Use the following year and publication buttons for keyboard access.');timelineAccess();schedule();stage.classList.remove('is-fading');},reduced.matches?0:180);}
 function jump(id){if(hasDemo()){const sample=timelineItems().find(p=>p.id===id);if(sample){showSample(sample);return;}}const p=papers.find(p=>p.id===id);if(!p)return;controls.year.value=publicationYear(p);apply();const target=document.getElementById(id);target?.focus({preventScroll:true});target?.scrollIntoView({behavior:reduced.matches?'auto':'smooth',block:'center'});}
 function selectYear(year){if(hasDemo()){demoYear=demoYear===year?'':year;timelineAccess();schedule();return;}controls.year.value=year;apply();root.querySelector('.pub-all').scrollIntoView({behavior:reduced.matches?'auto':'smooth',block:'start'});}
 function hit(event){const r=canvas.getBoundingClientRect(),x=(event.clientX-r.left)/r.width*900,y=(event.clientY-r.top)/r.height*350;let node=null,year=null;if(mode==='timeline'){let best=14*900/r.width;for(const l of layers){for(const p of l.nodes){const d=Math.hypot(x-p.x,y-p.y);if(d<best){best=d;node=p;}}if(l.labelVisible!==false&&Math.abs(y-l.label.y)<12&&x>l.label.x-5&&x<l.label.x+110)year=l.year;if(!year&&l.outline.some(p=>Math.hypot(x-p.x,y-p.y)<5))year=l.year;}}return {node,year,x,y,r};}
 function endDrag(event){if(!drag||(event&&event.pointerId!==drag.id))return;const id=drag.id;suppressClick=drag.moved;drag=null;canvas.style.cursor='grab';if(canvas.hasPointerCapture?.(id))canvas.releasePointerCapture(id);}
 on(canvas,'keydown',event=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home',' '].includes(event.key))return;event.preventDefault();if(event.key===' '){paused=!paused;schedule();return;}if(event.key==='Home'){view.yaw=view.pitch=0;}else if(event.key==='ArrowLeft')view.yaw-=.08;else if(event.key==='ArrowRight')view.yaw+=.08;else view.pitch=Math.max(-.7,Math.min(.7,view.pitch+(event.key==='ArrowDown'?.08:-.08)));draw();});
 on(canvas,'pointerdown',event=>{if(event.pointerType!=='mouse'||event.button!==0||drag)return;suppressClick=false;drag={id:event.pointerId,x:event.clientX,y:event.clientY,startX:event.clientX,startY:event.clientY,moved:false};canvas.setPointerCapture(event.pointerId);});
 for(const name of ['pointerup','pointercancel','lostpointercapture'])on(canvas,name,endDrag);
 on(canvas,'pointermove',event=>{if(drag&&event.pointerId===drag.id){const dx=event.clientX-drag.x,dy=event.clientY-drag.y;if(Math.hypot(event.clientX-drag.startX,event.clientY-drag.startY)>4)drag.moved=true;if(drag.moved){view.yaw+=dx*.006;view.pitch=Math.max(-.7,Math.min(.7,view.pitch+dy*.006));pointer.active=false;hoverPaperId=hoverYear='';tip.hidden=true;canvas.style.cursor='grabbing';draw();}drag.x=event.clientX;drag.y=event.clientY;return;}const h=hit(event);hoverPaperId=h.node?.paper.id||'';hoverYear=h.node?String(h.node.paper.year):h.year||'';if(event.pointerType!=='touch'&&!paused&&!reduced.matches){pointer.tx=h.x;pointer.ty=h.y;if(!pointer.active){pointer.x=h.x;pointer.y=h.y;}pointer.active=true;}canvas.style.cursor=h.node||h.year?'pointer':'grab';tip.hidden=!h.node;if(h.node){const p=h.node.paper;tip.innerHTML=`${p.previewOnly?'<span>Sample publication · preview only</span>':''}<strong>${pubEscape(p.title)}</strong>${pubEscape(pubAuthors(p))}<br>${pubEscape(p.year||'')} · ${pubEscape(p.venue||p.journal||'Venue not supplied')}${h.node.decorativeColor?'<br><span>Color accent only · Research area unclassified</span>':''}`;tip.style.left=Math.min(h.r.width-180,Math.max(0,event.clientX-h.r.left+12))+'px';tip.style.top=Math.max(0,event.clientY-h.r.top-85)+'px';}if(mode==='timeline'&&(paused||reduced.matches))draw();});
 on(canvas,'pointerleave',()=>{pointer.active=false;hoverPaperId=hoverYear='';tip.hidden=true;if(paused||reduced.matches)draw();});on(canvas,'pointercancel',()=>{pointer.active=false;hoverPaperId=hoverYear='';tip.hidden=true;});on(canvas,'click',event=>{if(suppressClick){suppressClick=false;return;}const h=hit(event);if(h.node)jump(h.node.paper.id);else if(h.year)selectYear(h.year);});
 on(root,'click',event=>{const b=event.target.closest('button');if(!b)return;if(b.dataset.pubMode)modeSet(b.dataset.pubMode);if(b.hasAttribute('data-pub-year'))selectYear(b.dataset.pubYear);if(b.dataset.pubJump)jump(b.dataset.pubJump);if(b.hasAttribute('data-pub-clear')){Object.values(controls).forEach(c=>c.value='');demoYear='';apply();}if(b.dataset.pubCite){const p=papers.find(p=>p.id===b.dataset.pubCite);if(p){const dialog=root.querySelector('.pub-citation');dialog.querySelector('h2').textContent='Citation';dialog.querySelector('pre').textContent=publicationCitation(p);dialog.showModal();}}});
 on(pause,'click',()=>{paused=!paused;pause.textContent=paused?'Play motion':'Pause motion';pause.setAttribute('aria-pressed',String(paused));schedule();});
 for(const [key,input] of Object.entries(controls))on(input,key==='query'?'input':'change',apply);
 on(document,'visibilitychange',()=>{endDrag();schedule();});on(reduced,'change',()=>{pointer.active=false;pointer.strength=0;particleOffsets.clear();schedule();});
 const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;schedule();},{threshold:.01});observer.observe(stage);
 const resize=new ResizeObserver(()=>draw());resize.observe(stage);
 async function refresh(){if(refreshing||document.hidden)return;refreshing=true;try{const response=await fetch('/api/publications',{cache:'no-store',signal});if(!response.ok)return;const data=await response.json();if(!alive||!Array.isArray(data))return;const next=publicPapers(data);if(JSON.stringify(next)!==JSON.stringify(papers)){papers=next;rebuildChoices();selected();apply();mountResearchGraphics();}}catch(error){if(error.name!=='AbortError')root.dataset.source='built-snapshot';}finally{refreshing=false;}}
 on(window,'focus',refresh);refreshTimer=setInterval(refresh,15000);
 selected();rebuildChoices();apply();refresh();
 disposePublications=()=>{endDrag();alive=false;graphicCleanup();abort.abort();cancelAnimationFrame(frame);clearTimeout(fadeTimer);clearInterval(refreshTimer);observer.disconnect();resize.disconnect();disposePublications=()=>{};};
}
function mountPublicationSpecialGraphics(root){
 const entries=[...root.querySelectorAll('[data-pub-graphic]')].map(element=>({element,type:element.dataset.pubGraphic,visible:false,hover:false,time:0}));if(!entries.length)return ()=>{};
 const signalController=new AbortController(),signal=signalController.signal,reduced=matchMedia('(prefers-reduced-motion: reduce)');let frame=0,last=0,disposed=false;
 function stop(){cancelAnimationFrame(frame);frame=0;last=0;}
 function schedule(){if(!frame&&!disposed&&!reduced.matches&&!document.hidden&&entries.some(e=>e.visible))frame=requestAnimationFrame(tick);}
 function tick(now){frame=0;if(disposed||document.hidden||reduced.matches)return;const dt=last?Math.min(50,now-last):0;last=now;for(const e of entries)if(e.visible){e.time+=dt*(e.hover?1.25:.45);e.element.innerHTML=publicationSpecialGraphic({graphicType:e.type},e.time);}if(entries.some(e=>e.visible))schedule();else last=0;}
 const observer=new IntersectionObserver(records=>{for(const r of records)entries.find(e=>e.element===r.target).visible=r.isIntersecting;if(entries.some(e=>e.visible))schedule();else stop();});
 for(const e of entries){observer.observe(e.element);e.element.addEventListener('pointerenter',()=>e.hover=true,{signal});e.element.addEventListener('pointerleave',()=>e.hover=false,{signal});}
 document.addEventListener('visibilitychange',()=>{stop();schedule();},{signal});reduced.addEventListener('change',()=>{stop();schedule();},{signal});
 return ()=>{disposed=true;stop();observer.disconnect();signalController.abort();};
}
