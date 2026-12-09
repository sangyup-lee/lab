// Equal peers: the same motion, size distribution and influence rules apply to
// people and agents. Type changes only the glyph and balanced group membership.
function createSymbiosisModel(palette,count){
 const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
 let identity=0;
 function makeNode(i,size,t=0,fresh=false){
   const pair=Math.floor(i/2),angle=fresh?Math.random()*Math.PI*2:i*2.399963,radius=fresh?Math.sqrt(.1+Math.random()*.8):Math.sqrt((i+.5)/count);
   const base=rgb(palette[fresh?Math.floor(Math.random()*palette.length):pair%palette.length]);
   return {id:identity++,type:i%2?'agent':'human',size,alpha:fresh?0:1,born:fresh?t:null,
     angle,radius,phase:Math.random()*Math.PI*2,x:Math.cos(angle)*radius*.36,
     y:Math.sin(angle)*radius*.34,vx:0,vy:0,base,color:[...base],group:0,
     isolated:false,outer:0,outerAngle:i*2.399963,z:.18*Math.sin(angle*1.37)};
 }
 const sizeFor=()=>2.8+7*Math.pow(Math.random(),1.25);
 let pairSize;
 const nodes=Array.from({length:count},(_,i)=>{if(i%2===0)pairSize=sizeFor();return makeNode(i,pairSize)});
 const outerPoint=node=>({x:Math.cos(node.outerAngle)*.405,y:Math.sin(node.outerAngle)*.38});
 const shuffled=[...nodes];
 for(let i=shuffled.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]];}
 for(const node of shuffled.slice(0,Math.max(3,Math.round(count*.23)))){node.isolated=true;node.outer=1;Object.assign(node,outerPoint({...node,outerAngle:node.outerAngle+Math.sin(node.phase)*.07}));}
 const states=new Map();let last=null,cycle=-1,rotation=0;
 let turnover=null,nextTurnover=5+Math.random()*4;
 let nextIsolation=7+Math.random()*4;
 const smooth=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)};
 function regroup(next){
   cycle=next;rotation=Math.random()*Math.PI*2;
   for(const type of ['human','agent']){
     const members=nodes.filter(p=>p.type===type);
     for(let i=members.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[members[i],members[j]]=[members[j],members[i]];}
     members.forEach((node,i)=>{node.group=i%3});
   }
 }
 return {
   update(t,w,h,pointer={x:0,y:0,active:false}){
     const initial=last===null,dt=initial?0:Math.max(0,t-last);last=t;
     // Replace only one balanced human/agent pair at a time, with slow fades.
     if(dt>0&&!turnover&&t>=nextTurnover)turnover={slot:Math.floor(Math.random()*(count/2))*2,start:t};
     nodes.forEach(node=>{if(node.born!==null)node.alpha=smooth((t-node.born)/2)});
     if(turnover){
       const {slot,start}=turnover;
       for(const i of [slot,slot+1])nodes[i].alpha=1-smooth((t-start)/1.8);
       if(t>=start+1.8){
         const size=sizeFor();
         for(const i of [slot,slot+1]){
           const {group,isolated,outer,outerAngle}=nodes[i];nodes[i]=makeNode(i,size,t,true);
           Object.assign(nodes[i],{group,isolated,outer,outerAngle});
           if(isolated)Object.assign(nodes[i],outerPoint({...nodes[i],outerAngle:outerAngle+t*.055+Math.sin(t*.12+nodes[i].phase)*.07}));
         }
         for(const [key,edge] of states)if([slot,slot+1].includes(edge.i)||[slot,slot+1].includes(edge.j))states.delete(key);
         turnover=null;nextTurnover=t+4+Math.random()*4;
       }
     }
     // Rotate a few peripheral loners through the network without deleting them.
     if(dt>0&&t>=nextIsolation){
       const outside=nodes.filter(p=>p.isolated&&p.alpha>.9);
       const inside=nodes.filter((p,i)=>!p.isolated&&p.alpha>.9&&[...states.values()].some(e=>(e.i===i||e.j===i)&&e.alpha>.3));
       if(outside.length&&inside.length){
         outside[Math.floor(Math.random()*outside.length)].isolated=false;
         inside[Math.floor(Math.random()*inside.length)].isolated=true;
       }
       nextIsolation=t+4+Math.random()*3;
     }
     if(Math.floor(t/22)!==cycle)regroup(Math.floor(t/22));
     const phase=t-cycle*22,cohesion=.58*smooth((phase-2)/5)*(1-smooth((phase-11)/6));
     const m=Math.min(w,h),forces=nodes.map(()=>({x:0,y:0}));
     for(let i=0;i<count;i++)for(let j=i+1;j<count;j++){
       const dx=(nodes[i].x-nodes[j].x)*w/m,dy=(nodes[i].y-nodes[j].y)*h/m,d=Math.hypot(dx,dy);
       if(d>0&&d<.11){const f=(1-d/.11)*.12/d;forces[i].x+=dx*f*m/w;forces[i].y+=dy*f*m/h;forces[j].x-=dx*f*m/w;forces[j].y-=dy*f*m/h;}
     }
     nodes.forEach((p,i)=>{
       p.outer+=((p.isolated?1:0)-p.outer)*(1-Math.exp(-dt*.8));
       const a=p.angle+t*.055,ga=p.group*Math.PI*2/3+rotation+t*.045;
       const freeX=Math.cos(a)*p.radius*.36+Math.sin(t*.31+p.phase)*.018;
       const freeY=Math.sin(a)*p.radius*.34+Math.cos(t*.27+p.phase)*.018;
       const groupX=Math.cos(ga)*.24+Math.cos(p.phase+t*.16)*.055;
       const groupY=Math.sin(ga)*.23+Math.sin(p.phase+t*.16)*.055;
       const edge=outerPoint({...p,outerAngle:p.outerAngle+t*.055+Math.sin(t*.12+p.phase)*.07});
       const tx=(freeX+(groupX-freeX)*cohesion)*(1-p.outer)+edge.x*p.outer+(pointer.active?pointer.x*.025:0);
       const ty=(freeY+(groupY-freeY)*cohesion)*(1-p.outer)+edge.y*p.outer+(pointer.active?pointer.y*.025:0);
       const dx=(p.x-pointer.x)*w/m,dy=(p.y-pointer.y)*h/m,d=Math.hypot(dx,dy);
       const influence=(pointer.active&&d>.001&&d<.36)?(1-d/.36)*.60/d:0;
       p.vx+=((tx-p.x)*.6+forces[i].x+dx*influence*m/w-p.vx*1.7)*dt;
       p.vy+=((ty-p.y)*.6+forces[i].y+dy*influence*m/h-p.vy*1.7)*dt;
       p.x=Math.max(-.42,Math.min(.42,p.x+p.vx*dt));p.y=Math.max(-.40,Math.min(.40,p.y+p.vy*dt));
       const extent=Math.hypot(p.x/.42,p.y/.40);if(extent>1){p.x/=extent;p.y/=extent;}
     });
     const candidates=[];
     for(let i=0;i<count;i++)for(let j=i+1;j<count;j++){
       const key=i+':'+j;let edge=states.get(key);
       if(!edge){edge={i,j,active:Math.random()<.7,next:t+1.4+Math.random()*2.2,alpha:0,phase:Math.random(),rate:.14+Math.random()*.06};states.set(key,edge);}
       if(t>=edge.next){edge.active=!edge.active;edge.next=t+1.4+Math.random()*2.2;}
       const d=Math.hypot((nodes[i].x-nodes[j].x)*w,(nodes[i].y-nodes[j].y)*h);
       if(edge.active&&!nodes[i].isolated&&!nodes[j].isolated&&d<m*.56)candidates.push({edge,d});
     }
     candidates.sort((a,b)=>a.d-b.d);
     const degrees=nodes.map(()=>0),selected=new Set();
     for(const {edge} of candidates)if(degrees[edge.i]<5&&degrees[edge.j]<5){selected.add(edge);degrees[edge.i]++;degrees[edge.j]++;}
     const links=[],signals=[],neighbors=nodes.map(()=>({sum:[0,0,0],weight:0}));
     for(const edge of states.values()){
       const target=selected.has(edge)?1:0;
       edge.alpha=initial?target:edge.alpha+(target-edge.alpha)*(1-Math.exp(-dt*1.7));
       const alpha=edge.alpha*Math.min(nodes[edge.i].alpha,nodes[edge.j].alpha);
       if(alpha<.015)continue;
       links.push({i:edge.i,j:edge.j,alpha});
       for(const [from,to] of [[edge.i,edge.j],[edge.j,edge.i]]){
         for(let c=0;c<3;c++)neighbors[to].sum[c]+=nodes[from].color[c]*alpha;
         neighbors[to].weight+=alpha;
         signals.push({from,to,u:(t*edge.rate+edge.phase+(from===edge.j?.43:0))%1,alpha});
       }
     }
     nodes.forEach((node,i)=>{
       for(let c=0;c<3;c++){
         const neighbor=neighbors[i],target=neighbor.weight?node.base[c]*.5+neighbor.sum[c]/neighbor.weight*.5:node.base[c];
         node.color[c]+=(target-node.color[c])*(1-Math.exp(-dt*.6));
       }
     });
     return {nodes,links,signals};
   },
   clear(){nodes.length=0;states.clear();}
 };
}

// A projected cube with visible-face culling and camera-space lighting.
function symbiosisCubeFaces(r,yaw,pitch){
 const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
 const rotate=(x,y,z)=>{const xx=x*cy+z*sy,zz=-x*sy+z*cy;return {x:xx,y:y*cp-zz*sp,z:y*sp+zz*cp}};
 const side=r*.67;
 const vertices=Array.from({length:8},(_,i)=>{
   const v=rotate(i&1?side:-side,i&2?side:-side,i&4?side:-side),scale=1/(1-v.z/(r*12));
   return {x:v.x*scale,y:v.y*scale,z:v.z};
 });
 const faces=[
   {ids:[0,2,6,4],normal:[-1,0,0]}, {ids:[1,5,7,3],normal:[1,0,0]},
   {ids:[0,4,5,1],normal:[0,-1,0]}, {ids:[2,3,7,6],normal:[0,1,0]},
   {ids:[0,1,3,2],normal:[0,0,-1]}, {ids:[4,6,7,5],normal:[0,0,1]}
 ];
 return faces.map(face=>{
   const n=rotate(...face.normal),points=face.ids.map(i=>vertices[i]);
   const diffuse=Math.max(0,-n.x*.4-n.y*.65+n.z*.65);
   return {points,visible:n.z>0.0001,depth:points.reduce((sum,p)=>sum+p.z,0)/4,shade:-.38+diffuse*.82};
 }).filter(face=>face.visible).sort((a,b)=>a.depth-b.depth);
}
// Lighting follows the current peer-influenced color; it never changes the model.
function drawSymbiosisNode(ctx,node,p,r,view={yaw:.55,pitch:-.35}){
 const shade=amount=>`rgb(${node.color.map(v=>Math.round(amount>=0?v+(255-v)*amount:v*(1+amount))).join(',')})`;
 ctx.globalAlpha=node.alpha??1;
 const shadow=ctx.createRadialGradient(p.x+r*.12,p.y+r*.22,r*.3,p.x+r*.12,p.y+r*.22,r*1.18);
 shadow.addColorStop(0,'rgba(23,35,55,.16)');shadow.addColorStop(1,'rgba(23,35,55,0)');
 ctx.beginPath();ctx.arc(p.x+r*.12,p.y+r*.22,r*1.18,0,Math.PI*2);ctx.fillStyle=shadow;ctx.fill();
 if(node.type==='human'){
   const surface=ctx.createRadialGradient(p.x-r*.35,p.y-r*.38,r*.07,p.x-r*.12,p.y-r*.12,r*1.18);
   surface.addColorStop(0,shade(.8));surface.addColorStop(.25,shade(.38));
   surface.addColorStop(.62,shade(0));surface.addColorStop(1,shade(-.48));
   ctx.beginPath();ctx.arc(p.x,p.y,r,0,Math.PI*2);ctx.fillStyle=surface;ctx.fill();
   ctx.strokeStyle=shade(-.28);ctx.lineWidth=.55;ctx.stroke();
   ctx.beginPath();ctx.arc(p.x-r*.32,p.y-r*.36,r*.16,0,Math.PI*2);
   ctx.fillStyle='rgba(255,255,255,.65)';ctx.fill();
 }else{
   for(const face of symbiosisCubeFaces(r,view.yaw,view.pitch)){
     const surface=ctx.createLinearGradient(p.x-r,p.y-r,p.x+r,p.y+r);
     surface.addColorStop(0,shade(Math.min(.75,face.shade+.13)));
     surface.addColorStop(1,shade(Math.max(-.6,face.shade-.08)));
     ctx.beginPath();
     face.points.forEach((v,i)=>{if(i===0)ctx.moveTo(p.x+v.x,p.y+v.y);else ctx.lineTo(p.x+v.x,p.y+v.y)});
     ctx.closePath();ctx.fillStyle=surface;ctx.fill();
     ctx.strokeStyle=shade(Math.min(.65,face.shade+.18));ctx.lineWidth=Math.max(.35,r*.055);ctx.stroke();
   }
 }
 ctx.globalAlpha=1;
}

// Rotate actual XYZ coordinates and apply perspective before drawing in Canvas 2D.
function projectSymbiosisNode(node,w,h,yaw,pitch){
 const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
 const rx=node.x*cy+node.z*sy,rz=-node.x*sy+node.z*cy;
 const ry=node.y*cp-rz*sp,depth=node.y*sp+rz*cp;
 const scale=1/(1-depth*.8),light=.72+.28*Math.max(0,Math.min(1,(depth+.46)/.92));
 return {x:w*(.5+rx*scale*.88),y:h*(.5+ry*scale*.88),depth,scale,light};
}
function createSymbiosisMotion(palette){
 let model=null,count=0;
 return {
   draw(o){
     const {ctx,w,h,t}=o,n=w<480?36:52;
     if(n!==count){model?.clear();model=createSymbiosisModel(palette,n);count=n;}
     const yaw=t*.06+(o.rotation||0),pitch=.16+(o.tilt||0);
     const sx=o.x/.88,sy=o.y/.88;
     const px=sx*Math.cos(yaw)+sy*Math.sin(pitch)*Math.sin(yaw),py=sy*Math.cos(pitch);
     const {nodes,links,signals}=model.update(t,w,h,{x:px,y:py,active:o.hover&&!o.dragging});
     const points=nodes.map(node=>projectSymbiosisNode(node,w,h,yaw,pitch));
     const color=node=>`rgb(${node.color.map(Math.round).join(',')})`;
     for(const edge of links){
       const a=points[edge.i],b=points[edge.j];
       ctx.globalAlpha=1;ctx.strokeStyle=`rgba(35,59,96,${edge.alpha*.26*(a.light+b.light)/2})`;ctx.lineWidth=.85*(a.scale+b.scale)/2;
       ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
     }
     for(const signal of signals){
       const a=points[signal.from],b=points[signal.to],scale=a.scale+(b.scale-a.scale)*signal.u;
       ctx.beginPath();ctx.arc(a.x+(b.x-a.x)*signal.u,a.y+(b.y-a.y)*signal.u,1.8*scale,0,Math.PI*2);
       ctx.fillStyle=color(nodes[signal.from]);ctx.globalAlpha=signal.alpha*.9*(a.light+b.light)/2;ctx.fill();
     }
     const order=nodes.map((node,i)=>({node,p:points[i]})).sort((a,b)=>a.p.depth-b.p.depth);
     for(const {node,p} of order){
       const r=node.size*Math.min(1,Math.min(w,h)/220)*p.scale;
       drawSymbiosisNode(ctx,{...node,alpha:node.alpha*p.light},p,r,{yaw:yaw+.55,pitch:pitch-.45});
     }
     ctx.globalAlpha=1;
   },
   clear(){model?.clear();model=null;count=0;}
 };
}
