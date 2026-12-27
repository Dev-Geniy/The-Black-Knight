// ===== the trial of the day: the same map, step and weather of the waves for every player on the same day (by the clock of Kyiv).
// Hold out the waves it asks for and get gold; days in a row are counted. Kept in the browser under 'bk-daily'. game.js starts it and tells of the waves.
const KEY='bk-daily';
const EVS=[['blood','Кровавая луна','враги злее, золота вдвое больше'],['bighead','Большие головы','по головам легче попасть'],['fog','Туман','враги видны поздно']];
// the day as a number and as a key: one day changes at midnight in Kyiv
export const today=(t=Date.now())=>{const d=new Date(t+2*36e5);return d.toISOString().slice(0,10)};
const seed=s=>{let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};
// maps: the list of MAPS; only the first steps of the map list take part, so a new player can play it too
export function trial(maps,key=today()){const r=seed('bk'+key),ok=maps.map((m,i)=>[m,i]).filter(([m])=>(m.lvl||1)<=2),[m,i]=ok[r%ok.length],e=EVS[(r>>>5)%EVS.length],diff=1+((r>>>9)&1),goal=[8,10,12][(r>>>11)%3];
 return{key,map:i,mapName:m.n,ev:e[0],evName:e[1],evText:e[2],diff,goal,gold:diff>1?260:180}}
export function load(){try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){return{}}}
const put=o=>{try{localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}};
export const done=(key=today())=>load().last===key;
// the trial was held: answers the days in a row, or 0 when it was already held today
export function win(key=today()){const o=load();if(o.last===key)return 0;const y=today(Date.parse(key+'T12:00:00Z')-864e5);o.streak=o.last===y?(o.streak||0)+1:1;o.last=key;o.best=Math.max(o.best||0,o.streak);put(o);return o.streak}

// ===== the duel of the day on the Arena (career.js): the same bot, hands and arena for everyone that day; a win gives extra experience once a day
export function duelOf(key=today()){const r=seed('duel'+key),ways=['blade','fire','stone'],ar=['moss','forge','snow','temple'],lvl=(r>>>4)%3?'even':'hard';return{key,way:ways[r%3],lvl,arena:ar[(r>>>7)%4],xp:lvl==='hard'?200:140}}
export const duelDone=(key=today())=>load().dl===key;
export function duelWin(key=today()){const o=load();if(o.dl===key)return false;o.dl=key;o.dn=(o.dn||0)+1;put(o);return true}
