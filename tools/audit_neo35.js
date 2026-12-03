/* Reproducible audit of Neo 3.4 and 3.5: spelling, oral IPA, weak contrasts,
   minimal pairs and productive case/copula/numeral surfaces. */
const fs=require('node:fs'),path=require('node:path'),ph=require('../src/engine/phonology');
const mod=require.resolve('../src/engine/neoV3');process.env.NEO35_BASE='1';const old=require(mod);delete require.cache[mod];delete process.env.NEO35_BASE;const neo=require(mod);
const out=path.join(__dirname,'../extras');
const plain=s=>s.replace(/[ˈː. /]/g,'');
function group(list,key){const m=new Map();for(const e of list){const k=key(e);if(!k)continue;if(!m.has(k))m.set(k,[]);m.get(k).push(e);}return [...m].filter(([,a])=>a.length>1)}
const cases=['erg','poss','dat','ins','loc'];
function audit(n){
 const roots=n.LEXICON.filter(e=>e.derivacao==='base'),active=n.LEXICON;
 const surfaces=[];
 const add=(word,label)=>surfaces.push({word,label});
 const canonical=new Set(n.ALL_ENTRIES.map(e=>e.neo));
 for(const w of ['ae','tei','sei','anei','teinei','seinei'])canonical.add(w);
 const cs=new Set();for(const w of canonical){
  add(w,w);for(const c of cases){const s=n.withCase(w,c);add(s,w+':'+c);cs.add(s)}
  const s=n.withCase(w,'loc',true);if(s!==n.withCase(w,'loc')){add(s,w+':loc');cs.add(s)}
 }
 for(const w of canonical){const s=w+(/[aeiou]$/.test(w)?'ia':'a');if(!canonical.has(s)&&!cs.has(s))add(s,w+':copula')}
 for(let i=0;i<=9999;i++)add(n.numberToNeo(i),'number:'+i);
 for(const [k,w] of Object.entries(n.MARKERS))add(w,'marker:'+k);
 const spelling=group(surfaces,e=>e.word), ipa=group(surfaces,e=>n.pronounce(e.word)).filter(([,a])=>new Set(a.map(x=>x.word)).size>1);
 const weak=group(active,e=>plain(n.pronounce(e.neo)));
 const segments=e=>ph.phonemes(n.spokenForm(e.neo),true).map(x=>x.value.replace('ː',''));
 const dels=new Map(),full=new Map(),pairs=new Map();
 const pair=(a,b,why)=>{if(a.neo===b.neo)return;let [x,y]=[a,b].sort((a,b)=>a.neo.localeCompare(b.neo));pairs.set(x.neo+'|'+y.neo,{a:x,b:y,why})};
 for(const e of active){const s=segments(e),k=s.join('|');if(!full.has(k))full.set(k,[]);full.get(k).push(e);
  for(let i=0;i<s.length;i++){const d=s.filter((_,j)=>i!==j).join('|'),key=i+':'+d;if(!dels.has(key))dels.set(key,[]);dels.get(key).push({e,p:s[i],d})}}
 for(const a of dels.values()){for(let i=0;i<a.length;i++){for(let j=i+1;j<a.length;j++)if(a[i].p!==a[j].p)pair(a[i].e,a[j].e,'substituição');for(const b of full.get(a[i].d)||[])pair(a[i].e,b,'inserção/remoção')}}
 const stat={roots:roots.length,active:active.length,entries:n.ALL_ENTRIES.length,long:roots.filter(e=>/([aeiou])\1/.test(e.neo)).length,adjacent:roots.filter(e=>/[aeiou]{2}/.test(e.neo)).length,exactLexical:group(active,e=>n.pronounce(e.neo)).length,weakGroups:weak.length,weakWords:weak.reduce((s,[,a])=>s+a.length,0),nearPairs:pairs.size,surfaceAnalyses:surfaces.length,duplicateSpellings:spelling.length,oralCollisions:ipa.length};
 return {stat,weak,pairs:[...pairs.values()],spelling,ipa};
}
const A=audit(old),B=audit(neo);
const tsv=(name,rows)=>fs.writeFileSync(path.join(out,name),rows.map(a=>a.map(x=>String(x??'').replace(/[\t\n\r]/g,' ')).join('\t')).join('\n')+'\n');
tsv('Neo_35_contrastes.tsv',[['edição','som sem tonicidade/duração','Neo','Português','IPA'],...[['3.4',A,old],['3.5',B,neo]].flatMap(([v,a,n])=>a.weak.flatMap(([k,g])=>g.map(e=>[v,k,e.neo,e.pt,n.pronounce(e.neo)])))]);
tsv('Neo_35_pares_proximos.tsv',[['Neo A','Português A','IPA A','Neo B','Português B','IPA B','diferença'],...B.pairs.sort((x,y)=>x.a.neo.localeCompare(y.a.neo)||x.b.neo.localeCompare(y.b.neo)).map(({a,b,why})=>[a.neo,a.pt,neo.pronounce(a.neo),b.neo,b.pt,neo.pronounce(b.neo),why])]);
tsv('Neo_35_colisoes_superficie.tsv',[['edição','tipo','chave','formas','análises'],...[['3.4',A],['3.5',B]].flatMap(([v,a])=>[['grafia',a.spelling],['IPA',a.ipa]].flatMap(([t,g])=>g.map(([k,e])=>[v,t,k,[...new Set(e.map(x=>x.word))].join(' / '),e.map(x=>x.label).join(' / ')])))]);
fs.writeFileSync(path.join(out,'Neo_35_auditoria.json'),JSON.stringify({before:A.stat,after:B.stat},null,2)+'\n');
console.log(A.stat,B.stat);
