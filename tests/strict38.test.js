const test=require('node:test');
const assert=require('node:assert/strict');
const strict=require('../src/engine/strictFluency');
const neo=require('../src/engine/neoEngine');
const {signatures}=require('../src/engine/compactSpeech');
test('reject reported surface failures, retain easy diphthongs',()=>{
 for(const w of ['kokli','hiilarana','teehootarana','onana','maomopo','krala','ea','oe','eo','ae'])assert.ok(strict.issues(w).length,w);
 for(const w of ['ei','ai','oi','ui','onai','maipo'])assert.deepEqual(strict.issues(w),[],w);
});
test('deterministic candidate generation does not permit flagged spellings',()=>{
 for(const w of ['kokli','hiilarana','teehootarana','onana','maomopo']){
  const c=strict.candidates(w);assert.ok(c.length,w);
  for(const x of c)assert.deepEqual(strict.issues(x),[],x);
 }
});
test('historical and current aliases do not collide in the full inventory',()=>{
 const a=neo.strictAudit(), inv=neo.auditInventory(), d=neo.FLUENT_DATA;
 const reserved=new Set([...inv.known,...Object.keys(inv.legacy),...inv.oral.map(x=>x[1]),...inv.compact,...d.forms.map(x=>x[1]),...(d.history||[]).map(x=>x[0])]);
 const weak=new Set([...reserved].flatMap(signatures));
 for(const [source,form] of a.forms){
  assert.deepEqual(strict.issues(form),[],form);
  assert.ok(!reserved.has(form),form);reserved.add(form);
  for(const key of signatures(form)){assert.ok(!weak.has(key),form);weak.add(key);}
  assert.equal(neo.strictCanonical(form),source);
  assert.equal(neo.translateNeoToPt(form).text,neo.translateNeoToPt(source).text,form);
 }
});
test('strict public API returns same clean written/spoken form; unknowns block output',()=>{
 const dream=neo.translatePtToNeo('sonho');
 assert.equal(dream.approved,true);assert.equal(dream.text,'maipo');assert.equal(dream.spokenText,dream.text);
 const bad=neo.translatePtToNeo('zzzzzzzz');
 assert.equal(bad.approved,false);assert.equal(bad.text,'');assert.equal(bad.spokenText,'');assert.ok(bad.diagnostics.length);
});
