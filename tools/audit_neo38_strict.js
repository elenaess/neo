const neo=require('../src/engine/neoEngine');
const {issues}=require('../src/engine/strictFluency');
const audit=neo.strictAudit(), roots=new Set(neo.ALL_ENTRIES.filter(e=>e.derivacao==='base').map(e=>e.neo)), num=new Set(Array.from({length:10000},(_,i)=>neo.numberToNeo(i)));
const group=w=>roots.has(w)?'roots':num.has(w)?'numerals':'other';
const counts=items=>items.reduce((a,[w])=>{const k=group(w);a[k]=(a[k]||0)+1;return a;},{});
const sample=['kokli','hiilarana','teehootarana','onana','maomopo','onaona','maomoplo'].map(w=>{const canonical=neo.strictCanonical(w);return {word:w,canonical,meaning:neo.analyzeNeoWord(canonical),form:neo.strictForm(canonical)};});
const sentences=['sonho','de sangue','Eu amo você.','Eu não trabalho.','Eu sou humano.','Eu moro em Salvador.','Eu tenho 21 anos.','Eu como e você bebe.','Eu quero dormir.','Amo você.','Eu estava lendo.','Eu disse que você chegou.','Eu não disse que você não veio.','de','em 21','zzzzzzzz'].map(source=>{const r=neo.translatePtToNeo(source);return {source,approved:r.approved,text:r.text,back:r.approved?neo.translateNeoToPt(r.text).text:null,diagnostics:r.diagnostics};});
console.log(JSON.stringify({changed:audit.changed,blocked:audit.blocked,exceptions:audit.exceptions,changedByGroup:counts(audit.forms),blockedByGroup:counts(audit.unresolved),unresolved:audit.unresolved,sample,sentences,forms:audit.forms},null,2));
if(audit.blocked)process.exitCode=1;
