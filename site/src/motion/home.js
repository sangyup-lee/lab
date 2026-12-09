let disposeSignature=()=>{};
// Cycle color, size and random grouping, each followed by dispersion.
// Both envelopes reach zero between modes, so regrouping never teleports dots.
function signaturePhase(t){
 const half=Math.floor(t/10),phase=t-half*10;
 const smooth=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)};
 return {mode:['color','size','random'][half%3],cycle:half,
   gather:smooth((phase-1)/2.5)*(1-smooth((phase-5.5)/2.5)),
   scatter:smooth((phase-5.5)/1.3)*(1-smooth((phase-8.5)/1.5))};
}
function createSignaturePlan(particles,cycle,mode){
 const count=1+Math.floor(Math.random()*5),angle=Math.random()*Math.PI*2;
 const ordered=[...particles];
 if(mode==='size')ordered.sort((a,b)=>a.size-b.size);
 else if(mode==='color')ordered.sort((a,b)=>a.colorGroup-b.colorGroup);
 else for(let i=ordered.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[ordered[i],ordered[j]]=[ordered[j],ordered[i]];}
 const groups=[];
 ordered.forEach((p,rank)=>{
   // Keep each palette family together; size/random groups use balanced ranks.
   groups[p.index]=mode==='color'?Math.min(count-1,Math.floor(p.colorGroup*count/5)):Math.min(count-1,Math.floor(rank*count/particles.length));
 });
 return {cycle,seed:Math.random()*1000,groups,centers:Array.from({length:count},(_,g)=>({
   angle:angle+g*Math.PI*2/count+(Math.random()-.5)*.22,
   radius:count===1?0:.24+Math.random()*.035,drift:Math.random()*Math.PI*2
 }))};
}
function mountSignature(){
 disposeSignature();
 const figure=document.querySelector('#signature-motion'); if(!figure)return;
 const c=figure.querySelector('canvas'), fallback=figure.querySelector('svg'), button=figure.querySelector('button');
 const ctx=c.getContext('2d'); if(!ctx)return;
 c.dataset.motion='C Random Grouping';
 const interactive=true,dark=false,speed=.75;
 // Home: color → disperse → size → disperse → random → disperse.
 const palette=['#233B60','#2457E7','#557EA8','#278C91','#7565A8','#B87949','#9CAEC4'];
 function randomUnit(i,k){const v=Math.sin((i+1)*127.1+k*311.7)*43758.5453;return v-Math.floor(v);}
 const colorGroups=[0,0,1,2,3,4,1];
 const particles=Array.from({length:125},(_,i)=>({
   index:i,colorGroup:colorGroups[Math.floor(randomUnit(i,2)*palette.length)],
   x:Math.cos(randomUnit(i,5)*Math.PI*2)*Math.sqrt(randomUnit(i,4))*.40,
   y:Math.sin(randomUnit(i,5)*Math.PI*2)*Math.sqrt(randomUnit(i,4))*.40,
   vx:0,vy:0,angle:Math.random()*Math.PI*2,
   turn:0,until:0,pace:.065+Math.random()*.13,
   size:1.2+4.7*Math.pow(randomUnit(i,1),2.2),
   color:palette[Math.floor(randomUnit(i,2)*palette.length)],alpha:.62+.36*randomUnit(i,3)
 }));
 let plan=null;
 function advance(o,dt){
   if(!dt)return;
   const m=Math.min(o.w,o.h);if(!m)return;
   const lean=1-Math.exp(-dt*3.5);
   o.leanX+=((o.hover?o.x:0)-o.leanX)*lean;
   o.leanY+=((o.hover?o.y:0)-o.leanY)*lean;
   const phase=signaturePhase(o.t);
   if(!plan||plan.cycle!==phase.cycle){
     plan=createSignaturePlan(particles,phase.cycle,phase.mode);
   }
   for(const p of particles){
     p.until-=dt;
     if(p.until<=0){p.until=.5+Math.random()*2.4;p.turn=(Math.random()-.5)*3.6;p.pace=.045+Math.random()*.19;}
     p.angle+=p.turn*dt;
     let ax=Math.cos(p.angle)*p.pace,ay=Math.sin(p.angle)*p.pace;
     ax*=1-phase.gather*.84;ay*=1-phase.gather*.84;
     const center=plan.centers[plan.groups[p.index]];
     const theta=center.angle+Math.sin(o.t*.22+center.drift)*.10;
     const radius=.035+.065*Math.sqrt(randomUnit(p.index,8));
     const orbit=randomUnit(p.index,9)*Math.PI*2+o.t*(.12+randomUnit(p.index,10)*.12);
     const tx=Math.cos(theta)*center.radius*o.w/m+Math.cos(orbit)*radius;
     const ty=Math.sin(theta)*center.radius*o.h/m+Math.sin(orbit)*radius;
     ax+=(tx-p.x)*phase.gather*1.35;ay+=(ty-p.y)*phase.gather*1.35;
     // A soft boundary returns wandering particles without abrupt rebounds.
     const lx=o.w/m*.44,ly=o.h/m*.44;
     // Fresh independent destinations loosen the groups, with wandering retained.
     const freeX=(randomUnit(p.index,plan.seed)-.5)*1.64*lx;
     const freeY=(randomUnit(p.index,plan.seed+1)-.5)*1.64*ly;
     ax+=(freeX-p.x)*phase.scatter*.85;ay+=(freeY-p.y)*phase.scatter*.85;
     const boundary=Math.max(0,Math.hypot(p.x/lx,p.y/ly)-.78)*.8;
     ax-=p.x/lx*boundary;ay-=p.y/ly*boundary;
     if(interactive){const dx=p.x-(o.x-o.leanX*.035)*o.w/m,dy=p.y-(o.y-o.leanY*.035)*o.h/m,d=Math.hypot(dx,dy);if(o.hover&&d<.34&&d>.001){const f=(1-d/.34)*.60;ax+=dx/d*f;ay+=dy/d*f;}}
     const blend=1-Math.exp(-dt*2.8);p.vx+=(ax-p.vx)*blend;p.vy+=(ay-p.vy)*blend;
     p.x+=p.vx*dt;p.y+=p.vy*dt;
     const extent=Math.hypot(p.x/lx,p.y/ly);
     if(extent>1){p.x/=extent;p.y/=extent;p.vx*=.65;p.vy*=.65;}
   }
 }
 function draw(o){
   const {ctx,w,h}=o;if(!w||!h)return;ctx.clearRect(0,0,w,h);
   const m=Math.min(w,h),n=w<380?90:125;
   for(let i=0;i<n;i++){const p=particles[i];
     const size=p.size*Math.min(1.15,Math.max(.75,m/360));
     ctx.beginPath();ctx.arc(w*.5+p.x*m+o.leanX*w*.035,h*.5+p.y*m+o.leanY*h*.035,size,0,Math.PI*2);
     ctx.fillStyle=p.color;ctx.globalAlpha=p.alpha;ctx.fill();
   }ctx.globalAlpha=1;
 }

 const mq=matchMedia('(prefers-reduced-motion: reduce)');
 const o={c,ctx,id:'C',t:0,x:0,y:0,w:0,h:0,hover:false,leanX:0,leanY:0};
 let playing=!mq.matches,visible=true,raf=0,last=0;
 c.hidden=false; fallback.style.display='none';if(button)button.hidden=false;
 function resize(){const r=c.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2),oldM=Math.min(o.w,o.h),oldX=oldM?o.w/oldM:1,oldY=oldM?o.h/oldM:1;o.w=r.width;o.h=r.height;const m=Math.min(o.w,o.h);if(m)for(const p of particles){const sx=o.w/m/oldX,sy=o.h/m/oldY;p.x*=sx;p.y*=sy;p.vx*=sx;p.vy*=sy;}c.width=Math.max(1,Math.round(r.width*d));c.height=Math.max(1,Math.round(r.height*d));ctx.setTransform(d,0,0,d,0,0);draw(o);}
 function tick(now){raf=0;if(!playing||!visible||document.hidden)return;const dt=last?Math.min((now-last)/1000,.05):0;last=now;o.t+=dt*speed;advance(o,dt*speed);draw(o);raf=requestAnimationFrame(tick);}
 function sync(){cancelAnimationFrame(raf);raf=0;last=0;if(button)button.textContent=playing?'Pause motion':'Play motion';if(playing&&visible&&!document.hidden)raf=requestAnimationFrame(tick);}
 function move(e){if(!playing)return;const r=c.getBoundingClientRect();o.hover=true;o.x=(e.clientX-r.left)/r.width-.5;o.y=(e.clientY-r.top)/r.height-.5;}
 function leave(){o.x=o.y=0;o.hover=false;}
 function toggle(){playing=!playing;sync();}
 function preference(){playing=!mq.matches;sync();}
 const ro=new ResizeObserver(resize);ro.observe(c);
 const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()});io.observe(c);
 c.addEventListener('pointermove',move);c.addEventListener('pointerleave',leave);button?.addEventListener('click',toggle);mq.addEventListener('change',preference);document.addEventListener('visibilitychange',sync);
 resize();sync();
 disposeSignature=()=>{cancelAnimationFrame(raf);ro.disconnect();io.disconnect();mq.removeEventListener('change',preference);document.removeEventListener('visibilitychange',sync);};
}


