const test=require('node:test'),assert=require('node:assert/strict'),n=require('../src/engine/neoV3'),d=require('../src/data/neo-v35.json');
test('Neo 3.5 preserves families, migrated meanings, and flexional aliases',()=>{
 const active=new Map(n.ALL_ENTRIES.map(e=>[e.neo,e]));
 assert.equal(n.META.root_count,12037);
 assert.equal(d.roots.length,1125);
 for(const e of d.entries){
  assert.equal(active.get(e.neo).pt,e.pt);
  assert.equal(n.migrateLegacyWord(e.forma_34),e.neo);
  assert.equal(n.analyzeNeoWord(e.forma_34).pt,e.pt);
  for(const c of ['erg','poss','dat','ins','loc']){
   const a=n.analyzeNeoWord(n.withCase(e.forma_34,c));
   assert.equal(a.pt,e.pt,e.forma_34+' '+c);assert.equal(a.case,c);
  }
 }
});
test('surface analysis handles markers, numbers and legitimate copulas only',()=>{
 assert.equal(n.analyzeNeoWord('Naasko').pt,'comunismo');
 assert.equal(n.analyzeNeoWord('Naaskoner').pt,'comunista');
 assert.equal(n.analyzeNeoWord('li').classe,'plural');
 assert.equal(n.analyzeNeoWord(n.numberToNeo(1234)).pt,'1234');
 assert.equal(n.analyzeNeoWord('meolaa').known,false);
 assert.equal(n.analyzeNeoWord('meolaia').copula,true);
});
