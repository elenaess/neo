const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
// Historical spelling assertions deliberately exercise the legacy core, not the strict public API.
const n=require('../src/engine/neoV3');
const {norm}=require('../src/engine/lexiconSearch');
const roots=n.ALL_ENTRIES.filter(x=>x.derivacao==='base');
const newRoots=roots.filter(x=>x.origem==='nova');
const exact=pt=>n.LEXICON.find(x=>x.pt===pt);
test('adds exactly ten thousand new independent roots, not suffix-generated word forms',()=>{
  assert.equal(require('../src/data/neo-v3.json').entries.filter(x=>x.derivacao==='base'&&x.origem==='nova').length,10000);
  assert.equal(newRoots.length,n.META.new_roots);
  assert.equal(new Set(newRoots.map(x=>norm(x.pt))).size,newRoots.length);
  assert.equal(new Set(newRoots.map(x=>x.raiz)).size,newRoots.length);
  assert.equal(roots.length,n.META.root_count);
  assert.equal(n.META.reformed_roots,roots.filter(x=>x.origem==='reformulada').length);
  assert.equal(n.META.root_count,roots.length);
  assert.ok(newRoots.every(x=>x.neo===x.raiz));
});
test('every canonical written word is unique, avoids legacy forbidden graphemes, no consonant spelling j or final u',()=>{
  assert.equal(new Set(n.ALL_ENTRIES.map(x=>x.neo)).size,n.ALL_ENTRIES.length);
  assert.ok(n.ALL_ENTRIES.every(x=>/^[a-z]+(?:-[a-z]+)*$/.test(x.neo)&&!/[bvjy]|u$|([a-z])\1\1/.test(x.neo)));
  assert.ok(roots.filter(x=>/[aeiou]{2}/.test(x.neo)).length>roots.length*.6);
  assert.ok(roots.filter(x=>x.origem==='reformulada').every(x=>x.neo!==x.forma_legada));
  assert.equal(exact('humano').neo,'toio');
  assert.equal(n.migrateLegacyWord('toju'),'toio');
  assert.equal(n.migrateLegacyWord('vara'),exact('deus').neo);
});
test('animals are independent roots with diverse onsets rather than category-prefix variants',()=>{
  const animals=['cachorro','gato','cavalo','vaca','pato','leão','tigre','onça','lobo','raposa','urso','elefante','baleia','golfinho','tubarão'].map(exact);
  assert.ok(animals.every(x=>x&&x.neo===x.raiz));
  assert.ok(new Set(animals.map(x=>x.neo.slice(0,2))).size>=13);
  assert.ok(new Set(animals.map(x=>x.neo[0])).size>=8);
  assert.ok(animals.every(x=>x.dominio==='Natureza/Animais'));
});
test('true derivatives share a root, artificial templates remain archived but are not counted in default dictionary',()=>{
  const food=exact('comida'),eat=exact('comer'),money=exact('dinheiro'),capital=exact('capitalismo');
  assert.equal(eat.raiz,food.raiz);assert.ok(eat.neo.startsWith(food.neo));
  assert.equal(capital.raiz,money.raiz);
  assert.ok(n.ALL_ENTRIES.some(x=>x.produtiva));assert.ok(n.LEXICON.every(x=>!x.produtiva));
  assert.equal(n.searchLexiconPage('',{limit:1}).total,n.META.active_entries);
  assert.equal(n.searchLexiconPage('',{limit:1,includeProductive:true}).total,n.META.total_entries);
});
test('case spellings do not collide across canonical dictionary entries',()=>{
  const allForms=new Map();
  for(const x of n.ALL_ENTRIES){
    assert.ok(!allForms.has(x.neo),x.neo);allForms.set(x.neo,x.neo);
  }
  for(const x of n.ALL_ENTRIES)for(const cs of ['erg','poss','dat','ins','loc']){
    const form=n.withCase(x.neo,cs);
    assert.ok(!allForms.has(form)||allForms.get(form)===x.neo,'case collision '+form);
    allForms.set(form,x.neo);
  }
});
test('science, nature, everyday and grammatical expansion is searchable',()=>{
  for(const pt of ['farmacocinética','neurotransmissor','cromatografia','capacitância','orangotango','ornitorrinco','horizonte','peneira','impermeável','firmamento','abençoar','governar','sem','cada','entre']){
    const e=exact(pt);assert.ok(e,pt);assert.ok(n.searchLexicon(pt).some(x=>x.neo===e.neo),pt);
    assert.notEqual(n.translatePtToNeo(pt).text,pt);
  }
});
test('translator uses the new lexicon, SOV, coordination of objects, case and new spelling',()=>{
  const s=n.translatePtToNeo('No começo Deus criou o céu e a terra.');
  const expected=[n.withCase(exact('começo').neo,'loc'),n.withCase(exact('deus').neo,'erg'),exact('céu').neo,exact('e').neo,exact('terra').neo,'da',exact('criar').neo].join(' ')+'.';
  assert.equal(s.text,expected[0].toUpperCase()+expected.slice(1));
  assert.ok(!s.analysis.some(a=>a.pos==='desconhecido'));
  assert.match(n.translateNeoToPt(s.text).text,/deus criou.*céu e terra/i);
});
test('conjugation uses Portuguese inflected verbs but only Neo root spelling and explicit time markers',()=>{
  const s=n.translatePtToNeo('ela estudava farmacocinética');
  assert.ok(s.text.includes(' da '));
  assert.ok(s.text.includes(exact('farmacocinética').neo));
  assert.ok(s.text.endsWith(exact('estudar').neo));
  assert.match(n.translateNeoToPt(s.text).text,/estudou farmacocinética/);
  assert.equal(n.translatePtToNeo('eu não trabalho').text,'Ae '+n.MARKERS.negative+' '+exact('trabalhar').neo);
  assert.equal(n.translateNeoToPt('ae '+n.MARKERS.negative+' '+exact('trabalhar').neo).text,'eu não trabalho');
});
test('copula, place locative, clause punctuation, and number economy survive migration',()=>{
  assert.equal(n.translatePtToNeo('eu sou humano').text,'Ae toioia');
  assert.equal(n.translateNeoToPt('ae toioia').text,'eu sou humano');
  assert.ok(n.translatePtToNeo('eu moro em Salvador').text.includes(n.withCase(exact('Salvador').neo,'loc',true)[0].toUpperCase()+n.withCase(exact('Salvador').neo,'loc',true).slice(1)));
  assert.match(n.translateNeoToPt(n.translatePtToNeo('eu moro em Salvador').text).text,/em Salvador/);
  const s=n.translatePtToNeo('Eu tenho 21 anos.');
  assert.ok(s.text.includes(n.numberToNeo(21)));assert.ok(!s.text.includes(' li '));
  assert.match(n.translateNeoToPt(s.text).text,/21 anos/);
  assert.equal(n.translateNeoToPt(n.translatePtToNeo('Eu como, você bebe!').text).text,'Eu como, você bebe!');
  assert.equal(n.translateNeoToPt(n.translatePtToNeo('eu como e você bebe').text).text,'Eu como e você bebe');
});
test('pronunciation is deterministic; i replaces former j spelling and repeated vowels mark length',()=>{
  assert.equal(n.pronounce('toio'),'/ˈto.jo/');
  assert.equal(n.pronounce('taane'),'/ˈtaː.ne/');
  assert.equal(n.pronounceCanonical('aarela'),'/aː.ˈɾe.la/');
  assert.ok(roots.every(x=>n.pronounce(x.neo).startsWith('/')));
});
test('root export is complete and Android consumes the v3 engine',()=>{
  const tsv=fs.readFileSync(path.join(__dirname,'../extras/Neo_Raizes_v3.tsv'),'utf8').trim().split('\n');
  assert.equal(tsv.length,n.META.root_count+1);
  assert.match(fs.readFileSync(path.join(__dirname,'../src/screens/DictionaryScreen.js'),'utf8'),/strictPronunciation\(item.neo\)/);
});
