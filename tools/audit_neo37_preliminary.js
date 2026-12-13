// Neo 3.7: preliminary spelling screen, NOT a migration or phonetic audit.
const fs = require('node:fs');
const path = require('node:path');
const source = path.join(__dirname, '..', 'extras', 'Neo_Raizes_v3.tsv');
const rows = fs.readFileSync(source, 'utf8').trim().split(/\r?\n/).slice(1).map(line => line.split('\t'));
const roots = new Set(rows.map(row => row[0]));
const protectedRoots = new Set(['naasko','aarela','skakol','aahlaka','skakoutir']);
const candidates = [];
for (const row of rows) {
  const original = row[0];
  if (protectedRoots.has(original.toLowerCase())) continue;
  const clusters = original.replace(/(pr|tr|kr|pl|kl|fl|st|sk)/g, pair => pair[0] === 's' ? pair[1] : pair[0]);
  const short = clusters.replace(/([aeio])\1/g, '$1');
  const candidate = short.replace(/ea/g, 'ë');
  if (candidate !== original) candidates.push({original,candidate,pt:row[3]});
}
const counts = new Map();
for (const {candidate} of candidates) counts.set(candidate, (counts.get(candidate)||0)+1);
for (const item of candidates) {
  item.reasons = [];
  if (roots.has(item.candidate)) item.reasons.push('occupied-root');
  if (counts.get(item.candidate)>1) item.reasons.push('competing-candidate');
  item.status = item.reasons.length ? 'blocked' : 'preliminary-only';
}
const report = {roots:rows.length,candidates:candidates.length,preliminary:candidates.filter(x=>x.status==='preliminary-only').length,blocked:candidates.filter(x=>x.status==='blocked').length};
if (require.main===module) {
  console.log(JSON.stringify(process.argv.includes('--full') ? {...report,items:candidates} : report,null,2));
}
module.exports={report,candidates};
