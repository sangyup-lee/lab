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
export function knowledgeVisual(t,axisMotion=false,view){const project=axisMotion?(x,y,z,t)=>knowledgeAxisProject(x,y,z,t,view):knowledgeProject;return Array.from({length:16},(_,k)=>{const h=k*13.8+4*Math.sin(t*.00045+k*.3),r=115+34*Math.sin(k*.22);return {color:knowledgeColors[k%3],outline:Array.from({length:181},(_,i)=>{const a=i/180*Math.PI*2;return project(r*1.9*Math.cos(a),h,r*.68*Math.sin(a),t);}),nodes:Array.from({length:40},(_,j)=>{const a=j*2.399+t*.00016*(k%2?1:-1),r2=r*(.65+.35*Math.sin(j*1.6)**2);return {...project(r2*1.9*Math.cos(a),h,r2*.68*Math.sin(a),t),radius:.7+2.6*Math.sin(j*1.71+k)**6,alpha:.35+.45*Math.sin(j*.7)**2};})};});}
export function knowledgeTimeline(items,t,axisMotion=false,view){const project=axisMotion?(x,y,z,t)=>knowledgeAxisProject(x,y,z,t,view):knowledgeProject;const groups=publicationYears(items).filter(([year])=>year!=='Undated').reverse(),n=groups.length;return groups.map(([year,papers],k)=>{const h=n===1?105:30+k*175/(n-1),r=125+18*Math.sin(k*.5),color='#435C7A';return {year,color,label:project(r*1.9+28,h,0,t),outline:Array.from({length:181},(_,i)=>{const a=i/180*Math.PI*2;return project(r*1.9*Math.cos(a),h,r*.68*Math.sin(a),t);}),nodes:papers.map((paper,j)=>{const a=j*2.399+t*.00008*(k%2?1:-1),rr=r*Math.sqrt((j+.5)/papers.length)*.95,domains=pubDomains(paper);return {...project(rr*1.9*Math.cos(a),h,rr*.68*Math.sin(a),t),radius:4,alpha:.85,color:domains.length?knowledgeColors[['humans','ai','society'].indexOf(domains[0])]:color,paper};})};});}
import {publicationYears,pubDomains} from './publication-content.mjs';
