import {MeshoptSimplifier as S,MeshoptEncoder as E} from 'meshoptimizer';import fs from 'fs';await S.ready;
const [,,f]=process.argv,b=fs.readFileSync(f),h=new Uint32Array(b.buffer,b.byteOffset,2),n=h[0],m=h[1];const pos=new Float32Array(b.buffer.slice(b.byteOffset+8,b.byteOffset+8+n*12)),idx=new Uint32Array(b.buffer.slice(b.byteOffset+8+n*12,b.byteOffset+8+n*12+m*4));
const out=[idx];for(const [k,e] of[[.3,.03],[.085,.12]]){const [r,er]=S.simplify(idx,pos,3,Math.floor(m*k/3)*3,e,['Permissive','Prune']);out.push(r);console.log(k,r.length/3,er.toFixed(4))}
const c=Buffer.alloc(12);out.forEach((o,i)=>c.writeUInt32LE(o.length,i*4));fs.writeFileSync(f+'.lod',Buffer.concat([c,...out.map(o=>Buffer.from(new Uint32Array(o).buffer))]));
