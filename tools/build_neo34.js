// Deterministic lexical fusion: preserve contributions and etymological audit.
const fs=require('node:fs'), path=require('node:path');
const B=require('../src/data/neo-v3.json'), M=require('../src/data/neo-v31-migration.json'), D=require('../src/data/neo-v33.json');
const {syllabify}=require('../src/engine/phonology');
const {candidates:oralCandidates}=require('../src/engine/speech');
const old=B.entries.map(e=>({...e,neo:M.map[e.neo]||e.neo,raiz:M.map[e.raiz]||e.raiz}));
const current=[...old.filter(e=>!Object.hasOwn(D.replaced,e.neo)),...D.entries];
const cases=[['ka','ke'],['na','ne'],['ra','re'],['ta','te'],['la','le']];
const isV=c=>/[aeiou]/.test(c||'');
function forms(w){
 const end=isV(w.at(-1)), h=/[ei][^aeiou]*$/.test(w)?1:0, link=end?'':h?'e':'a';
 return [w,...cases.map(c=>w+link+c[h]),w+(end?'la':'ia'),w+(end?'ia':'a')];
}
const used=new Set(), addBlocked=w=>{for(const v of forms(w)){used.add(v);for(const a of oralCandidates(v))used.add(a)}};
for(const e of current)addBlocked(e.neo);
for(const w of [...Object.keys(B.legacy),...Object.keys(M.map),...Object.keys(D.replaced),...'ae tei sei anei teinei seinei da ao a li ne hae'.split(' ')])addBlocked(w);
const good=w=>/^[ptkdgfshmnlraeiou]+$/.test(w)&&!/[u]$|(.)\1\1|[^aeiou]{3}|[aeiou]{4}/.test(w)&&!(/^[^aeiou]{2}/.test(w)&&!/^(pr|tr|kr|pl|kl|fl|st|sk)/.test(w))&&syllabify(w).length>=2&&syllabify(w).length<=5;
const can=w=>good(w)&&forms(w).every(v=>!used.has(v));
const parts=w=>w.split('-').flatMap(c=>syllabify(c).map(s=>s.map(p=>p.spelling).join('')));
function fragments(w,tail=false){
 const s=parts(w), all=[];
 for(let size=1;size<=Math.min(3,s.length);size++){
  const a=(tail?s.slice(-size):s.slice(0,size)).join('');all.push(a);
  if(/[nlrs]$/.test(a))all.push(a.slice(0,-1));
 }
 // Preserve a fully pronounced nucleus and initial consonant when clipping
 // a first syllable which contains a long vowel or diphthong.
 return [...new Set(all.filter(x=>/[aeiou]/.test(x)))].sort((a,b)=>a.length-b.length);
}
function combine(a,b){
 if(a.at(-1)===b[0]&&!isV(b[0]))return a+b.slice(1);
 if(a.at(-1)===b[0]&&isV(b[0]))return a+b.replace(new RegExp('^'+b[0]+'+'),b[0]).slice(1);
 if(/[^aeiou]$/.test(a)&&/^[^aeiou]/.test(b)&&!/[nlrs]$/.test(a))return a+'e'+b;
 return a+b;
}
const map={}, out=[], lookup=new Map(), oldByPT=new Map(D.entries.map(e=>[e.pt,e]));
const curated={'Brasil':['haar','ane'],'Japão':['ra','aasti'],'China':['im','maopoi'],'Portugal':['tekaa','ta'],'França':['loe','taane'],'Alemanha':['saa','ima','ta'],'Argentina':['kite','ane'],'Estados Unidos':['nadu','risi'],'Europa':['pra','si','kle'],'Inglaterra':['li','nis','ta'],'Rússia':['re','po','ta'],'Canadá':['dua','taane'],'Itália':['hop','si','ta'],'África':['pra','tui','lo'],'América':['pra','kle'],'Países Baixos':['ko','tane']};
function save(e,neo,segments,extra={}){
 const x={...e,...extra,neo,forma_33:e.neo,segmentos_fusao:segments,origem:e.origem,fonte_vocabulario:'Neo 3.4 / fusão semântica',harmonia:/[ei][^aeiou]*$/.test(neo)?'E':'A'};
 map[e.neo]=neo;out.push(x);lookup.set(e.pt,x);addBlocked(neo);return x;
}
function fusion(components,suffix='',preferred='',reserveLen=false){
 const check=w=>can(w)&&(!reserveLen||can(w+'len'));
 // Each component contributes at least one pronounced fragment; longer
 // variants are ranked behind shorter, equally transparent forms.
 const options=components.map((c,i)=>i===components.length-1?[...new Set([...fragments(c,true),...fragments(c,false)])]:fragments(c,false));
 let result=[];
 if(Array.isArray(preferred)&&preferred.every((f,i)=>components[i]?.replaceAll('-','').includes(f))){const w=preferred.reduce(combine,'');if(check(w))return {w,seq:preferred,curated:true}}
 function walk(i,seq,word){
  if(i===options.length){let w=word+suffix;if(check(w))result.push({w,seq});return}
  for(const f of options[i])walk(i+1,[...seq,f],combine(word,f));
 }
 walk(0,[],'');
 result.sort((a,b)=>Math.abs(syllabify(a.w).length-3)-Math.abs(syllabify(b.w).length-3)||a.w.length-b.w.length||a.w.localeCompare(b.w));
 
 if(!result.length){
  // More conservative fallback: try each entire root as a fragment too.
  const opts=components.map((c,i)=>[...new Set([...fragments(c,i===components.length-1),c.replaceAll('-','')])]);
  function full(i,seq,w){if(i===opts.length){let x=w+suffix;if(check(x))result.push({w:x,seq});return}for(const f of opts[i])full(i+1,[...seq,f],combine(w,f))}
  full(0,[],'');result.sort((a,b)=>a.w.length-b.w.length||a.w.localeCompare(b.w));
 }
 if(!result.length)throw Error('No collision-free fusion: '+components.join('+')+suffix);
 return result[0];
}
const places=D.entries.filter(e=>e.isPlace);
for(const e of places){
 const components=e.componentes.map(w=>map[w]||w);
 const a=fusion(components,'',curated[e.pt],true);
 save(e,a.w,a.seq,{raiz:e.raiz,componentes:e.componentes,fusao:a.curated?'curada':'regular'});
}
// Naasko is explicitly reassigned by the language creator, replacing the
// former noun for the adherent; its old bare sense cannot be unambiguously retained.
const communism=oldByPT.get('comunismo'), communist=oldByPT.get('comunista');
save(communism,'naasko',['naasko'],{raiz:'naasko',derivacao:'base',base_pt:'comunismo',componentes:['pionigae'],excecao:'forma histórica escolhida pela criadora; comunidade + ideologia como motivação'});
if(!can('naaskoner'))throw Error('Naaskoner collision');
save(communist,'naaskoner',['naasko','ner'],{raiz:'naasko',componentes:['naasko'],base_pt:'comunismo'});
// First compact independent compounds, then derive from their fused stems.
for(const e of D.entries.filter(e=>e.derivacao==='composto'&&e.neo.includes('-'))){
 if(e.pt==='salvador')continue;
 const a=fusion(e.componentes.map(x=>map[x]||x));save(e,a.w,a.seq);
}
for(const e of D.entries.filter(e=>e.derivacao==='ideologia'&&e.pt!=='comunismo')){
 if(!e.neo.includes('-'))continue;
 const b=e.componentes.map(x=>map[x]||x);
 const suffix=e.neo.endsWith('nie-sai')?'niesai':'sai';
 const fixed=b.length===1&&map[e.componentes[0]]?b[0]+suffix:null;
 const a=fixed&&can(fixed)?{w:fixed,seq:b}:fusion(b,suffix);
 save(e,a.w,[...a.seq,suffix],{raiz:b[0]});
}
for(const e of D.entries.filter(e=>e.derivacao==='adepto'&&e.pt!=='comunista')){
 const stem=map[e.neo.replace(/-ner$/,'')]||e.neo.replace(/-ner$/,'');
 const candidate=stem+'ner';
 if(can(candidate))save(e,candidate,[stem,'ner'],{raiz:stem,componentes:[stem]});
 else if(stem!==e.neo.replace(/-ner$/,'')&&can(stem+'-ner'))save(e,stem+'-ner',[stem,'ner'],{raiz:stem,componentes:[stem]});
 else if(stem!==e.neo.replace(/-ner$/,''))throw Error('Adherent collision '+e.pt+' '+candidate);
}
for(const e of D.entries.filter(e=>e.derivacao==='gentílico')){
 const stem=lookup.get(e.base_pt).neo;const candidate=stem+'len';
 // Reserved during place selection; other fusions may not claim it.
 if(!can(candidate))throw Error('Demonym collision '+e.pt+' '+candidate);
 save(e,candidate,[stem,'len'],{raiz:stem,componentes:[stem]});
}
for(const e of D.entries.filter(e=>e.derivacao==='adjetivo'&&e.neo.includes('-'))){
 const stem=map[e.neo.replace(/-len$/,'')]||e.neo.replace(/-len$/,'');
 const candidate=stem+'len';
 if(can(candidate))save(e,candidate,[stem,'len'],{raiz:stem,componentes:[stem]});
 else if(stem!==e.neo.replace(/-len$/,''))throw Error('Adjective collision '+e.pt+' '+candidate);
}
fs.writeFileSync(path.join(__dirname,'../src/data/neo-v34.json'),JSON.stringify({version:'3.4',entries:out,replaced:map},null,2)+'\n');
console.log(out.length,'fused/revised entries',places.length,'places');
