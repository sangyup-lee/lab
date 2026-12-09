let disposeResearchOrbits=()=>{};
function mountResearchOrbits(){
 disposeResearchOrbits();const root=document.getElementById('research-orbits');if(!root)return;
 const canvas=root.querySelector('canvas'),ctx=canvas.getContext('2d');if(!ctx)return;
 const button=root.querySelector('button'),mq=matchMedia('(prefers-reduced-motion: reduce)'),cleanups=[];
 let rx=.35,ry=.2,t=0,last=0,raf=0,visible=false,paused=mq.matches,drag=null,disposed=false,width=900,height=400;
 let mx=450,my=200,tx=450,ty=200,force=0,target=0;
 const listen=(el,type,fn)=>{el.addEventListener(type,fn);cleanups.push(()=>el.removeEventListener(type,fn));};
 // A shared, smooth displacement field keeps dots attached to their orbits.
 function warp(p){const dx=p.x-mx,dy=p.y-my,d=Math.hypot(dx,dy),push=32*Math.exp(-d*d/18000)*force;return {x:p.x+dx/(d+20)*push,y:p.y+dy/(d+20)*push};}
 function draw(){
  const dpr=Math.min(devicePixelRatio||1,2),scale=Math.min(width/900,height/400);ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,width,height);ctx.translate((width-scale*900)/2,(height-scale*400)/2);ctx.scale(scale,scale);
  const {orbits,dots}=researchOrbitScene(t,rx,ry);
  const layer=front=>{
   for(const o of orbits){ctx.beginPath();for(const path of researchOrbitDepthPaths(o.points,front))path.forEach((p,i)=>{const q=warp(p);i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y);});ctx.strokeStyle=o.color;ctx.globalAlpha=.35;ctx.lineWidth=.9;ctx.stroke();}
   for(const p of dots.filter(p=>front?p.d>=0:p.d<0)){const q=warp(p);ctx.beginPath();ctx.arc(q.x,q.y,p.radius,0,Math.PI*2);ctx.fillStyle=p.color;ctx.globalAlpha=p.alpha;ctx.fill();}
  };
  layer(false);
  ctx.globalAlpha=1;ctx.shadowColor='rgba(100,140,184,.85)';ctx.shadowBlur=32*scale;ctx.beginPath();ctx.arc(450,200,8,0,Math.PI*2);ctx.fillStyle='#435C7A';ctx.fill();ctx.shadowColor='rgba(100,140,184,.75)';ctx.shadowBlur=14*scale;ctx.fill();ctx.shadowBlur=0;ctx.shadowColor='transparent';layer(true);ctx.globalAlpha=1;root.dataset.ready='true';
 }
 const active=()=>!disposed&&visible&&!document.hidden&&!paused;
 function sync(){if(active()&&!raf)raf=requestAnimationFrame(frame);}
 function frame(now){raf=0;if(!active()){last=0;return;}const dt=last?Math.min(now-last,40):0;last=now;t+=dt;if(!drag)ry+=dt*.00014;const elapsed=dt/16.667;mx+=(tx-mx)*(1-Math.exp(-elapsed*.065));my+=(ty-my)*(1-Math.exp(-elapsed*.065));force+=(target-force)*(1-Math.exp(-elapsed*(target>.1?.055:.018)));draw();sync();}
 function stop(){cancelAnimationFrame(raf);raf=0;last=0;}
 function controls(){button.textContent=paused?'Play':'Pause';button.setAttribute('aria-pressed',String(paused));}
 listen(button,'click',()=>{paused=!paused;stop();controls();sync();});
 listen(canvas,'pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0||drag)return;target=0;drag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);canvas.classList.add('is-dragging');});
 listen(canvas,'pointermove',e=>{if(!drag){if(e.pointerType==='touch'||paused)return;const rect=canvas.getBoundingClientRect(),scale=Math.min(width/900,height/400);tx=(e.clientX-rect.left-(width-scale*900)/2)/scale;ty=(e.clientY-rect.top-(height-scale*400)/2)/scale;target=1;return;}if(e.pointerId!==drag.id)return;ry+=(e.clientX-drag.x)*.006;rx-=(e.clientY-drag.y)*.006;drag.x=e.clientX;drag.y=e.clientY;draw();});
 listen(canvas,'pointerleave',()=>{target=0;});
 function release(e){if(!drag||e.pointerId!==drag.id)return;const id=drag.id;drag=null;canvas.classList.remove('is-dragging');if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);last=0;sync();}
 for(const name of ['pointerup','pointercancel','lostpointercapture'])listen(canvas,name,release);
 listen(canvas,'keydown',e=>{const keys=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home',' '];if(!keys.includes(e.key))return;e.preventDefault();if(e.key==='ArrowLeft')ry-=.1;if(e.key==='ArrowRight')ry+=.1;if(e.key==='ArrowUp')rx+=.1;if(e.key==='ArrowDown')rx-=.1;if(e.key==='Home'){rx=.35;ry=.2;force=target=0;}if(e.key===' '){paused=!paused;stop();controls();sync();}draw();});
 listen(document,'visibilitychange',()=>{stop();const id=drag?.id;drag=null;if(id!==undefined&&canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);canvas.classList.remove('is-dragging');sync();});
 listen(mq,'change',()=>{paused=mq.matches;if(paused)force=target=0;stop();controls();draw();sync();});
 const io=new IntersectionObserver(records=>{visible=records.some(r=>r.isIntersecting);stop();sync();});io.observe(root);
 const ro=new ResizeObserver(records=>{const rect=records[0].contentRect;width=rect.width;height=rect.height;const dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);draw();});ro.observe(canvas);
 controls();draw();
 disposeResearchOrbits=()=>{disposed=true;stop();io.disconnect();ro.disconnect();cleanups.forEach(fn=>fn());if(drag&&canvas.hasPointerCapture(drag.id))canvas.releasePointerCapture(drag.id);};
}
