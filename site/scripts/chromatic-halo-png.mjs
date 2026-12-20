// Build-only PNG encoding for the exact static Canvas-unavailable fallback.
import {deflateSync} from 'node:zlib';
import {researchAreaHaloRingPixels,researchAreaHaloSize} from './chromatic-halo.mjs';
export function researchAreaHaloPNG(){
 const N=researchAreaHaloSize,pixels=researchAreaHaloRingPixels(),rows=Buffer.alloc(N*(N*4+1));
 for(let y=0;y<N;y++)rows.set(pixels.subarray(y*N*4,(y+1)*N*4),y*(N*4+1)+1);
 const crc=data=>{let c=0xffffffff;for(const b of data){c^=b;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0);}return (c^0xffffffff)>>>0;};
 const chunk=(name,data)=>{const type=Buffer.from(name),result=Buffer.alloc(data.length+12);result.writeUInt32BE(data.length,0);type.copy(result,4);data.copy(result,8);result.writeUInt32BE(crc(result.subarray(4,data.length+8)),data.length+8);return result;};
 const header=Buffer.alloc(13);header.writeUInt32BE(N,0);header.writeUInt32BE(N,4);header[8]=8;header[9]=6;
 return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',header),chunk('IDAT',deflateSync(rows)),chunk('IEND',Buffer.alloc(0))]);
}
