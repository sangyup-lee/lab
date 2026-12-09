let disposeResearchMenu=()=>{};
function mountResearchMenu(){
 disposeResearchMenu();const group=document.querySelector('.research-nav');if(!group)return;
 const button=group.querySelector('button'),submenu=group.querySelector('.research-nav-submenu'),abort=new AbortController();
 const on=(element,event,fn)=>element.addEventListener(event,fn,{signal:abort.signal});
 const set=open=>{button.setAttribute('aria-expanded',String(open));submenu.hidden=!open;};
 set(false);
 on(group,'pointerenter',e=>{if(e.pointerType!=='touch'&&matchMedia('(min-width:851px)').matches)set(true);});
 on(group,'pointerleave',()=>{if(!group.contains(document.activeElement))set(false);});
 on(button,'click',()=>set(button.getAttribute('aria-expanded')!=='true'));
 on(group,'focusout',e=>{if(!group.contains(e.relatedTarget))set(false);});
 on(group,'keydown',e=>{
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();set(false);button.focus();}
  if(e.target===button&&['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();set(true);const links=submenu.querySelectorAll('a');links[e.key==='ArrowDown'?0:links.length-1]?.focus();}
 });
 on(document,'click',e=>{if(!group.contains(e.target))set(false);});
 on(document.querySelector('.menu'),'click',()=>set(false));
 disposeResearchMenu=()=>{abort.abort();set(false);};
}
