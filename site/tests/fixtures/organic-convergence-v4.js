// Verbatim V4 reference equations. Variables are provided by the test harness.
function smootherstep(x){x=Math.max(0,Math.min(1,x));return x*x*x*(x*(x*6-15)+10);}
function edgeFade(u,g){return smootherstep(u/[.28,.31,.25][g])*smootherstep((1-u)/[.30,.25,.33][g]);}
function surface(u,g,v){
  const phase=g*Math.PI*2/3;
  const f=[.24,.32,.19][g];
  const angle=u*5.9+phase+Math.sin(u*5.4-t*f+phase)*.33+Math.sin(u*10.5+t*.19+g)*.13;
  const amp=.78+.26*Math.sin(u*3.8+g*1.8+t*.23)+.10*Math.cos(u*12-t*.22);
  const taper=Math.pow(Math.max(0,Math.sin(Math.PI*u)),.38)*Math.pow(edgeFade(u,g),.32);
  const width=(.15+.19*Math.pow(.5+.5*Math.sin(u*8.5+g*1.8+t*.35),1.8)+.10*Math.sin(u*3.7+g+t*.2)**2)*taper;
  const twist=angle+.70*Math.sin(u*6-t*.25+g)+v*.13;
  let x=(u-.5)*5.25+.075*Math.sin(angle+v)*edgeFade(u,g);
  let y=Math.sin(angle)*amp+Math.sin(u*7.4-t*.3+g)*.15+v*width*Math.cos(twist);
  let z=Math.cos(angle)*(amp+.14)+Math.cos(u*4.5+t*.32+g)*.14-v*width*Math.sin(twist);
  const influence=reduced?0:Math.exp(-Math.pow((u-(px+.5))/.22,2));
  y+=py*.52*influence*Math.sin(phase+u*4);
  z+=px*.4*influence;
  return{x,y,z};
}
// Lift along the actual local ribbon normal, rather than the camera z-axis.
function ribbonFrame(u,g,v){
  const p=surface(u,g,v),a=surface(Math.max(0,u-.002),g,v),b=surface(Math.min(1,u+.002),g,v);
  const d=surface(u,g,v-.01),e=surface(u,g,v+.01);
  const tx=b.x-a.x,ty=b.y-a.y,tz=b.z-a.z,wx=e.x-d.x,wy=e.y-d.y,wz=e.z-d.z;
  let nx=ty*wz-tz*wy,ny=tz*wx-tx*wz,nz=tx*wy-ty*wx;
  const length=Math.hypot(nx,ny,nz);
  if(length<1e-10){nx=0;ny=1;nz=0;}else{nx/=length;ny/=length;nz/=length;}
  return{p,nx,ny,nz};
}
function liftFromRibbon(frame,height){
  const {p,nx,ny,nz}=frame;
  return{x:p.x+nx*height,y:p.y+ny*height,z:p.z+nz*height};
}
function project(p){
  const yaw=.10+px*.54+Math.sin(t*.13)*.08,pitch=-.15+py*.35;
  const x=p.x*Math.cos(yaw)+p.z*Math.sin(yaw);
  let z=-p.x*Math.sin(yaw)+p.z*Math.cos(yaw);
  const y=p.y*Math.cos(pitch)-z*Math.sin(pitch);z=p.y*Math.sin(pitch)+z*Math.cos(pitch);
  const f=5.9/(5.9-z);
  return{x:w*.5+x*scale*f,y:h*.48+y*scale*f,z,f};
}
