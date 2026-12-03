const assert=require('node:assert/strict'),test=require('node:test');
const r=require('../src/engine/raeloe'),n=require('../src/engine/neoV3');
const edition=require('../texts/genesis-interlinear.json');
const {compile}=require('../tools/compile_genesis');
test('Raeloe: complete original inventory; distinct vectors',()=>{
 const groups=['consonants','vowels','marks','digits','punctuation'];
 assert.deepEqual(groups.map(k=>Object.keys(r.GLYPHS[k]).length),[12,5,5,10,14]);
 const shapes=groups.flatMap(k=>Object.values(r.GLYPHS[k])).map(g=>JSON.stringify([g.strokes||[],g.fills||[]]));
 assert.equal(new Set(shapes).size,46);
});
test('Raeloe: full Neo 3 dictionary round trip',()=>{
 assert.equal(n.ALL_ENTRIES.filter(e=>e.derivacao==='base').length,n.META.root_count);
 for(const e of n.ALL_ENTRIES)assert.equal(r.decode(r.encode(e.neo)),e.neo);
});
test('Raeloe: vowel order and independent letters, no implicit vowel',()=>{
 assert.deepEqual(r.encode('toio'),[{kind:'consonants',key:'t',marks:['o','i','o']}]);
 assert.deepEqual(r.encode('taane').map(c=>c.marks),[['a','a'],['e']]);
 assert.deepEqual(r.encode('aarela').slice(0,2).map(c=>c.kind),['vowels','vowels']);
 assert.deepEqual(r.encode('sk').map(c=>c.marks),[[],[]]);
 assert.equal(r.decode(r.encode(' AARELA   2026, «toio!»\ntaane? ')),'aarela 2026, «toio!» taane?');
 assert.throws(()=>r.encode('varaka'),/não representável/);
});
test('Raeloe: every punctuation mark and digit, long runs, vector output',()=>{
 for(const x of ['0123456789','.,!?:;-—«»()\'','taaaaane'])assert.equal(r.decode(r.encode(x)),x);
 const c=r.encode('taaaaaaane');assert.ok(r.height(c[0])>100);
 const columns=r.layout(r.encode('toio taane rasko'),210);
 assert.ok(columns.length>1);
 for(const col of columns)for(const {cell,y} of col)assert.ok(y+r.height(cell)<=210);
 const svg=r.renderSVG('toio taane');assert.match(svg,/<svg/);assert.match(svg,/<path/);assert.doesNotMatch(svg,/<text/);
});
test('Gênesis 1–3: all 80 verses, complete gloss units and reversible transcription',()=>{
 const v=compile();assert.deepEqual(v,edition.verses);
 assert.deepEqual([1,2,3].map(ch=>v.filter(e=>e.chapter===ch).length),[31,25,24]);
 for(const e of v){assert.ok(e.pt&&e.units.length&&e.cells.length);assert.equal(r.decode(e.cells),e.neo);assert.ok(e.units.every(u=>u.neo&&u.gloss))}
});
test('Raeloe 2.0 connects letters at exact common ports, breaks at separators',()=>{
 const g=r.GLYPHS;
 assert.equal(g.version,'2.0');
 for(const group of [g.consonants,g.vowels])for(const glyph of Object.values(group)){
   assert.match(glyph.strokes[0],/^M 43 8 /);
   assert.match(glyph.strokes[0],/43 92$/);
 }
 const svg=r.renderSVG('aane');
 assert.equal((svg.match(/M 43 0 L 43 8/g)||[]).length,2);
 assert.equal((svg.match(/M 43 92 L 43 100/g)||[]).length,2);
 assert.equal((r.renderSVG('a a').match(/M 22 1 C 29 2 40 1 43 8/g)||[]).length,2);
});
test('Neo 3.1 migration preserves all 450 meanings and aliases, with explicit syllabic guide',()=>{
 const base=require('../src/data/neo-v3.json');
 const revision=require('../src/data/neo-v31-migration.json');
 const current=new Map(n.ALL_ENTRIES.map(e=>[e.neo,e]));
 assert.equal(n.META.version,'3.5');
 const change=require('../src/data/neo-v33.json').replaced;
 assert.equal(Object.keys(revision.map).length,450);
 for(const [old,newWord] of Object.entries(revision.map)){
   const prev=change[newWord]||newWord;
   const v34=require('../src/data/neo-v34.json').replaced[prev]||prev;
   const active=require('../src/data/neo-v35.json').map[v34]||v34;
   assert.equal(n.migrateLegacyWord(old),active);
   assert.equal(current.get(active).pt,base.entries.find(e=>e.neo===old).pt);
 }
 assert.equal(n.pronunciationGuide('hilere'),'hi·LE·re');
 assert.equal(n.pronunciationGuide('toio'),'TO·io');
 assert.equal(n.pronounce('hora'),'/ˈho.ɾa/');
 assert.equal(n.pronounce('taane-toio'),'/ˈtaː.ne ˈto.jo/');
 assert.equal(n.pronounce('varaka'),'');
 for(const e of n.ALL_ENTRIES){
   assert.equal(n.pronunciationGuideCanonical(e.neo).replaceAll('·','').replaceAll(' – ','-').toLowerCase(),e.neo);
 }
});
