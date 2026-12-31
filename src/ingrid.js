// ===== Ingrid by the water: a finer look painted over her picture while it is unpacked, nothing new to download.
// Every point of the picture knows its place on the body, so the folds, the hem, the braid and the face are drawn where they belong
const {sin,cos,min,max,abs,atan2,hypot,exp}=Math,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sst=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)};
export function paintIngrid(k,A,S){const q=k.gown&&k.gown.map;if(!q)return;const {pos,uv,ix,n}=q,hem=k.gown.lo,cloth=new Uint8Array(pos.length/3);for(const i of k.gown.cloth)cloth[i]=1;
  const M=new Uint8Array(S*S),mix=(o,r,g,b,w)=>{A[o]+=(r-A[o])*w;A[o+1]+=(g-A[o+1])*w;A[o+2]+=(b-A[o+2])*w},mul=(o,m)=>{for(let j=0;j<3;j++)A[o+j]=min(255,A[o+j]*m)};
  const dot=(o,x,y,z,c)=>{const r=A[o],g=A[o+1],b=A[o+2],hy=y-1.675,ax=abs(x);
    if(y<.94&&c){const a=atan2(x,z/.84),h=y-hem,blue=b>r*1.15;/* folds: deep at the hem, gone at the belt */const d=sst(.92,.45,y),f=sin(a*17+sin(y*7)*.5)*.6+sin(a*31+1.7+y*3)*.4;if(blue)mul(o,1+.17*f*d);else if(h>.09)mul(o,1+.07*f*d);
      if(h<.085){/* the hem: an even woven band instead of torn edge */if(h>.022&&h<.062){const s=abs(((a*14/6.2832*6)%1+1)%1-.5)*2,v=abs(h-.042)/.02;const on=v<s*.86;mix(o,on?214:150,on?176:52,on?104:44,.95);if(v>.86)mix(o,226,196,128,.9)}else mix(o,38,84,104,.9)}
      else if(!blue&&z>0&&y>.4&&y<.47){const v=(y-.435)/.013;if(abs(v)<1){const s=abs(((x*24)%1+1)%1-.5)*2;if(abs(abs(v)-s*.8)<.3)mix(o,166,58,46,.85)}}return}
    if(y<1.5&&y>.98&&b>r*1.15&&abs(x)<.17){/* a laced bodice */if(z>.05&&ax<.05&&y>1.08&&y<1.33){const s=((y*22)%1+1)%1,l=abs(ax/.05-s);if(l<.16)mix(o,222,196,142,.85);if(ax>.044)mix(o,24,56,72,.6)}mul(o,1+.05*sin(x*90+y*8))}
    if(y>1.5&&hy>-.14){const face=z>.045&&r>120&&g>75&&r>b*1.15&&r<g*1.75;/* skin */
      if(face){mul(o,1.03);const ck=hypot((ax-.047)/.022,(hy+.022)/.017);mix(o,226,130,112,.26*exp(-ck*ck));const no=hypot(x/.013,(hy+.018)/.014);mix(o,226,150,128,.16*exp(-no*no));if(z<.075||hy>.05)mix(o,196,140,112,.12)}}
    if(r>b*1.95&&r>70&&g>b*1.45&&(hy>-.02||z<-.04)&&y>1.05){/* hair: long strands, a light band on the crown */const a=atan2(x,z+.01),s=y<1.55?sin((abs(x*70)+y*46)*2.2):sin(a*46+sin(y*30)*1.2)*.6+sin(a*83+2)*.4;mix(o,206,160,88,.28);mul(o,1+.16*s);const t=(hy-.06+.012*sin(a*9))/.016;mix(o,250,222,160,.3*exp(-t*t))}};
  for(let t=0;t<n;t+=3){const a=ix[t],b=ix[t+1],c=ix[t+2],ux=uv(a,0)*S,uy=uv(a,1)*S,vx=uv(b,0)*S,vy=uv(b,1)*S,wx=uv(c,0)*S,wy=uv(c,1)*S,ar=(vx-ux)*(wy-uy)-(wx-ux)*(vy-uy);if(abs(ar)<1e-6)continue;const cc=cloth[a]+cloth[b]+cloth[c]>1;
    for(let y=max(0,Math.floor(min(uy,vy,wy)-1)),y1=min(S-1,Math.ceil(max(uy,vy,wy)+1));y<=y1;y++)for(let x=max(0,Math.floor(min(ux,vx,wx)-1)),x1=min(S-1,Math.ceil(max(ux,vx,wx)+1));x<=x1;x++){const o=y*S+x;if(M[o])continue;let v=((x+.5-ux)*(wy-uy)-(wx-ux)*(y+.5-uy))/ar,w=((vx-ux)*(y+.5-uy)-(x+.5-ux)*(vy-uy))/ar;const e=-.8/Math.sqrt(abs(ar));if(v<e||w<e||v+w>1-e)continue;const u=1-v-w,P=j=>pos[a*3+j]*u+pos[b*3+j]*v+pos[c*3+j]*w;M[o]=1;dot(o*4,P(0),P(1),P(2),cc)}}
}
