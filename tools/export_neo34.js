const fs=require('node:fs'),path=require('node:path'),n=require('../src/engine/neoV3'),d=require('../src/data/neo-v34.json');
const clean=v=>String(v??'').replace(/[\t\r\n]/g,' ');
const ts=[['Português','Neo 3.3','Neo 3.4','Neo oral','IPA','segmentos de fusão','raízes históricas','glosa','classe']];
for(const e of d.entries.sort((a,b)=>a.pt.localeCompare(b.pt,'pt-BR'))){
 const cap=w=>e.isPlace?w[0].toUpperCase()+w.slice(1):w;
 ts.push([e.pt,cap(e.forma_33),cap(e.neo),n.spokenForm(cap(e.neo)),n.pronounce(e.neo),e.segmentos_fusao.join(' + '),e.componentes.join(' + '),e.glosa,e.derivacao])
}
fs.writeFileSync(path.join(__dirname,'../extras/Neo_3_4_Fusoes.tsv'),ts.map(r=>r.map(clean).join('\t')).join('\n')+'\n');
const {entries,...rest}=d;const places=entries.filter(e=>e.isPlace);
fs.writeFileSync(path.join(__dirname,'../src/data/neo-v34-meta.json'),JSON.stringify({...n.META,fused_entries:entries.length,geographic_names:places.length,country_entities:places.filter(e=>e.categoria==='país ou entidade política').length,mean_place_length_before:places.reduce((s,e)=>s+e.forma_33.length,0)/places.length,mean_place_length_after:places.reduce((s,e)=>s+e.neo.length,0)/places.length},null,2)+'\n');
console.log(entries.length+' revised forms exported');
