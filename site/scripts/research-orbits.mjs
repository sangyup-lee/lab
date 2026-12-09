// Supplied Multidimensional Research Orbits equations in 900 x 400 logical pixels.
export function researchOrbitPoint(a,j,rx=.35,ry=.2){
 const r=.58+j*.027,b=j*.618;let x=r*Math.cos(a),y=r*.72*Math.sin(a);
 const tilt=j*.57,z=y*Math.sin(tilt);y*=Math.cos(tilt);
 const X=x*Math.cos(b)-y*Math.sin(b),Y=x*Math.sin(b)+y*Math.cos(b);
 const xx=X*Math.cos(ry)+z*Math.sin(ry),zz=-X*Math.sin(ry)+z*Math.cos(ry);
 const yy=Y*Math.cos(rx)-zz*Math.sin(rx),depth=Y*Math.sin(rx)+zz*Math.cos(rx),scale=4.5/(4.5-depth);
 return {x:450+xx*148*1.2*scale,y:200+yy*148*scale,d:depth,s:scale};
}
export function researchOrbitScene(t=0,rx=.35,ry=.2){
 const colors=['#926B5B','#648CB8','#64766A'],orbits=[],dots=[];
 for(let j=0;j<25;j++){
  orbits.push({color:colors[j%3],points:Array.from({length:201},(_,i)=>researchOrbitPoint(i/200*Math.PI*2,j,rx,ry))});
  for(let k=0;k<3;k++){const angle=j*2.399+k*2.094+t*.00045*(j%2?1:-1),a=researchOrbitPoint(angle,j,rx,ry);dots.push({...a,j,k,radius:(1.3+2.9*Math.sin(j*1.7+k)**4)*a.s,color:colors[j%3],alpha:.45+.45*(a.d+1.5)/3});}
 }
 dots.sort((a,b)=>a.d-b.d);return {orbits,dots};
}
export function researchOrbitFallback(){
 const {orbits,dots}=researchOrbitScene(),f=n=>Number(n.toFixed(3));
 return '<svg viewBox="0 0 900 400" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg"><defs><filter id="research-orbit-core-glow" x="-200%" y="-200%" width="500%" height="500%"><feDropShadow dx="0" dy="0" stdDeviation="11" flood-color="#648CB8" flood-opacity=".85"/><feDropShadow dx="0" dy="0" stdDeviation="4.5" flood-color="#648CB8" flood-opacity=".75"/></filter></defs>'+orbits.map(o=>`<path d="${o.points.map((p,i)=>(i?'L':'M')+f(p.x)+' '+f(p.y)).join(' ')}" stroke="${o.color}" stroke-width="0.9" opacity="0.35" fill="none"/>`).join('')+dots.map(p=>`<circle cx="${f(p.x)}" cy="${f(p.y)}" r="${f(p.radius)}" fill="${p.color}" opacity="${f(p.alpha)}"/>`).join('')+'<circle cx="450" cy="200" r="8" fill="#435C7A" filter="url(#research-orbit-core-glow)"/></svg>';
}
