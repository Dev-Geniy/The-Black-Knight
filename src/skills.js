// ===== the tree of skills of the Arena career. Nothing is drawn here: career.js shows it, duel.js feels it through makeFight(...,boost).
// A skill changes only numbers of his own WAYS entry; the rules read them with the old value as the default (duel.js: parry, breath, dash, gain).
// Three branches, four steps in each. A step opens when the branch has as many points as the step asks (need).
// max: how many points the skill takes; per point: what one point adds. The whole tree is 23 points, one for each level: a king of level 23 has all of it.
export const BRANCH=[['might','Сила','Удар, ярость и стрелы'],['craft','Ловкость','Рывок, отбив и шаг'],['iron','Стойкость','Жизнь, дыхание и блок']];
export const SKILLS={
 might:[
  {id:'edge',n:'Тяжёлая рука',t:'Быстрые удары идут чаще: +4% темпа за очко.',max:2,need:0,f:(W,k)=>({rate:W.rate*(1+.04*k)})},
  {id:'fury',n:'Ярость',t:'Сила короля копится быстрее: +12% за очко.',max:3,need:2,f:(W,k)=>({gain:(W.gain||1)*(1+.12*k)})},
  {id:'quiver',n:'Полный колчан',t:'+1 стрела в раунде за очко.',max:2,need:4,f:(W,k)=>({arrows:W.arrows+k})},
  {id:'crown',n:'Венец ярости',t:'Ещё +10% к силе короля и +2% темпа.',max:1,need:6,f:W=>({gain:(W.gain||1)*1.1,rate:W.rate*1.02})}],
 craft:[
  {id:'feet',n:'Лёгкий шаг',t:'+3% к скорости шага за очко.',max:2,need:0,f:(W,k)=>({sp:W.sp*(1+.03*k)})},
  {id:'wind',n:'Ветер',t:'Рывок тратит на 10% меньше дыхания за очко.',max:2,need:2,f:(W,k)=>({dash:(W.dash||1)*(1-.1*k)})},
  {id:'eye',n:'Зоркий глаз',t:'Отбить можно на 0,02 с позже за очко.',max:2,need:4,f:(W,k)=>({parry:(W.parry||.17)+.02*k})},
  {id:'ghost',n:'Тень',t:'Ещё −10% цены рывка и +2% шага.',max:1,need:6,f:W=>({dash:(W.dash||1)*.9,sp:W.sp*1.02})}],
 iron:[
  {id:'heart',n:'Крепкое сердце',t:'+4 к здоровью за очко.',max:3,need:0,f:(W,k)=>({hp:W.hp+4*k})},
  {id:'lungs',n:'Глубокое дыхание',t:'Дыхание возвращается на 8% быстрее за очко.',max:2,need:3,f:(W,k)=>({breath:(W.breath||1)*(1+.08*k)})},
  {id:'wall',n:'Стена щита',t:'Блок отнимает на 8% меньше дыхания за очко.',max:2,need:5,f:(W,k)=>({guard:W.guard*(1-.08*k)})},
  {id:'oak',n:'Старый дуб',t:'Ещё +5 к здоровью и +5% дыхания.',max:1,need:7,f:W=>({hp:W.hp+5,breath:(W.breath||1)*1.05})}]};
export const ALL=Object.values(SKILLS).flat(),TOTAL=ALL.reduce((s,q)=>s+q.max,0);
export const spent=sk=>ALL.reduce((s,q)=>s+(sk[q.id]||0),0);
const branchOf=id=>Object.keys(SKILLS).find(b=>SKILLS[b].some(q=>q.id===id));
export const inBranch=(sk,b)=>SKILLS[b].reduce((s,q)=>s+(sk[q.id]||0),0);
// can one more point go here: free points are left, the step is open, the skill is not full
export function can(sk,free,id){const q=ALL.find(x=>x.id===id);if(!q||free<=0)return false;return (sk[id]||0)<q.max&&inBranch(sk,branchOf(id))>=q.need}
// the WAYS entry of a king with these skills. The old one is never changed
export function boosted(sk){return W=>{let o={...W};for(const q of ALL){const k=sk&&sk[q.id]|0;if(k>0)o={...o,...q.f(o,min(k,q.max))}}return o}}
const min=Math.min;
