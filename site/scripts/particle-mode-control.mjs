// Shared decorative SVG; existing page-specific handlers own the mode state.
export function particleModeControl(attribute){
 const points=[[0,0],[-2.5,-3.5],[3,-2.5],[-3.5,2],[2,3.5],[-7,-6],[0,-8],[7,-6],[-8,0],[8,1],[-6,7],[0,8],[7,7]];
 return `<div class="particle-distribution-toggle">${['repel','attract'].map((mode,i)=>{
  const label=i?'Particles move toward cursor':'Particles move away from cursor',scale=i?.55:1;
  return `<button class="particle-mode-button" type="button" ${attribute}="${mode}" aria-pressed="${!i}" aria-label="${label}" title="${label}"><svg class="particle-mode-icon particle-mode-icon-${mode}" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false"><g>${points.map(([x,y],j)=>`<circle cx="${12+x*scale}" cy="${12+y*scale}" r="${i?(j===0?.9:.75):(j===0?1.25:1.05)}"/>`).join('')}</g></svg></button>`;
 }).join('')}</div>`;
}
