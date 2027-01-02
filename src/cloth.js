import * as THREE from 'three';
// real cloth: points joined by threads, pulled by weight, wind and the king's own motion, kept off his body
const N=(a,b)=>Math.sin(a*1.7+b*2.3)+Math.sin(a*2.9-b*1.1)*.5;
// hold: where the cloth is fastened. at(x,out) gives the place of a point of its upper edge (x from -1 to 1) in the space of the body
export function makeCloth(m,nx,ny,side,body,king,hold){const g=m.geometry,rest=m.rest,W=nx+1,H=ny+1,C=W*H,P=new Float32Array(C*3),Q=new Float32Array(C*3),S=hold.s||1.2,v=new THREE.Vector3(),inv=new THREE.Matrix4(),L=[],old=new THREE.Vector3(),now=new THREE.Vector3();let ready=false,T=0;/* a cloak thrown up over the shoulders comes down with all its weight */const heavy=side<0&&!hold.lim;
  const pin=(i,o)=>hold.at((i%W)/nx*2-1,i%W,o);
  // where the top edge is held: along the shoulders, or the belt
  const len=(a,b)=>Math.hypot(rest[a*3]-rest[b*3],rest[a*3+1]-rest[b*3+1])*S;for(let j=0;j<H;j++)for(let i=0;i<W;i++){const a=j*W+i;if(i<nx)L.push([a,a+1,len(a,a+1),.75]);if(j<ny)L.push([a,a+W,len(a,a+W),1]);if(i<nx&&j<ny){L.push([a,a+W+1,len(a,a+W+1),.35]);L.push([a+1,a+W,len(a+1,a+W),.35])}if(j<ny-1)L.push([a,a+2*W,len(a,a+2*W),.12])}
  // the threads lie in plain rows of numbers: this loop runs thousands of times a frame. A thread held at both ends is left out
  const T_=L.filter(l=>l[0]>=W||l[1]>=W),LN=T_.length,LA=Int32Array.from(T_,l=>l[0]*3),LB=Int32Array.from(T_,l=>l[1]*3),LL=Float64Array.from(T_,l=>l[2]),LS=Float64Array.from(T_,l=>l[3]),LK=Float64Array.from(T_,l=>l[0]<W?0:l[1]<W?1:.5);
  const kn=[0,1,2,3].map(()=>new THREE.Vector3());
  const legAt=(x,y)=>{const s=x>0?0:2;if(side>0&&up[s/2])return 0;const h=x>0?king.legL.position:king.legR.position,k=kn[s],f=kn[s+1];if(y>k.y)return k.z*(h.y-y)/Math.max(.05,h.y-k.y);return k.z+(f.z-k.z)*Math.min(1,(k.y-y)/Math.max(.05,k.y-f.y))};
  // a leg lifted high is a bar under the cloth: the cloth lies over it and slides off to the side, it is not pushed ahead like a door
  const up=[0,0],bar=(v,s,r0,r1)=>{const x0=king[s?'legR':'legL'].position,k=kn[s*2],f=kn[s*2+1];let hit=false;for(let n=0;n<2;n++){const a=n?k:x0,b=n?f:k,r=n?r1:r0,dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,t=Math.max(0,Math.min(1,((v.x-a.x)*dx+(v.y-a.y)*dy+(v.z-a.z)*dz)/(dx*dx+dy*dy+dz*dz))),ex=v.x-a.x-dx*t,ey=v.y-a.y-dy*t,ez=v.z-a.z-dz*t,d=Math.hypot(ex,ey,ez);if(d<r){const q=d>1e-4?r/d-1:0;v.x+=ex*q;v.y+=ey*q;v.z+=ez*q;hit=true}}return hit};
  return{step(dt,o){if(hold.ready)hold.ready();const M=body.matrixWorld;inv.copy(M).invert();pin(nx>>1,now).applyMatrix4(M);const d=ready?now.distanceTo(old):9;
    if(d>3.2){for(let i=0;i<C;i++){const x=rest[i*3],y=rest[i*3+1],k=(m.top-y)/m.len;pin(i%W,v);v.x+=(x-v.x)*Math.min(1,k*2.5);v.y-=k*m.len;v.z+=side<0?-k*.14:k*.02;v.applyMatrix4(M);v.toArray(P,i*3);v.toArray(Q,i*3)}ready=true;old.copy(now)}
    // most of the travel is carried along, the rest is felt as wind
    const sp=dt>0?d/dt:0,app=sp<5?sp*.95:4.75+(sp-5)*.15,f=sp>.01?1-app/sp:0,cx=(now.x-old.x)*f,cy=(now.y-old.y)*f,cz=(now.z-old.z)*f;old.copy(now);for(let i=0;i<C;i++){P[i*3]+=cx;P[i*3+1]+=cy;P[i*3+2]+=cz;Q[i*3]+=cx;Q[i*3+1]+=cy;Q[i*3+2]+=cz}
    kn[0].setFromMatrixPosition(king.legL.joint.matrixWorld).applyMatrix4(inv);kn[1].set(king.legL.end[0],king.legL.end[1],0).applyMatrix4(king.legL.joint.matrixWorld).applyMatrix4(inv);kn[2].setFromMatrixPosition(king.legR.joint.matrixWorld).applyMatrix4(inv);kn[3].set(king.legR.end[0],king.legR.end[1],0).applyMatrix4(king.legR.joint.matrixWorld).applyMatrix4(inv);
    if(side>0&&!hold.lim)for(const i of[0,1])up[i]=king[i?'legR':'legL'].position.y-kn[i*2].y<(up[i]?.30:.24)?1:0;
    /* seen from afar, and on the light levels, a late frame is not counted in more than three steps: it would be later still */const n=Math.max(1,Math.min(o.few?3:5,Math.ceil(dt/.0085))),h=Math.min(dt,.045)/n,h2=h*h,wx=o.wx,wz=o.wz,damp=Math.pow(.075,h);
    for(let q=0;q<n;q++){T+=h;for(let i=0;i<W;i++){pin(i,v).applyMatrix4(M);v.toArray(P,i*3);v.toArray(Q,i*3)}
      for(let i=W;i<C;i++){const a=i*3,u=(i%W)*.55,j=(i/W|0)*.35,gust=.55+.45*Math.sin(T*.7),b=N(T*2.1+u,j)*gust;for(let k=0;k<3;k++){const p=P[a+k],e=(p-Q[a+k])*damp;Q[a+k]=p;P[a+k]=p+e+(k===1?-6.4-(heavy&&P[a+1]>P[(i%W)*3+1]-.12?17:0)+Math.sin(T*5.2-(i/W|0)*.55+u)*Math.min(2.2,app*.55):(k?wz:wx)*(.7+b*.9))*h2}}
      for(let r=0;r<4;r++)for(let c=0;c<LN;c++){const a=LA[c],b=LB[c],x=P[b]-P[a],y=P[b+1]-P[a+1],z=P[b+2]-P[a+2],D=Math.sqrt(x*x+y*y+z*z)||1e-5,l2=LL[c],l3=LS[c];let k=(D-l2)/D*l3;if(l3<.2&&D<l2)k*=.5;const ka=LK[c],kb=1-ka;P[a]+=x*k*ka;P[a+1]+=y*k*ka;P[a+2]+=z*k*ka;P[b]-=x*k*kb;P[b+1]-=y*k*kb;P[b+2]-=z*k*kb}
      for(let i=W;i<C;i++){const a=i*3;v.fromArray(P,a).applyMatrix4(inv);const x=v.x,y=v.y;let hit=false;if(hold.lim){/* another body, its own measure */const l=hold.lim(x,y,legAt);if(side<0?v.z>l:v.z<l){v.z=l;hit=true}if(hold.far&&(side<0?v.z<l-hold.far:v.z>l+hold.far)){v.z=side<0?l-hold.far:l+hold.far;hit=true}const r=rest[i*3];if(Math.abs(x-r)>hold.w){v.x=x>r?r+hold.w:r-hold.w;hit=true}}else 
        if(side<0){let lim=1;if(y>1.2){const e=1-(x/.235)**2-((y-1.42)/.24)**2;lim=e>0?-.02-.168*Math.sqrt(e):-.02}else if(y>.8)lim=Math.abs(x)<.29?-.275:-.12;else if(y>-.1&&Math.abs(x)<.36)lim=-.115+Math.min(0,legAt(x,Math.max(0,y)));if(hold.over)lim=Math.min(lim,hold.over(x,y));if(v.z>lim){v.z=lim;hit=true}
          // the gun lies on top of the cloth
          if(y>.92&&y<1.6){const g=Math.min(king.slung?-.285:-.30-(1.6-y)*.9,lim);if(v.z<g){v.z=g;hit=true}}}
        else{let lim=y>.86?.172:.12;if(y<.92)lim+=Math.max(0,legAt(x,Math.max(0,y)))*.9;if(hold.over&&!(up[0]&&x>0||up[1]&&x<=0))lim=Math.max(lim,hold.over(x,y));if(v.z<lim){v.z=lim;hit=true}if(v.z>lim+.34){v.z=lim+.34;hit=true}{const r=rest[i*3],w=.05+.30*(1-Math.min(1,y/1.05));if(x>r+w){v.x=r+w;hit=true}else if(x<r-w){v.x=r-w;hit=true}}for(const i of[0,1])if(up[i]&&bar(v,i,.125,.105))hit=true}
        if(hit){v.applyMatrix4(M);const mx=v.x-P[a],my=v.y-P[a+1],mz=v.z-P[a+2];v.toArray(P,a);Q[a]+=mx*.9;Q[a+1]+=my*.9;Q[a+2]+=mz*.9}
        const fl=o.floor+.035;if(P[a+1]<fl){P[a+1]=fl;Q[a]+=(P[a]-Q[a])*.35;Q[a+2]+=(P[a+2]-Q[a+2])*.35;Q[a+1]=fl}}}
    const A=g.attributes.position;for(let i=0;i<C;i++){v.fromArray(P,i*3).applyMatrix4(inv);A.setXYZ(i,v.x,v.y,v.z)}A.needsUpdate=true;g.computeVertexNormals()},reset(){ready=false}}}
