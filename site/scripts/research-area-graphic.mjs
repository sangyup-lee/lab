// Research-only scenes. Shared scientific palette with ResearchGraphic; no data claims.
export const researchAreaGraphicIds=['human-ai-interaction','ai-agency-autonomy','ai-ai-interaction','ai-society-coevolution','ai-agent-societies-collective-behavior','computational-communication','computational-social-science'];
export function researchAreaScene(id,time=0,energy=0){
 const brown='#926B5B',blue='#648CB8',green='#64766A',navy='#435C7A',golden=2.399963;
 const shapes=[],t=time*.28,speed=1+energy*.5;
 const circle=(x,y,r,color,alpha)=>shapes.push({kind:'circle',x,y,r,color,alpha});
 const line=(points,color,alpha=.3,width=.65)=>shapes.push({kind:'line',points,color,alpha,width});
 const sample=(fn,n=120)=>Array.from({length:n+1},(_,i)=>fn(i/n));
 if(id==='human-ai-interaction'){
  const gap=122+12*Math.sin(t*.45),centers=[400-gap,400+gap];
  for(let g=0;g<2;g++)for(let j=0;j<165;j++){
   const r=Math.sqrt((j+.5)/165),phase=j*golden+g*1.4;
   circle(centers[g]+174*r*Math.cos(phase)+3*Math.sin(t*speed+j*.4),170+116*r*Math.sin(phase)+3*Math.cos(t*.8*speed+j*.7),.9+2.9*(.5+.5*Math.sin(j*1.71))**3,g?blue:brown,.28+.48*(.5+.5*Math.sin(j*.73)));
  }
  for(let j=0;j<13;j++){const y=116+j*9;shapes.push({kind:'bezier',points:[[centers[0]+20,y],[355,y-54+14*Math.sin(t+j*.2)],[445,340-y+42],[centers[1]-20,340-y]],color:j%2?blue:brown,alpha:.22,width:.65});}
 }else if(id==='ai-agency-autonomy'){
  for(let j=0;j<21;j++){
   const rx=85+j*6,ry=25+j*2.3,rotation=j*.19+.035*Math.sin(t*.3),phase=j*golden+t*(.2+j*.006)*speed,cos=Math.cos(rotation),sin=Math.sin(rotation);
   shapes.push({kind:'ellipse',x:400,y:170,rx,ry,rotation,color:j%5===0?navy:blue,alpha:.25+.27*j/21,width:.7});
   circle(400+rx*Math.cos(phase)*cos-ry*Math.sin(phase)*sin,170+rx*Math.cos(phase)*sin+ry*Math.sin(phase)*cos,1.7+j%3*.55,blue,.65);
  }circle(400,170,5,navy,.9);
 }else if(id==='ai-agent-societies-collective-behavior'){
  // Conceptual interacting communities; these particles do not represent study data.
  const centers=Array.from({length:3},(_,g)=>({x:240+g*160+14*Math.sin(t*.35+g*2.094),y:170+27*Math.cos(g*2.094+t*.25)}));
  const nodes=Array.from({length:135},(_,j)=>{
   const g=Math.floor(j/45),k=j%45,r=Math.sqrt((k+.5)/45),phase=k*golden+g*2.094,c=centers[g];
   return {g,x:c.x+102*r*Math.cos(phase)+4*Math.sin(t*speed*.5+j),y:c.y+91*r*Math.sin(phase)+4*Math.cos(t*speed*.4+j*.7)};
  });
  nodes.forEach((p,j)=>nodes.slice(j+1).forEach(q=>{
   const d=Math.hypot(p.x-q.x,p.y-q.y),reach=p.g===q.g?48:68;
   if(d<reach)line([[p.x,p.y],[q.x,q.y]],navy,(1-d/reach)*.38,.6);
  }));
  nodes.forEach((p,j)=>circle(p.x,p.y,1+2.5*(.5+.5*Math.sin(j*1.71))**3,[brown,blue,green][p.g],.36+.4*(.5+.5*Math.cos(j*.9))));
 }else if(id==='ai-ai-interaction'){
  const nodes=Array.from({length:115},(_,j)=>{const r=Math.sqrt((j+.5)/115),phase=j*golden;return {x:400+315*r*Math.cos(phase)+5*Math.sin(t*(.55+j%7*.08)*speed+j),y:170+119*r*Math.sin(phase)+5*Math.cos(t*(.6+j%5*.1)*speed+j*.6)};});
  nodes.forEach((p,j)=>nodes.slice(j+1).forEach(q=>{const d=Math.hypot(p.x-q.x,p.y-q.y);if(d<72)line([[p.x,p.y],[q.x,q.y]],navy,(1-d/72)*.45,.6);}));
  nodes.forEach((p,j)=>circle(p.x,p.y,j%19===0?4.4:1.1+2.3*(.5+.5*Math.sin(j*1.71))**3,[blue,navy,green][j%3],.4+.4*(.5+.5*Math.cos(j*.9))));
 }else if(id==='ai-society-coevolution'){
  const colors=[brown,blue,green];
  for(let g=0;g<3;g++)for(let j=0;j<22;j++)line(sample(u=>{
   const blend=Math.sin(Math.PI*u)**2,phase=u*10+t*.9*speed;
   return [25+750*u,170+(g-1)*88*(1-blend*.95)+48*Math.sin(phase)*blend+34*Math.sin(phase+g*2.094)*(1-blend*.86)+(j-10.5)*2.6*Math.cos(u*6+t*.5+g*.6)+blend*12*Math.sin(u*21-t*1.5+g*.7)];
  }),colors[g],.25+.35*j/22,.72);
  for(let j=0;j<95;j++){const x=290+220*j/94;circle(x,170+48*Math.sin((x-25)/750*10+t*.9*speed)+18*Math.sin(j*golden+t*1.7),.7+1.6*Math.sin(j*1.7)**4,colors[j%3],.38);}
 }else if(id==='computational-communication'){
  for(let j=0;j<36;j++){
   const wave=u=>[25+750*u,170+(j-17.5)*3.25*Math.cos(u*2.6+j*.09)+ (22+j%5*3)*Math.sin(u*(7+j%3*.8)+j*.4+t*.5*speed)*Math.sin(Math.PI*u)];
   line(sample(wave),[brown,blue,navy][j%3],.24+.23*(j%7)/6,.65);
   for(let k=0;k<2;k++){const u=((j*.137+k*.5+t*(.026+j%5*.003)*speed)%1+1)%1,[x,y]=wave(u);circle(x,y,1.4+j%3*.4,[brown,blue,navy][j%3],.68);}
  }
 }else{
  // 46 x 24 projected points. Unknown future area IDs get this abstract fallback.
  const rows=Array.from({length:24},(_,row)=>Array.from({length:46},(_,col)=>{
   const x=(col-22.5)*12,z=(row-11.5)*10,depth=650/(650+z),h=24*Math.sin(col*.19+t*.5*speed)+18*Math.cos(row*.27-t*.35)+12*Math.sin(col*.13+row*.24+t*.2);
   return {x:400+(x*.94+z*.42)*depth,y:187+(z*.5-h)*depth,depth,h};
  }));
  for(let r=0;r<24;r+=4)line(rows[r].map(p=>[p.x,p.y]),navy,.12,.5);
  for(let c=0;c<46;c+=5)line(rows.map(row=>[row[c].x,row[c].y]),blue,.1,.5);
  rows.forEach((row,r)=>row.forEach((p,c)=>circle(p.x,p.y,(.8+.85*(.5+.5*Math.sin(c*.8+r*.6)))*p.depth,[navy,blue,green][(c+r)%3],Math.min(.8,.32+(p.depth-.8)*.7+(p.h+54)/250))));
 }
 return shapes;
}
export function researchAreaSVG(id){
 const f=n=>Number(n.toFixed(3)),point=p=>p.map(f).join(' ');
 return '<svg viewBox="0 0 800 340" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">'+researchAreaScene(id).map(s=>{
  const paint=`opacity="${f(s.alpha)}"`;
  if(s.kind==='circle')return `<circle cx="${f(s.x)}" cy="${f(s.y)}" r="${f(s.r)}" fill="${s.color}" ${paint}/>`;
  if(s.kind==='ellipse')return `<ellipse cx="${s.x}" cy="${s.y}" rx="${s.rx}" ry="${s.ry}" transform="rotate(${f(s.rotation*180/Math.PI)} ${s.x} ${s.y})" fill="none" stroke="${s.color}" stroke-width="${s.width}" ${paint}/>`;
  const d=s.kind==='bezier'?'M '+point(s.points[0])+' C '+s.points.slice(1).map(point).join(' '):s.points.map((p,i)=>(i?'L ':'M ')+point(p)).join(' ');
  return `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="${s.width}" ${paint}/>`;
 }).join('')+'</svg>';
}
export function ResearchAreaGraphic(id){
 const safe=String(id).replace(/[^a-z0-9-]/g,'');
 return `<div class="media research-area-graphic" data-research-area-graphic="${safe}">${researchAreaSVG(id)}<canvas aria-hidden="true"></canvas></div>`;
}
