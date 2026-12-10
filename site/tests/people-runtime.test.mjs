import {visitorProjects} from '../scripts/project-content.mjs';
import test from 'node:test';import assert from 'node:assert/strict';import vm from 'node:vm';import {readFile} from 'node:fs/promises';import * as publication from '../scripts/publication-content.mjs';import * as content from '../scripts/people-content.mjs';import * as knowledge from '../scripts/people-community.mjs';
const actual=JSON.parse(await readFile(new URL('../src/content/people.json',import.meta.url),'utf8')),demos=JSON.parse(await readFile(new URL('../src/content/people-samples.json',import.meta.url),'utf8')),code=await readFile(new URL('../src/ui/people.js',import.meta.url),'utf8');
function environment(reduce=false){
 const frames=new Map(),timeouts=new Map(),intervals=new Map(),observers=[];let sequence=0,clears=0;const arcs=[],outlines=[];
 const element=()=>({events:{},dataset:{},hidden:false,value:'',style:{},classList:{add(){},remove(){}},innerHTML:'',options:[{outerHTML:'<option value="">All</option>'}],children:[],setAttribute(k,v){this[k]=v;},addEventListener(k,fn,options){(this.events[k]??=new Set()).add(fn);options?.signal?.addEventListener('abort',()=>this.events[k].delete(fn));},emit(k,e={}){for(const fn of this.events[k]||[])fn(e);}});
 const stage=element();stage.clientWidth=900;
 const canvas=element();canvas.width=900;canvas.height=350;canvas.getContext=()=>new Proxy({clearRect(){clears++;arcs.length=0;outlines.length=0;},arc(x,y,r){arcs.push({x,y,r});},moveTo(x,y){outlines.push({x,y});},lineTo(x,y){outlines.push({x,y});}},{get:(target,key)=>target[key]??(()=>{}),set:(target,k,v)=>(target[k]=v,true)});canvas.getBoundingClientRect=()=>({left:0,top:0,width:900,height:350});stage.querySelector=()=>canvas;
 const names=['.people-stage','.people-tooltip','.people-mode-note','[data-people-sections]','.people-node-buttons','.people-selection','.people-community-controls'];const nodes=Object.fromEntries(names.map(name=>[name,name==='.people-stage'?stage:element()]));
 for(const k of ['query','year','type','area','domain'])nodes['#pub-'+k]=element();
 const root=element();root.querySelector=s=>nodes[s];root.querySelectorAll=()=>[];
 const document=element();document.hidden=false;document.querySelector=()=>root;document.querySelectorAll=()=>[];document.getElementById=()=>({scrollIntoView(){}});
 const mq=element();mq.matches=reduce;const window=element();
 const context=vm.createContext({...publication,...content,...knowledge,visitorProjects,AbortController,location:{hash:'#/people'},peopleSeed:actual,peoplePreviewSamples:demos,pages:{},researchData:{areas:[]},document,window,matchMedia:()=>mq,publicationSeed:[],publicationTimelineSamples:[],publicationPreviewSamples:[],projectSeed:[],researchData:{areas:[]},devicePixelRatio:2,IntersectionObserver:class{constructor(cb){this.cb=cb;observers.push(this);}observe(){}disconnect(){this.disconnected=true;}},ResizeObserver:class{observe(){}disconnect(){}},requestAnimationFrame:fn=>{frames.set(++sequence,fn);return sequence;},cancelAnimationFrame:id=>frames.delete(id),setTimeout:fn=>{timeouts.set(++sequence,fn);return sequence;},clearTimeout:id=>timeouts.delete(id),setInterval:fn=>{intervals.set(++sequence,fn);return sequence;},clearInterval:id=>intervals.delete(id),fetch:async url=>({ok:true,json:async()=>url==='/api/people'?actual:[]}),mountResearchGraphics(){}});
 vm.runInContext(code,context);vm.runInContext('mountPeople()',context);
 return {context,frames,intervals,observers,document,mq,nodes,root,canvas,arcs,outlines,get clears(){return clears;},step(now){const list=[...frames.values()];frames.clear();list.forEach(fn=>fn(now));},flush(){const callbacks=[...timeouts.values()];timeouts.clear();callbacks.forEach(fn=>fn());}};
}

test('People visual and community modes share a canvas; selecting a member highlights their profile and clearing restores it',()=>{const e=environment();e.observers[0].cb([{isIntersecting:true}]);e.step(100);assert.equal(e.arcs.length,300);const width=e.canvas.width,height=e.canvas.height;e.root.emit('click',{target:{closest:()=>({dataset:{peopleMode:'community'},hasAttribute:()=>false})}});e.flush();assert.equal(e.canvas.width,width);assert.equal(e.canvas.height,height);assert.match(e.nodes['.people-mode-note'].textContent,/Member data/);e.root.emit('click',{target:{closest:()=>({dataset:{communitySelect:'member-sohee-yoon'},hasAttribute:()=>false})}});assert.match(e.nodes['.people-selection'].innerHTML,/Sohee Yoon/);e.root.emit('click',{target:{closest:()=>({dataset:{},hasAttribute:k=>k==='data-people-clear'})}});assert.equal(e.nodes['.people-selection'].innerHTML,'');vm.runInContext('disposePeople()',e.context);assert.equal(e.frames.size,0);assert.equal(e.intervals.size,0);});
test('People animation stops offscreen, in hidden documents, under reduced motion and after route disposal',()=>{const e=environment();assert.equal(e.frames.size,0);e.observers[0].cb([{isIntersecting:true}]);assert.equal(e.frames.size,1);e.observers[0].cb([{isIntersecting:false}]);assert.equal(e.frames.size,0);e.observers[0].cb([{isIntersecting:true}]);e.document.hidden=true;e.document.emit('visibilitychange');assert.equal(e.frames.size,0);e.document.hidden=false;e.document.emit('visibilitychange');assert.equal(e.frames.size,1);e.mq.matches=true;e.mq.emit('change');assert.equal(e.frames.size,0);vm.runInContext('disposePeople()',e.context);assert.ok(e.observers[0].disconnected);assert.equal(e.document.events.visibilitychange.size,0);const reduced=environment(true);reduced.observers[0].cb([{isIntersecting:true}]);assert.equal(reduced.frames.size,0);vm.runInContext('disposePeople()',reduced.context);});

test('Live approved member edits update cards, Community buttons, profile routes and recorded research links; private records disappear',async()=>{
 const e=environment();await new Promise(resolve=>setImmediate(resolve));
 const member={id:'member-update-fixture',name:'Isolated Updated Member',category:'doctoral',position:'Fixture position',visibility:'published',publicConsent:true,projectIds:['project-test-fixture'],researchAreaIds:[],publicationIds:[]},project={id:'project-test-fixture',slug:'project-test-fixture',title:'Isolated project fixture',visibility:'published'};
 e.context.fetch=async url=>({ok:true,json:async()=>url==='/api/people'?[...actual,member]:url==='/api/projects'?[project]:[]});
 await e.intervals.values().next().value();assert.match(e.nodes['[data-people-sections]'].innerHTML,/Isolated Updated Member/);assert.match(e.nodes['.people-node-buttons'].innerHTML,/Isolated Updated Member/);assert.match(e.context.pages['person-member-update-fixture'].main,/Isolated project fixture/);
 e.context.fetch=async url=>({ok:true,json:async()=>url==='/api/people'?[...actual,{...member,publicConsent:false}]:[]});await e.intervals.values().next().value();assert.ok(!e.nodes['[data-people-sections]'].innerHTML.includes('Isolated Updated Member'));assert.equal(e.context.pages['person-member-update-fixture'],undefined);vm.runInContext('disposePeople()',e.context);
});

test('People hover displaces the scene smoothly and releases slowly; satellite motion alone is slowed',()=>{
 const a=environment(),b=environment();for(const e of [a,b]){e.observers[0].cb([{isIntersecting:true}]);e.step(100);}
 a.canvas.emit('pointermove',{pointerType:'mouse',clientX:450,clientY:175});
 const difference=()=>Math.max(...a.arcs.map((p,i)=>Math.hypot(p.x-b.arcs[i].x,p.y-b.arcs[i].y)));
 for(let t=116;t<=1108;t+=16){a.step(t);b.step(t);}
 const peak=difference();assert.ok(peak>30,'stronger hover has a visible effect');
 a.canvas.emit('pointerleave');a.step(1124);b.step(1124);assert.ok(difference()>peak*.8,'return does not snap');
 for(let t=1140;t<=7700;t+=16){a.step(t);b.step(t);}assert.ok(difference()<1,'settles naturally onto the moving baseline');
 const t=4000,normal=knowledge.communityVisual(t),slow=knowledge.communityVisual(t,t*.45);
 assert.equal(slow.centers[0].x,normal.centers[0].x);assert.equal(slow.centers[0].y,normal.centers[0].y);
 const c=slow.centers[0],r=10+Math.sqrt(1/23)*34,angle=2.399+t*.45*.00016*-1;
 assert.ok(Math.abs(c.particles[1].x-(c.x+r*Math.cos(angle)))<1e-9);
 for(const e of [a,b])vm.runInContext('disposePeople()',e.context);
});

test('Individual satellite wandering is bounded, smooth and different for each particle',()=>{
 const drift=knowledge.communityParticleDrift;
 for(let i=0;i<12;i++)for(let j=0;j<23;j++)for(const t of [0,1000,10000,60000]){
  const a=drift(t,i,j),b=drift(t+16,i,j);assert.ok(Math.abs(a.x)<=10&&Math.abs(a.y)<=9);
  assert.ok(Math.hypot(a.x-b.x,a.y-b.y)<.15,'no abrupt frame jumps');
 }
 const a=drift(10000,0,0),b=drift(10000,0,1);assert.notDeepEqual(a,b);
 assert.ok(Math.hypot(a.x-drift(15000,0,0).x,a.y-drift(15000,0,0).y)>1,'slow independent motion remains visible');
});

test('Large nodes change separation smoothly; satellites and ties follow the same centers',()=>{
 const base=knowledge.communityVisual(2000),a=knowledge.communityClusterMotion(base,0),b=knowledge.communityClusterMotion(base,10000);
 const distance=(s,i,j)=>Math.hypot(s.centers[i].x-s.centers[j].x,s.centers[i].y-s.centers[j].y);
 assert.ok(Math.max(...a.centers.map((_,i)=>Math.abs(distance(a,i,(i+1)%12)-distance(b,i,(i+1)%12))))>20);
 for(let t=0;t<60000;t+=1000){const s=knowledge.communityClusterMotion(base,t),next=knowledge.communityClusterMotion(base,t+16);
  s.centers.forEach((c,i)=>{const p=base.centers[i];assert.equal(c.radius,p.radius);assert.ok(Math.hypot(c.x-next.centers[i].x,c.y-next.centers[i].y)<.5);
   c.particles.forEach((q,j)=>{assert.ok(Math.abs((q.x-c.x)-(p.particles[j].x-p.x))<1e-9);assert.ok(Math.abs((q.y-c.y)-(p.particles[j].y-p.y))<1e-9);});
  });
  for(const l of s.links){assert.equal(l.a,s.centers[l.a.i]);assert.equal(l.b,s.centers[l.b.i]);}
 }
});

test('Expanded cluster movement stays inside the frame, including full mouse repulsion and satellites',()=>{
 for(let t=0;t<=180000;t+=750){const scene=knowledge.communityClusterMotion(knowledge.communityVisual(t,t*.45),t);
  for(const c of scene.centers){const points=[c,...c.particles.map((p,j)=>{const d=knowledge.communityParticleDrift(t,c.i,j);return {...p,x:p.x+d.x,y:p.y+d.y};})];
   for(const p of points)for(const [mx,my] of [[0,0],[450,190],[900,380],[p.x-70,p.y-70],[p.x+70,p.y+70]]){
    const dx=p.x-mx,dy=p.y-my,d=Math.hypot(dx,dy),push=76*Math.exp(-d*d/36000);
    const q=knowledge.communityConstrainPoint({...p,x:p.x+dx/(d+24)*push,y:p.y+dy/(d+24)*push}),r=Math.max(p.radius,p.orbit||0);
    assert.ok(q.x-r>0&&q.x+r<900&&q.y-r>0&&q.y+r<380,'entire dot and orbit remain visible');
   }
  }
 }
});

test('Distance links fade in and out using final node positions, while Community keeps only recorded ties',()=>{
 const state={alphas:new Map(),time:null},a={i:0,x:100,y:100},b={i:1,x:400,y:100},scene={centers:[a,b],links:[]};
 assert.equal(knowledge.communityDistanceLinks(scene,0,state).links.length,0);
 b.x=180;const first=knowledge.communityDistanceLinks(scene,16,state).links[0];assert.ok(first.alpha>0&&first.alpha<.02);
 let near;for(let t=32;t<=3016;t+=16)near=knowledge.communityDistanceLinks(scene,t,state).links[0];assert.ok(near.alpha>.3);
 b.x=500;const departing=knowledge.communityDistanceLinks(scene,3032,state).links[0];assert.ok(departing.alpha>near.alpha*.98,'does not disappear suddenly');
 let far;for(let t=3048;t<=12000;t+=16)far=knowledge.communityDistanceLinks(scene,t,state);assert.equal(far.links.length,0);
 const communityState={alphas:new Map(),time:null};b.x=180;
 assert.equal(knowledge.communityDistanceLinks(scene,0,communityState,true).links.length,0,'proximity does not invent member collaborations');
 scene.links=[{a,b,cx:140,cy:120}];const recorded=knowledge.communityDistanceLinks(scene,16,communityState,true).links[0];assert.equal(recorded.a,a);assert.equal(recorded.b,b);
 const frozen=knowledge.communityDistanceLinks(scene,16,communityState,true).links[0];assert.equal(frozen.alpha,recorded.alpha,'no fade time elapses while paused');
});

test('Community switches and Space pauses without the removed labels, member buttons or controls',()=>{
 const e=environment();for(const selector of ['.people-mode-note','.people-node-buttons','.people-selection','.people-community-controls'])delete e.nodes[selector];
 vm.runInContext('mountPeople()',e.context);e.observers.at(-1).cb([{isIntersecting:true}]);
 e.root.emit('click',{target:{closest:()=>({dataset:{peopleMode:'community'},hasAttribute:()=>false})}});e.flush();e.step(100);
 assert.ok(e.arcs.length>0);assert.equal(e.frames.size,1);
 e.canvas.emit('keydown',{key:' ',preventDefault(){}});assert.equal(e.frames.size,0);
 e.canvas.emit('keydown',{key:' ',preventDefault(){}});assert.equal(e.frames.size,1);
 vm.runInContext('disposePeople()',e.context);assert.equal(e.frames.size,0);
});


test('Attract switch pulls nodes toward the cursor, bounds the pull and resets on remount',()=>{
 const e=environment();
 for(const p of [{x:450,y:190},{x:451,y:190},{x:500,y:220},{x:600,y:230}]){
  e.context.point=p;
  const result=vm.runInContext('({repel:communityPointerWarp(point,450,190,1,1),attract:communityPointerWarp(point,450,190,1,-1)})',e.context);
  const distance=q=>Math.hypot(q.x-450,q.y-190);
  assert.ok(Number.isFinite(result.attract.x)&&Number.isFinite(result.attract.y));
  assert.ok(distance(result.attract)<=distance(p));
  assert.ok(distance(result.attract)>=distance(p)*.3-1e-9);
  if(distance(p)>0)assert.ok(distance(result.attract)<distance(result.repel));
 }
 e.observers[0].cb([{isIntersecting:true}]);e.step(100);
 e.canvas.emit('pointermove',{pointerType:'mouse',clientX:500,clientY:160});
 e.root.emit('click',{target:{closest:()=>({dataset:{peoplePointerMode:'attract'},hasAttribute:()=>false})}});
 for(let t=150;t<4150;t+=50)e.step(t);
 const attracted=e.arcs.map(p=>({...p}));assert.ok(attracted.length>0);
 vm.runInContext('mountPeople()',e.context);assert.ok(e.frames.size===0); // waits for visibility; no stale loop
 vm.runInContext('disposePeople()',e.context);assert.equal(e.frames.size,0);
});
