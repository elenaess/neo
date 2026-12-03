"""Raeloe 2: original joining glyph master; common ports (43,8)/(43,92)."""
import json
from pathlib import Path
p=Path(__file__).resolve().parents[1]/'src/script/raeloe-glyphs.json'
g=json.loads(p.read_text())
# The primary skeleton has deliberately controlled curves and an invariant joining axis.
# Each glyph body is an outline (not an isolated ornamental icon).
def body(s,branch=(),fill=()):
    return {'strokes':[s,*branch],'fills':list(fill)}
g['version']='2.0'
g['joining']={'axis':43,'entry':8,'exit':92,'advance':100,'strokeWidth':4.8,'markX':73,'markY':12,'markStep':25,
 'initial':'M 22 1 C 29 2 40 1 43 8','medialIn':'M 43 0 L 43 8','final':'M 43 92 C 43 96 33 99 25 99','isolated':'initial + final'}
g['consonants']={
'p':body('M 43 8 C 43 21 30 29 30 43 C 30 61 43 70 43 92',['M 30 43 C 17 41 12 30 16 19 C 19 35 27 37 30 43'],['M 16 19 C 12 30 13 40 23 43 L 30 43 C 22 38 18 30 16 19 Z']),
't':body('M 43 8 C 43 28 43 44 37 56 C 34 65 43 76 43 92',['M 13 30 C 24 32 45 30 58 24'],['M 13 30 C 25 29 43 26 58 24 L 54 30 C 37 36 24 35 13 30 Z']),
'k':body('M 43 8 C 43 21 38 32 29 42 C 19 53 30 69 43 92',['M 29 42 C 44 41 55 32 60 19','M 27 55 L 13 65'],['M 60 19 L 58 31 C 50 42 42 43 29 42 C 44 36 53 28 60 19 Z']),
'd':body('M 43 8 C 43 26 56 31 56 44 C 56 61 43 67 43 92',['M 56 44 C 41 41 24 44 22 57 C 20 69 35 74 43 66'],['M 22 57 C 19 62 22 71 32 73 L 39 69 C 29 68 23 64 22 57 Z']),
'g':body('M 43 8 C 43 23 23 31 23 49 C 23 71 43 72 43 92',['M 23 49 C 36 37 54 40 54 54 C 54 66 38 70 33 59'],['M 33 59 C 35 70 47 72 53 64 L 54 54 C 50 66 41 66 33 59 Z']),
'f':body('M 43 8 C 43 25 30 38 30 52 C 30 66 43 74 43 92',['M 30 52 C 18 52 9 44 13 29','M 32 62 C 23 64 17 72 16 81'],['M 13 29 C 7 43 14 53 30 52 C 18 48 14 40 13 29 Z']),
's':body('M 43 8 C 43 25 24 28 24 43 C 24 53 55 53 55 66 C 55 77 43 80 43 92',['M 24 43 C 15 41 11 32 13 24'],['M 13 24 C 10 37 13 43 24 43 C 19 38 16 32 13 24 Z']),
'h':body('M 43 8 C 43 31 23 36 23 50 C 23 63 43 72 43 92',['M 23 50 C 15 40 15 23 29 17','M 23 50 C 32 43 42 44 53 40'],['M 29 17 C 10 20 11 39 23 50 C 18 36 19 26 29 17 Z']),
'm':body('M 43 8 C 43 24 24 32 24 44 C 24 56 43 58 43 68 C 43 78 43 84 43 92',['M 24 44 C 12 42 9 51 14 64','M 43 68 C 32 65 25 72 28 83'],['M 14 64 C 7 55 10 45 24 44 C 15 48 14 57 14 64 Z']),
'n':body('M 43 8 C 43 24 24 33 24 48 C 24 65 43 67 43 92',['M 24 48 C 12 47 10 58 17 65'],['M 17 65 C 4 59 12 47 24 48 C 17 52 16 58 17 65 Z']),
'l':body('M 43 8 C 43 28 53 38 53 49 C 53 67 43 73 43 92',['M 53 49 C 37 53 18 45 19 32 C 20 23 30 20 38 23'],['M 38 23 C 28 16 16 23 19 32 C 20 24 28 23 38 23 Z']),
'r':body('M 43 8 C 43 29 27 31 27 48 C 27 59 43 68 43 92',['M 27 48 C 39 53 54 47 57 35'],['M 57 35 C 56 48 42 57 27 48 C 40 50 51 44 57 35 Z'])
}
g['vowels']={
'a':body('M 43 8 C 43 24 21 35 21 49 C 21 63 43 72 43 92',['M 21 49 C 39 32 59 34 59 49 C 59 63 38 66 21 49']),
'e':body('M 43 8 C 43 23 56 32 56 45 C 56 59 22 59 22 72 C 22 82 43 81 43 92',['M 22 72 L 12 68']),
'i':body('M 43 8 C 43 28 35 42 35 57 C 35 72 43 80 43 92',['M 24 22 L 37 27'],['M 24 22 L 37 27 L 29 29 Z']),
'o':body('M 43 8 C 43 24 58 32 58 47 C 58 67 43 73 43 92',['M 58 47 C 40 28 17 35 17 49 C 17 65 40 66 58 47']),
'u':body('M 43 8 C 43 28 26 36 26 52 C 26 67 43 73 43 92',['M 26 52 C 12 51 12 35 17 27','M 26 52 C 42 58 56 47 59 33'])
}
# compact, consistently aligned and distinct vowel marks
g['marks']={
'a':{'fills':['M 0 5 C 6 1 13 1 17 3 L 14 7 C 8 8 4 8 0 5 Z']},
'e':{'strokes':['M 1 2 L 15 8 L 2 15']},
'i':{'fills':['M 7 1 L 12 8 L 7 15 L 2 8 Z']},
'o':{'strokes':['M 7 1 L 14 8 L 7 15 L 0 8 Z']},
'u':{'strokes':['M 1 2 C 7 6 11 6 16 2 M 1 10 C 7 14 11 14 16 10']}
}
p.write_text(json.dumps(g,ensure_ascii=False,indent=2)+'\n')
