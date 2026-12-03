/* Raeloe: an original vertical Neo writing system. All graphics are original vectors. */
const GLYPHS=require('../script/raeloe-glyphs.json');
const J=GLYPHS.joining;
const joins=c=>!!c&&['consonants','vowels'].includes(c.kind);
const vowels=new Set(Object.keys(GLYPHS.vowels));
const consonants=new Set(Object.keys(GLYPHS.consonants));
const alias={'“':'«','”':'»','‘':"'",'’':"'",'–':'—','"':'«'};
function encode(s){
  const text=String(s).toLowerCase(),cells=[];
  for(let i=0;i<text.length;i++){
    const c=text[i],ch=alias[c]||c;
    if(consonants.has(ch)){
      const marks=[];
      while(i+1<text.length&&vowels.has(text[i+1]))marks.push(text[++i]);
      cells.push({kind:'consonants',key:ch,marks});
    }else if(vowels.has(ch)){
      cells.push({kind:'vowels',key:ch,marks:[]});
    }else if(/^[0-9]$/.test(ch)){
      cells.push({kind:'digits',key:ch,marks:[]});
    }else if(/\s/.test(ch)){
      if(cells.length&&cells.at(-1).key!=='space')cells.push({kind:'punctuation',key:'space',marks:[]});
    }else if(GLYPHS.punctuation[ch]){
      cells.push({kind:'punctuation',key:ch,marks:[]});
    }else throw new Error('Caractere não representável em Raeloe: '+c);
  }
  if(cells.at(-1)?.key==='space')cells.pop();
  return cells;
}
function decode(cells){return cells.map(c=>c.key==='space'?' ':c.key+(c.marks||[]).join('')).join('')}
function height(c){return GLYPHS[c.kind][c.key].height||Math.max(100,(c.marks?.length||0)*25+24)}
function layout(cells,maxHeight=1000){
  const cols=[];let col=[],h=0,word=[],wh=0;
  const commit=()=>{
    if(!word.length)return;
    if(h+wh>maxHeight&&col.length){cols.push(col);col=[];h=0}
    for(const c of word){
      const ch=height(c);
      if(h+ch>maxHeight&&col.length){cols.push(col);col=[];h=0}
      if(c.key==='space'&&!col.length)continue;
      col.push({cell:c,y:h});h+=ch;
    }
    word=[];wh=0;
  };
  for(const c of cells){word.push(c);wh+=height(c);if(c.key==='space')commit()}
  commit();if(col.length)cols.push(col);return cols;
}
function renderSVG(cells,{maxHeight=1000,scale=0.23,color='#242733',paper='none'}={}){
  const cols=layout(typeof cells==='string'?encode(cells):cells,maxHeight);
  const pitch=105, pad=14, width=Math.max(pitch,cols.length*pitch)+pad*2, ht=maxHeight+pad*2;
  const shape=(g,width=J.strokeWidth)=>[...(g.strokes||[]).map(d=>`<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`),...(g.fills||[]).map(d=>`<path d="${d}" fill="${color}"/>`)].join('');
  const body=cols.map((col,i)=>col.map(({cell:c,y},j)=>{
    const g=GLYPHS[c.kind][c.key];
    const marks=(c.marks||[]).map((m,j)=>`<g transform="translate(${J.markX} ${J.markY+j*J.markStep})">${shape(GLYPHS.marks[m],3.0)}</g>`).join('');
    const joined=joins(c)?shape({strokes:[joins(col[j-1]?.cell)?J.medialIn:J.initial,joins(col[j+1]?.cell)?`M 43 92 L 43 ${height(c)}`:height(c)>100?`M 43 92 L 43 ${height(c)-8} C 43 ${height(c)-4} 33 ${height(c)-1} 25 ${height(c)-1}`:J.final]}):'';
    return `<g transform="translate(${pad+i*pitch} ${pad+y})">${shape(g)}${joined}${marks}</g>`;
  }).join('')).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${ht}" width="${width*scale}" height="${ht*scale}"><rect width="100%" height="100%" fill="${paper}"/>${body}</svg>`;
}
module.exports={GLYPHS,encode,decode,height,layout,renderSVG,joins};
