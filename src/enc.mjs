import {MeshoptEncoder as E} from 'meshoptimizer';import fs from 'fs';await E.ready;
const [,,f]=process.argv,b=fs.readFileSync(f),h=new Uint32Array(b.buffer.slice(b.byteOffset,b.byteOffset+8)),n=h[0],m=h[1],z=+(process.argv[3]||2);
const v=E.encodeVertexBuffer(new Uint8Array(b.buffer.slice(b.byteOffset+8,b.byteOffset+8+n*20)),n,20),i=E.encodeIndexBuffer(new Uint8Array(b.buffer.slice(b.byteOffset+8+n*20,b.byteOffset+8+n*20+m*z)),m,z);
const c=Buffer.alloc(4);c.writeUInt32LE(v.length,0);fs.writeFileSync(f+'.enc',Buffer.concat([c,Buffer.from(v),Buffer.from(i)]));
