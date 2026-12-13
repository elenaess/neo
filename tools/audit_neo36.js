const n=require('../src/engine/neoV3');
const report=n.compactAudit();
const phrase='Meu nome é Pedro, eu tenho vinte e um anos, moro em Salvador e não trabalho, mas estou bem.';
const standard=n.translatePtToNeo(phrase);
const compact=n.translatePtToNeo(phrase,{register:'compact'});
console.log(JSON.stringify({
 version:n.META.version,
 candidates:report.length,
 accepted:report.filter(x=>x.alias).length,
 rejected:report.filter(x=>!x.alias).length,
 report,
 sample:{phrase,canonical:standard.text,oral:standard.spokenText,compact:compact.spokenText,
 changes:compact.compactChanges,saved:compact.compactChanges.reduce((a,x)=>a+x.saved,0),
 backStandard:n.translateNeoToPt(standard.spokenText).text,
 backCompact:n.translateNeoToPt(compact.spokenText,{register:'compact'}).text}
},null,2));
