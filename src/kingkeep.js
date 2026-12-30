// ===== the castle of the king in the campaign: the same castle, in the same measure, that he holds in «Защита замка».
// Its walls, its stone floor and everything in the yard are the very same things: the yard itself is moved here while he walks the island and
// goes back for a battle. Only the forge is the campaign's own; it stands in the yard, also while the castle is under attack
import * as THREE from 'three';
import {YD,ROT,toW,PROPS,yard,yardFloor,buildPart,buildTower} from './world.js';
// from the first day: a stone keep with its catapults and a low wall round the yard. What is built in the raids only adds to it
export const FIRST={wall:1,corner:1,hq:2},PLACES=[...[0,1,2,3].flatMap(s=>[['gate',0],['wall',14.05],['wall',-14.05]].map(([t,u])=>({t,s,u}))),...[[1,1],[-1,1],[-1,-1],[1,-1]].map(([x,z])=>({t:'corner',x:x*(YD+.6),z:z*(YD+.6)})),{t:'hq'}];
export const least=i=>PLACES[i].t==='hq'?FIRST.hq:PLACES[i].t==='corner'?FIRST.corner:FIRST.wall,levels=L=>PLACES.map((e,i)=>Math.max(least(i),L&&L[i]||0));
// the forge: between the gate and the training ground, clear of the bowls, the banners and the steps
export const FORGEAT=[10.4,18.6],FORGET=-.75;const spot={x:FORGEAT[0]+.6,z:FORGEAT[1]-1.1,r:-9};PROPS.push(spot);
export const forgeStands=on=>{spot.r=on?2.1:-9};
// things of the yard that stop a man on the island, as they do in the battle
export function yardPush(p,r){let hit=false;for(const q of PROPS){const R=q.r+r;if(q.r<=0)continue;const dx=p.x-q.x,dz=p.z-q.z,d=Math.hypot(dx,dz);if(d<R&&d>.001){p.x=q.x+dx/d*R;p.z=q.z+dz/d*R;hit=true}}return hit}
// P: Places of the island, p: the place, atmo: the air of the island for a material, y: the height of the yard
export function kingCastle(P,p,atmo,y){const X=-p.e,Z=p.n,g=new THREE.Group(),SL=[],guns=new THREE.Group();g.name='isleCastle';yardFloor(g,[],true);g.add(guns);
 g.traverse(m=>{if(m.isMesh){m.material=m.material.clone();atmo(m.material)}});
 const box=(e,x,z,a,b)=>{P.wall(X+x,Z+z,a,b);const q=P.box[P.box.length-1];q.k=[a,b];e.box.push(q)},post=(e,x,z,r)=>{P.post(X+x,Z+z,r);const q=P.fl.solid[P.fl.solid.length-1];q.k=r;e.box.push(q)};
 for(const l of PLACES){const e={...l,lv:0,q:null,box:[],r:0};if(l.t==='gate'||l.t==='wall'){[e.x,e.z]=toW(l.s,l.u,YD);e.r=ROT[l.s];if(l.t==='wall')box(e,e.x,e.z,l.s%2?1.1:11.9,l.s%2?11.9:1.1);else for(const q of[-2.3,2.3])post(e,...toW(l.s,q,YD),.7)}else if(l.t==='corner'){e.r=Math.PI/4;post(e,e.x,e.z,2.6)}else e.x=e.z=0;SL.push(e)}
 const build=(e,lv)=>{const q=buildPart(e.t,lv,null,false);if(q.leaves)P.keep={g:q.g,leaves:q.leaves,s:1};q.g.position.set(e.x,0,e.z);q.g.rotation.y=e.r;if(q.door)q.door.visible=false;
  q.g.traverse(m=>{if(m.isMesh&&m.material.isMeshStandardMaterial&&!m.material.onBeforeCompile.toString().includes('ft')){m.material=m.material.clone();atmo(m.material)}});g.add(q.g);return q};
 P.castleSet=L=>{levels(L).forEach((lv,i)=>{const e=SL[i];if(lv===e.lv)return;if(e.q)g.remove(e.q.g);e.lv=lv;e.q=build(e,lv);for(const b of e.box)if(Array.isArray(b.k)){b[2]=b.k[0];b[3]=b.k[1]}else b[2]=b.k})};
 // the guns he has put up: [kind, x, z, level, mod, height]
 P.castleGuns=l=>{guns.clear();for(const [k,x,z,lv,mod,h] of l){const t=buildTower(k,lv,mod);t.g.position.set(x,h,z);t.head.rotation.y=Math.atan2(x,z);guns.add(t.g)}};
 P.castleSet(null);P.add({...p,y},g,0,1600);P.castleG=g;P.castleHide=v=>{const l=P.L.find(q=>q.g===g);l.no=v;g.visible=!v};
 let home=null;P.castleYard=on=>{if(on){if(!home)home=yard.parent;g.add(yard)}else if(home)home.add(yard);forgeStands(on)};
 return g}
