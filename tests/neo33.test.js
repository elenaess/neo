const test=require('node:test'), assert=require('node:assert/strict');
const n=require('../src/engine/neoV3'), data=require('../src/data/neo-v34.json');
const get=t=>n.LEXICON.find(x=>x.pt===t);
test('Semantic ideologies are compositional; historical spellings stay readable',()=>{
 for(const [concept,ideology] of [['dinheiro','capitalismo'],['sociedade','socialismo'],['liberdade','liberalismo'],['nação','nacionalismo'],['feudo','feudalismo']]){
  assert.equal(get(ideology).neo,get(concept).neo+'sai');
  assert.equal(get(ideology).raiz,get(concept).neo);
 }
 assert.equal(get('comunismo').neo,'naasko');
 assert.equal(get('comunista').neo,'naaskoner');
 assert.equal(n.translateNeoToPt('pionigaesai-ner').text,'comunista');
 assert.equal(n.translateNeoToPt('pionigaesai').text,'comunismo');
 assert.equal(n.translateNeoToPt('riomo').text,'comunismo');
 assert.equal(n.translateNeoToPt('naasko').text,'comunismo');
 for(const e of data.entries.filter(x=>x.derivacao==='ideologia'))assert.ok(e.neo.endsWith('sai')&&e.componentes.length);
});
test('Countries and geographic names are unique, compositional and reversible',()=>{
 const places=data.entries.filter(e=>e.isPlace);
 assert.equal(places.filter(e=>e.categoria==='país ou entidade política').length,197);
 assert.equal(new Set(places.map(x=>x.neo)).size,places.length);
 for(const p of places){
  const tr=n.translatePtToNeo(p.pt);
  assert.equal(tr.text.toLowerCase(),p.neo,p.pt);
  assert.equal(n.translateNeoToPt(tr.spokenText).text,p.pt);
  const loc=n.withCase(p.neo,'loc',true);
  assert.equal(n.translateNeoToPt(n.spokenForm(loc)).text,'em '+p.pt,p.pt);
 }
 assert.equal(get('Japão').neo,'raesti');
 assert.equal(get('Brasil').neo,'haarane');
 assert.equal(get('brasileiro').neo,get('Brasil').neo+'len');
 for(const p of places){assert.ok(!p.neo.includes('-')&&p.neo.length<p.forma_33.length,p.pt);assert.equal(n.translateNeoToPt(p.forma_33).text,p.pt);assert.equal(n.translateNeoToPt(n.withCase(p.forma_33,'loc',true)).text,'em '+p.pt);assert.ok(p.neo.length<=9);assert.ok(p.segmentos_fusao.length>=2);}
 assert.equal(n.translatePtToNeo('Holanda').text,n.translatePtToNeo('Países Baixos').text);
 assert.notEqual(n.translatePtToNeo('Grã-Bretanha').text,n.translatePtToNeo('Reino Unido').text);
 assert.notEqual(n.translatePtToNeo('peru').text,n.translatePtToNeo('Peru').text);
});
test('Sentence initials and oral reductions preserve capital letters',()=>{
 const t=n.translatePtToNeo('eu moro no Brasil. eu moro nos Estados Unidos! eu moro na França?');
 assert.match(t.text,/^[A-Z]/);
 assert.equal(t.text.match(/[.!?]\s+[A-Z]/g).length,2);
 assert.equal(t.spokenText.match(/[.!?]\s+[A-Z]/g).length,2);
 assert.equal(n.spokenForm('Aarelaka'),'Aahlaka');
 assert.equal(n.spokenForm('Skakoltir'),'Skakoutir');
 assert.equal(n.spokenForm('SKAKOLTIR'),'SKAKOUTIR');
});
