// Offline second-stage gate. Report only; no dictionary/translator changes.
const neo=require('../src/engine/neoV3');
const ph=require('../src/engine/phonology');
const {signatures}=require('../src/engine/compactSpeech');
const {items,repeats}=require('./audit_neo37_repetition');
const inv=neo.auditInventory();
const words=new Set([...inv.known,...Object.keys(inv.legacy),...inv.oral.map(x=>x[1]),...inv.compact].filter(x=>typeof x==='string'&&x));
const weak=new Set();
for(const w of words)for(const k of signatures(w))weak.add(k);
const cases=['erg','poss','dat','ins','loc'];
const families=new Map();
for(const e of neo.ALL_ENTRIES){if(!families.has(e.raiz))families.set(e.raiz,[]);families.get(e.raiz).push(e);}
const legal=/^[ptkdgfshmnlraeiou]+(?:-[ptkdgfshmnlraeiou]+)*$/;
const harm=w=>/[ei]$/.test((w.match(/[aeiou](?!.*[aeiou])/)||[])[0]||'');
const assigned=new Set(),assignedWeak=new Set();
function inspect(item,candidate){
 const reasons=new Set(),generated=new Map(),keys=new Map();
 if(!legal.test(candidate))return {reasons:['fonologia ainda não suporta a grafia'],generated,keys};
 if(repeats(candidate).length)reasons.add('repetição persistente');
 const family=families.get(item.w)||[];
 if(!family.length)reasons.add('família ausente');
 const add=(w,label)=>{
  if(!legal.test(w)){reasons.add('forma de família não suportada');return;}
  if(words.has(w)||assigned.has(w))reasons.add('grafia de superfície ocupada: '+w);
  if(generated.has(w)&&generated.get(w)!==label)reasons.add('colisão interna de superfície: '+w);
  generated.set(w,label);
  const sig=signatures(w);
  if(!sig.length)reasons.add('IPA indefinido: '+w);
  for(const k of sig){
   if(weak.has(k)||assignedWeak.has(k))reasons.add('contraste frágil/homofonia: '+w);
   if(keys.has(k)&&keys.get(k)!==label)reasons.add('contraste interno: '+w);
   keys.set(k,label);
  }
 };
 for(const e of family){
  if(!e.neo.startsWith(item.w)){reasons.add('derivação não concatenativa: '+e.neo);continue;}
  const w=candidate+e.neo.slice(item.w.length);
  if(harm(w)!==harm(e.neo))reasons.add('alteração da harmonia: '+e.neo);
  if(repeats(w).length>repeats(e.neo).length)reasons.add('nova repetição na família: '+w);
  add(w,e.neo);
  for(const c of cases)add(neo.withCase(w,c),e.neo+':'+c);
  add(neo.withCase(w,'loc',true),e.neo+':loc');
  add(w+(/[aeiou]$/.test(w)?'ia':'a'),e.neo+':copula');
 }
 return {reasons:[...reasons],generated,keys};
}
const report=[];
for(const item of items){
 if(!item.chosen){report.push({source:item.w,pt:item.pt,candidate:null,reasons:['bloqueado na triagem de raízes']});continue;}
 const check=inspect(item,item.chosen);
 if(!check.reasons.length){for(const k of check.generated.keys())assigned.add(k);for(const k of check.keys.keys())assignedWeak.add(k);}
 report.push({source:item.w,pt:item.pt,candidate:item.chosen,passed:!check.reasons.length,reasons:check.reasons});
}
const summary={occupiedSpellings:words.size,occupiedWeakSignatures:weak.size,examined:report.length,passed:report.filter(x=>x.passed).length,blocked:report.filter(x=>!x.passed).length};
console.log(JSON.stringify(process.argv.includes('--full')?{...summary,items:report}:summary,null,2));
