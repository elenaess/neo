/* Neo 3: canonical phonology, roots, and reversible case morphology.
   Portuguese inflection is an input/output aid, never a source of Neo spelling. */
const BASE=require('../data/neo-v3.json');
const REVISION=require('../data/neo-v31-migration.json');
const migration=REVISION.map;
const NEO33=require('../data/neo-v33.json');
const revised=BASE.entries.map(e=>({...e,neo:migration[e.neo]||e.neo,raiz:migration[e.raiz]||e.raiz}));
const NEO34=require('../data/neo-v34.json');
const newer=NEO34.replaced;
const upgrade=w=>newer[w]||w;
const replacements={...Object.fromEntries(Object.entries(NEO33.replaced).map(([k,v])=>[k,upgrade(v)])),...newer};
// The creator explicitly reassigned Naasko from adherent to ideology.
replacements.naasko='naasko';
const merged34=[...revised.filter(e=>!Object.hasOwn(replacements,e.neo)),...NEO33.entries.filter(e=>!Object.hasOwn(newer,e.neo)),...NEO34.entries];
const baseline35=typeof process!=='undefined'&&process.env?.NEO35_BASE==='1';
const NEO35=baseline35?{map:{},entries:[]}:require('../data/neo-v35.json');
for(const [k,v] of Object.entries(replacements))replacements[k]=NEO35.map[v]||v;
Object.assign(replacements,NEO35.map);
const merged=[...merged34.filter(e=>!Object.hasOwn(NEO35.map,e.neo)),...NEO35.entries];
const updatedRoots=merged.filter(e=>e.derivacao==='base');
const DATA={meta:{...REVISION.meta,version:baseline35?'3.4':'3.5',root_count:updatedRoots.length,reformed_roots:updatedRoots.filter(e=>e.origem==='reformulada').length,new_roots:updatedRoots.filter(e=>e.origem==='nova').length,active_entries:merged.filter(e=>!e.produtiva).length,total_entries:merged.length},entries:merged,legacy:{...Object.fromEntries(Object.entries(BASE.legacy).map(([k,v])=>[k,replacements[migration[v]||v]||migration[v]||v])),...Object.fromEntries(Object.entries(migration).map(([k,v])=>[k,replacements[v]||v])),...replacements}};
// Former Neo 2 word for the adherent retains its original meaning.
if(BASE.legacy.lose==='naasko')DATA.legacy.lose='naaskoner';
const PT_VERBS=require('../data/pt-verb-forms.json');
const {norm,createLexiconIndex,searchLexiconPage:searchPage}=require('./lexiconSearch');
const {formatAnalysis}=require('./analysisFormatter');
const phonology=require('./phonology');
const {createSpeechIndex,candidates:oralCandidates}=require('./speech');
const compactSpeech=require('./compactSpeech');
const FLUENT=require('./fluentData')(DATA.entries);
const strictFluency=require('./strictFluency');
const fluentForward=new Map(FLUENT.forms),fluentReverse=new Map([...(FLUENT.history||[]),...FLUENT.forms.map(([a,b])=>[b,a])]);
const ALL_ENTRIES=DATA.entries;
const LEXICON=ALL_ENTRIES.filter(e=>!e.produtiva);
const PT=new Map(), NEO=new Map(ALL_ENTRIES.map(e=>[e.neo,e]));
for(const e of LEXICON){
  const k=norm(e.pt);
  if(!PT.has(k))PT.set(k,e);
  if(e.lemma_pt&&!PT.has(norm(e.lemma_pt)))PT.set(norm(e.lemma_pt),e);
}
const PLACE_PT=new Map(LEXICON.filter(e=>e.isPlace).map(e=>[norm(e.pt),e]));
for(const [alias,neo] of Object.entries(NEO33.aliases))PLACE_PT.set(alias,NEO.get(upgrade(neo)));
const maxPlaceWords=Math.max(...[...PLACE_PT.keys()].map(x=>x.split(' ').length));
const META=DATA.meta;
const DOMAINS=[...new Set(LEXICON.map(e=>e.dominio))].sort();
Object.assign(META,{derived_entries:ALL_ENTRIES.length-META.root_count,template_entries:ALL_ENTRIES.length-LEXICON.length,double_vowels_roots:updatedRoots.filter(e=>/[aeiou]{2}/.test(e.neo)).length,domains:DOMAINS});
const INDEX=createLexiconIndex(LEXICON);
const FULL_INDEX=createLexiconIndex(ALL_ENTRIES);
const PRON={eu:'ae',mim:'ae',tu:'tei',voce:'tei',ele:'sei',ela:'sei',nos:'anei',voces:'teinei',eles:'seinei',elas:'seinei'};
const PRO_BACK={ae:'eu',tei:'você',sei:'ele/ela',anei:'nós',teinei:'vocês',seinei:'eles/elas'};
const PERSON={ae:'mi',tei:'si',sei:'si',anei:'ni',teinei:'zi',seinei:'zi'};
const POSS_PT={meu:'ae',minha:'ae',meus:'ae',minhas:'ae',teu:'tei',tua:'tei',teus:'tei',tuas:'tei',seu:'tei',sua:'tei',seus:'tei',suas:'tei',dele:'sei',dela:'sei',deles:'seinei',delas:'seinei',nosso:'anei',nossa:'anei',nossos:'anei',nossas:'anei'};
const CASES={erg:['ka','ke'],poss:['na','ne'],dat:['ra','re'],ins:['ta','te'],loc:['la','le']};
const CASE_PT={de:'poss',do:'poss',da:'poss',dos:'poss',das:'poss',para:'dat',ao:'dat',aos:'dat','à':'dat','às':'dat',com:'ins',por:'ins',pelo:'ins',pela:'ins',pelos:'ins',pelas:'ins',em:'loc',no:'loc',na:'loc',nos:'loc',nas:'loc',num:'loc',numa:'loc',nuns:'loc',numas:'loc'};
const CASE_GLOSS={poss:'de ',dat:'para ',ins:'com ',loc:'em ',erg:''};
const ARTICLES=new Set(['o','a','os','as','um','uma','uns','umas']);
const CONNECTORS=new Set(['e','ou','mas','porque','porem','quando','enquanto','embora','se']);
const MARKERS={past:'da',future:'ao',present:'a',plural:'li',negative:PT.get('nao').neo};
const vowel=/[aeiou]$/i;
const isPunct=x=>/^[.,!?;:()[\]{}"“”‘’«»—–]+$/.test(x);
const tokens=s=>String(s??'').match(/[\p{L}\p{M}0-9_]+(?:-[\p{L}\p{M}0-9_]+)*|\.{3}|[.,!?;:()[\]{}"“”‘’«»—–]/gu)||[];
const surface=parts=>parts.filter(Boolean).join(' ').replace(/\s+([.,!?;:)\]}»”’])/g,'$1').replace(/([(\[{«“‘])\s+/g,'$1').trim();
const lex=pt=>PT.get(norm(pt))?.neo;
function harmony(w){const m=w.match(/[aeiou](?!.*[aeiou])/i);return m&&'ei'.includes(m[0].toLowerCase())?1:0}
function withCase(w,k,place=false){
  if(!k)return w;
  if(k==='loc'&&place)return w+(vowel.test(w)?'la':'ia');
  const h=harmony(w), link=vowel.test(w)?'':h?'e':'a';
  return w+link+CASES[k][h];
}
const CASE_BACK=new Map();
for(const w of [...NEO.keys(),...Object.keys(PRO_BACK)]){
  for(const k of Object.keys(CASES)){
    const s=withCase(w,k);
    if(!CASE_BACK.has(s))CASE_BACK.set(s,{base:w,case:k});
  }
  const p=withCase(w,'loc',true);
  if(!CASE_BACK.has(p))CASE_BACK.set(p,{base:w,case:'loc'});
}
for(const [old,neo] of Object.entries(replacements))if(old!==neo){
  for(const oral of oralCandidates(old))if(!NEO.has(oral)&&!CASE_BACK.has(oral)&&!Object.hasOwn(DATA.legacy,oral))DATA.legacy[oral]=neo;
  for(const k of Object.keys(CASES)) {
    const historical=withCase(old,k);
    if(!NEO.has(historical)&&!CASE_BACK.has(historical))DATA.legacy[historical]=withCase(neo,k);
    for(const oral of oralCandidates(historical))if(!NEO.has(oral)&&!CASE_BACK.has(oral)&&!Object.hasOwn(DATA.legacy,oral))DATA.legacy[oral]=withCase(neo,k);
  }
  if(NEO.get(neo)?.isPlace||Object.hasOwn(NEO35.map,old)){
    const historical=withCase(old,'loc',true), target=withCase(neo,'loc',true);
    for(const alias of [historical,...oralCandidates(historical)])if(!NEO.has(alias)&&!CASE_BACK.has(alias))DATA.legacy[alias]=target;
  }
}
function fuse(w){const s=w+(vowel.test(w)?'ia':'a');return NEO.has(s)||CASE_BACK.has(s)?w+' a':s}
for(const [old,neo] of Object.entries(NEO35.map)){
  const historical=old+(vowel.test(old)?'ia':'a'), target=fuse(neo);
  if(!target.includes(' ')&&!NEO.has(historical)&&!CASE_BACK.has(historical)){
    for(const alias of [historical,...oralCandidates(historical)])if(!NEO.has(alias)&&!CASE_BACK.has(alias)&&!Object.hasOwn(DATA.legacy,alias))DATA.legacy[alias]=target;
  }
}
function unfuse(w){
  for(const ending of ['ia','a'])if(w.endsWith(ending)){
    const b=w.slice(0,-ending.length);if((NEO.has(b)||PRO_BACK[b])&&fuse(b)===w)return b;
  }
  return null;
}
// Keep the existing numerical concept, with newly spelled units/tens and explicit boundaries.
const UNIT_PT=['zero','um','dois','três','quatro','cinco','seis','sete','oito','nove'];
const TEN_PT=['','dez','vinte','trinta','quarenta','cinquenta','sessenta','setenta','oitenta','noventa'];
const UNIT=UNIT_PT.map(lex), TEN=TEN_PT.map(x=>x?lex(x):'');
const NUM_REVERSE=new Map();
function numberToNeo(n){
  if(!Number.isInteger(n)||n<0||n>9999)return String(n);
  if(n<10)return UNIT[n];
  if(n<100){const u=n%10,t=Math.floor(n/10);return u?UNIT[u]+'-'+TEN[t]:TEN[t]}
  if(n<1000){const h=Math.floor(n/100),r=n%100;return (h===1?lex('cem'):UNIT[h]+'-'+lex('cem'))+(r?'-'+numberToNeo(r):'')}
  const h=Math.floor(n/1000),r=n%1000;return (h===1?lex('mil'):UNIT[h]+'-'+lex('mil'))+(r?'-'+numberToNeo(r):'');
}
for(let i=0;i<=9999;i++)NUM_REVERSE.set(numberToNeo(i),i);
// The written lexicon remains stable. Build a reversible oral register for
// complete words and their surface morphology, not arbitrary foreign input.
const speechKnown=new Set([...NEO.keys(),...CASE_BACK.keys(),...Object.keys(PRO_BACK),...NUM_REVERSE.keys(),...Object.values(MARKERS)]);
for(const w of [...NEO.keys(),...Object.keys(PRO_BACK)])speechKnown.add(fuse(w));
for(const e of ALL_ENTRIES)if(e.classe==='adjetivo')speechKnown.add(e.neo+'-ae');
speechKnown.delete('');for(const w of speechKnown)if(w.includes(' '))speechKnown.delete(w);
const speech=createSpeechIndex(speechKnown,DATA.legacy);
function spokenForm(word){const w=String(word??''), low=w.toLowerCase(), translated=speech.form(low);
  if(translated===low)return w;
  if(w===w.toUpperCase())return translated.toUpperCase();
  return /^[A-Z]/.test(w)?translated[0].toUpperCase()+translated.slice(1):translated;
}
let compactIndex;
function getCompactIndex(){
  if(!compactIndex)compactIndex=compactSpeech.createCompactIndex({known:speechKnown,legacy:DATA.legacy,spoken:spokenForm,numberToNeo});
  return compactIndex;
}
function compactAudit(){return getCompactIndex().report;}
function expandCompactWord(word){
  const w=String(word),original=getCompactIndex().reverse.get(w.toLowerCase());
  if(!original)return w;
  return /^[A-Z]/.test(w)?original[0].toUpperCase()+original.slice(1):original;
}
function fluentForm(word){const w=String(word??''),alias=fluentForward.get(w.toLowerCase());if(!alias)return spokenForm(w);return w===w.toUpperCase()?alias.toUpperCase():/^[A-Z]/.test(w)?alias[0].toUpperCase()+alias.slice(1):alias;}
let strictIndex;
function getStrictIndex(){
 if(!strictIndex)strictIndex=strictFluency.build({known:speechKnown,legacy:DATA.legacy,oral:[...speech.forward],compact:getCompactIndex().report.filter(x=>x.alias).map(x=>[x.source,x.alias]),numerals:new Set(NUM_REVERSE.keys()),forms:FLUENT.forms,history:FLUENT.history||[],roots:new Set(updatedRoots.map(e=>e.neo)),spoken:spokenForm});
 return strictIndex;
}
function strictForm(word){
 const w=String(word), low=w.toLowerCase(), index=getStrictIndex();
 if(index.blocked.has(low))return null;
 const alias=index.forward.get(low)||fluentForm(w);
 if(strictFluency.issues(alias).length&&!index.exceptions.has(low))return null;
 return w===w.toUpperCase()?alias.toUpperCase():/^[A-Z]/.test(w)?alias[0].toUpperCase()+alias.slice(1):alias;
}
function strictPronunciation(word){const form=strictForm(word);return form?phonology.pronounce(form,true):'';}
function strictCanonical(word){
 const low=String(word).toLowerCase();
 return getStrictIndex().reverse.get(low)||fluentReverse.get(low)||speech.reverse.get(low)||(!NEO.has(low)&&!CASE_BACK.has(low)&&DATA.legacy[low])||word;
}
function strictAudit(){
 const i=getStrictIndex();return {changed:i.forward.size,blocked:i.blocked.size,exceptions:[...i.exceptions],unresolved:[...i.blocked],forms:[...i.forward]};
}
function fluentText(text){return String(text).replace(/[\p{L}\p{M}]+(?:-[\p{L}\p{M}]+)*/gu,fluentForm)}
function fluentPronunciation(word){return phonology.pronounce(fluentForm(word),true)}
function canonicalSpoken(word){return speech.canonical(String(word).toLowerCase())}
function spokenText(text){return String(text).replace(/[\p{L}\p{M}]+(?:-[\p{L}\p{M}]+)*/gu,spokenForm)}
function pronounce(word){return phonology.pronounce(spokenForm(word),true)}
function pronunciationGuide(word){return phonology.pronunciationGuide(spokenForm(word),true)}
function pronounceCanonical(word){return phonology.pronounce(word)}
function pronunciationGuideCanonical(word){return phonology.pronunciationGuide(word)}
// Optional easier onset for speakers whose native phonotactics reject sC.
function accessiblePronunciation(word){return phonology.pronounce(spokenForm(word).replace(/(^|-)s(?=[ptkdgfshmnlr])/g,'$1es'),true)}
const SPEECH_META={version:'3.2',surface_forms:speechKnown.size,oral_alternatives:speech.forward.size,lexical_alternatives:ALL_ENTRIES.filter(e=>speech.forward.has(e.neo)).length,root_alternatives:ALL_ENTRIES.filter(e=>e.derivacao==='base'&&speech.forward.has(e.neo)).length};

const NUM_PT=new Map(UNIT_PT.map((x,i)=>[norm(x),i]));
for(const [i,w] of ['dez','onze','doze','treze','quatorze','quinze','dezesseis','dezessete','dezoito','dezenove'].entries())NUM_PT.set(w,10+i);
for(let i=2;i<TEN_PT.length;i++)NUM_PT.set(TEN_PT[i],i*10);
for(const [i,w] of ['cem','duzentos','trezentos','quatrocentos','quinhentos','seiscentos','setecentos','oitocentos','novecentos'].entries())NUM_PT.set(w,100*(i+1));
for(const [w,n] of Object.entries({uma:1,duas:2,cento:100,mil:1000,catorze:14,dezasseis:16,dezassete:17}))NUM_PT.set(w,n);
function parseNumber(words,start){
  const first=words[start];if(/^\d+$/.test(first))return {n:Number(first),count:1};
  if(!NUM_PT.has(norm(first)))return null;
  let n=0,total=0,i=start;
  for(;i<words.length;i++){
    const w=norm(words[i]);
    if(w==='e'&&i>start&&NUM_PT.has(norm(words[i+1]||'')))continue;
    if(!NUM_PT.has(w))break;
    const x=NUM_PT.get(w);
    if(x===1000){total+=(n||1)*1000;n=0}else n+=x;
  }
  return {n:total+n,count:i-start};
}
const VERB_FORM=new Map(Object.entries(PT_VERBS.forms).map(([w,v])=>[norm(w),v]));
const CONJ=PT_VERBS.conjugations;
const PERSONS=['mi','si','ni','zi'];
const REG={
  ar:{present:['o','a','amos','am'],past:['ei','ou','amos','aram'],imperfect:['ava','ava','ávamos','avam'],subjunctive:['e','e','emos','em']},
  er:{present:['o','e','emos','em'],past:['i','eu','emos','eram'],imperfect:['ia','ia','íamos','iam'],subjunctive:['a','a','amos','am']},
  ir:{present:['o','e','imos','em'],past:['i','iu','imos','iram'],imperfect:['ia','ia','íamos','iam'],subjunctive:['a','a','amos','am']},
};
const NEW_FORMS=new Map();
for(const e of LEXICON){
  if(e.classe!=='verbo')continue;
  const lemma=norm(e.lemma_pt||e.pt), ending=lemma.slice(-2), stem=lemma.slice(0,-2);
  const reg=REG[ending];if(!reg)continue;
  const tables={...reg,future:['ei','á','emos','ão']};
  for(const [t,forms] of Object.entries(tables)){
    for(let i=0;i<forms.length;i++){
      let base=t==='future'?lemma:stem, suff=forms[i];
      if((ending==='ar'&&['e','ei','emos','em'].includes(suff))||(ending!=='ar'&&suff.startsWith('a'))){
        if(base.endsWith('c'))base=base.slice(0,-1)+'qu';
        if(base.endsWith('g'))base+='u';
        if(base.endsWith('ç')||base.endsWith('ç'))base=base.slice(0,-1)+'c';
      }
      const f=norm(base+suff);
      if(!NEW_FORMS.has(f))NEW_FORMS.set(f,{lemma,tense:t==='imperfect'?'past':t==='subjunctive'?'present':t,person:PERSONS[i],mood:t==='subjunctive'?'subjunctive':undefined});
    }
  }
}
for(const [lemma,tense,forms] of [
  ['ser','present',['sou','é','és','somos','são']],['ser','past',['era','eras','éramos','eram','fui','foi','fomos','foram','fosse','fossem']],
  ['estar','present',['estou','está','estás','estamos','estão']],['estar','past',['estava','estavam','estávamos','esteve','estive','estiveram','estivesse']],
  ['ter','past',['tive','teve','tinham','tinha','tivemos','tiveram']],['haver','past',['houve','havia','haviam']],['haver','present',['há']],['haver','future',['haja','hajam']],
  ['dizer','past',['disse','diziam','dizia','disseram']],['fazer','past',['fez','fiz','faziam','fazia','fizeram']],['ver','past',['vi','viu','via','viam','viram']],
  ['poder','past',['podia','podiam','pôde']],['ir','past',['ia','iam','íamos']],['vir','past',['vinha','vinham']],
  ['querer','past',['queria','queriam']],['saber','past',['sabia','sabiam']],
])for(const w of forms)VERB_FORM.set(norm(w),{lemma,tense});
function verbInfo(raw){
  const k=norm(raw);
  // Accented é is copula; the conjunction e must never be treated as a verb.
  if(String(raw).toLowerCase()==='e')return null;
  if(String(raw).toLowerCase()==='é')return {lemma:'ser',tense:'present'};
  const entry=PT.get(k);
  if(entry?.classe==='verbo')return {lemma:entry.lemma_pt||entry.pt,tense:null,inf:true};
  return VERB_FORM.get(k)||NEW_FORMS.get(k)||null;
}
function singulars(k){
  const out=[];
  for(const [a,b] of [['oes','ao'],['aes','ao'],['ais','al'],['eis','el'],['is','il'],['ns','m'],['s','']])if(k.endsWith(a)&&k.length>a.length+1)out.push(k.slice(0,-a.length)+b);
  for(const w of [k,...out])if(w.endsWith('a'))out.push(w.slice(0,-1)+'o');
  return [...new Set(out)];
}
function findWord(raw,preferNominal=false){
  const k=norm(raw), direct=PT.get(k);
  if(['boa','boas','bons'].includes(k))return {entry:PT.get('bom'),plural:k.endsWith('s')};
  if(preferNominal&&direct&&direct.classe!=='verbo')return {entry:direct,plural:false};
  const info=verbInfo(raw);
  if(info&&(!direct||direct.classe==='verbo'||(!preferNominal&&info.tense&&VERB_FORM.has(k)))){
    const entry=PT.get(norm(info.lemma));
    if(entry?.classe==='verbo')return {entry,verb:info,plural:false};
  }
  if(direct)return {entry:direct,plural:false};
  for(const s of singulars(k)){
    const e=PT.get(s);if(e&&e.classe!=='verbo')return {entry:e,plural:k.endsWith('s')};
  }
  if(k.endsWith('mente')){
    const stem=k.slice(0,-5),e=PT.get(stem)||PT.get(stem.replace(/a$/,'o'));
    if(e?.classe==='adjetivo')return {entry:{...e,neo:e.neo+'-ae',pt:raw.toLowerCase(),classe:'advérbio'},plural:false};
  }
  if(info){const entry=PT.get(norm(info.lemma));if(entry)return {entry,verb:info,plural:false}}
  return null;
}
function wordUnit(raw,entry,extra={}){
  return {type:'word',pos:entry?.classe||'desconhecido',raw,neo:entry?.neo||raw,pt:entry?.pt||raw,entry,...extra};
}
function translateClause(words,strict=false){
  if(!words.length)return [];
  const units=[];let pending=null, neg=false, nominal=false;const grammarIssues=[];let negCount=0;
  const push=(u)=>{units.push(u);nominal=false};
  for(let i=0;i<words.length;i++){
    let raw=words[i],k=norm(raw),low=raw.toLowerCase();
    // Longest proper-name match before conjunctions, articles and prepositions.
    let placeMatch=null;
    for(let count=Math.min(maxPlaceWords,words.length-i);count>=1;count--){
      const name=words.slice(i,i+count).join(' ');const found=PLACE_PT.get(norm(name));
      if(found&&(!PT.has(norm(name))||PT.get(norm(name)).isPlace||/^[\p{Lu}]/u.test(name)||count>1)){
        placeMatch={found,count,name};break;
      }
    }
    if(placeMatch){
      const {found,count,name}=placeMatch;
      if(!pending&&units.at(-1)?.type==='verb'&&['morar','residir'].includes(norm(units.at(-1).lemma)))pending='loc';
      const u=wordUnit(name,found,{case:pending});if(pending){u.base=u.neo;u.neo=withCase(u.neo,pending,pending==='loc');}
      u.neo=u.neo[0].toUpperCase()+u.neo.slice(1);push(u);pending=null;i+=count-1;continue;
    }
    if(k==='nao'){neg=true;negCount++;continue}
    const pair=words.slice(i,i+2).map(norm).join(' ');
    if(['ta bem','esta bem','tudo bem','tudo bom'].includes(pair)){push(wordUnit(pair,PT.get('tudo bem')));i++;continue}
    if(pair==='atraves de'){push(wordUnit(pair,PT.get(pair)));i++;continue}
    if(raw.toLowerCase()==='nós'){/* personal pronoun, not contraction */}
    else if(CASE_PT[low]){if(strict&&pending)grammarIssues.push('preposições sucessivas sem complemento');pending=CASE_PT[low];nominal=true;continue}
    const num=parseNumber(words,i);
    if(num&&(!['um','uma','uns','umas'].includes(low)||words.length===1||num.count>1)){
      if(strict&&pending)grammarIssues.push('caso nominal de numeral não implementado');push({type:'numeral',pos:'numeral',raw:words.slice(i,i+num.count).join(' '),neo:numberToNeo(num.n),pt:String(num.n),value:num.n,case:pending});pending=null;i+=num.count-1;continue;
    }
    if(ARTICLES.has(low)){nominal=true;continue}
    if(POSS_PT[k]){
      const base=POSS_PT[k];push({type:'word',pos:'pronome',neo:withCase(base,'poss'),base,case:'poss',pt:raw,raw});continue;
    }
    if(PRON[k]){const base=PRON[k];push({type:'word',pos:'pronome',neo:withCase(base,pending),base,case:pending,pt:raw,raw});pending=null;continue}
    const hit=findWord(raw,nominal||!!pending);
    if(hit?.verb){
      const v=hit.verb;if(strict&&pending)grammarIssues.push('preposição antes de verbo sem construção licenciada');if(strict&&(v.gerund||v.participle||v.mood==='subjunctive'||v.tense&&!['past','present','future'].includes(v.tense)))grammarIssues.push('aspecto ou modo verbal requer revisão contextual');push({type:'verb',pos:'verbo',neo:hit.entry.neo,lemma:v.lemma,pt:hit.entry.pt,tense:v.tense||'present',raw,entry:hit.entry,inf:v.inf,person:v.person,gerund:v.gerund});pending=null;continue;
    }
    const entry=hit?.entry;
    if(!pending&&/^[A-ZÁÉÍÓÚÂÊÔÃÕÇ]/u.test(raw)&&units.at(-1)?.type==='verb'&&['morar','residir'].includes(norm(units.at(-1).lemma)))pending='loc';
    let u=wordUnit(raw,entry,{plural:hit?.plural||false,case:pending});
    if(pending){u.base=u.neo;u.neo=withCase(u.neo,pending,pending==='loc'&&(entry?.isPlace||(!entry&&/^[A-ZÁÉÍÓÚÂÊÔÃÕÇ]/u.test(raw))));}
    push(u);pending=null;
  }
  if(!units.length&&neg&&!pending&&negCount===1)return [{type:'negation',neo:MARKERS.negative,pt:'não',pos:'partícula'}];
  const finite=units.filter(x=>x.type==='verb'&&!x.inf);
  if(strict&&negCount>1)grammarIssues.push('escopo de negação múltipla não resolvido');
  if(finite.length>1)grammarIssues.push('mais de um verbo finito sem divisão segura de oração');
  if(pending)grammarIssues.push('preposição sem complemento reconhecido');
  if(strict&&finite.length===1){const verb=finite[0], at=units.indexOf(verb);const explicit=units.slice(0,at).some(x=>['substantivo','pronome','desconhecido'].includes(x.pos)&&!x.case);if(!explicit&&['mi','ni'].includes(verb.person)){const pt=verb.person==='mi'?'eu':'nós';const base=PRON[norm(pt)];units.unshift({type:'word',pos:'pronome',neo:base,base,pt,raw:pt,inferred:true});}else if(!explicit&&at===0&&units.length===1)grammarIssues.push('sujeito ou pessoa verbal não resolvidos');}
  if(grammarIssues.length){if(units.length)units[0].grammarIssues=grammarIssues;else if(strict)return [{type:'diagnostic',neo:'',pt:words.join(' '),raw:words.join(' '),grammarIssues}];}
  let fi=units.findIndex(x=>x.type==='verb'), out;
  const first=units[fi], rest=units.filter(x=>x.type!=='verb');
  const verbs=units.filter(x=>x.type==='verb');
  const copula=verbs.length===1&&['ser','estar'].includes(norm(first.lemma))&&!first.inf;
  if(copula){
    out=rest;
    if(neg)out.push({type:'negation',neo:MARKERS.negative,pt:'não',pos:'partícula'});
    if(first.tense==='present'&&!neg&&out.length){
      const u=out.pop();out.push({...u,neo:fuse(u.neo),type:'copula-fusion',base:u.neo,explanation:'cópula presente fundida'});
    }else out.push({type:'tense',neo:MARKERS[first.tense],tense:first.tense,pt:first.tense==='past'?'passado':first.tense==='future'?'futuro':'presente'});
  }else if(fi>=0){
    const pre=units.slice(0,fi).filter(x=>x.type!=='verb'),post=units.slice(fi+1).filter(x=>x.type!=='verb');
    const subject=pre.find(x=>['substantivo','pronome','desconhecido'].includes(x.pos)&&!x.case);
    const direct=post.some(x=>['substantivo','pronome','desconhecido'].includes(x.pos)&&!x.case);
    if(subject&&direct){subject.base=subject.neo;subject.neo=withCase(subject.neo,'erg');subject.case='erg'}
    let tense=first.tense, chain=verbs;
    if(verbs.length>1&&norm(first.lemma)==='ir'&&first.tense==='present'){tense='future';chain=verbs.slice(1)}
    out=[...pre,...post];
    if(tense!=='present')out.push({type:'tense',neo:MARKERS[tense],tense,pt:tense==='past'?'passado':'futuro'});
    if(neg)out.push({type:'negation',neo:MARKERS.negative,pt:'não',pos:'partícula'});
    out.push(...chain);
  }else{out=units;if(neg)out.push({type:'negation',neo:MARKERS.negative,pt:'não',pos:'partícula'})}
  return out.flatMap((u,i)=>{
    const prev=out[i-1], plural=u.plural&&!(prev?.type==='numeral'&&prev.value>1);
    return plural?[{type:'plural',neo:'li',pt:'plural'},u]:[u];
  });
}
function hasVerb(ws){
  let nominal=false;
  for(const w of ws){
    const k=w.toLowerCase();
    if(ARTICLES.has(k)||CASE_PT[k]){nominal=true;continue}
    const hit=findWord(w,nominal);
    if(hit?.verb&&!hit.verb.inf)return true;
    nominal=false;
  }
  return false;
}
function ptSequence(words,strict=false){
  const all=[];let from=0;
  // Collapse multiword geographic names first, so 'e' in a country name
  // cannot be mistaken for a coordination between clauses.
  const compact=[];
  for(let i=0;i<words.length;i++){
    let matched=false;
    for(let count=Math.min(maxPlaceWords,words.length-i);count>=2;count--){
      const name=words.slice(i,i+count).join(' ');
      if(PLACE_PT.has(norm(name))){compact.push(name);i+=count-1;matched=true;break}
    }
    if(!matched)compact.push(words[i]);
  }
  words=compact;
  for(let i=1;i<words.length-1;i++){
    const k=norm(words[i]);
    if(!CONNECTORS.has(k)||words[i].toLowerCase()==='é')continue;
    if(k==='e'&&NUM_PT.has(norm(words[i-1]))&&NUM_PT.has(norm(words[i+1])))continue;
    if(hasVerb(words.slice(from,i))&&hasVerb(words.slice(i+1))){
      all.push(...translateClause(words.slice(from,i),strict),wordUnit(words[i],PT.get(k),{type:'function'}));from=i+1;
    }
  }
  all.push(...translateClause(words.slice(from),strict));return all;
}
function translatePtToNeo(text,{register='standard'}={}){
  const analysis=[];let segment=[];
  const flush=()=>{analysis.push(...ptSequence(segment,register==='strict'));segment=[]};
  for(const w of tokens(text)){if(isPunct(w)){flush();analysis.push({type:'punct',neo:w,raw:w,pt:w})}else segment.push(w)}
  flush();
  let beginning=/^\s*[\p{Lu}]/u.test(String(text))||analysis.some(x=>x.type==='verb'||x.type==='copula-fusion'||x.type==='tense'||/[.!?]/.test(x.neo)&&x.type==='punct');
  for(const x of analysis){
    if(x.type==='punct'){if(/^[.!?]+$/.test(x.neo))beginning=true;continue}
    if(beginning){x.neo=x.neo.charAt(0).toUpperCase()+x.neo.slice(1);beginning=false}
  }
  const textOut=surface(analysis.map(x=>x.neo)),standardSpokenText=spokenText(textOut);
  if(register==='strict'&&!baseline35){
    const diagnostics=[], words=[];
    for(const x of analysis){
      if(x.type==='punct'||x.type==='numeral'&&/^\d+$/.test(x.neo)){words.push(x.neo);continue;}
      if(x.grammarIssues)for(const reason of x.grammarIssues)diagnostics.push({source:x.raw||x.pt,reason});
      if(x.type==='diagnostic')continue;
      if(x.pos==='desconhecido'){diagnostics.push({source:x.raw,reason:'vocabulário não registrado'});continue;}
      const form=strictForm(x.neo);
      if(form===null){diagnostics.push({source:x.raw||x.pt,canonical:x.neo,reason:'forma sem alternativa fonética aprovada',issues:strictFluency.issues(fluentForm(x.neo))});continue;}
      words.push(form);
    }
    const approved=diagnostics.length===0;
    const result=approved?surface(words):'';
    return {text:result,spokenText:result,canonicalText:textOut,standardSpokenText,register,analysis,approved,diagnostics};
  }
  if(register==='fluent'&&!baseline35)return {text:textOut,spokenText:fluentText(textOut),standardSpokenText,register,analysis};
  if(register==='compact'&&!baseline35&&analysis.length){
    const reduced=compactSpeech.compactUnits(analysis,getCompactIndex(),spokenText);
    return {text:textOut,spokenText:surface(reduced.words),standardSpokenText,compactChanges:reduced.changes,register,analysis};
  }
  return {text:textOut,spokenText:standardSpokenText,analysis};
}
function pluralPt(w){
  if(w.endsWith('m'))return w.slice(0,-1)+'ns';
  if(w.endsWith('ão'))return w.slice(0,-2)+'ões';
  if(w.endsWith('al'))return w.slice(0,-2)+'ais';
  if(w.endsWith('el'))return w.slice(0,-2)+'éis';
  if(w.endsWith('il'))return w.slice(0,-2)+'is';
  return w+'s';
}
function conjugate(lemma,tense,person){
  const l=norm(lemma),p=person||'si';
  if(l==='haver')return {present:'há',past:'houve',future:'haverá'}[tense];
  if(CONJ[l]?.[tense]?.[p])return CONJ[l][tense][p];
  const stem=lemma.slice(0,-2),ending=l.slice(-2),reg=REG[ending],i=PERSONS.indexOf(p);
  if(tense==='future')return lemma+['ei','á','emos','ão'][Math.max(i,0)];
  return reg?stem+reg[tense==='past'?'past':'present'][Math.max(i,0)]:lemma;
}
function decodeNeo(w){
  const k=w.toLowerCase(), direct=NEO.get(k);
  if(direct)return {entry:direct,base:k};
  if(PRO_BACK[k])return {pron:PRO_BACK[k],base:k};
  const c=CASE_BACK.get(k);
  if(c){if(PRO_BACK[c.base])return {pron:PRO_BACK[c.base],...c};return {...c,entry:NEO.get(c.base)}}
  if(k.endsWith('-ae')){const e=NEO.get(k.slice(0,-3));if(e)return {base:k,entry:{...e,classe:'advérbio',pt:(e.pt.endsWith('o')?e.pt.slice(0,-1)+'a':e.pt)+'mente'}}}
  if(DATA.legacy[k]){const target=DATA.legacy[k],e=NEO.get(target);if(e)return {entry:e,base:e.neo,legacy:true};const c=CASE_BACK.get(target);if(c)return {...c,entry:NEO.get(c.base),legacy:true}}
  if(/^[A-ZÁÉÍÓÚÂÊÔÃÕÇ]/u.test(w)&&/ia$/i.test(w)&&w.length>4)return {base:w.slice(0,-2),case:'loc',proper:true};
  if(/^[A-ZÁÉÍÓÚÂÊÔÃÕÇ]/u.test(w)&&/la$/i.test(w)&&w.length>4)return {base:w.slice(0,-2),case:'loc',proper:true};
  return {base:w};
}
function backClause(words){
  let tense='present', neg=false, plural=false,copula=false;const units=[];
  for(let i=0;i<words.length;i++){
    let w=words[i].toLowerCase();
    if(w==='li'){plural=true;continue}
    if(w==='da'||w==='ao'||w==='a'){tense=w==='da'?'past':w==='ao'?'future':'present';if(w==='a')copula=true;continue}
    if(w===MARKERS.negative){neg=true;continue}
    if(NUM_REVERSE.has(w)){units.push({pt:String(NUM_REVERSE.get(w)),pos:'numeral',raw:w,value:NUM_REVERSE.get(w)});continue}
    if(i===words.length-1&&!NEO.has(w)&&!CASE_BACK.has(w)){
      const b=unfuse(w);if(b){w=b;copula=true}
    }
    const a=decodeNeo(w===words[i].toLowerCase()?words[i]:w);
    let pt=a.entry?.pt||a.pron||a.base;
    const pos=a.entry?.classe||(a.pron?'pronome':'desconhecido');
    const isPlural=plural||(units.at(-1)?.pos==='numeral'&&units.at(-1)?.value>1);
    if(isPlural&&pos==='substantivo')pt=pluralPt(pt);plural=false;
    if(a.case){
      const possess={ae:'meu/minha',tei:'seu/sua',sei:'dele/dela',anei:'nosso/nossa',teinei:'de vocês',seinei:'deles/delas'};
      pt=a.pron&&a.case==='poss'?possess[a.base]:(CASE_GLOSS[a.case]||'')+pt;
    }
    units.push({pt,pos,base:a.base,case:a.case,raw:w,plural:isPlural,lemma:a.entry?.lemma_pt||a.entry?.pt});
  }
  if(!units.length)return neg?'não':'';
  const verbs=units.filter(x=>x.pos==='verbo'), others=units.filter(x=>x.pos!=='verbo');
  if(verbs.length){
    const subject=others.find(x=>x.case==='erg')||others.find(x=>!x.case&&['substantivo','pronome','desconhecido'].includes(x.pos));
    const subjectGroup=subject?[subject]:[];
    if(subject&&!subject.case){let at=others.indexOf(subject)+1;while(others[at]?.pt==='e'&&others[at+1]&&!others[at+1].case&&['substantivo','pronome'].includes(others[at+1].pos)){subjectGroup.push(others[at],others[at+1]);at+=2}}
    const person=subjectGroup.length>1?'zi':PERSON[subject?.base]||(subject?.plural?'zi':'si');
    const obj=others.filter(x=>!subjectGroup.includes(x)).map(x=>x.pt);
    if(!subject&&others.length===0&&tense==='present'&&!neg)return verbs.map(x=>x.lemma).join(' ');
    return [subjectGroup.map(x=>x.pt).join(' '),neg?'não':null,conjugate(verbs[0].lemma,tense,person),...verbs.slice(1).map(x=>x.lemma),...obj].filter(Boolean).join(' ');
  }
  if((copula||tense!=='present')&&others.length){
    const subj=others.slice(0,-1),pred=others.at(-1),p=PERSON[subj[0]?.base]||'si';
    const cp={mi:['sou','era','serei'],si:['é','era','será'],ni:['somos','éramos','seremos'],zi:['são','eram','serão']}[p];
    return [...subj.map(x=>x.pt),neg?'não':null,cp[tense==='past'?1:tense==='future'?2:0],pred.pt].filter(Boolean).join(' ');
  }
  return [...(neg?['não']:[]),...others.map(x=>x.pt)].join(' ');
}
function neoSequence(words){
  const out=[];let from=0;
  const start=NEO.get(words[0]?.toLowerCase());
  if(start&&CONNECTORS.has(norm(start.pt))&&words.length>1){out.push(start.pt);from=1}
  for(let i=Math.max(1,from+1);i<words.length-1;i++){
    const w=words[i].toLowerCase(),e=NEO.get(w);
    if(!e||!CONNECTORS.has(norm(e.pt)))continue;
    const verbIn=arr=>arr.some(x=>decodeNeo(x).entry?.classe==='verbo');
    if(verbIn(words.slice(from,i))&&verbIn(words.slice(i+1))){out.push(backClause(words.slice(from,i)),e.pt);from=i+1}
  }
  out.push(backClause(words.slice(from)));return out.join(' ');
}
function analyzeNeoWord(word){
  const low=String(word).toLowerCase();
  const w=getStrictIndex().reverse.get(low)||fluentReverse.get(low)||speech.reverse.get(low)||low;
  const marker={a:['presente / ser','tempo'],da:['passado','tempo'],ao:['futuro','tempo'],li:['plural','plural'],[MARKERS.negative]:['não','negação']};
  if(marker[w])return {base:w,pt:marker[w][0],classe:marker[w][1],known:true};
  if(NUM_REVERSE.has(w)||/^\d+$/.test(w))return {base:w,pt:String(NUM_REVERSE.get(w)??w),classe:'numeral',known:true};
  const d=decodeNeo(w);
  if(d.entry||d.pron)return {base:d.base,pt:d.entry?.pt||d.pron,classe:d.entry?.classe||'pronome',case:d.case,known:true,legacy:!!d.legacy,canonical:d.legacy?(DATA.legacy[w]||w):w};
  const target=DATA.legacy[w]||w;
  const b=unfuse(target);
  if(b){const e=NEO.get(b);return {base:b,pt:e?.pt||PRO_BACK[b],classe:e?.classe||'pronome',copula:true,known:true,canonical:target};}
  return {base:w,pt:w,classe:'desconhecido',known:false};
}
function translateNeoToPt(text,{register='standard'}={}){
  let segment=[],parts=[];const analysis=[];
  const flush=()=>{if(segment.length){parts.push(neoSequence(segment));for(const w of segment){const d=decodeNeo(w);analysis.push(wordUnit(w,d.entry,{neo:w,pt:d.entry?.pt||d.pron||w,case:d.case,base:d.base}))}segment=[]}};
  for(const token of tokens(text)){
    if(isPunct(token)){flush();parts.push(token);continue}
    const w=register==='compact'&&!baseline35?expandCompactWord(token):token;
    segment.push((register==='strict'?strictCanonical(w):strictIndex?.reverse.get(w.toLowerCase()))||fluentReverse.get(w.toLowerCase())||speech.reverse.get(w.toLowerCase())||(!NEO.has(w.toLowerCase())&&!CASE_BACK.has(w.toLowerCase())&&DATA.legacy[w.toLowerCase()])||w);
  }flush();
  let output=surface(parts);
  if(/^\s*[\p{Lu}]/u.test(String(text))||/[.!?]/.test(String(text)))output=output.replace(/(^|[.!?]\s+)([“‘«(]*)([\p{Ll}])/gu,(_,a,b,c)=>a+b+c.toUpperCase());
  return {text:output,analysis};
}
function searchLexiconPage(query,options={}){
  // Productive templates are opt-in; they are no longer masquerading as dictionary roots.
  const index=options.includeProductive?FULL_INDEX:INDEX;
  if(query&&getStrictIndex().reverse.has(String(query).toLowerCase().trim()))return searchPage(index,strictIndex.reverse.get(String(query).toLowerCase().trim()),options);
  if(query&&fluentReverse.has(String(query).toLowerCase().trim()))return searchPage(index,fluentReverse.get(String(query).toLowerCase().trim()),options);
  if(query&&PLACE_PT.has(norm(query)))return searchPage(index,PLACE_PT.get(norm(query)).neo,options);
  if(query&&speech.reverse.has(norm(query)))return searchPage(index,speech.reverse.get(norm(query)),options);
  const page=searchPage(index,query,options);
  if(!page.total&&query&&DATA.legacy[norm(query)])return searchPage(index,DATA.legacy[norm(query)],options);
  return page;
}
function searchLexicon(query,options={}){return searchLexiconPage(query,{...options,offset:0,limit:100}).items}
function migrateLegacyWord(word){return DATA.legacy[String(word).toLowerCase()]||null}
module.exports={compactAudit,expandCompactWord,analyzeNeoWord,LEXICON,ALL_ENTRIES,META,DOMAINS,translatePtToNeo,translateNeoToPt,searchLexicon,searchLexiconPage,formatAnalysis,withCase,numberToNeo,migrateLegacyWord,MARKERS,pronounce,pronunciationGuide,pronounceCanonical,pronunciationGuideCanonical,spokenForm,spokenText,canonicalSpoken,accessiblePronunciation,SPEECH_META};

// Read-only inventory snapshot for offline phonological audits; never modifies the translator.
module.exports.auditInventory=()=>({known:[...speechKnown],legacy:{...DATA.legacy},oral:[...speech.forward],compact:getCompactIndex().report.filter(x=>x.alias).map(x=>x.alias)});

module.exports.fluentForm=fluentForm;module.exports.fluentText=fluentText;module.exports.fluentPronunciation=fluentPronunciation;module.exports.FLUENT_META=FLUENT.stats;module.exports.FLUENT_DATA=FLUENT;

module.exports.strictPronunciation=strictPronunciation;module.exports.strictForm=strictForm;module.exports.strictAudit=strictAudit;module.exports.strictCanonical=strictCanonical;
