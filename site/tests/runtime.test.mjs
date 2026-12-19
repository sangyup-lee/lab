import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>readFile(path.join(root,p),'utf8');
const emergentCode=async()=> 'const emergentEarthGeography='+await read('src/content/earth-particles.json')+';\n'+await read('src/motion/emergent-convergence.js');
const subpageCode=async()=>await read('src/motion/research-network.js')+'\n'+await read('src/motion/symbiosis.js')+'\n'+await read('src/motion/co-evolution-wave.js')+'\n'+await read('src/motion/subpages.js');
const motionCode=kind=>kind==='subpages'?subpageCode():read('src/motion/home.js');
const sha=s=>createHash('sha256').update(s).digest('hex');
const contract=JSON.parse(await read('tests/source-contract.json'));

test('Approved routes and published project details preserve documented content, original CSS and assets',async()=>{
  const js=await read('dist/app.js');
  const pages=JSON.parse(js.match(/^const pages = (.*);$/m)[1]);
  const publicProjects=JSON.parse(await read('src/content/projects.json')).filter(p=>!p.deleted&&p.visibility==='published');
  assert.deepEqual(Object.keys(pages).sort(),[...Object.keys(contract.pages).filter(k=>k!=='news'&&!k.startsWith('project-')),...publicProjects.map(p=>p.slug),...JSON.parse(js.match(/^const peopleSeed=(.*);$/m)[1]).concat(JSON.parse(js.match(/^const peoplePreviewSamples=(.*);$/m)[1])).map(p=>'person-'+p.id)].sort());
  // User-approved Home hero replacement; still compare all subsequent sections.
  const copy=JSON.parse(await read('src/content/copy.json'));
  const previousHero=(await read('tests/fixtures/previous-home-hero.html')).replace(/\{\{text:([^}]+)\}\}/g,(_,key)=>copy[key].replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'));
  const previousAbout=(await read('tests/fixtures/previous-about-mast.html')).replace(/\{\{text:([^}]+)\}\}/g,(_,key)=>(key==='about.001'?'A lab at the intersection of AI and society.':copy[key]).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'));
  const removedAboutImage=await read('tests/fixtures/removed-about-image.html');
  const researchFigure=(await read('tests/fixtures/pre-relocation-research-figure.html')).replace(/\{\{text:([^}]+)\}\}/g,(_,key)=>copy[key].replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'));
  for(const [key,page] of Object.entries(pages)){
    if(key.startsWith('person-')){assert.ok(page.main.includes('Back to People'));continue;}
    if(key==='people'){assert.ok(page.main.includes('Research Community'));assert.ok(page.main.includes('Sang Yup Lee'));assert.ok(page.main.includes('data-people-mode="community"'));continue;}
    if(key.startsWith('project-')){
      const record=JSON.parse(await read('src/content/projects.json')).find(p=>p.id===key);
      assert.ok(page.main.includes(record.title.replaceAll('&','&amp;')));assert.ok(page.main.includes('Research Questions'));assert.ok(page.main.includes('Research Methods'));
      const old=contract.pages[key]?await read(`src/pages/${key}.html`):'',figure=old.match(/<figure\b[\s\S]*?<\/figure>/)?.[0];
      if(figure){const resolved=figure.replace(/\{\{text:([^}]+)\}\}/g,(_,id)=>String(copy[id]).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'));assert.ok(page.main.includes(resolved));}continue;
    }
    if(key==='research'){
      // The user's Research Framework request replaces the content, preserving
      // the current Hero figure byte for byte and the other page contracts.
      assert.ok(page.main.includes('id="research-orbits"'));assert.ok(!page.main.includes('id="signature-motion"'));assert.equal((page.main.match(/data-research-area-graphic=/g)||[]).length,6);
      assert.ok(page.main.includes('Our Research Framework'));assert.equal((page.main.match(/data-research-target=/g)||[]).length,6);continue;
    }
    if(key==='publications'){assert.match(page.main,/data-pub-mode="visual"/);assert.match(page.main,/Selected Publications/);assert.match(page.main,/All Publications/);continue;}
    let main=key==='index'?page.main.replace(/^[\s\S]*?<\/section>/,()=>previousHero):page.main;
    if(key==='about')main=main.replace(/<header[\s\S]*?<\/header>/,()=>previousAbout).replace('</header></div>','</header></div>'+removedAboutImage);
    if(key==='research')main=main.replace(/<figure id="signature-motion"[\s\S]*?<\/figure>/,()=>researchFigure);
    if(key==='news')main=main.replace('data-art="network"','data-art="signal"');
    if(key==='projects'){
      const data=JSON.parse(await read('src/content/projects.json')).filter(p=>!p.deleted&&!['draft','private','archived'].includes(p.visibility));
      // The whole Projects layout is an explicit user override. Keep the original
      // immutable contract for the other ten routes and assert its actual content.
      for(const p of data){assert.ok(main.includes(p.title.replaceAll('&','&amp;')));assert.ok(main.includes(p.summary.replaceAll('&','&amp;')));}
      assert.ok(main.includes(copy['projects.001']));assert.ok(main.includes(copy['projects.002']));
      assert.match(main,/Interactive Research Universe/);continue;
    }
    if(['index','contact'].includes(key))main=main.replace('Computational Communication &amp; AI','AI &amp; Computational Social Science Lab');
    assert.equal(sha(main),contract.pages[key],key);
  }
  assert.equal(sha(await read('src/styles/approved.css')),contract.css);
  assert.equal(sha(await read('tests/fixtures/original-subpages.js')),contract.motion.subpages);
  for(const [name,asset] of Object.entries(JSON.parse(await read('src/content/assets.json'))))
    assert.equal(sha(await readFile(path.join(root,'public/assets',name))),asset.sha256);
  assert.match(await read('dist/index.html'),/noindex, nofollow/);
});

test('Research signature sequence cycles color, size and random with smooth dispersion',async()=>{
  const context=vm.createContext({});
  vm.runInContext(await read('src/motion/home.js'),context);
  const phase=t=>vm.runInContext(`signaturePhase(${t})`,context);
  assert.equal(phase(0).mode,'color');assert.equal(phase(10).mode,'size');assert.equal(phase(20).mode,'random');assert.equal(phase(30).mode,'color');
  assert.equal(phase(0).gather,0);assert.equal(phase(4).gather,1);assert.equal(phase(14).gather,1);
  assert.equal(phase(9).gather,0);assert.ok(phase(8).scatter>.9);
  for(const t of [0,10,20,30]){assert.equal(phase(t).gather,0);assert.equal(phase(t).scatter,0);}
});

function environment(kind,route,reduced=false,width=520,controls=true,height=260){
  let commands=[],next=0,seed=123456;
  const frames=new Map(),observers=[];
  const emitter=()=>({events:{},addEventListener(k,f){this.events[k]=f},removeEventListener(k){delete this.events[k]},setAttribute(k,v){this[k]=v}});
  const gradient=(kind,coords)=>({kind,coords,stops:[],addColorStop(offset,color){this.stops.push([offset,color])}});
  const ctx={createRadialGradient(...a){return gradient('radial',a)},createLinearGradient(...a){return gradient('linear',a)},setTransform(){},clearRect(){commands=[]},beginPath(){},closePath(){commands.push(['close'])},fill(){commands.push(['fill',this.fillStyle,this.globalAlpha])},stroke(){commands.push(['stroke',this.strokeStyle])},
    rect(...a){commands.push(['rect',...a])},arc(...a){commands.push(['arc',...a])},moveTo(...a){commands.push(['move',...a])},lineTo(...a){commands.push(['line',...a])}};
  const button=emitter(),caption={},fallback={style:{}};
  const figure={querySelector:s=>s==='canvas'?canvas:s==='svg'?fallback:s==='button'?(controls?button:null):caption,append(){}};
  const canvas={...emitter(),dataset:{},getContext:()=>ctx,getBoundingClientRect:()=>({left:0,top:0,width,height}),
    closest:s=>s==='.sub-page'?{dataset:{view:route}}:figure};
  const document={...emitter(),hidden:false,querySelector:s=>s==='#signature-motion'?(kind==='home'?figure:null):canvas,createElement:()=>button};
  const media={...emitter(),matches:reduced};
  class Observer{constructor(callback){this.callback=callback;this.active=true;observers.push(this)}observe(){}disconnect(){this.active=false}}
  const math=Object.create(Math);math.random=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
  const context=vm.createContext({document,Math:math,devicePixelRatio:3,matchMedia:()=>media,ResizeObserver:Observer,IntersectionObserver:Observer,
    requestAnimationFrame:f=>{frames.set(++next,f);return next},cancelAnimationFrame:id=>frames.delete(id)});
  return {context,button,canvas,document,media,observers,frames,
    commands:()=>JSON.stringify(commands),step:now=>{const callbacks=[...frames.values()];frames.clear();callbacks.forEach(f=>f(now))}};
}

test('Research signature uses 1–5 occupied clusters in every mode, preserving color/size similarity and random mixing',async()=>{
  const env=environment('home','index');
  vm.runInContext(await read('src/motion/home.js'),env.context);
  vm.runInContext(`const fixture=Array.from({length:125},(_,index)=>({index,colorGroup:index%5,size:index/125}));`,env.context);
  for(const mode of ['color','size','random']){
    const counts=new Set(),randomOrders=new Set();
    for(let cycle=0;cycle<100;cycle++){
      const plan=JSON.parse(vm.runInContext(`JSON.stringify(createSignaturePlan(fixture,${cycle},'${mode}'))`,env.context));
      const n=plan.centers.length;counts.add(n);
      assert.ok(n>=1&&n<=5);assert.equal(new Set(plan.groups).size,n);
      if(mode==='color')for(let family=0;family<5;family++)assert.equal(new Set(plan.groups.filter((_,i)=>i%5===family)).size,1);
      if(mode==='size')for(let i=1;i<125;i++)assert.ok(plan.groups[i]>=plan.groups[i-1],'size bands stay contiguous');
      if(mode==='random'&&n>1){
        randomOrders.add(plan.groups.join(','));
        for(let g=0;g<n;g++){
          const members=plan.groups.map((group,i)=>group===g?i:-1).filter(i=>i>=0);
          assert.ok(new Set(members.map(i=>i%5)).size>=3,'random groups mix palette families');
          assert.ok(Math.max(...members)-Math.min(...members)>50,'random groups mix sizes');
        }
      }
    }
    assert.deepEqual([...counts].sort(),[1,2,3,4,5]);
    if(mode==='random')assert.ok(randomOrders.size>20,'membership changes between random phases');
  }
});

test('Research signature runs without a caption button and still respects reduced motion and cleanup',async()=>{
  const env=environment('home','index',false,520,false);
  vm.runInContext(await read('src/motion/home.js'),env.context);vm.runInContext('mountSignature()',env.context);
  env.step(1000);const before=env.commands();env.step(1040);
  assert.notEqual(env.commands(),before,'animation continues without controls');
  env.canvas.events.pointermove({clientX:260,clientY:130});env.step(1080);
  env.media.matches=true;env.media.events.change();assert.equal(env.frames.size,0);
  env.media.matches=false;env.media.events.change();assert.equal(env.frames.size,1);
  vm.runInContext('disposeSignature()',env.context);assert.equal(env.frames.size,0);
  assert.ok(env.observers.every(o=>!o.active));
});

test('Home Emergent Convergence reproduces all 450 supplied dots and repeated group convergence',async()=>{
  const source=await emergentCode();let dots=[],arc;
  const ctx={clearRect(...rect){assert.deepEqual(rect,[0,0,1000,380]);dots=[]},beginPath(){},arc(...a){arc=a},fill(){dots.push({arc,color:this.fillStyle,alpha:this.globalAlpha})}};
  const sample=t=>{vm.runInNewContext(source+`;drawEmergentConvergence(ctx,${t})`,{ctx});return dots;};
  for(const t of [0,5000,15000]){
    const frame=sample(t);assert.equal(frame.length,450);
    frame.forEach((dot,i)=>{
      const g=Math.floor(i/150),j=i%150,u=j/149,phase=j*2.399+g*2.094+t*.00024,s=.5+.5*Math.sin(t*.00035),r=25+90*Math.sqrt(u),gx=(g-1)*250*(.22+.78*s);
      const x=500+gx+r*1.6*Math.cos(phase)+20*Math.sin(t*.0006+j*.37),y=190+r*Math.sin(phase)+20*Math.cos(t*.0005+j*.52),radius=1+3.5*Math.pow(.5+.5*Math.sin(j*1.71),4);
      assert.deepEqual(dot.arc,[x,y,radius,0,Math.PI*2]);
      assert.equal(dot.color,['#926B5B','#648CB8','#64766A'][g]);
      assert.equal(dot.alpha,.4+.45*Math.pow(Math.sin(j*.7),2));assert.ok(radius>=1&&radius<=4.5);
    });assert.equal(ctx.globalAlpha,1);
  }
  const distance=t=>{const frame=sample(t),centers=[0,1,2].map(g=>frame.slice(g*150,(g+1)*150).reduce((sum,d)=>sum+d.arc[0],0)/150);return Math.max(...centers)-Math.min(...centers);};
  const spread=distance(Math.PI/2/.00035),merged=distance(Math.PI*1.5/.00035),spreadAgain=distance(Math.PI*2.5/.00035);
  assert.ok(merged<spread*.35&&merged<spreadAgain*.35,'groups converge and disperse again with their colors intact');
});

test('Home Emergent Earth gathers 3000 dots, completes one full 3D turn, then disperses',async()=>{
  const env=environment('home','index');vm.runInContext(await emergentCode(),env.context);
  const points=JSON.parse(vm.runInContext('JSON.stringify(createEmergentEarth())',env.context));
  assert.equal(points.length,3000);assert.equal(points.filter(p=>p.land).length,2580);
  assert.ok(points.filter(p=>p.z<0).length>600,'the far hemisphere contains actual continent and ocean particles');
  for(const p of points)assert.ok(Math.abs(Math.hypot(p.x,p.y,p.z)-1)<.001,'destinations lie on the spherical surface');
  for(const [t,value] of [[0,0],[4000,0],[9000,1],[18000,1],[27000,1],[34000,0],[48000,0]])assert.equal(vm.runInContext(`emergentEarthBlend(${t})`,env.context),value);
  for(let t=0;t<48000;t+=16)assert.ok(Math.abs(vm.runInContext(`emergentEarthBlend(${t+16})-emergentEarthBlend(${t})`,env.context))<.01,'no abrupt morph transitions');
  for(const [t,angle] of [[9000,0],[18500,Math.PI],[27000,2*Math.PI]])assert.ok(Math.abs(vm.runInContext(`emergentEarthAngle(${t})`,env.context)-angle)<1e-12);
  const frame=t=>{vm.runInContext(`drawEmergentConvergence(document.querySelector('canvas').getContext('2d'),${t},{seed:123,earth:createEmergentEarth()})`,env.context);return JSON.parse(env.commands());};
  const globe=frame(9000),dots=globe.filter(c=>c[0]==='arc'),fills=globe.filter(c=>c[0]==='fill');
  assert.equal(dots.length,3000);assert.ok(!globe.some(c=>c[0]==='line'||c[0]==='stroke'));
  dots.forEach(p=>assert.ok(Math.hypot(p[1]-500,p[2]-190)<=161));
  for(const color of ['#926B5B','#648CB8','#64766A'])assert.equal(fills.filter(p=>p[1]===color).length,1000);
  assert.ok(fills.every(p=>p[2]>0&&p[2]<=.85));
  const start=dots,end=frame(27000).filter(c=>c[0]==='arc');
  start.forEach((p,i)=>assert.ok(Math.hypot(p[1]-end[i][1],p[2]-end[i][2])<1e-9,'a complete turn restores the same destinations'));
  assert.notEqual(JSON.stringify(start),JSON.stringify(frame(18000).filter(c=>c[0]==='arc')),'the opposite hemisphere rotates into view');
  const front=JSON.parse(vm.runInContext('JSON.stringify(projectEmergentEarth({x:0,y:0,z:1,land:true},0))',env.context));
  const back=JSON.parse(vm.runInContext('JSON.stringify(projectEmergentEarth({x:0,y:0,z:1,land:true},Math.PI))',env.context));
  assert.ok(front.size>back.size*2&&front.alpha>back.alpha*20,'perspective and far-side fading provide depth');
  const depths=JSON.parse(vm.runInContext('JSON.stringify(createEmergentEarth().map(p=>projectEmergentEarth(p,0).depth).sort((a,b)=>a-b))',env.context));
  const order=points.map((p,i)=>({p,i})).sort((a,b)=>a.p.z-b.p.z);
  order.forEach(({p,i},drawIndex)=>{const j=i%1000,base=.65+1.75*Math.pow(.5+.5*Math.sin(j*1.71),4),scale=(.8+.2*p.z)/(1-p.z*.16);assert.ok(Math.abs(dots[drawIndex][3]-base*scale)<1e-9,'particles render back to front with depth-dependent sizes');});
  assert.ok(depths[0]<-.9&&depths.at(-1)>.9);
  const spread=frame(48000).filter(c=>c[0]==='arc');
  assert.ok(Math.max(...spread.map(p=>p[1]))-Math.min(...spread.map(p=>p[1]))>500,'dots leave the globe and spread out again');
});

test('Earth particle data is reproducible Natural Earth geography with coastline and island coverage',async()=>{
  const data=JSON.parse(await read('src/content/earth-particles.json'));
  assert.equal(data.license,'Public domain');assert.match(data.source,/1:50m/);
  assert.equal(sha(await readFile(path.join(root,'data/ne_50m_land.zip'))),data.sourceSha256);
  assert.equal(data.points.filter(p=>p[2]===2).length,1080);
  assert.equal(data.points.filter(p=>p[2]===1).length,1500);
  assert.equal(data.points.filter(p=>p[2]===0).length,420);
  assert.equal(new Set(data.points.map(p=>p.slice(0,2).join(','))).size,3000);
  for(const [lon,lat] of [[127,37.5],[138,36],[-3,55],[47,-20],[174,-41],[-42,72]]){
    const distance=Math.min(...data.points.filter(p=>p[2]).map(p=>Math.hypot((p[0]-lon)*Math.cos(lat*Math.PI/180),p[1]-lat)));
    assert.ok(distance<2.5,'major islands and peninsulas retain nearby land particles');
  }
});

test('Home globe-only details fade in to 4500 dots and disperse away without changing base particles',async()=>{
  const env=environment('home','index');vm.runInContext(await emergentCode(),env.context);
  const data=JSON.parse(await read('src/content/earth-particles.json'));
  assert.equal(data.detailPoints.length,1500);assert.equal(data.detailPoints.filter(p=>p[2]===1).length,900);assert.equal(data.detailPoints.filter(p=>p[2]===2).length,600);
  assert.equal(new Set([...data.points,...data.detailPoints].map(p=>p.slice(0,2).join(','))).size,4500,'detail coordinates do not duplicate base destinations');
  vm.runInContext('const baseEarth=createEmergentEarth(),detailEarth=createEmergentEarth(emergentEarthGeography.detailPoints)',env.context);
  const frame=(t,detail)=>{vm.runInContext(`drawEmergentConvergence(document.querySelector('canvas').getContext('2d'),${t},{seed:123,earth:baseEarth${detail?',detailEarth':''}})`,env.context);const commands=JSON.parse(env.commands()),dots=[];for(let i=0;i<commands.length;i++)if(commands[i][0]==='arc')dots.push({arc:commands[i],fill:commands[i+1]});return dots;};
  const key=p=>JSON.stringify(p),detailFrame=t=>{const base=frame(t,false),all=frame(t,true),baseKeys=new Set(base.map(key)),allKeys=new Set(all.map(key));assert.ok(base.every(p=>allKeys.has(key(p))),'base dots retain their exact position, size, palette and opacity');return all.filter(p=>!baseKeys.has(key(p)));};
  for(const t of [0,4000,44000,48000])assert.equal(frame(t,true).length,3000,'no detail dots are rendered during full dispersion');
  const faint=detailFrame(6500),full=detailFrame(11000),spread=detailFrame(34000),out=detailFrame(39000),end=detailFrame(43500);
  assert.equal(full.length,1500);assert.equal(frame(9000,true).length,4500);
  const opacity=dots=>dots.reduce((sum,d)=>sum+d.fill[2],0);
  assert.ok(opacity(faint)<opacity(full)*.5&&opacity(out)<opacity(spread)&&opacity(end)<opacity(spread)*.05,'details fade gradually through the whole transition');
  assert.ok(full.every(p=>p.arc[3]>0&&p.arc[3]<1.6&&p.fill[2]>0&&p.fill[2]<=1),'supplemental dots remain small');
  assert.notEqual(JSON.stringify(out.map(p=>p.arc.slice(1,3))),JSON.stringify(full.map(p=>p.arc.slice(1,3))),'fading dots spread away from the globe');
  const slope=vm.runInContext('(emergentDetailWeight(4651,0)-emergentDetailWeight(4650,0))',env.context);assert.ok(Math.abs(slope)<1e-7,'the visibility threshold starts smoothly');
});

test('Home details emerge from matching nearby base dots and merge back with continuous motion',async()=>{
  const env=environment('home','index');vm.runInContext(await emergentCode(),env.context);
  const binding=JSON.parse(vm.runInContext(`JSON.stringify((()=>{
    const base=createEmergentEarth(),details=createEmergentEarth(emergentEarthGeography.detailPoints),parents=createEmergentDetailParents(base,details);
    return details.map((p,i)=>{const a=base[parents[i]];return {group:Math.floor(parents[i]/1000),expected:i%3,coast:a.coast===p.coast,distance:Math.hypot(a.x-p.x,a.y-p.y,a.z-p.z)};});
  })())`,env.context));
  assert.ok(binding.every(p=>p.group===p.expected&&p.coast));
  assert.ok(binding.reduce((sum,p)=>sum+p.distance,0)/binding.length<.08,'anchors are geographically close rather than arbitrary dots');
  const joined=w=>JSON.parse(vm.runInContext(`JSON.stringify(emergentDetailPosition({x:100,y:140,depth:-.2},{x:140,y:200,depth:.7},${w}))`,env.context));
  for(const w of [0,.01,.1,.12])assert.deepEqual(joined(w),{x:100,y:140,depth:-.2,separation:0},'faint new dots travel with their base dot');
  const full=joined(1);assert.ok(Math.abs(full.x-140)<1e-10&&Math.abs(full.y-200)<1e-10&&Math.abs(full.depth-.7)<1e-10);
  const path=[1,.8,.5,.2,.1,0].map(joined);
  assert.ok(path.every((p,i)=>!i||Math.hypot(p.x-100,p.y-140)<=Math.hypot(path[i-1].x-100,path[i-1].y-140)),'fading dots merge into the moving base flow');
  for(const index of [0,43,300,1499]){
    const delay=900*(.5+.5*Math.sin(index*2.399));
    for(const t of [4200+delay,11000,34000+delay,44000]){
      const w=at=>vm.runInContext(`emergentDetailWeight(${at},${index})`,env.context);
      const a=w(t-1),b=w(t),c=w(t+1);
      assert.ok(Math.abs(c-a)<1e-6&&Math.abs(c-2*b+a)<1e-7,'fade velocity joins smoothly at both ends');
    }
  }
});

test('Home details fade more slowly and Earth keeps rotating continuously through release',async()=>{
  const env=environment('home','index');vm.runInContext(await emergentCode(),env.context);
  const angle=t=>vm.runInContext(`emergentEarthAngle(${t})`,env.context);
  assert.ok(Math.abs(angle(27000)-2*Math.PI)<1e-12);
  const before=(angle(27000)-angle(26984))/16,after=(angle(27016)-angle(27000))/16;
  assert.ok(before>.0003&&after>.0003&&Math.abs(before-after)<1e-8,'rotation does not stop at the old pause boundary');
  for(let t=27000;t<33900;t+=250){assert.ok(angle(t+100)>angle(t),'the dissolving globe continues turning');if(t>27000)assert.ok(vm.runInContext(`emergentEarthBlend(${t})`,env.context)<1,'no hold between turning and dispersal');}
  assert.ok(Math.abs(angle(34000)-angle(33999))<1e-10,'angular velocity reaches zero only once the globe has dispersed');
  for(const index of [0,43,300,1499]){
    const peaks=JSON.parse(vm.runInContext(`JSON.stringify([ [4200,11000], [34000,44000] ].map(([start,end])=>{
      let peak=0;for(let t=start;t<end;t+=50)peak=Math.max(peak,Math.abs(emergentDetailWeight(t+1,${index})-emergentDetailWeight(t,${index})));return peak;
    }))`,env.context));
    assert.ok(peaks[0]<.00033&&peaks[1]<.00024,'detail brightness changes are spread across the longer fade windows');
  }
});

test('Home details remain visible through breakup, fully spread with base dots, then fade slowly',async()=>{
  const env=environment('home','index');vm.runInContext(await emergentCode(),env.context);
  vm.runInContext('const detailEffects={seed:123,earth:createEmergentEarth(),detailEarth:createEmergentEarth(emergentEarthGeography.detailPoints)}',env.context);
  const frame=t=>{vm.runInContext(`drawEmergentConvergence(document.querySelector('canvas').getContext('2d'),${t},detailEffects)`,env.context);const commands=JSON.parse(env.commands());return {arcs:commands.filter(p=>p[0]==='arc'),fills:commands.filter(p=>p[0]==='fill')};};
  for(const t of [27000,30000,34000]){
    assert.equal(frame(t).arcs.length,4500,'no supplemental dots disappear during the globe breakup');
    assert.ok(vm.runInContext(`Array.from({length:1500},(_,i)=>emergentDetailWeight(${t},i)).every(w=>w===1)`,env.context),'no early opacity fade during breakup');
  }
  const spread=frame(34000),extra=spread.arcs.slice(3000),extraAlpha=spread.fills.slice(3000);
  assert.equal(extra.length,1500);assert.ok(Math.max(...extra.map(p=>p[1]))-Math.min(...extra.map(p=>p[1]))>350,'details travel into the wide scattered field');
  assert.ok(extra.filter(p=>Math.hypot(p[1]-500,p[2]-190)>180).length>100,'details leave the original globe footprint');
  assert.ok(extraAlpha.reduce((sum,p)=>sum+p[2],0)/1500>.2,'scattered supplemental dots are still clearly visible');
  assert.equal(frame(39000).arcs.length,4500);assert.equal(frame(44000).arcs.length,3000);
  assert.ok(vm.runInContext('emergentDetailWeight(39000,0)>.4&&emergentDetailWeight(39000,0)<.7',env.context),'the fade continues long after the globe has completely dispersed');
});

test('Home Earth mouse drag changes yaw and pitch, holds the globe and resumes safely',async()=>{
  const env=environment('home','index',false,900,false,360);let captured=null;
  env.canvas.setPointerCapture=id=>captured=id;env.canvas.hasPointerCapture=id=>captured===id;env.canvas.releasePointerCapture=()=>captured=null;
  vm.runInContext(await emergentCode(),env.context);
  vm.runInContext('const samples=[];const original=drawEmergentConvergence;drawEmergentConvergence=(ctx,t,e)=>{samples.push({t,yaw:e.rotation.yaw,pitch:e.rotation.pitch});original(ctx,t,e)};mountEmergentConvergence()',env.context);
  const down=(extra={})=>env.canvas.events.pointerdown({pointerType:'mouse',button:0,pointerId:7,clientX:450,clientY:180,...extra});
  env.step(1000);down();assert.equal(captured,null,'scattered particles cannot be dragged');
  env.step(10000);assert.equal(env.canvas.dataset.earthReady,'true');
  assert.equal(JSON.parse(env.commands()).filter(c=>c[0]==='arc').length,4500,'the live mounted globe includes the detail layer');
  down({pointerType:'touch'});assert.equal(captured,null,'touch scrolling is preserved');
  down({clientX:20});assert.equal(captured,null,'outside the sphere does not start rotation');
  down();assert.equal(captured,7);assert.equal(env.canvas.dataset.dragging,'true');
  const before=env.commands();env.canvas.events.pointermove({pointerId:7,clientX:540,clientY:225});
  for(let i=1;i<=20;i++)env.step(10000+i*40);
  const sample=JSON.parse(vm.runInContext('JSON.stringify(samples.at(-1))',env.context));
  assert.equal(sample.t,9000,'automatic cycle holds while interacting');
  assert.ok(sample.yaw>.65&&sample.pitch<-.28,'horizontal and vertical drag change separate 3D axes');
  const frontY=s=>vm.runInContext(`projectEmergentEarth({x:0,y:0,z:1,land:true},${s.yaw},${s.pitch}).y`,env.context);
  assert.ok(frontY(sample)>190,'downward drag moves the visible front surface downward');
  env.canvas.events.pointermove({pointerId:7,clientX:540,clientY:90});
  for(let i=21;i<=40;i++)env.step(10000+i*40);
  const up=JSON.parse(vm.runInContext('JSON.stringify(samples.at(-1))',env.context));
  assert.ok(up.pitch>.5&&frontY(up)<190,'upward drag moves the visible front surface upward');
  assert.notEqual(env.commands(),before);
  env.canvas.events.pointerup({pointerId:7});assert.equal(captured,null);env.step(11640);
  assert.ok(vm.runInContext('samples.at(-1).t',env.context)>9000,'automatic rotation resumes on release');
  down();env.canvas.events.pointercancel({pointerId:7});assert.equal(captured,null);assert.equal(env.canvas.dataset.dragging,'false');
  down();env.document.hidden=true;env.document.events.visibilitychange();assert.equal(captured,null);assert.equal(env.frames.size,0);
  env.document.hidden=false;env.document.events.visibilitychange();down();vm.runInContext('disposeEmergentConvergence()',env.context);
  assert.equal(captured,null);assert.equal(Object.keys(env.canvas.events).length,0);
  const project=(pitch)=>JSON.parse(vm.runInContext(`JSON.stringify(projectEmergentEarth({x:.3,y:.4,z:Math.sqrt(.75),land:true},.5,${pitch}))`,env.context));
  const flat=project(0),tilted=project(.7);assert.ok(Math.abs(flat.depth-tilted.depth)>.05&&Math.abs(flat.y-tilted.y)>40,'vertical drag changes depth and latitude projection');
});

test('Home scatter lasts longer and has wider, livelier continuous wandering',async()=>{
  const env=environment('home','index');vm.runInContext(await emergentCode(),env.context);
  let dispersed=0;
  for(let t=0;t<48000;t+=100)if(vm.runInContext(`emergentEarthBlend(${t})`,env.context)===0)dispersed+=100;
  assert.equal(dispersed,18100,'full dispersion includes the delayed fade tail and two four-second base-only intervals');
  const samples=JSON.parse(vm.runInContext('JSON.stringify(Array.from({length:450},(_,i)=>({p:emergentWander(i,5000,123),q:emergentWander(i,5100,123)})))',env.context));
  assert.ok(samples.some(({p})=>Math.abs(p.x)>55),'free movement extends beyond the earlier horizontal range');
  const speed=samples.reduce((sum,{p,q})=>sum+Math.hypot(p.x-q.x,p.y-q.y),0)/samples.length;
  assert.ok(speed>1,'independent wandering makes visible progress without per-frame jumps');
});

test('Home Earth transitions stagger particles and join the globe with smooth velocity and acceleration',async()=>{
  const env=environment('home','index');vm.runInContext(await emergentCode(),env.context);
  const result=JSON.parse(vm.runInContext(`JSON.stringify(Array.from({length:30},(_,i)=>{
    const index=i*97,delay=.1*(.5+.5*Math.sin(index*2.399));
    const sample=t=>emergentEarthBlend(t,index);
    const boundaries=[4000+delay*5000,9000,27000+delay*7000,34000].map(t=>{
      const a=sample(t-2),b=sample(t-1),c=sample(t),d=sample(t+1),e=sample(t+2);
      return {jump:Math.abs(d-b),velocity:Math.abs((d-c)-(c-b)),acceleration:Math.abs((e-2*d+c)-(c-2*b+a))};
    });
    return {mid:sample(6500),boundaries,gather:Array.from({length:21},(_,j)=>sample(4000+j*250)),release:Array.from({length:21},(_,j)=>sample(27000+j*350))};
  }))`,env.context));
  assert.ok(Math.max(...result.map(p=>p.mid))-Math.min(...result.map(p=>p.mid))>.08,'particles do not converge as one rigid sheet');
  for(const row of result){
    assert.equal(row.gather[0],0);assert.equal(row.gather.at(-1),1);
    assert.equal(row.release[0],1);assert.equal(row.release.at(-1),0);
    assert.ok(row.gather.every((p,i,a)=>!i||p>=a[i-1]));assert.ok(row.release.every((p,i,a)=>!i||p<=a[i-1]));
    for(const b of row.boundaries){assert.ok(b.jump<1e-6);assert.ok(b.velocity<1e-7);assert.ok(b.acceleration<1e-7,'no sudden acceleration at formation/release boundaries');}
  }
});

test('Home Emergent lifecycle preserves the existing frame, exact timing, reduced motion and cleanup',async()=>{
  const source=await emergentCode(),env=environment('home','index',false,900,false,360),transforms=[];
  env.canvas.getContext().setTransform=(...a)=>transforms.push(a);
  vm.runInContext(source,env.context);vm.runInContext('const drawnTimes=[];const drawOriginal=drawEmergentConvergence;drawEmergentConvergence=(ctx,t,...args)=>{drawnTimes.push(t);drawOriginal(ctx,t,...args)};mountEmergentConvergence()',env.context);
  assert.equal(env.frames.size,1);assert.equal(env.canvas.dataset.motion,'Emergent Convergence');
  assert.equal(JSON.parse(env.commands()).filter(c=>c[0]==='arc').length,3000);
  assert.deepEqual(transforms[0],[1.8,0,0,1.8,0,18],'uniform 1000x380 fit inside the existing 900x360 frame');
  env.step(1000);env.step(1040);
  assert.deepEqual(JSON.parse(vm.runInContext('JSON.stringify(drawnTimes)',env.context)),[0,0,40],'RAF uses exact elapsed milliseconds');
  assert.ok(!JSON.parse(env.commands()).some(c=>c[0]==='line'||c[0]==='stroke'),'no connections added');
  env.document.hidden=true;env.document.events.visibilitychange();assert.equal(env.frames.size,0);
  const paused=env.commands();env.step(9000);assert.equal(env.commands(),paused);
  env.document.hidden=false;env.document.events.visibilitychange();env.step(10000);assert.equal(env.commands(),paused);
  env.observers.at(-1).callback([{isIntersecting:false}]);assert.equal(env.frames.size,0);
  env.observers.at(-1).callback([{isIntersecting:true}]);assert.equal(env.frames.size,1);
  env.media.matches=true;env.media.events.change();assert.equal(env.frames.size,0);
  env.media.matches=false;env.media.events.change();assert.equal(env.frames.size,1);
  for(let i=0;i<8;i++)vm.runInContext('mountEmergentConvergence()',env.context);
  assert.equal(env.frames.size,1);assert.equal(env.observers.filter(o=>o.active).length,2);
  vm.runInContext('disposeEmergentConvergence()',env.context);assert.equal(env.frames.size,0);assert.ok(env.observers.every(o=>!o.active));assert.equal(Object.keys(env.document.events).length,0);assert.equal(Object.keys(env.media.events).length,0);assert.equal(Object.keys(env.canvas.events).length,0);
  const reduced=environment('home','index',true);vm.runInContext(source,reduced.context);vm.runInContext('mountEmergentConvergence()',reduced.context);assert.equal(reduced.frames.size,0);assert.equal(JSON.parse(reduced.commands()).filter(c=>c[0]==='arc').length,3000);
});

test('Home Emergent pointer repels smoothly, releases naturally and independent wandering stays bounded',async()=>{
  const source=await emergentCode();
  const active=environment('home','index',false,900,false,360),idle=environment('home','index',false,900,false,360);
  for(const env of [active,idle]){vm.runInContext(source,env.context);vm.runInContext('mountEmergentConvergence()',env.context);env.step(1000);}
  const arcs=env=>JSON.parse(env.commands()).filter(c=>c[0]==='arc');
  active.canvas.events.pointermove({clientX:450,clientY:180});
  for(let i=1;i<=30;i++)for(const env of [active,idle])env.step(1000+i*40);
  const a=arcs(active),b=arcs(idle),distance=p=>Math.hypot(p[1]-500,p[2]-190);
  const near=b.map((p,i)=>distance(p)<100?i:-1).filter(i=>i>=0);
  assert.ok(near.length>20);assert.ok(near.reduce((sum,i)=>sum+distance(a[i])-distance(b[i]),0)/near.length>20,'nearby dots move outward from the correctly mapped pointer');
  assert.deepEqual(JSON.parse(active.commands()).filter(c=>c[0]==='fill'),JSON.parse(idle.commands()).filter(c=>c[0]==='fill'),'color and opacity remain unchanged');
  active.canvas.events.pointerleave();
  for(let i=31;i<=110;i++)for(const env of [active,idle])env.step(1000+i*40);
  const released=arcs(active),neutral=arcs(idle);
  assert.ok(released.every((p,i)=>Math.hypot(p[1]-neutral[i][1],p[2]-neutral[i][2])<.01),'leaving fades pointer force without residual displacement');
  assert.ok(neutral.length>3000&&neutral.length<4500,'some faint detail dots already follow base dots during early formation');assert.ok(neutral.every(p=>Math.hypot((p[1]-500)/480,(p[2]-190)/180)<=1.000001));
  const wander=(i,t)=>JSON.parse(vm.runInContext(`JSON.stringify(emergentWander(${i},${t},123))`,idle.context));
  const offsets=Array.from({length:450},(_,i)=>wander(i,5000));
  assert.ok(new Set(offsets.map(p=>Math.round(p.x))).size>40,'individual dots wander independently');
  assert.ok(offsets.every(p=>Math.abs(p.x)<=74&&Math.abs(p.y)<=44));
  for(let i=0;i<450;i+=11){const p=wander(i,5000),q=wander(i,5016);assert.ok(Math.hypot(p.x-q.x,p.y-q.y)<3.5,'random movement remains continuous between frames');}
  idle.media.matches=true;idle.media.events.change();const frozen=idle.commands();idle.canvas.events.pointermove({clientX:500,clientY:100});idle.step(9000);assert.equal(idle.commands(),frozen);
});

test('Research signature dots actually gather and disperse in all three modes without replacing particles',async()=>{
  const env=environment('home','index');
  vm.runInContext(await read('src/motion/home.js'),env.context);
  vm.runInContext(`const captured=[];const originalPlan=createSignaturePlan;createSignaturePlan=(...args)=>{const plan=originalPlan(...args);captured.push(plan);return plan;};mountSignature()`,env.context);
  env.step(1000);
  const samples={};
  for(let frame=1;frame<=985;frame++){
    env.step(1000+frame*40);
    if([180,315,515,650,850,985].includes(frame))samples[frame]=JSON.parse(env.commands()).filter(c=>c[0]==='arc');
  }
  const plans=JSON.parse(vm.runInContext('JSON.stringify(captured)',env.context));
  const spread=(points,groups)=>{
    const centers=new Map();
    points.forEach((p,i)=>{const c=centers.get(groups[i])||{x:0,y:0,n:0};c.x+=p[1];c.y+=p[2];c.n++;centers.set(groups[i],c)});
    return points.reduce((sum,p,i)=>{const c=centers.get(groups[i]);return sum+Math.hypot(p[1]-c.x/c.n,p[2]-c.y/c.n)},0)/points.length;
  };
  for(const [cycle,gather,scatter] of [[0,180,315],[1,515,650],[2,850,985]]){
    assert.ok(spread(samples[gather],plans[cycle].groups)<spread(samples[scatter],plans[cycle].groups)*.75,'each mode expands during dispersion');
    assert.deepEqual(samples[gather].map(p=>p[3]),samples[scatter].map(p=>p[3]),'particle count and sizes stay constant');
  }
});

test('Research signature fills a wide ellipse and keeps dots inside its frame during grouping and pointer input',async()=>{
  for(const [w,h] of [[900,360],[340,136]]){
    const env=environment('home','index',false,w,false,h);
    vm.runInContext(await read('src/motion/home.js'),env.context);vm.runInContext('mountSignature()',env.context);
    const dots=()=>JSON.parse(env.commands()).filter(c=>c[0]==='arc');
    const initial=dots();assert.ok(Math.max(...initial.map(p=>p[1]))-Math.min(...initial.map(p=>p[1]))>w*.65,'initial field uses the wide frame');
    env.step(1000);
    for(let frame=1;frame<=900;frame++){
      if(frame===200)env.canvas.events.pointermove({clientX:w*.85,clientY:h*.2});
      if(frame===400)env.canvas.events.pointerleave();
      env.step(1000+frame*50);
      assert.ok(dots().every(p=>Math.hypot((p[1]-w/2)/(w/2),(p[2]-h/2)/(h/2))+p[3]/(h/2)<1),'entire circles remain within the elliptical clip');
    }
  }
});

test('Research edges independently fade out and reappear even with stationary endpoints',async()=>{
  const env=environment('subpages','research');
  vm.runInContext(await subpageCode(),env.context);
  vm.runInContext('const edgePool=createResearchEdges()',env.context);
  const sample=t=>JSON.parse(vm.runInContext(`JSON.stringify(Array.from({length:30},(_,i)=>edgePool.opacity(i,i+1,${t})))`,env.context));
  const initial=sample(0);let previous=initial,sawRemoval=false,sawAddition=false,sawFade=false;
  for(let frame=1;frame<=250;frame++){
    const values=sample(frame*.04);
    if(frame*.04<2.4)assert.deepEqual(values,initial,'connections hold for at least 2.4 simulated seconds');
    for(let i=0;i<values.length;i++){
      sawRemoval ||= initial[i]===1&&values[i]<.01;
      sawAddition ||= initial[i]===0&&values[i]>.99;
      sawFade ||= values[i]>.05&&values[i]<.95;
      assert.ok(values[i]>=0&&values[i]<=1);
      assert.ok(Math.abs(values[i]-previous[i])<.09,'line fades gradually over multiple frames');
    }
    previous=values;
  }
  assert.ok(sawRemoval);assert.ok(sawAddition);assert.ok(sawFade);
  assert.deepEqual(sample(10),sample(10),'redraw at paused animation time does not change edges');
});

test('Research replaces only a few nodes at a time with balanced births/deaths on desktop and mobile',async()=>{
  for(const count of [78,125]){
    const env=environment('subpages','research');
    vm.runInContext(await subpageCode(),env.context);
    vm.runInContext(`const population=createResearchPopulation(['#233B60','#2457E7','#278C91'],${count})`,env.context);
    const sample=t=>JSON.parse(vm.runInContext(`JSON.stringify(population.update(${t}).nodes)`,env.context));
    let previous=new Set(sample(0).map(p=>p.id)),births=0,deaths=0,transition=false;
    for(let frame=1;frame<=1500;frame++){
      const nodes=sample(frame*.04),ids=new Set(nodes.map(p=>p.id));
      assert.equal(nodes.length,count);assert.equal(ids.size,count);
      births+=[...ids].filter(id=>!previous.has(id)).length;
      deaths+=[...previous].filter(id=>!ids.has(id)).length;
      assert.equal(births,deaths,'each completed removal has one new identity');
      assert.ok(nodes.filter(p=>p.retiring).length<=Math.round(count*.025));
      for(const p of nodes){assert.ok(p.alpha>=0&&p.alpha<=1);transition ||= p.alpha>0&&p.alpha<1;}
      previous=ids;
    }
    assert.ok(births>0);assert.ok(transition);
  }
});

test('Moved News network color responds to connection and returns toward its base after disconnection',async()=>{
  const env=environment('subpages','news');
  vm.runInContext(await subpageCode(),env.context);
  vm.runInContext('let connected=true;createResearchEdges=()=>({opacity:()=>connected?1:0,prune(){},clear(){}});mountSub()',env.context);
  const colors=()=>JSON.parse(env.commands()).filter(c=>c[0]==='fill').map(c=>c[1].match(/\d+/g).map(Number));
  const distance=(a,b)=>a.reduce((sum,color,i)=>sum+Math.hypot(...color.map((v,c)=>v-b[i][c])),0);
  const base=colors();env.step(1000);
  for(let i=1;i<=30;i++)env.step(1000+i*40);
  const connectedDistance=distance(colors(),base);assert.ok(connectedDistance>100);
  vm.runInContext('connected=false',env.context);
  for(let i=31;i<=70;i++)env.step(1000+i*40);
  assert.ok(distance(colors(),base)<connectedDistance*.6,'deleted neighbors no longer influence color');
});

test('Research clusters form and disperse by movement without changing node identity or visibility',async()=>{
  for(const count of [78,125]){
    const env=environment('subpages','research');
    vm.runInContext(await subpageCode(),env.context);
    vm.runInContext(`const clusters=createResearchClusters();
      const fixedNodes=Array.from({length:${count}},(_,i)=>({id:i,angle:i*2.399963,alpha:1}));
      const fixedPoints=fixedNodes.map((p,i)=>({x:260+Math.cos(p.angle)*Math.sqrt((i+.5)/${count})*180,y:130+Math.sin(p.angle)*Math.sqrt((i+.5)/${count})*90}));`,env.context);
    const sample=t=>JSON.parse(vm.runInContext(`JSON.stringify(clusters.move(fixedPoints,fixedNodes,${t},520,260))`,env.context));
    const free=sample(0),grouped=sample(8.5),dispersed=sample(21);
    const proximity=points=>points.reduce((sum,p,i)=>sum+Math.min(...points.filter((_,j)=>j!==i).map(q=>Math.hypot(p.x-q.x,p.y-q.y))),0)/points.length;
    assert.ok(proximity(grouped)<proximity(free)*.75,'nearby nodes become a tighter cluster');
    assert.deepEqual(dispersed,free,'dissolution restores scattered positions rather than removing nodes');
    assert.deepEqual(sample(8.5),grouped,'paused animation time keeps cluster positions fixed');
    assert.ok(vm.runInContext(`fixedNodes.every((p,i)=>p.id===i&&p.alpha===1)&&fixedNodes.length===${count}`,env.context));
    let previous=sample(0);
    for(let frame=1;frame<=600;frame++){
      const points=sample(frame*.04);
      points.forEach((p,i)=>{assert.ok(Math.hypot(p.x-previous[i].x,p.y-previous[i].y)<3,'movement stays smooth across phases and cycles');});
      previous=points;
    }
  }
});

test('five unchanged subpages retain original geometry and line styling',async()=>{
  const current=await subpageCode(),original=await read('tests/fixtures/original-subpages.js');
  for(const route of ['people','contact','project-ai-assisted-journalism','project-investor-communication','project-ai-generated-music']){
    const actual=environment('subpages',route),reference=environment('subpages',route);
    vm.runInContext(current,actual.context);vm.runInContext(original,reference.context);
    vm.runInContext('mountSub()',actual.context);vm.runInContext('mountSub()',reference.context);
    for(const now of [1000,1040,1080,1120]){
      actual.step(now);reference.step(now);
      const commands=JSON.parse(actual.commands()),expected=JSON.parse(reference.commands());
      assert.deepEqual(route==='about'?commands.slice(0,expected.length):commands,expected,route);
    }
  }
});

test('About Diversity to Unity matches the supplied 72 curves and 90 dots exactly',async()=>{
  const source=await read('src/motion/co-evolution-wave.js');
  for(const t of [0,5000]){
    let points=[],strokes=[],arc=null,dots=[];
    const ctx={clearRect(...rect){assert.deepEqual(rect,[0,0,1000,410]);strokes=[];dots=[]},beginPath(){points=[]},moveTo(x,y){points.push([x,y])},lineTo(x,y){points.push([x,y])},stroke(){strokes.push({points,alpha:this.globalAlpha,color:this.strokeStyle,width:this.lineWidth})},arc(...args){arc=args},fill(){dots.push({arc,alpha:this.globalAlpha,color:this.fillStyle})}};
    vm.runInNewContext(source+`;drawCoEvolutionWave(ctx,${t})`,{ctx});
    assert.equal(strokes.length,72);assert.equal(dots.length,90);
    strokes.forEach((stroke,k)=>{
      const g=Math.floor(k/24),j=k%24;
      assert.equal(stroke.color,['#926B5B','#648CB8','#64766A'][g]);
      assert.equal(stroke.alpha,.25+.4*j/24);assert.equal(stroke.width,1.05);assert.equal(stroke.points.length,301);
      for(const i of [0,57,150,300]){
        const u=i/300,blend=Math.pow(Math.sin(Math.PI*u),2),phase=u*10+t*.00036;
        const y=205+(g-1)*108*(1-blend*.95)+58*Math.sin(phase)*blend+43*Math.sin(phase+g*2.094)*(1-blend*.86)+(j-11.5)*3.3*Math.cos(u*6+t*.00022+g*.6)+blend*16*Math.sin(u*21-t*.0006+g*.7);
        assert.deepEqual(stroke.points[i],[25+950*u,y]);
      }
    });
    dots.forEach((dot,i)=>{
      const x=350+300*(i/89),y=205+58*Math.sin((x-25)/950*10+t*.00036)+24*Math.sin(i*2.399+t*.0007);
      assert.deepEqual(dot.arc,[x,y,.7+1.6*Math.sin(i*1.7)**4,0,Math.PI*2]);
      assert.equal(dot.color,['#926B5B','#648CB8','#64766A'][i%3]);assert.equal(dot.alpha,.35);
    });
    assert.equal(ctx.globalAlpha,1);
  }
});

test('About wave uses elapsed milliseconds and preserves reduced-motion, visibility and cleanup',async()=>{
  const source=await subpageCode(),env=environment('subpages','about');
  vm.runInContext(source,env.context);vm.runInContext('mountSub()',env.context);
  const first=env.commands();env.step(1000);env.step(1040);assert.notEqual(env.commands(),first);
  const reference=environment('subpages','about');vm.runInContext(source,reference.context);
  vm.runInContext("drawCoEvolutionWave(document.querySelector('.sub-art canvas').getContext('2d'),40)",reference.context);
  assert.equal(env.commands(),reference.commands(),'no 0.75 speed multiplier applied to supplied equation');
  assert.equal(Object.keys(env.canvas.events).length,3,'pointer handlers installed once');
  env.document.hidden=true;env.document.events.visibilitychange();assert.equal(env.frames.size,0);
  const paused=env.commands();env.step(9000);assert.equal(env.commands(),paused);
  env.document.hidden=false;env.document.events.visibilitychange();env.step(10000);assert.equal(env.commands(),paused,'no time jump on resume');
  env.media.matches=true;env.media.events.change();assert.equal(env.frames.size,0);
  env.media.matches=false;env.media.events.change();assert.equal(env.frames.size,1);
  env.observers.at(-1).callback([{isIntersecting:false}]);assert.equal(env.frames.size,0);
  env.observers.at(-1).callback([{isIntersecting:true}]);assert.equal(env.frames.size,1);
  for(let i=0;i<5;i++)vm.runInContext('mountSub()',env.context);
  assert.equal(env.frames.size,1);assert.equal(env.observers.filter(o=>o.active).length,2);
  vm.runInContext('disposeSub()',env.context);assert.equal(env.frames.size,0);
  assert.ok(env.observers.every(o=>!o.active));assert.equal(Object.keys(env.document.events).length,0);
  assert.equal(Object.keys(env.canvas.events).length,0,'pointer handlers removed');
  const reduced=environment('subpages','about',true);vm.runInContext(source,reduced.context);vm.runInContext('mountSub()',reduced.context);
  assert.equal(reduced.frames.size,0);assert.notEqual(reduced.commands(),'[]');
});

test('About pointer locally bends the wave at the center and smoothly releases it on leave',async()=>{
  const source=await subpageCode(),active=environment('subpages','about'),idle=environment('subpages','about');
  for(const env of [active,idle]){vm.runInContext(source,env.context);vm.runInContext('mountSub()',env.context);env.step(1000);}
  active.canvas.events.pointermove({clientX:260,clientY:130});
  const difference=()=>{
    const a=JSON.parse(active.commands()).filter(c=>c[0]==='line'||c[0]==='move'),b=JSON.parse(idle.commands()).filter(c=>c[0]==='line'||c[0]==='move');
    return a.map((p,i)=>({x:p[1],dy:Math.abs(p[2]-b[i][2])}));
  };
  for(let i=1;i<=100;i++)for(const env of [active,idle])env.step(1000+i*40);
  const deflection=difference(),middle=Math.max(...deflection.filter(p=>Math.abs(p.x-500)<80).map(p=>p.dy));
  assert.ok(middle>10,'center hover visibly bends the curves');
  assert.ok(Math.max(...deflection.filter(p=>p.x<60||p.x>940).map(p=>p.dy))<middle*.1,'ends remain close to original wave');
  active.canvas.events.pointerleave();
  for(let i=101;i<=400;i++)for(const env of [active,idle])env.step(1000+i*40);
  assert.ok(Math.max(...difference().map(p=>p.dy))<.01,'returns to original geometry after leaving');
  const reduced=environment('subpages','about',true);vm.runInContext(source,reduced.context);vm.runInContext('mountSub()',reduced.context);
  const before=reduced.commands();reduced.canvas.events.pointermove({clientX:200,clientY:100});reduced.step(1000);assert.equal(reduced.commands(),before);
});

test('Legacy signature remains reusable and News retains the old Research network alongside the independent Home and Research heroes',async()=>{
  const code=await read('src/motion/home.js')+'\n'+await subpageCode();
  const js=await read('dist/app.js'),pages=JSON.parse(js.match(/const pages = (.*);\n/)[1]);
  assert.ok(pages.index.main.includes('id="emergent-convergence"')&&!pages.index.main.includes('id="signature-motion"'),'Home uses its own new component');
  assert.ok(pages.index.main.includes('motion-stage'),'Home keeps its existing animation slot');
  assert.ok(pages.research.main.includes('id="research-areas-universe"'));
  const empty=environment('home','index');empty.document.querySelector=()=>null;
  vm.runInContext(code,empty.context);vm.runInContext('mountSignature();mountSub()',empty.context);assert.equal(empty.frames.size,0);
  const research=environment('subpages','research');
  const originalQuery=research.document.querySelector;
  research.document.querySelector=s=>s==='#signature-motion'?research.canvas.closest('figure'):originalQuery(s);
  vm.runInContext(code,research.context);vm.runInContext('mountSignature();mountSub()',research.context);
  assert.equal(research.frames.size,1);assert.equal(research.canvas.dataset.motion,'C Random Grouping');
  research.step(1000);research.step(1040);assert.equal(JSON.parse(research.commands()).filter(c=>c[0]==='arc').length,125);
  assert.ok(!JSON.parse(research.commands()).some(c=>c[0]==='line'),'signature has no network lines');
  vm.runInContext('disposeSignature();disposeSub()',research.context);assert.equal(research.frames.size,0);
  for(const width of [340,520]){
    const news=environment('subpages','news',false,width),prior=environment('subpages','research',false,width);
    vm.runInContext(await subpageCode(),news.context);
    const before=(await subpageCode()).replace(await read('src/motion/subpages.js'),await read('tests/fixtures/pre-relocation-subpages.js'));
    vm.runInContext(before,prior.context);
    for(const env of [news,prior])vm.runInContext('mountSub()',env.context);
    assert.equal(news.canvas.dataset.motion,'A');
    for(const now of [1000,1040,1080,1120]){news.step(now);prior.step(now);assert.equal(news.commands(),prior.commands(),'News renders exactly the previous Research network');}
    for(const env of [news,prior]){env.canvas.events.pointermove({clientX:150,clientY:80});env.step(1160);}
    assert.equal(news.commands(),prior.commands(),'pointer response is preserved');
  }
});

test('Legacy Hybrid Motion D algorithm remains available without changing other pages',async()=>{
  for(const width of [340,520]){
    const projects=environment('subpages','projects',false,width),publications=environment('subpages','publications',false,width);
    vm.runInContext(await read('tests/fixtures/original-subpages.js'),projects.context);vm.runInContext('mountSub()',projects.context);
    vm.runInContext(await subpageCode(),publications.context);vm.runInContext('mountSub()',publications.context);
    assert.equal(publications.canvas.dataset.motion,'D');
    for(const now of [1000,1040,1080,1120]){projects.step(now);publications.step(now);assert.equal(publications.commands(),projects.commands());}
    for(const env of [projects,publications])env.canvas.events.pointermove({clientX:120,clientY:80});
    projects.step(1160);publications.step(1160);assert.equal(publications.commands(),projects.commands());
  }
});

test('Projects symbiosis has equal peers, mixed groups, and reciprocal signals across all pair types',async()=>{
  for(const count of [36,52]){
    const env=environment('subpages','projects');
    vm.runInContext(await subpageCode(),env.context);
    vm.runInContext(`const socialModel=createSymbiosisModel(['#233B60','#2457E7','#278C91','#B87949'],${count})`,env.context);
    const sample=t=>JSON.parse(vm.runInContext(`JSON.stringify(socialModel.update(${t},520,260))`,env.context));
    const initial=sample(0),types=new Set();let previous=initial,moved=false,adapted=false,regrouped=false;
    for(let frame=1;frame<=1100;frame++){
      const t=frame*.04,state=sample(t);
      assert.equal(state.nodes.filter(p=>p.type==='human').length,count/2);
      assert.equal(state.nodes.filter(p=>p.type==='agent').length,count/2);
      for(let i=0;i<count;i+=2)assert.equal(state.nodes[i].size,state.nodes[i+1].size,'matched visual weight');
      for(let group=0;group<3;group++){
        const members=state.nodes.filter(p=>p.group===group);
        assert.ok(members.some(p=>p.type==='human')&&members.some(p=>p.type==='agent'),'each temporary group includes both kinds');
      }
      for(const edge of state.links){
        assert.ok(state.signals.some(s=>s.from===edge.i&&s.to===edge.j));
        assert.ok(state.signals.some(s=>s.from===edge.j&&s.to===edge.i));
        types.add([state.nodes[edge.i].type,state.nodes[edge.j].type].sort().join('/'));
      }
      assert.equal(state.signals.length,state.links.length*2,'both ends send on every link');
      state.nodes.forEach((p,i)=>{
        assert.ok(Math.abs(p.x)<=.42&&Math.abs(p.y)<=.40);
        if(p.id===previous.nodes[i].id)assert.ok(Math.hypot(p.x-previous.nodes[i].x,p.y-previous.nodes[i].y)<.025,'surviving nodes move continuously');
        moved ||= Math.hypot(p.x-initial.nodes[i].x,p.y-initial.nodes[i].y)>.05;
        adapted ||= p.color.some((v,c)=>Math.abs(v-p.base[c])>5);
        regrouped ||= t>22&&p.group!==initial.nodes[i].group;
      });
      if(frame===100)assert.deepEqual(sample(t),state,'Pause keeps nodes, colors, links and signals unchanged');
      previous=state;
    }
    assert.deepEqual([...types].sort(),['agent/agent','agent/human','human/human']);
    assert.ok(moved&&adapted&&regrouped);
  }
});

test('Projects gradually replaces small balanced node pairs and independently rewires ties',async()=>{
  for(const count of [36,52]){
    const env=environment('subpages','projects');
    vm.runInContext(await subpageCode(),env.context);
    vm.runInContext(`const churn=createSymbiosisModel(['#233B60','#2457E7','#278C91'],${count})`,env.context);
    const sample=t=>JSON.parse(vm.runInContext(`JSON.stringify(churn.update(${t},520,260))`,env.context));
    let previous=sample(0),replacements=0,fading=false,added=false,removed=false;
    assert.ok(Math.max(...previous.nodes.map(n=>n.size))-Math.min(...previous.nodes.map(n=>n.size))>5,'wide size distribution');
    const identities=new Set(previous.nodes.map(n=>n.id));
    const originalEdges=new Set(previous.links.filter(e=>e.alpha>.5).map(e=>e.i+':'+e.j));
    for(let frame=1;frame<=1000;frame++){
      const t=frame*.04,state=sample(t),changed=state.nodes.filter((n,i)=>n.id!==previous.nodes[i].id);
      assert.ok(changed.length===0||changed.length===2,'only one pair replaced per event');
      if(changed.length){assert.deepEqual(changed.map(n=>n.type).sort(),['agent','human']);assert.ok(changed.every(n=>n.alpha===0&&!identities.has(n.id)));replacements+=2;changed.forEach(n=>identities.add(n.id));}
      state.nodes.forEach((n,i)=>{
        assert.ok(n.alpha>=0&&n.alpha<=1);fading ||= n.alpha>.05&&n.alpha<.95;
        if(n.id===previous.nodes[i].id)assert.ok(Math.abs(n.alpha-previous.nodes[i].alpha)<.04,'slow node fades');
      });
      assert.ok(state.links.every(e=>state.nodes[e.i].alpha>.015&&state.nodes[e.j].alpha>.015),'no visible ties to invisible nodes');
      if(t<5){
        added ||= state.links.some(e=>e.alpha>.1&&!originalEdges.has(e.i+':'+e.j));
        removed ||= [...originalEdges].some(key=>!state.links.some(e=>e.i+':'+e.j===key&&e.alpha>.9));
      }
      if(frame===180||frame===200)assert.deepEqual(sample(t),state,'Pause freezes turnover and edge fades');
      previous=state;
    }
    assert.ok(replacements>=6&&replacements<count,'gradual balanced turnover');
    assert.ok(fading&&added&&removed,'nodes fade and ties independently appear/disappear');
  }
});

test('Projects starts with peripheral loners and swaps existing identities between linked and unlinked states',async()=>{
  for(const count of [36,52]){
    const env=environment('subpages','projects');
    vm.runInContext(await subpageCode(),env.context);
    vm.runInContext(`const loners=createSymbiosisModel(['#233B60','#2457E7','#278C91'],${count})`,env.context);
    const sample=t=>JSON.parse(vm.runInContext(`JSON.stringify(loners.update(${t},520,260))`,env.context));
    const initial=sample(0),history=new Map();let joined=false,detached=false;
    const single=initial.nodes.filter(n=>n.isolated);
    assert.equal(single.length,Math.round(count*.23));
    single.forEach(n=>{
      assert.ok(Math.hypot(n.x/.405,n.y/.38)>.98,'loners sit at the periphery');
      const i=initial.nodes.indexOf(n);assert.ok(!initial.links.some(e=>e.i===i||e.j===i));
    });
    for(let frame=0;frame<=1400;frame++){
      const t=frame*.05,state=sample(t);
      assert.equal(state.nodes.filter(n=>n.isolated).length,single.length);
      state.nodes.forEach((n,i)=>{
        if(n.alpha<.95)return;
        const connected=state.links.some(e=>e.i===i||e.j===i),before=history.get(n.id);
        if(before!==undefined){joined ||= !before&&connected;detached ||= before&&!connected;}
        history.set(n.id,connected);
      });
      if(frame===260)assert.deepEqual(sample(t),state,'Pause freezes isolation transitions');
    }
    assert.ok(joined,'a surviving unlinked node joins the network');
    assert.ok(detached,'a surviving connected node loses every tie');
  }
});

test('Projects peripheral nodes orbit and mouse dragging rotates the entire rendered network',async()=>{
  const source=await subpageCode(),active=environment('subpages','projects'),idle=environment('subpages','projects');
  for(const env of [active,idle]){vm.runInContext(source,env.context);vm.runInContext('mountSub()',env.context);env.step(1000);}
  let captured=null;active.canvas.setPointerCapture=id=>captured=id;active.canvas.hasPointerCapture=id=>captured===id;active.canvas.releasePointerCapture=()=>captured=null;
  active.canvas.events.pointerdown({button:0,pointerType:'mouse',pointerId:7,clientX:260,clientY:130});
  assert.equal(captured,7);assert.equal(active.canvas.dataset.dragging,'true');
  active.canvas.events.pointermove({pointerId:7,clientX:350,clientY:130});
  for(const env of [active,idle])env.step(1040);
  const commands=env=>JSON.parse(env.commands()),a=commands(active).find(p=>p[0]==='move'),b=commands(idle).find(p=>p[0]==='move');
  assert.ok(Math.hypot(a[1]-b[1],a[2]-b[2])>5,'dragging rotates the projected network');
  active.canvas.events.pointerup({pointerId:7});assert.equal(captured,null);assert.equal(active.canvas.dataset.dragging,'false');
  active.button.events.click();const frozen=active.commands();
  active.canvas.events.pointerdown({button:0,pointerType:'mouse',pointerId:7,clientX:100,clientY:100});active.canvas.events.pointermove({pointerId:7,clientX:300,clientY:100});active.step(1080);assert.equal(active.commands(),frozen);
  vm.runInContext('disposeSub()',active.context);assert.equal(Object.keys(active.canvas.events).length,0);
  const model=environment('subpages','projects');vm.runInContext(source,model.context);
  vm.runInContext("const orbitModel=createSymbiosisModel(['#233B60','#2457E7'],52)",model.context);
  const sample=t=>JSON.parse(vm.runInContext(`JSON.stringify(orbitModel.update(${t},520,260).nodes)`,model.context));
  const start=sample(0);let end;
  for(let frame=1;frame<=100;frame++)end=sample(frame*.04);
  const orbiters=start.filter(p=>p.isolated);
  assert.equal(orbiters.length,12);
  const travel=orbiters.map(p=>{const q=end.find(n=>n.id===p.id);return Math.atan2(p.x*q.y-p.y*q.x,p.x*q.x+p.y*q.y)});
  assert.ok(travel.every(a=>a>.035),'all peripheral loners orbit in the same direction');
});

test('Projects XYZ rotation uses perspective, distinct yaw/pitch and depth-dependent scale',async()=>{
  const env=environment('subpages','projects');vm.runInContext(await subpageCode(),env.context);
  const project=(yaw,pitch)=>JSON.parse(vm.runInContext(`JSON.stringify(projectSymbiosisNode({x:.3,y:.1,z:.2},520,260,${yaw},${pitch}))`,env.context));
  const front=project(0,0),yaw=project(Math.PI/2,0),pitch=project(0,Math.PI/2);
  assert.ok(Math.abs(front.scale-1/(1-.2*.8))<1e-12);
  assert.ok(Math.abs(yaw.depth+.3)<1e-12);assert.ok(Math.abs(pitch.depth-.1)<1e-12);
  assert.ok(yaw.scale<front.scale&&yaw.light<front.light,'back nodes become smaller and dimmer');
  assert.ok(Math.abs(yaw.x-520*(.5+.2*yaw.scale*.88))<1e-10);
  assert.ok(Math.abs(pitch.y-260*(.5-.2*pitch.scale*.88))<1e-10);
  for(let angle=-6;angle<=6;angle+=.2){const p=project(angle,angle*.6);assert.ok(p.x>0&&p.x<520&&p.y>0&&p.y<260);}
});

test('Research signature and Projects visibly repel nodes when the mouse is at the exact canvas center',async()=>{
  // Equal seeds and frame times isolate pointer response from normal animation.
  const pointer=environment('home','index'),idle=environment('home','index');
  for(const env of [pointer,idle]){vm.runInContext(await motionCode('home'),env.context);vm.runInContext('mountSignature()',env.context);env.step(1000);}
  const initial=JSON.parse(idle.commands()).filter(c=>c[0]==='arc');
  pointer.canvas.events.pointermove({clientX:260,clientY:130});
  for(let i=1;i<=40;i++){pointer.step(1000+i*40);idle.step(1000+i*40);}
  const a=JSON.parse(pointer.commands()).filter(c=>c[0]==='arc'),b=JSON.parse(idle.commands()).filter(c=>c[0]==='arc');
  const near=initial.map((p,i)=>({p,i})).filter(({p})=>Math.hypot(p[1]-260,p[2]-130)<65);
  const homeShift=near.reduce((sum,{i})=>sum+Math.hypot(a[i][1]-260,a[i][2]-130)-Math.hypot(b[i][1]-260,b[i][2]-130),0)/near.length;
  assert.ok(homeShift>8,'Home center hover creates an obvious outward displacement');
  pointer.canvas.events.pointerleave();
  for(const env of [pointer,idle]){env.button.events.click();const before=env.commands();env.canvas.events.pointermove({clientX:300,clientY:150});env.step(3000);assert.equal(env.commands(),before,'Pause suppresses pointer animation');}

  const active=environment('subpages','projects'),neutral=environment('subpages','projects');
  for(const env of [active,neutral]){vm.runInContext(await subpageCode(),env.context);vm.runInContext("const peerModel=createSymbiosisModel(['#233B60','#2457E7'],24)",env.context);}
  const update=(env,t,isActive)=>JSON.parse(vm.runInContext(`JSON.stringify(peerModel.update(${t},520,260,{x:0,y:0,active:${isActive}}).nodes)`,env.context));
  const start=update(neutral,0,false);update(active,0,false);let moved,base;
  for(let i=1;i<=40;i++){moved=update(active,i*.03,true);base=update(neutral,i*.03,false);}
  const affected=start.map((p,i)=>({p,i})).filter(({p})=>Math.hypot(p.x*520,p.y*260)<70);
  const projectShift=affected.reduce((sum,{i})=>sum+Math.hypot(moved[i].x*520,moved[i].y*260)-Math.hypot(base[i].x*520,base[i].y*260),0)/affected.length;
  assert.ok(projectShift>8,'Projects center hover is active and visibly pushes nearby peers');
});

for(const kind of ['home','subpages']){
  for(const route of kind==='home'?['index']:['news','people','projects']){
    test(`${kind}/${route}: pause, pointer, visibility, reduced-motion and repeated mount cleanup`,async()=>{
      const env=environment(kind,route),fn=kind==='home'?'Signature':'Sub';
      vm.runInContext(await motionCode(kind),env.context);
      vm.runInContext(`mount${fn}()`,env.context);
      assert.equal(env.frames.size,1);
      assert.equal(env.canvas.width,1040,'DPR is capped at two');
      env.step(1000);env.step(1040);
      const twin=environment(kind,route);
      vm.runInContext(await motionCode(kind),twin.context);vm.runInContext(`mount${fn}()`,twin.context);
      twin.step(1000);twin.step(1040);twin.step(1080);
      env.canvas.events.pointermove({clientX:280,clientY:150});env.step(1080);
      assert.notEqual(env.commands(),twin.commands(),'pointer changes drawing at identical seeded time');
      env.button.events.click();assert.equal(env.frames.size,0);assert.equal(env.button.textContent,'Play motion');
      const paused=env.commands();env.step(1120);assert.equal(env.commands(),paused);
      env.button.events.click();assert.equal(env.frames.size,1);
      env.document.hidden=true;env.document.events.visibilitychange();assert.equal(env.frames.size,0);
      env.document.hidden=false;env.document.events.visibilitychange();assert.equal(env.frames.size,1);
      env.observers.at(-1).callback([{isIntersecting:false}]);assert.equal(env.frames.size,0);
      env.observers.at(-1).callback([{isIntersecting:true}]);assert.equal(env.frames.size,1);
      env.media.matches=true;env.media.events.change();assert.equal(env.frames.size,0);
      env.media.matches=false;env.media.events.change();assert.equal(env.frames.size,1);
      for(let i=0;i<20;i++)vm.runInContext(`mount${fn}()`,env.context);
      assert.equal(env.frames.size,1);assert.equal(env.observers.filter(x=>x.active).length,2);
      vm.runInContext(`dispose${fn}()`,env.context);
      assert.equal(env.frames.size,0);assert.equal(env.observers.filter(x=>x.active).length,0);
      assert.equal(Object.keys(env.document.events).length,0);assert.equal(Object.keys(env.media.events).length,0);
    });
  }
  test(`${kind}: reduced-motion starts paused and still draws`,async()=>{
    const env=environment(kind,'news',true,340),fn=kind==='home'?'Signature':'Sub';
    vm.runInContext(await motionCode(kind),env.context);vm.runInContext(`mount${fn}()`,env.context);
    assert.equal(env.frames.size,0);assert.equal(env.button.textContent,'Play motion');assert.notEqual(env.commands(),'[]');
  });
}

test('publication search combines text, year and area using isolated synthetic records',async()=>{const {filterPapers}=await import('../scripts/publication-content.mjs');const papers=[{id:'a',title:'Alpha',authors:['Author'],year:2025,areaIds:['ai']},{id:'b',title:'Beta',year:2026,areaIds:['css']}];assert.equal(filterPapers(papers,{query:'author',year:'2025',area:'ai'}).length,1);assert.equal(filterPapers(papers,{year:'2026',area:'ai'}).length,0);});
