/* Neo 3.8: strict surface migration. A blocked word is never silently emitted.
 * Keep every earlier spelling readable; reserve weak IPA as well as spelling.
 * No new phoneme or arbitrary diacritic is introduced. */
const ph=require('./phonology');
const {signatures}=require('./compactSpeech');
const C='ptkdgfshmnlr', V='aeiou';
const legal=/^[ptkdgfshmnlraeiou]+$/;
const dip=new Set(['ai','ei','oi','ui','au','eu','ou']);
const protectedRoot=/^(naasko|aahlaka|skakoutir)$/;
const nuclei=w=>ph.phonemes(w,true).filter(x=>x.vowel).length;
const harmony=w=>/[ei]$/.test(w.replace(/[^aeiou]+$/,''))?1:0;
function issues(word){
 const result=[];
 for(const w of String(word).toLowerCase().split('-')){
  if(!legal.test(w)){result.push('alfabeto');continue;}
  if(!/[aeiou]/.test(w))result.push('sem núcleo');
  if(/[ptkdgfshmnlr]{2}/.test(w))result.push('encontro consonantal');
  for(const m of w.matchAll(/[aeiou]{2,}/g))if(!dip.has(m[0]))result.push(/([aeiou])\1/.test(m[0])?'vogal dupla':'hiato');
  const attacks=[...w.matchAll(/([ptkdgfshmnlr])([aeiou]+)/g)];
  for(let i=1;i<attacks.length;i++){
   const a=attacks[i-1], b=attacks[i];
   if(a[1]===b[1] || (i>1&&attacks[i-2][1]===b[1]&&attacks[i-2][2][0]===b[2][0]))result.push('repetição de ataque');
  }
 }
 return [...new Set(result)];
}
function edits(w){
 const out=new Set();
 for(let i=0;i<w.length;i++){
  const a=w[i],b=w[i+1];
  if(i+1<w.length&&((C.includes(a)&&C.includes(b))||(V.includes(a)&&V.includes(b)&&!dip.has(a+b)))){
   out.add(w.slice(0,i)+w.slice(i+1));out.add(w.slice(0,i+1)+w.slice(i+2));
   if(V.includes(a)&&V.includes(b))for(const v of V)out.add(w.slice(0,i)+v+w.slice(i+2));
  }
 }
 for(const m of w.matchAll(/[aeiou]{3,}/g)){
  for(const v of V)out.add(w.slice(0,m.index)+v+w.slice(m.index+m[0].length));
 }
 const at=[...w.matchAll(/([ptkdgfshmnlr])([aeiou]+)/g)];
 for(let j=1;j<at.length;j++){
  const a=at[j-1], b=at[j];
  if(a[1]!==b[1]&&!(j>1&&at[j-2][1]===b[1]&&at[j-2][2][0]===b[2][0]))continue;
  out.add(w.slice(0,b.index)+w.slice(b.index+1+b[2].length));
  out.add(w.slice(0,a.index)+w.slice(a.index+1+a[2].length));
  for(const c of 'rlstndmkpfhg')if(c!==b[1])out.add(w.slice(0,b.index)+c+w.slice(b.index+1));
 }
 return [...out].filter(x=>legal.test(x)&&/[aeiou]/.test(x));
}
function distance(a,b){
 let row=Array.from({length:b.length+1},(_,i)=>i);
 for(let i=1;i<=a.length;i++){
  const next=[i];
  for(let j=1;j<=b.length;j++)next.push(Math.min(next[j-1]+1,row[j]+1,row[j-1]+(a[i-1]===b[j-1]?0:2)));
  row=next;
 }
 return row[b.length];
}
function candidates(w){
 const seen=new Set([w]), clean=[];let layer=[w];
 const max=nuclei(w), h=harmony(w);
 for(let d=0;d<5&&layer.length;d++){
  const next=[];
  for(const x of layer)for(const y of edits(x)){
   if(seen.has(y)||nuclei(y)>max||harmony(y)!==h)continue;seen.add(y);
   if(!issues(y).length)clean.push(y);else next.push(y);
  }
  if(clean.length>=64)break;
  layer=next.sort((a,b)=>issues(a).length-issues(b).length||a.length-b.length||(a<b?-1:a>b?1:0)).slice(0,48);
 }
 return [...new Set(clean)].sort((a,b)=>distance(w,a)-distance(w,b)||nuclei(a)-nuclei(b)||a.length-b.length||(a<b?-1:a>b?1:0));
}
// Broader second-pass search: preserve syllable count and final vowel class.
// Only use after all minimal repairs collide; never overwrite an occupied form.
function alternatives(word){
 const out=new Set();
 for(const w of (issues(word).length?candidates(word):[word]).slice(0,24)){
  for(let i=0;i<w.length;i++){
   const old=w[i], alphabet=V.includes(old)?V:C;
   for(const c of alphabet){
    if(c===old)continue;
    const x=w.slice(0,i)+c+w.slice(i+1);
    if(harmony(x)===harmony(word)&&nuclei(x)<=nuclei(word)&&!issues(x).length)out.add(x);
   }
  }
 }
 return [...out].sort((a,b)=>distance(word,a)-distance(word,b)||nuclei(a)-nuclei(b)||a.length-b.length||(a<b?-1:a>b?1:0)).slice(0,256);
}
function compoundCandidates(word){
 const parts=word.split('-');
 if(parts.length<2||parts.some(w=>!legal.test(w)))return [];
 let beam=[''];
 for(const p of parts){
  const options=issues(p).length?[...candidates(p).slice(0,12),...alternatives(p).slice(0,12)]:[p];
  beam=beam.flatMap(prefix=>options.map(w=>prefix?prefix+'-'+w:w)).slice(0,128);
  if(!beam.length)break;
 }
 return beam.filter(w=>!issues(w).length);
}
// A weak signature may be reused only by its original semantic owner.
// Old vowel length must not reserve a shorter spelling against itself.
function ownership({known,legacy,oral,compact,forms,history}){
 const occupied=new Map(),weak=new Map();
 const add=(map,key,owner)=>{if(!map.has(key))map.set(key,new Set());map.get(key).add(owner);};
 const reserve=(w,owner)=>{add(occupied,w,owner);for(const sig of signatures(w))add(weak,sig,owner);};
 for(const w of known)reserve(w,w);
 for(const [w,owner] of Object.entries(legacy))reserve(w,owner);
 for(const [owner,w] of oral)reserve(w,owner);
 for(const item of compact){const [owner,w]=Array.isArray(item)?item:['compact:'+item,item];reserve(w,owner);}
 for(const [owner,w] of forms)reserve(w,owner);
 for(const [w,owner] of history)reserve(w,owner);
 const only=(map,key,owner)=>!map.has(key)||(map.get(key).size===1&&map.get(key).has(owner));
 return {reserve,available:(w,owner)=>only(occupied,w,owner)&&signatures(w).length>0&&signatures(w).every(k=>only(weak,k,owner))};
}
// Last resort: allow one extra open syllable, never an illegal cluster or a homophone.
function expandedCandidates(word){
 const stems=issues(word).length?candidates(word).slice(0,16):[word];
 const out=new Set();
 for(const stem of stems){
  for(let i=0;i<=stem.length;i++)for(const c of C)for(const v of V){
   const x=stem.slice(0,i)+c+v+stem.slice(i);
   if(harmony(x)===harmony(word)&&nuclei(x)<=nuclei(word)+1&&!issues(x).length)out.add(x);
  }
 }
 return [...out].sort((a,b)=>distance(word,a)-distance(word,b)||a.length-b.length||(a<b?-1:a>b?1:0));
}
function build({known,legacy,oral,compact,forms,history,roots,spoken,numerals=new Set()}){
 const registry=ownership({known,legacy,oral,compact,forms,history});
 const previous=new Map(forms),forward=new Map(),reverse=new Map(),blocked=new Map(),exceptions=new Set();
 const baseForm=w=>previous.get(w)||spoken(w);
 const chosen=w=>blocked.has(w)?null:forward.get(w)||baseForm(w);
 const order=w=>numerals.has(w)&&w.includes('-')?2:roots.has(w)?0:1;
 const all=[...new Set([...roots,...known])].sort((a,b)=>order(a)-order(b)||a.length-b.length||(a<b?-1:a>b?1:0));
 for(const source of all){
  const current=baseForm(source);
  const number=numerals.has(source)&&source.includes('-');
  if(!number&&!issues(current).length&&registry.available(current,source))continue;
  if(protectedRoot.test(source)){exceptions.add(source);continue;}
  const available=w=>!issues(w).length&&registry.available(w,source);
  let winner;
  if(number){
   const parts=source.split('-').map(chosen);
   if(parts.every(Boolean)){
    const composed=parts.join('-');
    if(composed===current&&available(composed))continue;
    if(available(composed))winner=composed;
   }
  }else if(legal.test(current))winner=candidates(current).find(available)||alternatives(current).find(available);
  else winner=compoundCandidates(current).find(available);
  if(!winner&&!number&&legal.test(current))winner=expandedCandidates(current).find(available);
  if(!winner){blocked.set(source,{current,issues:issues(current),reason:number?'composição numérica não reversível':'sem candidato não ambíguo'});continue;}
  forward.set(source,winner);reverse.set(winner,source);registry.reserve(winner,source);
 }
 return {forward,reverse,blocked,exceptions};
}
module.exports={issues,candidates,alternatives,compoundCandidates,ownership,expandedCandidates,build};
