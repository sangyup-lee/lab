import test from 'node:test';import assert from 'node:assert/strict';import vm from 'node:vm';import {readFile} from 'node:fs/promises';
const code=await readFile(new URL('../src/ui/navigation.js',import.meta.url),'utf8');
function setup(wide=true){
 const el=()=>({events:{},attrs:{},addEventListener(k,f,o){(this.events[k]??=new Set()).add(f);o.signal.addEventListener('abort',()=>this.events[k].delete(f));},emit(k,e={}){for(const f of this.events[k]||[])f(e);},setAttribute(k,v){this.attrs[k]=v;},getAttribute(k){return this.attrs[k];}});
 const button=el(),submenu=el(),menu=el(),first=el(),last=el(),group=el(),document=el();document.activeElement=null;
 for(const node of [button,first,last])node.focus=()=>document.activeElement=node;
 group.querySelector=s=>s==='button'?button:submenu;group.contains=node=>[group,button,submenu,first,last].includes(node);submenu.querySelectorAll=()=>[first,last];document.querySelector=s=>s==='.research-nav'?group:menu;
 const context=vm.createContext({document,AbortController,matchMedia:()=>({matches:wide})});vm.runInContext(code+';mountResearchMenu()',context);
 return {button,submenu,menu,group,document,first,last,context};
}
test('Desktop pointer hover opens Research and leaving closes; mobile and touch use disclosure clicks',()=>{
 const e=setup();e.group.emit('pointerenter',{pointerType:'mouse'});assert.equal(e.submenu.hidden,false);assert.equal(e.button.attrs['aria-expanded'],'true');e.group.emit('pointerleave');assert.equal(e.submenu.hidden,true);
 e.group.emit('pointerenter',{pointerType:'touch'});assert.equal(e.submenu.hidden,true);
 const m=setup(false);m.group.emit('pointerenter',{pointerType:'mouse'});assert.equal(m.submenu.hidden,true);m.button.emit('click');assert.equal(m.submenu.hidden,false);m.button.emit('click');assert.equal(m.submenu.hidden,true);
});
test('Keyboard opens and focuses links; Escape, outside click and focus departure close it',()=>{
 const e=setup(),event=key=>({key,target:e.button,preventDefault(){},stopPropagation(){}});
 e.group.emit('keydown',event('ArrowDown'));assert.equal(e.document.activeElement,e.first);e.group.emit('keydown',event('Escape'));assert.equal(e.submenu.hidden,true);assert.equal(e.document.activeElement,e.button);
 e.group.emit('keydown',event('ArrowUp'));assert.equal(e.document.activeElement,e.last);e.group.emit('focusout',{relatedTarget:{}});assert.equal(e.submenu.hidden,true);
 e.button.emit('click');e.document.emit('click',{target:e.first});assert.equal(e.submenu.hidden,false);e.document.emit('click',{target:{}});assert.equal(e.submenu.hidden,true);
});
test('Route remount disposes prior listeners and does not double-toggle the dropdown',()=>{
 const e=setup();vm.runInContext('mountResearchMenu();mountResearchMenu()',e.context);assert.equal(e.button.events.click.size,1);e.button.emit('click');assert.equal(e.submenu.hidden,false);e.menu.emit('click');assert.equal(e.submenu.hidden,true);vm.runInContext('disposeResearchMenu()',e.context);assert.equal(e.button.events.click.size,0);assert.equal(e.document.events.click.size,0);
});
