import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile,writeFile,mkdtemp,cp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
const site=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const source=await readFile(path.join(site,'src/motion/research-universe-model.js'),'utf8');
const actual=JSON.parse(await readFile(path.join(site,'src/content/projects.json'),'utf8')).filter(p=>!p.deleted&&!['draft','private','archived'].includes(p.visibility));
const run=(records,expression)=>JSON.parse(vm.runInNewContext(source+';JSON.stringify('+expression+')',{records}));
test('Universe preserves current editorial data and leaves absent scores/keywords unknown',()=>{
 const current=run(actual,'buildResearchUniverse(records)');
 assert.deepEqual(current.nodes.map(p=>p.title),actual.map(p=>p.title));
 assert.deepEqual(current.nodes.map(p=>p.relevance),actual.map(p=>p.relevance));
 const missing=actual.map(p=>({...p,relevance:{humans:null,ai:null,society:null},keywords:[]}));
 const model=run(missing,'buildResearchUniverse(records)');assert.equal(model.nodes.length,actual.length);
 assert.ok(model.nodes.every(p=>!p.classified&&p.weights===null&&p.keywords.length===0));
 const expected=new Set(actual.flatMap(p=>(p.relatedProjectIds||[]).filter(id=>actual.some(q=>q.id===id)).map(id=>[p.id,id].sort().join('|'))));
 assert.equal(model.links.length,expected.size);assert.ok(model.links.every(l=>l.explicit&&!l.shared.length));
 assert.deepEqual(model.nodes.map(p=>p.title),actual.map(p=>p.title));
});
test('Confirmed relevance alone controls barycentric placement, dominant palette, and classification',()=>{
 const fixture=[{id:'a',relevance:{humans:80,ai:20,society:0}},{id:'b',relevance:{humans:null,ai:90,society:10}},{id:'c',relevance:{humans:0,ai:0,society:0}},{id:'d',relevance:{humans:101,ai:2,society:1}}];
 const {nodes}=run(fixture,'buildResearchUniverse(records)');assert.deepEqual(nodes[0].weights,[.8,.2,0]);
 assert.ok(Math.abs(nodes[0].x-(-.55*.8+.55*.2))<1e-12);assert.equal(nodes[0].color,'#926B5B');
 assert.ok(nodes.slice(1).every(p=>!p.classified));
});
test('Project links require shared recorded keywords or explicit IDs; private/deleted records never become nodes',()=>{
 const fixture=[{id:'a',keywords:['Communication']},{id:'b',keywords:['communication','AI']},{id:'c',keywords:['other']},{id:'secret',visibility:'private',keywords:['communication']},{id:'draft',visibility:'draft'},{id:'gone',deleted:true}];
 const model=run(fixture,'buildResearchUniverse(records)');assert.deepEqual(model.nodes.map(p=>p.id),['a','b','c']);assert.equal(model.links.length,1);assert.deepEqual(model.links[0].shared,['Communication']);
});
test('Camera yaw/pitch and depth affect projection independently; no-script detail rendering escapes content',()=>{
 const result=run([],`[projectUniversePoint({x:.2,y:.3,z:.8},1000,600,0,0),projectUniversePoint({x:.2,y:.3,z:.8},1000,600,1,0),projectUniversePoint({x:.2,y:.3,z:.8},1000,600,0,1)]`);
 assert.notEqual(result[0].x,result[1].x);assert.notEqual(result[0].y,result[2].y);assert.notEqual(result[0].depth,result[2].depth);
 const page=run([],`universeDetailPage({title:'<script>bad</script>',summary:'A & B'})`);assert.ok(page.main.includes('&lt;script&gt;'));assert.ok(!page.main.includes('<script>'));
 assert.equal(run([],`safeUniverseUrl('javascript:alert(1)','#/project-safe')`),'#/project-safe');
});
test('All three domains rotate together around their centroid with continuous three-axis motion',()=>{
 const result=run([],`(()=>{const axes=[{speed:.075,phase:.4},{speed:-.055,phase:1.2},{speed:.035,phase:2.4}],a=universeAutoRotation(30,axes),b=universeAutoRotation(30.001,axes),project=(p,r)=>projectUniversePoint(p,1000,600,r[0],r[1],1,r[2]);return {start:universeAutoRotation(0,axes),a,b,before:universeDomains.map(p=>project(p,[0,0,0])),after:universeDomains.map(p=>project(p,a)),pivot:project(universePivot,a)};})()`);
 assert.ok(result.start.every(n=>n===0));
 assert.ok(result.a.every((n,i)=>Math.abs(n)>0.1&&Math.abs(n-result.b[i])<.001));
 result.before.forEach((p,i)=>assert.ok(Math.hypot(p.x-result.after[i].x,p.y-result.after[i].y)>20));
 assert.equal(result.pivot.x,500);assert.equal(result.pivot.y,270);assert.equal(result.pivot.depth,0);
});

test('Domain distances vary smoothly while the shared center and editorial relevance weights stay intact',()=>{
 const result=run([],`(()=>{const phases=[.4,1.2,2.4],start=universeDomainPositions(0,phases),later=universeDomainPositions(9,phases),next=universeDomainPositions(9.001,phases),p={classified:true,weights:[.3,.6,.1]};return {base:universeDomains,start,later,next,pivot:universePivot,node:universeProjectPosition(p,later)};})()`);
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
 result.start.forEach((p,i)=>assert.ok(distance(p,result.base[i])<1e-12));
 assert.ok(Math.abs(distance(result.later[0],result.later[1])-distance(result.start[0],result.start[1]))>.05);
 for(const axis of ['x','y','z']){
   assert.ok(Math.abs(result.later.reduce((n,p)=>n+p[axis]/3,0)-result.pivot[axis])<1e-12);
   assert.ok(Math.abs(result.node[axis]-result.later.reduce((n,p,i)=>n+p[axis]*[.3,.6,.1][i],0))<1e-12);
 }
 result.later.forEach((p,i)=>assert.ok(distance(p,result.next[i])<.001));
});

test('Random convergence covers every pair within original distances while inclined orbits remain continuous',()=>{
 const result=run([],`(()=>{const phases=[.4,1.2,2.4],distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z),pairs=[[0,1],[0,2],[1,2]],base=pairs.map(([a,b])=>distance(universeDomains[a],universeDomains[b]));let maxRatio=0,maxJump=0;const chosen=new Set();for(let cycle=0;cycle<60;cycle++){chosen.add(universeDomainPair(cycle,phases).join('-'));for(let j=0;j<=48;j++){const positions=universeDomainPositions(cycle*12+j/4,phases);pairs.forEach(([a,b],i)=>maxRatio=Math.max(maxRatio,distance(positions[a],positions[b])/base[i]));}const before=universeDomainPositions(cycle*12-.001,phases),after=universeDomainPositions(cycle*12+.001,phases);before.forEach((p,i)=>maxJump=Math.max(maxJump,distance(p,after[i])));}return {maxRatio,maxJump,chosen:[...chosen],rest:universeDomainPositions(24,phases),base:universeDomains};})()`);
 assert.ok(result.maxRatio<=1+1e-12);assert.ok(result.maxJump<.001);assert.equal(result.chosen.length,3);
 assert.notDeepEqual(result.rest,result.base); // Orbits continue through contraction cycle boundaries.
});

test('Project nodes follow weighted group motion with damped inertia, stable timing and no pause drift',()=>{
 const result=run([],`(()=>{const start={x:0,y:0,z:0,vx:0,vy:0,vz:0},target={x:1,y:-.5,z:.3},a={...start},b={...start};const first={...stepUniverseProjectMotion(a,target,1/60)};for(let i=1;i<120;i++)stepUniverseProjectMotion(a,target,1/60);for(let i=0;i<240;i++)stepUniverseProjectMotion(b,target,1/120);const paused={...a};stepUniverseProjectMotion(a,{x:-1,y:1,z:0},0);return {first,a,b,paused,target};})()`);
 assert.ok(result.first.x>0&&result.first.x<.01);
 for(const axis of ['x','y','z']){
   assert.ok(Math.abs(result.a[axis]-result.target[axis])<.002);
   assert.ok(Math.abs(result.a[axis]-result.b[axis])<1e-12);
 }
 assert.deepEqual(result.a,result.paused);
});

test('Project drift independently leaves the domain plane while retaining bounded relevance anchors and repeatable timing',()=>{
 const results=run([],`(()=>{const domains=universeDomains,p={id:'project-drift-fixture',classified:true,weights:[.3,.6,.1]},other={...p,id:'project-other-fixture'};return {domains,anchor:universeProjectPosition(p,domains),samples:Array.from({length:241},(_,i)=>universeProjectTarget(p,domains,i*.5)),same:universeProjectTarget(p,domains,7),again:universeProjectTarget(p,domains,7),other:universeProjectTarget(other,domains,7),p};})()`);
 assert.deepEqual(results.same,results.again);assert.notDeepEqual(results.same,results.other);
 const vector=(a,b)=>['x','y','z'].map(k=>a[k]-b[k]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a.reduce((n,v,i)=>n+v*b[i],0);
 const normal=cross(vector(results.domains[1],results.domains[0]),vector(results.domains[2],results.domains[0]));
 const distances=results.samples.map(p=>dot(vector(p,results.anchor),normal)/Math.hypot(...normal));
 assert.ok(Math.min(...distances)<-.05&&Math.max(...distances)>.05,'node passes both sides of the domain plane');
 for(const p of results.samples)assert.ok(Math.hypot(...vector(p,results.anchor))<.36);
 for(const axis of ['x','y','z'])assert.ok(Math.max(...results.samples.map(p=>p[axis]))-Math.min(...results.samples.map(p=>p[axis]))>.12);
 assert.ok(Math.max(...results.samples.map(p=>p.z))-Math.min(...results.samples.map(p=>p.z))>.5,'depth excursion is clearly visible');
 for(let i=1;i<results.samples.length;i++)assert.ok(Math.hypot(...vector(results.samples[i],results.samples[i-1]))<.065);
 assert.deepEqual(results.p.weights,[.3,.6,.1]);
});

test('Each domain travels through a volume on an independent inclined orbit with bounded framing and weighted project targets',()=>{
 const result=run([],`(()=>{const phases=[.4,1.2,2.4];return {base:universeDomains,pivot:universePivot,samples:Array.from({length:241},(_,i)=>universeDomainPositions(i*.5,phases))};})()`);
 const vector=(a,b)=>['x','y','z'].map(k=>a[k]-b[k]),norm=v=>Math.hypot(...v),dot=(a,b)=>a.reduce((n,v,i)=>n+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const radius=Math.max(...result.base.map(p=>norm(vector(p,result.pivot))));
 for(let g=0;g<3;g++){
  const path=result.samples.map(s=>s[g]);
  for(const axis of ['x','y','z'])assert.ok(Math.max(...path.map(p=>p[axis]))-Math.min(...path.map(p=>p[axis]))>.2,axis+' must travel for group '+g);
  const a=path[0],b=vector(path[20],a),c=vector(path[45],a),d=vector(path[80],a);assert.ok(Math.abs(dot(b,cross(c,d)))>.001,'trajectory must leave any single fixed plane');
 }
 for(const sample of result.samples){
  sample.forEach(p=>assert.ok(norm(vector(p,result.pivot))<=radius+1e-12));
  for(const axis of ['x','y','z'])assert.ok(Math.abs(sample.reduce((n,p)=>n+p[axis]/3,0)-result.pivot[axis])<1e-12);
 }
 const target=run([],`(()=>{const d=universeDomainPositions(28,[.4,1.2,2.4]),p={classified:true,weights:[.2,.3,.5]};return {d,p:universeProjectPosition(p,d)};})()`);
 for(const axis of ['x','y','z'])assert.ok(Math.abs(target.p[axis]-target.d.reduce((n,p,i)=>n+p[axis]*[.2,.3,.5][i],0))<1e-12);
});

test('Default camera keeps orbital particle envelopes inside desktop and mobile canvases',()=>{
 const result=run([],`(()=>{let margin=Infinity;const axes=[{speed:.075,phase:.4},{speed:-.055,phase:1.2},{speed:.035,phase:2.4}];for(const [w,h,reference] of [[509,310,390],[331,310,390],[1100,460,620]])for(let t=0;t<120;t+=.5){for(const phases of [[.4,1.2,2.4],[2.8,.1,5.4],[5.2,3.4,.8]]){const d=universeDomainPositions(t,phases),r=universeAutoRotation(t,axes),offset=universeViewportOffset(d,w,h,reference,r[0],r[1]-.12,1,r[2]);for(const p of d)for(let i=0;i<80;i++){const z=1-2*(i+.5)/80,a=i*2.399963,c=Math.sqrt(1-z*z),q=projectUniverseViewport({x:p.x+.27*c*Math.cos(a),y:p.y+.27*z,z:p.z+.27*c*Math.sin(a)},w,h,reference,r[0],r[1]-.12,1,r[2]),radius=4.1*Math.pow(q.scale,1.5);q.y+=offset;margin=Math.min(margin,q.x-radius,w-q.x-radius,q.y-radius,h-q.y-radius);}}}return margin;})()`);
 assert.ok(result>0,'particle envelopes must fit at default zoom: '+result);
});

test('Compact viewport changes only vertical placement and preserves world size, perspective and bead scale',()=>{
 const samples=run([],`[390,569,900,1366,1440].map(viewport=>{const ref=universeReferenceHeight(viewport),w=Math.min(1100,viewport*.88),h=viewport<=760?310:Math.max(310,Math.min(460,viewport*.46-160)),p={x:.35,y:-.22,z:.4};return {ref,h,before:projectUniversePoint(p,w,ref,.6,-.3),after:projectUniverseViewport(p,w,h,ref,.6,-.3)};})`);
 for(const s of samples){assert.equal(s.before.x,s.after.x);assert.equal(s.before.scale,s.after.scale);assert.equal(s.before.depth,s.after.depth);assert.ok(Math.abs(s.after.y-s.before.y-(s.h*.5-s.ref*.45))<1e-12);}
});

test('A rebuild adds new public projects and excludes private/draft/deleted content from the entire visitor bundle',async()=>{
 const temporary=await mkdtemp(path.join(tmpdir(),'ccai-universe-'));
 try{
  for(const directory of ['src','scripts','public'])await cp(path.join(site,directory),path.join(temporary,directory),{recursive:true});
  const data=structuredClone(actual);data[0].visibility='private';data[0].title='PRIVATE_SENTINEL_UNIVERSE';
  const created={...structuredClone(actual[1]),id:'project-synthetic-new',slug:'project-synthetic-new',detailUrl:'#/project-synthetic-new',title:'SYNTHETIC_PUBLIC_NEW',relatedProjectIds:[]};data.push(created);
  data.push({...created,id:'project-synthetic-draft',slug:'project-synthetic-draft',title:'DRAFT_SENTINEL_UNIVERSE',visibility:'draft'});
  await writeFile(path.join(temporary,'src/content/projects.json'),JSON.stringify(data));
  const build=spawnSync(process.execPath,['scripts/build.mjs'],{cwd:temporary,encoding:'utf8'});assert.equal(build.status,0,build.stderr);
  const bundle=await readFile(path.join(temporary,'dist/app.js'),'utf8'),feed=JSON.parse(await readFile(path.join(temporary,'dist/projects.json'),'utf8'));
  assert.ok(bundle.includes('SYNTHETIC_PUBLIC_NEW'));const at=bundle.indexOf('PRIVATE_SENTINEL_UNIVERSE');assert.ok(at<0,bundle.slice(at-150,at+100));assert.ok(!bundle.includes('DRAFT_SENTINEL_UNIVERSE'));
  assert.ok(feed.some(p=>p.id===created.id));assert.ok(!feed.some(p=>p.id===actual[0].id));
 }finally{await rm(temporary,{recursive:true,force:true});}
});
