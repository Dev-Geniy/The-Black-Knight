// ===== bodies that are not in the game file: they are fetched when the king comes near the place that needs them
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
const had=new Map();let loader=null;
const load=n=>{let p=had.get(n);if(!p){loader=loader||new GLTFLoader();p=loader.loadAsync(new URL('models/'+n+'.glb',document.baseURI).href).catch(()=>null);had.set(n,p)}return p};
export const fetchGlb=(...l)=>{for(const n of l)load(n)};
// one living figure: g is empty until the file comes, and stays empty if it never does
export function being(n,o={}){const g=new THREE.Group();let mix=null,act={},now='',alive=true;g.scale.setScalar(o.s||1);
 load(n).then(f=>{if(!f||!alive)return;const m=f.scene;m.traverse(q=>{if(q.isMesh){q.castShadow=true;q.frustumCulled=false;q.material.envMapIntensity=.35}});g.add(m);mix=new THREE.AnimationMixer(m);for(const a of f.animations)act[a.name]=mix.clipAction(a);play(now||'idle')});
 function play(k){now=k;if(!mix||!act[k])return;for(const q in act)if(q!==k)act[q].fadeOut(.35);act[k].reset().fadeIn(.35).play()}
 return{g,get ready(){return!!mix},play:k=>{if(k!==now)play(k)},step(dt){mix&&mix.update(dt)},end(){alive=false;if(mix)mix.stopAllAction();g.clear();g.parent&&g.parent.remove(g)}}}
