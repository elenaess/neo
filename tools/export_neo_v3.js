const fs=require('node:fs'),path=require('node:path');
const {LEXICON,META,pronounceCanonical,pronunciationGuideCanonical}=require('../src/engine/neoV3');
const headers=['neo','pronúncia IPA','guia de sílabas','português','classe','raiz','formação','domínio','origem','grafia v2','fonte'];
const cols=e=>[e.neo,pronounceCanonical(e.neo),pronunciationGuideCanonical(e.neo),e.pt,e.classe,e.raiz,e.derivacao,e.dominio,e.origem,e.forma_legada,e.fonte_vocabulario];
const dest=path.join(__dirname,'../extras/Neo_Raizes_v3.tsv');
const rows=LEXICON.filter(e=>e.derivacao==='base').sort((a,b)=>a.pt.localeCompare(b.pt,'pt-BR'));
if(rows.length!==META.root_count)throw Error('count mismatch');
fs.writeFileSync(dest,[headers,...rows.map(cols)].map(r=>r.map(x=>String(x??'').replace(/[\t\r\n]/g,' ')).join('\t')).join('\n')+'\n');
console.log(rows.length+' roots exported to '+dest);
