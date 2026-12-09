export const researchGraphicTypes=['particle-fields','orbital-systems','behavioral-trajectories','dynamic-networks','organic-waves','information-flows','sound-patterns','market-dynamics','confidence-signals','behavioral-landscape','investment-trust','divergent-pathways','personalized-intelligence'];
export function researchGraphicConfig(p){
 const words=[p.title,...(p.keywords||[])].join(' ').toLowerCase();
 const inferred=/music|sound/.test(words)?'sound-patterns':/investor|market|financial/.test(words)?'market-dynamics':/journalis|information flow/.test(words)?'information-flows':/multi.agent|collective/.test(words)?'dynamic-networks':/goal|decept|align/.test(words)?'behavioral-trajectories':/health|trust/.test(words)?'organic-waves':/autonom|action/.test(words)?'orbital-systems':'particle-fields';
 const type=researchGraphicTypes.includes(p.graphicType)?p.graphicType:inferred;
 const defaults={'particle-fields':160,'orbital-systems':25,'behavioral-trajectories':38,'dynamic-networks':70,'organic-waves':30,'information-flows':48,'sound-patterns':45,'market-dynamics':30,'confidence-signals':24,'behavioral-landscape':60,'investment-trust':52,'divergent-pathways':32,'personalized-intelligence':180};
 let seed=2166136261;for(const c of String(p.graphicSeed??p.id??'research')){seed^=c.charCodeAt(0);seed=Math.imul(seed,16777619);}
 const colors=Array.isArray(p.graphicColors)?p.graphicColors.filter(c=>/^#[a-f0-9]{6}$/i.test(c)):[];
 return {type,seed:seed>>>0,colors:colors.length?colors:['#926B5B','#648CB8','#64766A'],density:Math.round(Math.max(8,Math.min(240,Number(p.graphicDensity)||defaults[type]))),motion:p.graphicMotion!==false,speed:Math.max(.05,Math.min(2,Number(p.graphicAnimationSpeed)||.4))};
}
export function researchGraphicSVG(p,time=0,amount=0){
 const c=researchGraphicConfig(p);let state=c.seed;const random=()=>{state+=0x6D2B79F5;let n=Math.imul(state^state>>>15,1|state);n^=n+Math.imul(n^n>>>7,61|n);return ((n^n>>>14)>>>0)/4294967296;};
 const f=n=>Number(n.toFixed(3)),color=i=>c.colors[i%c.colors.length],t=time*c.speed,a=c.motion?Math.max(0,Math.min(1,amount)):0,n=c.density,seedPhase=random()*Math.PI*2;let shapes='';
 const circle=(x,y,r,fill,opacity)=>`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}" opacity="${f(opacity)}"/>`;
 const path=(d,stroke,width,opacity)=>`<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" opacity="${f(opacity)}"/>`;
 if(c.type==='personalized-intelligence'){
  const W=p.graphicDetail?360:240,left={x:W*.22,y:75},right=[35,75,115].map((y,g)=>({x:W*.77+a*2*Math.sin(t*.5+g),y:y+a*1.3*Math.cos(t*.4+g)}));
  const cubic=(p0,p1,p2,p3,u)=>(1-u)**3*p0+3*(1-u)**2*u*p1+3*(1-u)*u*u*p2+u**3*p3;
  for(let g=0;g<3;g++)for(let j=0;j<14;j++){const startY=left.y+(j-6.5)*1.8,endY=right[g].y+(j-6.5)*1.1,startX=left.x+16,endX=right[g].x-12,c1=W*.4,c2=W*.6;
   shapes+=path(`M ${f(startX)} ${f(startY)} C ${f(c1)} ${f(startY)} ${f(c2)} ${f(endY)} ${f(endX)} ${f(endY)}`,color(g+1),.45,.24);
   const u=(j*.618+g*.23+a*t*.08)%1;shapes+=circle(cubic(startX,c1,c2,endX,u),cubic(startY,startY,endY,endY,u),.55+.6*random(),color(g+1),.5*Math.sin(Math.PI*u));
  }
  for(let g=0;g<4;g++){const center=g?right[g-1]:left,count=g?95:n,extent=g?18:29;
   for(let j=0;j<count;j++){const r=extent*Math.sqrt((j+.5)/count),angle=j*2.399963+g*.8+seedPhase*.1,x=center.x+r*1.02*Math.cos(angle)+a*1.4*Math.sin(t*.6+j*.7+g),y=center.y+r*Math.sin(angle)+a*1.2*Math.cos(t*.5+j*.5);shapes+=circle(x,y,.45+1.35*random()**2,color(g),.3+.5*random());}
  }
 }else if(c.type==='confidence-signals'){
  for(let i=0;i<n;i++){let d='';for(let k=0;k<=90;k++){const u=k/90,x=12+216*u,y=75+(i-(n-1)/2)*1.5+(3+22*u)*(1+a*.18)*Math.sin(u*8+i*.16+a*.5*Math.sin(t*.6));d+=(k?' L ':'M ')+f(x)+' '+f(y);}shapes+=path(d,['#926B5B','#648CB8','#435C7A'][i%3],.55,.22+.3*i/n);}
  for(let i=0;i<85;i++){const u=random(),x=15+210*u,y=75+(random()-.5)*(25+65*u)+a*3*Math.sin(t*.7+i);shapes+=circle(x,y,.55+1.8*random()**2,'#926B5B',.3+.4*random());}
 }else if(c.type==='behavioral-landscape'){
  for(let z=0;z<23;z++)for(let x=0;x<n;x++){const u=x/(n-1),v=z/22,depth=.52+.48*v,h=10*Math.sin(u*9+v*3)+8*Math.cos(v*7-u*3)+a*4*Math.sin(t*.55+u*8+v*4);shapes+=circle(120+(u-.5)*213*depth,37+v*77-h,.35+.65*depth*random(),['#926B5B','#648CB8','#64766A'][(x+z)%3],.22+.5*depth);}
 }else if(c.type==='investment-trust'){
  for(let i=0;i<n;i++){const h=12+45*random()+a*4*Math.sin(t*.6+i*.4);shapes+=`<rect x="${f(15+210*i/(n-1))}" y="${f(125-h)}" width="2" height="${f(h)}" fill="#64766A" opacity=".27"/>`;}
  for(let j=0;j<14;j++){let d='';for(let k=0;k<=70;k++){const u=k/70,x=13+214*u,y=65+16*Math.sin(u*7+j*.1)+(j-6.5)*2*Math.cos(u*3)+a*3*Math.sin(t*.5+u*8+j*.2);d+=(k?' L ':'M ')+f(x)+' '+f(y);}shapes+=path(d,j%2?'#435C7A':'#648CB8',.6,.3);}
  for(let i=0;i<42;i++){const u=random();shapes+=circle(15+210*u,67+18*Math.sin(u*7)+(random()-.5)*35+a*3*Math.sin(t*.7+i),.6+1.4*random()**2,'#926B5B',.5);}
 }else if(c.type==='divergent-pathways'){
  const cubic=(p0,p1,p2,p3,u)=>(1-u)**3*p0+3*(1-u)**2*u*p1+3*(1-u)*u*u*p2+u**3*p3;
  for(let i=0;i<n;i++){const y0=15+120*i/(n-1),y1=15+120*random(),bend=70+(random()-.5)*26,d=`M 14 ${f(y0)} C 65 ${f(y0)} 88 75 120 75 C 154 75 180 ${f(bend)} 226 ${f(y1)}`,brown=i%5===0;shapes+=`<path d="${d}" fill="none" stroke="${brown?'#926B5B':i%2?'#648CB8':'#435C7A'}" stroke-width=".6" opacity=".35"${brown?' stroke-dasharray="2.5 2.5"':''}/>`;const u=(i*.618+a*t*.08)%1;shapes+=circle(cubic(120,154,180,226,u),cubic(75,75,bend,y1,u),.8+random()*.7,brown?'#926B5B':'#648CB8',.6);}
  shapes+=circle(120,75,3,'#435C7A',.95);
 }else if(c.type==='particle-fields'){
   for(let i=0;i<n;i++){const g=i%2,j=Math.floor(i/2),u=(j+.5)/Math.ceil(n/2),r=43*Math.sqrt(u),angle=j*2.399963+g*.9+seedPhase*.2,x=94+g*51+r*1.1*Math.cos(angle),y=75+r*Math.sin(angle);shapes+=circle(x+a*(2.4*Math.sin(t+j*.8)+(120-x)*.065),y+a*2.1*Math.cos(t*.8+j),.55+2.25*random()**2,color(g),.35+.5*random());}
 }else if(c.type==='orbital-systems'){
   for(let i=0;i<n;i++){const u=i/Math.max(1,n-1),angle=i*7.1+seedPhase*8+a*9*Math.sin(t*.23);shapes+=`<ellipse cx="120" cy="75" rx="${f(22+u*71)}" ry="${f(10+u*36)}" transform="rotate(${f(angle)} 120 75)" fill="none" stroke="${color(i%5===0?1:0)}" stroke-width="${f(.4+.35*u)}" opacity="${f(.24+.34*u)}"/>`;}shapes='<g transform="translate(120 75) scale(1 .68) translate(-120 -75)">'+shapes+'</g>'+circle(120,75,3.2,color(0),.95);
 }else if(c.type==='behavioral-trajectories'){
   for(let i=0;i<n;i++){const y1=15+120*random(),y2=15+120*random(),bend=(random()-.5)*65+a*4*Math.sin(t*.65+i);shapes+=path(`M 14 ${f(y1)} C 72 ${f(y1+bend)} 169 ${f(y2-bend)} 226 ${f(y2)}`,color(i),.75,.22+.4*random());}
 }else if(c.type==='dynamic-networks'){
   const nodes=Array.from({length:n},(_,i)=>{const angle=i*2.399963,r=10+54*Math.sqrt((i+.5)/n),phase=random()*6.28;return {x:120+r*1.47*Math.cos(angle)+a*2.4*Math.sin(t*.65+phase),y:75+r*Math.sin(angle)+a*2.1*Math.cos(t*.7+phase),r:i%17===0?3.2: .7+1.7*random(),phase};});
   nodes.forEach((p,i)=>nodes.slice(i+1).forEach((q,j)=>{const distance=Math.hypot(p.x-q.x,p.y-q.y),fade=1-a*(.5+.5*Math.sin(t*.7+p.phase+j*.4))*.7;if(distance<29)shapes+=path(`M ${f(p.x)} ${f(p.y)} L ${f(q.x)} ${f(q.y)}`,color(i%2),.4,(1-distance/36)*.32*fade);}));nodes.forEach((p,i)=>shapes+=circle(p.x,p.y,p.r,color(i%2),.48+.35*random()));
 }else if(c.type==='organic-waves'||c.type==='information-flows'){
   const woven=c.type==='information-flows';
   for(let i=0;i<n;i++){const g=i%2,j=Math.floor(i/2),count=Math.ceil(n/2);let d='';for(let k=0;k<=80;k++){const u=k/80,x=10+220*u,envelope=Math.sin(Math.PI*u),phase=u*(woven?9:6.5)+g*2.4+seedPhase*.16;const y=75+(g?1:-1)*(woven?22:28)*Math.cos(Math.PI*u)+(j-(count-1)/2)*(woven?2.1:2.5)*Math.cos(u*3+g)+envelope*(woven?11:19)*Math.sin(phase)+a*3.5*envelope*Math.sin(t*.7+u*7+g);d+=(k?' L ':'M ')+f(x)+' '+f(y);}shapes+=path(d,color(g),woven?.6:.9,.25+.32*j/count);}
 }else if(c.type==='sound-patterns'){
   for(let i=0;i<n;i++){const u=i/(n-1),envelope=Math.sin(Math.PI*u)**.55,height=8+82*envelope*(.2+.8*Math.abs(Math.sin(i*.34+.4))*Math.abs(Math.cos(i*.13))),h=height*(1+a*.16*Math.sin(t+i*.23));shapes+=`<rect x="${f(18+204*u)}" y="${f(75-h/2)}" width="1.1" height="${f(h)}" fill="${color(i)}" opacity="${f(.42+.35*random())}"/>`;}
 }else{
   let d='';for(let i=0;i<n;i++){const x=18+204*i/(n-1),height=13+39*random()+a*3*Math.sin(t*.7+i*.41);shapes+=`<rect x="${f(x-1.8)}" y="${f(119-height)}" width="3.6" height="${f(height)}" fill="${color(0)}" opacity="${f(.2+.25*random())}"/>`;const y=86-19*Math.sin(i*.16)-7*Math.cos(i*.53)+a*2.2*Math.sin(t*.6+i*.25);d+=(i?' L ':'M ')+f(x)+' '+f(y);}shapes+=path(d,'#435C7A',.85,.86);
 }
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${c.type==='personalized-intelligence'&&p.graphicDetail?360:240} 150" aria-hidden="true" focusable="false"><rect width="${c.type==='personalized-intelligence'&&p.graphicDetail?360:240}" height="150" fill="#F2F2ED"/>${shapes}</svg>`;
}
export function ResearchGraphic(p,time=0,amount=0,detail=false){
 const c=researchGraphicConfig(p),configuration={id:p.id,graphicType:c.type,graphicSeed:p.graphicSeed??p.id,graphicColors:c.colors,graphicDensity:c.density,graphicMotion:c.motion,graphicAnimationSpeed:c.speed};
 if(c.type==='personalized-intelligence')configuration.graphicDetail=detail;
 const encoded=encodeURIComponent(JSON.stringify(configuration));
 return `<div class="research-graphic" data-research-graphic="${encoded}"${detail?' data-graphic-detail="true"':''}${detail&&c.type==='personalized-intelligence'?' data-graphic-layout="wide"':''}>${researchGraphicSVG(c.type==='personalized-intelligence'?{...p,graphicDetail:detail}:p,time,amount)}</div>`;
}
