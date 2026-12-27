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
 lace:{n:'Кружевное',own:1,dye:INK,skirt:{len:.445,flare:0,slits:[[.085,.030,.62]],lace:1,ruck:1,pat:8}},
 sister:{n:'Как у сестры',plates:1,dye:'brown',top:{f:1.415,b:1.42,w:.075,pat:4},belt:[1.0,.016,INK],skirt:{len:.36,flare:.045,pleat:1,pat:4},boots:.45,bare:1},
 laced:{n:'Со шнуровкой',dye:INK,top:{f:1.515,b:1.515,w:.2},skirt:{len:.80,flare:.012,slits:[[.205,.030,.03],[-.205,.030,.03]],laced:.62,pat:0}},
 oneside:{n:'Шнуровка сбоку',dye:INK,top:{f:1.515,b:1.515,w:.2},skirt:{len:.80,flare:.012,slits:[[-.17,.034,.03]],laced:.42,pat:0}},
 floor:{n:'В пол с разрезами',dye:'green',top:{f:1.37,b:1.36,w:.062,s:.017,pat:5},belt:[1.0,.012,'gold'],skirt:{len:.92,flare:.06,slits:[[.10,.045,.42],[-.10,.045,.42]],pat:5}},
 bow:{n:'В полоску с бантом',dye:'ivory',top:{f:1.425,b:1.41,w:.10,pat:1,sl:.36},belt:[1.0,.020,INK,1],skirt:{len:.43,flare:.0,pat:1}},
 sea:{n:'Морская полоска',dye:'blue',top:{f:1.39,b:1.43,w:.062,pat:2,sl:.115},skirt:{len:.41,flare:-.004,pat:2}},
 corset:{n:'Вечернее с корсажем',dye:INK,top:{f:1.515,b:1.515,w:.2,pat:3,sl:.50,puff:.004},skirt:{len:.42,flare:.075,pleat:1,peplum:1,pat:0}},
 ball:{n:'Бальное',dye:'wine',top:{f:1.355,b:1.35,w:.10,s:.012,pat:6},belt:[1.0,.012,'gold'],skirt:{len:.955,flare:.21,pleat:.6,trim:1,pat:5}},
 beach:{n:'Пляжный костюм',dye:'red',top:{f:1.375,b:1.35,w:.055,s:.014,pat:7},skirt:{len:.56,flare:.03,slits:[[.12,.040,.30]],pat:5,wrap:1}},
 night:{n:'Ночная сорочка',night:1,dye:'ivory',top:{f:1.37,b:1.36,w:.075,s:.007,pat:5,trim:1},skirt:{len:.78,flare:.05,lace:1,pat:5}},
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
const GL=`uniform vec3 wC,wD,wE,wS,wG;uniform vec4 wT,wL,wB,wP,wK,wH;varying float vA;
float wh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float wn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(wh(i),wh(i+vec2(1,0)),f.x),mix(wh(i+vec2(0,1)),wh(i+1.),f.x),f.y);}
float aLen(vec3 p){return dot(vec3(abs(p.x),p.yz)-vec3(${UA}),vec3(${DD.map(x=>x.toFixed(4))}));}
float aAng(vec3 p){vec3 q=vec3(abs(p.x),p.yz)-vec3(${UA});vec3 d=vec3(${DD.map(x=>x.toFixed(4))});q-=d*dot(q,d);return atan(dot(q,vec3(-d.y,d.x,0.)),q.z);}
vec2 legC(float y){return y>.495?mix(vec2(.101,.004),vec2(.090,.0),clamp((y-.495)/.41,0.,1.)):mix(vec2(.107,-.018),vec2(.101,.002),clamp((y-.092)/.403,0.,1.));}
float legA(vec3 p){vec2 c=legC(p.y);return atan((abs(p.x)-c.x)*1.,p.z-c.y);}
float ln(float x,float w){float f=fwidth(x);return 1.-smoothstep(w-f,w+f,abs(fract(x)-.5)*2.);}
`.replace(/vec3\(([-\d.,]+)\)/g,(m,a)=>'vec3('+a.split(',').map(x=>/\./.test(x)?x:x+'.').join(',')+')');
// what is painted on the skin, what of the sculpture is hidden and dyed. wK: stockings (kind), gloves from, is the sewn lace dress on, are the shoes seen; wH: crown, chain
const PAINT=`{int pt=int(vPt+.5);if(pt==1&&wK.z<.5||pt==2&&wK.w<.5||pt==3&&wH.x<.5||pt==4&&wH.y<.5)discard;
if(vK.x>.5&&wK.z>.5&&vA<.5&&vP.y>.985&&vP.y<mix(1.306,1.326,step(0.,vP.z)))discard;
if(pt==1||pt==2){vec3 b=pt==1?vec3(.0225,.0152,.0170):vec3(.0137,.0080,.0097);float l=clamp(dot(qA.rgb,vec3(.33))/dot(b,vec3(.33)),.3,2.2);qA.rgb=(pt==1?wC:wS)*l;}
if(vK.x>.5&&vA<.5&&vP.y<.95&&wK.x>.5){float a=legA(vP),y=vP.y,m=0.;vec3 c=wE;
 if(wK.x<1.5)m=.97;else if(wK.x<2.5){vec2 q=vec2(a*2.6,y*24.);q.x+=.5*floor(mod(q.y,2.));vec2 f=fract(q)-.5;float r=length(f),t=atan(f.y,f.x),pe=.30+.12*cos(t*5.+wh(floor(q))*6.);m=max(smoothstep(pe+.03,pe-.03,r)*(.55+.45*smoothstep(.05,.09,abs(r-.12))),.42+.30*max(ln(a*14.+y*150.,.25),ln(a*14.-y*150.,.25)));}
 else if(wK.x<3.5){float f=1.-abs(dot(normalize(vViewPosition),normalize(vNormal)));m=.50+.42*f*f;}
 else if(wK.x<4.5)m=max(ln(a*3.2+y*42.,.17),ln(a*3.2-y*42.,.17));
 else if(wK.x<5.5)m=max(ln(a/6.2832+y*3.6,.075),ln(a/6.2832-y*3.6,.075));
 else m=max(ln(a*1.27+y*20.,.10),ln(a*1.27-y*20.,.10));
 qA.rgb=mix(qA.rgb,c,m*step(.02,y));vPaint=m;}
if(vK.x>.5&&vA>.5&&aLen(vP)<wL.x-.012)qA.rgb=wC;if(vK.x>.5&&vA<.5&&vP.y<wB.z-.01)qA.rgb=wS*.9;
if(vK.x>.5&&vA>.5&&aLen(vP)>wK.y){qA.rgb=wG*(.85+.3*wn(vP.zy*180.));vPaint=1.;}}
`;
const U=()=>({wC:{value:V()},wD:{value:V()},wE:{value:V()},wS:{value:V()},wG:{value:V()},wT:{value:new THREE.Vector4()},wL:{value:new THREE.Vector4()},wB:{value:new THREE.Vector4()},wP:{value:new THREE.Vector4()},wK:{value:new THREE.Vector4(0,9,1,1)},wH:{value:new THREE.Vector4(1,1,0,0)},wT2:{value:0}});
export const paintOf=u=>s=>{Object.assign(s.uniforms,u);s.vertexShader='attribute float pt,aw;varying float vPt,vA;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvPt=pt;vA=aw;');
  const a='diffuseColor.rgb*=qA.rgb';if(!s.fragmentShader.includes(a))throw Error('paint');s.fragmentShader='varying float vPt;float vPaint=0.;\n'+GL+s.fragmentShader.replace(a,PAINT+a)};
export const uniforms=U;

// the close-fitting things. wT: front, back, from where it climbs, half a strap; wL: sleeve, its fullness, trousers down to, their fullness; wB: belt height, half width, boots up to, ribbons up to;
// wP: pattern, v-cut or trim, is it the outer coat (how wide it is open), hem of the shirt; wH.z: hem of the coat, wH.w: pattern below
const SHELL=`float ar=step(.5,vA),y=vP.y,x=abs(vP.x),t=aLen(vP);vec3 c=wC;float rg=.82,mt=0.,bmp=1.,coat=step(.0001,wP.z);
 float th=atan(vP.x,vP.z+.012);
 if(ar>.5){if(t>wL.x)discard;float cu=smoothstep(wL.x-.030,wL.x-.028,t);if(wL.x>.2)c*=mix(1.,.72,cu);}
 else if(y<.80||y<wP.w&&wL.z<.75){ /* below the trunk */
  bool bo=y<wB.z,ri=y<wB.w;if(coat>.5){if(y<.86)discard;}
  else if(bo){c=wS*(.85+.35*wn(vP.zy*90.));rg=.42;if(y>wB.z-.012)c*=.6;}
  else if(y>=.80||y>wL.z){c=wD;}
  else if(ri){float m=max(ln(legA(vP)/6.2832+y*4.4,.085),ln(legA(vP)/6.2832-y*4.4,.085));if(m<.5&&abs(y-wB.w+.008)>.006)discard;c=wS;}
  else discard;}
 else{ float fr=smoothstep(-.03,.03,vP.z),lim=mix(wT.y,wT.x,fr)+max(0.,x-wT.z)*(wT.w>0.?.55:5.5);
  if(fr>.5&&wP.y>.5&&wP.y<1.5)lim-=.085*max(0.,1.-x/.045);
  bool st=wT.w>0.&&abs(x-.088)<wT.w&&y>1.25;
  if(y>lim&&!st)discard;if(vK.x<.5)discard;
  if(y>lim-.006&&!st||st&&abs(abs(x-.088)-wT.w)<.002)c*=.62;
  if(wP.y>1.5&&y>lim-.024&&!st){float e=length(fract(vec2(th*26.,(y-lim)*90.))-.5);c*=mix(.7,1.35,smoothstep(.2,.3,e));}
  if(y<1.0&&wP.w<.9)c=wD;
  if(coat>.5&&vP.z>0.&&x<wP.z*(.35+.65*smoothstep(1.5,1.2,y)))discard;
  if(coat>.5&&vP.z>0.&&x<wP.z*(.35+.65*smoothstep(1.5,1.2,y))+.016)c=mix(c,wE,.85);}
 float P=wP.x;bool tr=ar<.5&&y>1.0;if(ar<.5&&y<=.80||y<1.0&&wL.z<.75&&ar<.5&&y>wB.z)P=y>wB.z?wH.w:0.;
 float w1=wn(vP.xy*vec2(420.,300.)+vP.z*200.);
 if(P<.5){c*=.95+.10*w1;}
 else if(P<1.5){float a=ar>.5?aAng(vP)*4.2:th*11.;float m=ln(a,.30);c=mix(c*(.92+.12*w1),wE,m);}
 else if(P<2.5){float a=ar>.5?t*32.:y*32.;float m=ln(a,.30);c=mix(c*(.88+.18*w1),wE,m);}
 else if(P<3.5){float star=1.205-.030*abs(sin(th*2.5+1.5708));if(tr&&y<star){vec2 q=vP.xy*vec2(260.,260.)+vP.z*140.;float s=wh(floor(q));c=c*.7+vec3(.16,.17,.20)*step(.62,s)*(.25+s);rg=.45;mt=.1;if(y>star-.006)c*=.5;}else c*=.86+.22*w1;}
 else if(P<4.5){c*=.72+.55*wn(vP.xy*60.+vP.z*40.);rg=.55;vec2 q=vec2(th*9.,y*30.);if(tr&&(y>1.20||y<1.06)){float r=length((fract(q)-.5)*vec2(1.,.95));if(r<.17){c=vec3(.32,.31,.30)*(1.3-r*4.);rg=.3;mt=.9;}}if(tr)c*=mix(.55,1.,smoothstep(.0,.004,abs(abs(th)-.55)*.12));}
 else if(P<5.5){float f=wn(vec2(th*3.,y*9.)+vP.xz*4.);c*=.84+.34*f;rg=.52;}
 else if(P<6.5){c*=.85+.2*w1;if(tr){float b=abs(fract(th*2.2)-.5);c*=mix(.62,1.,smoothstep(.02,.06,b));if(vP.z>0.&&x<.016&&y<wT.x-.01){float m=max(ln(y*30.+vP.x*24.,.14),ln(y*30.-vP.x*24.,.14));c=mix(c*.45,wE,m);}}rg=.5;}
 else{c*=.85+.2*w1;if(tr&&y>1.055&&y<1.175){vec2 q=vec2(th*70.,y*420.);c=mix(c*1.0,vec3(.16,.095,.07),.30)*(.75+.5*max(ln(q.x+q.y,.4),ln(q.x-q.y,.4))*.5);if(abs(fract((y-1.055)/.04)-.5)>.44)c=wC*.8;}}
 if(ar<.5&&wB.y>0.&&abs(y-wB.x)<wB.y){c=wE*(.8+.3*w1);rg=.4;mt=wB.y<.014?.7:0.;if(abs(y-wB.x)>wB.y-.002)c*=.5;}
 diffuseColor.rgb=c;sR=rg;sM=mt;`;
function shellMat(u){const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,metalness:1,envMapIntensity:.8,side:THREE.DoubleSide});m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
    s.vertexShader='attribute float kd,pt,aw;uniform vec4 wL,wB,wP;uniform float wT2;varying vec3 vK,vP;varying float vA;\n'+s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=vec3(position);vK=vec3(abs(kd-1.)<.5,0.,0.);vP=position;vA=aw;{float o=.0030+(wP.z>0.?.0085:0.),y=position.y;
      if(aw>.5){float t=dot(vec3(abs(position.x),position.yz)-vec3(${UA.map(x=>x.toFixed(3))}),vec3(${DD.map(x=>x.toFixed(4))}));o+=wL.y*smoothstep(.02,.16,t)*(1.-.75*smoothstep(wL.x-.05,wL.x,t));}
      else if(y<.86){if(y<wB.z)o+=.0028+.004*smoothstep(wB.z-.03,wB.z,y);else o+=wL.w*smoothstep(.84,.55,y);}
      if(aw<.5&&y>.80)o+=wT2*smoothstep(1.47,1.40,y);if(aw<.5&&abs(y-wB.x)<wB.y&&wB.y>0.)o+=.0035;transformed+=normal*o;}`);
    s.fragmentShader='varying vec3 vK,vP;float sR,sM;\n'+GL+s.fragmentShader.replace('#include <map_fragment>','{'+SHELL+'}').replace('#include <roughnessmap_fragment>','float roughnessFactor=sR;').replace('#include <metalnessmap_fragment>','float metalnessFactor=sM;')
      .replace('#include <emissivemap_fragment>','{float f=1.-abs(dot(normalize(vViewPosition),normal));totalEmissiveRadiance+=diffuseColor.rgb*(.12+.5*f*f*f);}')};m.customProgramCacheKey=()=>'olgashell';return m}

// ===== a skirt: rings strung on a line that runs from the waist along the thighs to the feet. The legs push the cloth out from inside.
// Standing, walking and sitting are one and the same thing here: when she sits, the line goes forward with the thighs
function cloth(u){const m=new THREE.MeshStandardMaterial({color:0xffffff,side:THREE.DoubleSide,roughness:.9,metalness:0,envMapIntensity:.6});m.defines={USE_UV:'',STANDARD:''};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader='attribute float fd;varying float vF;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvF=fd;');
    s.fragmentShader=`varying float vF;uniform vec3 kC,kE;uniform vec4 kA,kB,kP,kQ;float sR,sM;float qh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float qn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(qh(i),qh(i+vec2(1,0)),f.x),mix(qh(i+vec2(0,1)),qh(i+1.),f.x),f.y);}
float ln(float x,float w){float f=fwidth(x);return 1.-smoothstep(w-f,w+f,abs(fract(x)-.5)*2.);}
// how far a point is from the cut; between the edges, higher than L, cords are drawn crosswise
float cutD(float a,float t,vec4 k,float L,inout float cord){if(k.y<=0.)return 1.;float d=abs(a-k.x);d=min(d,1.-d);float w=L>0.?k.y:k.y*smoothstep(k.z,1.05,t)+.0004;if(t<k.z)return 1.;if(L>0.&&t<L&&d<w){float u=(a-k.x)/w,v=t*kP.x*13.;if(abs(abs(u)-abs(fract(v)*2.-1.))<.17)cord=1.;}return d-w;}
`+s.fragmentShader.replace('#include <map_fragment>',`{float a=vUv.x,t=vUv.y,n=qn(vec2(a*60.,t*18.))*.6+qn(vec2(a*190.,t*60.))*.4,L=kP.x,rg=.80,mt=0.;/* a: from -.5 to .5 round her, 0 in front; kP: length, pattern, lace on the hem, pleats; kQ: cords down to, gold trim, coat opening, wrap */
      float cord=0.,d=min(cutD(a,t,kA,kQ.x,cord),cutD(a,t,kB,kQ.x,cord)),h=(1.-t)*L/.445;if(kQ.z>0.)d=min(d,abs(a)-kQ.z);
      if(kP.z>.5)h+=-.012+.005*abs(sin(a*188.));if(h<0.||d<0.&&cord<.5)discard;
      vec3 c=kC;float P=kP.y;
      if(cord>.5)c*=1.4;
      else if(P>.5&&P<1.5)c=mix(c*(.9+.15*n),kE,ln(a*69.1,.30));
      else if(P>1.5&&P<2.5)c=mix(c*(.85+.2*n),kE,ln(t*L*31.,.30));
      else if(P>3.5&&P<4.5){c*=.6+.8*qn(vec2(a*70.,t*L*60.));rg=.55;vec2 q=vec2(a*56.,(1.-t)*L*30.);if(q.y<1.){float r=length(fract(q)-.5);if(r<.2){c=vec3(.32,.31,.30)*(1.3-r*4.);mt=.9;rg=.3;}}}
      else if(P>4.5&&P<5.5){c*=.86+.26*qn(vec2(a*16.,t*5.));rg=.52;}
      else c*=kP.z>.5||P>7.?mix(.82,1.32,n):mix(.96,1.12,n);
      if(kQ.y>.5&&h<.09){float k=step(.012,h)*step(h,.022)+step(.06,h)*step(h,.07);vec2 q=vec2(a*72.,h*30.);float r=length(fract(q)-.5);c=mix(c,kE,max(k,step(.025,h)*step(h,.055)*step(r,.26)));if(k>.5)mt=.7;}
      if(kP.z>.5){float lace=max(1.-smoothstep(.060,.064,h),kA.y>0.&&t>kA.z&&P>7.5?1.-smoothstep(.0095,.0110,d):0.);
       if(lace>.5){vec2 q=vec2(a*60.,h*34.);float e=smoothstep(.16,.24,length(fract(q)-.5));if(h<.052&&h>.012)c*=mix(1.7,.55,e);else c*=.6;}}
      else if(d<.0045||h<.012)c*=.7;
      vec2 z=vec2(a*560.,t*L*494.);float k=1.-smoothstep(.25,.7,max(fwidth(z.x),fwidth(z.y)));if(rg>.6)c*=mix(1.,.76+.48*(sin(z.x*6.2832)*.5+.5)*(sin(z.y*6.2832)*.5+.5),.7*k);
      c*=mix(.62,1.22,vF);diffuseColor.rgb=c*(gl_FrontFacing?1.:.35);sR=rg;sM=mt;}`)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=sR;').replace('#include <metalnessmap_fragment>','float metalnessFactor=sM;')
      .replace('#include <emissivemap_fragment>','{float f=1.-abs(dot(normalize(vViewPosition),normal));totalEmissiveRadiance+=diffuseColor.rgb*(.13+.7*f*f*f);}')};
  m.customProgramCacheKey=()=>'olgaskirt';return m}
function makeSkirt(O,{B,SIDE},low){const na=low?48:72,nr=low?18:28,W=na+1,g=new THREE.BufferGeometry(),N=W*(nr+1),p=new Float32Array(N*3),uv=new Float32Array(N*2),fd=new Float32Array(N),ix=[],{P,Q}=O;
  const TS=[];for(let j=0;j<=nr;j++)TS.push(Math.pow(j/nr,.92));let K_={len:.445,flare:0},grow=0,LEN=.445;const A_=[],fold=[],plait=[];
  for(let i=0;i<=na;i++){const a=(i/na-.5)*2*PI,side=sm((abs(a)-.42)/.35),nf=11;A_.push([sin(a),cos(a)]);fold.push((sin(a*nf+.9*sin(a*2+1)+.4*sin(a*5))*.7+.3*sin(a*(nf+6)+2))*side);plait.push(sin(a*(low?12:18)))}fold[na]=fold[0];plait[na]=plait[0];
  const ruck=(i,t)=>{const a=(i/na-.5)*2*PI;return sin(t*30+1.8*abs(sin(a*.5))*3+.8*sin(a*3))*(.55+.45*sin(a*2+t*5))*(1-.55*t)};
  for(let j=0;j<=nr;j++)for(let i=0;i<=na;i++){const o=j*W+i;uv[o*2]=i/na-.5;uv[o*2+1]=TS[j];if(j<nr&&i<na)ix.push(o,o+W,o+1,o+1,o+W,o+W+1)}
  g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setAttribute('fd',new THREE.BufferAttribute(fd,1));g.setIndex(ix);g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(N*3),3));
  const u={kC:{value:V()},kE:{value:V()},kA:{value:new THREE.Vector4()},kB:{value:new THREE.Vector4()},kP:{value:new THREE.Vector4()},kQ:{value:new THREE.Vector4()}},m=new THREE.Mesh(g,cloth(u));m.frustumCulled=false;m.castShadow=m.receiveShadow=true;m.visible=false;O.g.add(m);
  const lag=TS.map(()=>[0,0]),H0=V(),Hm=V(),K=V(),F=V(),C=V(),T=V(),X=V(),Z=V(),a=V(),b=V(),d=V(),old=V(),up=V(),LK=[V(),V()];let oy=0,wet=false;
  const L1=.10,L2=.41,L3=.49,LL=L1+L2+L3,at=(o,s,h,t,k,f)=>{s*=LL;if(s<L1)return o.lerpVectors(h,t,s/L1);s-=L1;if(s<L2)return o.lerpVectors(t,k,s/L2);return o.lerpVectors(k,f,min(1.02,(s-L2)/L3))};
  return{mesh:m,u,reset(){wet=false},
    // k: how it is sewn; c, e: the dye and the second dye; out: how much wider it is (the coat goes over the dress)
    sew(k,c,e,out=0){m.visible=!!k;if(!k)return;K_=k;LEN=k.len;grow=out;const s=k.slits||[],q=(o,v)=>v?o.set(v[0],v[1],v[2],0):o.set(0,0,0,0);u.kC.value.copy(c);u.kE.value.copy(e);q(u.kA.value,s[0]);q(u.kB.value,s[1]);u.kP.value.set(LEN,k.pat||0,k.lace?1:0,k.pleat||0);u.kQ.value.set(k.laced||0,k.trim?1:0,k.open||0,k.wrap||0);
      for(let j=0;j<=nr;j++)for(let i=0;i<=na;i++)fd[j*W+i]=k.ruck?.5+.5*ruck(i,TS[j]):k.pleat?.5+.42*plait[i]*min(1,TS[j]*3)*min(1,k.pleat+.3):.55+.35*fold[i]*TS[j];g.attributes.fd.needsUpdate=true;wet=false},
    step(dt,seat){if(!m.visible)return;const s=O.g.scale.x,gx=O.g.position.x,gz=O.g.position.z,ry=O.g.rotation.y,cy=cos(ry),sy=sin(ry),fl=K_.flare||0,pl=K_.pleat||0,rk=K_.ruck?1:0,long=sm((LEN-.5)/.3);
      // the hem stays behind for a moment when she goes or turns
      if(!wet||hypot(gx-old.x,gz-old.z)>1){wet=true;for(const l of lag)l[0]=l[1]=0}else if(dt>0){const wx=(gx-old.x)/s,wz=(gz-old.z)/s,lx=cy*wx-sy*wz,lz=sy*wx+cy*wz,da=wr(ry-oy);for(let j=0;j<=nr;j++){const l=lag[j],t=TS[j],k=exp(-dt*mix(30,4.2,t)),x=l[0]*cos(da)-l[1]*sin(da),z=l[0]*sin(da)+l[1]*cos(da);l[0]=(x-lx*t)*k;l[1]=(z-lz*t)*k;const q=hypot(l[0],l[1]),mx=(.022+.05*long+.10*max(0,fl))*t;if(q>mx&&q>0){l[0]*=mx/q;l[1]*=mx/q}}}
      old.set(gx,0,gz);oy=ry;
      up.set(0,1,0).applyQuaternion(Q[B.hips]);H0.copy(P[B.hips]).addScaledVector(up,.058);Hm.copy(P[B.thL]).add(P[B.thR]).multiplyScalar(.5);K.copy(P[B.shL]).add(P[B.shR]).multiplyScalar(.5);F.copy(P[B.ftL]).add(P[B.ftR]).multiplyScalar(.5);F.y=min(F.y,.10)-.08;F.z+=.02;X.set(1,0,0).applyQuaternion(Q[B.hips]);X.y=0;X.normalize();
      for(let j=0;j<=nr;j++){const t=TS[j],l=lag[j],y=t*LEN/.445/*the same place on the leg for every length*/,yh=min(y,1);at(C,t*LEN,H0,Hm,K,F);at(a,min(1,t+.12)*LEN,H0,Hm,K,F);at(b,max(0,t-.12)*LEN,H0,Hm,K,F);T.subVectors(a,b).normalize();Z.crossVectors(T,X).normalize();C.x+=l[0];C.z+=l[1]-.008*(1-yh);
        SIDE.forEach((e,i)=>{b.copy(P[e.ft]);b.y=min(b.y,.05);at(LK[i],t*LEN,H0,P[e.th],P[e.sh],b).sub(C)});
        const q=yh,st=sm(q*3)*seat,w1=sm((y-.0)/.10),in_=mix(rk?1:.90,1,w1)+0,fk=fl*(y<1?y:1+(y-1)*1)*(1-.45*seat),dn=y>1?(y-1)*-.004:0,rx=(.146+.040*(rk?1:.72)*sin(PI*min(1,q*1.25))*(1-.3*q)*(1-.35*st)+.006*q)*in_+fk+dn+grow,rz=(.112+.030*sin(PI*min(1,q*1.2))*(1-st))*(1-.16*st)*in_+fk*.92+dn+grow,rl=mix(.092,.070,q)+.010-.012*sm((y-1)*2)+grow,on=sm(q*6);
        const x0=LK[0].dot(X),z0=LK[0].dot(Z),x1=LK[1].dot(X),z1=LK[1].dot(Z),fa=(.012+.25*max(0,fl))*yh*(1-pl);
        for(let i=0;i<=na;i++){const [u_,w]=A_[i];let r=rx*rz/sqrt((rz*u_)**2+(rx*w)**2);if(w<0)r+=.020*sin(PI*min(1,q*1.5))*w*w*(1-seat);const sup=max(x0*u_+z0*w,x1*u_+z1*w)+rl;if(sup>0&&on>0){const v=Math.pow(Math.pow(r,7)+Math.pow(sup,7),1/7);r=mix(r,v,on)}
          r*=1+fa*fold[i]+pl*.055*plait[i]*min(1,q*3)+(rk?.016*ruck(i,t):0);if(K_.peplum&&y<.32)r+=.030*sm(y/.30);d.copy(C).addScaledVector(X,r*u_).addScaledVector(Z,r*w);const o=(j*W+i)*3;p[o]=d.x;p[o+1]=d.y;p[o+2]=d.z}}
      g.attributes.position.needsUpdate=true;g.computeVertexNormals();const n=g.attributes.normal;for(let j=0;j<=nr;j++){const q=j*W,e=q+na;a.set(n.getX(q)+n.getX(e),n.getY(q)+n.getY(e),n.getZ(q)+n.getZ(e)).normalize();n.setXYZ(q,a.x,a.y,a.z);n.setXYZ(e,a.x,a.y,a.z)}}}}

// a wide straw hat with a ribbon; a bow on the girdle
const fabric=()=>new THREE.MeshStandardMaterial({color:0xffffff,roughness:.85,side:THREE.DoubleSide,envMapIntensity:.6});
function hat(){const g=new THREE.Group(),m=fabric(),b=fabric(),pts=[];for(const [r,y]of[[.0001,.125],[.050,.122],[.082,.105],[.096,.070],[.102,.020],[.110,.004],[.150,-.002],[.205,-.004],[.250,-.014],[.262,-.022]])pts.push(new THREE.Vector2(r,y));const G=new THREE.LatheGeometry(pts,56),p=G.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),r=hypot(x,z),a=atan2(x,z);if(r>.12)p.setY(i,p.getY(i)+(r-.12)*(.18*sin(a*2+.6)-.10+.06*sin(a*5)));p.setX(i,x*.98);p.setZ(i,z*1.10)}G.computeVertexNormals();g.add(new THREE.Mesh(G,m));const r=new THREE.Mesh(new THREE.CylinderGeometry(.0995,.106,.030,40,1,true),b);r.position.y=.026;r.scale.z=1.10;g.add(r);g.position.set(0,.118,-.018);g.rotation.set(-.12,0,.07);g.traverse(o=>{o.castShadow=true;o.frustumCulled=false});return{g,m,b}}
function bow(){const g=new THREE.Group(),m=fabric();for(const s of[-1,1]){const l=new THREE.Mesh(new THREE.TorusGeometry(.026,.011,8,18),m);l.scale.set(1.45,.95,1.3);l.position.set(s*.040,.004,.006);l.rotation.z=s*.12;const e=new THREE.Mesh(new THREE.BoxGeometry(.026,.13,.004,1,6,1),m);e.position.set(s*.022,-.066,.004);e.rotation.z=s*.17;g.add(l,e)}const k=new THREE.Mesh(new THREE.SphereGeometry(.016,12,9),m);k.scale.set(1,1.15,.8);k.position.z=.012;g.add(k);g.traverse(o=>{o.castShadow=true;o.frustumCulled=false});return{g,m}}

// ===== all of it on her. O: the body of lady.js, K: its kit
export function makeClothes(O,L,low,K,u){const {B,J}=L,G=K.GEO,at=G.at,sk=O.meshes[0].skeleton,I=at.skinIndex.array,W=at.skinWeight.array,n=at.position.count,arms=new Set(['uaL','faL','haL','fiL','fjL','tbL','uaR','faR','haR','fiR','fjR','tbR'].map(k=>B[k]));
  if(!at.aw){const aw=new Float32Array(n);for(let i=0;i<n;i++){let s=0;for(let j=0;j<4;j++)if(arms.has(I[i*4+j]))s+=W[i*4+j];aw[i]=s/255}at.aw=new THREE.BufferAttribute(aw,1);for(const m of O.meshes)m.geometry.setAttribute('aw',at.aw)}
  // the skin below the chin and above the soles, without the hands
  const P=at.position.array,kd=at.kd.array,pt=at.pt.array,own=ix=>{const a=ix.array,o=[];for(let i=0;i<a.length;i+=3){let ok=true;for(let j=0;j<3;j++){const v=a[i+j],y=P[v*3+1];if(kd[v]!==1||pt[v]!==0||y>1.545||y>1.50&&P[v*3+2]>.06||y<.045)ok=false}if(ok)o.push(a[i],a[i+1],a[i+2])}return new THREE.BufferAttribute(new Uint16Array(o),1)};
  const lods=G.ix.map(own),shell=(uu)=>{const mt=shellMat(uu);return lods.map((ix,i)=>{const q=new THREE.BufferGeometry();Object.assign(q.attributes,at);q.setIndex(ix);q.boundingSphere=O.meshes[0].geometry.boundingSphere;const m=new THREE.SkinnedMesh(q,mt);m.boundingSphere=q.boundingSphere;m.castShadow=m.receiveShadow=true;m.visible=false;m.bind(sk,new THREE.Matrix4());O.g.add(m);return m})};
  const u2=U(),A=shell(u),C=shell(u2),skirt=makeSkirt(O,L,low),tail=makeSkirt(O,L,low),ht=hat(),bw=bow();O.bones[B.head].add(ht.g);ht.g.position.set(0,1.628+.060-J[B.head].y,.004-.014-J[B.head].z);O.bones[B.hips].add(bw.g);bw.g.position.set(0,1.0-J[B.hips].y,.112-J[B.hips].z);ht.g.visible=bw.g.visible=false;
  // the leather of the sister: her shoulder plates, bracers, belt and boots, taken from her own body (lady.json) on the same bones
  let plates=null;const getPlates=()=>{const S=ladyKit;if(plates||!S.GEO)return;const a=S.GEO.at,SI=a.skinIndex.array,SW=a.skinWeight.array,SP=a.position.array,sk_=a.kd.array,keep=new Set(['pauL','pa2L','pauR','pa2R','uaL','uaR','faL','faR','shL','shR','ftL','ftR','toeL','toeR'].map(k=>B[k])),ok=v=>{if(sk_[v]!==0)return false;let b=0,w=0;for(let j=0;j<4;j++)if(SW[v*4+j]>w){w=SW[v*4+j];b=SI[v*4+j]}return keep.has(b)&&(SP[v*3+1]<.46||SP[v*3+1]>.9)||b===B.hips&&SP[v*3+1]>.90&&SP[v*3+1]<1.02&&hypot(SP[v*3],(SP[v*3+2]+.008)*1.35)>.152},f=ix=>{const o=[],x=ix.array;for(let i=0;i<x.length;i+=3)if(ok(x[i])&&ok(x[i+1])&&ok(x[i+2]))o.push(x[i],x[i+1],x[i+2]);return new THREE.BufferAttribute(new Uint16Array(o),1)},mt=S.stuff(S);
    plates=S.GEO.ix.map(ix=>{const q=new THREE.BufferGeometry();Object.assign(q.attributes,a);q.setIndex(f(ix));q.boundingSphere=O.meshes[0].geometry.boundingSphere;const m=new THREE.SkinnedMesh(q,mt);m.boundingSphere=q.boundingSphere;m.castShadow=m.receiveShadow=true;m.visible=false;m.bind(sk,new THREE.Matrix4());O.g.add(m);return m})};
  let look=null,cur={};const v=(o,c)=>o.set(c.r,c.g,c.b),BL=col(INK);
  const wear=l=>{look=l;const D=l.dress?DRESS[l.dress]:{},T=l.dress?D:TOP[l.top],Lw=l.dress?D:SKIRT[l.skirt],t=T.top||{f:1.0,b:1.0,w:.2},c=l.dress?col(dyeOf(l,'dress')):col(dyeOf(l,'top')),c2=l.dress?c:col(dyeOf(l,'skirt')),sh=SHOES[l.shoes],sc=col(dyeOf(l,'shoes')||INK),so=SOCKS[l.socks],gl=GLOVES[l.gloves],ov=OVER[l.over],belt=D.belt;cur=D;
    // the second dye: dark on a light cloth, light on a dark one
    const lum=c.r*.3+c.g*.6+c.b*.1,pat=t.pat||0,e=belt?col(belt[2]):pat===1?BL:pat===2?col('ivory'):pat===6?col(lum>.25?INK:'gold'):col('ivory');if(pat===1&&lum<.06)e.copy(col('ivory'));
    const boots=D.bare?0:sh.boots||0;v(u.wC.value,c);v(u.wD.value,c2);v(u.wE.value,e);v(u.wS.value,sc);
    u.wT.value.set(t.f,t.b,t.w,t.s||0);u.wL.value.set(t.sl||-1,t.puff||0,Lw.leg||.80,Lw.lp||0);u.wB.value.set(belt?belt[0]:0,belt?belt[1]:0,boots,D.bare?0:sh.ties||0);u.wP.value.set(pat,t.v?1:t.trim?2:0,0,t.hem||.80);u.wT2.value=t.loose||0;u.wH.value.set(l.head==='crown'?1:0,t.f<1.44||D.own?1:0,0,Lw.pat||(l.dress&&!Lw.leg?0:Lw.leg&&!Lw.pat?(l.dress?pat:0):0));
    u.wK.value.set(so.k||0,gl.g||9,D.own?1:0,D.bare?0:1);if(!t.sl)u.wL.value.x=-1;
    paint.wE.value.copy(so.dye?V().set(...col(dyeOf(l,'socks')).toArray()):V());paint.wG.value.copy(gl.dye?V().set(...col(dyeOf(l,'gloves')).toArray()):V());for(const k of['wC','wS','wK','wH','wL','wB'])paint[k].value.copy(u[k].value);
    skirt.sew(Lw.skirt||null,v(V(),c2),v(V(),l.dress&&Lw.skirt&&Lw.skirt.pat===1&&belt?BL.clone().lerp(e,0):e));
    if(ov.len){const oc=col(dyeOf(l,'over'));v(u2.wC.value,oc);v(u2.wD.value,oc);v(u2.wE.value,col('gold'));u2.wT.value.set(1.45,1.475,.045,0);u2.wL.value.set(l.over==='robe'?.47:.50,l.over==='robe'?.022:.030,.80,0);u2.wP.value.set(5,0,ov.open,.80);u2.wB.value.set(0,0,0,0);tail.sew({len:ov.len,flare:.05+(Lw.skirt?max(0,Lw.skirt.flare||0):0),open:.055,trim:l.over==='coat'?1:0,pat:5},v(V(),oc),v(V(),col('gold')),.024)}else tail.sew(null);
    ht.g.visible=l.head==='hat';if(ht.g.visible){ht.m.color.copy(col(dyeOf(l,'head')));ht.b.color.copy(dyeOf(l,'head')===INK?col('ivory'):BL)}bw.g.visible=!!(belt&&belt[3]);if(bw.g.visible)bw.m.color.copy(col(belt[2]));if(D.plates)getPlates()};
  const paint=K.paintU;
  return{wear,get look(){return look},reset(){skirt.reset();tail.reset()},step(dt,seat){O.meshes.forEach((m,i)=>{A[i].visible=m.visible;C[i].visible=m.visible&&!!OVER[look.over].len;if(plates)plates[i].visible=m.visible&&!!cur.plates});skirt.step(dt,seat);tail.step(dt,seat)}}}
