// the numbers of the campaign's island for a run without a browser: the same as in isle.js decode(), but for the small things the campaign levels for its bosses
import fs from 'fs';import zlib from 'zlib';
const N=1024,d=JSON.parse(fs.readFileSync(new URL('./isle/data.json',import.meta.url))),un=k=>new Uint8Array(zlib.inflateSync(Buffer.from(d[k],'base64'))),mirror=(a,n)=>{for(let j=0;j<n;j++){const o=j*n;for(let i=1,k=n-1;i<k;i++,k--){const t=a[o+i];a[o+i]=a[o+k];a[o+k]=t}}};
const h=un('h'),hg=new Float32Array(N*N),n=N*N,q=new Int32Array(n);for(let j=0,k=0;j<N;j++)for(let i=0;i<N;i++,k++){let v=h[k]|h[k+n]<<8;v=(v>>>1)^-(v&1);q[k]=(v<<16>>16)+(i?q[k-1]:0)+(j?q[k-N]:0)-(i&&j?q[k-N-1]:0);hg[k]=q[k]*.015-50}mirror(hg,N);
const D=['fir','oak','jungle','swamp'].map((_,i)=>un('d').slice(i*262144,(i+1)*262144)),P=un('p');for(const a of D)mirror(a,512);mirror(P,N);const INFO=d.info;
for(const [id,e,n_,flat] of[['queen',-850,-672,30],['sand',884,-138,34],['siren',1224,110,34],['root',335,-205,34],['yard',-496,185,28]])INFO.places.push({id,e,n:n_,flat});
const grid=(a,n,k,x,z)=>{const fx=Math.max(0,Math.min(n-1.001,x/k+n/2)),fz=Math.max(0,Math.min(n-1.001,z/k+n/2)),i=fx|0,j=fz|0,u=fx-i,v=fz-j,o=j*n+i;return(a[o]*(1-u)+a[o+1]*u)*(1-v)+(a[o+n]*(1-u)+a[o+n+1]*u)*v},RV=new Map(),rk=(x,z)=>Math.floor(x/24)*4096+Math.floor(z/24);
for(const r of INFO.rivers)for(const [e,z,y,w] of r)for(const i of[-24,0,24])for(const j of[-24,0,24]){const k=rk(-e+i,z+j);let l=RV.get(k);if(!l)RV.set(k,l=[]);l.push([-e,z,y,w])}
function water(x,z){const L=INFO.lake;if(Math.hypot(x+L[0],z-L[1])<150)return L[2];for(const p of INFO.pools)if(Math.hypot(x+p[0],z-p[1])<p[2])return p[3];if(Math.hypot(x+300,z-770)<100)return -99;let b=0,bd=1e9;const l=RV.get(rk(x,z));if(l)for(const [px,pz,y,w] of l){const d=(px-x)**2+(pz-z)**2;if(d<bd){bd=d;b=d<w*w*1.9?y:0}}return b}
const SC=un('o').slice(3*262144,4*262144);mirror(SC,512);
export const ISLE={scree:(x,z)=>grid(SC,512,6,x,z)/15,hg,P,places:INFO.places,water,wood:(i,x,z)=>grid(D[i],512,6,x,z)/15};
