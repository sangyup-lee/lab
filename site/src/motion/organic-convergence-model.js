// Geometry is conceptual; only recorded relevance weights determine domain membership.
function convergenceHash(value){let h=2166136261;for(const c of String(value))h=Math.imul(h^c.charCodeAt(0),16777619);return (h>>>0)/4294967296;}
function convergenceQuality(width,count,level=1){
 const mobile=width<600;
 return {samples:level<.7?48:mobile?64:96,filaments:level<.7?(mobile?7:9):mobile?9:12,
  dust:Math.max(18,Math.round((mobile?32:49)*level/(1+Math.max(0,count-20)/70))),
  spread:Math.min(1.36,1+Math.max(0,count-20)*.004),nodeRadius:Math.max(mobile?3.2:4.2,Math.max(4.5,Math.min(7.5,width/90))-Math.max(0,count-40)*.025)};
}
const convergenceStrands=[[-1,-.83,-.65,-.47,-.22,-.07,.12,.33,.44,.66,.84,1],[-1,-.91,-.72,-.59,-.45,-.21,.05,.22,.50,.71,.89,1],[-1,-.81,-.68,-.39,-.18,.02,.24,.51,.69,.83,1]];
// Exact quintic envelopes from Atmospheric · Soft Fade Edition.
function convergenceSmootherstep(x){x=Math.max(0,Math.min(1,x));return x*x*x*(x*(x*6-15)+10);}
function convergenceEdgeFade(u,g){return convergenceSmootherstep(u/[.28,.31,.25][g])*convergenceSmootherstep((1-u)/[.30,.25,.33][g]);}
// Surface profile from the user's Organic_Research_Convergence.html reference.
function convergenceRibbon(g,u,v,t,spread=1,out={},cursor={x:0,y:0}){
 const phase=g*Math.PI*2/3,f=[.24,.32,.19][g];
 const angle=u*5.9+phase+Math.sin(u*5.4-t*f+phase)*.33+Math.sin(u*10.5+t*.19+g)*.13;
 const amp=.78+.26*Math.sin(u*3.8+g*1.8+t*.23)+.10*Math.cos(u*12-t*.22);
 const taper=Math.pow(Math.max(0,Math.sin(Math.PI*u)),.38)*Math.pow(convergenceEdgeFade(u,g),.32);
 const width=(.15+.19*Math.pow(.5+.5*Math.sin(u*8.5+g*1.8+t*.35),1.8)+.10*Math.sin(u*3.7+g+t*.2)**2)*taper*spread;
 const twist=angle+.70*Math.sin(u*6-t*.25+g)+v*.13;
 out.x=(u-.5)*5.25*spread+.075*Math.sin(angle+v)*convergenceEdgeFade(u,g);
 out.y=Math.sin(angle)*amp+Math.sin(u*7.4-t*.3+g)*.15+v*width*Math.cos(twist);
 out.z=Math.cos(angle)*(amp+.14)+Math.cos(u*4.5+t*.32+g)*.14-v*width*Math.sin(twist);
 const influence=Math.exp(-Math.pow((u-(cursor.x+.5))/.22,2));
 out.y+=cursor.y*.52*influence*Math.sin(phase+u*4);out.z+=cursor.x*.4*influence;
 return out;
}
function convergenceLayout(model){
 const sorted=[...model.nodes].sort((a,b)=>a.id.localeCompare(b.id));
 const groups=new Map();for(const p of sorted){const g=p.classified?p.weights.indexOf(Math.max(...p.weights)):-1;if(!groups.has(g))groups.set(g,[]);groups.get(g).push(p.id);}
 return sorted.map(p=>{
  const g=p.classified?p.weights.indexOf(Math.max(...p.weights)):-1,list=groups.get(g),i=Math.floor(convergenceHash(p.id)*65536);
  return {id:p.id,carrier:g,u:.09+(list.indexOf(p.id)+.5)/list.length*.83+(g<0?0:(g-1)*.018),lane:0,seed:i*2.399,
   speed:.18+(i%7)*.067,drift:.019+(i%5)*.009,depth:[-.46,.34,-.17,.53,.10,-.30,.23][i%7],light:.24+(i%6)*.085,size:.82+(i%5)*.095};
 });
}
function convergenceProjectTarget(p,slot,t,spread,out={},cursor={x:0,y:0}){
 out.x=out.y=out.z=0;
 if(p.classified){
  // The reference's illustrative g is replaced by recorded project relevance.
  // Style variation is deterministic per ID and conveys no editorial importance.
  const carrier=p.weights.indexOf(Math.max(...p.weights));
  const speed=slot.speed??.18,drift=slot.drift??0,phase=slot.seed;
  const u=Math.max(.075,Math.min(.94,slot.u+Math.sin(t*speed+phase)*drift+Math.sin(t*speed*.47+phase*1.4)*drift*.35));
  const lane=Math.sin(phase+t*speed*.71)*.92+Math.sin(t*.19+phase)*.28;
  convergenceRibbon(carrier,u,lane,t,spread,out,cursor);
  out.zoffset=(slot.depth??0)+Math.sin(t*speed*.63+phase)*.24;
  out.z+=out.zoffset;out.x+=Math.sin(t*speed*.8+phase)*.048;out.y+=Math.cos(t*speed*.83+phase*1.8)*.105;
  out.u=u;out.lane=lane;
 }else{
  // Neutral stream: no fabricated domain weights or domain color.
  out.x=(slot.u-.5)*5.25*spread;out.y=.03*Math.sin(t*.11+slot.seed);out.z=.1*Math.cos(slot.seed);out.zoffset=0;out.u=slot.u;out.lane=0;
 }
 return out;
}
// Spatial hashing limits collision checks to nearby cells. Never discard real nodes.
function convergenceSeparate(points,gap=.105,dimensions=3){
 let checks=0;const axes=dimensions===3?['x','y','z']:['x','y'];
 for(let pass=0;pass<2;pass++){
  const cells=new Map(),cell=p=>axes.map(a=>Math.floor(p[a]/gap));
  for(let i=0;i<points.length;i++){
   const p=points[i],c=cell(p);
   for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=dimensions===3?-1:0;z<=(dimensions===3?1:0);z++){
    const key=dimensions===3?[c[0]+x,c[1]+y,c[2]+z].join(','):[c[0]+x,c[1]+y].join(',');
    for(const j of cells.get(key)||[]){checks++;const q=points[j];let d2=0;for(const a of axes)d2+=(p[a]-q[a])**2;
     const d=Math.sqrt(d2);if(d>=gap)continue;
     const push=Math.min(gap*.32,(gap-d)*.5);for(let a=0;a<axes.length;a++){const axis=axes[a],v=d>1e-6?(p[axis]-q[axis])/d:(a===0?Math.cos(i*2.399):a===1?Math.sin(i*2.399):0);p[axis]+=v*push;q[axis]-=v*push;}
    }
   }
   const key=cell(p).join(',');if(!cells.has(key))cells.set(key,[]);cells.get(key).push(i);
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
