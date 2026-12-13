/* Neo 3.6 candidate register: no canonical root or existing oral alias is replaced.
 * Audit candidates against canonical, oral and historical spellings AND weak IPA.
 * The audit is conservative, not a perceptual or sentence-level guarantee.
 */
const ph=require('./phonology');
const weak=ipa=>String(ipa).replace(/[ˈː. /̯-]/gu,'');
const legal=/^[ptkdgfshmnlraeiou]+(?:-[ptkdgfshmnlraeiou]+)*$/;
const syllables=(word,oral=true)=>word.split('-').reduce((n,p)=>n+ph.phonemes(p,oral).filter(x=>x.vowel).length,0);
const signatures=w=>[...new Set([weak(ph.pronounce(w,false)),weak(ph.pronounce(w,true))].filter(Boolean))];
const choices=[
  {source:'ae',kind:'pronoun',candidates:['ai','ei']},
  {source:'aene',kind:'pronoun',candidates:['aine','eine']},
  {source:'aeke',kind:'pronoun',candidates:['aike','eike']},
  {source:'ea',kind:'particle',candidates:['e','ei']},
  {source:'mea',kind:'particle',candidates:['me','mai']},
  {source:'ore',kind:'particle',candidates:['or']},
  {source:'poare',kind:'particle',candidates:['poire','pore']},
  {source:'keadi',kind:'particle',candidates:['kaidi','kedi']},
  {source:'enkeadi',kind:'particle',candidates:['enkaidi','enkedi']},
  {source:'peplitrii',kind:'particle',candidates:['pepliri','peplir']},
  {source:'sae',kind:'particle',candidates:['sai','sei']},
  {source:'heetoipreor',kind:'verb',candidates:['heetor','hetoir','heitor','hetreor']},
  {source:'saretir',kind:'verb',candidates:['sartir']},
  {source:'meor',kind:'noun',candidates:['meir']},
  {source:'peaela',kind:'place',candidates:['peaila','peila']},
];
// Only combinatory allomorphs: units and round tens stay unchanged in isolation.
// Hyphen marks the two numerical components; the order remains unit + ten.
const units=['','ain','teir','kar','peir','lon','sain','meir','tain','rai'];
const tens=['','en','tel','hal','kor','mor','han','sor','tar','nor'];
function proposals(numberToNeo){
  const out=choices.map(x=>({...x,candidates:[...x.candidates]}));
  for(let n=11;n<100;n++){
    if(n%10===0)continue;
    out.push({source:numberToNeo(n),kind:'number',number:n,candidates:[units[n%10]+'-'+tens[Math.floor(n/10)]]});
  }
  return out;
}
function createCompactIndex({known,legacy,spoken,numberToNeo}){
  const all=proposals(numberToNeo);
  const sources=new Set(known);
  const reserved=new Set([...sources,...Object.keys(legacy)]);
  const candidateKeys=new Set(all.flatMap(x=>x.candidates.flatMap(signatures)));
  const occupied=new Map();
  const add=(w,owner)=>{
    reserved.add(w);
    if(!legal.test(w))return;
    for(const k of signatures(w)){
      if(!candidateKeys.has(k))continue;
      if(!occupied.has(k))occupied.set(k,new Set());
      occupied.get(k).add(owner);
    }
  };
  for(const w of sources){add(w,w);const oral=spoken(w);if(oral!==w)add(oral,w)}
  for(const [w,target] of Object.entries(legacy))add(w,target);
  const forward=new Map(),reverse=new Map(),report=[];
  const usedKeys=new Set();
  for(const p of all){
    const full=spoken(p.source);
    const before=syllables(full);
    const alternatives=p.candidates.map(candidate=>{
      const keys=signatures(candidate), reasons=[];
      if(!sources.has(p.source))reasons.push('origem não registrada');
      if(!legal.test(candidate)||!keys.length)reasons.push('fonotática inválida');
      if(syllables(candidate)>=before)reasons.push('não reduz núcleos');
      if(reserved.has(candidate)||reverse.has(candidate))reasons.push('grafia ocupada');
      if(keys.some(k=>occupied.has(k)||usedKeys.has(k)))reasons.push('contraste frágil ou homofonia');
      // No component is introduced as an independent word. Prevent a new
      // numerical compound that could be heard as two already known words.
      if(p.kind==='number'&&candidate.split('-').every(x=>reserved.has(x)))reasons.push('segmentação em duas palavras existentes');
      return {candidate,reasons,syllables:syllables(candidate)};
    });
    const winner=alternatives.find(x=>!x.reasons.length);
    if(winner){
      forward.set(p.source,{...p,alias:winner.candidate});
      reverse.set(winner.candidate,p.source);
      for(const k of signatures(winner.candidate))usedKeys.add(k);
    }
    report.push({source:p.source,kind:p.kind,number:p.number,before,alias:winner?.candidate||null,after:winner?.syllables??before,alternatives});
  }
  return {forward,reverse,report};
}
function restoreCase(source,value){
  if(source===source.toUpperCase())return value.toUpperCase();
  return /^[A-Z]/.test(source)?value[0].toUpperCase()+value.slice(1):value;
}
function eligible(unit,p){
  if(!unit||unit.pos==='desconhecido')return false;
  if(p.kind==='number')return unit.type==='numeral'&&unit.value===p.number;
  if(p.kind==='pronoun')return unit.pos==='pronome';
  if(p.kind==='particle')return unit.type==='function'||unit.pos==='conjunção';
  if(p.kind==='verb')return unit.type==='verb';
  if(p.kind==='noun')return unit.pos==='substantivo'&&unit.type==='word';
  if(p.kind==='place')return unit.case==='loc'&&unit.entry?.isPlace===true;
  return false;
}
function compactUnits(analysis,index,spoken){
  const changes=[];
  const words=analysis.map(unit=>{
    const original=unit.neo;
    const p=index.forward.get(String(original).toLowerCase());
    const ordinary=spoken(original);
    if(!p||!eligible(unit,p))return ordinary;
    const alias=restoreCase(original,p.alias);
    changes.push({source:original,oral:ordinary,compact:alias,kind:p.kind,saved:syllables(ordinary.toLowerCase())-syllables(alias.toLowerCase())});
    return alias;
  });
  return {words,changes};
}
module.exports={createCompactIndex,compactUnits,syllables,weak,signatures};
