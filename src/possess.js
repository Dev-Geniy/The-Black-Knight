// ===== the king without his armour: his smoke goes into the woman by the throne and he fights with her two blades.
// The game knows nothing of it: every rule, blow and wound stays with the king's own state S. His control skeleton (kinganim.js) goes on working unseen and says where
// the feet stand and what a scene asks of the hands; here a body of another build answers it with movements of her own
import * as THREE from 'three';
import {makeBody,makeStand,LADY} from './lady.js';
import {scene,cam,basic} from './world.js';
import {MOVES,NK,at,turnAt,hopAt,accent} from './ladymoves.js';
const {sin,cos,abs,min,max,hypot,PI,exp,sqrt,atan2,random}=Math,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=x=>{x=cl(x);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t,wr=a=>atan2(sin(a),cos(a));
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),QT=()=>new THREE.Quaternion(),UP=V(0,1,0),AX=V(1,0,0),FORE=V(0,0,1);
const {B,J,OFF,SIDE,PAR,look,qe}=LADY,NB=PAR.length;
// KS: one measure of her clay in the measures of the hero's group (1.12 in the world); BS: her trunk and arms against those of the armour
const KS=1.12/1.2,BS=.70,KSH=V(0,1.625,-.005),SH=V(0,.19,-.012),PALM=.072,LEG=SIDE[0].l1+SIDE[0].l2,BLADE=.60,SHORT=.66,EDGE=BLADE*KS/1.41/BS,GRIP=.36;

// ---- how she holds her hands when she does not strike: the wrist from the joint of the breast (x to her own side), the blade, the elbow
const P_={
 walk:[[.300,-.335,.05, .16,-.60,.78, .60,-.10,-.75],[.300,-.335,.05, .16,-.60,.78, .60,-.10,-.75]],
 // running she draws the blades behind her like two tails
 run:[[.285,-.150,-.285, .30,-.10,-.95, .80,.20,-.50],[.285,-.150,-.285, .30,-.10,-.95, .80,.20,-.50]],
 // left side forward: the left blade shows the way, the right one waits by the cheek, turned down
 fight:[[-.02,.115,.400, -.05,.80,.60, .85,-.52,-.05],[.225,.205,.140, -.30,-.42,.86, .85,-.30,-.42]],
 dash:[[.250,-.02,-.330, .22,.10,-.97, .75,.35,-.40],[.250,-.02,-.330, .22,.10,-.97, .75,.35,-.40]],
 air:[[.455,.255,.02, .62,.70,-.30, .30,-.30,-.90],[.455,.255,.02, .62,.70,-.30, .30,-.30,-.90]],
 fall:[[.420,.475,.06, .35,.90,-.20, .60,-.30,-.70],[.420,.475,.06, .35,.90,-.20, .60,-.30,-.70]],
 cheer:[[.232,-.205,-.045, .10,-.50,-.86, .98,.02,-.22],[.170,.640,.08, -.05,1,.10, .80,-.30,.10]],
 wound:[[.225,-.250,.235, .60,-.50,.62, .85,.10,-.30],[.110,-.190,.330, .0,-1,.10, .80,-.20,-.50]],
 // the heavy blow gathers: both blades crossed behind the head
 wind:[[.095,.375,.02, -.45,.40,-.80, .80,.20,.40],[.095,.375,.02, -.45,.40,-.80, .80,.20,.40]],
 // the smoke has come in: she is thrown open, then she looks at her own hands
 wake:[[.440,.020,-.12, .75,-.50,-.40, .30,-.30,-.90],[.440,.020,-.12, .75,-.50,-.40, .30,-.30,-.90]]};

// ---- a light trail behind each blade, longer than the blade itself: the smoke of the king goes after the steel
const TN=72;const ribbon=()=>{const g=new THREE.BufferGeometry(),p=new Float32Array(TN*9),c=new Float32Array(TN*9);g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('color',new THREE.BufferAttribute(c,3));const ix=[];for(let i=0;i<TN-1;i++)for(let j=0;j<2;j++){const q=i*3+j;ix.push(q,q+1,q+3,q+1,q+4,q+3)}g.setIndex(ix);const m=new THREE.Mesh(g,basic(0xffffff,{vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));m.frustumCulled=false;m.visible=false;m.renderOrder=4;scene.add(m);return{m,g,p,c,path:[],lp:null,lq:null}};
// k: the king whose movements she answers, rig: his makeKing. own: the player himself
export function makeShade({king,rig,far,own=false}){
  const O=makeBody(king.g,{scale:KS,far}),{P,Q,place,bend}=O,stand=makeStand(O),st=rig.st;O.off=true;O.hang();
  const qa=QT(),qb=QT(),qc=QT(),qi=QT(),kb=QT(),kh=QT(),a=V(),b=V(),c=V(),d=V(),w=V(),C=V(),n0=V(),pn=V(),f=V(),tn=V(),tt=V(),el=V(),im=new THREE.Matrix4();
  const arms=[king.armL,king.armR],legs=[king.legL,king.legR],hp=arms.map(q=>q.hand.position.clone()),kp=[V(),V()],kank=[V(),V()],kft=[QT(),QT()],kkn=[V(),V()],khip=[V(),V()];
  const cur=[0,1].map(i=>P_.walk[i].slice()),vel=[0,1].map(()=>new Float64Array(9)),bo=[0,0,0,0,0],bh=[0,0,0,0,0],row=new Array(NK).fill(0),rowH=new Array(NK).fill(0),rowL=new Array(NK).fill(0),nth={},fs=[0,1].map(()=>({w:V(),yaw:0,h:0,p:0,x:0,z:0,st:null,au:-1})),lg=[0,0,0,0],hs=[0,0],th=[0,0],thv=[null,null],tws=[0,0],Qs=Q.map(()=>QT()),Qp=Q.map(()=>QT()),hipS=V(),hipP=V(),hd=[0,0,0],lift=[0,0];
  let lup=0,mv=null,lfl=0,lsp=0,hdY=0,hdP=0,airN=0,airT=9,airV=0,dashN=0,dashF=0,landT=9,on=false,idle=0,fade=0,mode='',sw=null,ut=0,need=0,T=0,wakeT=9,glow=0,blink=2,bl=0,looked=0,spun=0,row0=null,flipA=0,far_=0,lastOn=0;
  // ---- the weight of the body: the trunk hangs on springs that swing over (turn, lean, tilt, crouch, forward). Before a blow it gathers the other way, the blow throws it, then it sways out;
  // what it is thrown by is read from the blow itself: how the trunk stands a moment before the hit and a moment after it
  const wx=[0,0,0,0,0],wv=[0,0,0,0,0],wt=[0,0,0,0,0],WM=[.55,.42,.34,.16,.24];let cock=0,cockD=null,sp0=0,yw0=null,yv=0;
  const throwOf=(M_,h,T1)=>{const D=M_.wd=M_.wd||{};if(D[h])return D[h];const a=at(M_.L,h-.17/T1,new Array(NK)),b=at(M_.L,h+.13/T1,new Array(NK));const o=D[h]=a.map((x,j)=>cl(b[j]-x,-1.5,1.5));
    // whatever the record says, a cut to the side also bends her over the foot that leads, and a cut that does not rise goes forward with the whole weight
    o[2]-=cl(o[0]*.13,-.20,.20);if(o[1]>-.25){o[1]=max(o[1],0)*.8+.24;o[4]=max(o[4],0)+.16}return o};
  let wk_=0;const weigh=dt=>{for(let n=Math.ceil(dt/.009),h=dt/n;n-->0;)for(let j=0;j<5;j++){const w=mix(j===3?11.5:9.2,25,wk_),z=mix(j===3?.40:.27,.85,wk_);wv[j]+=((wt[j]-wx[j])*w*w-wv[j]*2*z*w)*h;wx[j]=cl(wx[j]+wv[j]*h,-WM[j],WM[j])}};
  const rib=[ribbon(),ribbon()];
  // ---- the hair: chains that hang in the world and are pulled after her
  const chain=(ids,tip,o)=>({ids,o,n:ids.length+1,rest:ids.map((id,i)=>i<ids.length-1?OFF[ids[i+1]].clone():V(...tip)),len:ids.map((id,i)=>(i<ids.length-1?OFF[ids[i+1]].length():V(...tip).length())),p:Array.from({length:ids.length+1},()=>V()),q:Array.from({length:ids.length+1},()=>V()),ok:false});
  const CH=[chain([B.hb1,B.hb2,B.hb3],[0,-.17,-.005],{st:.10,g:6,back:1}),chain([B.hfL,B.hgL],[.008,-.19,.01],{st:.16,g:6,front:1}),chain([B.hfR,B.hgR],[-.008,-.19,.01],{st:.16,g:6,front:1})];
  const gm=new THREE.Matrix4(),gi=new THREE.Matrix4(),gq=QT(),wq=QT();let ls=null;
  function cloth(dt){O.g.updateWorldMatrix(true,false);gm.copy(O.g.matrixWorld);gi.copy(gm).invert();O.g.getWorldQuaternion(gq);const S0=1.12;const n=dt>0?min(4,Math.ceil(dt/.0125)):0,h=n?dt/n:0;
    c.copy(P[B.hips]).applyMatrix4(gm);const jump=!ls||c.distanceTo(ls)>1.6;ls=(ls||V()).copy(c);
    for(const k of CH){const bq=Q[B.head];const root=place(k.ids[0])||P[k.ids[0]];const R=k.R=k.R||k.p.map(()=>V());R[0].copy(P[k.ids[0]]);for(let i=0;i<k.ids.length;i++){qa.copy(bq);qa.slerp(Q[B.chest],k.o.front?i?.55:.10:[.08,.28,.42][i]);(k.bq=k.bq||k.ids.map(()=>QT()))[i].copy(qa);R[i+1].copy(k.rest[i]).applyQuaternion(qa).add(R[i])}
      for(const r of R)r.applyMatrix4(gm);if(!k.ok||jump){k.ok=true;k.p.forEach((p,i)=>{p.copy(R[i]);k.q[i].copy(R[i])})}
      if(k===CH[0]&&dt>0){// loose hairs lag behind the lock they belong to
        b.copy(k.p[3]).sub(k.q[3]).multiplyScalar(-1/max(h,.004)*.011);if(b.length()>.055)b.setLength(.055);b.applyQuaternion(qi.copy(gq).invert());O.gale.lerp(b,1-exp(-dt*11))}
      a.copy(k.p[0]);for(let s=0;s<n;s++){k.p[0].copy(a).lerp(R[0],(s+1)/n);for(let i=1;i<k.n;i++){const p=k.p[i],q=k.q[i];d.copy(p).sub(q).multiplyScalar(exp(-h*2));const m=S0*.16;if(d.length()>m)d.setLength(m);q.copy(p);p.add(d);p.y-=k.o.g*h*h;p.lerp(R[i],1-exp(-h*60*(i<2?1.1:k.o.st/i)))}
        for(let it=0;it<3;it++)for(let i=1;i<k.n;i++){const p=k.p[i];if(i<2)continue;
          // nothing goes through her: the back, the breast
          w.copy(p).applyMatrix4(gi);let mv=false;if(k.o.back||k.o.front){b.copy(w).sub(P[B.chest]).applyQuaternion(qb.copy(Q[B.chest]).invert());b.y-=.06;const f_=sqrt(max(.05,1-(b.y/.34)**2)),rx=.165*f_,rz=(k.o.back?.150:.165)*f_,e=hypot(b.x/rx,b.z/rz),in_=e<1&&abs(b.y)<.32;if(in_){if(k.o.back){b.z=-rz*sqrt(max(0,1-min(.98,(b.x/rx)**2)))}else b.z=max(b.z,rz*sqrt(max(0,1-min(.98,(b.x/rx)**2))));b.y+=.06;w.copy(b).applyQuaternion(Q[B.chest]).add(P[B.chest]);mv=true}}
          if(mv)p.copy(w).applyMatrix4(gm);
          d.copy(p).sub(k.p[i-1]);const L=k.len[i-1]*S0;p.copy(k.p[i-1]).addScaledVector(d.normalize(),L)}}
      // the bones lie along the chain
      qi.copy(gq).invert();for(let i=0;i<k.ids.length;i++){d.copy(k.p[i+1]).sub(k.p[i]).applyQuaternion(qi).normalize();b.copy(k.rest[i]).applyQuaternion(k.bq[i]).normalize();const id=k.ids[i];if(i)place(id);Q[id].copy(qa.setFromUnitVectors(b,d)).multiply(k.bq[i])}}}
  // ---- a hand comes to its place: the fingers follow the forearm, the blade is turned in the fingers, so that it can lie along the arm, stand up or be held with the point down
  const ep=[V(),V()],eo=V();
  function hand(i,to,pole,bl_,dt,tw=0){const e=SIDE[i],s=e.s;f.copy(to).sub(P[e.ua]).normalize();qc.copy(Q[B.chest]);eo.copy(pole).addScaledVector(f,-pole.dot(f));const sure=cl(eo.length()/.6);eo.normalize();const w0=ep[i];if(w0.lengthSq()>.5){// it goes round the arm, and only so fast; when the elbow could be anywhere it stays where it was
      b.copy(w0).applyQuaternion(qc);b.addScaledVector(f,-b.dot(f));if(b.lengthSq()>1e-3){b.normalize();a.crossVectors(b,eo);const g=atan2(a.dot(f),b.dot(eo)),m=dt*(3+15*sure);pole.copy(b).applyAxisAngle(f,cl(g*(1-exp(-dt*34)),-m,m))}else pole.copy(eo)}else pole.copy(eo);w0.copy(pole).applyQuaternion(qc.invert());O.arm(i,to,pole);f.copy(P[e.ha]).sub(P[e.fa]).normalize();
    tn.copy(pole).negate().addScaledVector(f,pole.dot(f)).normalize();pn.crossVectors(f,tn);n0.crossVectors(f,bl_);if(n0.dot(pn)<0)n0.negate();n0.addScaledVector(pn,.22).normalize();tt.crossVectors(n0,f).normalize();
    let g=atan2(bl_.dot(f),bl_.dot(tt));if(thv[i]===null)thv[i]=g;const e1=wr(g-thv[i]),lim=dt*34;thv[i]+=cl(e1*(1-exp(-dt*30)),-lim,lim);g=thv[i];let r=wr(g);if(r>PI/2)r-=PI;if(r<-PI/2)r+=PI;const dl=cl(r*.45,-.42,.42),cs=cos(dl),sn=sin(dl);
    const run_=abs(cl(e1*(1-exp(-dt*30)),-lim,lim))/max(dt,1e-3);O.fin[i]+=(cl(max(run_-7,abs(tw-tws[i])/max(dt,1e-3)-4)/12)*.9-O.fin[i])*(1-exp(-dt*22));tws[i]=tw;if(hs[i]>.5)O.fin[i]=mix(O.fin[i],.45,.2);
    a.copy(f).multiplyScalar(cs).addScaledVector(tt,-sn);b.copy(tt).multiplyScalar(cs).addScaledVector(f,sn);look(Q[e.ha],a,b).multiply(e.ha0);qa.copy(Q[e.fa]).invert().multiply(Q[e.ha]);Q[e.fa].multiply(qb.setFromAxisAngle(e.F,.5*wr(2*atan2(qa.x*e.F.x+qa.y*e.F.y+qa.z*e.F.z,qa.w))));place(e.sw);Q[e.sw].copy(Q[e.ha]).multiply(qa.setFromAxisAngle(e.palm,-(g-dl)*s-tw*s))}
  // the blades hang crossed behind her waist while the hands are busy with something else
  const belt=i=>{const e=SIDE[i],k=sm(hs[i]);if(k<=0)return;const s=e.s;a.set(s*.150,.045-.02*i,-.145-.022*i).applyQuaternion(Q[B.hips]).add(P[B.hips]);b.set(-s*.93,-.36,-.02).normalize();qa.setFromUnitVectors(FORE,b).premultiply(Q[B.hips]);P[e.sw].lerp(a,k);P[e.sw].y+=.10*sin(k*PI);Q[e.sw].slerp(qa,k)};
  // a foot of hers in a blow: it stands on its ball where it stood, turns after the hips, lifts the heel when the leg is not long enough, and steps when it is told to
  const base=(o,i,e,x,z,yaw,p,h)=>{E3.set(p,yaw,0);qb.setFromEuler(E3);o.q.copy(qb);o.p.copy(OFF[e.toe]).applyQuaternion(qb).negate();o.p.x+=x;o.p.y+=J[e.toe].y+h;o.p.z+=z};
  function plant(i,e,q,Mv,u,up,hipY,ry,dt,wS){const s=e.s,F=fs[i],H=P[B.hips],gh=(st.ft&&st.ft[i]?st.ft[i].h:0)/KS;if(up<.01&&wS<.5){a.copy(F.w).applyMatrix4(gi);F.x=a.x;F.z=a.z}let yaw=wr(F.yaw-ry),lift=0,pt=0;F.h*=exp(-dt*18);
    const go=(k,x,z,y)=>{const m=sm(k);F.x=mix(F.x0,x,m);F.z=mix(F.z0,z,m);yaw=F.y0+wr(y-F.y0)*m;lift=.075*sin(PI*cl(k));pt=.55*sin(PI*cl(k/.62))-.26*sm((k-.5)/.2)*(1-sm((k-.84)/.16))},from=()=>{F.x0=F.x;F.z0=F.z;F.y0=yaw};
    const S1=Mv.st&&Mv.st.find(q=>q[0]===i&&u>=q[1]&&u<q[2]);if(S1){if(F.st!==S1){F.st=S1;from()}go((u-S1[1])/(S1[2]-S1[1]),S1[3]*1.15,S1[4]*1.32,S1[5])}else{F.st=null;
      if(up<.01&&wS<.1){const dx=F.x-H.x,dz=F.z-H.z,O2=fs[1-i];if(F.au<0&&O2.au<0&&!O2.st&&(hypot(dx,dz)>.62||dx*s<-.10)){F.au=0;from()}if(F.au>=0){F.au+=dt/.15;go(F.au,H.x*.6+s*.13,H.z+(i?-.06:.12),hipY+s*.3);if(F.au>=1)F.au=-1}}else F.au=-1}
    const lo=-.35,hi=1.0,r=wr(yaw-hipY)*s,c_=cl(r,lo,hi);if(wS<.5)yaw=hipY+s*c_;F.yaw=ry+yaw;F.w.set(F.x,J[e.toe].y,F.z).applyMatrix4(gm);
    // how far the heel has to come up
    let p=up>.02?.7*cl(up/.12):F.z<H.z-.05?.16:0;if(!S1&&F.au<0&&up<.02){a.copy(OFF[e.th]).applyQuaternion(Q[B.hips]).add(H);for(let n=0;n<9;n++,p+=.11){base(q,i,e,F.x,F.z,yaw,p,gh);if(q.p.distanceTo(a)<LEG*.985)break}p=min(p,F.z>H.z+.1?.35:1.05)}F.p+=((S1||F.au>=0?0:p)-F.p)*(1-exp(-dt*30));
    base(q,i,e,F.x,F.z,yaw,F.p+pt,gh+lift+F.h);q.g=1}
  // where the king has his feet and his palms
  function read(){king.body.updateMatrix();king.hips.updateMatrix();kb.copy(king.body.quaternion);kh.copy(king.hips.quaternion);arms.forEach((A,i)=>{A.hand.position.copy(hp[i]);kp[i].copy(A.palm).applyQuaternion(A.hand.quaternion).add(A.hand.position).applyQuaternion(A.joint.quaternion).add(A.joint.position).applyQuaternion(A.quaternion).add(A.position)});
    legs.forEach((l,i)=>{khip[i].copy(l.position).applyQuaternion(kh).add(king.hips.position);qa.copy(kh).multiply(l.quaternion);kkn[i].copy(l.joint.position).applyQuaternion(qa).add(khip[i]);qa.multiply(l.joint.quaternion);kank[i].copy(l.foot.position).applyQuaternion(qa).add(kkn[i]);kft[i].copy(qa).multiply(l.foot.quaternion)})}
  const E3=new THREE.Euler(0,0,0,'YXZ');
  // out: the place and the direction the hand is asked for, in the measures of the breast
  const tg=[0,1].map(()=>new Float64Array(9)),put=(i,p,k=null)=>{for(let j=0;j<9;j++)tg[i][j]=p[j]},poleOf=(i,x,y,z,o)=>{const s=SIDE[i].s,u=sm((y-.10)/.35),ac=sm((.10-x*s)/.35);o[0]=mix(.75,.85,u);o[1]=mix(-.66,-.05,u)-.25*ac;o[2]=mix(-.45,.55,u)+.25*ac;return o},po=[0,0,0];
  function pose(dt,S,o){T+=dt;read();/* a scene of her own is played like a blow, by the clock of the scene */const HS=S.cine&&S.cine.D&&S.cine.D.her||null,SW=HS?S.cine.sw||(S.cine.sw={n:'her',T:HS.T}):S.swing,cn=!HS&&S.cine&&S.cine.K||null,hk=!cn&&S.hk||null,bw=(st.bw||0)>.05,vk=S.vk>0||S.aim,W=S.walk||0,A=S.amp||0,run=(st.rn||0)*A,slow=A-run,cw=cos(W),sw_=sin(W),mz=st.mz??1;wakeT+=dt;
    const Vs=HS?[HS]:!cn&&!hk&&S.slash>0&&S.swing?MOVES[S.swing.n]||null:null,u0=HS?cl(S.cine.t/HS.T):Vs?1-S.slash/S.swing.T:0,u=Vs&&!HS?accent(u0,S.swing,S.swing.T,!!S.tz):u0,fresh=Vs&&(sw!==SW||u0<ut-.02);
    O.g.updateWorldMatrix(true,false);gm.copy(O.g.matrixWorld);gi.copy(gm).invert();O.g.getWorldQuaternion(gq);const ry=E3.setFromQuaternion(gq,'YXZ').y;
    if(fresh){const n=SW.n;nth[n]=(nth[n]??-1)+1;mv=Vs[(HS?0:O.force??nth[n])%Vs.length];
      // the feet stand where they stood
      SIDE.forEach((e,i)=>{const F=fs[i];F.h=max(0,P[e.toe].y-J[e.toe].y);F.x=P[e.toe].x;F.z=P[e.toe].z;F.w.set(F.x,J[e.toe].y,F.z).applyMatrix4(gm);F.yaw=ry+E3.setFromQuaternion(Q[e.ft],'YXZ').y;F.st=null;F.au=-1;F.p=0})}
    const Mv=Vs?mv:null
    const id=o.wake!==undefined?'wake':HS?'swing':cn?'cine':hk?'hands':bw?'bow':vk?'gun':S.down>0?'down':S.sit?'sit':Mv?'swing':S.slash>0&&S.swing?'cine':S.dash>0||st.dash>.25?'dash':S.air?'air':S.swim?'swim':S.slamT>.12?'wind':S.cheer>0&&!S.room?'cheer':A>.14||o.speed>.5?'go':st.alert>0||S.dk>.05||S.duck?'fight':'still',mir=id==='cine'||id==='hands'||id==='bow'||id==='gun'||id==='sit';
    if(id!==mode){// what the body did a moment ago fades into what it does now
      if(mode&&(id!=='swing'||mode==='still'||mode==='wake'||lfl||lsp)){Q.forEach((q,i)=>Qp[i].copy(q));hipP.copy(P[B.hips]);fade=1}if(id==='dash'){dashF=o.speed>2||S.dash>.2?++dashN%2:0}if(id==='air'){airV=S.vy;airT=0;if(S.vy>5&&o.speed>4.2)airN++}if(mode==='air'&&S.vy>-1&&!S.swim)landT=0;mode=id;spun=0}else if(fresh&&(lfl||lsp||lup>.08||SW.n==='slam'||HS)){Q.forEach((q,i)=>Qp[i].copy(q));hipP.copy(P[B.hips]);fade=1}
    airT+=dt;landT+=dt;
    if(fresh){sw=SW;row0=null}ut=u0;if(!Mv)sw=null;
    // ---- the trunk
    let yw=0,ln=0,tl=0,cr=0,fw=0,hy=0,hr=0,hx=0,spin=0,spH=0,hop=0,flip=0,nod=null,tuck=0,tw=0,twL_=0,sy=0,jolt=0,brt=sin(T*1.5);const e2=k=>1-exp(-dt*k),tgt=(y,l,t,c_,z,k)=>{const e=e2(k);bo[0]+=(y-bo[0])*e;bo[1]+=(l-bo[1])*e;bo[2]+=(t-bo[2])*e;bo[3]+=(c_-bo[3])*e;bo[4]+=(z-bo[4])*e};
    if(Mv){// from the ground up: the hips go first, the breast after them, the blade comes last
      const T1=SW.T,uh=min(1,u+.040/T1),k0_=Mv.k[0][0];at(Mv.L,u,row);at(Mv.L,uh,rowH);at(Mv.L,max(0,u-.016/T1),rowL);if(!row0)row0={b:[...bo],h:[...bh],c:cur.map(q=>q.slice())};const k=sm(u/k0_),kh=sm(uh/k0_);for(let j=0;j<5;j++){bo[j]=mix(row0.b[j],row[j],k);bh[j]=mix(row0.h[j],rowH[j],kh)}
      spin=turnAt(Mv.sp,u)*2*PI;spH=turnAt(Mv.sp,uh)*2*PI;if(!SW.hop)hop=hopAt(Mv.hop,u);flip=turnAt(Mv.fl,u)*2*PI;if(Mv.tuck)tuck=sm((u-Mv.tuck[0])/.10)*(1-sm((u-Mv.tuck[1]+.07)/.10));if(Mv.tw){const q=sm((u-Mv.tw[0])/(Mv.tw[1]-Mv.tw[0]))*2*PI;tw=q*Mv.tw[2];twL_=q*(Mv.tw[3]||0)}if(Mv.hd)nod=at(Mv.hd,u,[0])[0]
      // the hit goes through her: the knees give, the breast follows the steel, then she straightens
      if(S.tz&&!HS)for(const h of[S.swing.hit,S.swing.h2])if(h&&u0>h){const x=(u0-h)*T1,j=min(1,x/.035)*exp(-max(0,x-.035)*11);if(j>.01){sy-=.026*j*(hop>.05?0:1);jolt=max(jolt,j)}}}
    else if(id==='go'){const g=st.alert>0&&run<.5?.55:1;tgt((st.lean||0)*.4,.03+.30*run*max(.2,mz)+(g<1?.06:0),-(st.lean||0)*.9,.02+.05*run+(g<1?.05:0),0,9);yw=cw*(.13*slow+.16*run)*mz;hy=-cw*(.20*slow+.22*run)*mz;hr=sw_*(.115*slow+.05*run);hx=sw_*(.034*slow+.012*run);sy=-(1-run)*.016*abs(sw_)*slow}
    else if(id==='dash'){const k=S.dash>0?1:st.dash;tgt(.15,.62*k+.1,0,.14*k,.05,20);if(dashF&&S.dash>0&&S.dashAll){const d_=cl(1-S.dash/S.dashAll);flip=sm(d_/.96)*2*PI;hop=.30*4*d_*(1-d_);tuck=sm(d_/.22)*(1-sm((d_-.68)/.26))}}
    else if(id==='air'){tgt(0,S.vy<-3?.05:-.10,0,0,0,9);if(airN%2===1&&airV>5&&airT<.60){const d_=cl((airT-.06)/.52);flip=sm(d_)*2*PI;tuck=sm(d_/.25)*(1-sm((d_-.70)/.28))}}
    else if(id==='swim')tgt(0,.12,0,0,0,6);
    else if(id==='wind'){const k=sm((S.slamT-.1)/.35);tgt(0,-.16*k,0,.10*k,0,12);sy=S.slamT>.5?sin(T*46)*.004:0}
    else if(id==='cheer')tgt(-.10,-.08,.05,0,0,8);
    else if(id==='down')tgt(0,.36,.04,0,0,10);
    else if(id==='fight'){const q=T*4.1,a_=sin(q);tgt(-.62+.10*sin(q-.5),.11+.022*sin(q*2+.4),.02+.045*a_,.085+.020*sin(q*2),.045*sin(q*.5),12);hx=.036*a_;hr=.050*a_}
    else if(id==='wake'){const k=o.wake,q=sm(k/.12)*(1-sm((k-.42)/.2)),r=sm((k-.45)/.2)*(1-sm((k-.80)/.2));tgt(0,-.42*q+.16*r,.0,.05*q,0,14);sy=.03*q+.004*sin(T*38)*q}
    else tgt(0,0,0,0,0,8);
    if(O.mat.sweat)O.mat.sweat.value=cl(O.mat.sweat.value+dt*(Mv?.09:-.012));// in a long fight the skin begins to shine
    // ---- what sets the trunk swinging: the blow, the start and the stop of a run, a sharp turn, the ground after a leap
    wt.fill(0);cock=0;const heavy=mir||id==='swim'||id==='wake'?0:1;
    wk_*=exp(-dt*16);if(Mv&&!HS){const T1=SW.T;for(const h of[SW.hit,SW.h2])if(h){const D=throwOf(Mv,h,T1),x=(u0-h)*T1,m=h===SW.h2?.75:1,k=sm((x+.30)/.10)*(1-sm((x+.105)/.03))*m,g=sm((x+.095)/.03)*(1-sm((x-.055)/.05))*m;for(let j=0;j<5;j++)wt[j]+=D[j]*([.24,.42,.62,.30,.50][j]*-k+[.22,.62,.72,.34,.66][j]*g);wt[3]+=.05*k;wk_=max(wk_,g,k*.45);if(k>cock){cock=k;cockD=D}}}
    if(dt>0){const ac=cl((o.speed-sp0)/max(dt,.004),-60,60);sp0=o.speed;if(id==='go'||id==='fight'||id==='still')wv[1]+=ac*dt*.30;if(yw0!==null){const v=cl(wr(ry-yw0)/max(dt,.004),-9,9);wv[2]-=cl(v-yv,-6,6)*.10*(Mv?.3:1);yv=v}yw0=ry}
    if(landT===dt&&!mir){wv[3]+=1.3;wv[1]+=.9}if(!heavy){wx.fill(0);wv.fill(0)}else weigh(dt);
    if(!Mv){const e=e2(26);for(let j=0;j<5;j++)bh[j]+=(bo[j]-bh[j])*e;if(landT<.45&&!mir&&id!=='air')sy-=.15*sm(landT/.09)*(1-sm((landT-.10)/.35))}
    lfl=abs(flip-2*PI*Math.round(flip/2/PI))>.25;lsp=abs(spin-2*PI*Math.round(spin/2/PI))>.25;
    const dk=mir?0:st.dk||0;if(dk>.004){bo[1]+=0;sy-=.10*dk}
    // ---- the hips
    a.set(0,.985,0).applyQuaternion(kh).add(king.hips.position);const H=P[B.hips],dy=(a.y-.985)/KS;if(mir){H.set(a.x/KS*.8,J[B.hips].y-.015+dy*.92,a.z/KS*.95);Q[B.hips].copy(kh);qb.copy(kh).slerp(kb,.5);Q[B.spine].copy(qb);place(B.spine);Q[B.chest].copy(kb);place(B.chest)}
    else{const still=id==='still'||id==='wake';H.set(hx+(id==='go'||still?0:a.x/KS*.4),J[B.hips].y-.018+(Mv?SW.hop?max(0,dy)*.95:0:dy*(id==='dash'?.75:.9))-bh[3]*(Mv?1.12:.95)-max(-.05,wx[3])*(hop>.05||id==='air'?0:1)+hop+sy+.002*brt,(id==='go'?a.z/KS*.6:id==='dash'?a.z/KS:0)+bh[4]*.55+wx[4]-.10*sin(max(-.6,bh[1])));H.x-=wx[2]*.22;if(Mv){// the weight goes over the foot that stands
        const w0=fs[0].au>=0||fs[0].st?.25:.5,k=sm(u/.2)*.55;H.x+=(fs[0].x*w0+fs[1].x*(1-w0))*k;H.z+=cl(fs[0].z*w0+fs[1].z*(1-w0),-.3,.3)*k*.8}
      /* leaning back she leans with the hips, else the belly is thrust out; only a deep bend goes through the back */const lh=.38+.26*cl(-bh[1]/.2)*(1-sm((-bh[1]-.60)/.3)),L=bo[1]+wx[1]+.085*jolt-bh[1]*lh,sw2=id==='swing'||id==='fight',Yh=bh[0]*(sw2?.45:.35)+wx[0]*.30,Y=bo[0]+wx[0]-Yh+wr(spin-spH);qe(Q[B.hips],.04+bh[1]*lh,hy+Yh+spH,hr+bh[2]*.3-wx[2]*.35);qe(qb,L*.53-.05,(yw-hy)*.45+Y*.45,-hr*.95+bo[2]*.3+wx[2]*.75);Q[B.spine].copy(Q[B.hips]).multiply(qb);place(B.spine);qe(qb,L*.47-.03+.010*brt*(1-A),(yw-hy)*.55+Y*.55,-hr*.35+bo[2]*.4+wx[2]*.60);Q[B.chest].copy(Q[B.spine]).multiply(qb);place(B.chest)}
    // ---- the feet: the king's own steps, only closer to one line; in a turn they turn with her
    const wS=Mv&&Mv.sp?sm((u-Mv.s0+.04)/.08)*(1-sm((u-Mv.s1-.02)/.10)):0,ft=[],up_=lup=Mv?hop||(SW.hop?max(0,dy)*.95:0):0,hipY=Mv?bh[0]*.45+spH:0;let low=9;
    SIDE.forEach((e,i)=>{const s=e.s,k=kank[i],q=ft[i]=ft[i]||{p:V(),q:QT(),pl:V(),g:1};const narrow=id==='go'?.092*slow*(1-.8*abs(st.mx||0))+.065*run:id==='still'?.035:.02;q.p.set(k.x/KS-s*narrow,(k.y-.098)/KS*.95+J[e.ft].y,k.z/KS*(id==='go'?.90:1));q.q.copy(kft[i]);q.g=q.p.y<.16&&!(S.air||S.swim)?1:0;
      q.pl.copy(kkn[i]).sub(khip[i]);d.copy(kank[i]).sub(khip[i]);q.pl.addScaledVector(d,-q.pl.dot(d)/d.lengthSq());if(q.pl.lengthSq()<1e-4)q.pl.set(0,0,1);q.pl.normalize();if(!S.down&&!S.sit&&!S.air&&!S.swim&&id!=='dash')q.pl.lerp(FORE,.35).normalize();if(id==='go'||id==='fight')q.pl.x-=s*.10;
      if(Mv)plant(i,e,q,Mv,u,up_,hipY,ry,dt,wS);
      if(hop>0||up_>0)q.p.y+=Mv?up_:hop;
      if(wS>0){qa.setFromAxisAngle(UP,spH);a.set(s*.105,J[e.ft].y+hop,i?-.06:.08).applyQuaternion(qa);q.p.lerp(a,wS);E3.set(.35*wS,spH+s*.22,0);q.q.slerp(qb.setFromEuler(E3),wS);q.p.y+=.05*wS;a.set(s*.12,0,1).applyQuaternion(qa);q.pl.lerp(a,wS).normalize()}
      if(tuck>0){a.set(s*.085,-.40-.10*i,.20-.22*i).applyQuaternion(Q[B.hips]).add(H);q.p.lerp(a,tuck);qe(qb,.75,0,0).premultiply(Q[B.hips]);q.q.slerp(qb,tuck);a.set(s*.25,.2,1).applyQuaternion(Q[B.hips]);q.pl.lerp(a,tuck).normalize();q.g*=1-tuck}
      if(Mv&&Mv.legs)for(const [j,K] of Mv.legs)if(j===i){at(K,u,lg);const k=sm(lg[0]);if(k>.001){qa.setFromAxisAngle(UP,spH);a.set(lg[1],lg[2]+hop+J[e.ft].y*.5,lg[3]).applyQuaternion(qa);q.p.lerp(a,k);E3.set(mix(.65,-.95,sm((lg[2]-.55)/.4)),spH,0);q.q.slerp(qb.setFromEuler(E3),k);a.set(s*.35,.35,.8).applyQuaternion(qa);q.pl.lerp(a,k).normalize();q.g*=1-k}}
      if(Mv&&Mv.air)for(const [j,K] of Mv.air)if(j===i){at(K,u,lg);const k=sm(lg[0]);if(k>.001){a.set(lg[1],lg[2],lg[3]).applyQuaternion(Q[B.hips]).add(H);q.p.lerp(a,k);// the toes go on where the shin points
        b.set(0,-1,0).applyQuaternion(Q[B.hips]);d.set(s*.02,lg[2],lg[3]).normalize().applyQuaternion(Q[B.hips]);qa.setFromUnitVectors(b,d).multiply(Q[B.hips]).multiply(qb.setFromAxisAngle(AX,1.0));q.q.slerp(qa,k);a.set(s*.12,.05,1).applyQuaternion(Q[B.hips]);q.pl.lerp(a,k).normalize();q.g*=1-k}}
      if(Mv&&q.g<.5&&up_>.02){const F=fs[i];F.x=s*.13;F.z=i?-.09:.11;F.w.set(F.x,J[e.toe].y,F.z).applyMatrix4(gm);F.yaw=ry+s*.25}});
    // the hips come down as far as the legs need
    let nd=0;SIDE.forEach((e,i)=>{const q=ft[i];if(q.g<.5)return;a.copy(OFF[e.th]).applyQuaternion(Q[B.hips]).add(H);const R=LEG*.990,x=a.x-q.p.x,z=a.z-q.p.z,rr=max(.03,R*R-x*x-z*z);nd=max(nd,a.y-(q.p.y+sqrt(rr)))});need+=(nd-need)*e2(nd>need?42:14);if(S.air||S.swim||hop>0||up_>.02||Mv&&ft[0].g<.5&&ft[1].g<.5)need*=exp(-dt*20);const dn=max(nd*.92,need);if(dn>0){H.y-=dn;P[B.spine].y-=dn;P[B.chest].y-=dn}
    SIDE.forEach((e,i)=>{const q=ft[i];place(e.th);O.leg(i,q.p,q.pl);Q[e.ft].copy(q.q);a.set(0,0,1).applyQuaternion(q.q);qa.setFromAxisAngle(AX,-cl(-a.y*(q.g?1.0:.2),0,.8));Q[e.toe].copy(q.q).multiply(qa);place(e.toe)});
    // ---- the hands
    C.copy(SH).applyQuaternion(Q[B.chest]).add(P[B.chest]);const cq=Q[B.chest];let kh_=0,hL=0,hR=0,fast=0,twL=0;
    const sway=(q,k,i)=>{const s=i?1:-1;q[2]+=s*cw*(.17*slow+.05*run)*mz*k;q[1]+=.03*slow*k*max(0,s*cw*mz)},P9=(i,p)=>put(i,p);
    if(mir){// the armour's own hands, on the shorter arms
      for(let i=0;i<2;i++){const s=SIDE[i].s;a.copy(kp[i]).sub(KSH).multiplyScalar(BS/KS).add(SH);const t=tg[i];t[0]=s*a.x;t[1]=a.y;t[2]=a.z;poleOf(i,a.x,a.y-.19,a.z,po);t[6]=po[0];t[7]=po[1];t[8]=po[2];t[3]=0;t[4]=.8;t[5]=.6}
      const sd=a.set(0,1,0).applyQuaternion(king.sword.quaternion);
      if(id==='cine'){tg[1][3]=-sd.x;tg[1][4]=sd.y;tg[1][5]=sd.z;const l=cn?cn.lw||0:0;hL=l>.08?1:0;if(cn&&cn.gun){hR=1;hL=1}else if(!hL){// the second blade goes beside the first one
          tg[0][0]=-tg[1][0]+.13;tg[0][1]=tg[1][1]-.02;tg[0][2]=tg[1][2]-.03;tg[0][3]=sd.x-.10;tg[0][4]=sd.y;tg[0][5]=sd.z;const z=max(0,hypot(tg[0][0]-.158,tg[0][1]-.19,tg[0][2])-.48);if(z>0){tg[0][2]-=z}}else for(let j=0;j<3;j++)0}
      else{hL=hR=1;if(id==='gun'){// the other hand goes under the barrel
          const k=sm((S.vk-.5)/.4),g2=king.back;a.set(0,.42,.05).applyQuaternion(g2.quaternion).add(g2.position).sub(KSH).multiplyScalar(BS/KS).add(SH);const t=tg[0];t[0]=mix(.30,a.x,k);t[1]=mix(-.20,a.y,k);t[2]=mix(.12,a.z,k);if(S.vk<.12&&!S.aim)hL=hR=0}}
      kh_=30;if(id==='cine')kh_=48}
    else if(Mv){kh_=0;const k0=sm(max(0,u-.016/SW.T)/Mv.k[0][0]),inv=qi.copy(cq).invert();qa.setFromAxisAngle(UP,spin);for(let i=0;i<2;i++){const s=SIDE[i].s,r=i?6:12;a.set(row[r],row[r+1],row[r+2]);if(cock>.001&&cockD)a.sub(b.set(cockD[r],cockD[r+1],cockD[r+2]).multiplyScalar(.20*cock));a.applyQuaternion(qa);
        // what is asked for must be within the arm
        b.copy(SH);a.add(C).sub(P[B.chest]).applyQuaternion(inv);d.set(rowL[r+3],rowL[r+4],rowL[r+5]).applyQuaternion(qa).applyQuaternion(inv);poleOf(i,a.x,a.y-.19,a.z,po);const t=[s*a.x,a.y,a.z,s*d.x,d.y,d.z,...po],c0=row0.c[i];for(let j=0;j<9;j++){const v=u<Mv.k[0][0]?mix(c0[j],t[j],j<3?sm(u/Mv.k[0][0]):k0):t[j],o_=cur[i][j];cur[i][j]+=(v-cur[i][j])*(1-exp(-dt*70));if(dt>0)vel[i][j]=mix(vel[i][j],cl((cur[i][j]-o_)/dt,-9,9),.35)}}fast=1}
    else if(id==='go'){const k=sm(run*1.4),al=st.alert>0?1-k:0;for(let i=0;i<2;i++)for(let j=0;j<9;j++)tg[i][j]=mix(mix(P_.walk[i][j],P_.fight[i][j],al*.8),P_.run[i][j],k);sway(tg[0],1-al*.7,0);sway(tg[1],1-al*.7,1);kh_=16}
    else if(id==='swim'){const q=.5-.5*cos(T*(2.2+o.speed*.7));for(let i=0;i<2;i++){put(i,P_.air[i]);tg[i][0]=mix(.09,.46,q);tg[i][1]=.10;tg[i][2]=mix(.42,.0,q);tg[i][3]=.4;tg[i][4]=0;tg[i][5]=.9}kh_=14}
    else if(id==='air'){const q=S.vy<-3?P_.fall:P_.air;put(0,q[0]);put(1,q[1]);tg[0][1]+=.02*sin(T*9);kh_=12}
    else if(id==='wake'){const k=sm((o.wake-.42)/.2);for(let i=0;i<2;i++)for(let j=0;j<9;j++)tg[i][j]=mix(P_.wake[i][j],P_.fight[i][j],k);tw=2*PI*2*sm((o.wake-.50)/.42);twL=tw;kh_=11}
    else{const q=P_[{dash:'dash',wind:'wind',cheer:'cheer',down:'wound',fight:'fight'}[id]||'walk'];put(0,q[0]);put(1,q[1]);if(id==='fight'){const q=T*4.1;tg[0][0]+=.022*sin(q-.9);tg[0][1]+=.020*sin(q*2-.6);tg[0][2]+=.020*sin(q-.2);tg[0][3]+=.14*sin(q-1.2);tg[1][0]+=.020*sin(q+.6);tg[1][1]+=.018*sin(q*2+.5);tg[1][3]+=.12*sin(q+.2);tg[1][5]+=.12*sin(q*2)}kh_={dash:26,wind:14,cheer:11,down:9}[id]||13}
    if(S.bareH||king.shk>.5&&!mir||Mv&&Mv.belt&&u>Mv.belt[0]&&u<Mv.belt[1])hL=hR=1;if(S.shT>0)hL=hR=0;for(const [i,v] of[[0,hL],[1,hR]])hs[i]+=cl(v-hs[i],-dt*6,dt*6);
    // a throw: the left arm goes back and lets go
    if(S.throwT>0&&!Mv&&!mir){const k=1-S.throwT/.3,q=tg[0],z=sm(k/.35),g=sm((k-.35)/.35);q[0]=mix(.26,-.05,g);q[1]=mix(.34*z,.16,g);q[2]=mix(-.10*z,.50,g);q[3]=0;q[4]=mix(.3,-.05,g);q[5]=mix(-.95,1,g);q[6]=.8;q[7]=-.2;q[8]=.2;kh_=44;bo[0]+=((g>0?-.75:.55)-bo[0])*e2(22)}
    if(!fast){const om=kh_,soft=id==='fight'||id==='go'||id==='still';for(let i=0;i<2;i++)for(let j=0;j<9;j++){// a spring that never swings over
        const x=cur[i][j]-tg[i][j],v=vel[i][j];if(soft){const z=.62,w_=om*sqrt(1-z*z),e=exp(-z*om*dt),c_=cos(w_*dt),s_=sin(w_*dt),b_=(v+z*om*x)/w_;cur[i][j]=tg[i][j]+e*(x*c_+b_*s_);vel[i][j]=e*(v*c_-(om*om*x+z*om*v)/w_*s_)}else{const e=exp(-om*dt),q=(v+om*x)*dt;vel[i][j]=(v-om*q)*e;cur[i][j]=tg[i][j]+(x+q)*e}}}
    SIDE.forEach((e,i)=>{const s=e.s,t=cur[i],up=cl((t[1]-.14)/.45,-.12,1),fo=cl((t[2]-.08)/.42,-.7,1);bend(e.cla,0,-s*(.03+.24*fo),s*(.34*up+.03));place(e.ua);w.set(s*t[0],t[1],t[2]).applyQuaternion(cq).add(P[B.chest]);el.set(s*t[6],t[7],t[8]).applyQuaternion(cq);c.set(s*t[3],t[4],t[5]).applyQuaternion(cq).normalize();hand(i,w,el,c,dt,i?tw:twL+twL_);O.pads(i);belt(i)});
    // ---- the head keeps to its aim while the breast turns under it
    const ey=E3.setFromQuaternion(cq,'YXZ'),cy=ey.y,cx=ey.x;let hyw=0,hpt=.02,hrl=0;if(mir){qb.copy(king.head.quaternion);Q[B.neck].copy(cq).multiply(qa.identity().slerp(qb,.45));place(B.neck);Q[B.head].copy(cq).multiply(qb);place(B.head)}
    else{looked+=((o.look==null||id==='down'?0:cl(o.look,-1.2,1.2))-looked)*e2(6);hyw=id==='go'?(st.yr||0)*.05+looked*.6:looked;if(id==='wake'){const q=sm(o.wake/.12)*(1-sm((o.wake-.42)/.2));hpt=-.55*q+.10*sm((o.wake-.5)/.2)*(1-sm((o.wake-.8)/.2))}if(id==='down')hpt=.30;if(id==='air')hpt=S.vy<-3?.25:-.05;if(flip&&!Mv)hpt=cx+.45*tuck;
      // in a turn the eyes stay with the foe as long as the neck lets them, then the head whips round and finds him again
      const wY=cl(wr(hyw-cy),-1.25,1.25),wX=nod!==null?(lfl||lsp?nod:cl(hpt+nod*.5-cx,-.75,.6)):cl(hpt-cx,-.75,.6),eh=e2(Mv||flip?19:60);hdY+=(wY-hdY)*eh;hdP+=(wX-hdP)*eh;const dY=hdY,dX=hdP;qe(qb,dX*.45+.03,dY*.42,hr*.25);Q[B.neck].copy(cq).multiply(qb);place(B.neck);qe(qb,dX*.55,dY*.58,-bo[2]*.4+(id==='still'?0:.03));Q[B.head].copy(Q[B.neck]).multiply(qb);place(B.head)}
    bend(B.jaw,(Mv&&u>.25&&u<.7||id==='wake'&&o.wake<.4||id==='down')?.13:.0,0,0);blink-=dt;if(blink<0){blink=2+random()*3.5;bl=.18}bl=max(0,bl-dt);const shut=bl>0?sm(1-abs(bl-.09)/.09):0;for(const e of SIDE){bend(e.ey,0,0,0);bend(e.lid,mix(id==='still'||id==='go'?.10:.15,.74,id==='wake'&&o.wake<.35?.5:shut),0,0)}
    // the somersault turns everything round the middle of the body
    if(abs(flip)>.001&&abs(abs(flip)-2*PI)>.001){a.copy(H);a.y+=.10;qa.setFromAxisAngle(AX,flip);for(let i=0;i<NB;i++){P[i].sub(a).applyQuaternion(qa).add(a);Q[i].premultiply(qa)}
      // nothing of her goes into the ground on the way
      let lo=0;for(const [i,r] of LOWS)lo=max(lo,r-P[i].y);if(lo>0)for(const q of P)q.y+=lo}
    // ---- nobody near and nothing to do: she stands as she stood by the throne
    const wI=id==='still'&&!(S.throwT>0)?1:0;idle+=cl(wI-idle,-dt*(S.throwT>0||id==='swing'||id==='cine'?18:7),dt*1.5);if(idle>.001){for(let i=0;i<NB;i++)Qs[i].copy(Q[i]);hipS.copy(H);const lk=o.look==null?null:[cl(o.look,-1.2,1.2),0];stand.mind(dt,{own:true,far:99});for(let r=dt;r>1e-5;r-=1/60)stand.pose(min(r,1/60),{own:true,nohair:true,look:lk});const k=sm(idle);
      // the ground under the feet is the king's: on a slope hers are lifted to it
      for(let i=0;i<NB;i++)Q[i].slerp(Qs[i],1-k);H.lerp(hipS,1-k);for(let i=1;i<NB;i++)place(i);for(const e of SIDE)thv[SIDE.indexOf(e)]=null;for(let i=0;i<2;i++){const e=SIDE[i],s=e.s;qi.copy(Q[B.chest]).invert();a.copy(P[e.ha]).sub(P[B.chest]).applyQuaternion(qi);if(k>.6){cur[i][0]=s*a.x;cur[i][1]=a.y;cur[i][2]=a.z;b.set(0,0,1).applyQuaternion(Q[e.sw]).applyQuaternion(qi);cur[i][3]=s*b.x;cur[i][4]=b.y;cur[i][5]=b.z}}
      SIDE.forEach((e,i)=>{const h=(st.ft&&st.ft[i]?st.ft[i].h:0)/KS*k;if(abs(h)>.002){v_.copy(P[e.ft]);v_.y+=h;a.set(e.s*.2,0,1);qb.copy(Q[e.ft]);O.leg(i,v_,a);Q[e.ft].copy(qb);place(e.toe)}})}
    if(fade>0){fade=max(0,fade-dt/(id==='swing'?.10:id==='still'?.35:.17));const k=sm(fade);if(k>0){for(let i=0;i<NB;i++)Q[i].slerp(Qp[i],k);H.lerp(hipP,k);for(let i=1;i<NB;i++)place(i)}}
    return id}
  const v_=V(),gqt=QT(),LOWS=[[B.head,.20],...SIDE.flatMap(e=>[[e.toe,.028],[e.ft,.075],[e.sh,.07],[e.ha,.06],[e.fa,.06]]),[B.chest,.16],[B.hips,.15]];
  // ---- the unseen armour takes her measures: what hangs on it (the gun on the back, the bow, the hilt, the palms, the head) comes to her body
  function back(id,dt,S){const cn=S.cine&&S.cine.K,cq=Q[B.chest];king.body.scale.setScalar(BS);king.body.quaternion.copy(cq);C.copy(SH).applyQuaternion(cq).add(P[B.chest]).multiplyScalar(KS);king.body.position.copy(C).sub(a.copy(KSH).multiplyScalar(BS).applyQuaternion(cq));
    qi.copy(cq).invert();const inv=(v,o)=>o.copy(v).multiplyScalar(KS).sub(king.body.position).applyQuaternion(qi).multiplyScalar(1/BS);
    SIDE.forEach((e,i)=>{const A_=arms[i];a.set(0,-PALM,0);v_.copy(P[e.sw]);if(hs[i]>.01){v_.copy(OFF[e.sw]).applyQuaternion(Q[e.ha]).add(P[e.ha])}inv(v_,b);A_.quaternion.identity();A_.joint.quaternion.identity();b.sub(A_.position).sub(A_.joint.position);A_.hand.quaternion.copy(qi).multiply(Q[e.ha]);c.copy(A_.palm).applyQuaternion(A_.hand.quaternion);A_.hand.position.copy(b).sub(c)});
    const e=SIDE[1],s=king.sword;if(!(S.hk||S.vk>0)){b.set(0,0,1).applyQuaternion(Q[e.sw]).applyQuaternion(qi).normalize();if(cn&&cn.gun)s.quaternion.copy(s.quaternion);else s.quaternion.premultiply(qa.setFromUnitVectors(a.set(0,1,0).applyQuaternion(s.quaternion),b));v_.copy(OFF[e.sw]).applyQuaternion(Q[e.ha]).add(P[e.ha]);inv(v_,s.position)}/* the unseen hilt of the scenes is as long as her own blade: wounds, drops and whoever hangs on the steel are where her steel is */s.scale.setScalar(cn&&cn.gun?.92/BS:cn?EDGE*SHORT:EDGE);
    const g=king.back;g.scale.setScalar(.86/BS);const k=1-sm(((S.vk||0)-.42)/.5);g.position.z+=.015*k;g.position.y-=.05*k;if(king.belt)king.belt.visible=false;king.bow.g.scale.multiplyScalar(.86/BS)}
  // ---- the scenes were made for the long sword of the king. Her blades are short, so she steps in until the steel is where the scene wants it: the body goes along the ground, the hands up and down,
  // and to a foe who lies she sinks on her knees
  const DOWN=[{at:1.125,from:.84,till:1.78,out:.3}],nd_=V(),nh=V(),nb=V(),np=V(),nt=V(),ne=V(),nf=[V(),V()],nq=[QT(),QT()];
  function stepIn(S){const c_=S.cine,D=c_&&c_.D,G=c_&&c_.rag,lies=!!c_&&c_.kind==='verdict',l=lies?DOWN:D&&D.hits;if(!l||D.gun||(lies?!G||!G.P:!c_.tl)){nd_.set(0,0,0);return}
    let k=0,H=null;for(const q of l){const v=sm((c_.t-q.from)/(q.at-.02-q.from))*(1-sm((c_.t-q.till)/(q.out||.18)));if(v>k){k=v;H=q}}if(k<.001)return;
    // whoever already hangs on the blade goes with it
    if(lies||!(G&&G.pin)){if(lies)nd_.fromArray(G.P[1]);else nd_.copy(c_.tl);nb.set(0,0,1).applyQuaternion(Q[SIDE[1].sw]);nd_.applyMatrix4(gi).sub(P[SIDE[1].sw]).addScaledVector(nb,-GRIP);const h=hypot(nd_.x,nd_.z);if(h>1){nd_.x/=h;nd_.z/=h}nd_.y=cl(nd_.y,-1,1)}
    /* to the heart of a giant she goes up with the blow */const rise=H.up||c_.s>3;np.copy(nd_).multiplyScalar(k);let y=rise?0:cl(np.y,-.75,.40);if(!rise)np.y=max(-.42,min(0,y+.22));y-=rise?0:np.y;
    /* a foe she holds by the neck goes wherever she goes: after him she would never come to an end. Only the hand with the blade reaches out */const held=c_.toHand>.5&&!c_.free;if(held){nh.copy(nd_).multiplyScalar(k);y=nh.y;np.set(0,0,0)}
    SIDE.forEach((e,i)=>{nf[i].copy(P[e.ft]);nq[i].copy(Q[e.ft])});for(const q of P)q.add(np);
    if(!rise&&np.y<0)SIDE.forEach((e,i)=>{nf[i].x+=np.x;nf[i].z+=np.z;O.leg(i,nf[i],ne.set(e.s*.45,.1,1).applyQuaternion(Q[B.hips]));Q[e.ft].copy(nq[i]);place(e.toe)});
    if(held||abs(y)>.004)SIDE.forEach((e,i)=>{if(!i&&(held||hs[0]>.5))return;nb.set(0,0,1).applyQuaternion(Q[e.sw]);nt.copy(P[e.ha]);nt.y+=y;if(held){nt.x+=nh.x;nt.z+=nh.z}ne.copy(P[e.fa]).sub(P[e.ua]).normalize();/* at once and without a trace: the springs of the hand know nothing of this step */const t0=thv[i],f0=O.fin[i];nf[i].copy(ep[i]);hand(i,nt,ne,nb,1,tws[i]);thv[i]=t0;O.fin[i]=f0;ep[i].copy(nf[i]);O.pads(i);belt(i)})}
  // in a scene of her own a part of her stands exactly where the scene has it (the palms on the ground, the sole on the dagger), and a blade may be out of her hand
  const hb=(l,o)=>{o.set(0,0,0);for(const i of l)o.addScaledVector(P[i],1/l.length);return o.applyMatrix4(gm)};
  function own_(S){const c_=S.cine;if(!c_)return;c_.hb=hb;const p=c_.pull;if(p&&p.k>0){hb(p.b,nd_).applyMatrix4(gi);np.copy(p.p).applyMatrix4(gi).sub(nd_).multiplyScalar(p.k);for(const q of P)q.add(np)}
    c_.hw=c_.hw||[0,1].map(()=>({p:V(),q:QT()}));SIDE.forEach((e,i)=>{const w_=c_.hw[i],f_=c_.fly&&c_.fly[i];w_.p.copy(P[e.sw]).applyMatrix4(gm);w_.q.copy(gq).multiply(Q[e.sw]);if(f_){P[e.sw].copy(f_.p).applyMatrix4(gi);Q[e.sw].copy(gq).invert().multiply(f_.q)}})}
  // for a scene the blades draw in: seen from so near they must be daggers and not swords
  let shr=0;const daggers=(S,dt)=>{shr+=cl((S.cine&&S.cine.D&&!S.cine.D.gun?1:0)-shr,-dt*4,dt*7);for(const e of SIDE)O.bones[e.sw].scale.set(1,1,1-(1-SHORT)*sm(shr))};
  const hide=[];function veil(v){for(const o of[king.mesh,king.fingers,king.cape,king.hips,king.head,king.links&&king.links.mesh])if(o){if(v){if(o.visible)hide.push(o);o.visible=false}}if(!v){for(const o of hide)o.visible=true;hide.length=0}}
  const unveil=()=>{veil(false);king.mesh.visible=king.fingers.visible=king.cape.visible=king.hips.visible=king.head.visible=true;arms.forEach((A,i)=>{A.hand.position.copy(hp[i]);A.hand.quaternion.identity()});king.body.scale.setScalar(1);king.sword.scale.setScalar(1);king.back.scale.setScalar(1);king.bow.g.scale.setScalar(1);if(king.slung)king.belt.visible=true;king.resetCloth&&king.resetCloth()};
  const hot_=S=>S.fin||S.slash>0&&S.swing&&S.swing.n==='slam';
  function trails(dt,S){const cn=S.cine&&S.cine.K,hr=S.cine&&S.cine.D&&S.cine.D.her,Q0=S.slash>0&&S.swing,u=Q0?1-S.slash/Q0.T:0,LONG=hot_(S)?.50:.40,on_=hr?S.cine.t/hr.T>hr.tr[0]&&S.cine.t/hr.T<hr.tr[1]:!cn&&Q0&&MOVES[Q0.n]&&mv&&Q0.n!=='flick'?mv.tr?u>mv.tr[0]&&u<mv.tr[1]:u>max(.03,Q0.hit-.24)&&u<Q0.hit+(Q0.h2?.40:.20):false,hot=S.fin||Q0&&Q0.n==='slam'?1:0;O.g.updateWorldMatrix(true,false);
    O.g.getWorldQuaternion(gqt);rib.forEach((r,i)=>{const e=SIDE[i],path=r.path,dk=hot?4.6:5.8;v_.copy(P[e.sw]).applyMatrix4(O.g.matrixWorld);O.g.getWorldQuaternion(qa).multiply(Q[e.sw]);for(const q of path)q[2]-=dt*dk;if(on_&&r.lp&&(!Q0||Q0.n!=='thrust'||a.copy(v_).sub(r.lp).applyQuaternion(qc.copy(gqt).invert()).z>.012&&a.set(0,0,1).applyQuaternion(qa).applyQuaternion(qc).z>.93)){r.n=min(1,(r.n||0)+(path.length?dt*14:0));const n=path.length?6:1;for(let j=1;j<=n;j++){const k=j/n;a.copy(r.lp).lerp(v_,k);qb.copy(r.lq).slerp(qa,k);path.unshift([V(0,0,hr?.12:.30).applyQuaternion(qb).add(a),V(0,0,(hr?BLADE*SHORT:(BLADE+LONG)*1.12)).applyQuaternion(qb).add(a),(1-dt*dk*(1-k))*(.05+.95*r.n)]);if(path.length>TN)path.pop()}}r.lp=(r.lp||V()).copy(v_);r.lq=(r.lq||QT()).copy(qa);while(path.length&&path[path.length-1][2]<=0)path.pop();if(!path.length)r.n=0;r.m.visible=path.length>1;if(!r.m.visible)return;
      for(let j=0;j<TN;j++){const q=path[min(j,path.length-1)],k=j<path.length?q[2]*q[2]:0,w_=k*k*k,g=k*(hot?.40:.34);for(let l=0;l<3;l++){const x=l===2?1:l===1?.62+.18*(1-q[2]):.10+.6*(1-q[2]);const o=(j*3+l)*3;r.p[o]=mix(q[0].x,q[1].x,x);r.p[o+1]=mix(q[0].y,q[1].y,x);r.p[o+2]=mix(q[0].z,q[1].z,x);const C3=l===2?[0,0,0]:l===1?[.95*g+.26*w_,.34*g+.20*w_,.10*g+.13*w_]:[0,0,0];r.c[o]=C3[0];r.c[o+1]=C3[1];r.c[o+2]=C3[2]}}r.g.attributes.position.needsUpdate=r.g.attributes.color.needsUpdate=true});}
  const A={O,stand,MOVES,get on(){return on},get mode(){return mode},get ready(){return O.ready},hs,cur,
    set(v,from){if(v===on)return;on=v;O.off=!v;if(v){mode='';idle=0;fade=0;ls=null;hs[0]=hs[1]=0;if(from){Q.forEach((q,i)=>Qp[i].copy(from.Q[i]));hipP.copy(from.P[B.hips]);for(let i=0;i<NB;i++){Q[i].copy(from.Q[i]);P[i].copy(from.P[i])}fade=1;mode='wake'}}else{unveil();for(const r of rib){r.path.length=0;r.m.visible=false}}},
    // before the king's own rig moves: it must find its own measures
    pre(){if(!on)return;king.body.scale.setScalar(1);king.sword.scale.setScalar(1);king.bow.g.scale.setScalar(1);arms.forEach((q,i)=>q.hand.position.copy(hp[i]))},
    // after it: o.speed, o.look (or null), o.wake (0..1 while the smoke takes her)
    step(dt,S,o){if(!on)return;veil(true);far_=O.lod();dt=min(dt,.05);const id=pose(dt,S,o);stepIn(S);own_(S);cloth(dt);back(id,dt,S);O.write(sin(T*1.5));daggers(S,dt);O.rags.step(dt);O.mask.step(dt,1.6);trails(dt,S);if(O.eye)0},
    free(){A.set(false);king.g.remove(O.g);for(const r of rib)scene.remove(r.m)}};
  O.which=()=>mv?mv.n+':'+mv.i:'';return A}

// ===== the smoke itself: a long clear worm that leaves the helm, winds through the air, goes round the body once and enters the breast
const WN=54,WR=9,wormStuff=o=>new THREE.ShaderMaterial({uniforms:{t:{value:0},a:{value:0},c0:{value:new THREE.Color(o.c0)},c1:{value:new THREE.Color(o.c1)},k:{value:o.k}},transparent:true,depthWrite:false,side:THREE.FrontSide,blending:o.add?THREE.AdditiveBlending:THREE.NormalBlending,
  vertexShader:'attribute vec2 q;varying vec2 u;varying float r;void main(){u=q;vec4 e=modelViewMatrix*vec4(position,1.);r=abs(dot(normalize(normalMatrix*normal),normalize(-e.xyz)));gl_Position=projectionMatrix*e;}',
  fragmentShader:'uniform float t,a,k;uniform vec3 c0,c1;varying vec2 u;varying float r;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float w=9.;return mix(mix(h(vec2(mod(i.x,w),i.y)),h(vec2(mod(i.x+1.,w),i.y)),f.x),mix(h(vec2(mod(i.x,w),i.y+1.)),h(vec2(mod(i.x+1.,w),i.y+1.)),f.x),f.y);}void main(){vec2 p=vec2(u.x*9.,u.y*13.-t*2.6);float s=n(p+vec2(0.,n(p*1.0+vec2(0.,t))*1.6))*.62+n(vec2(p.x,p.y*2.6-t*3.))*.38;float e=smoothstep(0.,.55,r),b=smoothstep(0.,.10,u.y)*smoothstep(1.,.55,u.y);float d=e*b*smoothstep(.02,.72,s+.22*r)*a*k;gl_FragColor=vec4(mix(c0,c1,smoothstep(.45,.95,s*r+.25*(1.-u.y))),d);}'});
function makeWorm(){const g=new THREE.BufferGeometry(),n=WN*(WR+1),ps=new Float32Array(n*3),ns=new Float32Array(n*3),q=new Float32Array(n*2),ix=[];for(let i=0;i<WN;i++)for(let j=0;j<=WR;j++){const v=i*(WR+1)+j;q[v*2]=j/WR;q[v*2+1]=i/(WN-1);if(i<WN-1&&j<WR)ix.push(v,v+WR+1,v+1,v+1,v+WR+1,v+WR+2)}g.setAttribute('position',new THREE.BufferAttribute(ps,3));g.setAttribute('normal',new THREE.BufferAttribute(ns,3));g.setAttribute('q',new THREE.BufferAttribute(q,2));g.setIndex(ix);
  const g2=g.clone(),M1=wormStuff({c0:0x3a3032,c1:0xc9b8ae,k:.80}),M2=wormStuff({c0:0x4a0d02,c1:0xff7a2c,k:.75,add:true}),m1=new THREE.Mesh(g,M1),m2=new THREE.Mesh(g2,M2);for(const m of[m1,m2]){m.frustumCulled=false;m.visible=false;scene.add(m)}m1.renderOrder=6;m2.renderOrder=7;
  const p=V(),d=V(),nn=V(),bb=V(),o=V();
  return{on:v=>{m1.visible=m2.visible=v},
    // path: a curve, h: the head on it 0..1 (may go past the end), l: how much of it the body takes
    draw(path,h,l,t,a){for(const M of[M1,M2]){M.uniforms.t.value=t;M.uniforms.a.value=a}nn.set(0,1,0);for(let i=0;i<WN;i++){const u=i/(WN-1),s=cl(h-u*l),end=h-u*l>1||h-u*l<0;path.getPointAt(s,p);path.getTangentAt(s,d);nn.addScaledVector(d,-nn.dot(d));if(nn.lengthSq()<1e-4)nn.set(1,0,0).addScaledVector(d,-d.x);nn.normalize();bb.crossVectors(d,nn);
        // it swells and thins as it swims, and sways across its way
        const sw_=sin(u*15+t*7)*.055*u,cw=cos(u*11+t*5.3)*.055*u;p.addScaledVector(nn,sw_).addScaledVector(bb,cw);const r=end?0:.25*sqrt(sin(PI*min(1,.04+u*.96)**.55))*(1+.28*sin(u*19-t*8))*(1-.55*u);
        for(let j=0;j<=WR;j++){const f=j/WR*2*PI;o.copy(nn).multiplyScalar(cos(f)).addScaledVector(bb,sin(f));const v=(i*(WR+1)+j)*3;for(const [G_,k] of[[g,1],[g2,.42]]){const P=G_.attributes.position.array,N=G_.attributes.normal.array;P[v]=p.x+o.x*r*k;P[v+1]=p.y+o.y*r*k;P[v+2]=p.z+o.z*r*k;N[v]=o.x;N[v+1]=o.y;N[v+2]=o.z}}}for(const G_ of[g,g2])G_.attributes.position.needsUpdate=G_.attributes.normal.needsUpdate=true;return path.getPointAt(cl(h),p)}}}

// ---- who is who: S.she is the only thing that is kept; everything else is put in order from it every frame
// X: S, hero, king, rig, room, buildKing, makeKing, off() (she can not be shown now), sfx, beep, foley, puff(p,color,size,alpha,add,life,grow,speed), burst, shown()
const POST=[LADY_X(),1.3,LADY_Z(),-.16],SEAT=[0,1.02,-12.98],STEP=[0,1.3,-11.5];function LADY_X(){return 2.2}function LADY_Z(){return -12.35}
const EYE=[[-1.9,-8.9],[-.4,-7.3],[1.6,-7.2],[4.4,-9.0]];
export const IN_T=4.5,OUT_T=3.0;
export function makePossess(X){const {S,hero,king,rig,room}=X;let SHE=null,husk=null,worm=null,path=null,P0=null,w=0,wake=undefined,camW=0,T=0,film=0;const cp=V(),cl_=V(),cq=QT(),c0=QT(),a=V(),b=V(),m4=new THREE.Matrix4();
  const she=()=>SHE=SHE||makeShade({king,rig,own:true,far:()=>X.far()}),W=(x,y,z,o=V())=>o.set(x,y,z).add(room.g.position);
  // ---- the empty armour
  function mkHusk(){if(husk)return husk;const g=new THREE.Group();g.scale.setScalar(1.2);const k=X.buildKing();g.add(k.g);const r=X.makeKing(k);k.eyes.set(0,0);k.back.visible=false;room.g.add(g);husk={g,k,r,walk:0,mode:'stand',f:{amp:0,walk:0,slash:0,dash:0,dashAll:.4,swing:null,vk:0,down:0,sit:false,sitPose:1,nuke:null,room:true,cheer:0,slamT:0,throwT:0,rune:[0,0,0],sword:0}};g.visible=false;return husk}
  function huskAt(x,y,z,ry,sit){const h=mkHusk();h.g.position.set(x,y,z);h.g.rotation.y=ry;h.f.sit=!!sit;h.mode=sit?'sit':'stand';h.k.resetCloth&&h.k.resetCloth()}
  function huskStep(dt){const h=husk;if(!h||!h.g.visible&&!h.pre)return;const p=h.g.position,go=(x,z,v)=>{const dx=x-p.x,dz=z-p.z,d=hypot(dx,dz);if(d<.05)return true;const s=min(d,v*dt);p.x+=dx/d*s;p.z+=dz/d*s;h.sp=v;h.g.rotation.y+=wr(atan2(dx,dz)-h.g.rotation.y)*min(1,dt*7);return false};h.sp=0;
    if(h.mode==='walk'){// round her, up the steps, to the seat
      const q=h.way[0];if(go(q[0],q[1],2.1)){h.way.shift();if(!h.way.length)h.mode='turn'}p.y+=(room.floorY(p.x,p.z,p.y)-p.y)*min(1,dt*12)}
    else if(h.mode==='turn'){const e=wr(-h.g.rotation.y);h.g.rotation.y+=e*min(1,dt*6);if(abs(e)<.08){h.mode='down';h.u=0;h.from=p.clone();h.f.sit=true;X.beep(62,.8,'sine',.14,.7)}}
    else if(h.mode==='down'){h.u=min(1,h.u+dt/1.0);const k=sm(h.u);p.set(mix(h.from.x,SEAT[0],k),mix(h.from.y,SEAT[1],k),mix(h.from.z,SEAT[2],k));h.g.rotation.y*=1-k;if(h.u>=1)h.mode='sit'}
    if(!h.g.visible&&!h.pre)return;h.r.update({look:null,dt,speed:h.sp,yaw:h.g.rotation.y,S:h.f,time:T});if(h.mode==='sit'||h.mode==='stand'){h.k.head.rotation.x+=h.mode==='sit'?.30:.22}h.g.updateMatrixWorld();h.k.wave(T,0,dt,p.y);h.r.trail(dt,false,0);if(random()<dt*2.2&&h.g.visible){h.k.head.getWorldPosition(a);a.y+=.1;X.puff(a,0x2a2224,.16,.30,false,1.3,.5,V((random()-.5)*.1,.22,0))}}
  // ---- a way for the smoke: from the eyes of the helm in a bow over the floor, once round the body, into the breast
  function wormWay(from,to,round){const q=[from.clone()],d=V().copy(to).sub(from),s=V(d.z,0,-d.x).normalize();d.y=0;const L=d.length();d.normalize();q.push(from.clone().addScaledVector(d,.16).add(a.set(0,.30,0)));q.push(from.clone().lerp(to,.30).addScaledVector(s,.62).add(a.set(0,.28,0)));q.push(from.clone().lerp(to,.58).addScaledVector(s,-.50).add(a.set(0,-.38,0)));
    const a0=atan2(from.x-to.x,from.z-to.z);if(round)for(let i=0;i<=5;i++){const f=a0+.5+i*1.12,r=.62-.05*i;q.push(V(to.x+sin(f)*r,to.y-.62+i*.17,to.z+cos(f)*r))}q.push(V(to.x+sin(hero.rotation.y)*.34,to.y+.05,to.z+cos(hero.rotation.y)*.34));q.push(to.clone());return new THREE.CatmullRomCurve3(q,false,'centripetal')}
  const seep=(k,rate,dt,G)=>{if(random()>rate*dt)return;k.body.updateWorldMatrix(true,false);const f=random()*6.28,y=.95+random()*.85;a.set(sin(f)*.24,y,cos(f)*.20);k.body.localToWorld(a);X.puff(a,random()<.3?0x5c4a44:0x2c2426,.14+random()*.16,.34,false,.9,.9,V(sin(f)*.35,.30+random()*.3,cos(f)*.35))};
  const chestOf=(O,o)=>{O.g.updateWorldMatrix(true,false);return o.copy(O.P[B.chest]).add(a.set(0,.08,.03)).applyMatrix4(O.g.matrixWorld)};
  const A={get she(){return SHE},get husk(){return husk},get poss(){return S.poss},POST,
    near:()=>!!X.canPlay()&&!S.she&&!S.poss&&room.lady.ready&&!room.lady.off&&hypot(hero.position.x-POST[0],hero.position.z-POST[2])<2.9,
    begin(){if(!A.near())return false;S.sit=false;S.slash=S.slamT=S.dash=S.throwT=0;S.poss={d:1,t:0};S.pace=0;const L=room.lady;L.do('calm',6);const h=mkHusk();h.pre=true;h.g.visible=false;huskAt(hero.position.x,hero.position.y,hero.position.z,hero.rotation.y,false);h.f.walk=S.walk;worm=worm||makeWorm();P0=null;X.sfx('sword',.25,.5,.05);X.beep(48,1.4,'sine',.18,.6);return true},
    end(){if(!S.she||S.poss||!X.canPlay())return false;S.sit=false;S.slash=S.slamT=S.dash=S.throwT=0;S.poss={d:-1,t:0,go:true};worm=worm||makeWorm();P0=null;return true},
    // everything back as if nothing had happened
    reset(){S.poss=null;S.she=0;if(worm)worm.on(false);if(SHE)SHE.set(false);if(husk){husk.g.visible=husk.pre=false}if(room.lady)room.lady.off=false;king.eyes.set(1,X.eyes());camW=0;wake=undefined},
    // the hall while the smoke is on its way: true when it holds the hero
    step(dt){T+=dt;const p=S.poss;if(!p)return false;p.t+=dt;const h=hero.position,L=room.lady;
      if(p.d>0){const t=p.t,e=min(1,dt*7);if(t<2.95)hero.rotation.y+=wr(atan2(POST[0]-h.x,POST[2]-h.z)-hero.rotation.y)*e;if(husk&&husk.pre){husk.g.position.copy(h);husk.g.rotation.y=hero.rotation.y}
        if(t<.9)seep(king,34,dt);if(t>.55&&!p.dark){p.dark=true;king.eyes.set(0,0);X.sfx('dragon',.12,1.9,.1)}
        if(t>.75){if(!P0){king.head.getWorldPosition(a);a.y+=.04;const from=a.clone().add(b.set(sin(hero.rotation.y)*.16,0,cos(hero.rotation.y)*.16)),yy=hero.rotation.y;hero.rotation.y=POST[3];P0=chestOf(L.O,V());path=wormWay(from,P0,true);hero.rotation.y=yy;worm.on(true);X.wind(1.6)}
          const k=(t-.75)/2.35,hd=k*1.0;const q=worm.draw(path,min(1.5,hd<1?hd**1.35:1+(hd-1)*1.35),.46,T,sm(k*5)*(1-sm((k-1.05)/.4)));if(k<1&&random()<dt*30)X.puff(q.clone(),random()<.35?0xff7a34:0x3a2e2c,.10+random()*.14,.4,random()<.35,.7,.6,V((random()-.5)*.3,.12,(random()-.5)*.3));if(k>1.45)worm.on(false)}
        if(t>1.9&&t<2.95)L.do('calm',3);
        if(t>=2.95&&!p.in){p.in=true;S.camYaw=PI;S.camPitch=.10;// the armour is empty, he looks with her eyes
          const g=mkHusk();g.pre=false;g.g.visible=true;g.mode='stand';g.late=.55;h.set(...POST);h.add(a.set(0,0,0));hero.rotation.y=POST[3];S.she=1;L.off=true;const M=she();M.set(true,L.O);king.resetCloth&&king.resetCloth();S.walk=S.amp=0;X.flash(chestOf(L.O,V()),14,0xff6a30);X.sfx('dragon',.22,1.5,.1);X.sfx('rune',.3,.7,.1);X.shake(.16)}
        if(p.in){const u=(t-2.95)/(IN_T-2.95+.55);wake=cl(u);if(u<.35)seep(king,26,dt);if(u>.42&&!p.ring){p.ring=true;X.sfx('sword',.4,1.35,.05)}if(u>.62&&!p.ring2){p.ring2=true;X.sfx('sword',.35,1.6,.05)}
          if(husk&&husk.late>0&&(husk.late-=dt)<=0){husk.mode='walk';const q=husk.g.position;husk.way=(q.z>-10.6||q.x>1.1)?[[min(q.x,.9),-10.9],[STEP[0],STEP[2]]]:[[STEP[0],STEP[2]]]}
          if(u>=1){S.poss=null;wake=undefined;X.done(1)}}}
      else{if(p.go){// she goes back to her place by herself
          const dx=POST[0]-h.x,dz=POST[2]-h.z,d=hypot(dx,dz);if(d>.05){const s=min(d,(d>1?2.3:1.5)*dt);h.x+=dx/d*s;h.z+=dz/d*s;S.pace=p.sp=d>1?2.3:1.5;hero.rotation.y+=wr(atan2(dx,dz)-hero.rotation.y)*min(1,dt*8);h.y+=(room.floorY(h.x,h.z,h.y)-h.y)*min(1,dt*14);p.t=0}else{S.pace=p.sp=0;const e=wr(POST[3]-hero.rotation.y);hero.rotation.y+=e*min(1,dt*7);if(abs(e)<.03&&p.t>.55){p.go=false;p.t=0;hero.rotation.y=POST[3]}}
          return true}
        const t=p.t;p.sp=0;if(!p.out&&t>.15){p.out=true;const from=chestOf(SHE.O,V());L.off=false;L.from(SHE.O);L.do('calm',5);SHE.set(false);S.she=0;h.set(...SEAT);hero.rotation.y=0;S.sit=true;S.sitT=0;S.sitPose=1;king.resetCloth&&king.resetCloth();king.eyes.set(0,0);const hu=mkHusk();if(hu.mode!=='sit'){hu.g.visible=true;huskAt(...SEAT,0,true)}hu.k.head.getWorldPosition(a);const to=a.clone();path=wormWay(from,to,false);const e=path.points;e[e.length-2].set(to.x,to.y+.22,to.z+.34);path=new THREE.CatmullRomCurve3(e,false,'centripetal');worm.on(true);X.flash(from,10,0xff6a30);X.sfx('rune',.3,.55,.1);X.wind(1.3)}
        if(p.out){const k=(t-.15)/1.75;worm.draw(path,k<1?sm(k):1+(k-1)*1.2,.40,T,sm(k*6)*(1-sm((k-1.05)/.35)));if(k>1.4)worm.on(false);if(k>1&&!p.eye){p.eye=true;const hu=husk;hu.g.visible=false;king.eyes.set(1,X.eyes(),2.6);king.head.getWorldPosition(a);X.flash(a,16,0xff5a28);X.sfx('dragon',.25,.8,.1);X.shake(.2)}if(p.eye)seep(king,20,dt);if(t>OUT_T){S.poss=null;X.done(-1)}}}
      return true},
    get held(){return!!(S.poss&&S.poss.d<0&&!S.poss.go&&S.poss.out&&!S.poss.eye)},
    get speed(){return S.poss&&S.poss.go?S.poss.sp||0:0},
    // before and after the king's own skeleton
    sync(){const on=S.she===1&&!X.off(),q=S.she===2;if(on!==(SHE?SHE.on:false)){if(on||SHE){she().set(on)}}/* Olga has a body and movements of her own: under her the armour is not drawn */king.g.visible=!q&&S.she!==3;X.olga.hero(q);return on||q||S.she===3},
    pre(){if(SHE&&SHE.on)SHE.pre()},
    after(dt,speed,look){if(S.she===3)return true;if(S.she===2){X.olga.after(dt,look);return true}if(SHE&&SHE.on){SHE.step(dt,S,{speed,look,wake});return true}return false},
    // the hall: who stands by the throne and who sits on it
    hall(dt,taken,walks){/* walks: the armour is not empty, it goes about beside her */const v=S.she===1||!!taken;if(!S.poss){room.lady.off=v;if(v&&!walks){const h=mkHusk();if(!h.g.visible){huskAt(...SEAT,0,true);h.g.visible=true}}else if(husk&&husk.g.visible)husk.g.visible=false}huskStep(dt)},
    // the picture of the possession: he, the smoke, she
    cam(cam,dt){const p=S.poss,on=p&&!(p.d<0&&p.go)?1:0;if(on&&!film){film=1}if(!on)film=0;const end=p&&p.d>0&&p.t>IN_T-.45||p&&p.d<0&&p.t>OUT_T-.5;camW=cl(camW+(on&&!end?dt/.7:-dt/.9));if(camW<=0)return false;const k=sm(camW);
      if(p&&on){const O=room.g.position;if(p.d>0){const t=p.t,hx=p.in?0:hero.position.x-O.x,q=sm((t-1.5)/1.7);if(!p.c){p.c=[hx,hero.position.z-O.z];// the place from which the two stand furthest apart
              let best=-1;for(const c of EYE){const u=atan2(p.c[0]-c[0],p.c[1]-c[1]),v=atan2(POST[0]-c[0],POST[2]-c[1]),d=hypot(p.c[0]-c[0],p.c[1]-c[1]),s=min(.75,abs(wr(u-v)))-(d<2.2?1:0);if(s>best){best=s;p.eye0=c}}}
            const mx=(p.c[0]+POST[0])/2,mz_=(p.c[1]+POST[2])/2;a.set(mix(p.eye0[0],POST[0]+.75-.4*sin(t*.35),q),mix(2.75,1.3+1.55,q),mix(p.eye0[1],POST[2]+2.35,q));cp.copy(a);cl_.set(mix(mx,POST[0],q),mix(1.3+1.15,1.3+1.28,q),mix(mz_,POST[2],q))}
          else{const q=sm((p.t-.3)/1.8);cp.set(mix(1.3,-1.0,q),mix(2.9,2.5,q),mix(-9.2,-9.5,q));cl_.set(mix(1.6,0,q),mix(2.5,2.45,q),-12.9)}cp.add(O);cl_.add(O)}
      c0.copy(cam.quaternion);m4.lookAt(cp,cl_,UP);cq.setFromRotationMatrix(m4);cam.position.lerp(cp,k);cam.quaternion.copy(c0).slerp(cq,k);return true},
    clear(){if(worm)worm.on(false);if(SHE&&SHE.on&&!S.she)SHE.set(false)}};
  return A}
