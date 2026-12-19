// Atmospheric / Soft Fade reference equations; test fixture only.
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
