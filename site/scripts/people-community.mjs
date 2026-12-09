import {peopleColor,communityLinks} from './people-content.mjs';
export const communityColors=['#926B5B','#648CB8','#64766A','#435C7A'];
export function communityVisual(t,particleTime=t){
 const centers=Array.from({length:12},(_,i)=>{const a=i*2.399963+t*.0001,r=45+Math.sqrt(i/12)*130;return {x:450+r*2.05*Math.cos(a)+15*Math.sin(t*.0005+i),y:190+r*.8*Math.sin(a)+12*Math.cos(t*.0004+i),g:i%4,i,color:communityColors[i%4],radius:5.5,orbit:12+2*Math.sin(t*.0008+i)};});
 const links=[];for(let i=0;i<centers.length;i++)for(let j=i+1;j<centers.length;j++){const a=centers[i],b=centers[j],d=Math.hypot(a.x-b.x,a.y-b.y);if(d<240)links.push({a,b,cx:(a.x+b.x)/2,cy:(a.y+b.y)/2+24*Math.sin(t*.0003+i+j),alpha:.33*(1-d/260)});}
 return {centers:centers.map(a=>({...a,particles:Array.from({length:23},(_,j)=>{const b=j*2.399+particleTime*.00016*(a.i%2?1:-1),r=10+Math.sqrt(j/23)*34;return {x:a.x+r*Math.cos(b),y:a.y+r*Math.sin(b),radius:.8+1.8*Math.sin(j*1.7)**4,alpha:.35+.4*Math.sin(j*.7)**2};})})),links};
}
export function communityMembers(members,projects,publications,t,particleTime=t){const pi=members.find(p=>p.category==='pi'),others=members.filter(p=>p!==pi),ordered=pi?[pi,...others]:others;const centers=ordered.map((member,i)=>{const central=member===pi,a=(i-(pi?1:0))*2.399963+t*.00007,r=central?0:70+Math.sqrt((i+1)/Math.max(1,ordered.length))*90;const x=450+r*1.8*Math.cos(a)+(central?4:9)*Math.sin(t*.0003+i),y=190+r*.65*Math.sin(a)+(central?4:7)*Math.cos(t*.00024+i);return {x,y,i,member,color:peopleColor(member),radius:18,orbit:25+2*Math.sin(t*.0006+i),particles:Array.from({length:23},(_,j)=>{const b=j*2.399+particleTime*.00013*(i%2?1:-1),r=29+Math.sqrt(j/23)*19;return {x:x+r*Math.cos(b),y:y+r*Math.sin(b),radius:.8+1.8*Math.sin(j*1.7)**4,alpha:.35+.4*Math.sin(j*.7)**2};})};});const byId=new Map(centers.map(p=>[p.member.id,p]));const links=communityLinks(members,projects,publications).map(l=>{const a=byId.get(l.a),b=byId.get(l.b);return {...l,a,b,cx:(a.x+b.x)/2,cy:(a.y+b.y)/2+18*Math.sin(t*.0003+a.i+b.i),alpha:.35};});return {centers,links};}

// Stable per-particle seeds create slow, continuous wandering without frame-to-frame jitter.
export function communityParticleDrift(t,group,index){
 const seed=(n)=>{const x=Math.sin((group+1)*127.1+(index+1)*311.7+n*74.7)*43758.5453;return x-Math.floor(x);};
 const phase=seed(0)*Math.PI*2,speed=.00018+seed(1)*.00025;
 return {x:(6+seed(2)*4)*(Math.sin(t*speed+phase)+.35*Math.sin(t*speed*.61+phase*1.7))/1.35,
 y:(5+seed(3)*4)*(Math.cos(t*speed*.79+phase*1.3)+.35*Math.sin(t*speed*1.17+phase*.7))/1.35};
}

// Bounded breathing and independent drift keep the existing network composition intact.
export function communityClusterMotion(scene,t){
 const shifts=scene.centers.map(a=>({
  x:(450-a.x)*.22*(1+Math.sin(t*.00022+a.i*1.73))+27*Math.sin(t*.00031+a.i*2.37),
  y:(190-a.y)*.19*(1+Math.cos(t*.00019+a.i*1.41))+17*Math.sin(t*.00027+a.i*1.91)
 }));
 const centers=scene.centers.map((a,i)=>({...a,x:a.x+shifts[i].x,y:a.y+shifts[i].y,
  particles:a.particles.map(p=>({...p,x:p.x+shifts[i].x,y:p.y+shifts[i].y}))}));
 return {centers,links:scene.links.map(l=>({...l,a:centers[l.a.i],b:centers[l.b.i],
  cx:l.cx+(shifts[l.a.i].x+shifts[l.b.i].x)/2,cy:l.cy+(shifts[l.a.i].y+shifts[l.b.i].y)/2}))};
}

// Ease toward the frame boundary instead of clipping or stopping abruptly.
export function communityConstrainPoint(p){
 const margin=Math.max(p.radius||0,p.orbit||0)+4,band=24;
 const bound=(v,size)=>v<margin+band?margin+band*Math.exp((v-margin-band)/band):v>size-margin-band?size-margin-band*Math.exp((size-margin-band-v)/band):v;
 return {...p,x:bound(p.x,900),y:bound(p.y,380)};
}

// Measure rendered positions, with a wide distance fade and slower temporal release.
export function communityDistanceLinks(scene,t,state,recordedOnly=false){
 const dt=state.time===null?0:Math.max(0,Math.min(50,t-state.time));state.time=t;
 const candidates=recordedOnly?scene.links:scene.centers.flatMap((a,i)=>scene.centers.slice(i+1).map(b=>({a,b,
  cx:(a.x+b.x)/2,cy:(a.y+b.y)/2+24*Math.sin(t*.0003+a.i+b.i)})));
 const keys=new Set(),links=[];
 for(const l of candidates){const key=l.a.i+':'+l.b.i;keys.add(key);
  const d=Math.hypot(l.a.x-l.b.x,l.a.y-l.b.y),u=Math.max(0,Math.min(1,(d-95)/160));
  const target=.33*(1-u*u*(3-2*u)),previous=state.alphas.get(key)??target;
  const alpha=previous+(target-previous)*(1-Math.exp(-dt/(target>previous?650:1400)));
  state.alphas.set(key,alpha);if(alpha>.001)links.push({...l,alpha});
 }
 for(const key of state.alphas.keys())if(!keys.has(key))state.alphas.delete(key);
 return {...scene,links};
}
