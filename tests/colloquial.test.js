const test=require('node:test');
const assert=require('node:assert/strict');
const {translatePtToNeo,translateNeoToPt,auditCompactForms,estimateSyllableRange}=require('../src/engine/neoEngine');
const colloquial={register:'colloquial'};
test('standard is unchanged and is the default',()=>{
  const text='eu trabalho e eu como';
  assert.equal(translatePtToNeo(text).text,'mai varir ei mai selir');
  assert.deepEqual(translatePtToNeo(text,{register:'standard'}),translatePtToNeo(text));
});
test('elides a repeated first person only after additive conjunction',()=>{
  const result=translatePtToNeo('eu trabalho e eu como e eu bebo!',colloquial);
  assert.equal(result.text,'mai varir ei selir ei velir!');
  assert.equal(result.canonicalText,'mai varir ei mai selir ei mai velir!');
  assert.equal(result.reductions,2);
  assert.equal(translateNeoToPt(result.text,colloquial).text,'eu trabalho e eu como e eu bebo!');
});
test('preserves negation and punctuation in a round trip',()=>{
  const result=translatePtToNeo('eu trabalho e eu não como?',colloquial);
  assert.equal(result.text,'mai varir ei ie selir?');
  assert.equal(translateNeoToPt(result.text,colloquial).text,'eu trabalho e eu não como?');
});
test('does not reduce changes of person, contrast, tense, objects, or emphasis',()=>{
  for(const phrase of [
    'eu trabalho e você come','eu trabalho mas eu como','eu trabalho ou eu como',
    'eu trabalhei e eu comi','eu trabalho e eu como pão','eu trabalho e eu trabalho',
    'eu trabalho, e eu como','eu trabalho. eu como','eu sou estável','vinte e um anos'
  ]){
    assert.deepEqual(translatePtToNeo(phrase,colloquial),translatePtToNeo(phrase),phrase);
  }
});
test('reverse does not invent a subject after a boundary or unknown structure',()=>{
  for(const phrase of ['selir','mai varir mei selir','mai varir. selir','mai varir ei tys selir','mai varir ei da selir']){
    assert.deepEqual(translateNeoToPt(phrase,colloquial),translateNeoToPt(phrase),phrase);
  }
});
test('short forms are audited but never activated automatically',()=>{
  const entries=auditCompactForms();
  assert.ok(entries.every(x=>x.enabled===false));
  assert.ok(entries.find(x=>x.candidate==='em').reasons.some(x=>x.includes('numeral')));
  assert.ok(entries.find(x=>x.candidate==='gyla').matches.length>0);
  assert.ok(entries.find(x=>x.candidate==='prai').reasons.some(x=>x.includes('consonantal')));
});
test('vowel bounds are explicit and never presented as measured speech',()=>{
  assert.deepEqual(estimateSyllableRange('mai gylaia'),{min:3,max:6,method:'orthographic-vowel-bounds'});
});
