// takes the finished woman's body of the castle (consort.json, built on the free MakeHuman mesh, CC0) out of its packing: node dechead.mjs out
import {MeshoptDecoder as D} from 'meshoptimizer';import fs from 'fs';await D.ready;
const d=JSON.parse(fs.readFileSync(new URL('./consort.json',import.meta.url))),b=Buffer.from(d.g,'base64'),v=b.readUInt32LE(0),m=d.lod.reduce((a,c)=>a+c,0),V=new Uint8Array(d.n*20),I=new Uint8Array(m*2),o=process.argv[2];
D.decodeVertexBuffer(V,d.n,20,new Uint8Array(b.buffer,b.byteOffset+4,v));D.decodeIndexBuffer(I,m,2,new Uint8Array(b.buffer,b.byteOffset+4+v));fs.writeFileSync(o+'.v',V);fs.writeFileSync(o+'.i',I);fs.writeFileSync(o+'.webp',Buffer.from(d.a.split(',')[1],'base64'));
