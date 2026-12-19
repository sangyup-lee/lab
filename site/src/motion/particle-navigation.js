let disposeParticleNavigation=()=>{};

function livingSatelliteTarget(p,i,particles,time,pointer,energy){
 const core=p.role==='core'?p:particles.find(q=>q.role==='core'&&q.group===p.group);
 const g=core.seed??p.group,phase=(p.seed??i)*2.399963,scale=p.motionScale??1,near=Math.exp(-((core.x-pointer.x)**2+(core.y-pointer.y)**2)/1800);
 const reaction=.55;
 const cx=core.x+scale*(.5*Math.sin(time*(.19+g*.025)+g*1.7)+energy*(pointer.x-core.x)*reaction*near);
 const cy=core.y+scale*(.45*Math.cos(time*(.17+g*.02)+g*1.3)+energy*(pointer.y-core.y)*reaction*near);
 const isCore=p.role==='core',depth=isCore?.78+.17*(.5+.5*Math.sin(g*1.9)):.2+.45*(.5+.5*Math.sin(phase));
 if(isCore)return {x:cx,y:cy,r:p.r*(1+energy*(.12+.08*near)),opacity:p.opacity,depth,phase};
 const anchor=core.current||{x:cx,y:cy},rx=p.x-core.x,ry=p.y-core.y,converge=energy*(.16+.1*near);
 return {x:anchor.x+rx*(1-converge)+scale*(.45*Math.sin(time*(.28+(p.seed??i)%5*.04)+phase)+energy*(pointer.x-p.x)*near*.04),
  y:anchor.y+ry*(1-converge)+scale*(.4*Math.cos(time*(.25+(p.seed??i)%7*.03)+phase*.83)+energy*(pointer.y-p.y)*near*.04),
  r:p.r*(1+.12*depth*energy),opacity:p.opacity*(1-.06*(1-depth)*energy),depth,phase};
}

function livingParticleTargets(particles,time,pointer,energy,mode){
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const clustered=mode==='converge'&&particles.some(p=>p.role==='core');
 const targets=particles.map((p,i)=>{
  if(clustered)return livingSatelliteTarget(p,i,particles,time,pointer,energy);
  const depth=.5+.5*Math.sin(i*2.399963+.8),phase=i*2.399963;
  const ambient=.55+.8*(.5+.5*Math.sin(i*1.31));
  const ax=ambient*(.7*Math.sin(time*(.38+i%7*.055)+phase)+.3*Math.sin(time*.23+i)),ay=ambient*Math.cos(time*(.32+i%5*.07)+phase*.83);
  const vx=p.x-pointer.x,vy=p.y-pointer.y,d=Math.hypot(vx,vy),near=Math.exp(-d*d/380);
  const sign=mode==='expand'?1:-1,force=near*Math.min(6,d*.32)*(.45+.55*depth);
  let dx=energy*(p.dx+sign*vx/(d||1)*force+(pointer.x-30)*(.025+.045*depth));
  let dy=energy*(p.dy+sign*vy/(d||1)*force+(pointer.y-30)*(.025+.045*depth));
  const motion=Math.hypot(dx,dy);if(motion>7){dx*=7/motion;dy*=7/motion;}
  return {x:p.x+ax+dx,y:p.y+ay+dy,r:p.r*(1+.22*depth*energy),opacity:p.opacity*(1-.1*(1-depth)*energy),depth,phase};
 });
 // Local separation keeps the converging field from collapsing into a single point.
 for(let pass=0;pass<(clustered?6:3);pass++)for(let i=0;i<targets.length;i++)for(let j=i+1;j<targets.length;j++){
  const a=targets[i],b=targets[j],pa=particles[i],pb=particles[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
  const min=clustered&&pa.role==='core'&&pb.role==='core'&&pa.extent&&pb.extent?Math.max((pa.extent+pb.extent)*(.9-.2*energy),a.r+b.r+2.2*(pa.motionScale??1)):(a.r+b.r+.25*(clustered?(pa.motionScale??1):1))*.9;
  if(d<min){const ux=d>1e-5?dx/d:Math.cos(a.phase),uy=d>1e-5?dy/d:Math.sin(a.phase),push=(min-d)*.5;
   a.x-=ux*push;a.y-=uy*push;b.x+=ux*push;b.y+=uy*push;
  }
 }
 return targets.map((q,i)=>{
  const p=particles[i],dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy);
  const maxMove=clustered?(p.role==='core'?Math.min(8,(p.extent??9)*1.25):Math.min(11,(p.extent??9)*1.8)):8.5;
  if(d>maxMove){q.x=p.x+dx/d*maxMove;q.y=p.y+dy/d*maxMove;}
  const r=Math.hypot(q.x-30,q.y-30),limit=27-q.r;
  if(r>limit){q.x=30+(q.x-30)/r*limit;q.y=30+(q.y-30)/r*limit;}
  const core=p.role==='core',lx=q.x-pointer.x,ly=q.y-pointer.y,ld=Math.hypot(lx,ly),offset=clustered?(core?2+2*q.depth:1+2*q.depth):1+3*q.depth;
  return {...q,shadowX:(ld>1e-5?lx/ld:Math.cos(q.phase))*offset,shadowY:(ld>1e-5?ly/ld:Math.sin(q.phase))*offset,blur:clustered?(core?4+2*q.depth:2+2*q.depth):2+4*q.depth,alpha:clamp((clustered?(core?.18+.07*q.depth:.12+.06*q.depth):.15+.1*q.depth)*energy,0,.25)};
 });
}

function mountParticleNavigation(){
 disposeParticleNavigation();
 const links=[...document.querySelectorAll('[data-particle-navigation]')];if(!links.length)return;
 const mq=matchMedia('(prefers-reduced-motion: reduce)'),cleanups=[];
 let raf=0,last=null,disposed=false;
 const listen=(el,type,fn)=>{el.addEventListener(type,fn);cleanups.push(()=>el.removeEventListener(type,fn));};
 const readParticle=el=>({el,id:el.dataset?.particleId,x:+el.getAttribute('cx'),y:+el.getAttribute('cy'),r:+el.getAttribute('r'),opacity:+el.getAttribute('opacity'),dx:parseFloat(el.style.getPropertyValue('--particle-dx')),dy:parseFloat(el.style.getPropertyValue('--particle-dy')),role:el.dataset?.particleRole,group:el.dataset?.researchAreaId??Number(el.dataset?.particleGroup),seed:el.dataset?.particleSeed===undefined?undefined:Number(el.dataset.particleSeed),inertia:Number(el.dataset?.particleInertia)||1,extent:Number(el.dataset?.particleExtent)||undefined,motionScale:Number(el.dataset?.particleMotionScale)||1,current:null});
 const entries=links.map(link=>({link,disc:link.querySelector('.circular-particle-navigation-disc'),mode:link.dataset.particleNavigation,visible:false,time:0,energy:0,hover:false,focus:false,pointer:{x:30,y:30},target:{x:30,y:30},particles:[...link.querySelectorAll('circle')].map(readParticle)}));
 let atlasRequest=null,atlasRevision=typeof researchData!=='undefined'?JSON.stringify(researchAtlasData(researchData)):'';
 function updateAtlas(data){
  const normalized=researchAtlasData(data),revision=JSON.stringify(normalized);if(revision===atlasRevision)return;
  const points=researchAtlasParticles(normalized);atlasRevision=revision;
  for(const e of entries.filter(e=>e.mode==='converge')){
   const svg=e.disc.querySelector('svg'),old=new Map(e.particles.map(p=>[p.id,p]));
   e.particles=points.map(point=>{
    const saved=old.get(point.id),el=saved?.el||document.createElementNS('http://www.w3.org/2000/svg','circle');old.delete(point.id);
    const attributes=researchAtlasAttributes(point);for(const [key,value] of Object.entries(attributes))if(!saved||!['cx','cy','r','opacity','style'].includes(key))el.setAttribute(key,String(value));
    if(!saved)svg.appendChild(el);
    const p={...point,el,current:saved?.current||{...point,r:0,opacity:0,shadowX:0,shadowY:0,blur:3,alpha:0}};
    el.style.transition='none';el.style.transform='none';el.style.filter=saved?.el.style.filter||'none';return p;
   });old.forEach(p=>p.el.remove());
   if(mq.matches)reset(e);
  }sync();
 }
 async function refreshAtlas(){
  if(disposed||document.hidden||atlasRequest||!entries.some(e=>e.mode==='converge'&&e.visible)||typeof fetch!=='function')return;
  atlasRequest=new AbortController();
  try{const response=await fetch('./research-atlas.json',{cache:'no-store',signal:atlasRequest.signal});if(!response.ok)return;const data=await response.json();if(!disposed)updateAtlas(data);}catch{}finally{atlasRequest=null;}
 }
 function reset(e){e.time=0;e.energy=0;e.pointer={x:30,y:30};for(const p of e.particles){p.current=null;p.el.setAttribute('cx',p.x);p.el.setAttribute('cy',p.y);p.el.setAttribute('r',p.r);p.el.setAttribute('opacity',p.opacity);p.el.style.filter='none';}}
 const running=()=>!disposed&&!document.hidden&&!mq.matches&&entries.some(e=>e.visible&&!e.link.hidden);
 function stop(){cancelAnimationFrame(raf);raf=0;last=null;}
 function sync(){if(!running()){stop();return;}if(!raf)raf=requestAnimationFrame(tick);}
 function tick(now){raf=0;if(!running()){last=null;return;}
  const dt=last===null?1/60:Math.min(.05,(now-last)/1000);last=now;
  const ease=1-Math.exp(-dt*4.8),lightEase=1-Math.exp(-dt*4.2);
  for(const e of entries)if(e.visible&&!e.link.hidden){
   const active=e.hover||e.focus,returning=e.mode==='converge'&&!active;
   e.time+=dt;e.energy+=((active?1:0)-e.energy)*(1-Math.exp(-dt*(returning?1.6:6)));
   e.pointer.x+=(e.target.x-e.pointer.x)*ease;e.pointer.y+=(e.target.y-e.pointer.y)*ease;
   const targets=livingParticleTargets(e.particles,e.time,e.pointer,e.energy,e.mode);
   targets.forEach((q,i)=>{const p=e.particles[i];
    if(!p.current)p.current={...q,x:p.x,y:p.y,r:p.r,opacity:p.opacity,shadowX:0,shadowY:0,alpha:0};
    const positionEase=p.role==='core'?1-Math.exp(-dt*(returning?1.2:2.8)/(p.inertia||1)):p.role==='satellite'?1-Math.exp(-dt*(returning?1.8:4.8)/(p.inertia||1)):ease;
    for(const key of ['x','y','r','opacity','shadowX','shadowY','blur','alpha'])p.current[key]+=(q[key]-p.current[key])*(key.startsWith('shadow')?lightEase:(key==='x'||key==='y')?positionEase:ease);
    const c=p.current;p.el.setAttribute('cx',c.x.toFixed(3));p.el.setAttribute('cy',c.y.toFixed(3));p.el.setAttribute('r',c.r.toFixed(3));p.el.setAttribute('opacity',c.opacity.toFixed(3));
    p.el.style.filter=`drop-shadow(${c.shadowX.toFixed(3)}px ${c.shadowY.toFixed(3)}px ${c.blur.toFixed(3)}px rgba(67,92,122,${c.alpha.toFixed(4)}))`;
   });
  }sync();
 }
 const io=new IntersectionObserver(records=>{for(const r of records){const e=entries.find(e=>e.link===r.target);e.visible=r.isIntersecting;}sync();refreshAtlas();});
 for(const e of entries){e.link.dataset.living='true';for(const p of e.particles){p.el.style.transition='none';p.el.style.transform='none';p.el.style.filter='none';}io.observe(e.link);
  const move=event=>{if(event.pointerType==='touch')return;const r=e.disc.getBoundingClientRect();if(!r.width||!r.height)return;e.target={x:Math.max(0,Math.min(60,(event.clientX-r.left)*60/r.width)),y:Math.max(0,Math.min(60,(event.clientY-r.top)*60/r.height))};e.hover=true;sync();};
  listen(e.link,'pointerenter',move);listen(e.link,'pointermove',move);
  const leave=()=>{e.hover=false;if(e.mode!=='converge')e.target={x:30,y:30};};
  listen(e.link,'pointerleave',leave);
  listen(e.link,'pointercancel',leave);
  listen(e.link,'focus',()=>{e.focus=true;sync();});listen(e.link,'blur',()=>{e.focus=false;});
 }
 listen(document,'visibilitychange',()=>{sync();refreshAtlas();});
 listen(document,'ccai:research-updated',event=>{if(event.detail)updateAtlas(event.detail);});
 listen(mq,'change',()=>{stop();entries.forEach(reset);sync();});
 const atlasPoll=entries.some(e=>e.mode==='converge')&&typeof fetch==='function'?setInterval(refreshAtlas,30000):0;
 disposeParticleNavigation=()=>{disposed=true;stop();if(atlasPoll)clearInterval(atlasPoll);atlasRequest?.abort();io.disconnect();cleanups.forEach(fn=>fn());entries.forEach(e=>{reset(e);delete e.link.dataset.living;for(const p of e.particles){p.el.style.removeProperty('filter');p.el.style.removeProperty('transform');p.el.style.removeProperty('transition');}});};
 sync();
}
