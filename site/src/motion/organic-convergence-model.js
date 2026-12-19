// Geometry is conceptual; only recorded relevance weights determine domain membership.
function convergenceHash(value){let h=2166136261;for(const c of String(value))h=Math.imul(h^c.charCodeAt(0),16777619);return (h>>>0)/4294967296;}
function convergenceQuality(width,count,level=1){
 const mobile=width<600;
 return {samples:mobile?64:96,sheets:mobile?48:64,filaments:mobile?9:12,
  dust:mobile?32:49,decoration:level/(1+Math.max(0,count-20)/70),
  spread:Math.min(1.18,1+Math.max(0,count-20)*.002),nodeRadius:Math.max(2.6,Math.max(3.4,Math.min(5.4,width/124))-Math.max(0,count-40)*.012)};
}
const convergenceStrands=[[-1,-.83,-.65,-.47,-.22,-.07,.12,.33,.44,.66,.84,1],[-1,-.91,-.72,-.59,-.45,-.21,.05,.22,.50,.71,.89,1],[-1,-.81,-.68,-.39,-.18,.02,.24,.51,.69,.83,1]];
// Exact quintic envelopes from Atmospheric · Soft Fade Edition.
function convergenceSmootherstep(x){x=Math.max(0,Math.min(1,x));return x*x*x*(x*(x*6-15)+10);}
function convergenceEdgeFade(u,g){return convergenceSmootherstep(u/[.28,.31,.25][g])*convergenceSmootherstep((1-u)/[.30,.25,.33][g]);}
// Surface profile from the user's Organic_Research_Convergence.html reference.
function convergenceRibbonFrame(g,u,t,spread=1,out={},cursor={x:0,y:0}){
 const phase=g*Math.PI*2/3,f=[.24,.32,.19][g];
 const angle=u*5.9+phase+Math.sin(u*5.4-t*f+phase)*.33+Math.sin(u*10.5+t*.19+g)*.13;
 const amp=.78+.26*Math.sin(u*3.8+g*1.8+t*.23)+.10*Math.cos(u*12-t*.22);
 const taper=Math.pow(Math.max(0,Math.sin(Math.PI*u)),.38)*Math.pow(convergenceEdgeFade(u,g),.32);
 const width=(.15+.19*Math.pow(.5+.5*Math.sin(u*8.5+g*1.8+t*.35),1.8)+.10*Math.sin(u*3.7+g+t*.2)**2)*taper*spread;
 out.angle=angle;out.twist=angle+.70*Math.sin(u*6-t*.25+g);out.width=width;
 out.x=(u-.5)*5.25*spread;out.wobble=.075*convergenceEdgeFade(u,g);
 out.y=Math.sin(angle)*amp+Math.sin(u*7.4-t*.3+g)*.15;
 out.z=Math.cos(angle)*(amp+.14)+Math.cos(u*4.5+t*.32+g)*.14;
 const influence=Math.exp(-Math.pow((u-(cursor.x+.5))/.22,2));
 out.y+=cursor.y*.52*influence*Math.sin(phase+u*4);out.z+=cursor.x*.4*influence;
 return out;
}
function convergenceRibbonVertex(frame,v,out={}){
 const twist=frame.twist+v*.13;
 out.x=frame.x+frame.wobble*Math.sin(frame.angle+v);
 out.y=frame.y+v*frame.width*Math.cos(twist);
 out.z=frame.z-v*frame.width*Math.sin(twist);return out;
}
function convergenceRibbon(g,u,v,t,spread=1,out={},cursor={x:0,y:0}){
 return convergenceRibbonVertex(convergenceRibbonFrame(g,u,t,spread,{},cursor),v,out);
}
// Version 4 ribbonFrame(): finite differences of the actual surface, not a camera-axis lift.
// Scratch vertices/frames live with their particle and are reused on every frame.
function convergenceSurfaceFrame(g,u,v,t,spread=1,out={},cursor={x:0,y:0}){
 if(!out.p){for(const key of ['p','a','b','d','e','frame','before','after'])out[key]={};}
 convergenceRibbonFrame(g,u,t,spread,out.frame,cursor);
 convergenceRibbonVertex(out.frame,v,out.p);
 convergenceRibbonFrame(g,Math.max(0,u-.002),t,spread,out.before,cursor);
 convergenceRibbonFrame(g,Math.min(1,u+.002),t,spread,out.after,cursor);
 convergenceRibbonVertex(out.before,v,out.a);convergenceRibbonVertex(out.after,v,out.b);
 convergenceRibbonVertex(out.frame,v-.01,out.d);convergenceRibbonVertex(out.frame,v+.01,out.e);
 const tx=out.b.x-out.a.x,ty=out.b.y-out.a.y,tz=out.b.z-out.a.z,wx=out.e.x-out.d.x,wy=out.e.y-out.d.y,wz=out.e.z-out.d.z;
 let nx=ty*wz-tz*wy,ny=tz*wx-tx*wz,nz=tx*wy-ty*wx;const length=Math.hypot(nx,ny,nz);
 if(length<1e-10){nx=0;ny=1;nz=0;}else{nx/=length;ny/=length;nz/=length;}
 out.nx=nx;out.ny=ny;out.nz=nz;return out;
}
function convergenceLiftFromRibbon(frame,height,out={}){
 out.x=frame.p.x+frame.nx*height;out.y=frame.p.y+frame.ny*height;out.z=frame.p.z+frame.nz*height;return out;
}
function convergenceLayout(model){
 const sorted=[...model.nodes].sort((a,b)=>a.id.localeCompare(b.id));
 const groups=new Map();for(const p of sorted){const g=p.classified?p.weights.indexOf(Math.max(...p.weights)):-1;if(!groups.has(g))groups.set(g,[]);groups.get(g).push(p.id);}
 return sorted.map(p=>{
  const g=p.classified?p.weights.indexOf(Math.max(...p.weights)):-1,list=groups.get(g),i=Math.floor(convergenceHash(p.id)*65536);
  return {id:p.id,carrier:g,u:.09+(list.indexOf(p.id)+.5)/list.length*.83+(g<0?0:(g-1)*.018),lane:0,seed:i*2.399,
   speed:.18+(i%7)*.067,drift:.019+(i%5)*.009,side:[1,1,-1,1,-1,1,-1][i%7],lift:.055+(i%5)*.012,light:.24+(i%6)*.085,size:.82+(i%5)*.095};
 });
}
function convergenceProjectCoordinates(p,slot,t,out={}){
 const speed=slot.speed??.18,drift=slot.drift??0,phase=slot.seed;
 out.u=Math.max(.11,Math.min(.89,slot.u+Math.sin(t*speed+phase)*drift+Math.sin(t*speed*.47+phase*1.4)*drift*.35));
 out.lane=Math.sin(phase+t*speed*.71)*.55+Math.sin(t*.19+phase)*.16;
 out.height=(slot.side??1)*((slot.lift??.055)+.035*(.5+.5*Math.sin(t*speed*.63+phase)));
 out.carrier=p.classified?p.weights.indexOf(Math.max(...p.weights)):-1;return out;
}
function convergenceProjectTarget(p,slot,t,spread,out={},cursor={x:0,y:0}){
 out.x=out.y=out.z=0;
 if(p.classified){
  // The reference's illustrative g is replaced by recorded project relevance.
  // Style variation is deterministic per ID and conveys no editorial importance.
  convergenceProjectCoordinates(p,slot,t,out);
  if(!out.local)out.local={};convergenceSurfaceFrame(out.carrier,out.u,out.lane,t,spread,out.local,cursor);convergenceLiftFromRibbon(out.local,out.height,out);
  out.zoffset=out.z-out.local.p.z;
 }else{
  // Neutral stream: no fabricated domain weights or domain color.
  out.x=(slot.u-.5)*5.25*spread;out.y=.03*Math.sin(t*.11+slot.seed);out.z=.1*Math.cos(slot.seed);out.zoffset=0;out.u=slot.u;out.lane=0;out.height=0;out.carrier=-1;
 }
 return out;
}
// Spatial hashing limits collision checks to nearby cells. Never discard real nodes.
function convergenceSeparate(points,gap=.105,dimensions=3,scratch={cells:new Map(),pool:[]}){
 let checks=0;const cells=scratch.cells,pool=scratch.pool,key=(x,y,z)=>((x+4096)*8192+y+4096)*8192+z+4096;
 for(let pass=0;pass<2;pass++){
  for(const bucket of cells.values()){bucket.length=0;pool.push(bucket);}cells.clear();
  for(let i=0;i<points.length;i++){
   const p=points[i],cx=Math.floor(p.x/gap),cy=Math.floor(p.y/gap),cz=dimensions===3?Math.floor(p.z/gap):0;
   for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=dimensions===3?-1:0;z<=(dimensions===3?1:0);z++){
    const bucket=cells.get(key(cx+x,cy+y,cz+z));if(!bucket)continue;
    for(const j of bucket){
     checks++;const q=points[j],dx=p.x-q.x,dy=p.y-q.y,dz=dimensions===3?p.z-q.z:0,d=Math.sqrt(dx*dx+dy*dy+dz*dz);if(d>=gap||p.pinned&&q.pinned)continue;
     const push=Math.min(gap*.32,(gap-d)*.5),factor=p.pinned||q.pinned?2:1;
     const ux=d>1e-6?dx/d:Math.cos(i*2.399),uy=d>1e-6?dy/d:Math.sin(i*2.399),uz=d>1e-6?dz/d:0;
     if(!p.pinned){p.x+=ux*push*factor;p.y+=uy*push*factor;if(dimensions===3)p.z+=uz*push*factor;}
     if(!q.pinned){q.x-=ux*push*factor;q.y-=uy*push*factor;if(dimensions===3)q.z-=uz*push*factor;}
    }
   }
   const k=key(Math.floor(p.x/gap),Math.floor(p.y/gap),dimensions===3?Math.floor(p.z/gap):0);let bucket=cells.get(k);
   if(!bucket){bucket=pool.pop()||[];cells.set(k,bucket);}bucket.push(i);
  }
 }
 return checks;
}
function convergenceProjector(w,h,yaw,pitch,roll,zoom,extent){
 const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),cr=Math.cos(roll),sr=Math.sin(roll);
 const raw=(p,out={})=>{const x=p.x*cy+p.z*sy,z=p.z*cy-p.x*sy,y=p.y*cp-z*sp,depth=p.y*sp+z*cp;out.depth=depth;out.scale=5.9/(5.9-Math.max(-3,Math.min(3,depth)));out.x=(x*cr-y*sr)*out.scale;out.y=(x*sr+y*cr)*out.scale;return out;};
 let maxX=.5,maxY=.5;const q={};for(const p of extent){raw(p,q);maxX=Math.max(maxX,Math.abs(q.x));maxY=Math.max(maxY,Math.abs(q.y));}
 const unit=Math.min(w/6.25,h/3.5,(w/2-24)/maxX,(h/2-28)/maxY)*zoom;
 return (p,out={})=>{raw(p,out);out.x=w/2+out.x*unit;out.y=h*.48+out.y*unit;return out;};
}
