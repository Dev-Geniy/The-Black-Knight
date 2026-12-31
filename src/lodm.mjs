// the thinner bodies of the hired women: the seams of the picture stay whole near, and farther away a piece of the picture is not drawn over its neighbour
import {MeshoptSimplifier as S} from 'meshoptimizer';import fs from 'fs';await S.ready;
const b=fs.readFileSync(process.argv[2]),h=new Uint32Array(b.buffer,b.byteOffset,2),n=h[0],m=h[1],at=(o,l,T)=>new T(b.buffer.slice(b.byteOffset+o,b.byteOffset+o+l*4)),pos=at(8,n*3,Float32Array),idx=at(8+n*12,m,Uint32Array),uv=at(8+n*12+m*4,n*2,Float32Array);
// the face keeps its shape near by
const face=new Uint8Array(n);let nf=0;for(let i=0;i<n;i++)if(Math.abs(pos[i*3])<.052&&pos[i*3+1]>1.588&&pos[i*3+1]<1.733&&pos[i*3+2]>.045){face[i]=1;nf++}const mid=new Uint8Array(n);let nm=0;for(let i=0;i<n;i++)if(face[i]&&Math.abs(pos[i*3])<.040&&pos[i*3+1]>1.612&&pos[i*3+1]<1.712&&pos[i*3+2]>.062){mid[i]=1;nm++}console.log('face',nf,nm);
const out=[idx];for(const [k,e,w,fl] of[[.315,.03,4,[]],[.25,.05,2,[]]]){const [r,er]=S.simplifyWithAttributes(idx,pos,3,uv,2,[w,w],k>.3?face:mid,Math.floor(m*k/3)*3,e,fl);out.push(r);console.log(k,r.length/3,er.toFixed(4))}
const c=Buffer.alloc(12);out.forEach((o,i)=>c.writeUInt32LE(o.length,i*4));fs.writeFileSync(process.argv[2]+'.lod',Buffer.concat([c,...out.map(o=>Buffer.from(new Uint32Array(o).buffer))]));
