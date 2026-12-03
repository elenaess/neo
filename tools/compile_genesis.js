/* Controlled interlinear edition: each Neo surface unit has one explicit gloss.
   No machine-translated unknown Portuguese words may leak into the script. */
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const n=require('../src/engine/neoV3'),r=require('../src/engine/raeloe');
const {norm}=require('../src/engine/lexiconSearch');
const supplement=require('../texts/genesis-lexicon.json');
const PT=new Map();
for(const e of n.LEXICON)if(!PT.has(norm(e.pt)))PT.set(norm(e.pt),e);
const pron={eu:'ae',você:'tei',ele:'sei',ela:'sei',nós:'anei',vocês:'teinei',eles:'seinei',elas:'seinei'};
const tags={E:['erg','AG'],G:['poss','GEN'],D:['dat','DAT'],I:['ins','INS'],L:['loc','LOC']};
const markers={P:['da','PASSADO'],F:['ao','FUTURO'],A:['a','CÓPULA'],N:[n.MARKERS.negative,'NÃO'],L:['li','PLURAL']};
const punct=new Set(Object.keys(r.GLYPHS.punctuation).filter(x=>x!=='space'));
const seen=new Set();
for(const p of Object.values(supplement.proposals)){
  if(n.ALL_ENTRIES.some(x=>x.neo===p.neo)||seen.has(p.neo))throw Error('proposta colide com léxico: '+p.neo);seen.add(p.neo);
}
function entry(raw){
  if(punct.has(raw))return {neo:raw,gloss:raw,p:true};
  if(raw.startsWith('$')){
    const m=markers[raw.slice(1)];if(!m)throw Error('marcador '+raw);
    return {neo:m[0],gloss:m[1]};
  }
  const [head,tag,...extra]=raw.split(':');
  if(extra.length||!head||(tag&&!tags[tag]))throw Error('caso inválido '+raw);
  let neo,gloss,proposal=false;
  if(head.startsWith('#')){
    const value=Number(head.slice(1));if(!Number.isInteger(value))throw Error('numeral '+head);
    neo=n.numberToNeo(value);gloss=String(value);
  }else if(head.startsWith('=')){
    gloss=head.slice(1);neo=pron[gloss];if(!neo)throw Error('pronome '+head);
  }else if(head.startsWith('@')){
    const k=head.slice(1);const special=supplement.names[k]||supplement.proposals[k];
    if(!special)throw Error('termo especial '+head);
    ({neo,pt:gloss}=special);proposal=!!supplement.proposals[k];
  }else{
    const key=head.replaceAll('_',' '),v=PT.get(norm(key));
    if(!v)throw Error('termo ausente: '+key);
    neo=v.neo;gloss=v.pt+(v.classe==='verbo'?' (INF)':'');
  }
  if(tag){neo=n.withCase(neo,tags[tag][0]);gloss+='-'+tags[tag][1]}
  return {neo,gloss,proposal};
}
function joined(parts){
  return parts.map(x=>x.neo).join(' ').replace(/\s+([.,;:!?»])/g,'$1').replace(/([«])\s+/g,'$1').trim();
}
function compile(){
  const src=fs.readFileSync(path.join(root,'texts/genesis-1-3.tsv'),'utf8');
  const out=[];let errors=[];
  for(const line of src.split('\n')){
    if(!line||line.startsWith('#'))continue;
    const [chapter,verse,order,pt]=line.split('|');
    try{
      const units=order.trim().split(/\s+/).map(entry);
      const neo=joined(units),cells=r.encode(neo);
      if(r.decode(cells)!==neo.toLowerCase())throw Error('transliteração não reversível');
      out.push({chapter:Number(chapter),verse:Number(verse),neo,pt,units,cells});
    }catch(e){errors.push(chapter+':'+verse+' '+e.message)}
  }
  if(errors.length)throw Error(errors.join('\n'));
  for(const [chapter,count] of [[1,31],[2,25],[3,24]]){
    const v=out.filter(x=>x.chapter===chapter);
    if(v.length!==count||v.some((x,i)=>x.verse!==i+1))throw Error('versículos faltantes: '+chapter);
  }
  return out;
}
if(require.main===module){
  const out=compile();fs.writeFileSync(path.join(root,'texts/genesis-interlinear.json'),'{\n  "version": "Neo 3.1 / Raeloe 2.0",\n  "source": "World English Bible Classic, public domain, https://ebible.org/eng-web/GEN01.htm",\n  "verses": [\n    '+out.map(v=>JSON.stringify(v)).join(',\n    ')+'\n  ]\n}\n');
  console.log('Verses:',out.length,'units:',out.reduce((s,x)=>s+x.units.length,0),'cells:',out.reduce((s,x)=>s+x.cells.length,0));
}
module.exports={compile,entry};
