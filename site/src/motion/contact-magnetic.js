let disposeContactMagnetic=()=>{};
function mountContactMagnetic(){
 disposeContactMagnetic();const root=document.getElementById('contact-magnetic');if(!root)return;
 const canvas=root.querySelector('canvas'),ctx=canvas.getContext('2d');if(!ctx)return;
 const button=root.querySelector('[data-contact-pause]'),mq=matchMedia('(prefers-reduced-motion: reduce)'),cleanups=[];
 let disposed=false,visible=false,paused=false,raf=0,last=null,t=0,mx=450,my=185,tx=450,ty=185,f=0,target=0;
 const on=(el,name,fn)=>{el.addEventListener(name,fn);cleanups.push(()=>el.removeEventListener(name,fn));};
 function draw(){
  const width=canvas.getBoundingClientRect().width||900,dpr=Math.min(devicePixelRatio||1,2),height=width*370/900;
  if(canvas.width!==Math.round(width*dpr)||canvas.height!==Math.round(height*dpr)){canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);}
  ctx.setTransform(canvas.width/900,0,0,canvas.height/370,0,0);ctx.clearRect(0,0,900,370);
  const {particles,links}=contactMagneticScene(t,mx,my,f);
  for(const l of links){ctx.beginPath();ctx.moveTo(l.a.x,l.a.y);ctx.lineTo(l.b.x,l.b.y);ctx.strokeStyle=l.color;ctx.globalAlpha=l.alpha;ctx.lineWidth=.8;ctx.stroke();}
  for(const a of particles){const radius=1+3.6*Math.sin(a.i*1.71)**6+a.w*2;ctx.beginPath();ctx.arc(a.x,a.y,radius,0,Math.PI*2);ctx.fillStyle=contactMagneticColors[a.g];ctx.globalAlpha=.55+a.w*.4;ctx.fill();}
  ctx.globalAlpha=1;root.dataset.ready='true';
 }
 const active=()=>!disposed&&visible&&!document.hidden&&!paused&&!mq.matches;
 function stop(){cancelAnimationFrame(raf);raf=0;last=null;}
 function frame(stamp){raf=0;if(!active()){last=null;return;}const dt=last===null?0:Math.min(50,stamp-last);last=stamp;t+=dt;
  // At 60fps these are exactly the supplied .045 / .035 smoothing coefficients.
  const steps=dt/(1000/60);mx+=(tx-mx)*(1-Math.pow(1-.045,steps));my+=(ty-my)*(1-Math.pow(1-.045,steps));f+=(target-f)*(1-Math.pow(1-.035,steps));draw();raf=requestAnimationFrame(frame);
 }
 function sync(){stop();draw();if(active())raf=requestAnimationFrame(frame);}
 function controls(){button.textContent=paused?'Play motion':'Pause motion';button.setAttribute('aria-pressed',String(paused));button.disabled=mq.matches;}
 function toggle(){if(mq.matches)return;paused=!paused;controls();sync();}
 on(button,'click',toggle);
 on(canvas,'keydown',e=>{if(e.key===' '){e.preventDefault();toggle();}});
 on(canvas,'pointermove',e=>{if(e.pointerType==='touch'||mq.matches||paused)return;const rect=canvas.getBoundingClientRect();tx=(e.clientX-rect.left)*900/rect.width;ty=(e.clientY-rect.top)*370/rect.height;target=1;});
 for(const event of ['pointerleave','pointercancel'])on(canvas,event,()=>{target=0;});
 on(document,'visibilitychange',()=>{if(document.hidden)target=0;sync();});
 on(mq,'change',()=>{target=f=0;mx=tx=450;my=ty=185;controls();sync();});
 const io=new IntersectionObserver(entries=>{visible=entries.some(e=>e.isIntersecting);if(!visible)target=0;sync();},{threshold:.01});io.observe(root);
 const ro=new ResizeObserver(draw);ro.observe(canvas);controls();draw();
 disposeContactMagnetic=()=>{disposed=true;stop();cleanups.forEach(fn=>fn());io.disconnect();ro.disconnect();};
}
