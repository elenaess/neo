"""Conservative, collision-checked migration from Neo 3.0 to 3.1.
Run only on the 3.0 source lexicon. Retains semantic and derivational IDs."""
import json,re
from pathlib import Path
from collections import defaultdict,Counter
root=Path(__file__).resolve().parents[1]
p=root/'src/data/neo-v3.json'
d=json.loads(p.read_text())
assert d['meta']['version']=='3.0','Requires original 3.0 data'
entries=d['entries'];groups=defaultdict(list)
for e in entries:groups[e['raiz']].append(e)
def forms(w):
    last=next((c for c in w[::-1] if c in 'aeiou'),'a')
    h=last in 'ei';link='' if w[-1] in 'aeiou' else 'e' if h else 'a'
    return {w,w+link+('ke' if h else 'ka'),w+link+('ne' if h else 'na'),w+link+('re' if h else 'ra'),w+link+('te' if h else 'ta'),w+link+('le' if h else 'la'),w+('la' if w[-1] in 'aeiou' else 'ia')}
reserved=set(d['legacy'])
for w in ['ae','tei','sei','anei','teinei','seinei','a','da','ao','li']:reserved.update(forms(w))
for e in entries:reserved.update(forms(e['neo']))
# Keep proper names and proposed rare vocabulary distinct.
supp=json.loads((root/'texts/genesis-lexicon.json').read_text())
for section in supp.values():
    for e in section.values():reserved.update(forms(e['neo']))
migration={};changes=[];stats=Counter()
for old,group in groups.items():
    # Soften only word-initial r in roots with a second rhotic,
    # or where the following long vowel makes a heavy onset.
    h=old
    if re.match(r'^r[aeiou]',h) and ('r' in h[1:] or re.match(r'^r([aeiou])\1',h)):
        h='h'+h[1:]
    # Open the most difficult final tap without creating final h.
    v=h
    if h.endswith('r'):
        last=next(c for c in h[::-1] if c in 'aeiou')
        v=h+('e' if last in 'ei' else 'a')
    for new in dict.fromkeys([v,h,old+('e' if next((c for c in old[::-1] if c in 'aeiou'),'a') in 'ei' else 'a') if old.endswith('r') else old]):
        if new==old:continue
        candidates=[]
        for e in group:
            w=e['neo']
            if not w.startswith(old):break
            candidates.append(new+w[len(old):])
        if len(candidates)!=len(group) or any(re.search(r'(.)\1\1|[bvjy]|u$',x) for x in candidates):continue
        allforms=set();valid=True
        for w in candidates:
            f=forms(w)
            if f & (reserved|allforms):valid=False;break
            allforms.update(f)
        if not valid:continue
        reserved.update(allforms)
        for e,w in zip(group,candidates):
            migration[e['neo']]=w
            e['neo']=w;e['raiz']=new
        changes.append({'old':old,'new':new,'pt':next(e['pt'] for e in group if e['derivacao']=='base')})
        stats['initial_r_to_h']+=int(old.startswith('r') and new.startswith('h'))
        stats['final_r_opened']+=int(old.endswith('r') and not new.endswith('r'))
        break
d['legacy']={k:migration.get(v,v) for k,v in d['legacy'].items()}
d['legacy'].update(migration)
d['meta'].update(version='3.1',phonology_revision={'roots_changed':len(changes),'entries_changed':len(migration),**stats},double_vowels_roots=sum(bool(re.search(r'[aeiou]{2}',e['neo'])) for e in entries if e['derivacao']=='base'))
(root/'src/data/neo-v31-migration.json').write_text(json.dumps({'meta':d['meta'],'map':migration},ensure_ascii=False,indent=2)+'\n')
(root/'src/data/neo-v3-meta.json').write_text(json.dumps(d['meta'],ensure_ascii=False,indent=2)+'\n')
(root/'extras/Neo_3_1_Migracao.tsv').write_text('Neo 3.0\tNeo 3.1\tPortuguês\n'+'\n'.join('\t'.join([e['old'],e['new'],e['pt']]) for e in changes)+'\n')
print(d['meta']['phonology_revision'])
print(changes[:20])
