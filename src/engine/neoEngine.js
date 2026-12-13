const modern = require('./modernGrammar');
const LEXICON = modern.LEXICON;
const {reduceColloquial,decodeColloquial,auditCompactForms,estimateSyllableRange} = require('./colloquial');
const {
  createLexiconIndex,
  searchLexiconPage: searchPage,
} = require('./lexiconSearch');
const {formatAnalysis} = require('./analysisFormatter');

let SEARCH_INDEX = createLexiconIndex(LEXICON);
let SEARCH_INDEX_SIZE = LEXICON.length;

function refreshSearchIndexIfNeeded(){
  if(SEARCH_INDEX_SIZE === LEXICON.length) return;
  SEARCH_INDEX = createLexiconIndex(LEXICON);
  SEARCH_INDEX_SIZE = LEXICON.length;
}

function translatePtToNeo(text,{register='standard'}={}){
  const source=String(text ?? '');
  const result=modern.translatePtToNeo(source);
  return register==='colloquial'?reduceColloquial(source,result):result;
}
function translateNeoToPt(text,{register='standard'}={}){
  const source=String(text ?? '');
  if(register==='colloquial'){
    const decoded=decodeColloquial(source);
    if(decoded)return decoded;
  }
  return modern.translateNeoToPt(source);
}

function searchLexiconPage(query, options={}){
  modern.ensureSearchEntry(query);
  refreshSearchIndexIfNeeded();
  return searchPage(SEARCH_INDEX, query, options);
}

function searchLexicon(query, filters={}){
  return searchLexiconPage(query, {...filters, offset:0, limit:100}).items;
}

module.exports={
  translatePtToNeo,
  translateNeoToPt,
  searchLexicon,
  searchLexiconPage,
  formatAnalysis,
  auditCompactForms,
  estimateSyllableRange,
  LEXICON,
  DOMAINS:[...new Set(LEXICON.map(x=>x.dominio))].sort(),
};
