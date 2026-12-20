// Geometry transcribed from Research_Area_Antique_Gold.html. Demo data is excluded.
export const ecosystemGroups=[
 {id:'humans',label:'Humans',x:-1.02,y:.06,z:.12,color:'#926B5B',size:.49},
 {id:'ai',label:'AI',x:1.02,y:.06,z:.12,color:'#648CB8',size:.49},
 {id:'society',label:'Society',x:0,y:0,z:0,color:'#64766A',size:1.6}
];
export const ecosystemSeed=i=>{const n=Math.sin(i*127.1+311.7)*43758.5453;return n-Math.floor(n);};
export function ecosystemOrbitPoint(p,t){
 const angle=t*.30+.27*Math.sin(t*.19),co=Math.cos(angle),si=Math.sin(angle);
 const ty=.48+.07*Math.sin(t*.14),tz=Math.sqrt(1-ty*ty),u=ty*p.y+tz*p.z,v=tz*p.y-ty*p.z;
 const x=p.x*co-u*si,ru=p.x*si+u*co;return {x,y:ty*ru+tz*v,z:tz*ru-ty*v};
}
export function ecosystemGroupPos(g,i,t){
 if(i===2)return {x:0,y:0,z:0};const p=ecosystemOrbitPoint(g,t),phase=i===0?.15:2.65;
 return {x:p.x+Math.sin(t*.44+phase)*.095,y:p.y+Math.sin(t*.57+phase)*.11,z:p.z+Math.cos(t*.31+phase)*.09};
}
export function ecosystemParticle(g,i,count){
 const q=ecosystemSeed(i+g*81),a=ecosystemSeed(i*3+g*99+4)*Math.PI*2,b=ecosystemSeed(i*7+g*71+9)*2-1;
 const phase=ecosystemSeed(i+123)*Math.PI*2;
 if(g===2)return {g,theta:i*2.399963+q*.16,lat:Math.asin(1-2*(i+.5)/count),rad:.94+q*.09,r:.017+.044*Math.pow(ecosystemSeed(i*9+79),1.45),phase,speed:.13+q*.23};
 const r=.49*(.22+.78*Math.cbrt(q)),v=Math.sqrt(1-b*b);
 return {g,x:r*v*Math.cos(a),y:r*b,z:r*v*Math.sin(a),r:.019+.049*Math.pow(ecosystemSeed(i*9+g*33+13),2.15),phase,speed:.20+ecosystemSeed(i+8)*.28};
}
export function ecosystemParticlePoint(d,center,t){
 if(d.g===2){
  const a=d.theta+t*(.064+.011*Math.sin(d.lat*3))+Math.sin(t*.32+d.phase)*.035,lat=d.lat+Math.sin(t*.29+d.phase)*.040;
  const rd=1.99*(d.rad+.026*Math.sin(a*3+t*.43)+.018*Math.cos(lat*4-t*.31));
  const xx=Math.cos(a)*rd*Math.cos(lat),yy=Math.sin(a)*rd*Math.cos(lat),zz=Math.sin(lat)*rd;
  const tilt=.38+.15*Math.sin(t*.24),y=yy*Math.cos(tilt)-zz*Math.sin(tilt),z=yy*Math.sin(tilt)+zz*Math.cos(tilt),spin=t*.045;
  return {x:xx*Math.cos(spin)+z*Math.sin(spin),y,z:-xx*Math.sin(spin)+z*Math.cos(spin)};
 }
 const a=t*(d.g===0?.115:-.092)+d.phase*.025,dx=d.x*Math.cos(a)+d.z*Math.sin(a),dz=-d.x*Math.sin(a)+d.z*Math.cos(a);
 return {x:center.x+dx+Math.sin(t*d.speed+d.phase)*.045,y:center.y+d.y+Math.cos(t*d.speed+d.phase)*.042,z:center.z+dz};
}
export function ecosystemProject(p,w,h,t,mx=0,my=0,yawOffset=0,pitchOffset=0,zoom=1){
 const scale=Math.min(w/4.9,h/4.9)*zoom,yaw=.04+mx*.55+Math.sin(t*.19)*.095+yawOffset,pitch=-.02+my*.32+pitchOffset;
 const x=p.x*Math.cos(yaw)+p.z*Math.sin(yaw),z=-p.x*Math.sin(yaw)+p.z*Math.cos(yaw);
 const y=p.y*Math.cos(pitch)-z*Math.sin(pitch),depth=p.y*Math.sin(pitch)+z*Math.cos(pitch),f=5.8/(5.8-depth);
 return {x:w*.5+x*scale*f,y:h*.5+y*scale*f,depth,scale:f,unit:scale};
}
// Visual anchors derive from approved domain memberships; hashes vary visual layout only.
export function ecosystemAreaTarget(area,groups,t,hash){
 const weights=area.weights,phase=hash/4294967296*Math.PI*2;
 let x=0,y=0,z=0;
 for(let i=0;i<3;i++){x+=groups[i].x*weights[i];y+=groups[i].y*weights[i];z+=groups[i].z*weights[i];}
 const local=ecosystemOrbitPoint({x:.26*Math.cos(phase),y:.52*Math.sin(phase),z:.48*Math.cos(phase*1.7)},t);
 return {x:x*.62+local.x+Math.sin(t*.49+phase)*.075,y:y*.62+local.y+Math.sin(t*.41+phase*1.3)*.085,z:z*.62+local.z+Math.cos(t*.38+phase)*.105};
}
export const ecosystemAngleBlend=(from,to,k)=>to+Math.atan2(Math.sin(from-to),Math.cos(from-to))*k;
