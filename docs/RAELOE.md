# Raeloe 2.0 — escrita cursiva vertical do Neo 3.1

**Raeloe** é o nome escolhido para a escrita nativa do Neo. A gramática permanece válida; a romanização segue a [revisão Neo 3.1](NEO_3_1.md). Raeloe é uma escrita
consonantal vocalizada com sinais vocálicos obrigatórios na ortografia
completa, além de cinco letras vocálicas independentes. Não é um alfabeto
hebraico nem uma adaptação de qualquer alfabeto fictício preexistente.

O desenho usa curvas de pena, ramificações assimétricas, ganchos e terminais
caligráficos. O princípio consonantal e a direção de leitura são inspirações
estruturais; todos os contornos de glifos foram desenhados especificamente
para este projeto. A geometria é independente da cor.

## Direção e unidade gráfica

1. Dentro de uma coluna, leia de cima para baixo.
2. A próxima coluna fica à direita. Não se gira a página.
3. As consoantes ocupam a linha central. Uma sequência de vogais depois de
   uma consoante ocupa sua margem direita, de cima para baixo.
4. Sem consoante anterior na mesma palavra, a vogal usa a letra autônoma.
   As vogais iniciais múltiplas são escritas separadamente.
5. Sem marca, uma consoante vale apenas a consoante: nenhuma vogal implícita.
6. A fronteira entre palavras é um pequeno ponto losangular. Em quebra
   de coluna, a fronteira pode ser indicada pela própria quebra.
7. A escrita não diferencia caixa alta e baixa; o exportador normaliza
   espaços e quebras em um separador. A forma de citação canônica é « ».
8. Os sinais não alteram as regras de tonicidade ou pronúncia do Neo 3.

![Gênesis 1:1 em Raeloe](../extras/Raeloe_Genesis_1_1.svg)

## Junção cursiva e formas contextuais

A versão 2.0 substitui os contornos isolados de 1.0 por uma nova família
de glifos que compartilham o eixo de conexão x=43 em uma grade de 100
unidades. O corpo de cada letra começa em y=8 e termina em y=92.
Os traços têm largura 4,8; as marcas vocálicas têm largura 3,0 e
ancoragem fixa à direita (x=73), com espaçamento de 25 unidades.

| Forma | Entrada | Saída |
|---|---|---|
| Isolada | Curva inicial | Cauda final |
| Inicial | Curva inicial | Junção até a próxima letra |
| Medial | Junção desde a anterior | Junção até a próxima |
| Final | Junção desde a anterior | Cauda final |

Não há espaço entre as letras conectadas: as coordenadas coincidem
exatamente. As vogais independentes também são cursivas; os acentos
permanecem separados da haste. Cada palavra é uma unidade: separadores,
pontuação, algarismos e quebras de coluna interrompem a junção. A
forma de um caractere não altera sua identidade lógica. O repertório
não foi registrado no Unicode; os critérios são de projeto tipográfico,
não uma declaração de padronização oficial.

## Inventário

| Classe | Grafemas da romanização | Quantidade |
|---|---|---:|
| Consoantes | p t k d g f s h m n l r | 12 |
| Vogais autônomas | a e i o u | 5 |
| Acentos vocálicos | a e i o u | 5 |
| Algarismos | 0 1 2 3 4 5 6 7 8 9 | 10 |
| Pontuação e separador | 13 sinais de pontuação + separador de palavras | 14 |
| **Total de desenhos** | | **46** |

Os acentos têm formas diferentes: a é uma cunha horizontal; e é uma ponta angular;
i é um losango cheio; o é um losango vazado; u é um arco duplo. Consulte o atlas visual
nas primeiras páginas da edição de Gênesis para as formas exatas.

| Palavra | Significado | Composição |
|---|---|---|
| toio | humano | t com o, i, o |
| taane | terra | t com a, a; n com e |
| aarela | deus | a autônomo, a autônomo; r com e; l com a |
| rasko | cachorro | r com a; s sem marca; k com o |
| liora | gato | l com i, o; r com a |
| raeloe | escrita | r com a, e; l com o, e |

Vogais longas nunca são abreviadas: aa, ee, ii e oo conservam dois grafemas.
O i semivocálico também mantém seu grafema: toio não vira tojo.
Não há sinais para b, v, j ou y, ausentes do inventário atual do Neo.

### Números e pontuação

O sistema usa base decimal e ordem posicional: por exemplo, 2026 é a
sequência dos quatro algarismos 2, 0, 2, 6, escrita para baixo. Os algarismos
5 a 9 usam o desenho-base de 0 a 4 com um losango adicional.

| Romanização | Uso |
|---|---|
| . | ponto final |
| , | vírgula |
| ! | exclamação |
| ? | interrogação |
| : | dois pontos |
| ; | ponto e vírgula |
| - | hífen |
| — | travessão |
| « » | abertura e fechamento de citação |
| ( ) | abertura e fechamento de parêntese |
| ' | apóstrofo |
| espaço | separador de palavras |

## Formato, transcrição e uso

Os 46 desenhos estão em [raeloe-glyphs.json](../src/script/raeloe-glyphs.json):
contornos SVG originais em uma grade de 100 unidades. O arquivo é a fonte
normativa das formas. O módulo [raeloe.js](../src/engine/raeloe.js)
oferece `encode`, `decode`, `layout` e `renderSVG`. Cada célula contém
uma classe, um grafema-base e uma lista ordenada de marcas. A altura cresce
quando uma sequência de vogais é longa. O exportador produz SVG vetorial,
não imagens rasterizadas. Não há fonte Unicode ou teclado de sistema
operacional nesta versão: os glifos são renderizados pelo motor.

Abra [Raeloe_Conversor.html](../extras/Raeloe_Conversor.html) em um navegador
(após baixar o arquivo) para digitar Neo, ajustar a altura das colunas,
consultar o alfabeto e exportar SVG sem internet. O conversor não traduz
português; ele troca a escrita de uma frase que já está em Neo.

```js
const r = require('./src/engine/raeloe');
const cells = r.encode('toio taane.');
console.log(r.decode(cells)); // toio taane.
require('fs').writeFileSync('exemplo.svg', r.renderSVG(cells));
```

## Gênesis 1–3: edição interlinear experimental

- [Fonte dos 80 versículos](../texts/genesis-1-3.tsv): sequência lexical
  explicitamente revisada e versão de referência em português.
- [Suplemento lexical](../texts/genesis-lexicon.json): nomes próprios
  adaptados e nove propostas de termos especializados; não modifica o
  dicionário canônico.
- [Edição compilada](../texts/genesis-interlinear.json): texto Neo,
  glosas alinhadas, português e células Raeloe de cada versículo.
- [Compilador](../tools/compile_genesis.js) e
  [diagramador PDF](../tools/render_genesis_pdf.py).

A tradução é experimental, baseada no léxico e regras do Neo 3 e não uma
tradução bíblica certificada. As glosas mantêm a ordem do Neo, incluindo
AG (ergativo), GEN (genitivo), DAT (dativo), INS (instrumental), LOC
(locativo), INF (infinitivo) e partículas de tempo, plural, negação e
cópula. Propostas lexicais aparecem com asterisco no PDF. A versão em
português é uma reexpressão própria de referência, a partir de
[World English Bible Classic](https://ebible.org/eng-web/GEN01.htm),
em domínio público (Gênesis 1–3).

### Reproduzir a edição

Com Node.js 22+, Python 3, ReportLab e as fontes Noto Sans / Noto Serif
instaladas (o diagramador usa o caminho padrão Debian/Ubuntu):

```bash
node tools/compile_genesis.js
node tools/build_raeloe_demo.js
python tools/render_genesis_pdf.py output/pdf/Genesis_Neo_Raeloe.pdf
npm test
```

A edição inclui uma capa, três guias de leitura, os três capítulos
completos (31 + 25 + 24 versículos), notas editoriais e um glossário.
