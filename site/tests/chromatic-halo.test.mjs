import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {inflateSync} from 'node:zlib';
import {researchAreaHaloSize,researchAreaHaloRingPixels,researchAreaHaloCoreStops,createResearchAreaHaloSprites,researchAreaHaloAngle,drawResearchAreaHalo} from '../scripts/chromatic-halo.mjs';
import {researchAreaHaloPNG} from '../scripts/chromatic-halo-png.mjs';

test('Ring RGBA pixels and Rich Gold sprite layers exactly match the latest Living Ecosystem reference',()=>{
 const reference=readFileSync(new URL('../../references/Research_Area_Antique_Gold.html',import.meta.url),'utf8');
 const canvases=[],makeCanvas=()=>{const canvas={stops:[]};const ctx={createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData:image=>canvas.pixels=image.data,createRadialGradient:(...args)=>{canvas.gradient=args;return {addColorStop:(...stop)=>canvas.stops.push(stop)};},fillRect(){}};canvas.getContext=()=>ctx;canvases.push(canvas);return canvas;};
 const context=vm.createContext({document:{createElement:makeCanvas}});
 vm.runInContext(reference.slice(reference.indexOf('const N=480'),reference.indexOf('const groups='))+';this.referenceRing=ring;this.referenceCore=core;',context);
 const actual=createResearchAreaHaloSprites(makeCanvas,480,0);
 assert.equal(researchAreaHaloSize,480);assert.equal(Buffer.compare(Buffer.from(actual.ring.pixels),Buffer.from(context.referenceRing.pixels)),0);
 assert.deepEqual(actual.core.gradient,Array.from(context.referenceCore.gradient));
 assert.deepEqual(actual.core.stops,context.referenceCore.stops.map(a=>Array.from(a)));
 assert.deepEqual(actual.core.stops.slice(0,8),researchAreaHaloCoreStops);
 const data=researchAreaHaloRingPixels(),alpha=(x,y)=>data[(y*480+x)*4+3];
 assert.equal(alpha(240,240),0);assert.equal(alpha(0,0),0);assert.ok(alpha(434,240)>150);
});

test('Deeper ring colors preserve every alpha value and leave the diffuse Halo pixels unchanged',()=>{
 const before=researchAreaHaloRingPixels(480,0),after=researchAreaHaloRingPixels();let darker=0;
 for(let y=0;y<480;y++)for(let x=0;x<480;x++){
  const i=(y*480+x)*4,r=Math.hypot((x+.5-240)/240,(y+.5-240)/240);
  assert.equal(after[i+3],before[i+3]);
  for(let k=0;k<3;k++){assert.ok(after[i+k]<=before[i+k]);if(Math.abs(r-.81)>=.095)assert.equal(after[i+k],before[i+k]);}
  if(after[i]<before[i])darker++;
 }
 assert.ok(darker>10000);
});

test('Cached sprites keep the reference .61 core radius, translucent ring and slow per-ID rotation',()=>{
 const ring={},core={},calls=[],ctx={globalAlpha:1,save(){},restore(){},translate:(...v)=>calls.push(['translate',...v]),rotate:a=>calls.push(['rotate',a]),drawImage(...v){calls.push(['image',this.globalAlpha,...v]);}};
 const p={x:50,y:60,r:10,alpha:.7,haloHover:0};drawResearchAreaHalo(ctx,{ring,core},p,.2);
 assert.deepEqual(calls[2],['image',.7*.94,ring,-10,-10,20,20]);assert.deepEqual(calls[3],['image',.7,core,43.9,53.9,12.2,12.2]);
 calls.length=0;drawResearchAreaHalo(ctx,{ring,core},{...p,haloHover:1},.4);assert.equal(calls[2][1],.7);
 for(const id of ['human-ai-interaction','ai-agency-autonomy','ai-society-coevolution']){
  const phase=researchAreaHaloAngle(id,0),delta=researchAreaHaloAngle(id,1.22)-phase;
  assert.ok(delta>=.12*.98-1e-12&&delta<=.12*1.02+1e-12);assert.equal(researchAreaHaloAngle(id,100,true),phase);
 }
 assert.notEqual(researchAreaHaloAngle('human-ai-interaction',0),researchAreaHaloAngle('ai-agency-autonomy',0));
});

test('Build-only fallback PNG retains every original ring pixel including its soft alpha envelope',()=>{
 const png=researchAreaHaloPNG(),chunks=[];assert.equal(png.readUInt32BE(16),480);assert.equal(png.readUInt32BE(20),480);
 for(let offset=8;offset<png.length;){const n=png.readUInt32BE(offset);if(png.toString('ascii',offset+4,offset+8)==='IDAT')chunks.push(png.subarray(offset+8,offset+8+n));offset+=n+12;}
 const rows=inflateSync(Buffer.concat(chunks)),pixels=researchAreaHaloRingPixels();
 for(let y=0;y<480;y++){assert.equal(rows[y*1921],0);assert.equal(Buffer.compare(rows.subarray(y*1921+1,(y+1)*1921),Buffer.from(pixels.subarray(y*1920,(y+1)*1920))),0);}
});
