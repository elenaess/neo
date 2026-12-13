/* Aesthetic overlay: preserve the base register and every superseded alias. */
const base=require('../data/neo-v37-fluent.json');
const patch=[require('../data/neo-v37-aesthetic-1.json'),require('../data/neo-v37-aesthetic-2.json'),require('../data/neo-v37-aesthetic-3.json'),require('../data/neo-v37-aesthetic-4.json'),require('../data/neo-v37-aesthetic-5.json'),require('../data/neo-v37-aesthetic-6.json'),require('../data/neo-v37-aesthetic-7.json')].flat();
module.exports=function fluentData(entries){
 const forward=new Map(base.forms),history=new Map(base.history||[]),roots={...base.roots};
 const rootSet=new Set(entries.filter(e=>e.derivacao==='base').map(e=>e.neo));
 for(const [source,value] of patch){
  if(forward.has(source))history.set(forward.get(source),source);
  forward.set(source,value);
  if(rootSet.has(source))roots[source]=value;
 }
 return {...base,roots,forms:[...forward],history:[...history],stats:{...base.stats,surfaceAliases:forward.size,aestheticRevision:{examined:163589,changed:patch.length,blocked:25255,historyAliases:history.size,rootAliases:Object.keys(roots).length,before:{hiatus:1463,repeat:13791,cluster:22417,long:28761},after:{hiatus:330,repeat:77,cluster:5796,long:22014},regressionExcluded:['selala']}},examples:{...base.examples,onaona:{before:'onan',after:'onai'}}};
};
