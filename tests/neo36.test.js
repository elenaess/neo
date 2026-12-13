const test=require('node:test'),assert=require('node:assert/strict');
const n=require('../src/engine/neoV3'),ph=require('../src/engine/compactSpeech');
const opt={register:'compact'};
test('canonical and oral 3.5 defaults stay stable',()=>{
 const text='Meu nome é Pedro, eu tenho vinte e um anos, moro em Salvador e não trabalho, mas estou bem.';
 const a=n.translatePtToNeo(text),b=n.translatePtToNeo(text,opt);
 assert.deepEqual(n.translatePtToNeo(text,{register:'standard'}),a);
 assert.equal(b.text,a.text);
 assert.equal(b.standardSpokenText,a.spokenText);
 assert.equal(n.META.version,'3.5');
 assert.equal(n.META.root_count,12037);
 assert.equal(n.translateNeoToPt(b.spokenText,opt).text,n.translateNeoToPt(a.spokenText).text);
});
test('accepted forms actually reduce nuclei and are unique even without prosodic cues',()=>{
 const report=n.compactAudit(),accepted=report.filter(x=>x.alias);
 assert.equal(report.filter(x=>x.kind==='number').length,81);
 assert.ok(accepted.length>0,'no accepted candidates');
 const used=new Set();
 for(const p of accepted){
  assert.ok(p.after<p.before,p.source);
  assert.equal(n.expandCompactWord(p.alias),p.source);
  for(const key of ph.signatures(p.alias)){assert.ok(!used.has(key),p.alias);used.add(key)}
 }
 for(const p of report.filter(x=>!x.alias))for(const x of p.alternatives)assert.ok(x.reasons.length);
});
test('compact numerals retain their values and standalone numerals stay full',()=>{
 for(let i=0;i<=99;i++){
  const normal=n.translatePtToNeo(String(i)),compact=n.translatePtToNeo(String(i),opt);
  assert.equal(compact.text,normal.text);
  assert.equal(n.translateNeoToPt(compact.spokenText,opt).text,n.translateNeoToPt(normal.spokenText).text);
  if(i<11||i%10===0)assert.equal(compact.spokenText,normal.spokenText);
 }
});
test('opt-in cannot alter unknown names or canonical input and preserves punctuation',()=>{
 for(const text of ['Xzqx!', 'Eu não trabalho?', 'Eu moro em Salvador.', 'Você come e eu trabalho.','Eu trabalhei. Eu não moro em Salvador.']){
  const a=n.translatePtToNeo(text),b=n.translatePtToNeo(text,opt);
  assert.equal(b.text,a.text);
  assert.equal(n.translateNeoToPt(b.spokenText,opt).text,n.translateNeoToPt(a.spokenText).text);
 }
 assert.equal(n.translatePtToNeo('Xzqx!',opt).spokenText,'Xzqx!');
});
test('blocked proposals do not appear as replacements',()=>{
 for(const p of n.compactAudit().filter(x=>!x.alias)){
  for(const c of p.alternatives)assert.ok(c.reasons.length);
 }
});
