// Research-only population. Replacements occur one-for-one after a gentle fade.
function createResearchPopulation(colors,count){
 const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
 let serial=0,last=null,nextReplacement=0;
 function makeNode(index,initial,t){
   const seed=initial?index:Math.random()*1000;
   const base=rgb(colors[initial?index%colors.length:Math.floor(Math.random()*colors.length)]);
   return {id:serial++,angle:initial?index*2.399963:Math.random()*Math.PI*2,
     radius:initial?Math.sqrt((index+.5)/count):Math.sqrt(Math.random())*.94,
     phase:initial?index*1.31:Math.random()*Math.PI*2,
     size:1.2+3.8*Math.pow(Math.sin(seed*1.7),4),
     opacity:.62+.33*Math.sin(seed)**2,base,color:[...base],
     alpha:initial?1:0,retiring:false,born:t};
 }
 const nodes=Array.from({length:count},(_,i)=>makeNode(i,true,0));
 return {
   update(t){
     const dt=last===null?0:Math.max(0,t-last);
     if(last===null)nextReplacement=t+3+Math.random()*2;
     last=t;
     if(t>=nextReplacement){
       const candidates=nodes.filter(p=>!p.retiring&&p.alpha>.98&&t-p.born>3);
       const amount=1+Math.floor(Math.random()*Math.max(1,Math.round(count*.025)));
       for(let i=0;i<amount&&candidates.length;i++){
         const [node]=candidates.splice(Math.floor(Math.random()*candidates.length),1);
         node.retiring=true;
       }
       nextReplacement=t+3+Math.random()*2;
     }
     for(let i=0;i<nodes.length;i++){
       const node=nodes[i];
       node.alpha=Math.max(0,Math.min(1,node.alpha+(node.retiring?-1:1)*dt/.95));
       if(node.retiring&&node.alpha===0)nodes[i]=makeNode(i,false,t);
     }
     return {nodes,dt};
   },
   clear(){nodes.length=0;}
 };
}

// Positional grouping is independent of population turnover: no node is hidden
// or removed when a cluster dissolves. Envelopes also freeze with animation time.
function createResearchClusters(){
 let plan=null;
 const smooth=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)};
 return {
   move(points,nodes,t,w,h){
     const cycle=Math.floor(t/24),phase=t-cycle*24;
     if(!plan||plan.cycle!==cycle)plan={cycle,rotation:(Math.random()-.5)*.7,
       groups:Array.from({length:3},()=>({delay:Math.random()*1.2,drift:Math.random()*Math.PI*2}))};
     return points.map((point,i)=>{
       const angle=((nodes[i].angle-plan.rotation)%(Math.PI*2)+Math.PI*2)%(Math.PI*2);
       const group=Math.min(2,Math.floor(angle/(Math.PI*2)*3)),center=plan.groups[group];
       const strength=.42*smooth((phase-center.delay-1.5)/5)*(1-smooth((phase-center.delay-11)/6));
       const theta=(group+.5)*Math.PI*2/3+plan.rotation+t*.09;
       const cx=w*.5+Math.cos(theta)*w*.25+Math.sin(t*.24+center.drift)*w*.012;
       const cy=h*.5+Math.sin(theta)*h*.25+Math.cos(t*.21+center.drift)*h*.012;
       return {x:point.x+(cx-point.x)*strength,y:point.y+(cy-point.y)*strength};
     });
   },
   clear(){plan=null;}
 };
}

function createResearchNetwork(colors){
 const edges=createResearchEdges();
 const clusters=createResearchClusters();
 let population=null,count=0;
 return {
   draw(o){
     const {ctx,w,h,t}=o,m=Math.min(w,h),n=w<480?78:125;
     if(n!==count){population?.clear();edges.clear();population=createResearchPopulation(colors,n);count=n;}
     const {nodes,dt}=population.update(t);
     const basePoints=nodes.map(p=>{
       const a=p.angle+t*.09;
       return {x:w*.5+Math.cos(a)*p.radius*w*.38+Math.sin(t*.57+p.phase)*m*.06+o.x*m*.18*Math.sin(p.phase/1.31*.23),
         y:h*.5+Math.sin(a)*p.radius*h*.38+Math.cos(t*.48+p.phase)*m*.06+o.y*m*.18*Math.cos(p.phase/1.31*.23)};
     });
     const points=clusters.move(basePoints,nodes,t,w,h);
     const links=[],neighbors=nodes.map(()=>({sum:[0,0,0],weight:0})),limit=m*.18;
     for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
       const a=points[i],b=points[j],d=Math.hypot(a.x-b.x,a.y-b.y);
       if(d>=limit)continue;
       const alpha=edges.opacity(nodes[i].id,nodes[j].id,t)*nodes[i].alpha*nodes[j].alpha;
       if(alpha<.005)continue;
       const weight=alpha*(1-d/limit);
       for(let c=0;c<3;c++){
         neighbors[i].sum[c]+=nodes[j].color[c]*weight;
         neighbors[j].sum[c]+=nodes[i].color[c]*weight;
       }
       neighbors[i].weight+=weight;neighbors[j].weight+=weight;
       links.push({i,j,alpha,contrast:.78*Math.sqrt(1-d/limit)});
     }
     // Use a snapshot of neighbor colors; keep each node's own palette identity.
     const blend=1-Math.exp(-dt*.85);
     nodes.forEach((node,i)=>{
       const near=neighbors[i];
       for(let c=0;c<3;c++){
         const target=near.weight>.01?.35*node.base[c]+.65*near.sum[c]/near.weight:node.base[c];
         node.color[c]+=(target-node.color[c])*blend;
       }
     });
     ctx.lineWidth=1.15;
     for(const link of links){
       const a=points[link.i],b=points[link.j],progress=link.alpha*link.alpha*(3-2*link.alpha);
       ctx.strokeStyle=`rgba(35,59,96,${link.contrast*link.alpha})`;
       ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(a.x+(b.x-a.x)*progress,a.y+(b.y-a.y)*progress);ctx.stroke();
     }
     nodes.forEach((node,i)=>{
       ctx.beginPath();ctx.arc(points[i].x,points[i].y,node.size,0,Math.PI*2);
       ctx.fillStyle=`rgb(${node.color.map(Math.round).join(',')})`;
       ctx.globalAlpha=node.opacity*node.alpha;ctx.fill();
     });
     ctx.globalAlpha=1;
     // Old identities cannot retain edges after their replacement.
     edges.prune(new Set(nodes.map(node=>node.id)));
   },
   clear(){population?.clear();edges.clear();clusters.clear();population=null;count=0;}
 };
}
