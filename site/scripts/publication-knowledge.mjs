export const knowledgeColors=['#926B5B','#648CB8','#64766A'];
export function knowledgeProject(x,y,z,t){const angle=.28+.15*Math.sin(t*.00016),xx=x*Math.cos(angle)-z*Math.sin(angle),zz=x*Math.sin(angle)+z*Math.cos(angle);return {x:450+xx,y:270-y+zz*.3};}
// Rigid rotations about the column's center gently vary its axis without scaling layers.
export function knowledgeAxisRotate(x,y,z,t){
 const pitch=.105*Math.sin(t*.00016),roll=.095*Math.sin(t*.00012)+.018*Math.sin(t*.00021),cy=y-105;
 const yy=cy*Math.cos(pitch)-z*Math.sin(pitch),zz=cy*Math.sin(pitch)+z*Math.cos(pitch);
 return {x:x*Math.cos(roll)-yy*Math.sin(roll),y:105+x*Math.sin(roll)+yy*Math.cos(roll),z:zz};
}
export function knowledgeAxisProject(x,y,z,t,view){let p=knowledgeAxisRotate(x,y,z,t);if(view&&(view.yaw||view.pitch)){
 const cy=p.y-105,xx=p.x*Math.cos(view.yaw)+p.z*Math.sin(view.yaw),zz=-p.x*Math.sin(view.yaw)+p.z*Math.cos(view.yaw);
 p={x:xx,y:105+cy*Math.cos(view.pitch)-zz*Math.sin(view.pitch),z:cy*Math.sin(view.pitch)+zz*Math.cos(view.pitch)};
 }return knowledgeProject(p.x,p.y,p.z,t);}
// Stable per-dot variation produces smooth movement along the assigned layer line.
export function knowledgeOrbitAngle(t,layer,index,identity=''){
 let seed=(layer+1)*127.1+(index+1)*311.7;for(const ch of identity)seed+=ch.charCodeAt(0)*.73;
 const random=n=>{const v=Math.sin(seed+n*74.7)*43758.5453;return v-Math.floor(v);};
 const phase=random(1)*Math.PI*2,phase2=random(2)*Math.PI*2;
 return index*2.399+t*.0001*(.6+.8*random(3))*(random(4)<.5?-1:1)
  +.12*(Math.sin(t*.00023+phase)-Math.sin(phase))
  +.045*(Math.sin(t*.00041+phase2)-Math.sin(phase2));
}
export function knowledgeOrbitNode(project,r,h,a,t){
 const orbitPoint=delta=>project(r*1.9*Math.cos(a+delta),h,r*.68*Math.sin(a+delta),t);
 return {...orbitPoint(0),orbitPoint};
}
export function knowledgeVisual(t,axisMotion=false,view){const project=axisMotion?(x,y,z,t)=>knowledgeAxisProject(x,y,z,t,view):knowledgeProject;return Array.from({length:16},(_,k)=>{const h=k*13.8+4*Math.sin(t*.00045+k*.3),r=115+34*Math.sin(k*.22);return {color:knowledgeColors[k%3],outline:Array.from({length:181},(_,i)=>{const a=i/180*Math.PI*2;return project(r*1.9*Math.cos(a),h,r*.68*Math.sin(a),t);}),nodes:Array.from({length:40},(_,j)=>{const a=knowledgeOrbitAngle(t,k,j);return {...knowledgeOrbitNode(project,r,h,a,t),radius:.7+2.6*Math.sin(j*1.71+k)**6,alpha:.35+.45*Math.sin(j*.7)**2};})};});}
// Timeline color accents are decorative unless an actual H–A–S tag is recorded.
export const knowledgeStrataColors=[...knowledgeColors,'#435C7A'];
export function knowledgeIdentity(value){let seed=2166136261;for(const c of String(value)){seed^=c.charCodeAt(0);seed=Math.imul(seed,16777619);}return seed>>>0;}
export function knowledgeStrataProject(x,y,z,t,view={},axisMotion=true){
 const yaw=.28+(axisMotion?.55*Math.sin(t*.000055):0)+(view?.yaw||0),pitch=(axisMotion?.09*Math.sin(t*.00013):0)+(view?.pitch||0),roll=axisMotion?.055*Math.sin(t*.00009):0;
 const xx=x*Math.cos(yaw)+z*Math.sin(yaw),zz=-x*Math.sin(yaw)+z*Math.cos(yaw);
 const yy=y*Math.cos(pitch)-zz*Math.sin(pitch),depth=y*Math.sin(pitch)+zz*Math.cos(pitch);
 const px=xx*Math.cos(roll)-yy*Math.sin(roll),py=xx*Math.sin(roll)+yy*Math.cos(roll),scale=950/(950-depth),fit=1/(1+.55*Math.abs(Math.sin(view?.pitch||0)));
 return {x:435+px*scale*fit,y:175+(-py*scale+depth*.34)*.7*fit,depth,scale:scale*fit};
}
export function knowledgeTimeline(items,t,axisMotion=false,view){
 const groups=publicationYears(items).filter(([year])=>year!=='Undated').reverse(),n=groups.length;
 return groups.map(([year,papers],k)=>{
  const seed=knowledgeIdentity(year),phase=(seed%1000)/1000*Math.PI*2,h=n===1?0:-85+k*170/(n-1),clock=axisMotion?t:0;
  const cx=12*Math.sin(phase+clock*.00009),cz=8*Math.cos(phase+clock*.00007),rx=230+12*Math.sin(phase),rz=88+7*Math.cos(phase),tilt=.028*Math.sin(phase+clock*.00008),color=knowledgeStrataColors[seed%4];
  const point=a=>{const x=rx*Math.cos(a),z=rz*Math.sin(a),y=h+z*tilt+x*.018*Math.cos(phase);return knowledgeStrataProject(cx+x,y,cz+z,clock,view,axisMotion);};
  const outline=Array.from({length:181},(_,i)=>point(i/180*Math.PI*2));
  const anchor=outline.reduce((right,p)=>p.x>right.x?p:right,outline[0]);
  return {year,color,label:{x:755,y:175-h},anchor,outline,nodes:papers.map((paper,j)=>{
   const identity=knowledgeIdentity(paper.id||paper.title||''),a=knowledgeOrbitAngle(clock,Number(year),0,paper.id||paper.title||'')+(identity%10000)/10000*Math.PI*2,domains=pubDomains(paper),baseRadius=3.8+.85*(identity%101)/100;
   const orbitPoint=delta=>{const p=point(a+delta),depth=Math.max(0,Math.min(1,(p.depth+300)/600));return {...p,radius:baseRadius*p.scale,alpha:.58+.34*depth};};
   return {...orbitPoint(0),orbitPoint,color:domains.length?knowledgeColors[['humans','ai','society'].indexOf(domains[0])]:knowledgeStrataColors[identity%4],decorativeColor:!domains.length,paper};
  })};
 });
}
import {publicationYears,pubDomains} from './publication-content.mjs';
