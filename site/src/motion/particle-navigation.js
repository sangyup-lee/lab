let disposeParticleNavigation=()=>{};

function livingParticleTargets(particles,time,pointer,energy,mode){
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const targets=particles.map((p,i)=>{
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
 for(let pass=0;pass<3;pass++)for(let i=0;i<targets.length;i++)for(let j=i+1;j<targets.length;j++){
  const a=targets[i],b=targets[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),min=(a.r+b.r+.25)*.9;
  if(d<min){const ux=d>1e-5?dx/d:Math.cos(a.phase),uy=d>1e-5?dy/d:Math.sin(a.phase),push=(min-d)*.5;
   a.x-=ux*push;a.y-=uy*push;b.x+=ux*push;b.y+=uy*push;
  }
 }
 return targets.map((q,i)=>{
  const p=particles[i],dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy);
  if(d>8.5){q.x=p.x+dx/d*8.5;q.y=p.y+dy/d*8.5;}
  const r=Math.hypot(q.x-30,q.y-30),limit=27-q.r;
  if(r>limit){q.x=30+(q.x-30)/r*limit;q.y=30+(q.y-30)/r*limit;}
  const lx=q.x-pointer.x,ly=q.y-pointer.y,ld=Math.hypot(lx,ly),offset=1+3*q.depth;
  return {...q,shadowX:(ld>1e-5?lx/ld:Math.cos(q.phase))*offset,shadowY:(ld>1e-5?ly/ld:Math.sin(q.phase))*offset,blur:2+4*q.depth,alpha:clamp((.15+.1*q.depth)*energy,0,.25)};
 });
}

function mountParticleNavigation(){
 disposeParticleNavigation();
 const links=[...document.querySelectorAll('[data-particle-navigation]')];if(!links.length)return;
 const mq=matchMedia('(prefers-reduced-motion: reduce)'),cleanups=[];
 let raf=0,last=null,disposed=false;
 const listen=(el,type,fn)=>{el.addEventListener(type,fn);cleanups.push(()=>el.removeEventListener(type,fn));};
 const entries=links.map(link=>({link,disc:link.querySelector('.circular-particle-navigation-disc'),mode:link.dataset.particleNavigation,visible:false,time:0,energy:0,hover:false,focus:false,pointer:{x:30,y:30},target:{x:30,y:30},particles:[...link.querySelectorAll('circle')].map(el=>({el,x:+el.getAttribute('cx'),y:+el.getAttribute('cy'),r:+el.getAttribute('r'),opacity:+el.getAttribute('opacity'),dx:parseFloat(el.style.getPropertyValue('--particle-dx')),dy:parseFloat(el.style.getPropertyValue('--particle-dy')),current:null}))}));
 function reset(e){e.time=0;e.energy=0;e.pointer={x:30,y:30};for(const p of e.particles){p.current=null;p.el.setAttribute('cx',p.x);p.el.setAttribute('cy',p.y);p.el.setAttribute('r',p.r);p.el.setAttribute('opacity',p.opacity);p.el.style.filter='none';}}
 const running=()=>!disposed&&!document.hidden&&!mq.matches&&entries.some(e=>e.visible&&!e.link.hidden);
 function stop(){cancelAnimationFrame(raf);raf=0;last=null;}
 function sync(){if(!running()){stop();return;}if(!raf)raf=requestAnimationFrame(tick);}
 function tick(now){raf=0;if(!running()){last=null;return;}
  const dt=last===null?1/60:Math.min(.05,(now-last)/1000);last=now;
  const ease=1-Math.exp(-dt*4.8),lightEase=1-Math.exp(-dt*4.2);
  for(const e of entries)if(e.visible&&!e.link.hidden){
   e.time+=dt;e.energy+=((e.hover||e.focus?1:0)-e.energy)*(1-Math.exp(-dt*6));
   e.pointer.x+=(e.target.x-e.pointer.x)*ease;e.pointer.y+=(e.target.y-e.pointer.y)*ease;
   const targets=livingParticleTargets(e.particles,e.time,e.pointer,e.energy,e.mode);
   targets.forEach((q,i)=>{const p=e.particles[i];
    if(!p.current)p.current={...q,x:p.x,y:p.y,r:p.r,opacity:p.opacity,shadowX:0,shadowY:0,alpha:0};
    for(const key of ['x','y','r','opacity','shadowX','shadowY','blur','alpha'])p.current[key]+=(q[key]-p.current[key])*(key.startsWith('shadow')?lightEase:ease);
    const c=p.current;p.el.setAttribute('cx',c.x.toFixed(3));p.el.setAttribute('cy',c.y.toFixed(3));p.el.setAttribute('r',c.r.toFixed(3));p.el.setAttribute('opacity',c.opacity.toFixed(3));
    p.el.style.filter=`drop-shadow(${c.shadowX.toFixed(3)}px ${c.shadowY.toFixed(3)}px ${c.blur.toFixed(3)}px rgba(67,92,122,${c.alpha.toFixed(4)}))`;
   });
  }sync();
 }
 const io=new IntersectionObserver(records=>{for(const r of records){const e=entries.find(e=>e.link===r.target);e.visible=r.isIntersecting;}sync();});
 for(const e of entries){e.link.dataset.living='true';for(const p of e.particles){p.el.style.transition='none';p.el.style.transform='none';p.el.style.filter='none';}io.observe(e.link);
  const move=event=>{if(event.pointerType==='touch')return;const r=e.disc.getBoundingClientRect();if(!r.width||!r.height)return;e.target={x:Math.max(0,Math.min(60,(event.clientX-r.left)*60/r.width)),y:Math.max(0,Math.min(60,(event.clientY-r.top)*60/r.height))};e.hover=true;sync();};
  listen(e.link,'pointerenter',move);listen(e.link,'pointermove',move);
  listen(e.link,'pointerleave',()=>{e.hover=false;e.target={x:30,y:30};});
  listen(e.link,'pointercancel',()=>{e.hover=false;e.target={x:30,y:30};});
  listen(e.link,'focus',()=>{e.focus=true;sync();});listen(e.link,'blur',()=>{e.focus=false;});
 }
 listen(document,'visibilitychange',sync);
 listen(mq,'change',()=>{stop();entries.forEach(reset);sync();});
 disposeParticleNavigation=()=>{disposed=true;stop();io.disconnect();cleanups.forEach(fn=>fn());entries.forEach(e=>{reset(e);delete e.link.dataset.living;for(const p of e.particles){p.el.style.removeProperty('filter');p.el.style.removeProperty('transform');p.el.style.removeProperty('transition');}});};
 sync();
}
