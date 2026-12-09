let disposeResearchGraphics=()=>{};
function mountResearchGraphics(){
 disposeResearchGraphics();const entries=[...document.querySelectorAll('[data-research-graphic]')].map(element=>({element,project:JSON.parse(decodeURIComponent(element.dataset.researchGraphic)),detail:element.dataset.graphicDetail==='true',visible:false,hover:false,amount:0,time:0}));
 if(!entries.length)return;const mq=matchMedia('(prefers-reduced-motion: reduce)'),cleanups=[];let raf=0,last=null,disposed=false;
 const listen=(el,event,fn)=>{el.addEventListener(event,fn);cleanups.push(()=>el.removeEventListener(event,fn));};
 const target=e=>!mq.matches&&e.project.graphicMotion&&e.visible&&!document.hidden?(e.hover?1:(e.detail ? 0.45 : 0)):0;
 const render=e=>e.element.innerHTML=researchGraphicSVG(e.project,e.time,e.amount);
 const pending=()=>entries.some(e=>e.visible&&(target(e)>0||Math.abs(e.amount-target(e))>.001));
 function sync(){if(!raf&&!disposed&&!document.hidden&&pending())raf=requestAnimationFrame(tick);}
 function tick(now){raf=0;const dt=last===null?0:Math.min(.05,(now-last)/1000);last=now;for(const e of entries){if(!e.visible)continue;const goal=target(e);e.amount+=(goal-e.amount)*(1-Math.exp(-dt*(goal?4.2:3)));if(goal||e.amount>.001){e.time+=dt;render(e);}else if(e.amount!==0){e.amount=0;e.time=0;render(e);}}if(pending())sync();else last=null;}
 const io=new IntersectionObserver(records=>{records.forEach(r=>{const e=entries.find(e=>e.element===r.target);e.visible=r.isIntersecting;if(!e.visible){e.amount=0;e.time=0;render(e);}});last=null;sync();});
 entries.forEach(e=>{io.observe(e.element);const trigger=e.element.closest('.project-link')||e.element;listen(trigger,'pointerenter',()=>{e.hover=true;sync();});listen(trigger,'pointerleave',()=>{e.hover=false;sync();});listen(trigger,'focus',()=>{e.hover=true;sync();});listen(trigger,'blur',()=>{e.hover=false;sync();});});
 listen(mq,'change',()=>{entries.forEach(e=>{e.amount=e.time=0;render(e);});last=null;sync();});listen(document,'visibilitychange',()=>{cancelAnimationFrame(raf);raf=0;last=null;if(!document.hidden)sync();});
 disposeResearchGraphics=()=>{disposed=true;cancelAnimationFrame(raf);io.disconnect();cleanups.forEach(fn=>fn());};
}
