// Neo 3.5: conservative family-level vowel length and ambiguity review.
// Set NEO35_BASE to audit the preceding edition, even after migration exists.
process.env.NEO35_BASE='1';
const fs=require('node:fs'),path=require('node:path'),n=require('../src/engine/neoV3');
const ph=require('../src/engine/phonology'),{candidates}=require('../src/engine/speech');
const B=require('../src/data/neo-v3.json'),M=require('../src/data/neo-v31-migration.json'),D=require('../src/data/neo-v33.json'),F=require('../src/data/neo-v34.json');
const entries=n.ALL_ENTRIES,roots=entries.filter(e=>e.derivacao==='base'),active=n.LEXICON;
const families=new Map();for(const e of entries){if(!families.has(e.raiz))families.set(e.raiz,[]);families.get(e.raiz).push(e)}
const protectedRoots=new Set(['aarela','aala','skakol','taane','naasko','toio','aari','hilere','hora','estroa','haaro','loemi','haaren','sairoa','leimao','naolai','keilaa','maerni','eloria','pionigae']);
for(const e of [...D.entries,...F.entries]){for(const c of e.componentes||[])protectedRoots.add(c);if(e.derivacao!=='base')protectedRoots.add(e.raiz)}
for(const e of roots)if(e.classe==='numeral'||e.dominio.startsWith('Gramática/')||e.frequencia==='núcleo'||e.neo.length<=3)protectedRoots.add(e.neo);
const reserved=new Set(),sound=new Set(),neutral=new Map();
const plain=s=>s.replace(/[ˈː. /]/g,'');
const ipa=w=>ph.pronounce(w,true);
const cases=['erg','poss','dat','ins','loc'];
function forms(w){let f=[w,...cases.map(c=>n.withCase(w,c)),n.withCase(w,'loc',true),w+(/[aeiou]$/.test(w)?'ia':'a')];return [...new Set(f)]}
function block(w){for(const f of forms(w)){reserved.add(f);for(const x of [f,n.spokenForm(f),...candidates(f)]){reserved.add(x);let p=ipa(x);if(p)sound.add(p)}}}
for(const e of entries)block(e.neo);
for(const w of [...Object.keys(B.legacy),...Object.keys(M.map),...Object.keys(D.replaced),...Object.keys(F.replaced),'ae','tei','sei','anei','teinei','seinei','a','ao','da','li','ne','hae'])block(w);
for(let i=0;i<10000;i++){let w=n.numberToNeo(i);reserved.add(w);sound.add(ipa(w));}
const g=require('../texts/genesis-lexicon.json');for(const e of [...Object.values(g.names),...Object.values(g.proposals)])block(e.neo);
// Edition-only roots are reserved as a frozen list, kept in the repository.
for(const w of require('../texts/manifesto-reserved.json'))block(w);
for(const e of active){const k=plain(n.pronounce(e.neo));if(!neutral.has(k))neutral.set(k,[]);neutral.get(k).push(e)}
const risk=new Set([...neutral.values()].filter(a=>a.length>1).flatMap(a=>a.map(e=>e.raiz)));
const neutralBlocked=new Set();for(const e of active){let p=n.pronounce(e.neo);if(p)neutralBlocked.add(plain(p))}
const long=w=>/([aeiou])\1/.test(w);
const oldCount=roots.filter(e=>long(e.neo)).length;
const map={}, details=[], replacements=[];
const score=e=>e.frequencia==='núcleo'?100000:e.frequencia==='alta'?10000:e.frequencia==='média'?5000:Number(e.frequencia)||0;
const eligible=roots.filter(e=>!protectedRoots.has(e.neo)&&families.get(e.neo).every(x=>x.neo.startsWith(e.neo)&&!x.isPlace&&!x.componentes?.length));
const good=w=>/^[ptkdgfshmnlraeiou]+$/.test(w)&&!/[u]$|(.)\1\1|[^aeiou]{3}|[aeiou]{4}/.test(w)&&ph.syllabify(w).length>=2;
function variants(w,needRisk){
 const out=[];const shorten=w.replace(/([aeiou])\1/g,'$1');if(shorten!==w)out.push(shorten);
 // If shortening alone would merge a word, preserve the family by changing
 // one vowel quality in the shortened stem. No consonant lottery.
 if(needRisk){
  for(let i=0;i<shorten.length;i++)if(/[aeio]/.test(shorten[i]))for(const v of 'aeio')if(v!==shorten[i]){
   const x=shorten.slice(0,i)+v+shorten.slice(i+1);if(!long(x))out.push(x);
  }
 }
 return [...new Set(out)].filter(x=>x!==w&&good(x));
}
function tryRoot(e,reason){
 const old=e.neo, family=families.get(old);
 if(map[old])return false;
 const opts=reason==='hiato'?hiatusVariants(old):variants(old,reason==='contraste'||reason==='prosódia de risco');
 for(const stem of opts){
  const formsNew=new Map(), localSound=new Map(), localNeutral=new Set();let ok=true;
  for(const member of family){
   const word=stem+member.neo.slice(old.length);
   if(!/^[ptkdgfshmnlraeiou]+(?:-[ptkdgfshmnlraeiou]+)*$/.test(word)||/(.)\1\1|u$/.test(word)){ok=false;break}
   for(const s of forms(word)){
    const p=ipa(s);
    if(reserved.has(s)||formsNew.has(s)||sound.has(p)||localSound.has(p)){ok=false;break}
    formsNew.set(s,member.neo);localSound.set(p,member.neo);
    // The speech generator itself rejects optional reductions colliding with any known or historical spelling.
   }
   if(!ok)break;
   if(!member.produtiva){let k=plain(ipa(word));if(neutralBlocked.has(k)||localNeutral.has(k)){ok=false;break}localNeutral.add(k)}
  }
  if(!ok)continue;
  for(const member of family){const neo=stem+member.neo.slice(old.length);map[member.neo]=neo;block(neo);replacements.push({...member,neo,raiz:stem,forma_34:member.neo,nota_prosodia:reason,harmonia:/[ei][^aeiou]*$/.test(neo)?'E':'A'});}
  for(const k of localNeutral)neutralBlocked.add(k);
  details.push({pt:e.pt,old,neo:stem,reason,entries:family.length});return true;
 }
 return false;
}
// First fix vulnerable contrasts. Keep high-frequency member whenever possible.
for(const group of [...neutral.values()].filter(a=>a.length>1)){
 const sorted=[...group].sort((a,b)=>score(a)-score(b)||a.neo.localeCompare(b.neo));
 for(const e of sorted.slice(0,-1)){const root=eligible.find(x=>x.neo===e.raiz);if(root)tryRoot(root,'contraste')}
}
// Then remove excess identical vowel length marks without touching other vowel sequences.
const target=Math.round(oldCount*.27);
for(const e of eligible.filter(x=>long(x.neo)).sort((a,b)=>score(a)-score(b)||a.neo.localeCompare(b.neo))){
 if(details.filter(x=>long(x.old)&&!long(x.neo)).length>=target)break;
 tryRoot(e,'prosódia');
}
// Second pass, only for remaining long words where simple shortening was blocked:
for(const e of eligible.filter(x=>long(x.neo)).sort((a,b)=>score(a)-score(b)||a.neo.localeCompare(b.neo))){
 if(details.filter(x=>long(x.old)&&!long(x.neo)).length>=target)break;
 tryRoot(e,'prosódia de risco');
}
// Reduce crowded non-identical vowel sequences selectively, not normal ai/ei/oi or all hiatus.
function hiatusVariants(w){
 let out=[];
 for(let i=1;i<w.length;i++)if(/[aeou]/.test(w[i-1])&&/[aeou]/.test(w[i])&&w[i-1]!==w[i]){
  for(const j of [i,i-1]){const x=w.slice(0,j)+w.slice(j+1);if(good(x)&&!long(x))out.push(x)}
 }
 return [...new Set(out)];
}
let hi=0;
for(const e of eligible.filter(x=>!long(x.neo)&&(/[aeiou]{3}/.test(x.neo)||(x.neo.match(/[aeou]{2}/g)||[]).length>=2)).sort((a,b)=>score(a)-score(b)||a.neo.localeCompare(b.neo))){
 if(hi>=300)break;if(tryRoot(e,'hiato'))hi++;
}
fs.writeFileSync(path.join(__dirname,'../src/data/neo-v35.json'),JSON.stringify({version:'3.5',map,entries:replacements,roots:details,method:'family-level, case and pronunciation checks'},null,2)+'\n');
console.log({roots:details.length,forms:replacements.length,longBefore:oldCount,longRemoved:details.filter(x=>long(x.old)&&!long(x.neo)).length,contrast:details.filter(x=>x.reason==='contraste').length});
