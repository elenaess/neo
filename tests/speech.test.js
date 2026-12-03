const assert=require('node:assert/strict'),test=require('node:test');
const n=require('../src/engine/neoV3');
const base=require('../src/data/neo-v3.json');
const rev=require('../src/data/neo-v31-migration.json');
test('oral reform preserves every canonical root, word, meaning and family',()=>{
 const changes=require('../src/data/neo-v33.json');
 const current=new Map(n.ALL_ENTRIES.map(e=>[e.neo,e]));
 for(const a of base.entries){
  const historical=rev.map[a.neo]||a.neo;
  if(Object.hasOwn(changes.replaced,historical))continue;
  const map=require('../src/data/neo-v35.json').map;
  const b=current.get(map[historical]||historical);
  assert.ok(b,historical);assert.equal(b.raiz,map[rev.map[a.raiz]||a.raiz]||rev.map[a.raiz]||a.raiz);assert.equal(b.pt,a.pt);
 }

});
test('requested examples, diphthongs and optional sC support',()=>{
 assert.equal(n.spokenForm('aarelaka'),'aahlaka');
 assert.equal(n.spokenForm('skakoltir'),'skakoutir');
 assert.equal(n.pronounce('aarelaka'),'/aːh.ˈla.ka/');
 assert.equal(n.pronounce('aala'),'/ˈaː.la/');
 assert.equal(n.pronounce('skakoltir'),'/ska.ˈkou̯.tiɾ/');
 assert.equal(n.accessiblePronunciation('skakoltir'),'/es.ka.ˈkou̯.tiɾ/');
 assert.equal(n.spokenForm('toio'),'toio');
 assert.equal(n.spokenForm('estroa'),'estroa');
 assert.equal(n.spokenText('Olá, 123!'),'Olá, 123!');
});
test('known words and case forms have unique reversible oral spellings',()=>{
 const canonical=new Set([...n.ALL_ENTRIES.map(e=>e.neo),...['ae','tei','sei','anei','teinei','seinei']]);
 for(const e of [...canonical])for(const c of ['erg','poss','dat','ins','loc'])canonical.add(n.withCase(e,c));
 for(let i=0;i<=9999;i++)canonical.add(n.numberToNeo(i));
 const aliases=new Map();
 for(const w of canonical){
  const oral=n.spokenForm(w);
  assert.equal(n.canonicalSpoken(oral),w);
  if(oral!==w){assert.ok(!canonical.has(oral));assert.ok(!aliases.has(oral));aliases.set(oral,w)}
 }
 assert.ok(n.SPEECH_META.lexical_alternatives>1000);
 assert.ok(n.SPEECH_META.oral_alternatives>5000);
});
test('translation accepts both registers and dictionary finds oral aliases',()=>{
 const tr=n.translatePtToNeo('No começo Deus criou o céu e a terra.');
 assert.match(tr.spokenText,/aahlaka/);
 assert.match(tr.text,/aarelaka/);
 assert.equal(n.translateNeoToPt(tr.spokenText).text,n.translateNeoToPt(tr.text).text);
 assert.equal(n.translateNeoToPt('aahlaka skakoutir').text,n.translateNeoToPt('aarelaka skakoltir').text);
 assert.ok(n.searchLexicon('skakoutir').some(e=>e.neo==='skakoltir'));
});
