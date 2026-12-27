// ===== the wardrobe of Olga (consort.js): what she can wear, how it is sewn, and what goes with what.
// Close-fitting things are the surface of her own body moved a little outwards and cut to a pattern in the shader; skirts are cloth that hangs and moves by itself;
// stockings and gloves are painted on the skin. Whatever is taken off, a closed bodice with short trousers always stays under the clothes
import * as THREE from 'three';
import LADYDATA from './foes/lady.json';
import {LADY,makeKit,dressLady,ladyKit} from './lady.js';
const {sin,cos,abs,min,max,hypot,PI,exp,sqrt,atan2,floor}=Math,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=x=>{x=cl(x);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t,wr=a=>atan2(sin(a),cos(a));
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);

// ---- the dyes
export const DYES={black:['Чёрный',0x17141a],ivory:['Молочный',0xe9dfcc],red:['Алый',0xa81420],wine:['Винный',0x5a0f20],rose:['Розовый',0xc87888],gold:['Золотой',0xb88a34],green:['Изумрудный',0x0f5a40],blue:['Синий',0x1a2f6c],violet:['Лиловый',0x5a3478],brown:['Каштановый',0x4a2c1c],grey:['Серебряный',0x8c919c],nude:['Бежевый',0xb98a6c]};
const INK='black';
// patterns of the bodice: 0 plain cloth, 1 stripes down, 2 stripes across, 3 a glittering corset, 4 leather with studs, 5 satin, 6 a corset with bones and lacing, 7 a dark band across the waist, 8 lace
// top: f, b: how high it goes before and behind; w: from where the edge climbs to the shoulder; s: half the width of a strap (0: none); v: a cut in the middle
// sl: length of the sleeve in metres, puff: how full it is; leg: trousers down to this height, lp: how wide; belt: [height, half its width, dye, a bow]
// skirt: len, flare, pleats, slits [where, how wide, from where], lace on the hem, laced: cords across the slit, pat
export const DRESS={
 lace:{n:'Кружевное',dye:INK,top:{f:1.375,b:1.35,w:.07,s:.0045,pat:8},skirt:{len:.445,flare:0,slits:[[.085,.030,.62]],lace:1,ruck:1,pat:8}},
 sister:{n:'Как у сестры',plates:1,dye:'brown',top:{f:1.415,b:1.42,w:.075,pat:4},belt:[1.0,.016,INK],skirt:{len:.36,flare:.045,pleat:1,pat:4},boots:.45,bare:1},
 laced:{n:'Со шнуровкой',dye:INK,top:{f:1.38,b:1.36,w:.07,s:.011,pat:9},gold:1,skirt:{len:.86,flare:.014,slits:[[.137,.084,.0],[-.137,.084,.0]],laced:.60,pat:9}},
 oneside:{n:'Шнуровка сбоку',dye:INK,top:{f:1.515,b:1.515,w:.2},gold:1,skirt:{len:.86,flare:.014,slits:[[-.137,.080,.0]],laced:.55,pat:0}},
 floor:{n:'В пол с разрезами',dye:'green',top:{f:1.375,b:1.35,w:.062,s:.012,pat:5,trim:3},belt:[1.0,.013,'gold'],skirt:{len:.92,flare:.055,slits:[[.115,.075,.30],[-.115,.075,.30]],trim:1,pat:5}},
 bow:{n:'В полоску с бантом',dye:'ivory',top:{f:1.425,b:1.41,w:.10,pat:1,sl:.36},belt:[1.0,.020,INK,1],skirt:{len:.43,flare:.0,pat:1}},
 sea:{n:'Морская полоска',dye:'blue',top:{f:1.39,b:1.43,w:.062,pat:2,sl:.115},skirt:{len:.41,flare:-.004,pat:2}},
 corset:{n:'Вечернее с корсажем',dye:INK,top:{f:1.515,b:1.515,w:.2,pat:3,sl:.50,puff:.004},skirt:{len:.42,flare:.075,pleat:1,peplum:1,lace:1,pat:0}},
 ball:{n:'Бальное',dye:'wine',top:{f:1.365,b:1.35,w:.10,s:.010,pat:6,trim:3},belt:[1.0,.013,'gold'],skirt:{len:.955,flare:.21,pleat:.6,trim:1,pat:5}},
 beach:{n:'Пляжный костюм',dye:'red',top:{f:1.375,b:1.35,w:.055,s:.011,pat:7},skirt:{len:.56,flare:.03,slits:[[.12,.040,.30]],pat:5,wrap:1}},
 night:{n:'Ночная сорочка',night:1,dye:'ivory',top:{f:1.37,b:1.36,w:.075,s:.0045,pat:5,trim:2},skirt:{len:.78,flare:.05,lace:1,pat:5}},
 pyjama:{n:'Пижама',night:1,dye:'rose',top:{f:1.40,b:1.45,w:.05,v:1,pat:0,sl:.47,puff:.016,loose:.007},skirt:{len:.17,flare:.02,pat:0},leg:.125,lp:.036}};
export const TOP={
 shirt:{n:'Белая блуза',dye:'ivory',top:{f:1.40,b:1.45,w:.05,v:1,pat:0,sl:.49,puff:.022,loose:.004}},
 corsetr:{n:'Корсетный верх',dye:'red',top:{f:1.36,b:1.34,w:.070,s:.015,pat:6}},
 band:{n:'Верх с прозрачной полосой',dye:INK,top:{f:1.375,b:1.35,w:.070,s:.018,pat:7}},
 roll:{n:'Водолазка',dye:'wine',top:{f:1.515,b:1.515,w:.2,sl:.50}},
 leather:{n:'Кожаный верх',dye:'brown',top:{f:1.415,b:1.42,w:.075,pat:4}}};
export const SKIRT={
 mini:{n:'Мини со складками',dye:INK,skirt:{len:.37,flare:.065,pleat:1,pat:0}},
 pencil:{n:'Карандаш',dye:'grey',skirt:{len:.47,flare:-.012,slits:[[.5,.016,.70]],pat:0}},
 long:{n:'Длинная',dye:'green',skirt:{len:.90,flare:.13,pleat:.5,pat:5}},
 cut:{n:'С разрезом',dye:'red',skirt:{len:.78,flare:.03,slits:[[.10,.040,.40]],pat:5}},
 pants:{n:'Брюки',dye:INK,leg:.115,lp:.016},
 hide:{n:'Кожаные брюки',dye:'brown',leg:.10,lp:.002,pat:4}};
export const SOCKS={none:{n:'Без чулок'},dense:{n:'Плотные',dye:INK,k:1},flower:{n:'Кружевные цветы',dye:INK,k:2},sheer:{n:'Тонкие',dye:INK,k:3},net:{n:'Мелкая сетка',dye:INK,k:4},ribbon:{n:'Крест-накрест',dye:'ivory',k:5},wide:{n:'Крупная сетка',dye:INK,k:6}};
export const SHOES={pumps:{n:'Туфли',dye:INK},ties:{n:'С лентами',dye:INK,ties:.34},ankle:{n:'Ботильоны',dye:INK,boots:.19},high:{n:'Сапоги',dye:'brown',boots:.45},over:{n:'Высокие сапоги',dye:INK,boots:.60}};
export const HEAD={crown:{n:'Венец'},hat:{n:'Широкая шляпа',dye:INK},none:{n:'Без убора'}};
export const GLOVES={none:{n:'Без перчаток'},short:{n:'Короткие',dye:INK,g:.40},long:{n:'Длинные',dye:INK,g:.16}};
export const OVER={none:{n:'Без накидки'},robe:{n:'Халат',dye:'wine',open:.045,len:.86},coat:{n:'Мантия',dye:'blue',open:.075,len:.94}};
export const SLOTS=[['dress','Платья',DRESS],['top','Верх',TOP],['skirt','Низ',SKIRT],['socks','Чулки',SOCKS],['shoes','Обувь',SHOES],['head','Голова',HEAD],['gloves','Перчатки',GLOVES],['over','Накидка',OVER]];
const DAY={dress:'lace',top:'',skirt:'',socks:'none',shoes:'pumps',head:'crown',gloves:'none',over:'none',dye:{}},NIGHT={dress:'night',top:'',skirt:'',socks:'none',shoes:'pumps',head:'none',gloves:'none',over:'none',dye:{}};
export const LOOKS=()=>({day:JSON.parse(JSON.stringify(DAY)),night:JSON.parse(JSON.stringify(NIGHT))});
// what was kept is taken only if it still exists
export function tidy(o,d=DAY){const r={...d,dye:{}};for(const [k,,l]of SLOTS)if(o&&(l[o[k]]||(o[k]===''&&k.length>2)))r[k]=o[k];for(const k in(o&&o.dye)||{})if(DYES[o.dye[k]])r.dye[k]=o.dye[k];return settle(r)}
// a dress is worn alone; a top needs something below it and the other way round
function settle(l){if(!l.dress){if(!TOP[l.top])l.top='shirt';if(!SKIRT[l.skirt])l.skirt='mini'}else l.top=l.skirt='';for(const [k,,L]of SLOTS)if(!L[l[k]]&&!(k==='dress'||k==='top'||k==='skirt'))l[k]=DAY[k];return l}
export function put(l,slot,id){if(slot==='dress')l.dress=id;else if(slot==='top'||slot==='skirt'){l.dress='';l[slot]=id}else l[slot]=id;return settle(l)}
export const dyeOf=(l,slot,id=l[slot])=>{const L=SLOTS.find(s=>s[0]===slot)[2][id];return L&&L.dye?l.dye[slot+'.'+id]||L.dye:null};
const col=k=>new THREE.Color(DYES[k][1]);

// ===== the shaders. Everything is cut in the measures of the clay, where she stands with her arms aside
const UA=[.158,1.405,-.022],DD=(()=>{const q=hypot(.42,.907);return[.42/q,-.907/q,0]})();
// the relief of the cloth: threads, seams, cords and studs are heights in metres (hB: large, hF: as fine as a thread), the light takes the slope from them. Only on a strong card and only from near
const TEX=`float wh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float wn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(wh(i),wh(i+vec2(1,0)),f.x),mix(wh(i+vec2(0,1)),wh(i+1.),f.x),f.y);}
float ln(float x,float w){float f=fwidth(x);return 1.-smoothstep(w-f,w+f,abs(fract(x)-.5)*2.);}
float hB=0.,hF=0.,hT=0.;float rnd_(float d,float w){return sqrt(max(0.,1.-d*d/(w*w)));}
// a row of stitches along a line: d is the distance from it, v runs along it
float stitch(float d,float v){return step(abs(d),.0007)*step(.32,fract(v/.0042));}
// embroidery: a stem that winds along x with a leaf and a flower in every bend; q.y from -1 to 1
float vine(vec2 q){float s=sin(q.x*6.2832),k=floor(q.x*2.),sd=mod(k,2.)*2.-1.,m=rnd_(abs(q.y-.42*s),.11);vec2 f=vec2(fract(q.x*2.)-.5,q.y*sd);float r=length((f-vec2(0.,.50))*vec2(1.5,1.)),t=atan(f.y-.50,f.x*1.5);m=max(m,rnd_(abs(r-.17-.07*cos(t*5.)),.075));m=max(m,rnd_(r,.075));
 for(int i=0;i<2;i++){vec2 e=f-vec2(i==0?-.23:.25,i==0?-.15:.10);float c=i==0?.6:-.6;e=mat2(.82,c,-c,.82)*e;m=max(m,rnd_(length(e*vec2(3.4,6.4)),1.)*.9);}return m;}
// lace: flowers on a net
float lace(vec2 q){float m=max(rnd_(abs(fract(q.x*4.+q.y*4.)-.5),.11),rnd_(abs(fract(q.x*4.-q.y*4.)-.5),.11))*.55;q.x+=.5*floor(mod(q.y,2.));vec2 i=floor(q),f=fract(q)-.5;float h=wh(i),r=length(f),t=atan(f.y,f.x)+h*6.,pe=.30+.11*cos(t*5.);
 if(r<pe+.05)m=max(.62*step(r,pe),rnd_(abs(r-pe),.055));m=max(m,rnd_(abs(r-.10),.035));if(r<pe&&r>.12)m=max(m,.9*rnd_(abs(fract(t*.7958)-.5),.10));return m;}
// a figured silk: ogee waves woven matt on bright
float figure(vec2 q){q*=1.7;return smoothstep(-.22,.22,sin(q.x)*sin(q.y)+.45*cos(q.x*2.)*cos(q.y*2.)-.12*sin(q.x*4.));}
vec3 relief(vec3 n,vec3 vp){vec3 dx=dFdx(-vp),dy=dFdy(-vp);float px=max(length(dx),length(dy)),h=hB*(1.-smoothstep(.0016,.0045,px))+hF*(1.-smoothstep(.0003,.0009,px))+hT*(1.-smoothstep(.00012,.00030,px));vec3 r1=cross(dy,n),r2=cross(n,dx);float dt=dot(dx,r1);vec3 g=sign(dt)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(dt)*n-clamp(length(g)>1.2*abs(dt)?1.2*abs(dt)/length(g):1.,0.,1.)*g);}
`;
const GL=`uniform vec3 wC,wD,wE,wS,wG;uniform vec4 wT,wL,wB,wP,wK,wH;varying float vA;
`+TEX+`float aLen(vec3 p){return dot(vec3(abs(p.x),p.yz)-vec3(${UA}),vec3(${DD.map(x=>x.toFixed(4))}));}
float aAng(vec3 p){vec3 q=vec3(abs(p.x),p.yz)-vec3(${UA});vec3 d=vec3(${DD.map(x=>x.toFixed(4))});q-=d*dot(q,d);return atan(dot(q,vec3(-d.y,d.x,0.)),q.z);}
vec2 legC(float y){return y>.495?mix(vec2(.101,.004),vec2(.090,.0),clamp((y-.495)/.41,0.,1.)):mix(vec2(.107,-.018),vec2(.101,.002),clamp((y-.092)/.403,0.,1.));}
float armD(vec3 p){float d=p.y-1.31;return abs(p.x)-(.1330+.245*sqrt(d*d+.0006)-.105*d);}
float legA(vec3 p){vec2 c=legC(p.y);return atan((abs(p.x)-c.x)*1.,p.z-c.y);}
// how far a point is under the upper edge of a bodice. On straps the edge is cut like a heart and goes down under the arm; without them it climbs to the shoulder
float topD(vec3 p){float x=abs(p.x),fr=smoothstep(-.03,.03,p.z),l=mix(wT.y,wT.x,fr);if(wT.w>0.)l+=fr*(.016*smoothstep(.0,.075,x)-.014*exp(-x*x/.0011))-max(0.,x-.090)*1.35;else l+=max(0.,x-wT.z)*5.5;if(fr>.5&&wP.y>.5&&wP.y<1.5)l-=.085*max(0.,1.-x/.045);return l-p.y;}
// the open side of a laced bodice: less than nought inside of it
float sideD(vec3 p){if(abs(wP.x-9.)>.5||wP.z>0.)return 1.;float t=abs(atan(p.x,p.z+.012)),k=1.-smoothstep(.98,1.185,p.y);return p.y>1.185||p.y<.985?1.:(abs(t-.86)-.48*sqrt(max(k,0.)))*.135;}
`.replace(/vec3\(([-\d.,]+)\)/g,(m,a)=>'vec3('+a.split(',').map(x=>/\./.test(x)?x:x+'.').join(',')+')');
// what is painted on the skin, what of the sculpture is hidden and dyed. wK: stockings (kind), gloves from, is the sewn lace dress on, are the shoes seen; wH: crown, chain
const PAINT=`{int pt=int(vPt+.5);if(pt==1&&wK.z<.5||pt==2&&wK.w<.5||pt==3&&wH.x<.5||pt==4&&wH.y<.5)discard;
if(vK.x>.5&&armD(vP)<-.012&&(vP.y>.84&&topD(vP)>.012&&sideD(vP)>.004||vP.y>wH.z&&vP.y<.975))discard;
if(pt==1||pt==2){vec3 b=pt==1?vec3(.0225,.0152,.0170):vec3(.0137,.0080,.0097);float l=clamp(dot(qA.rgb,vec3(.33))/dot(b,vec3(.33)),.3,2.2);qA.rgb=(pt==1?wC:wS)*l;}
if(vK.x>.5&&armD(vP)<0.&&vP.y<.95&&wK.x>.5){float a=legA(vP),y=vP.y,m=0.;vec3 c=wE;
 if(wK.x<1.5)m=.97;else if(wK.x<2.5){vec2 q=vec2(a*2.6,y*24.);q.x+=.5*floor(mod(q.y,2.));vec2 f=fract(q)-.5;float r=length(f),t=atan(f.y,f.x),pe=.30+.12*cos(t*5.+wh(floor(q))*6.);m=max(smoothstep(pe+.03,pe-.03,r)*(.55+.45*smoothstep(.05,.09,abs(r-.12))),.42+.30*max(ln(a*14.+y*150.,.25),ln(a*14.-y*150.,.25)));}
 else if(wK.x<3.5){float f=1.-abs(dot(normalize(vViewPosition),normalize(vNormal)));m=.50+.42*f*f;}
 else if(wK.x<4.5)m=max(ln(a*3.2+y*42.,.17),ln(a*3.2-y*42.,.17));
 else if(wK.x<5.5)m=max(ln(a/6.2832+y*3.6,.075),ln(a/6.2832-y*3.6,.075));
 else m=max(ln(a*1.27+y*20.,.10),ln(a*1.27-y*20.,.10));
 qA.rgb=mix(qA.rgb,c,m*step(.02,y));vPaint=m;}
if(vK.x>.5&&armD(vP)>0.&&aLen(vP)<wL.x-.012)qA.rgb=wC;if(vK.x>.5&&armD(vP)<0.&&vP.y<max(wB.z-.01,wK.w<.5?.30:0.))qA.rgb=wK.w<.5?vec3(.05,.025,.014):wS*.9;
if(vK.x>.5&&armD(vP)>0.&&aLen(vP)>wK.y){qA.rgb=wG*(.85+.3*wn(vP.zy*180.));vPaint=1.;}}
`;
const U=()=>({wC:{value:V()},wD:{value:V()},wE:{value:V()},wS:{value:V()},wG:{value:V()},wT:{value:new THREE.Vector4()},wL:{value:new THREE.Vector4()},wB:{value:new THREE.Vector4()},wP:{value:new THREE.Vector4()},wK:{value:new THREE.Vector4(0,9,1,1)},wH:{value:new THREE.Vector4(1,1,0,0)},wT2:{value:0},uF:{value:new THREE.Vector3()},uM:{value:new THREE.Vector3()}});
export const paintOf=u=>s=>{Object.assign(s.uniforms,u);s.vertexShader='attribute float pt,aw;attribute vec4 mv0,mv1,mv2;uniform vec3 uF,uM;varying float vPt,vA;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvPt=pt;vA=aw;transformed+=mv0.xyz*uM.x*uF.x+mv1.xyz*uM.y*uF.y+mv2.xyz*uM.z*uF.z;');
  {const e='(.13+vK.x*(vec3(.075,.045,.035)+vec3(.30,.13,.08)*r)+vK.y*vec3(.26,.15,.10)*r+vK.z*.35)';if(!s.fragmentShader.includes(e))throw Error('glow');/* things of one colour have no turn of their own */const t='normal=normalize(tfr(-vViewPosition,normal,vUv)*q);';if(!s.fragmentShader.includes(t))throw Error('turn');s.fragmentShader=s.fragmentShader.replace(t,'if(!(vUv.x>.825&&vUv.y>.404&&vUv.y<.448))'+t);s.fragmentShader=s.fragmentShader.replace(e,'(.045+vK.x*(vec3(.050,.026,.020)+vec3(.16,.070,.045)*r))')}
  /* by the glow of the throne the skin does not burn out: what is too bright is drawn together */{const q='#include <opaque_fragment>';if(!s.fragmentShader.includes(q))throw Error('light');s.fragmentShader=s.fragmentShader.replace(q,'{float l=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b)),k=.62;if(vK.x+vK.y>.5&&l>k)outgoingLight*=(k+(l-k)/(1.+(l-k)*1.3))/l;/* the lashes stay black in any light, the eye keeps its depth */if(vK.x+vK.y+vK.z<.5&&vPt<.5&&dot(diffuseColor.rgb,vec3(1.))<.12)outgoingLight=diffuseColor.rgb*1.1;if(vK.z>.5&&vK.x<.5)outgoingLight*=.52+.48*min(1.,l*1.25);}\n'+q)}
  const a='diffuseColor.rgb*=qA.rgb';if(!s.fragmentShader.includes(a))throw Error('paint');s.fragmentShader='varying float vPt;float vPaint=0.;\n'+GL+s.fragmentShader.replace(a,PAINT+a)};
export const uniforms=U;

// the close-fitting things. wT: front, back, from where it climbs, half a strap; wL: sleeve, its fullness, trousers down to, their fullness; wB: belt height, half width, boots up to, ribbons up to;
// wP: pattern, v-cut or trim, is it the outer coat (how wide it is open), hem of the shirt; wH.z: from this height the skirt hides everything, wH.w: pattern below
const SHELL=`float ar=step(0.,armD(vP)),y=vP.y,x=abs(vP.x),t=aLen(vP);vec3 c=wC;float rg=.82,mt=0.,coat=step(.0001,wP.z);
 float th=atan(vP.x,vP.z+.012),m1=th*.14/*metres round her*/;vec2 fl=vec2(m1,y);if(ar>.5)fl=vec2(aAng(vP)*.05,t);bool strap=false,cord=false;
 if(ar<.5&&y>wH.z&&y<.975&&coat<.5)discard;
 if(ar>.5){if(t>wL.x)discard;float e=wL.x-t;if(wL.x>.2&&e<.034){c*=.86;hB+=.0010*rnd_(e-.017,.019);hF+=.0004*stitch(e-.030,fl.x);if(coat<.5){float r=length(vec2(fl.x-.012,e-.017));if(r<.0052){c=wE*.9;hB+=.0016*rnd_(r,.0052);rg=.3;}}}else if(e<.012){hB+=.0008*rnd_(e-.005,.007);}hB+=.0011*wn(vec2(fl.x*36.,t*17.))*smoothstep(.0,.004,wL.y);}
 else if(y<.80||y<wP.w&&wL.z<.75){ /* below the trunk */
  bool bo=y<wB.z,ri=y<wB.w;if(coat>.5){if(y<.86)discard;}
  else if(bo){c=wS*(.85+.35*wn(vP.zy*90.));rg=.38;float a=legA(vP),e=wB.z-y,k=min(abs(abs(a)-3.1416),abs(a))*.05;hB+=.0018*wn(vec2(a*2.,y*26.))*(1.-smoothstep(.02,.16,y))+.0008*rnd_(k,.0028);hF+=.0004*stitch(abs(k)-.0055,y)+.00012*wn(vP.zy*700.);if(e<.016){c*=.7;hB+=.0010*rnd_(e-.007,.008);}else if(e<.021)hF+=.0004*stitch(e-.019,a*.05);}
  else if(y>=.80||y>wL.z){c=wD;float a=legA(vP);if(wL.z<.75){hB+=.0008*rnd_(min(abs(a),3.1416-abs(a))*.06,.0022);if(y<wL.z+.03)hF+=.0004*stitch(y-wL.z-.024,a*.05);}}
  else if(ri){float a=legA(vP)/6.2832,m=max(ln(a+y*4.4,.085),ln(a-y*4.4,.085));if(m<.5&&abs(y-wB.w+.008)>.006)discard;c=wS;hB+=.0008*m;rg=.4;}
  else discard;}
 else{ float d=topD(vP),q=abs(x-.088);strap=wT.w>0.&&q<wT.w&&y>1.25&&d<0.;
  if(d<0.&&!strap)discard;if(vK.x<.5)discard;
  if(strap){hB+=.0010*rnd_(wT.w-q-.002,.0024);}
  else{hB+=.0011*rnd_(d-.0025,.0032);hF+=.0004*stitch(d-.0085,m1);
   if(wP.y>1.5&&wP.y<2.5&&d<.030){float e=lace(vec2(m1*42.,d*42.))*step(d,.028+.004*sin(m1*300.));c=mix(c,mix(wC*1.25,vec3(1.),.25),e*.7);hB+=.0009*e;}
   if(wP.y>2.5&&d>.007&&d<.041){float e=vine(vec2(m1/.052,(d-.024)/.016));if(e>0.){c=mix(c,wE,min(1.,e*2.));hB+=.0013*e;hT+=.0003*sin((m1+d)*4200.)*e;rg=.36;mt=.55*min(1.,e*2.);}}}
  if(y<1.0&&wP.w<.9)c=wD;
  float op=coat>.5&&vP.z>0.?x-wP.z*(.35+.65*smoothstep(1.5,1.2,y)):9.;if(op<0.)discard;
  if(op<.030){c=mix(c*.75,wE,.0);float e=vine(vec2(y/.056,(op-.016)/.013));hB+=.0014*rnd_(op-.003,.0035);if(e>0.||op<.0055){c=wE;mt=.55;rg=.36;hB+=.0013*e;}}
  float s=sideD(vP);if(s<0.){/* the cords of the open side, and nothing else */float u=(abs(th)-.86)/(.48*sqrt(max(1.-smoothstep(.98,1.185,y),.001))),w=.065*sqrt(max(1.-smoothstep(.98,1.185,y),.0)),e=abs(abs(u)-abs(fract(y/.052)*2.-1.))*w*.62;if(e>.0026)discard;cord=true;c=wC*1.25+.012;hB+=.0024*rnd_(e,.0026);rg=.45;}
  else if(s<.020&&!strap){hB+=.0015*rnd_(s-.003,.0036);if(s<.0065)c*=.7;hF+=.0004*stitch(s-.0165,y);vec2 e=vec2(s-.0110,(fract(y/.026+.0)-.5)*.026);float r=length(e);if(r<.0040){c=wE;mt=.85;rg=.28;hB+=.0014*rnd_(r-.0028,.0014);if(r<.0017){c=vec3(.004);mt=0.;}}}}
 float P=wP.x;bool tr=ar<.5&&y>1.0;if(ar<.5&&y<=.80||y<1.0&&wL.z<.75&&ar<.5&&y>wB.z||ar<.5&&y<=1.0&&wH.w>7.5)P=y>wB.z?wH.w:0.;if(cord||ar<.5&&y<wB.z)P=-1.;
 float w1=wn(vP.xy*vec2(420.,300.)+vP.z*200.);
 // a thread over and a thread under
 float wv=sin(fl.x*5200.)*sin(fl.y*5200.);
 if(P<-.5){}
 else if(P<.5){c*=.94+.12*w1;hT+=.00010*wv;hB+=.0012*wn(vec2(th*4.+y*9.,y*7.))*(1.-coat);}
 else if(P<1.5){float a=ar>.5?aAng(vP)*4.2:th*11.;float m=ln(a,.30);c=mix(c*(.92+.12*w1),wE,m);hT+=.00010*wv;hB+=.0005*m;rg=mix(.82,.42,m);}
 else if(P<2.5){float a=ar>.5?t*32.:y*32.;float m=ln(a,.30);c=mix(c*(.88+.18*w1),wE,m);hT+=.00035*abs(sin(fl.x*1500.));}
 else if(P<3.5){float star=1.205-.030*abs(sin(th*2.5+1.5708));if(tr&&y<star){vec2 q=vec2(m1,y)*210.;q.x+=.5*floor(mod(q.y,2.));vec2 f=fract(q)-.5;float s=wh(floor(q)),r=length(f);c=c*.6+vec3(.20,.21,.25)*step(r,.46)*(.35+.9*s);rg=.24;mt=.55*step(r,.46);hF+=step(r,.46)*(.00035+(f.x*(s-.5)+f.y*(wh(floor(q)+7.)-.5))*.0011);float b=abs(fract(th*2.2)-.5)*.0636*2.;hB+=.0012*rnd_(b,.004);if(y>star-.006){c=wC*.5;mt=0.;hB+=.0012;}}else{c*=.86+.22*w1;hT+=.00010*wv;}}
 else if(P<4.5){float n=wn(vP.xy*60.+vP.z*40.);c*=.72+.55*n;rg=.50;hB+=.0010*wn(vec2(th*5.,y*22.));hF+=.00022*wn(fl*900.);if(tr){vec2 q=vec2(th*9.,y*30.);if(y>1.20||y<1.06){float r=length((fract(q)-.5)*vec2(.0156,.0333));if(r<.0040){c=vec3(.36,.34,.32);rg=.26;mt=.92;hB+=.0024*rnd_(r,.0040);}}float s=(abs(th)-.55)*.13;c*=mix(.55,1.,smoothstep(.0,.0012,abs(s)));hB-=.0010*rnd_(s,.0016);hF+=.0004*stitch(abs(s)-.0045,y);}}
 else if(P<5.5){float f=figure(vec2(fl.x,fl.y)*vec2(150.,100.));c*=mix(.93,1.06,f);rg=mix(.52,.47,f);hT+=.00005*sin(fl.x*5000.);if(tr&&coat<.5){/* seams that shape the breast and the waist */float s=x-(.070+.022*smoothstep(1.02,1.30,y));if(vP.z>0.||true){hB-=.0008*rnd_(s,.0014);c*=1.-.25*rnd_(s,.0012);}}}
 else if(P<6.5){float f=figure(vec2(m1,y)*vec2(170.,120.));c*=mix(.90,1.07,f);rg=mix(.52,.46,f);if(tr){float b=abs(fract(th*2.2)-.5)*.0636;hB+=.0017*rnd_(b,.0046);c*=mix(.72,1.,smoothstep(.0,.0012,abs(b-.0050)));hF+=.0004*stitch(b-.0066,y);
   if(vP.z>0.&&x<.024&&y<wT.x-.012){float e=abs(vP.x)/.017,k=abs(e-abs(fract(y/.036)*2.-1.))*.017*.72;c*=.45;hB=0.;if(k<.0019&&e<1.){c=wE;hB+=.0022*rnd_(k,.0019);rg=.42;}float r=length(vec2(x-.0185,(fract(y/.036+.5)-.5)*.036));r=min(r,length(vec2(x-.0185,(fract(y/.036)-.5)*.036)));if(r<.0036){c=vec3(.75,.52,.20);mt=.9;rg=.28;hB+=.0014*rnd_(r-.0026,.0013);}}}}
 else if(P<7.5){c*=.85+.2*w1;hT+=.00010*wv;if(tr&&y>1.055&&y<1.175){vec2 q=vec2(th*70.,y*420.);float n=max(ln(q.x+q.y,.4),ln(q.x-q.y,.4));c=mix(c,vec3(.16,.095,.07),.30)*(.55+.25*n);hF+=.0003*n;float e=abs(fract((y-1.055)/.04)-.5);if(e>.44){c=wC*.8;hB+=.0010;}}}
 else if(P<8.5){float e=lace(vec2(m1,y)*vec2(26.,26.));c=mix(wC*.38,wC*1.5+.020,e);rg=mix(.9,.55,e);hB+=.0008*e;hT+=.0002*sin((m1+y)*3800.)*e;}
 else{c*=.94+.12*w1;hT+=.00012*sin((fl.x+fl.y)*5200.);if(tr){float s=x-(.050+.030*smoothstep(1.02,1.30,y));hB+=.0010*rnd_(s,.0024);hF+=.0004*stitch(abs(s)-.0055,y);}}
 if(tr&&!strap&&coat<.5&&wP.y>.5&&wP.y<1.5&&vP.z>0.){/* the placket and its buttons */float e=abs(x-.015);hB+=.0008*step(x,.015);hF+=.0004*stitch(x-.0125,y);float r=length(vec2(vP.x,(fract(y/.062)-.5)*.062));if(r<.0062){c=mix(wE,vec3(.8,.76,.68),.7)*(r<.0032&&r>.0012?.75:1.);rg=.25;hB+=.0020*rnd_(r,.0064)-.0006*step(r,.003);}}
 diffuseColor.rgb=c;sR=rg;sM=mt;`;
function shellMat(u,fine){const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,metalness:1,envMapIntensity:.8,side:THREE.DoubleSide});m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
    s.vertexShader='attribute float kd,pt,aw;uniform vec4 wL,wB,wP;uniform float wT2;varying vec3 vK,vP;varying float vA;\n'+s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=vec3(position);vK=vec3(abs(kd-1.)<.5,0.,0.);vP=position;vA=aw;{float o=.0030+(wP.z>0.?.0085:0.),y=position.y;
      if(aw>.5){float t=dot(vec3(abs(position.x),position.yz)-vec3(${UA.map(x=>x.toFixed(3))}),vec3(${DD.map(x=>x.toFixed(4))}));o+=wL.y*smoothstep(.02,.16,t)*(1.-.75*smoothstep(wL.x-.05,wL.x,t));}
      else if(y<.86){if(y<wB.z)o+=.0028+.004*smoothstep(wB.z-.03,wB.z,y);else o+=wL.w*smoothstep(.84,.55,y);}
      if(aw<.5&&y>.80)o+=wT2*smoothstep(1.47,1.40,y);transformed+=normal*o;}`);
    s.fragmentShader='varying vec3 vK,vP;float sR,sM;\n'+GL+s.fragmentShader.replace('#include <map_fragment>','{'+SHELL+'}').replace('#include <roughnessmap_fragment>','float roughnessFactor=sR;').replace('#include <metalnessmap_fragment>','float metalnessFactor=sM;')
      .replace('#include <normal_fragment_maps>',fine?'normal=relief(normal,vViewPosition);':'').replace('#include <emissivemap_fragment>','{float f=1.-abs(dot(normalize(vViewPosition),normal));totalEmissiveRadiance+=diffuseColor.rgb*(.05+.30*f*f*f);}')};m.customProgramCacheKey=()=>'olgashell'+fine;return m}

// ===== a skirt: rings strung on a line that runs from the waist along the thighs to the feet. The legs push the cloth out from inside.
// Standing, walking and sitting are one and the same thing here: when she sits, the line goes forward with the thighs
function cloth(u,fine){const m=new THREE.MeshStandardMaterial({color:0xffffff,side:THREE.DoubleSide,roughness:.9,metalness:0,envMapIntensity:.6});m.defines={USE_UV:'',STANDARD:''};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader='attribute vec2 fd;varying vec2 vF;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvF=fd;');
    s.fragmentShader=`varying vec2 vF;uniform vec3 kC,kE;uniform vec4 kA,kB,kP,kQ;float sR,sM;`+TEX+`
// how far a point is from the cut, in metres; a laced one opens at once and is drawn together by cords down to L; e: the distance from the nearest cord
float cutD(float a,float t,vec4 k,float L,inout float e){if(k.y<=0.)return 1.;float d=abs(a-k.x);d=min(d,1.-d);if(t<k.z)return length(vec2(d*vF.y,(k.z-t)*kP.x));float w=L>0.?k.y*sqrt(smoothstep(k.z-.004,k.z+.24,t)):k.y*smoothstep(k.z,1.05,t)+.0004;if(L>0.&&t<L&&d<w)e=min(e,abs(d/w-abs(fract(t*kP.x/.056)*2.-1.))*w*vF.y*.62);return(d-w)*vF.y;}
`+s.fragmentShader.replace('#include <map_fragment>',`{float a=vUv.x,t=vUv.y,m1=a*vF.y,y=t*kP.x,n=wn(vec2(m1*60.,y*40.))*.6+wn(vec2(m1*190.,y*120.))*.4,L=kQ.x,rg=.80,mt=0.;/* a: from -.5 to .5 round her, 0 in front; vF: shade in the folds, how many metres it is round; kP: length, pattern, lace on the hem, pleats; kQ: cords down to, trim, coat opening, wrap */
      float e=9.,d=min(cutD(a,t,kA,L,e),cutD(a,t,kB,L,e)),h=(1.-t)*kP.x;if(kQ.z>0.)d=min(d,(abs(a)-kQ.z)*vF.y);bool cord=d<0.&&e<.0027;
      if(kP.z>.5)h+=-.011+.0055*abs(sin(m1*110.));if(h<0.||d<0.&&!cord)discard;
      vec3 c=kC;float P=kP.y,wv=sin(m1*5200.)*sin(y*5200.);
      if(cord){c=c*1.25+.012;hB+=.0024*rnd_(e,.0027);rg=.45;}
      else if(P>.5&&P<1.5){float m=ln(a*69.1,.30);c=mix(c*(.9+.15*n),kE,m);hB+=.0005*m;hT+=.00010*wv;rg=mix(.82,.42,m);}
      else if(P>1.5&&P<2.5){c=mix(c*(.85+.2*n),kE,ln(y*31.,.30));hT+=.00035*abs(sin(m1*1500.));}
      else if(P>3.5&&P<4.5){c*=.6+.8*wn(vec2(m1*74.,y*60.));rg=.5;hB+=.0010*wn(vec2(m1*30.,y*22.));hF+=.00022*wn(vec2(m1,y)*900.);vec2 q=vec2(m1*56.,h*30.);if(q.y<1.){float r=length((fract(q)-.5)*vec2(.0179,.0333));if(r<.0040){c=vec3(.36,.34,.32);mt=.92;rg=.26;hB+=.0024*rnd_(r,.0040);}}hF+=.0004*stitch(h-.040,m1);}
      else if(P>4.5&&P<5.5){float f=figure(vec2(m1*150.,y*100.));c*=mix(.93,1.06,f)*(.94+.12*wn(vec2(a*16.,t*5.)));rg=mix(.52,.47,f);hT+=.00005*sin(m1*5000.);}
      else if(P>7.5&&P<8.5){float l=lace(vec2(m1,y)*26.);c=mix(kC*.38,kC*1.5+.020,l);rg=mix(.9,.55,l);hB+=.0008*l;hT+=.0002*sin((m1+y)*3800.)*l;}
      else if(P>8.5){c*=.96+.10*n;hT+=.00012*sin((m1+y)*5200.);}
      else{c*=mix(.94,1.10,n);hT+=.00010*wv;}
      if(!cord){
      if(kQ.y>.5&&h<.090){float v=vine(vec2(m1/.084,(h-.046)/.027)),r=max(rnd_(h-.010,.0035),rnd_(h-.082,.0025));float k=max(v,r);if(k>0.){c=mix(c,kE,min(1.,k*2.));mt=.55*min(1.,k*2.);rg=.36;hB+=.0015*k;hT+=.0003*sin((m1+h)*4200.)*v;}}
      if(kQ.y<-.5&&d<.034&&d>.007){float v=vine(vec2(y/.060,(d-.020)/.0125));if(v>0.){c=mix(c,kE,min(1.,v*2.));mt=.55*min(1.,v*2.);rg=.36;hB+=.0013*v;}}
      if(kP.z>.5){float z=min(h,d+.004),l=lace(vec2(m1*34.,h*34.));if(h<.066){c=mix(kC*.72,mix(kC*1.3,vec3(1.),.22),l);hB+=.0010*l;rg=.6;}hB+=.0010*rnd_(h-.068,.0028);}
      else{hB+=.0009*rnd_(h-.005,.0060);hF+=.0004*stitch(h-.0165,m1);if(h<.0115)c*=.80;}
      if(d<.5){hB+=.0015*rnd_(d-.003,.0036);if(d<.0065)c*=.72;hF+=.0004*stitch(d-(L>0.?.0175:.0105),y);
       if(L>0.&&t<L+.01){float r=length(vec2(d-.0115,(fract(y/.028)-.5)*.028));if(r<.0042){c=kE;mt=.85;rg=.28;hB+=.0014*rnd_(r-.0029,.0014);if(r<.0018){c=vec3(.004);mt=0.;}}}}
      hB+=.0012*rnd_(t*kP.x-.006,.0075);hF+=.0004*stitch(y-.0155,m1);}
      c*=mix(.62,1.22,vF.x);diffuseColor.rgb=c*(gl_FrontFacing?1.:.35);sR=rg;sM=mt;}`)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=sR;').replace('#include <metalnessmap_fragment>','float metalnessFactor=sM;')
      .replace('#include <normal_fragment_maps>',fine?'normal=relief(normal,vViewPosition);':'').replace('#include <emissivemap_fragment>','{float f=1.-abs(dot(normalize(vViewPosition),normal));totalEmissiveRadiance+=diffuseColor.rgb*(.06+.34*f*f*f);}')};
  m.customProgramCacheKey=()=>'olgaskirt'+fine;return m}
// the greater of two, without a corner where they meet
const smax=(a,b,k)=>{const h=max(0,k-abs(a-b))/k;return max(a,b)+h*h*k*.25};
// the line a skirt is strung on, smoothed so that it bends and never breaks
const SOFT=[.11,.24,.30,.24,.11];
function makeSkirt(O,{B,SIDE},low,HIP,LEG){const na=low?48:80,nr=low?18:30,W=na+1,g=new THREE.BufferGeometry(),N=W*(nr+1),p=new Float32Array(N*3),uv=new Float32Array(N*2),fd=new Float32Array(N*2),ix=[],{P,Q}=O;
  const TS=[];for(let j=0;j<=nr;j++)TS.push(Math.pow(j/nr,.92));let K_={len:.445,flare:0},grow=0,LEN=.445;const A_=[],fold=[],plait=[];
  for(let i=0;i<=na;i++){const a=(i/na-.5)*2*PI,side=sm((abs(a)-.42)/.35),nf=11;A_.push([sin(a),cos(a)]);fold.push((sin(a*nf+.9*sin(a*2+1)+.4*sin(a*5))*.7+.3*sin(a*(nf+6)+2))*side);plait.push(sin(a*(low?12:20)))}fold[na]=fold[0];plait[na]=plait[0];
  // the form of her own hips (olga.py): a row every 2 cm from the waist down, 36 directions. body: as it is; hang: cloth falls straight down from the widest place
  const nh=HIP[0].length,cub=(L,a)=>{const x=(a/PI*.5+.5)*nh,A=floor(x),f=x-A,q=i=>L[(A+i+nh*2)%nh],a0=q(-1),a1=q(0),a2=q(1),a3=q(2);return a1+.5*f*(a2-a0+f*(2*a0-5*a1+4*a2-a3+f*(3*(a1-a2)+a3-a0)))},body=HIP.map(L=>A_.map((_,i)=>cub(L,(i/na-.5)*2*PI))),hang=body.map(r=>[...r]);for(let j=1;j<hang.length;j++)for(let i=0;i<=na;i++)hang[j][i]=smax(hang[j-1][i],body[j][i],.012);
  const row=(T,y,i)=>{const j=min(T.length-1.001,max(0,y/.02)),J=floor(j);return mix(T[J][i],T[J+1][i],j-J)},LG=LEG.map((r,i)=>LEG[max(2,min(17,i))]),leg=(y,k)=>{const j=min(LG.length-1.001,max(0,y/.05)),J=floor(j);return mix(LG[J][k],LG[J+1][k],j-J)};
  const ruck=(i,t)=>{const a=(i/na-.5)*2*PI;return sin(t*30+1.8*abs(sin(a*.5))*3+.8*sin(a*3))*(.55+.45*sin(a*2+t*5))*(1-.55*t)};
  for(let j=0;j<=nr;j++)for(let i=0;i<=na;i++){const o=j*W+i;uv[o*2]=i/na-.5;uv[o*2+1]=TS[j];if(j<nr&&i<na)ix.push(o,o+W,o+1,o+1,o+W,o+W+1)}
  g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setAttribute('fd',new THREE.BufferAttribute(fd,2));g.setIndex(ix);g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(N*3),3));
  const u={kC:{value:V()},kE:{value:V()},kA:{value:new THREE.Vector4()},kB:{value:new THREE.Vector4()},kP:{value:new THREE.Vector4()},kQ:{value:new THREE.Vector4()}},m=new THREE.Mesh(g,cloth(u,!low));m.frustumCulled=false;m.castShadow=m.receiveShadow=true;m.visible=false;O.g.add(m);
  const lag=TS.map(()=>[0,0]),H0=V(),Hm=V(),K=V(),F=V(),C=V(),T=V(),X=V(),XH=V(),XF=V(),Z=V(),a=V(),b=V(),d=V(),old=V(),up=V(),LK=[V(),V()],E=[0,0,0,0,0,0,0,0];let oy=0,wet=false,tm=0;
  const L1=.10,L2=.41,L3=.49,LL=L1+L2+L3,at=(o,s,h,t,k,f)=>{s*=LL;if(s<L1)return o.lerpVectors(h,t,s/L1);s-=L1;if(s<L2)return o.lerpVectors(t,k,s/L2);return o.lerpVectors(k,f,min(1.02,(s-L2)/L3))};
  // the free form of the cloth at a depth y under the waist
  const free=(y,i,fl,fit)=>{const h=row(hang,y,i),q=mix(h,row(body,min(y,.46),i),fit*sm((y-.14)/.14)*.55);return q*(1-fit*.10*sm((y-.30)/.25))+fl*y/.445};
  return{mesh:m,u,reset(){wet=false},
    // k: how it is sewn; c, e: the dye and the second dye; out: how much wider it is (the coat goes over the dress)
    sew(k,c,e,out=0){m.visible=!!k;if(!k)return;K_=k;LEN=k.len;grow=out;const s=k.slits||[],q=(o,v)=>v?o.set(v[0],v[1],v[2],0):o.set(0,0,0,0),fl=k.flare||0,fit=k.pleat||fl>.02||out?0:1;u.kC.value.copy(c);u.kE.value.copy(e);q(u.kA.value,s[0]);q(u.kB.value,s[1]);u.kP.value.set(LEN,k.pat||0,k.lace?1:0,k.pleat||0);u.kQ.value.set(k.laced||0,k.trim||0,k.open||0,k.wrap||0);
      for(let j=0;j<=nr;j++){let r=0;for(let i=0;i<na;i++)r+=free(TS[j]*LEN,i,fl,fit)+out+.008;r*=2*PI/na;for(let i=0;i<=na;i++){const o=(j*W+i)*2;fd[o]=k.ruck?.5+.5*ruck(i,TS[j]):k.pleat?.5+.42*plait[i]*min(1,TS[j]*3)*min(1,k.pleat+.3):.55+.35*fold[i]*TS[j]*min(1,fl*14+.15);fd[o+1]=r}}g.attributes.fd.needsUpdate=true;wet=false},
    step(dt,seat){if(!m.visible)return;const s=O.g.scale.x,gx=O.g.position.x,gz=O.g.position.z,ry=O.g.rotation.y,cy=cos(ry),sy=sin(ry),fl=K_.flare||0,pl=K_.pleat||0,rk=K_.ruck?1:0,long=sm((LEN-.5)/.3),fit=pl||fl>.02||grow?0:1;tm+=dt;
      // the hem stays behind for a moment when she goes or turns
      if(!wet||hypot(gx-old.x,gz-old.z)>1){wet=true;for(const l of lag)l[0]=l[1]=0}else if(dt>0){const wx=(gx-old.x)/s,wz=(gz-old.z)/s,lx=cy*wx-sy*wz,lz=sy*wx+cy*wz,da=wr(ry-oy);for(let j=0;j<=nr;j++){const l=lag[j],t=TS[j],k=exp(-dt*mix(30,4.2,t)),x=l[0]*cos(da)-l[1]*sin(da),z=l[0]*sin(da)+l[1]*cos(da);l[0]=(x-lx*t)*k;l[1]=(z-lz*t)*k;const q=hypot(l[0],l[1]),mx=(.018+.045*long+.12*max(0,fl))*t;if(q>mx&&q>0){l[0]*=mx/q;l[1]*=mx/q}}}
      old.set(gx,0,gz);oy=ry;
      up.set(0,1,0).applyQuaternion(Q[B.hips]);H0.copy(P[B.hips]).addScaledVector(up,.058);Hm.copy(P[B.thL]).add(P[B.thR]).multiplyScalar(.5);K.copy(P[B.shL]).add(P[B.shR]).multiplyScalar(.5);F.copy(P[B.ftL]).add(P[B.ftR]).multiplyScalar(.5);F.y=min(F.y,.10)-.08;F.z+=.02;XH.set(1,0,0).applyQuaternion(Q[B.hips]);XF.copy(XH);XF.y=0;XF.normalize();
      for(let j=0;j<=nr;j++){const t=TS[j],l=lag[j],yd=t*LEN,yh=min(yd/.445,1);C.set(0,0,0);for(let k=-2;k<3;k++)C.addScaledVector(at(b,max(0,yd+k*.04*sm(yd/.08)),H0,Hm,K,F),SOFT[k+2]);at(a,min(1,t+.12)*LEN,H0,Hm,K,F);at(b,max(0,t-.12)*LEN,H0,Hm,K,F);T.subVectors(a,b).normalize();/* the waistband turns with the hips, the hem hangs level */const wq=1-sm(yd/.16);if(wq>0){T.multiplyScalar(1-wq).addScaledVector(up,-wq).normalize()}X.lerpVectors(XH,XF,sm(yd/.36));X.addScaledVector(T,-X.dot(T)).normalize();Z.crossVectors(T,X).normalize();C.x+=l[0];C.z+=l[1]-.008*(1-yh);
        SIDE.forEach((e,i)=>{b.copy(P[e.ft]);let q=at(LK[i],yd,H0,P[e.th],P[e.sh],b).sub(C);/* where this leg goes through the ring itself */for(let n=0,s=yd;n<3;n++){s=max(0,s-q.dot(T));q=at(LK[i],s,H0,P[e.th],P[e.sh],b).sub(C)}const o=i*4,gp=.0065+.004*sm(yd/.5)+grow*mix(.42,1,sm(yd/.09));E[o]=q.dot(X)+(i?-1:1)*leg(yd,0);E[o+1]=q.dot(Z)+leg(yd,1);E[o+2]=leg(yd,2)+gp;E[o+3]=leg(yd,3)+gp});
        const on=max(sm((yd-.045)/.09),seat*sm(yd/.07)),st=seat*sm(yd/.05),bend_=1-seat*.45,fa=(.010+.22*max(0,fl))*yh*(1-pl)*(fit?.35:1),gw_=grow*mix(.42,1,sm(yd/.09)),ga=gw_+mix(.0042,.0085,sm(yd/.05));
        for(let i=0;i<=na;i++){const [u_,w]=A_[i];let r=free(yd,i,fl*bend_,fit)+ga;if(st>0){const x=.158+fl*.5*yh+grow,z=.098+fl*.4*yh+grow;r=mix(r,x*z/sqrt((z*u_)**2+(x*w)**2),st)}
          if(on>0){const s0=E[0]*u_+E[1]*w+sqrt((E[2]*u_)**2+(E[3]*w)**2),s1=E[4]*u_+E[5]*w+sqrt((E[6]*u_)**2+(E[7]*w)**2),q=smax(s0,s1,.03);r=mix(r,smax(r,q,.022),on);/* seated, the cloth lies on her lap */if(st>0&&w>0)r=mix(r,min(r,q+.004),st*sm(w*3)*sm((yd-.05)/.08))}
          r*=1+fa*fold[i]+pl*.045*plait[i]*min(1,yh*3)+(rk?.013*ruck(i,t):0);if(K_.peplum&&yd<.14)r+=.030*sm(yd/.13);d.copy(C).addScaledVector(X,r*u_).addScaledVector(Z,r*w);const o=(j*W+i)*3;p[o]=d.x;p[o+1]=d.y+.012*max(0,fl)*8*fold[i]*t*t;p[o+2]=d.z}}
      g.attributes.position.needsUpdate=true;g.computeVertexNormals();const n=g.attributes.normal;for(let j=0;j<=nr;j++){const q=j*W,e=q+na;a.set(n.getX(q)+n.getX(e),n.getY(q)+n.getY(e),n.getZ(q)+n.getZ(e)).normalize();n.setXYZ(q,a.x,a.y,a.z);n.setXYZ(e,a.x,a.y,a.z)}}}}
// a girdle: a band that lies on the upper edge of the skirt and turns with the hips; a gold one has a clasp with a stone
function girdle(HIP){const g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.5,envMapIntensity:1.1}),au=new THREE.MeshStandardMaterial({color:0xd8a848,metalness:.92,roughness:.28,envMapIntensity:1.3}),st=new THREE.MeshStandardMaterial({color:0x0a5a3a,roughness:.08,metalness:.1,envMapIntensity:2.2});let me=null;const clasp=new THREE.Group();
  const put=(G,mt,x,y,z)=>{const o=new THREE.Mesh(G,mt);o.position.set(x,y,z);clasp.add(o);return o};put(new THREE.TorusGeometry(.0150,.0022,8,28),au,0,0,.0015).scale.set(1.25,1,1);put(new THREE.SphereGeometry(.0098,16,12),st,0,0,.001).scale.set(1.25,1,.55);for(let i=0;i<10;i++){const a=i*PI/5;put(new THREE.SphereGeometry(.0021,6,5),au,sin(a)*.0225,cos(a)*.0190,.001)}g.add(clasp);
  return{g,m,sew(h,gold){if(me){me.geometry.dispose();g.remove(me)}const n=72,pr=[[-1,.0062],[-.93,.0092],[-.60,.0100],[-.55,.0088],[.55,.0088],[.60,.0100],[.93,.0092],[1,.0062]],p=[],ix=[],nh=HIP[0].length;for(let i=0;i<=n;i++){const a=(i/n-.5)*2*PI,x=(i/n)*nh,A=floor(x),f=sm(x-A);for(const [v,o]of pr){const L=-v*h/.02,r=mix(mix(HIP[0][A%nh],HIP[0][(A+1)%nh],f),mix(HIP[1][A%nh],HIP[1][(A+1)%nh],f),max(-1,min(1,L)))+o-.0014;p.push(sin(a)*r,v*h,cos(a)*r)}}
      const k=pr.length;for(let i=0;i<n;i++)for(let j=0;j<k-1;j++){const o=i*k+j;ix.push(o,o+k,o+1,o+1,o+k,o+k+1)}const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(p,3));G.setIndex(ix);G.computeVertexNormals();me=new THREE.Mesh(G,m);g.add(me);clasp.visible=gold;clasp.position.set(0,0,HIP[0][nh/2]+.0105);clasp.scale.setScalar(max(.8,h/.0135));m.metalness=gold?.85:.05;m.roughness=gold?.34:.6;g.traverse(o=>{o.castShadow=true;o.frustumCulled=false})}}}

// a wide straw hat with a ribbon; a bow on the girdle
const fabric=()=>new THREE.MeshStandardMaterial({color:0xffffff,roughness:.85,side:THREE.DoubleSide,envMapIntensity:.6});
function hat(){const g=new THREE.Group(),m=fabric(),b=fabric(),pts=[];for(const [r,y]of[[.0001,.125],[.050,.122],[.082,.105],[.096,.070],[.102,.020],[.110,.004],[.150,-.002],[.205,-.004],[.250,-.014],[.262,-.022]])pts.push(new THREE.Vector2(r,y));const G=new THREE.LatheGeometry(pts,56),p=G.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),r=hypot(x,z),a=atan2(x,z);if(r>.12)p.setY(i,p.getY(i)+(r-.12)*(.18*sin(a*2+.6)-.10+.06*sin(a*5)));p.setX(i,x*.98);p.setZ(i,z*1.10)}G.computeVertexNormals();g.add(new THREE.Mesh(G,m));const r=new THREE.Mesh(new THREE.CylinderGeometry(.0995,.106,.030,40,1,true),b);r.position.y=.026;r.scale.z=1.10;g.add(r);g.position.set(0,.118,-.018);g.rotation.set(-.12,0,.07);g.traverse(o=>{o.castShadow=true;o.frustumCulled=false});return{g,m,b}}
function bow(){const g=new THREE.Group(),m=fabric();for(const s of[-1,1]){/* a loop: narrow at the knot, full at the end, with creases that run out of the knot */const G=new THREE.SphereGeometry(1,28,18),p=G.attributes.position;for(let i=0;i<p.count;i++){const X=(p.getX(i)+1)/2,Y=p.getY(i),Z=p.getZ(i),h=.0075+.0175*sm(X*1.25),q=Y/max(.05,sqrt(max(0,1-p.getX(i)**2)));p.setXYZ(i,s*(.004+.056*X),h*Y*(X<.5?1.15:1)-.006*X*X,(.006+.009*sin(PI*min(1,X*1.1)))*Z+.0016*sin(q*9)*(1-X*.6)*(Z>0?1:0))}if(s<0){const x=G.index.array;for(let i=0;i<x.length;i+=3){const t=x[i];x[i]=x[i+1];x[i+1]=t}}G.computeVertexNormals();g.add(new THREE.Mesh(G,m));
    const E=new THREE.PlaneGeometry(1,1,6,12),e=E.attributes.position;for(let i=0;i<e.count;i++){const u=e.getX(i),v=.5-e.getY(i);e.setXYZ(i,s*(.006+.030*v)+u*(.012+.020*v),-.006-.135*v-(v>.99?.012*abs(u)*2:0),.004+.004*sin(u*9+v*5)*v+.006*sin(PI*v))}E.computeVertexNormals();g.add(new THREE.Mesh(E,m))}
  const k=new THREE.Mesh(new THREE.SphereGeometry(.0105,14,10),m);k.scale.set(1,1.2,.9);k.position.z=.008;g.add(k);g.traverse(o=>{o.castShadow=true;o.frustumCulled=false});return{g,m}}

// ===== all of it on her. O: the body of lady.js, K: its kit
export function makeClothes(O,L,low,K,u){const {B,J}=L,G=K.GEO,at=G.at,sk=O.meshes[0].skeleton,I=at.skinIndex.array,W=at.skinWeight.array,n=at.position.count,arms=new Set(['uaL','faL','haL','fiL','fjL','tbL','uaR','faR','haR','fiR','fjR','tbR'].map(k=>B[k]));
  if(!at.aw){const aw=new Float32Array(n);for(let i=0;i<n;i++){let s=0;for(let j=0;j<4;j++)if(arms.has(I[i*4+j]))s+=W[i*4+j];aw[i]=s/255}at.aw=new THREE.BufferAttribute(aw,1);for(const m of O.meshes)m.geometry.setAttribute('aw',at.aw)}
  // the skin below the chin and above the soles, without the hands
  const P=at.position.array,kd=at.kd.array,pt=at.pt.array,own=ix=>{const a=ix.array,o=[];for(let i=0;i<a.length;i+=3){let ok=true;for(let j=0;j<3;j++){const v=a[i+j],y=P[v*3+1];if(kd[v]!==1||pt[v]!==0||y>1.545||y>1.50&&P[v*3+2]>.06||y<.045)ok=false}if(ok)o.push(a[i],a[i+1],a[i+2])}return new THREE.BufferAttribute(new Uint16Array(o),1)};
  const lods=G.ix.map(own),shell=(uu)=>{const mt=shellMat(uu,!low);return lods.map((ix,i)=>{const q=new THREE.BufferGeometry();Object.assign(q.attributes,at);q.setIndex(ix);q.boundingSphere=O.meshes[0].geometry.boundingSphere;const m=new THREE.SkinnedMesh(q,mt);m.boundingSphere=q.boundingSphere;m.castShadow=m.receiveShadow=true;m.visible=false;m.bind(sk,new THREE.Matrix4());O.g.add(m);return m})};
  const u2=U(),A=shell(u),C=shell(u2),HIP=K.DATA.hip,skirt=makeSkirt(O,L,low,HIP,K.DATA.leg),tail=makeSkirt(O,L,low,HIP,K.DATA.leg),ht=hat(),bw=bow(),gd=girdle(HIP);O.bones[B.hips].add(gd.g);gd.g.position.set(0,1.0-J[B.hips].y,-.008-J[B.hips].z);O.bones[B.head].add(ht.g);ht.g.position.set(0,1.628+.060-J[B.head].y,.004-.014-J[B.head].z);O.bones[B.hips].add(bw.g);bw.g.position.set(0,1.0-J[B.hips].y,HIP[0][HIP[0].length/2]+.004-J[B.hips].z);ht.g.visible=bw.g.visible=false;
  // the leather of the sister: her shoulder plates, bracers, belt and boots, taken from her own body (lady.json) on the same bones
  let plates=null;const getPlates=()=>{const S=ladyKit;if(plates||!S.GEO)return;const a=S.GEO.at,SI=a.skinIndex.array,SW=a.skinWeight.array,SP=a.position.array,sk_=a.kd.array,keep=new Set(['pauL','pa2L','pauR','pa2R','uaL','uaR','faL','faR','shL','shR','ftL','ftR','toeL','toeR'].map(k=>B[k])),ok=v=>{if(sk_[v]!==0)return false;let b=0,w=0;for(let j=0;j<4;j++)if(SW[v*4+j]>w){w=SW[v*4+j];b=SI[v*4+j]}return keep.has(b)&&(SP[v*3+1]<.385||SP[v*3+1]>.9)||b===B.hips&&SP[v*3+1]>.90&&SP[v*3+1]<1.02&&hypot(SP[v*3],(SP[v*3+2]+.008)*1.35)>.152},f=ix=>{const o=[],x=ix.array;for(let i=0;i<x.length;i+=3)if(ok(x[i])&&ok(x[i+1])&&ok(x[i+2]))o.push(x[i],x[i+1],x[i+2]);return new THREE.BufferAttribute(new Uint16Array(o),1)},mt=S.stuff(S);
    plates=S.GEO.ix.map(ix=>{const q=new THREE.BufferGeometry();Object.assign(q.attributes,a);q.setIndex(f(ix));q.boundingSphere=O.meshes[0].geometry.boundingSphere;const m=new THREE.SkinnedMesh(q,mt);m.boundingSphere=q.boundingSphere;m.castShadow=m.receiveShadow=true;m.visible=false;m.bind(sk,new THREE.Matrix4());O.g.add(m);return m})};
  let look=null,cur={};const v=(o,c)=>o.set(c.r,c.g,c.b),BL=col(INK);
  const wear=l=>{look=l;const D=l.dress?DRESS[l.dress]:{},T=l.dress?D:TOP[l.top],Lw=l.dress?D:SKIRT[l.skirt],t=T.top||{f:1.0,b:1.0,w:.2},c=l.dress?col(dyeOf(l,'dress')):col(dyeOf(l,'top')),c2=l.dress?c:col(dyeOf(l,'skirt')),sh=SHOES[l.shoes],sc=col(dyeOf(l,'shoes')||INK),so=SOCKS[l.socks],gl=GLOVES[l.gloves],ov=OVER[l.over],belt=D.belt;cur=D;
    // the second dye: dark on a light cloth, light on a dark one
    const lum=c.r*.3+c.g*.6+c.b*.1,pat=t.pat||0,e=D.gold||t.trim===3?col('gold'):belt?col(belt[2]):pat===1?BL:pat===2?col('ivory'):pat===6?col(lum>.25?INK:'gold'):col('ivory');if(pat===1&&lum<.06)e.copy(col('ivory'));
    if(D.plates)getPlates();const bare=D.bare&&plates,boots=bare?0:D.bare?.45:sh.boots||0;v(u.wC.value,c);v(u.wD.value,c2);v(u.wE.value,e);v(u.wS.value,sc);
    u.wT.value.set(t.f,t.b,t.w,t.s||0);u.wL.value.set(t.sl||-1,t.puff||0,Lw.leg||.80,Lw.lp||0);u.wB.value.set(0,0,boots,bare?0:sh.ties||0);u.wP.value.set(pat,t.v?1:t.trim||0,0,t.hem||.80);u.wT2.value=t.loose||0;{const k=Lw.skirt,z=k?k.slits?k.laced?9:max(k.slits[0][2]*k.len-.03,0):k.len-.10:0;u.wH.value.z=k&&!k.laced&&z>.02?1.003-z:9}u.wH.value.set(l.head==='crown'?1:0,t.f<1.44?1:0,u.wH.value.z,Lw.skirt&&Lw.skirt.laced?8:Lw.pat||(l.dress&&!Lw.leg?0:Lw.leg&&!Lw.pat?(l.dress?pat:0):0));
    u.wK.value.set(so.k||0,gl.g||9,0,bare?0:1);if(!t.sl)u.wL.value.x=-1;
    paint.wE.value.copy(so.dye?V().set(...col(dyeOf(l,'socks')).toArray()):V());paint.wG.value.copy(gl.dye?V().set(...col(dyeOf(l,'gloves')).toArray()):V());for(const k of['wC','wS','wK','wH','wL','wB','wT','wP'])paint[k].value.copy(u[k].value);
    skirt.sew(Lw.skirt||null,v(V(),c2),v(V(),l.dress&&Lw.skirt&&Lw.skirt.pat===1&&belt?BL.clone().lerp(e,0):e));
    if(ov.len){const oc=col(dyeOf(l,'over'));v(u2.wC.value,oc);v(u2.wD.value,oc);v(u2.wE.value,col('gold'));u2.wT.value.set(1.45,1.475,.045,0);u2.wL.value.set(l.over==='robe'?.47:.50,l.over==='robe'?.022:.030,.80,0);u2.wP.value.set(5,0,ov.open,.80);u2.wB.value.set(0,0,0,0);u2.wH.value.set(0,0,9,0);tail.sew({len:ov.len,flare:.05+(Lw.skirt?max(0,Lw.skirt.flare||0):0),open:.055,trim:l.over==='coat'?1:-1,pat:5},v(V(),oc),v(V(),col('gold')),.024)}else tail.sew(null);
    ht.g.visible=l.head==='hat';if(ht.g.visible){ht.m.color.copy(col(dyeOf(l,'head')));ht.b.color.copy(dyeOf(l,'head')===INK?col('ivory'):BL)}gd.g.visible=!!belt;if(belt){gd.m.color.copy(col(belt[2]));gd.sew(belt[1],belt[2]==='gold')}bw.g.visible=!!(belt&&belt[3]);if(bw.g.visible)bw.m.color.copy(col(belt[2]));};
  const paint=K.paintU;
  return{wear,get look(){return look},reset(){skirt.reset();tail.reset()},step(dt,seat){O.meshes.forEach((m,i)=>{A[i].visible=m.visible;C[i].visible=m.visible&&!!OVER[look.over].len;if(plates)plates[i].visible=m.visible&&!!cur.plates});skirt.step(dt,seat);tail.step(dt,seat)}}}
