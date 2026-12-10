let disposeEmergentConvergence=()=>{};
// Offline destinations sampled from Natural Earth 1:50m land, public domain.
function createEmergentEarth(destinations=emergentEarthGeography.points){
 const points=destinations.map(([lon,lat,kind])=>{
   const latitude=lat*Math.PI/180,a=(lon-15)*Math.PI/180;
   return {x:Math.cos(latitude)*Math.sin(a),y:-Math.sin(latitude),z:Math.cos(latitude)*Math.cos(a),land:kind!==0,coast:kind===2};
 });
 return points.map((_,i)=>points[(i*137)%points.length]);
}
function emergentEase(u){return u*u*u*(u*(u*6-15)+10);}
function emergentEarthBlend(t,index=null){
 const phase=((t%48000)+48000)%48000;
 const releasing=phase>27000;
 let u=releasing?Math.min(1,(phase-27000)/7000):Math.max(0,Math.min(1,(phase-4000)/5000));
 // Small per-particle offsets avoid one rigid, simultaneous collapse/explosion.
 const delay=index===null?0:.1*(.5+.5*Math.sin(index*2.399));
 u=Math.max(0,Math.min(1,(u-delay)/(1-delay)));
 const eased=emergentEase(u);
 return releasing?1-eased:eased;
}
function emergentEarthAngle(t){
 const phase=((t%48000)+48000)%48000,elapsed=Math.max(0,phase-9000);
 const integral=u=>u*u*u*u*(u*u-3*u+2.5),speed=Math.PI*2/17000;
 if(elapsed<2000)return speed*2000*integral(elapsed/2000);
 if(phase<=27000)return speed*(elapsed-1000);
 // Keep the angular velocity at release; slow only while the globe dissolves.
 const u=Math.min(1,(phase-27000)/7000);
 return Math.PI*2+speed*7000*(u-integral(u));
}
function emergentDetailWeight(t,index=0){
 const phase=((t%48000)+48000)%48000,delay=900*(.5+.5*Math.sin(index*2.399));
 // Keep every detail visible through the entire seven-second globe breakup.
 const releasing=phase>34000;
 const u=releasing?(phase-34000-delay)/(10000-delay):(phase-4200-delay)/(6800-delay);
 const weight=emergentEase(Math.max(0,Math.min(1,u)));
 return releasing?1-weight:weight;
}
function createEmergentDetailParents(earth,details){
 const count=earth.length/3;
 return details.map((point,i)=>{
   const start=(i%3)*count;let best=start,distance=Infinity;
   for(let j=start;j<start+count;j++){
     const candidate=earth[j];if(!candidate.land||candidate.coast!==point.coast)continue;
     const d=(point.x-candidate.x)**2+(point.y-candidate.y)**2+(point.z-candidate.z)**2;
     if(d<distance){best=j;distance=d;}
   }
   return best;
 });
}
function emergentDetailPosition(anchor,target,weight){
 const separation=emergentEase(Math.max(0,Math.min(1,(weight-.12)/.88)));
 return {x:anchor.x+(target.x-anchor.x)*separation,y:anchor.y+(target.y-anchor.y)*separation,
   depth:anchor.depth+(target.depth-anchor.depth)*separation,separation};
}
function projectEmergentEarth(p,angle,pitch=0){
 const co=Math.cos(angle),si=Math.sin(angle),x=p.x*co+p.z*si,z=p.z*co-p.x*si;
 const y=p.y*Math.cos(pitch)-z*Math.sin(pitch),depth=p.y*Math.sin(pitch)+z*Math.cos(pitch);
 const tilt=-.18,scale=1/(1-depth*.16);
 const face=Math.max(0,Math.min(1,(depth+.08)/.22)),visibility=face*face*(3-2*face);
 return {x:500+158*(x*Math.cos(tilt)-y*Math.sin(tilt))*scale,
  y:190+158*(x*Math.sin(tilt)+y*Math.cos(tilt))*scale,depth,
  size:(.8+.2*depth)*scale,
  alpha:(p.land?.035:.015)+visibility*(p.land?.565+.4*Math.max(0,depth):.20+.16*Math.max(0,depth))};
}
// Smooth independent random destinations; no per-frame jitter or teleporting.
function emergentWander(index,t,seed){
 const unit=k=>{const v=Math.sin((index+1)*127.1+k*311.7+seed)*43758.5453;return v-Math.floor(v)};
 const noise=(time,salt)=>{const k=Math.floor(time),f=time-k,s=emergentEase(f);return ((1-s)*unit(k+salt)+s*unit(k+salt+1))*2-1};
 const time=t/(1600+unit(71)*1800),ramp=1-Math.exp(-t*.001);
 return {x:noise(time+unit(72)*30,10)*(42+unit(73)*32)*ramp,y:noise(time*.83+unit(74)*30,100)*(24+unit(75)*20)*ramp};
}
// Preserve the original repulsion; magnetic mode approaches without collapsing dots.
function emergentPointerInfluence(distance,blend,pointer,direction=1){
 const strength=45*Math.exp(-distance*distance/(2*130*130))*pointer.strength*(1-.7*blend);
 return direction>=0?strength*direction:-Math.min(distance*.72,strength*-direction*2.4);
}
// User-supplied Emergent Convergence equation, in 1000 × 380 logical pixels.
function drawEmergentConvergence(ctx,t,effects=null){
 const colors = ['#926B5B', '#648CB8', '#64766A'];
 ctx.clearRect(0, 0, 1000, 380);
 const formation=effects&&effects.earth?emergentEarthBlend(t):0;
 const phaseTime=((t%48000)+48000)%48000,detailRelease=phaseTime>=27000&&phaseTime<44000;
 const angle=formation||detailRelease?emergentEarthAngle(t)+(effects?.rotation?.yaw||0):0,particles=[];
 const count=effects&&effects.earth?effects.earth.length/3:150;
 for (let g = 0; g < 3; g++) {
   for (let j = 0; j < count; j++) {
     const index=g*count+j,blend=effects&&effects.earth?emergentEarthBlend(t,index):0;
     const u = j / (count-1);
     const phase = j * 2.399 + g * 2.094 + t * 0.00024;
     const s = 0.5 + 0.5 * Math.sin(t * 0.00035);
     const r = 25 + 90 * Math.sqrt(u);
     const gx = (g - 1) * 250 * (0.22 + 0.78 * s);
     let x = 500 + gx
       + r * 1.6 * Math.cos(phase)
       + 20 * Math.sin(t * 0.0006 + j * 0.37);
     let y = 190
       + r * Math.sin(phase)
       + 20 * Math.cos(t * 0.0005 + j * 0.52);
     // More fine-grained dots define coastlines without doubling the visual mass.
     const detailed=!!(effects&&effects.earth);
     const radius = (detailed?.65:1) + (detailed?1.75:3.5)
       * Math.pow(0.5 + 0.5 * Math.sin(j * 1.71), 4);
     let earthAlpha=1,earthSize=1,depth=0;
     if(effects){
       // A fully formed globe no longer needs random-drift calculations.
       if(blend<1){const drift=emergentWander(g*count+j,t,effects.seed),freedom=.65+.35*s;
         x+=drift.x*freedom;y+=drift.y*freedom;}
       if(blend){
         const p=projectEmergentEarth(effects.earth[g*count+j],angle,effects.rotation?.pitch||0);depth=p.depth;
         const dx=p.x-x,dy=p.y-y,distance=Math.max(1,Math.hypot(dx,dy));
         // A restrained curved path eases into the coast and back into free flow.
         const arc=12*Math.sin(index*2.399)*16*blend*blend*(1-blend)*(1-blend);
         x+=dx*blend-dy/distance*arc;y+=dy*blend+dx/distance*arc;
         earthAlpha=1+(p.alpha-1)*blend;earthSize=1+(p.size-1)*blend;
       }
       const pointer=effects.pointer;
       if(pointer&&pointer.strength>0&&!effects.rotation?.dragging){
         const dx=x-pointer.x,dy=y-pointer.y,d=Math.hypot(dx,dy);
         const influence=emergentPointerInfluence(d,blend,pointer,effects.interaction?.direction??1);
         x+=(d>.001?dx/d:Math.cos(phase))*influence;
         y+=(d>.001?dy/d:Math.sin(phase))*influence;
       }
       const extent=Math.hypot((x-500)/480,(y-190)/180);
       if(extent>1){x=500+(x-500)/extent;y=190+(y-190)/extent;}
     }
     particles.push({x,y,radius:radius*earthSize,color:colors[g],alpha:(0.4+0.45*Math.pow(Math.sin(j*.7),2))*earthAlpha,depth});
   }
 }
 // Globe-only detail never changes the identities or paths of the 3000 base dots.
 if(effects&&effects.detailEarth&&(formation||detailRelease)){
   const parents=effects.detailParents||(effects.detailParents=createEmergentDetailParents(effects.earth,effects.detailEarth));
   effects.detailEarth.forEach((point,i)=>{
     const index=3000+i,blend=emergentEarthBlend(t,index),weight=emergentDetailWeight(t,i);
     if(weight<=0)return;
     const anchor=particles[parents[i]],p=projectEmergentEarth(point,angle,effects.rotation?.pitch||0);
     const pointer=effects.pointer;
     if(pointer&&pointer.strength>0&&!effects.rotation?.dragging){
       const dx=p.x-pointer.x,dy=p.y-pointer.y,d=Math.hypot(dx,dy);
       const influence=emergentPointerInfluence(d,blend,pointer,effects.interaction?.direction??1);
       p.x+=(d>.001?dx/d:Math.cos(i))*influence;p.y+=(d>.001?dy/d:Math.sin(i))*influence;
     }
     // Position follows the base breakup; visibility has its own later clock.
     const releasing=phaseTime>=27000,positionBlend=releasing?blend:weight;
     const joined=emergentDetailPosition(anchor,p,positionBlend);
     if(releasing&&blend<1){
       const drift=emergentWander(index,t,effects.seed);
       joined.x+=drift.x*.25*(1-blend);joined.y+=drift.y*.25*(1-blend);
       const extent=Math.hypot((joined.x-500)/480,(joined.y-190)/180);
       if(extent>1){joined.x=500+(joined.x-500)/extent;joined.y=190+(joined.y-190)/extent;}
     }
     const variation=Math.pow(Math.sin(i*1.71),2),radius=(point.coast?.6+.7*variation:.55+.5*variation);
     const targetAlpha=(.6+.25*variation)*p.alpha,joinedAlpha=releasing?anchor.alpha*(.75+.2*variation):Math.min(anchor.alpha,targetAlpha);
     const size=releasing?1+(p.size-1)*blend:p.size;
     particles.push({x:joined.x,y:joined.y,radius:radius*size*(.25+.75*weight),color:anchor.color,
       alpha:(joinedAlpha+(targetAlpha-joinedAlpha)*joined.separation)*weight,depth:joined.depth});
   });
 }
 // Paint the far side first; near particles remain visually in front.
 if(formation)particles.sort((a,b)=>a.depth-b.depth);
 for(const p of particles){ctx.beginPath();ctx.arc(p.x,p.y,p.radius,0,Math.PI*2);ctx.fillStyle=p.color;ctx.globalAlpha=p.alpha;ctx.fill();}
 ctx.globalAlpha = 1;
}
function mountEmergentConvergence(){
 disposeEmergentConvergence();
 const c=document.querySelector('#emergent-convergence canvas');if(!c)return;
 const ctx=c.getContext('2d');if(!ctx)return;
 c.dataset.motion='Emergent Convergence';
 const mq=matchMedia('(prefers-reduced-motion: reduce)');
 let time=0,last=null,raf=0,visible=true;
 const pointer={x:500,y:190,targetX:500,targetY:190,strength:0,target:0};
 const rotation={yaw:0,pitch:0,targetYaw:0,targetPitch:0,dragging:false};
 const interaction={direction:1,target:1};
 const modes=[...document.querySelectorAll('#emergent-convergence [data-pointer-mode]')];
 const effects={seed:Math.random()*1000,pointer,interaction,earth:createEmergentEarth(),detailEarth:createEmergentEarth(emergentEarthGeography.detailPoints),rotation};
 effects.detailParents=createEmergentDetailParents(effects.earth,effects.detailEarth);
 let dragId=null,dragX=0,dragY=0;
 function draw(){c.dataset.earthReady=String(emergentEarthBlend(time)===1&&!mq.matches);drawEmergentConvergence(ctx,time,effects)}
 function tick(now){
   raf=0;if(mq.matches||!visible||document.hidden)return;
   const dt=last===null?0:Math.max(0,now-last);if(!rotation.dragging)time+=dt;
   const follow=1-Math.exp(-dt*.008),fade=1-Math.exp(-dt*.005);
   pointer.x+=(pointer.targetX-pointer.x)*follow;pointer.y+=(pointer.targetY-pointer.y)*follow;
   pointer.strength+=(pointer.target-pointer.strength)*fade;
   interaction.direction+=(interaction.target-interaction.direction)*fade;
   rotation.yaw+=(rotation.targetYaw-rotation.yaw)*follow;rotation.pitch+=(rotation.targetPitch-rotation.pitch)*follow;
   last=now;draw();raf=requestAnimationFrame(tick);
 }
 function sync(){cancelAnimationFrame(raf);raf=0;last=null;c.dataset.earthReady=String(emergentEarthBlend(time)===1&&!mq.matches);if(mq.matches||!visible||document.hidden)endDrag();if(!mq.matches&&visible&&!document.hidden)raf=requestAnimationFrame(tick);}
 function position(e){
   const r=c.getBoundingClientRect(),scale=Math.min(r.width/1000,r.height/380);if(!scale)return null;
   return {x:(e.clientX-r.left-(r.width-1000*scale)/2)/scale,y:(e.clientY-r.top-(r.height-380*scale)/2)/scale};
 }
 function down(e){
   if(mq.matches||e.pointerType!=='mouse'||e.button!==0||emergentEarthBlend(time)!==1||rotation.dragging)return;
   const p=position(e);if(!p||Math.hypot(p.x-500,p.y-190)>168)return;
   dragId=e.pointerId;dragX=p.x;dragY=p.y;rotation.dragging=true;pointer.target=0;
   c.dataset.dragging='true';c.setPointerCapture?.(dragId);e.preventDefault?.();
 }
 function endDrag(e){
   if(e&&e.pointerId!==dragId)return;
   const id=dragId;dragId=null;rotation.dragging=false;c.dataset.dragging='false';
   if(id!==null&&c.hasPointerCapture?.(id))c.releasePointerCapture(id);
 }
 function move(e){
   if(mq.matches)return;
   const p=position(e);if(!p)return;
   if(rotation.dragging){
     if(e.pointerId!==dragId)return;
     rotation.targetYaw+=(p.x-dragX)*.007;
     // Screen y grows downward; negative pitch moves the near surface downward.
     rotation.targetPitch=Math.max(-1.35,Math.min(1.35,rotation.targetPitch-(p.y-dragY)*.006));
     dragX=p.x;dragY=p.y;return;
   }
   pointer.targetX=Math.max(0,Math.min(1000,p.x));pointer.targetY=Math.max(0,Math.min(380,p.y));pointer.target=1;
 }
 function leave(){pointer.target=0;}
 function cancel(e){leave();endDrag(e);}
 function resize(){
   const r=c.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);
   c.width=Math.max(1,Math.round(r.width*d));c.height=Math.max(1,Math.round(r.height*d));
   // Uniform fit preserves the supplied geometry inside the existing 5:2 frame.
   const scale=Math.min(c.width/1000,c.height/380);
   ctx.setTransform(scale,0,0,scale,(c.width-1000*scale)/2,(c.height-380*scale)/2);draw();
 }
 function modeChange(e){
   const mode=e.currentTarget.dataset.pointerMode;interaction.target=mode==='attract'?-1:1;
   for(const button of modes)button.setAttribute('aria-pressed',String(button.dataset.pointerMode===mode));
   if(mq.matches){interaction.direction=interaction.target;draw();}
 }
 for(const button of modes)button.addEventListener('click',modeChange);
 const ro=new ResizeObserver(resize);ro.observe(c);
 const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()});io.observe(c);
 mq.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);
 c.addEventListener('pointermove',move);c.addEventListener('pointerleave',leave);c.addEventListener('pointercancel',cancel);
 c.addEventListener('pointerdown',down);c.addEventListener('pointerup',endDrag);c.addEventListener('lostpointercapture',endDrag);
 resize();sync();
 disposeEmergentConvergence=()=>{for(const button of modes)button.removeEventListener('click',modeChange);endDrag();cancelAnimationFrame(raf);ro.disconnect();io.disconnect();mq.removeEventListener('change',sync);document.removeEventListener('visibilitychange',sync);c.removeEventListener('pointermove',move);c.removeEventListener('pointerleave',leave);c.removeEventListener('pointercancel',cancel);c.removeEventListener('pointerdown',down);c.removeEventListener('pointerup',endDrag);c.removeEventListener('lostpointercapture',endDrag);};
}
