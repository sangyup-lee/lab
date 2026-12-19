import {researchAtlasSVGParticles} from './research-atlas.mjs';
// Decorative particles only; native links keep navigation usable without JavaScript.
export function CircularParticleNavigation(mode,research={areas:[]}){
 if(!['expand','converge'].includes(mode))throw new Error('Unknown particle navigation mode');
 const expand=mode==='expand',label=expand?'Explore Research Projects':'Explore Research Areas',href=expand?'#/projects':'#/research';
 const colors=['#315579','#648CB8','#926B5B','#64766A'];
 const dots=Array.from({length:28},(_,i)=>{
  const phase=i*2.399963,r=(expand?21:12)*Math.sqrt((i+.5)/28);
  const x=r*Math.cos(phase),y=r*Math.sin(phase),scale=expand?1.12+.07*Math.sin(i*1.7):.54+.13*Math.cos(i*.9);
  const radius=.8+1.15*(.5+.5*Math.sin(i*1.71))**3,size=(radius-.8)/1.15;
  const f=n=>n.toFixed(3);
  return `<circle cx="${f(30+x)}" cy="${f(30+y)}" r="${f(radius)}" fill="${colors[i%4]}" opacity="${f(.5+.38*(.5+.5*Math.cos(i*.73)))}" style="--particle-dx:${f(x*(scale-1))}px;--particle-dy:${f(y*(scale-1))}px;--particle-delay:${i%5*6}ms;--particle-shadow-x:${f(1+.6*size)}px;--particle-shadow-y:${f(2+.8*size)}px;--particle-shadow-blur:${f(3+1.2*size)}px;--particle-shadow-alpha:${f(.12+.06*size)}"/>`;
 }).join('');
 return `<a class="circular-particle-navigation" data-particle-navigation="${mode}" href="${href}" aria-label="${label}"><span class="circular-particle-navigation-disc"><svg viewBox="0 0 60 60" width="60" height="60" aria-hidden="true" focusable="false">${expand?dots:researchAtlasSVGParticles(research)}</svg></span><span class="circular-particle-navigation-label" aria-hidden="true"><span class="circular-particle-navigation-tooltip">${label} <span aria-hidden="true">↗</span></span></span></a>`;
}
