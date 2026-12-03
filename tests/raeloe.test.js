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
 assert.equal(n.ALL_ENTRIES.filter(e=>e.derivacao==='base').length,12111);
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
