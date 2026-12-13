// Generate audited, reversible fluent oral aliases; canonical data remains intact.
const neo=require('../src/engine/neoV3');
const ph=require('../src/engine/phonology');
const {signatures}=require('../src/engine/compactSpeech');
const {repeats}=require('./audit_neo37_repetition');
const inv=neo.auditInventory();
const known=new Set(inv.known), occupied=new Set([...inv.known,...Object.keys(inv.legacy),...inv.oral.map(x=>x[1]),...inv.compact].filter(Boolean));
const weak=new Set();for(const w of occupied)for(const k of signatures(w))weak.add(k);
const families=new Map();for(const e of neo.ALL_ENTRIES){if(!families.has(e.raiz))families.set(e.raiz,[]);families.get(e.raiz).push(e)}
const protectedRoots=new Set(['naasko','aarela','skakol','aahlaka','skakoutir','ae','tei','sei','anei','teinei','seinei','a','da','ao','ne','li','ea']);
const legal=/^[ptkdgfshmnlraeiou]+(?:-[ptkdgfshmnlraeiou]+)*$/;
const cluster=/(pr|tr|kr|pl|kl|fl|st|sk)/g;
const vowel=/[aeiou]$/;
const harm=w=>'ei'.includes((w.match(/[aeiou](?!.*[aeiou])/)||['a'])[0]);
const nuclei=w=>ph.phonemes(w,true).filter(p=>p.vowel).length;
const metrics=w=>({cluster:[...w.matchAll(cluster)].length,long:[...w.matchAll(/([aeio])\1/g)].length,repeat:repeats(w).length,hiatus:[...w.matchAll(/ea|ae|eo|oe|oa|ao/g)].length});
const score=w=>{const m=metrics(w);return 5*m.cluster+4*m.repeat+2*m.long+m.hiatus};
function improve(w){
 const out=new Set();
 for(const m of w.matchAll(cluster)){const i=m.index;for(const c of [...m[0]])out.add(w.slice(0,i)+c+w.slice(i+2))}
 for(const m of w.matchAll(/([aeio])\1/g))out.add(w.slice(0,m.index)+m[1]+w.slice(m.index+2));
 for(const m of w.matchAll(/ea|ae|eo|oe|oa|ao/g))for(const c of m[0])out.add(w.slice(0,m.index)+c+w.slice(m.index+2));
 for(const [a,b] of repeats(w)){
  for(const q of [b,a])if(q.group.length===1)out.add(w.slice(0,q.start)+w.slice(q.end));
  for(const c of 'lrsntkpfmdgh')if(c!==b.c)out.add(w.slice(0,b.start)+c+w.slice(b.start+1));
 }
 return [...out].filter(x=>legal.test(x)&&!x.endsWith('u')&&nuclei(x)>=2&&nuclei(x)<=nuclei(w)&&score(x)<score(w));
}
function options(w){
 const seen=new Set([w]);let layer=[w];const result=[];
 for(let step=0;step<4&&layer.length;step++){
  const next=[];for(const x of layer)for(const y of improve(x))if(!seen.has(y)){seen.add(y);next.push(y);result.push(y)}
  layer=next.sort((a,b)=>score(a)-score(b)||a.length-b.length||a.localeCompare(b)).slice(0,36);
 }
 const ordered=result.sort((a,b)=>score(a)-score(b)||a.length-b.length||a.localeCompare(b));
 if(w==='maomoplo')return ['maipo',...ordered.filter(x=>x!=='maipo'&&x!=='maomopo')];
 return ordered;
}
const forward=new Map(),reverse=new Map(),newWeak=new Set(),roots={},blocked=[],stats={roots:neo.META.root_count,examined:0,changed:0,blocked:0,protected:0};
const cases=['erg','poss','dat','ins','loc'];
function inspect(root,candidate){
 if(!legal.test(candidate)||occupied.has(candidate)||reverse.has(candidate)||harm(root)!==harm(candidate)||score(candidate)>=score(root)||nuclei(candidate)>nuclei(root)||signatures(candidate).some(k=>weak.has(k)||newWeak.has(k)))return null;
 const generated=new Map(),keys=new Map();let bad=false;
 function add(old,w,emit=true){
  if(old===w)return;
  if(!legal.test(w)||occupied.has(w)||reverse.has(w)||!known.has(old)&&emit){bad=true;return}
  if(generated.has(w)&&generated.get(w)!==old){bad=true;return}
  generated.set(w,old);
  const sig=signatures(w);
  if(!sig.length){bad=true;return}
  for(const k of sig){if(weak.has(k)||newWeak.has(k)||keys.has(k)&&keys.get(k)!==old)bad=true;keys.set(k,old)}
  if(emit&&forward.has(old)&&forward.get(old)!==w)bad=true;
 }
 const emitMap=new Map();
 function register(old,w,emit=true){add(old,w,emit);if(emit&&old!==w)emitMap.set(old,w)}
 for(const e of families.get(root)||[]){
  if(!e.neo.startsWith(root)){bad=true;break}
  const w=candidate+e.neo.slice(root.length);
  if(harm(w)!==harm(e.neo)||score(w)>score(e.neo)||repeats(w).length>repeats(e.neo).length){bad=true;break}
  register(e.neo,w);
  for(const c of cases)register(neo.withCase(e.neo,c),neo.withCase(w,c));
  register(neo.withCase(e.neo,'loc',true),neo.withCase(w,'loc',true));
  const old=e.neo+(vowel.test(e.neo)?'ia':'a'),next=w+(vowel.test(w)?'ia':'a');
  const parsed=neo.analyzeNeoWord(old);
  if(parsed.copula&&parsed.base===e.neo)register(old,next);
  else add(old,next,false);
  if(bad)break;
 }
 return !bad?{emitMap,generated,keys}:null;
}
const base=neo.ALL_ENTRIES.filter(e=>e.derivacao==='base').sort((a,b)=>(a.neo==='maomoplo'?-1:b.neo==='maomoplo'?1:0)||a.neo.localeCompare(b.neo));
for(const e of base){
 const root=e.neo;
 if(!score(root))continue;
 if(protectedRoots.has(root)||e.isPlace||e.classe==='numeral'||/Gramática/.test(e.dominio||'')){stats.protected++;continue}
 stats.examined++;
 let chosen=null;
 for(const c of options(root).slice(0,140)){
  const check=inspect(root,c);if(!check)continue;
  chosen=c;roots[root]=c;
  for(const [old,w] of check.emitMap){forward.set(old,w);reverse.set(w,old)}
  for(const w of check.generated.keys())occupied.add(w);
  for(const k of check.keys.keys())newWeak.add(k);
  stats.changed++;break;
 }
 if(!chosen){stats.blocked++;blocked.push(root)}
}
stats.surfaceAliases=forward.size;
const report={stats,roots,forms:[...forward],blocked};
if(require.main===module){
 const fs=require('node:fs'),path=require('node:path');
 fs.writeFileSync(path.join(__dirname,'../src/data/neo-v37-fluent.json'),JSON.stringify(report)+'\n');
 console.log(stats);
}
module.exports=report;
