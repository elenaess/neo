const fs=require('node:fs'), path=require('node:path');
const BASE=require('../src/data/neo-v3.json'), REV=require('../src/data/neo-v31-migration.json');
const {norm}=require('../src/engine/lexiconSearch');
const old=BASE.entries.map(e=>({...e,neo:REV.map[e.neo]||e.neo,raiz:REV.map[e.raiz]||e.raiz}));
const lookup=new Map();for(const e of old.filter(e=>!e.produtiva))if(!lookup.has(norm(e.pt)))lookup.set(norm(e.pt),e);
const entries=[], replaced={}, aliases={};
const occupied=new Set(old.map(e=>e.neo));
const partsFor={
 'equador':'linha+centro','brasa':'carvão+fogo','marfim':'elefante+dente','salvador':'salvar','lírio':'flor+branco','atol':'coral+anel','melro':'preto+pássaro','estepe':'planície+grama','incenso':'perfume+fumaça','granito':'pedra+grão','trindade':'três+unidade','feudo':'terra+senhor+posse'
};
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8').trim().split('\n').filter(l=>l&&!l.startsWith('#')).map(l=>l.split('|'));
const places=read('neo33_places.tsv'), ideos=read('neo33_ideologies.tsv'), placeMap=new Map(places.map(r=>[norm(r[0]),r]));
const get=t=>lookup.get(norm(t));
const rootsNew={'brasa':'haaro','lírio':'loemi','atol':'haaren','melro':'sairoa','estepe':'leimao','incenso':'naolai','granito':'keilaa'};
function add(pt,neo,components,kind,extra={}){
 const prev=get(pt);if(prev&&prev.neo===neo&&prev.derivacao!=='base'&&kind!=='topônimo'&&kind!=='ideologia'){return prev}
 if(prev&&kind!=='topônimo'){replaced[prev.neo]=neo;occupied.delete(prev.neo);}
 if(occupied.has(neo)){
  // Productive templates of the identical meaning can be promoted, not duplicated.
  const existing=old.find(x=>x.neo===neo);
  if(existing?.produtiva){replaced[neo]=neo;occupied.delete(neo)}
  else throw Error('collision '+pt+' '+neo+' '+existing?.pt);
 }
 occupied.add(neo);
 const e={neo,pt,classe:kind==='topônimo'?'substantivo':extra.classe||'substantivo',raiz:components[0],derivacao:kind,componentes:components,base_pt:extra.base_pt||pt,dominio:kind==='topônimo'?'Geografia/Nomes próprios':kind==='ideologia'||kind==='adepto'?'Sociedade/Ideologias':'Léxico/Compostos',origem:'neo33',fonte_vocabulario:'Neo 3.3 / composição semântica',harmonia:/[ei][^aeiou]*$/.test(neo)?'E':'A',...extra};
 entries.push(e);lookup.set(norm(pt),e);return e;
}
function resolve(t,stack=[]){
 const historical=old.find(e=>!e.produtiva&&norm(e.pt)===norm(t));
 if(t==='salvador'){const q=entries.find(e=>e.pt==='salvador');if(q)return q.neo;const root=resolve('salvar');return add(t,root+'-ner',[root],'composto',{glosa:'salvar + ner'}).neo;}
 if(t==='equador'){const q=get(t);if(q&&!q.isPlace)return q.neo;return historical?.neo||resolve('linha')+'-'+resolve('centro');}
 if(rootsNew[t]&&!get(t))return add(t,rootsNew[t],[rootsNew[t]],'base',{base_pt:t}).neo;
 if(stack.includes(norm(t)))throw Error('cycle '+stack+' '+t);
 if(placeMap.has(norm(t)))return place(t,[...stack,norm(t)]).neo;
 const x=get(t);if(x)return x.neo;
 const b=partsFor[t];if(!b)throw Error('missing '+t);
 const roots=b.split('+').map(i=>resolve(i,[...stack,norm(t)]));
 const neo=roots.join('-')+(t==='salvador'?'-ner':'');
 return add(t,neo,roots,'composto',{glosa:b}).neo;
}
const done=new Map();
function place(t,stack=[]){
 const key=norm(t);if(done.has(key))return done.get(key);
 const [pt,basis,motivacao]=placeMap.get(key);const parts=basis.split('+').map(i=>resolve(i,stack));
 const neo=parts.join('-');
 const e=add(pt,neo,parts,'topônimo',{isPlace:true,base_pt:basis,glosa:basis,motivacao,categoria:places.indexOf(placeMap.get(key))<197?'país ou entidade política':'lugar geográfico'});
 done.set(key,e);return e;
}
for(const [pt] of places)place(pt,[norm(pt)]);
for(const [pt,basis,suffix] of ideos){
 const parts=basis.split('+').map(x=>resolve(x));
 const neo=parts.join('-')+(parts.length===1&&!suffix.startsWith('nie')?'':'-')+suffix;
 add(pt,neo,parts,suffix.endsWith('ner')?'adepto':suffix.endsWith('len')?'adjetivo':'ideologia',{base_pt:basis,glosa:basis+' + '+suffix,classe:suffix.endsWith('len')?'adjetivo':'substantivo'});
}
const feudo=resolve('feudo');add('feudal',feudo+'-len',[feudo],'adjetivo',{base_pt:'feudo',glosa:'feudo + len',classe:'adjetivo'});
for(const [pt,placeName] of read('neo33_demonyms.tsv')){
 const base=place(placeName).neo;
 add(pt,base+'-len',[base],'gentílico',{base_pt:placeName,glosa:placeName+' + len',classe:'adjetivo'});
}
for(const [a,b] of Object.entries({'EUA':'Estados Unidos','Estados Unidos da América':'Estados Unidos','Holanda':'Países Baixos','Países Baixos':'Países Baixos','Tchéquia':'República Tcheca','República Checa':'República Tcheca','Birmânia':'Myanmar','Suazilândia':'Eswatini','Burkina Faso':'Burquina Faso','República do Congo':'Congo','Congo-Brazzaville':'Congo','Congo-Kinshasa':'República Democrática do Congo','RDC':'República Democrática do Congo','Timor Leste':'Timor-Leste','Cabo-Verde':'Cabo Verde','Vaticano':'Vaticano','Cidade do Vaticano':'Vaticano','República da Coreia':'Coreia do Sul','Reino Unido da Grã-Bretanha e Irlanda do Norte':'Reino Unido','República Popular da China':'China','República Popular Democrática da Coreia':'Coreia do Norte','Cazaquistao':'Cazaquistão','Moldova':'Moldávia','Bielorrússia':'Bielorrússia','Belarus':'Bielorrússia','Vietnam':'Vietnã','Turquía':'Turquia','Pérsia':'Irã','Ceilão':'Sri Lanka','Síria':'Síria','Seychelles':'Seicheles','Arábia Saudita':'Arábia Saudita'}))aliases[norm(a)]=get(b).neo;
fs.writeFileSync(path.join(__dirname,'../src/data/neo-v33.json'),JSON.stringify({version:'3.3',entries,replaced,aliases},null,2)+'\n');
console.log(entries.length,'new entries',Object.keys(replaced).length,'replacements',done.size,'place entries');
