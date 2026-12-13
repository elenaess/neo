// Surface-level refinement, including inflected forms and grammatical particles.
const neo=require('../src/engine/neoV3'),ph=require('../src/engine/phonology');
const {signatures}=require('../src/engine/compactSpeech');
const previous=require('../data/neo-v37-fluent.json');
const inv=neo.auditInventory(),known=new Set(inv.known);
const legal=/^[ptkdgfshmnlraeiou]+$/;
const hard=/ae|ea|oe|eo|oa|ao/g;
const repeat=/([ptkdgfshmnlr])([aeiou]+)\1(?=[aeiou])/g;
const count=(w,re)=>[...w.matchAll(re)].length;
const score=w=>10*count(w,hard)+8*count(w,repeat);
const forward=new Map(previous.forms),history=new Map(previous.history||[]);
const reserved=new Set([...known,...Object.keys(inv.legacy),...inv.oral.map(x=>x[1]),...inv.compact,...forward.values(),...history.keys()]);
const weak=new Set();for(const w of reserved)for(const k of signatures(w))weak.add(k);
function options(w){
 const out=new Set();
 for(const m of w.matchAll(hard)){const i=m.index;for(const v of [...m[0],'i','u'])out.add(w.slice(0,i)+v+w.slice(i+2))}
 for(const m of w.matchAll(repeat)){
  const pos=m.index+m[0].length-1;
  for(const c of ['r','l','s','t','d','m','n','p','k','f','h','g'])if(c!==m[1])out.add(w.slice(0,pos)+c+w.slice(pos+1));
 }
 return [...out].filter(x=>legal.test(x)&&score(x)<score(w)).sort((a,b)=>score(a)-score(b)||a.length-b.length);
}
const priority=['onaona','loena','aeke','ae','aene','gisae','eilea','skeploe','raelo','maelotir','raipogeo'];
const preferred={onaona:['onara','onala','onasa','onar'],loena:['lona','lena','lina'],aeke:['eke','ake','ike'],ae:['e','i'],aene:['ene','ane'],gisae:['gise','gisa'],eilea:['eile','eila'],skeploe:['keloe','kelo','kele'],raelo:['railo','relo','ralo']};
let changed=0,blocked=0,hardBefore=0,hardAfter=0,repeatBefore=0,repeatAfter=0,examined=0;
const examples={};
for(const old of new Set([...priority,...known])){
 if(!known.has(old)||!legal.test(old)||/^(naasko|aarela|aahla|skakol|skakou)/.test(old)||old==='maomoplo')continue;
 const current=forward.get(old)||neo.spokenForm(old);if(!legal.test(current))continue;
 const s=score(current);examined++;hardBefore+=count(current,hard);repeatBefore+=count(current,repeat);
 let best=current;
 if(s){
  const initial=options(current),list=[...(preferred[old]||[]),...initial.filter(x=>score(x)===0),...initial.flatMap(x=>score(x)?options(x).slice(0,3):[]),...initial];
  const n=ph.phonemes(current,true).filter(p=>p.vowel).length;
  for(const x of new Set(list)){
   if(!legal.test(x)||score(x)>=s||reserved.has(x)||ph.phonemes(x,true).filter(p=>p.vowel).length>n)continue;
   const sig=signatures(x);if(!sig.length||sig.some(k=>weak.has(k)))continue;
   best=x;for(const k of sig)weak.add(k);reserved.add(x);break;
  }
  if(best!==current){if(forward.has(old))history.set(current,old);forward.set(old,best);changed++}else blocked++;
 }
 hardAfter+=count(best,hard);repeatAfter+=count(best,repeat);
 if(priority.includes(old))examples[old]={before:current,after:best};
}
const roots={...previous.roots};for(const e of neo.ALL_ENTRIES)if(e.derivacao==='base'&&forward.has(e.neo))roots[e.neo]=forward.get(e.neo);
const report={...previous,roots,forms:[...forward],history:[...history],stats:{...previous.stats,surfaceAliases:forward.size,surfaceRevision:{examined,changed,blocked,hardBefore,hardAfter,repeatBefore,repeatAfter,rootAliases:Object.keys(roots).length}},examples};
if(require.main===module){const fs=require('node:fs'),path=require('node:path');fs.writeFileSync(path.join(__dirname,'../src/data/neo-v37-fluent.json'),JSON.stringify(report)+'\n');console.log(report.stats.surfaceRevision)}
module.exports=report;
