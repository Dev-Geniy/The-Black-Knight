// far bodies of the warriors: fewer triangles, but the turns of the surface, the picture on it and the lights stay in their places.  node lodn.mjs file [shares of the middle and the far one]
import {MeshoptSimplifier as S} from 'meshoptimizer';import fs from 'fs';await S.ready;
const [,,f,s1='.52',s2='.175',s3='.058']=process.argv,b=fs.readFileSync(f),[n,m]=new Uint32Array(b.buffer.slice(b.byteOffset,b.byteOffset+8)),all=new Float32Array(b.buffer.slice(b.byteOffset+8,b.byteOffset+8+n*36)),idx=new Uint32Array(b.buffer.slice(b.byteOffset+8+n*36,b.byteOffset+8+n*36+m*4));
const pos=new Float32Array(n*3),at=new Float32Array(n*6),W=[.12,.12,.12,1.2,1.2,1.5];for(let i=0;i<n;i++){for(let j=0;j<3;j++)pos[i*3+j]=all[i*9+j];for(let j=0;j<6;j++)at[i*6+j]=all[i*9+3+j]}
const out=[idx];for(const [k,e,w] of[[+s1,.1,1],[+s2,.2,1],[+s3,.6,.45]]){const [r,er]=S.simplifyWithAttributes(idx,pos,3,at,6,W.map((x,i)=>i<5?x*w:x),null,Math.floor(m*k/3)*3,e,['Permissive','Prune']);out.push(r);console.log(k,r.length/3,er.toFixed(4))}
const c=Buffer.alloc(16);out.forEach((o,i)=>c.writeUInt32LE(o.length,i*4));fs.writeFileSync(f+'.lod',Buffer.concat([c,...out.map(o=>Buffer.from(new Uint32Array(o).buffer))]));
