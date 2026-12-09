// Independent smooth noise adds irregular bobbing above/below the wave path.
function aboutBeadDrift(i,t){
 const unit=k=>{const v=Math.sin((i+1)*127.1+k*311.7)*43758.5453;return v-Math.floor(v)};
 const noise=time=>{const k=Math.floor(time),f=time-k,s=f*f*(3-2*f);return (unit(k)*(1-s)+unit(k+1)*s)*2-1};
 const time=t/(2.2+unit(91)*2.4)+unit(92)*30;
 return (noise(time)*.78+noise(time*1.83+47)*.22)*(.07+unit(93)*.07);
}
// About-only beads retain the wave path beneath their independent vertical drift.
function aboutBeadPositions(w,h,t,x,y,palette){
 const n=w<480?14:21,scale=Math.min(1.15,Math.max(.7,Math.min(w,h)/260));
 return Array.from({length:n},(_,i)=>{
   const j=(i*7)%25,direction=i%3===0?-1:1;
   const u=((i*.61803398875+t*(.018+(i%5)*.004)*direction)%1+1)%1;
   const r=(2.7+5.4*Math.pow(.5+.5*Math.sin(i*2.17),1.4))*scale;
   const yy=h*.5+(j-12)*h*.021+Math.sin(u*8+t*.65+j*.15)*h*.13+Math.cos(u*13-t*.43+j*.08)*h*.055+y*h*.16*Math.exp(-((u-.5-x)**2)*12);
   const py=Math.max(r+2,Math.min(h-r-2,yy-r*.65+h*aboutBeadDrift(i,t)));
   return {x:u*w,y:py,r,color:palette[i%palette.length],alpha:Math.min(1,u/.07,(1-u)/.07)};
 });
}
function drawAboutBeads(o,palette){
 const {ctx,w,h,t,x,y}=o;
 for(const bead of aboutBeadPositions(w,h,t,x,y,palette)){
   const {x:px,y:py,r,color,alpha}=bead;
   const rgb=color.match(/[0-9a-f]{2}/gi).map(v=>parseInt(v,16));
   const shade=a=>`rgb(${rgb.map(v=>Math.round(a>=0?v+(255-v)*a:v*(1+a))).join(',')})`;
   const surface=ctx.createRadialGradient(px-r*.32,py-r*.36,r*.06,px,py,r);
   surface.addColorStop(0,shade(.8));surface.addColorStop(.3,shade(.35));
   surface.addColorStop(.7,color);surface.addColorStop(1,shade(-.38));
   ctx.globalAlpha=alpha*.94;ctx.fillStyle=surface;
   ctx.beginPath();ctx.arc(px,py,r,0,Math.PI*2);ctx.fill();
 }
 ctx.globalAlpha=1;
}
