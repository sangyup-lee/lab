let disposeSub=()=>{};
// Research-only edge lifetimes run on animation time, so Pause freezes rewiring too.
function createResearchEdges(){
 const edges=new Map();
 return {
   opacity(i,j,t){
     const key=i+':'+j;
     let edge=edges.get(key);
     if(!edge){
       const active=Math.random()<.48;
       edge={active,alpha:active?1:0,last:t,next:t+2.4+Math.random()*3.4};
       edges.set(key,edge);
     }
     const dt=Math.max(0,t-edge.last);edge.last=t;
     if(t>=edge.next){edge.active=!edge.active;edge.next=t+2.4+Math.random()*3.4;}
     edge.alpha+=((edge.active?1:0)-edge.alpha)*(1-Math.exp(-dt*2.2));
     return edge.alpha;
   },
   prune(ids){for(const key of edges.keys()){const [i,j]=key.split(':').map(Number);if(!ids.has(i)||!ids.has(j))edges.delete(key)}},
   clear(){edges.clear()}
 };
}
function mountSub(){
 disposeSub(); const c=document.querySelector('.sub-art canvas');if(!c)return;const ctx=c.getContext('2d');if(!ctx)return;
 const route=c.closest('.sub-page').dataset.view;
 if(route==='about'){disposeSub=mountCoEvolutionWave(c);return;}
 if(route==='research')return; // Signature motion is mounted independently by the router.
 const assignments={about:'B',research:'C',projects:'E',publications:'D',people:'C',news:'A',contact:'A','project-ai-assisted-journalism':'A','project-investor-communication':'D','project-ai-generated-music':'B'};
 const names={A:'Dynamic Network',B:'Generative Wave',C:'Emergent Agents',D:'Hybrid Motion',E:'Human–Agent Symbiosis'};
 const id=assignments[route]||'A';c.dataset.motion=id;
 const figure=c.closest('figure'),caption=figure.querySelector('figcaption');caption.textContent=id==='E'?'CCAI / ○ HUMAN · □ AGENT':'CCAI / '+names[id].toUpperCase();
 const button=document.createElement('button');button.type='button';button.className='sub-motion-toggle';figure.append(button);
 const colors=['#233B60','#2457E7','#557EA8','#278C91','#7565A8','#B87949','#9CAEC4'];
 const researchNetwork=route==='news'?createResearchNetwork(colors):null;
 const symbiosis=route==='projects'?createSymbiosisMotion(colors):null;
 const interactive=true,dark=false,speed=.75;const o={ctx,w:0,h:0,t:0,id,x:0,y:0,hover:false,rotation:0,tilt:0,dragging:false};
 let drag=null;
 const mq=matchMedia('(prefers-reduced-motion: reduce)');let playing=!mq.matches,visible=true,raf=0,last=0;
function draw(o){const {ctx,w,h,t,id}=o;if(!w||!h)return;ctx.clearRect(0,0,w,h);const m=Math.min(w,h),x=interactive?o.x:0,y=interactive?o.y:0;const ink=dark?'185,207,235':'35,59,96',accent=dark?'132,173,255':'36,87,231';if(symbiosis){symbiosis.draw(o);return;}if(researchNetwork){researchNetwork.draw(o);return;}if(id==='B'){for(let j=0;j<25;j++){ctx.beginPath();for(let i=0;i<=w;i+=3){let u=i/w,yy=h*.5+(j-12)*h*.021+Math.sin(u*8+t*.65+j*.15)*h*.13+Math.cos(u*13-t*.43+j*.08)*h*.055+y*h*.16*Math.exp(-((u-.5-x)**2)*12);i?ctx.lineTo(i,yy):ctx.moveTo(i,yy)}ctx.strokeStyle=`rgba(${j%8===0?accent:ink},${.22+j*.018})`;ctx.lineWidth=j%8===0?1.5:.8;ctx.stroke()}return;}
const n=w<480?78:125;const q=[];for(let i=0;i<n;i++){const a=i*2.399963+t*.09,r=Math.sqrt((i+.5)/n),phase=i*1.31;let px,py;if(id==='A'){px=w*.5+Math.cos(a)*r*w*.38+Math.sin(t*.57+phase)*m*.06;py=h*.5+Math.sin(a)*r*h*.38+Math.cos(t*.48+phase)*m*.06;}else{const g=i%3,ga=g*Math.PI*2/3+t*.13,spread=.45+.55*(.5+.5*Math.sin(t*.46));const cr=m*.17*spread;const radius=m*(.065+.17*r)*(1.15-.42*spread);px=w*.5+Math.cos(ga)*cr+Math.cos(a+g)*radius*1.3+Math.sin(t*.7+phase)*m*.025;py=h*.5+Math.sin(ga)*cr+Math.sin(a+g)*radius+Math.cos(t*.6+phase)*m*.025;}px+=x*m*.18*Math.sin(i*.23);py+=y*m*.18*Math.cos(i*.23);q.push({x:px,y:py});}
if(id==='A'||id==='D'){const limit=m*(id==='A'?.18:.13);ctx.lineWidth=.8;for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){let d=Math.hypot(q[i].x-q[j].x,q[i].y-q[j].y);if(d<limit){ctx.strokeStyle=`rgba(${ink},${.42*(1-d/limit)})`;ctx.beginPath();ctx.moveTo(q[i].x,q[i].y);ctx.lineTo(q[j].x,q[j].y);ctx.stroke()}}}q.forEach((p,i)=>{ctx.beginPath();ctx.arc(p.x,p.y,1.2+3.8*Math.pow(Math.sin(i*1.7),4),0,Math.PI*2);ctx.fillStyle=colors[i%colors.length];ctx.globalAlpha=.62+.33*Math.sin(i)**2;ctx.fill();ctx.globalAlpha=1});}

 function resize(){const r=c.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);o.w=r.width;o.h=r.height;c.width=Math.max(1,Math.round(r.width*d));c.height=Math.max(1,Math.round(r.height*d));ctx.setTransform(d,0,0,d,0,0);draw(o);}
 function tick(now){raf=0;if(!playing||!visible||document.hidden)return;o.t+=(last?Math.min((now-last)/1000,.05):0)*speed;last=now;draw(o);raf=requestAnimationFrame(tick);}
 function sync(){cancelAnimationFrame(raf);raf=0;last=0;if(!playing||!visible||document.hidden)endDrag();button.textContent=playing?'Pause motion':'Play motion';button.setAttribute('aria-label',button.textContent+' — '+names[id]);if(playing&&visible&&!document.hidden)raf=requestAnimationFrame(tick);}
 function move(e){if(!playing)return;const r=c.getBoundingClientRect();if(drag&&e.pointerId===drag.id){o.rotation+=(e.clientX-drag.x)/r.width*Math.PI*1.5;o.tilt=Math.max(-1.25,Math.min(1.25,o.tilt+(e.clientY-drag.y)/r.height*Math.PI));drag.x=e.clientX;drag.y=e.clientY;o.hover=false;return;}o.hover=true;o.x=(e.clientX-r.left)/r.width-.5;o.y=(e.clientY-r.top)/r.height-.5;}
 function leave(){if(drag)return;o.x=o.y=0;o.hover=false;}
 function startDrag(e){if(!symbiosis||!playing||e.button!==0||(e.pointerType&&e.pointerType!=='mouse'))return;drag={id:e.pointerId,x:e.clientX,y:e.clientY};o.dragging=true;o.hover=false;c.dataset.dragging='true';c.setPointerCapture?.(e.pointerId);e.preventDefault?.();}
 function endDrag(){if(!drag)return;const id=drag.id;drag=null;o.dragging=false;c.dataset.dragging='false';if(c.hasPointerCapture?.(id))c.releasePointerCapture(id);}
 function preference(){playing=!mq.matches;sync();}
 button.addEventListener('click',()=>{playing=!playing;sync()});c.addEventListener('pointermove',move);c.addEventListener('pointerleave',leave);
 if(symbiosis){c.addEventListener('pointerdown',startDrag);c.addEventListener('pointerup',endDrag);c.addEventListener('pointercancel',endDrag);c.addEventListener('lostpointercapture',endDrag);}
 const ro=new ResizeObserver(resize);ro.observe(c);const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()});io.observe(c);mq.addEventListener('change',preference);document.addEventListener('visibilitychange',sync);resize();sync();
 disposeSub=()=>{endDrag();cancelAnimationFrame(raf);ro.disconnect();io.disconnect();mq.removeEventListener('change',preference);document.removeEventListener('visibilitychange',sync);c.removeEventListener('pointermove',move);c.removeEventListener('pointerleave',leave);if(symbiosis){c.removeEventListener('pointerdown',startDrag);c.removeEventListener('pointerup',endDrag);c.removeEventListener('pointercancel',endDrag);c.removeEventListener('lostpointercapture',endDrag);}researchNetwork?.clear();symbiosis?.clear();};
}
