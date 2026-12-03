const fs=require('node:fs'),path=require('node:path');
const n=require('../src/engine/neoV3');
const clean=s=>String(s??'').replace(/[\t\r\n]/g,' ');
const tsv=(rows)=>rows.map(r=>r.map(clean).join('\t')).join('\n')+'\n';
const rows=n.ALL_ENTRIES.filter(e=>n.spokenForm(e.neo)!==e.neo);
fs.writeFileSync(path.join(__dirname,'../extras/Neo_3_2_Fala.tsv'),tsv([
 ['forma original','forma oral','IPA oral','guia silábica','português','raiz original','classe','registro produtivo'],
 ...rows.sort((a,b)=>a.pt.localeCompare(b.pt,'pt-BR')).map(e=>[e.neo,n.spokenForm(e.neo),n.pronounce(e.neo),n.pronunciationGuide(e.neo),e.pt,e.raiz,e.classe,e.produtiva?'sim':'não'])
]));
const verses=require('../texts/genesis-interlinear.json').verses;
fs.writeFileSync(path.join(__dirname,'../texts/genesis-oral.tsv'),tsv([
 ['capítulo','versículo','Neo original','Neo oral','glosa original (ordem preservada)','Português'],
 ...verses.map(v=>[v.chapter,v.verse,v.neo,n.spokenText(v.neo),v.units.map(u=>u.gloss).join(' | '),v.pt])
]));
console.log(JSON.stringify(n.SPEECH_META,null,2));
