// Supplied Co-evolution — From Diversity to Unity algorithm (1000 × 410).
function drawCoEvolutionWave(ctx,t,pointer=null){
 const colors = ['#926B5B', '#648CB8', '#64766A'];
 const p=pointer||{mx:500,my:205,tx:500,ty:205,force:0,target:0};
 ctx.clearRect(0, 0, 1000, 410);
 p.mx += (p.tx - p.mx) * 0.05;
 p.my += (p.ty - p.my) * 0.05;
 p.force += (p.target - p.force) * 0.035;
 for (let g = 0; g < 3; g++) {
   for (let j = 0; j < 24; j++) {
     ctx.beginPath();
     for (let i = 0; i <= 300; i++) {
       const u = i / 300;
       const x = 25 + 950 * u;
       const blend = Math.pow(Math.sin(Math.PI * u), 2);
       const phase = u * 10 + t * 0.00036;
       let y = 205
         + (g - 1) * 108 * (1 - blend * 0.95)
         + 58 * Math.sin(phase) * blend
         + 43 * Math.sin(phase + g * 2.094)
           * (1 - blend * 0.86)
         + (j - 11.5) * 3.3
           * Math.cos(u * 6 + t * 0.00022 + g * 0.6)
         + blend * 16
           * Math.sin(u * 21 - t * 0.0006 + g * 0.7);
       const d = Math.hypot(x - p.mx, y - p.my);
       y += (y - p.my) * 0.65
         * Math.exp(-d * d / 18000) * p.force;
       if (i === 0) ctx.moveTo(x, y);
       else ctx.lineTo(x, y);
     }
     ctx.strokeStyle = colors[g];
     ctx.globalAlpha = 0.25 + 0.4 * j / 24;
     ctx.lineWidth = 1.05;
     ctx.stroke();
   }
 }
 for (let i = 0; i < 90; i++) {
   const u = i / 89;
   const x = 350 + 300 * u;
   const y = 205
     + 58 * Math.sin((x - 25) / 950 * 10 + t * 0.00036)
     + 24 * Math.sin(i * 2.399 + t * 0.0007);
   ctx.beginPath();
   ctx.arc(x, y, 0.7 + 1.6 * Math.sin(i * 1.7) ** 4, 0, Math.PI * 2);
   ctx.fillStyle = colors[i % 3];
   ctx.globalAlpha = 0.35;
   ctx.fill();
 }
 ctx.globalAlpha = 1;
}
function mountCoEvolutionWave(c){
 const ctx=c.getContext('2d');if(!ctx)return ()=>{};
 c.dataset.motion='Co-evolution — From Diversity to Unity';
 const mq=matchMedia('(prefers-reduced-motion: reduce)');
 let time=0,last=null,raf=0,visible=true;
 const pointer={mx:500,my:205,tx:500,ty:205,force:0,target:0};
 function draw(){drawCoEvolutionWave(ctx,time,pointer)}
 function tick(now){
   raf=0;if(mq.matches||!visible||document.hidden)return;
   const dt=last===null?0:Math.max(0,now-last);time+=dt;
   last=now;draw();raf=requestAnimationFrame(tick);
 }
 function sync(){cancelAnimationFrame(raf);raf=0;last=null;if(!mq.matches&&visible&&!document.hidden)raf=requestAnimationFrame(tick);}
 function move(e){
   if(mq.matches)return;
   const r=c.getBoundingClientRect();
   pointer.tx=Math.max(0,Math.min(1000,(e.clientX-r.left)/r.width*1000));
   pointer.ty=Math.max(0,Math.min(410,(e.clientY-r.top)/r.height*410));pointer.target=1;
 }
 function leave(){pointer.target=0;}
 function resize(){
   const r=c.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);
   c.width=Math.max(1,Math.round(r.width*d));c.height=Math.max(1,Math.round(r.height*d));
   ctx.setTransform(c.width/1000,0,0,c.height/410,0,0);draw();
 }
 const ro=new ResizeObserver(resize);ro.observe(c);
 const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()});io.observe(c);
 mq.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);
 c.addEventListener('pointermove',move);c.addEventListener('pointerleave',leave);c.addEventListener('pointercancel',leave);
 resize();sync();
 return ()=>{cancelAnimationFrame(raf);ro.disconnect();io.disconnect();mq.removeEventListener('change',sync);document.removeEventListener('visibilitychange',sync);c.removeEventListener('pointermove',move);c.removeEventListener('pointerleave',leave);c.removeEventListener('pointercancel',leave);};
}
