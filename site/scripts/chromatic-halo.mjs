// Chromatic_Halo_Soft_Ring.html — exact ring kernel and neutral core stops.
export const researchAreaHaloSize=480;
export const researchAreaHaloCoreStops=[
 [0,'rgba(195,202,197,.96)'],[.25,'rgba(170,181,175,.98)'],
 [.52,'rgba(131,147,141,.97)'],[.73,'rgba(111,128,122,.91)'],
 [.85,'rgba(116,133,127,.54)'],[.96,'rgba(123,140,134,.12)'],[1,'rgba(123,140,134,0)']
];
export function researchAreaHaloRingPixels(N=researchAreaHaloSize,ringInk=.22){
 const PI=Math.PI,TAU=PI*2,palette=[[100,118,106],[146,107,91],[100,140,184]];
 const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
 const gauss=(x,s)=>Math.exp(-.5*(x/s)**2),data=new Uint8ClampedArray(N*N*4);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const dx=(x+.5-N/2)/(N/2),dy=(y+.5-N/2)/(N/2);
  const r=Math.hypot(dx,dy),angle=Math.atan2(dy,dx);
  const u=((angle+PI/2+PI/3+TAU)%TAU)/(TAU/3),k=Math.floor(u)%3,f=u-Math.floor(u);
  let a=palette[k],b=a,mix=0;
  if(f<.12){a=palette[(k+2)%3];b=palette[k];mix=smooth((f+.12)/.24);}
  else if(f>.88){a=palette[k];b=palette[(k+1)%3];mix=smooth((f-.88)/.24);}
  const alpha=Math.min(.67,.51*gauss(r-.81,.055)+.14*gauss(r-.81,.12))*(1-smooth((r-.94)/.06));
  // Deepen only the narrow colored ridge; all alpha and the diffuse halo stay unchanged.
  const ink=1-ringInk*gauss(r-.81,.035)*(1-smooth((Math.abs(r-.81)-.07)/.025));
  const i=(y*N+x)*4;
  data[i]=(a[0]*(1-mix)+b[0]*mix)*ink;data[i+1]=(a[1]*(1-mix)+b[1]*mix)*ink;data[i+2]=(a[2]*(1-mix)+b[2]*mix)*ink;data[i+3]=Math.round(255*alpha);
 }
 return data;
}
export function createResearchAreaHaloSprites(makeCanvas=()=>document.createElement('canvas'),textureSize=researchAreaHaloSize,ringInk=.22){
 const N=researchAreaHaloSize,ring=makeCanvas(),core=makeCanvas();ring.width=ring.height=core.width=core.height=N;
 const q=ring.getContext('2d'),c=core.getContext('2d');if(!q||!c)return null;
 const im=q.createImageData(N,N);im.data.set(researchAreaHaloRingPixels(N,ringInk));q.putImageData(im,0,0);
 const h=c.createRadialGradient(N*.48,N*.46,N*.025,N*.5,N*.5,N*.5);
 for(const [offset,color] of researchAreaHaloCoreStops)h.addColorStop(offset,color);
 c.fillStyle=h;c.fillRect(0,0,N,N);
 if(textureSize<N){
  const resize=source=>{const target=makeCanvas();target.width=target.height=textureSize;const q=target.getContext('2d');q.imageSmoothingEnabled=true;q.imageSmoothingQuality='high';q.drawImage(source,0,0,textureSize,textureSize);source.width=source.height=0;return target;};
  return {ring:resize(ring),core:resize(core)};
 }
 return {ring,core};
}
export function researchAreaHaloAngle(id,time,reduced=false){
 let hash=2166136261;for(const c of String(id))hash=Math.imul(hash^c.charCodeAt(0),16777619)>>>0;
 return hash/4294967296*Math.PI*2+(reduced?0:time/1.22*.12*(.98+(hash%101)/100*.04));
}
export function drawResearchAreaHalo(ctx,sprites,p,angle){
 const r=p.r,hover=p.haloHover||0;
 ctx.save();ctx.translate(p.x,p.y);ctx.rotate(angle);ctx.globalAlpha=p.alpha*(.94+.06*hover);
 ctx.drawImage(sprites.ring,-r,-r,r*2,r*2);ctx.restore();
 ctx.globalAlpha=p.alpha;const cr=r*.61;ctx.drawImage(sprites.core,p.x-cr,p.y-cr,cr*2,cr*2);
}
export function researchAreaHaloSVGDefinitions(){
 const stops=researchAreaHaloCoreStops.map(([offset,color])=>`<stop offset="${offset}" stop-color="${color}"/>`).join('');
 return `<defs><radialGradient id="research-area-halo-core" gradientUnits="userSpaceOnUse" fx=".48" fy=".46" fr=".025" cx=".5" cy=".5" r=".5">${stops}</radialGradient></defs>`;
}
export function researchAreaHaloSVGNode(x,y,r,id){
 const angle=researchAreaHaloAngle(id,0)*180/Math.PI,cr=r*.61;
 return `<image href="./assets/chromatic-halo-ring.png" x="${x-r}" y="${y-r}" width="${r*2}" height="${r*2}" opacity=".94" transform="rotate(${angle} ${x} ${y})"/><rect x="0" y="0" width="1" height="1" fill="url(#research-area-halo-core)" transform="translate(${x-cr} ${y-cr}) scale(${cr*2})"/>`;
}
