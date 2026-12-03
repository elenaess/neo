"""Build the original Neo v3 phonological lexicon, reproducibly and without loanwords."""
from __future__ import annotations
import csv, hashlib, json, random, re, subprocess, unicodedata
from collections import Counter, defaultdict
from pathlib import Path
BASE=Path(__file__).resolve().parent
ROOT=BASE.parent
def norm(s): return ''.join(c for c in unicodedata.normalize('NFD',s.lower().strip()) if unicodedata.category(c)!='Mn')
legacy=json.loads(subprocess.check_output(['node','-e',"console.log(JSON.stringify(require('./src/engine/modernGrammar').LEXICON))"],cwd=ROOT))
with (BASE/'neo_v3_concepts.tsv').open() as f: concepts=list(csv.DictReader(f,delimiter='\t'))
assert len(concepts)==10000
curated_domains={}
for line in (BASE/'neo_v3_curated.tsv').read_text().splitlines():
    if line and not line.startswith('#'):
        domain,_,words=line.split('|')
        for pt in words.split(','):curated_domains.setdefault(norm(pt.strip()),domain)
# Neo-specific original spellings, never selected from the inspiration languages.
HAND={
'humano':'toio','deus':'aarela','céu':'oira','terra':'taane','luz':'eilea','escuridão':'sorane','água':'naore',
'fogo':'reis','sol':'raelo','lua':'eomia','estrela':'seliara','espírito':'haerie','vida':'maelo','morte':'thae',
'começo':'aenia','criar':'eilara','ver':'sairo','dizer':'roena','fazer':'kaire','existir':'seone','dia':'aari','noite':'neila',
'manhã':'eorana','tarde':'doreia','bom':'aeme','ruim':'nore','grande':'oraane','pequeno':'teilo','casa':'maira','comida':'narea',
'cachorro':'rasko','gato':'liora','cavalo':'taelor','vaca':'meena','pato':'kaira','galinha':'roenae','peixe':'soira',
'pássaro':'eilar','porco':'paaro','ovelha':'laeni','leão':'haasken','tigre':'kieora','onça':'saelor','lobo':'neiro',
'raposa':'aelti','urso':'torna','elefante':'moelani','baleia':'oorela','golfinho':'faroen','tubarão':'estraan',
'árvore':'kaalo','planta':'maeira','fruto':'sorea','semente':'neli','mar':'aoro','oceano':'eaoran','rio':'teora',
'montanha':'taare','floresta':'saaren','pedra':'keino','areia':'seira','vento':'haora','chuva':'lenae','neve':'eisara',
'coração':'aelora','cabeça':'morae','mão':'seeno','olho':'laero','orelha':'neare','boca':'poira',
'amor':'aelena','amizade':'aerena','paz':'meilo','guerra':'kares','alegria':'ealina','medo':'saale','tristeza':'miaren','esperança':'eolara',
'tempo':'tael','ano':'meor','nome':'neira','língua':'aelori','palavra':'teira','pessoa':'saeno','homem':'loiran','mulher':'maelia',
'cidade':'estroa','país':'kairon','dinheiro':'maerni','sociedade':'eloria','trabalho':'sare','estudo':'nearia',
'firmamento':'aorelan','abismo':'nestra','abençoar':'haelei','governar':'skoira','dominar':'taeron','verde':'laeira',
'andar':'oren','caminhar':'mirelo','voar':'eilha','separar':'raesta','reunir':'mireia','viver':'maire','saber':'kaeli',
'ferro':'kaaren','sim':'hae','não':'ne','e':'ea','ou':'ore','mas':'mea','porque':'poare','porém':'poirai','quando':'keadi','enquanto':'enkeadi','embora':'ema','se':'sae','através de':'tareia','olá':'heila','tchau':'naelo','tudo bem':'saira','estável':'neelo','sem':'sena','sobre':'oale','entre':'eiren','que':'keo','cada':'kanei','isso':'selo','todo':'aalo','quem':'kean','onde':'orae','como':'heio','haver':'haelo','ter':'leira','ser':'eira','estar':'seirae','ir':'taro','vir':'nearo','dar':'daelo','receber':'leoro',
'zero':'nool','um':'aeno','dois':'teiren','três':'karen','quatro':'peira','cinco':'loen','seis':'saeni','sete':'meira','oito':'taeno','nove':'orai','dez':'enor','vinte':'teela','trinta':'raalen','quarenta':'keora','cinquenta':'mooren','sessenta':'haen','setenta':'seor','oitenta':'taaren','noventa':'noera','cem':'aami','mil':'moon',
}
# h is aspirated; th is NOT a digraph, so use simple consonants instead.
HAND['morte']='tahe'
# No b/v/j/y, final u, or borrowed forms intentionally. Function markers and all old words reserved.
FUNCTIONS={'a','da','ao','li','hei','ie','ei','oru','mei','pore','porai','kadi','enkadi','emba','sai','travei','mai','tei','sei','nai','teirae','seirae','sava','ur','deri','care','tavi','peni','gori','naku','bely','hiri','mepo','em','fen','tal','vor','lum','nec','zar','kiv','nop','ami','mon'}
# Old markers that coincide with a requested handcrafted lexical form are removed from the v3 grammar.
FUNCTIONS.discard('seirae')
GRAM={'ae','tei','sei','anei','teinei','seinei','a','da','ao','li'}
oldforms={norm(x['neo']) for x in legacy}
labels={norm(x['pt']) for x in legacy}|{norm(x['pt']) for x in concepts}
banned=oldforms|labels|FUNCTIONS|GRAM
# Preserve the requested graphic example toio exactly; all roots otherwise independently generated.
# The vowel sequences encode long vowels (aa ee ii oo) and flowing hiatus/diphthongs.
NUC=['a','e','i','o','u','aa','ee','ii','oo','ai','ae','ao','ea','ei','eo','ia','ie','io','oa','oe','oi','ua','ue','ui']
WEIGHTS=[26,23,21,24,4,5,4,2,4,4,3,2,3,4,2,3,2,4,3,2,4,1,1,1]
ON=['m','n','l','r','s','t','k','p','f','d','g','h','pr','tr','kr','pl','kl','fl','st','sk','']
OW=[10,9,10,9,10,8,9,7,4,5,5,4,2,3,2,2,2,1,3,2,6]
END=['','n','r','l','s']; EW=[77,8,6,5,4]
SUF={'agente':'ner','verbo_derivado':'tir','adjetivo':'len','ferramenta':'mi','lugar':'sa','resultado':'noi','processo':'rei','coletivo':'sen','diminutivo':'lin','aumentativo':'reo','oposto':'nie','ideologia':'sai'}
CASES={'erg':('ka','ke'),'poss':('na','ne'),'dat':('ra','re'),'ins':('ta','te'),'loc':('la','le')}
def harmonic(w):
    last=next((s for s in reversed(w) if s in 'aeiou'),'a')
    return 'A' if last in 'aou' else 'E'
def caseforms(w):
    h=harmonic(w); join='' if w[-1] in 'aeiou' else ('a' if h=='A' else 'e')
    return {w+join+s[h=='E'] for s in CASES.values()}|{w+'ia' if w[-1] not in 'aeiou' else w+'la'}
def legal(w):
    return bool(re.fullmatch(r'[a-z]{2,11}',w)) and not re.search('[bvjy]|u$|(.)\\1\\1|[aeiou]{4}|([a-z]{2,3})\\2',w)
used=set(GRAM)|banned
for pro in ('ae','tei','sei','anei','teinei','seinei'):used.update(caseforms(pro))
root_surfaces=set()
def free(w):
    return legal(w) and w not in used and not(caseforms(w)&used)
def take(w):
    used.add(w);used.update(caseforms(w));root_surfaces.add(w);return w
def rng(key):
    return random.Random(int.from_bytes(hashlib.sha256(('neo-v3/2026/'+key).encode()).digest()[:16],'big'))
def make(key,rank=1000):
    rd=rng(key)
    for _ in range(100000):
        # More common vocabulary tends shorter. Rare terms still vary in length.
        n=rd.choices([2,3,4],[82,17,1] if rank<500 else [64,33,3] if rank<4000 else [45,48,7])[0]
        syl=[]
        for j in range(n):
            o=rd.choices(ON,OW)[0]
            if j and not o:o=rd.choice(['l','r','n','m','s','t'])
            v=rd.choices(NUC,WEIGHTS)[0]
            if j==n-1 and v.endswith('u'):v=rd.choice(['a','e','i','o','aa','ei','io'])
            syl.append(o+v)
        w=''.join(syl)+rd.choices(END,EW)[0]
        if len(w)<4 or not free(w) or len(set(syl))!=len(syl):continue
        return take(w)
    raise ValueError(key)
groups=defaultdict(list)
for x in legacy:groups[x['raiz']].append(x)
# One actual base per historical morphological family. Retain meaningful derivation relationships,
# not the invented shared prefix used to pack semantic categories into a grid.
bases={k:next((r for r in rows if r['derivacao']=='base' and r['neo']==k),next((r for r in rows if r['derivacao']=='base'),rows[0])) for k,rows in groups.items()}
roots={}
pref={}
for old,b in bases.items():
    pt=b['pt']
    if pt in HAND and pt not in pref:pref[pt]=old
for pt,w in HAND.items():
    if pt in pref and free(w):roots[pref[pt]]=take(w)
# Handcrafted new terms reserved BEFORE generated roots.
new_hand={}
for x in concepts:
    w=HAND.get(x['pt'])
    if w and free(w):new_hand[norm(x['pt'])]=take(w)
for i,(old,b) in enumerate(sorted(bases.items(),key=lambda kv:({'núcleo':0,'alta':1,'média':2}.get(kv[1]['frequencia'],3),kv[1]['pt']))):
    if old not in roots:roots[old]=make('old:'+old+':'+b['pt'],i)
newroots=[]
for i,x in enumerate(concepts):
    k=norm(x['pt'])
    w=new_hand.get(k) or make('new:'+k, i+700)
    newroots.append((w,x))
out=[]; legacyMap={}; derivative_map={}; seen_words=set()
def row(w,pt,cls,root,der,domain,old='',freq='média',source='Neo v3',**kwargs):
    return {'neo':w,'pt':pt,'classe':cls,'raiz':root,'derivacao':der,'harmonia':harmonic(root),'dominio':domain,'frequencia':freq,'base_pt':pt,'forma_legada':old,'registro':kwargs.pop('registro','neutro'),'fonte_vocabulario':source,**kwargs}
# Canonical roots first.
for old,b in bases.items():
    w=roots[old]
    data=row(w,b['pt'],b['classe'],w,'base',curated_domains.get(norm(b['pt']),b['dominio']),b['neo'],b['frequencia'],'Neo v3 / revisão de legado',registro=b.get('registro','neutro'),origem='reformulada')
    if b.get('lemma_pt'):data['lemma_pt']=b['lemma_pt']
    out.append(data);seen_words.add(w);legacyMap[b['neo']]=w
for w,x in newroots:
    data=row(w,x['pt'],x['classe'],w,'base',x['dominio'],freq='curada' if x['frequencia']=='curado' else x['frequencia'],source=x['fonte'],origem='nova')
    if x['classe']=='verbo':data['lemma_pt']=x['pt']
    out.append(data);seen_words.add(w)
# Derivation is visible and meaningful; each old row is retained for compatibility,
# but template-only synthetic meanings are explicitly flagged.
for old,rows in groups.items():
    root=roots[old];b=bases[old]
    for x in rows:
        if x is b:continue
        kind=x['derivacao']
        if kind=='base' and norm(x['pt'])==norm(b['pt']):
            legacyMap[x['neo']]=root;continue
        key=(root,kind,norm(x['pt']))
        if key in derivative_map:
            legacyMap[x['neo']]=derivative_map[key];continue
        suffix=SUF.get(kind,'re')
        w=root+suffix
        if w in used or w in seen_words or caseforms(w)&used:w=root+'-'+suffix
        n=2
        while w in seen_words or w in used or caseforms(w)&used:
            w=root+'-'+suffix+('e'*n);n+=1
        seen_words.add(w);used.add(w);used.update(caseforms(w)); derivative_map[key]=w;legacyMap[x['neo']]=w
        data=row(w,x['pt'],x['classe'],root,kind if kind!='base' else 'variante',x['dominio'],x['neo'],x['frequencia'],'Neo v3 / derivação de legado',registro=x.get('registro','neutro'),origem='derivada',base_pt=b['pt'],produtiva=bool(re.match(r'^(pessoa ligada|pessoa que|usar ou trabalhar|fazer alguém|realizar |relativo a|ferramenta (para|de)|lugar (para|de)|resultado de|processo de|conjunto ligado|oposto de)| (pequeno ou reduzido|grande ou intenso)$',x['pt'])))
        if x.get('lemma_pt'):data['lemma_pt']=x['lemma_pt']
        out.append(data)
# Add aliases for all earlier spellings; these are NOT canonical Neo forms.
for x in legacy:
    if x.get('forma_legada') and x['neo'] in legacyMap:legacyMap.setdefault(x['forma_legada'],legacyMap[x['neo']])
assert len({x['neo'] for x in out})==len(out)
assert len({norm(x['pt']) for x in out if x['origem']=='nova'})==10000
assert all(not re.search('[bvjy]|u$',x['neo']) for x in out)
assert all(x['neo']!=x['forma_legada'] for x in out)
assert next(x for x in out if x['pt']=='humano')['neo']=='toio'
meta={'version':'3.0','root_count':len(roots)+len(newroots),'reformed_roots':len(roots),'new_roots':len(newroots),'derived_entries':len(out)-len(roots)-len(newroots),'total_entries':len(out),'new_curated':sum(x['fonte']=='curadoria Neo' for x in concepts),'new_corpus':sum(x['fonte']!='curadoria Neo' for x in concepts),'double_vowels_roots':sum(bool(re.search(r'[aeiou]{2}',x['neo'])) for x in out if x['derivacao']=='base'),'active_entries':sum(not x.get('produtiva') for x in out),'template_entries':sum(bool(x.get('produtiva')) for x in out),'domains':sorted({x['dominio'] for x in out})}
(ROOT/'src/data/neo-v3.json').write_text(json.dumps({'meta':meta,'entries':out,'legacy':legacyMap},ensure_ascii=False,separators=(',',':'))+'\n')
(ROOT/'src/data/neo-v3-meta.json').write_text(json.dumps(meta,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(meta,ensure_ascii=False,indent=2))
