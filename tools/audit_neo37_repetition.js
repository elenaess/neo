// Preliminary repetition screen. Does not install or authorize any alias.
const fs=require('node:fs'),path=require('node:path');
const rows=fs.readFileSync(path.join(__dirname,'../extras/Neo_Raizes_v3.tsv'),'utf8').trim().split(/\r?\n/).slice(1).map(x=>x.split('\t'));
const rootSet=new Set(rows.map(x=>x[0]));
const protectedRoots=new Set(['naasko','aarela','skakol','aahlaka','skakoutir']);
const simplify=w=>w.replace(/(pr|tr|kr|pl|kl|fl|st|sk)/g,x=>x[0]==='s'?x[1]:x[0]).replace(/([aeio])\1/g,'$1').replace(/ea/g,'ë');
// Proxy for syllable onsets: last consonant in each prevocalic run.
// Includes nearby consonantal onsets separated by onsetless nuclei.
const runs=w=>[...w.matchAll(/([ptkdgfshmnlr]+)([aeiouë]+)/g)].map(m=>({c:m[1].slice(-1),v:m[2],start:m.index+m[1].length-1,end:m.index+m[0].length,group:m[1]}));
function repeats(w){
 const a=runs(w),out=[];
 for(let j=1;j<a.length;j++)for(let i=Math.max(0,j-2);i<j;i++)
  if(a[i].c===a[j].c&&(j-i===1||a[i].v[0]===a[j].v[0]))out.push([a[i],a[j]]);
 return out;
}
function options(w,base){
 const list=[];
 if(w==='maomoplo')list.push('mapo','maipo','maopo');
 for(const [a,b] of repeats(base)){
  for(const q of [b,a])if(q.group.length===1)list.push(base.slice(0,q.start)+base.slice(q.end));
  for(const c of 'lrsntkpfmdgh')if(c!==b.c)list.push(base.slice(0,b.start)+c+base.slice(b.start+1));
 }
 return [...new Set(list)].filter(x=>x!==base&&x!==w&&/^[ptkdgfshmnlraeiouë]+$/.test(x)&&!x.endsWith('u')&&(x.match(/[aeiouë]+/g)||[]).length>=2&&repeats(x).length===0&&!rootSet.has(x));
}
const data=rows.filter(x=>!protectedRoots.has(x[0].toLowerCase())).map(x=>({w:x[0],base:simplify(x[0]),pt:x[3]}));
const affected=data.filter(x=>repeats(x.base).length);
const proposed=affected.map(x=>({...x,opts:options(x.w,x.base)}));
const primaryCounts=new Map();
for(const x of proposed)if(x.opts[0])primaryCounts.set(x.opts[0],(primaryCounts.get(x.opts[0])||0)+1);
const baselineReserved=new Set(data.filter(x=>!repeats(x.base).length&&x.base!==x.w).map(x=>x.base));
const items=proposed.map(x=>({...x,chosen:x.opts.find(o=>!baselineReserved.has(o)&&(primaryCounts.get(o)||0)<=(x.opts[0]===o?1:0))||null}));
const used=new Map();
for(const x of items)if(x.chosen)used.set(x.chosen,(used.get(x.chosen)||0)+1);
for(const x of items)if(used.get(x.chosen)>1)x.chosen=null;
const report={roots:rows.length,original:data.filter(x=>repeats(x.w).length).length,afterSimplify:affected.length,proposed:items.filter(x=>x.chosen).length,blocked:items.filter(x=>!x.chosen).length};
if(require.main===module)console.log(JSON.stringify(process.argv.includes('--full')?{...report,items}:report,null,2));
module.exports={report,items,repeats};
