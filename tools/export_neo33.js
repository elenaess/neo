const fs=require('fs'),path=require('path'),n=require('../src/engine/neoV3'),d=require('../src/data/neo-v33.json');
const clean=v=>String(v??'').replace(/[\t\r\n]/g,' ');
const output=path.join(__dirname,'../extras/Neo_3_3_Compostos.tsv');
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const rows=[['português','Neo canônico','Neo oral','IPA oral','formação','glosa morfológica','motivação','categoria']];
for(const e of d.entries.sort((a,b)=>a.pt.localeCompare(b.pt,'pt-BR'))){
 const w=e.isPlace?cap(e.neo):e.neo;
 rows.push([e.pt,w,n.spokenForm(w),n.pronounce(e.neo),e.derivacao,e.glosa||e.base_pt,e.motivacao,e.categoria||e.dominio]);
}
fs.writeFileSync(output,rows.map(r=>r.map(clean).join('\t')).join('\n')+'\n');
console.log(rows.length-1+' entries exported');
