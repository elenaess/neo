/* Build an entirely offline viewer using the very same renderer and glyph data. */
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const r=require('../src/engine/raeloe');
const data=JSON.stringify(r.GLYPHS);
const engine=fs.readFileSync(path.join(root,'src/engine/raeloe.js'),'utf8')
 .replace("require('../script/raeloe-glyphs.json')",data)
 .replace('module.exports=','window.Raeloe=');
const sample=require('../texts/genesis-interlinear.json').verses[0].neo;
const html=`<!doctype html>
<html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Raeloe 2.0 · Neo 3.1</title>
<style>
*{box-sizing:border-box}body{background:#f8f3e9;color:#26333b;font-family:system-ui,sans-serif;margin:0}header{background:#233139;color:#fff9ed;padding:2rem max(1.4rem,calc((100% - 1100px)/2))}h1{font-family:Georgia,serif;font-size:3rem;font-weight:normal;margin:0 0 .4rem}header p{margin:0;color:#e6ba84}main{max-width:1140px;margin:auto;padding:1.5rem;display:grid;grid-template-columns: minmax(260px,1fr) minmax(260px,1.35fr);gap:1.5rem}.panel{border:1px solid #d8cdbb;border-radius:10px;padding:1.25rem;background:#fffcf6}h2{margin-top:0;font-family:Georgia,serif;font-size:1.4rem}label{display:block;font-weight:600;margin:.8rem 0 .4rem}textarea{width:100%;min-height:180px;resize:vertical;font:inherit;padding:.7rem;border:1px solid #b9ab96;border-radius:5px;color:inherit;background:#fffdf8}input[type=range]{width:100%}button{font:inherit;padding:.65rem .9rem;border:1px solid #374b53;background:#26333b;color:white;border-radius:5px;cursor:pointer;margin:.7rem .2rem .2rem 0}button:focus-visible,textarea:focus-visible,input:focus-visible{outline:3px solid #a97b4f}#preview{min-height:310px;overflow:auto;background:#f3ede1;padding:18px;border-radius:8px}#preview svg{display:block}#error{color:#9e412d;min-height:1.4rem}small{color:#67645c}output{font-variant-numeric:tabular-nums}.atlas{grid-column:1/-1;display:flex;gap:.5rem;flex-wrap:wrap}.atlas h2{width:100%}.glyph{padding:.5rem;text-align:center;background:#f3ede1;border-radius:5px;min-width:58px}.glyph svg{display:block;margin:auto}@media(max-width:680px){main{grid-template-columns:1fr}h1{font-size:2.4rem}}
</style>
<header><h1>Raeloe</h1><p>Escrita cursiva vertical · Neo 3.1</p></header>
<main><section class="panel"><h2>Transliteração latina</h2><label for="input">Escreva em Neo</label><textarea id="input" spellcheck="false">${sample}</textarea><label for="height">Altura de coluna: <output id="value">1000</output></label><input id="height" type="range" min="300" max="1800" step="50" value="1000"><button id="example">Gênesis 1:1</button><button id="download">Baixar SVG</button><p role="alert" id="error"></p><small>Transcrição de grafemas, não tradução automática. Leitura de cima para baixo; colunas da esquerda para a direita.</small></section>
<section class="panel"><h2>Escrita Raeloe</h2><div id="preview" role="img" aria-label="Transcrição em colunas verticais"></div><p><small id="canonical"></small></p></section>
<section class="panel atlas" id="atlas"><h2>Alfabeto e números</h2></section></main>
<script>${engine}
const input=document.getElementById('input'),height=document.getElementById('height'),preview=document.getElementById('preview'),err=document.getElementById('error'),download=document.getElementById('download');let svg='';
function update(){document.getElementById('value').value=height.value;try{const c=Raeloe.encode(input.value);svg=Raeloe.renderSVG(c,{maxHeight:Number(height.value),scale:.45});preview.innerHTML=svg;err.textContent='';document.getElementById('canonical').textContent='Romanização: '+Raeloe.decode(c);download.disabled=!c.length}catch(e){svg='';preview.textContent='';document.getElementById('canonical').textContent='';err.textContent=e.message;download.disabled=true}}
input.addEventListener('input',update);height.addEventListener('input',update);document.getElementById('example').onclick=()=>{input.value=${JSON.stringify(sample)};update()};download.onclick=()=>{const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));const a=document.createElement('a');a.href=url;a.download='raeloe.svg';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
for(const k of [...Object.keys(Raeloe.GLYPHS.consonants),...Object.keys(Raeloe.GLYPHS.vowels),...'0123456789']){const box=document.createElement('div');box.className='glyph';box.innerHTML=Raeloe.renderSVG(k,{maxHeight:110,scale:.42});const label=document.createElement('small');label.textContent=k;box.appendChild(label);document.getElementById('atlas').appendChild(box)}
update();
</script></html>`;
fs.writeFileSync(path.join(root,'extras/Raeloe_Conversor.html'),html);
fs.writeFileSync(path.join(root,'extras/Raeloe_Genesis_1_1.svg'),r.renderSVG(sample,{maxHeight:780,scale:.65,color:'#26333b',paper:'#f8f3e9'})+'\n');
