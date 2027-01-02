// the code of the game in one piece (called by rebuild.py). The heavy parts of three bodies (points, pictures) do not go into the code: they lie in files of their own (data/),
// the code keeps their bones and measures and the name of the file, $p
import {build} from 'esbuild';import {readFileSync} from 'fs';
export const HEAVY=['g','a','m','r','k','mv'];
const light={name:'light',setup(b){b.onLoad({filter:/foes[\\/](lady|ninja|consort)\.json$/},a=>{const d=JSON.parse(readFileSync(a.path,'utf8')),n=a.path.match(/(\w+)\.json$/)[1];for(const k of HEAVY)delete d[k];d.$p=n;return{contents:JSON.stringify(d),loader:'json'}})}};
const r=await build({entryPoints:['game.js'],bundle:true,minify:true,format:'iife',write:false,logLevel:'error',plugins:[light]});process.stdout.write(r.outputFiles[0].text);
