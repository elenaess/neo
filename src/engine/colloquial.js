// Opt-in register. Never rewrite unrecognized clauses or remove case/tense markers.
const core = require('./core');
const modern = require('./modernGrammar');
const {CONNECTIVES} = require('./modernLexicon');

const normalize = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const VERBS = new Map([['trabalho','varir'],['como','selir'],['bebo','velir']]);
const PT_VERBS = new Map([...VERBS].map(([pt,neo])=>[neo,pt]));
const FORMS = [
  ['oru','or'],['pore','por'],['kadi','kai'],['enkadi','enkai'],
  ['emba','em'],['porai','prai'],['mai ie','maie'],['mai leif','maif'],['gylaia','gyla'],
];
const RESERVED = new Set([
  'a','da','auf','vu','li','no','ie','hei','sava',
  'ur','deri','care','tavi','peni','gori','naku','bely','hiri','mepo',
  'em','fen','tal','vor','lum','nec','zar','kiv','nop','ami','mon',
  ...Object.keys(core.PRON_FORM),...CONNECTIVES.map(x=>x.neo),
]);
const isNumeral = word => {
  // Check the full currently supported productive numeral range, not just dictionary entries.
  for(let n=0;n<=9999;n++) if(modern.numberToNeo(n)===word) return true;
  return false;
};

function auditCompactForms() {
  return FORMS.map(([original,candidate])=>{
    const key=normalize(candidate);
    const matches=modern.LEXICON.filter(e=>normalize(e.neo)===key || normalize(e.forma_legada||'')===key)
      .map(e=>({neo:e.neo,pt:e.pt}));
    const reasons=[];
    if(matches.length || core.analyzeNoCase(key) || core.LEGACY?.[key]) reasons.push('colisão lexical ou derivacional');
    if(RESERVED.has(key)||isNumeral(key)) reasons.push('forma gramatical ou numeral reservado');
    if(/[bcdfghjklmnpqrstvwxz]{2}/i.test(candidate)) reasons.push('revisar encontro consonantal');
    if(/[aeiouy]{2}/i.test(candidate)) reasons.push('revisar ditongo, hiato e acento');
    if(candidate==='gyla') reasons.push('apagar a cópula confunde predicação e adjetivo');
    if(original==='mai leif'||original==='mai ie') reasons.push('fusão de morfemas exige validação oral e reversibilidade');
    return {original,candidate,matches,reasons,status:reasons.length?'review':'oral-validation',enabled:false};
  });
}

// Orthographic bounds only: each adjacent vowel sequence may be one or several
// nuclei. This is intentionally not a phonological or speaking-rate measurement.
function estimateSyllableRange(text) {
  const words=String(text).toLowerCase().match(/[\p{L}]+/gu)||[];
  let min=0,max=0;
  for(const word of words){
    min+=(word.match(/[aeiouy]+/g)||[]).length;
    max+=(word.match(/[aeiouy]/g)||[]).length;
  }
  return {min,max,method:'orthographic-vowel-bounds'};
}

function unwrap(text) {
  const match=String(text).match(/^(\s*)(.*?)([.!?]?)(\s*)$/u);
  if(!match)return null;
  return {before:match[1],body:match[2],punct:match[3],after:match[4]};
}
function parsePtChain(text) {
  const parts=text.split(/\s+e\s+/i);
  if(parts.length<2)return null;
  const clauses=parts.map(part=>{
    const m=normalize(part.trim()).match(/^eu\s+(?:(nao)\s+)?(trabalho|como|bebo)$/u);
    return m?{verb:VERBS.get(m[2]),negative:!!m[1]}:null;
  });
  if(clauses.some(x=>!x))return null;
  // Repetition may be deliberate emphasis/anaphora: keep the full register.
  if(clauses.some((x,i)=>i>0&&x.verb===clauses[i-1].verb&&x.negative===clauses[i-1].negative))return null;
  return clauses;
}
const predicate = clause => (clause.negative?'ie ':'')+clause.verb;
const full = clause => 'mai '+predicate(clause);
function reduceColloquial(source,canonical){
  const input=unwrap(source), output=unwrap(canonical.text);
  if(!input||!output||input.punct!==output.punct)return canonical;
  const clauses=parsePtChain(input.body);
  if(!clauses)return canonical;
  // The source and the canonical engine must agree exactly. If grammar evolves,
  // this guard disables the rule instead of silently changing meaning.
  const expected=clauses.map(full).join(' ei ');
  if(output.body!==expected)return canonical;
  const compact=[full(clauses[0]),...clauses.slice(1).map(predicate)].join(' ei ');
  const text=output.before+compact+output.punct+output.after;
  const reductions=clauses.length-1;
  return {...canonical,text,canonicalText:canonical.text,register:'colloquial',reductions,
    syllableRange:estimateSyllableRange(text),
    analysis:[{type:'colloquial-elision',neo:'mai',pt:'eu',explanation:reductions+' retomada(s) do mesmo sujeito após ei; forma plena preservada na análise.'},...canonical.analysis]};
}

function decodeColloquial(text) {
  const input=unwrap(text);
  if(!input)return null;
  const parts=input.body.split(/\s+ei\s+/);
  if(parts.length<2)return null;
  const clauses=parts.map((part,i)=>{
    const m=part.trim().match(/^(?:(mai)\s+)?(?:(ie)\s+)?(varir|selir|velir)$/u);
    if(!m||(i===0&&!m[1]))return null;
    return {verb:m[3],negative:!!m[2],explicit:!!m[1]};
  });
  if(clauses.some(x=>!x))return null;
  // The opt-in convention fixes the implicit subject to the initial mai.
  // In all other constructions, no subject is guessed.
  const pt=clauses.map(c=>'eu '+(c.negative?'não ':'')+PT_VERBS.get(c.verb)).join(' e ');
  const canonicalText=input.before+clauses.map(full).join(' ei ')+input.punct+input.after;
  return {text:input.before+pt+input.punct+input.after,canonicalText,register:'colloquial',
    analysis:[{type:'colloquial-elision',neo:'mai',pt:'eu',explanation:'Retomada do sujeito de primeira pessoa na coordenação coloquial.'}]};
}

module.exports={reduceColloquial,decodeColloquial,auditCompactForms,estimateSyllableRange};
