"""Extract attested Portuguese lemma labels only; no sentences or Neo word forms."""
import argparse, collections, glob, hashlib, json, pathlib, re, subprocess, unicodedata
from pathlib import Path
BASE=Path(__file__).resolve().parent
def norm(s): return ''.join(c for c in unicodedata.normalize('NFD',s.lower().strip()) if unicodedata.category(c)!='Mn')
POS={'NOUN':'substantivo','VERB':'verbo','ADJ':'adjetivo','ADV':'advérbio'}
DOM={'NOUN':'Léxico/Substantivos','VERB':'Léxico/Verbos','ADJ':'Qualidades','ADV':'Léxico/Advérbios'}
parser=argparse.ArgumentParser();parser.add_argument('corpus',nargs='+');args=parser.parse_args()
old=json.loads(subprocess.check_output(['node','-e',"console.log(JSON.stringify(require('./src/engine/modernGrammar').LEXICON))"],cwd=BASE.parent))
used={norm(x['pt']) for x in old}|{norm(x['base_pt']) for x in old if x.get('base_pt')}
used.update(map(norm,'eu tu você vocês ele ela eles elas nós o a os as um uma e ou mas porque porém quando enquanto embora se não sim de do da em no na com para por através mais menos'.split()))
rows=[]
def add(word,tag,domain,frequency,source):
    key=norm(word)
    if key in used or not re.fullmatch(r'[a-záàâãéêíóôõúüç]+(?:[- ][a-záàâãéêíóôõúüç]+)*',word):return False
    if len(word)<2:return False
    used.add(key); rows.append((word,tag,domain,frequency,source));return True
for line in (BASE/'neo_v3_curated.tsv').read_text().splitlines():
    if not line or line.startswith('#'):continue
    domain,tag,words=line.split('|')
    for word in words.split(','):add(word.strip(),tag,domain,'curado','curadoria Neo')
counts=collections.Counter(); bypos=collections.defaultdict(collections.Counter); lower=collections.Counter(); upper=collections.Counter(); spell=collections.defaultdict(collections.Counter)
for root in args.corpus:
    for file in sorted(Path(root).glob('*.conllu')):
        for line in file.open(encoding='utf8'):
            t=line.rstrip('\n').split('\t')
            if len(t)!=10 or not t[0].isdigit():continue
            form,lemma,pos=t[1],t[2].lower(),t[3]
            if pos not in POS or not re.fullmatch(r'[a-záàâãéêíóôõúüç]+(?:-[a-záàâãéêíóôõúüç]+)?',lemma) or len(lemma)<3:continue
            k=norm(lemma); counts[k]+=1; bypos[k][pos]+=1; spell[k][lemma]+=1
            if form[:1].islower():lower[k]+=1
            elif t[0]!='1':upper[k]+=1
# Exclude likely annotation errors, names, vulgar/explicit additions, and freely productive manner adverbs.
exclude=re.compile(r'^(?:www|http|[a-z]{1,2}$|diver$|chica$|minto$|chistorra$)|(?:pornograf|pornô|masturba|ejacula|orgasm|putaria|prostitut|pedofil|estupro|estupr|foda|bucet|narcos|salazar|hitler)')
for k,count in sorted(counts.items(),key=lambda v:(-v[1], hashlib.sha256(v[0].encode()).hexdigest())):
    if len(rows)>=10000:break
    if upper[k]>lower[k] or lower[k]==0 or exclude.search(k):continue
    word=spell[k].most_common(1)[0][0]; pos=bypos[k].most_common(1)[0][0]
    if len(word)>24 or (pos=='VERB' and not word.endswith(('ar','er','ir','ôr','or'))):continue
    if pos=='ADV' and word.endswith('mente'):continue
    # Avoid predictable gender variants of already selected headwords; keep distinct lexicalized senses.
    if word.endswith('a') and k[:-1]+'o' in used:continue
    if word.endswith('as') and k[:-1] in used:continue
    if word.endswith('os') and k[:-1] in used:continue
    if word.endswith('s') and k[:-1] in used:continue
    add(word,POS[pos],DOM[pos],str(count),'UD português')
assert len(rows)==10000,len(rows)
out=BASE/'neo_v3_concepts.tsv'
out.write_text('pt\tclasse\tdominio\tfrequencia\tfonte\n'+'\n'.join('\t'.join(r) for r in rows)+'\n')
print('concepts:',len(rows),'curated:',sum(r[-1]=='curadoria Neo' for r in rows),'min corpus count:',rows[-1][3])
print('sample last:',rows[-10:])
