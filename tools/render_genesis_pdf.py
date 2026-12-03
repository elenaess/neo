#!/usr/bin/env python3
"""Render Raeloe and Genesis 1–3 as a page-verified, vector interlinear PDF."""
from __future__ import annotations
import argparse, json, math, re, os
from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.colors import HexColor, Color
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
ROOT=Path(__file__).resolve().parent.parent
G=json.loads((ROOT/'src/script/raeloe-glyphs.json').read_text())
D=json.loads((ROOT/'texts/genesis-interlinear.json').read_text())
P=argparse.ArgumentParser();P.add_argument('output',nargs='?',default=str(ROOT/'output/pdf/Genesis_Neo_Raeloe.pdf'));args=P.parse_args()
OUT=Path(args.output).resolve();OUT.parent.mkdir(parents=True,exist_ok=True)
FONT=Path('/usr/share/fonts/truetype/noto')
for n,f in [('Serif','NotoSerif-Regular.ttf'),('SerifBold','NotoSerif-Bold.ttf'),('SerifItalic','NotoSerif-Italic.ttf'),('Sans','NotoSans-Regular.ttf'),('SansBold','NotoSans-Bold.ttf')]:
    pdfmetrics.registerFont(TTFont(n,str(FONT/f)))
W,H=A4
INK='#26333B';MUTED='#6B6B61';MARK='#B36B48';PAPER='#FCFAF5';PANEL='#F3EDE1';LINE='#D8CDBB';GOLD='#A97B4F';DARK='#233139';WHITE='#FFFCF4'
C=canvas.Canvas(str(OUT),pagesize=A4,pageCompression=1)
C.setTitle('Gênesis 1–3 · Neo 3 · Raeloe');C.setAuthor('Ariel / Projeto Neo');C.setSubject('Edição interlinear em escrita vertical original Raeloe')
page=0; M=39; B=W-2*M
TOK=re.compile(r'[MLCZ]|-?\d+(?:\.\d+)?')
def color(h):return HexColor(h)
def txt(s,x,y,font='Sans',size=10,fill=INK,align='left'):
    C.setFillColor(color(fill));C.setFont(font,size)
    {'left':C.drawString,'right':C.drawRightString,'center':C.drawCentredString}[align](x,y,str(s))
def rule(x1,y1,x2,y2,col=LINE,width=.55):
    C.setStrokeColor(color(col));C.setLineWidth(width);C.line(x1,y1,x2,y2)
def rect(x,y,w,h,fill,stroke=None,r=0):
    C.setFillColor(color(fill))
    if stroke:C.setStrokeColor(color(stroke));C.setLineWidth(.55)
    if r:C.roundRect(x,y,w,h,r,stroke=int(bool(stroke)),fill=1)
    else:C.rect(x,y,w,h,stroke=int(bool(stroke)),fill=1)
def path(d):
    v=TOK.findall(d);p=C.beginPath();i=0
    while i<len(v):
        op=v[i];i+=1
        n={'M':2,'L':2,'C':6,'Z':0}[op];a=list(map(float,v[i:i+n]));i+=n
        if op=='M':p.moveTo(*a)
        elif op=='L':p.lineTo(*a)
        elif op=='C':p.curveTo(*a)
        elif op=='Z':p.close()
    return p
def shape(g,x,y,scale,ink=INK,stroke=3.65):
    C.saveState();C.translate(x,y);C.scale(scale,-scale);C.setStrokeColor(color(ink));C.setFillColor(color(ink));C.setLineWidth(stroke);C.setLineCap(1);C.setLineJoin(1)
    for d in g.get('strokes',[]):C.drawPath(path(d),stroke=1,fill=0)
    for d in g.get('fills',[]):C.drawPath(path(d),stroke=0,fill=1)
    C.restoreState()
def cell(c,x,y,scale,ink=INK,marks=MARK):
    shape(G[c['kind']][c['key']],x,y,scale,ink)
    for j,m in enumerate(c.get('marks',[])):
        shape(G['marks'][m],x+73*scale,y-(14+j*25)*scale,scale,marks,3.2)
def he(c):return G[c['kind']][c['key']].get('height',max(100,len(c.get('marks',[]))*25+24))
def encode(s):
    text=s.lower();out=[];i=0
    while i<len(text):
        a=text[i];i+=1
        if a in G['consonants']:
            marks=[]
            while i<len(text) and text[i] in G['vowels']:marks.append(text[i]);i+=1
            out.append({'kind':'consonants','key':a,'marks':marks})
        elif a in G['vowels']:out.append({'kind':'vowels','key':a,'marks':[]})
        elif a.isdigit():out.append({'kind':'digits','key':a,'marks':[]})
        elif a.isspace():
            if out and out[-1]['key']!='space':out.append({'kind':'punctuation','key':'space','marks':[]})
        elif a in G['punctuation']:out.append({'kind':'punctuation','key':a,'marks':[]})
        else:raise ValueError(a)
    return out
def layout(cells,mh):
    cols=[];col=[];height=0;word=[];wh=0
    def push():
        nonlocal col,height,word,wh
        if not word:return
        if height+wh>mh and col:cols.append(col);col=[];height=0
        for c in word:
            ch=he(c)
            if height+ch>mh and col:cols.append(col);col=[];height=0
            if c['key']=='space' and not col:continue
            col.append((c,height));height+=ch
        word=[];wh=0
    for c in cells:
        word.append(c);wh+=he(c)
        if c['key']=='space':push()
    push()
    if col:cols.append(col)
    return cols
def native(cells,x,y,width,maxh,scale=.17,pitch=106,ink=INK,mark=MARK,center=False):
    cols=layout(cells,maxh)
    actual=len(cols)*pitch*scale
    assert actual<=width+1, (actual,width)
    if center:x+=(width-actual)/2
    for i,col in enumerate(cols):
        for k,dy in col:cell(k,x+i*pitch*scale,y-dy*scale,scale,ink,mark)
    return cols
def wrapped(s,font,size,width):
    lines=[];a=''
    for w in s.split():
        test=(a+' '+w).strip()
        if a and pdfmetrics.stringWidth(test,font,size)>width:
            lines.append(a);a=w
        else:a=test
    if a:lines.append(a)
    return lines
def paragraph(s,x,y,w,font='Serif',size=10,lead=14,fill=INK):
    for line in wrapped(s,font,size,w):
        txt(line,x,y,font,size,fill);y-=lead
    return y
def caps(s,x,y,fill=MUTED,size=8.2):txt(s.upper(),x,y,'SansBold',size,fill)
def footer(ch=None):
    rule(M,31,W-M,31)
    txt('RAELOE   /   NEO 3.0',M,19,'SansBold',7.1,MUTED)
    txt(f'{page:02d}',W-M,19,'SansBold',8.2,MUTED,'right')
def begin(bg=PAPER):
    global page
    page+=1;rect(0,0,W,H,bg)
def finish():
    C.showPage()
def section_title(label,title,subtitle):
    caps(label,M,H-48,MARK)
    txt(title,M,H-88,'SerifBold',30,INK)
    paragraph(subtitle,M,H-111,B,'Sans',9.6,14,MUTED)
def cover():
    begin()
    rect(0,0,W,H,'#F7F1E5')
    rect(W-182,0,182,H,DARK)
    # Original insignia: repeated arc + talon, not from an existing alphabet.
    x=W-154;yt=H-88
    native(encode('aenia rionase'),x,yt,126,850,.44,100,WHITE,'#E6BA84',True)
    rule(M,H-48,W-205,H-48,GOLD,1.4)
    caps('EDIÇÃO EXPERIMENTAL • NEO 3',M,H-78,MARK,9)
    txt('Gênesis',M,H-177,'SerifBold',51,INK)
    txt('1 · 2 · 3',M,H-233,'Serif',32,INK)
    paragraph('Raeloe — escrita vertical original para o Neo',M,H-283,W-220,'Serif',16,23,INK)
    rule(M,H-338,W-208,H-338,GOLD,.8)
    caps('Três modos de leitura',M,H-373,MARK)
    paragraph('Escrita nativa em colunas verticais, transliteração latina, glosa sincronizada palavra por palavra e versão portuguesa de referência.',M,H-402,W-220,'Sans',11,17,MUTED)
    # central elegant sample
    rect(M,105,W-220,195,PANEL,r=10)
    caps('GÊNESIS 1:1',M+16,277,MARK)
    native(encode('aeniala, aarelaka oira ea taane da eilara.'),M+14,260,W-248,780,.19,106,INK,MARK,True)
    txt('Ariel · Projeto Neo',M,56,'SansBold',10,INK)
    txt('RAELOE  1.0',W-16,52,'SansBold',9,'#E6BA84','right')
    finish()
def guide1():
    begin();section_title('Manual de leitura 01','A escrita Raeloe','Top-down: cada coluna é lida do alto para baixo; a coluna seguinte fica à direita.')
    caps('12 sinais consonantais',M,H-153,MARK)
    cw=B/6; y=H-175
    for i,(key,g) in enumerate(G['consonants'].items()):
        row=i//6;col=i%6;x=M+col*cw;top=y-row*108
        rect(x+3,top-96,cw-6,92,PANEL,r=5)
        shape(g,x+(cw-57)/2,top-8,.59)
        txt(key,x+cw/2,top-86,'SansBold',11,INK,'center')
    caps('Vogais autônomas e acentos laterais',M,H-407,MARK)
    cw=B/5
    for i,key in enumerate(G['vowels']):
        x=M+i*cw;top=H-429
        rect(x+3,top-116,cw-6,112,PANEL,r=5)
        shape(G['vowels'][key],x+10,top-7,.49)
        shape(G['consonants']['t'],x+51,top-10,.43,INK)
        shape(G['marks'][key],x+51+73*.43,top-10-14*.43,.43,MARK,3.2)
        txt(key,x+cw/2,top-78,'SansBold',12,INK,'center')
        txt('autônoma / em t'+key,x+cw/2,top-98,'Sans',7.7,MUTED,'center')
    y=H-578
    caps('Regra essencial',M,y,MARK); y-=18
    y=paragraph('Uma consonante recebe as vogais seguintes na margem direita, em ordem de cima para baixo. Vogais sem uma consonante anterior no mesmo vocábulo usam a forma autônoma. A ausência de acento não implica nenhuma vogal.',M,y,B,'Sans',10,15)
    y-=10
    y=paragraph('A vogal longa conserva dois sinais iguais; as demais sequências mantêm todos os sinais. O i pode representar a semivogal /j/, como em toio. As cores de acento nesta edição são opcionais e não mudam a leitura.',M,y,B,'Sans',10,15)
    footer();finish()
def guide2():
    begin();section_title('Manual de leitura 02','Números e pontuação','O sistema decimal usa algarismos próprios; os cinco últimos combinam uma forma-base com um losango lateral.')
    caps('Algarismos 0–9',M,H-151,MARK);cw=B/10;top=H-166
    for i in range(10):
        x=M+i*cw;rect(x+2,top-85,cw-4,82,PANEL,r=4)
        shape(G['digits'][str(i)],x+(cw-39)/2,top-6,.4)
        txt(str(i),x+cw/2,top-73,'SansBold',10,INK,'center')
    caps('Pontuação e fronteira de palavras',M,H-273,MARK)
    ks=['.',',','!','?',':',';','-','—','«','»','(',')',"'",'space']
    ls=['ponto','vírgula','exclamação','pergunta','dois pontos','ponto e vírgula','hífen','travessão','abre fala','fecha fala','abre parênt.','fecha parênt.','apóstrofo','separador']
    cw=B/7;top=H-288
    for i,k in enumerate(ks):
        x=M+(i%7)*cw;t=top-(i//7)*66
        rect(x+2,t-62,cw-4,58,PANEL,r=4)
        g=G['punctuation'][k];shape(g,x+(cw-45)/2,t-7,.48)
        txt(ls[i],x+cw/2,t-49,'Sans',7.1,MUTED,'center')
    caps('Exemplo de composição',M,H-449,MARK)
    y=H-466
    rect(M,y-151,B,144,PANEL,r=6)
    native(encode('toio'),M+15,y-18,86,500,.3,106,INK,MARK,True)
    txt('toio',M+108,y-28,'SerifBold',20)
    txt('humano',M+108,y-47,'Sans',10,MUTED)
    paragraph('t com três sinais laterais: o → i → o. Cada sinal é um grafema; a ordem não se perde.',M+108,y-67,175,'Sans',9,13)
    rule(M+304,y-22,M+304,y-134,LINE)
    native(encode('taane'),M+311,y-18,91,500,.3,106,INK,MARK,True)
    txt('taane',M+408,y-28,'SerifBold',17)
    txt('terra',M+408,y-47,'Sans',9,MUTED)
    paragraph('t + aa; n + e.',M+408,y-67,85,'Sans',9,13)
    caps('Como ler a edição',M,H-641,MARK)
    paragraph('Cada bloco apresenta uma coluna nativa à esquerda. À direita, cada forma Neo fica exatamente acima de sua glosa. A linha em português corrente é uma reexpressão do versículo.',M,H-660,B,'Sans',9.8,14)
    paragraph('AG = ergativo · GEN = genitivo · DAT = dativo · INS = instrumental · LOC = locativo · INF = infinitivo. PASSADO, FUTURO, CÓPULA, NÃO e PLURAL identificam partículas.',M,H-711,B,'Sans',9.3,13,MUTED)
    footer();finish()
NATIVE_W=196; GAP=13; RIGHT_W=B-NATIVE_W-GAP; SX=.171; PITCH=106
def interlinear_rows(units,width):
    rows=[];row=[];used=0
    for u in units:
        pt=u['gloss'];neo=u['neo']
        wid=max(pdfmetrics.stringWidth(neo,'SansBold',9.0),pdfmetrics.stringWidth(pt,'Sans',7.35))+9
        if row and used+wid>width:rows.append(row);row=[];used=0
        assert wid<=width
        row.append((u,wid));used+=wid
    if row:rows.append(row)
    return rows
def metrics(v):
    rows=interlinear_rows(v['units'],RIGHT_W)
    natural=wrapped(v['pt'],'Serif',9.6,RIGHT_W)
    rh=26+len(rows)*25+13+len(natural)*14+8
    # Keep columns long enough to read; choose width-constrained height and align
    # to the gloss block where it does not increase the page count unnecessarily.
    mh=max(650,int((rh-24)/SX))
    mh=math.ceil(mh/50)*50
    while len(layout(v['cells'],mh))*PITCH*SX>NATIVE_W-16:mh+=50
    cols=layout(v['cells'],mh)
    maxcell=max((dy+he(c) for col in cols for c,dy in col),default=0)
    nh=max(116,maxcell*SX+22)
    bh=max(rh,nh+13)+28
    return rows,natural,cols,nh,bh,mh
def chapter_header(ch):
    begin()
    caps('GÊNESIS  •  EDIÇÃO INTERLINEAR',M,H-36,MARK,7.8)
    txt(f'Capítulo {ch}',M,H-68,'SerifBold',25)
    title={1:'A criação',2:'O jardim',3:'A queda'}[ch]
    txt(title,W-M,H-60,'SerifItalic',14,MUTED,'right')
    rule(M,H-81,W-M,H-81,GOLD,.8)
    return H-93
def verse(v,top):
    rows,natural,cols,nh,bh,mh=metrics(v)
    y=top
    caps(f'{v["chapter"]}:{v["verse"]:02d}',M,y-10,MARK,9)
    # Native number uses original numeral glyphs stacked vertically beside the verse label.
    num=encode(str(v['verse']))
    for i,z in enumerate(num):cell(z,M+38,y-1-i*7,.075,MARK,MARK)
    txt('RAELOE',M+NATIVE_W-5,y-10,'SansBold',7.2,MUTED,'right')
    paneltop=y-18
    rect(M,paneltop-nh,NATIVE_W,nh,PANEL,r=6)
    native(v['cells'],M+8,paneltop-10,NATIVE_W-16,mh,SX,PITCH,INK,MARK,True)
    rx=M+NATIVE_W+GAP; yy=y-12
    caps('TRANSLITERAÇÃO / GLOSA',rx,yy,MARK,7.4);yy-=18
    for row in rows:
        x=rx
        for u,w in row:
            txt(u['neo'],x,yy,'SansBold',9.0,INK)
            txt(u['gloss']+(' *' if u.get('proposal') else ''),x,yy-10,'Sans',7.35,MUTED)
            x+=w
        yy-=25
    yy-=2
    caps('PORTUGUÊS',rx,yy,MARK,7.1);yy-=13
    for l in natural:
        txt(l,rx,yy,'Serif',9.6,INK);yy-=14
    bottom=top-bh
    assert yy>=bottom-3,(v['chapter'],v['verse'],yy,bottom)
    rule(M,bottom+3,W-M,bottom+3,LINE,.45)
    return bottom-7
def text_pages():
    for ch in (1,2,3):
        y=chapter_header(ch)
        C.bookmarkPage(f'chapter{ch}');C.addOutlineEntry(f'Capítulo {ch}',f'chapter{ch}',0,False)
        for v in [x for x in D['verses'] if x['chapter']==ch]:
            bh=metrics(v)[4]
            if y-bh<46:
                footer(ch);finish();y=chapter_header(ch)
            assert y-bh>42,(ch,v['verse'],bh,y)
            y=verse(v,y)
        footer(ch);finish()
def colophon():
    begin();section_title('Notas editoriais','Sobre esta edição','Tradução experimental em Neo 3, integral em 80 versículos, com glosa morfológica.')
    y=H-151
    for head,body in [
        ('Texto de referência','Gênesis 1–3, World English Bible Classic, em domínio público. Reexpressão portuguesa própria; não é uma edição oficial da WEB. Texto consultado em https://ebible.org/eng-web/GEN01.htm, GEN02.htm e GEN03.htm.'),
        ('Raeloe','Escrita original concebida para o Neo: 12 consonantes, 5 vogais autônomas, 5 marcas vocálicas, 10 algarismos e pontuação. A disposição vertical e a separação vocálica são escolhas estruturais; não foram copiadas formas de alfabetos existentes.'),
        ('Tradução e glosa','A ordem das unidades foi composta em Neo, com base no léxico Neo 3 e nos marcadores de caso, tempo e plural. O futuro tem leitura diretiva nos comandos divinos. Por ser uma língua em construção, a tradução permanece revisável; a glosa não equivale a uma gramática hebraica.'),
        ('Termos assinalados com *','São propostas lexicais específicas desta edição, ainda separadas do dicionário canônico. Os nomes próprios foram adaptados à ortografia do Neo. O asterisco aparece apenas na camada de glosa.')]:
        caps(head,M,y,MARK,9);y-=18;y=paragraph(body,M,y,B,'Sans',10,15);y-=17
    caps('Suplemento lexical',M,y,MARK,9);y-=19
    supp=json.loads((ROOT/'texts/genesis-lexicon.json').read_text())['proposals']
    for i,e in enumerate(supp.values()):
        x=M+(i%2)*(B/2); yy=y-(i//2)*20
        txt(e['neo'],x,yy,'SansBold',9.4);txt(e['pt'],x+115,yy,'Sans',9.4,MUTED)
    y-=math.ceil(len(supp)/2)*20+10
    paragraph('Arquivos editáveis, glifos vetoriais, tabela de transliteração e testes: github.com/elenaess/neo, branch neo-v3.',M,y,B,'Sans',9.3,13,MUTED)
    footer();finish()
cover();guide1();guide2();text_pages();colophon();C.save()
print('PDF:',OUT,'pages:',page,'bytes:',OUT.stat().st_size)
