export const contactMagneticColors=['#926B5B','#648CB8','#64766A','#435C7A'];
// CON-04 equations in the supplied 900 × 370 logical coordinate space.
export function contactMagneticScene(t=0,mx=450,my=185,f=0){
 const particles=Array.from({length:170},(_,i)=>{
  const a=i*2.399963+t*.000045,r=15+Math.sqrt(i/170)*145;
  const x=450+r*2.55*Math.cos(a)+18*Math.sin(t*.0004+i);
  const y=185+r*Math.sin(a)+14*Math.cos(t*.0005+i*.7);
  const d=Math.hypot(x-mx,y-my),w=f*Math.exp(-d*d/26000);
  return {x:x+(mx-x)*w*.68,y:y+(my-y)*w*.68,g:i%4,i,w};
 });
 const links=[];
 for(let i=0;i<particles.length;i++)for(let j=i+1;j<particles.length;j++){
  const a=particles[i],b=particles[j],d=Math.hypot(a.x-b.x,a.y-b.y);
  if(d<55)links.push({a,b,color:a.g===b.g?contactMagneticColors[a.g]:'#435C7A',alpha:(.18+.5*Math.max(a.w,b.w))*(1-d/55)});
 }
 return {particles,links};
}
export function contactMagneticFallback(){
 const {particles,links}=contactMagneticScene(),n=x=>Number(x.toFixed(3));
 return '<svg viewBox="0 0 900 370" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">'+links.map(l=>`<path d="M${n(l.a.x)} ${n(l.a.y)}L${n(l.b.x)} ${n(l.b.y)}" fill="none" stroke="${l.color}" stroke-width=".8" opacity="${n(l.alpha)}"/>`).join('')+particles.map(a=>`<circle cx="${n(a.x)}" cy="${n(a.y)}" r="${n(1+3.6*Math.sin(a.i*1.71)**6)}" fill="${contactMagneticColors[a.g]}" opacity=".55"/>`).join('')+'</svg>';
}
