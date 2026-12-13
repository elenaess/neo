const test=require('node:test');
const assert=require('node:assert/strict');
const neo=require('../src/engine/neoV3');
const data=require('../src/data/neo-v37-fluent.json');
const {signatures}=require('../src/engine/compactSpeech');
test('fluent dream root is easy and reversible',()=>{
 assert.equal(neo.translatePtToNeo('sonho',{register:'fluent'}).spokenText,'maipo');
 assert.equal(neo.translateNeoToPt('maipo').text,'sonho');
 assert.ok(neo.searchLexicon('maipo').some(e=>e.pt==='sonho'));
 assert.equal(neo.translatePtToNeo('sonho').text,'maomoplo');
});
test('all fluent forms are distinct from known and weak signatures, and round-trip',()=>{
 const inv=neo.auditInventory();
 const occupied=new Set([...inv.known,...Object.keys(inv.legacy),...inv.oral.map(x=>x[1]),...inv.compact]);
 const weak=new Set();for(const w of occupied)for(const k of signatures(w))weak.add(k);
 const seen=new Set(),next=new Map();
 for(const [old,w] of data.forms){
  assert.ok(!occupied.has(w),w);assert.ok(!seen.has(w),w);seen.add(w);
  for(const sig of signatures(w)){assert.ok(!weak.has(sig),w);assert.ok(!next.has(sig)||next.get(sig)===old,w);next.set(sig,old)}
  assert.equal(neo.fluentForm(old),w);
  assert.ok(neo.fluentPronunciation(old),w);
  assert.equal(neo.translateNeoToPt(w).text,neo.translateNeoToPt(old).text,w);
 }
 assert.equal(seen.size,data.stats.surfaceAliases);
});
