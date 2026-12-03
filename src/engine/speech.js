/* Neo 3.2 oral register: source roots and morphology are never rewritten.
   Accept reductions only when their surface forms cannot shadow another
   canonical word, case, numeral or historical alias. */
const onset=new Set(['pr','tr','kr','pl','kl','fl','st','sk']);
function candidates(word){
  if(!/^[ptkdgfshmnlraeiou-]+$/.test(word))return [];
  // Explicit contraction requested for the deity root and its case forms.
  const special=word.replace(/^aarela(?=$|k[ae]$|n[ae]$|r[ae]$|t[ae]$|l[ae]$|ia$)/,'aahla');
  if(special!==word)return [special];
  // Vocalize coda l, but never an onset l or the l of an onset cluster.
  const vocal=word.replace(/([aeiou])l(?=[ptkdgfshmnlr]|$|-)/g,'$1u');
  // Avoid a double/triple l, or another repeated consonant across a suffix.
  const simple=vocal.replace(/([ptkdgfshmnlr])\1+/g,'$1');
  // Open groups of 3+ consonants with a weak e between the first and rest.
  // Keep recognizable allowed two-consonant clusters (pr, tr, etc.).
  const open=simple.replace(/[ptkdgfshmnlr]{3,}/g,s=>s.length===3&&/[nlrs]/.test(s[0])&&onset.has(s.slice(1))?s:s.slice(0,-2).split('').join('e')+'e'+s.slice(-2));
  return [...new Set([open,simple,vocal,word.replace(/([ptkdgfshmnlr])\1+/g,'$1')])].filter(w=>w!==word&&!/[aeiou]{4}|(.)\1\1/.test(w));
}
function createSpeechIndex(canonical,legacy){
  const known=new Set(canonical),blocked=new Set([...known,...Object.keys(legacy)]);
  const options=new Map(),owners=new Map();
  for(const w of known){
    const list=candidates(w); options.set(w,list);
    for(const x of list){if(!owners.has(x))owners.set(x,new Set());owners.get(x).add(w)}
  }
  const forward=new Map(),reverse=new Map();
  for(const [w,list] of options){
    const alias=list.find(x=>!blocked.has(x)&&owners.get(x).size===1&&!reverse.has(x));
    if(alias){forward.set(w,alias);reverse.set(alias,w)}
  }
  return {forward,reverse,form:w=>forward.get(w)||w,canonical:w=>reverse.get(w)||w};
}
module.exports={candidates,createSpeechIndex};
