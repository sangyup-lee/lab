let disposeResearchAreaGraphics=()=>{};
function mountResearchAreaGraphics(){
 disposeResearchAreaGraphics();
 const entries=[...document.querySelectorAll('[data-research-area-graphic]')].map(element=>({element,id:element.dataset.researchAreaGraphic,canvas:element.querySelector('canvas'),visible:false,time:0,energy:0,hover:0,width:0,height:0}));
 if(!entries.length)return;
 const mq=matchMedia('(prefers-reduced-motion: reduce)'),cleanups=[];let raf=0,last=null,drawn=0,disposed=false;
 const listen=(el,type,fn)=>{el.addEventListener(type,fn);cleanups.push(()=>el.removeEventListener(type,fn));};
 function draw(e){
  if(!e.ctx||!e.width||!e.height)return;
  const ctx=e.ctx,scale=Math.min(e.width/800,e.height/340),dpr=Math.min(devicePixelRatio||1,2);
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,e.width,e.height);ctx.translate((e.width-800*scale)/2,(e.height-340*scale)/2);ctx.scale(scale,scale);
  for(const s of researchAreaScene(e.id,e.time,e.energy)){
   ctx.globalAlpha=s.alpha;ctx.beginPath();
   if(s.kind==='circle'){ctx.arc(s.x,s.y,s.r,0,Math.PI*2);ctx.fillStyle=s.color;ctx.fill();continue;}
   if(s.kind==='ellipse')ctx.ellipse(s.x,s.y,s.rx,s.ry,s.rotation,0,Math.PI*2);
   else{ctx.moveTo(...s.points[0]);if(s.kind==='bezier')ctx.bezierCurveTo(...s.points.slice(1).flat());else for(let i=1;i<s.points.length;i++)ctx.lineTo(...s.points[i]);}
   ctx.strokeStyle=s.color;ctx.lineWidth=s.width;ctx.stroke();
  }ctx.globalAlpha=1;e.element.dataset.animated='true';
 }
 const running=()=>!disposed&&!document.hidden&&!mq.matches&&entries.some(e=>e.visible&&e.ctx);
 function sync(){if(running()&&!raf)raf=requestAnimationFrame(tick);}
 function tick(now){raf=0;if(!running()){last=null;return;}const dt=last===null?0:Math.min(.05,(now-last)/1000);last=now;
  for(const e of entries)if(e.visible&&e.ctx){e.energy+=(e.hover-e.energy)*(1-Math.exp(-dt*2));e.time+=dt*(1+e.energy*.3);}
  // 30 fps drawing bounds work on mobile; time remains independent of frame rate.
  if(now-drawn>=1000/30){entries.filter(e=>e.visible).forEach(draw);drawn=now;}sync();
 }
 const io=new IntersectionObserver(records=>{for(const r of records){const e=entries.find(e=>e.element===r.target);e.visible=r.isIntersecting;}last=null;if(!running()){cancelAnimationFrame(raf);raf=0;}sync();});
 const ro=new ResizeObserver(records=>{for(const r of records){const e=entries.find(e=>e.element===r.target);e.width=r.contentRect.width;e.height=r.contentRect.height;const dpr=Math.min(devicePixelRatio||1,2);e.canvas.width=Math.round(e.width*dpr);e.canvas.height=Math.round(e.height*dpr);if(!mq.matches)draw(e);}sync();});
 for(const e of entries){e.ctx=e.canvas.getContext('2d');io.observe(e.element);ro.observe(e.element);listen(e.element,'pointerenter',()=>{e.hover=1;});listen(e.element,'pointerleave',()=>{e.hover=0;});}
 listen(document,'visibilitychange',()=>{cancelAnimationFrame(raf);raf=0;last=null;sync();});
 listen(mq,'change',()=>{cancelAnimationFrame(raf);raf=0;last=null;for(const e of entries){e.energy=0;e.element.removeAttribute('data-animated');}sync();});
 disposeResearchAreaGraphics=()=>{disposed=true;cancelAnimationFrame(raf);io.disconnect();ro.disconnect();cleanups.forEach(fn=>fn());};sync();
}
