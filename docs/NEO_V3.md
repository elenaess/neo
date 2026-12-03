# Neo 3 — reforma fonográfica e lexical

## Escopo

Esta versão é uma reconstrução das formas escritas e sonoras do Neo, e não uma
mistura de línguas reais. O proto-urálico, o italiano e o maori são referências de
**estilo**: contrastes vocálicos, alternância e harmonia de vogais, ritmo, sílabas
fluidas e alguns grupos consonantais. Nenhuma forma foi extraída de seus léxicos.
As raízes foram produzidas especificamente para o Neo; semelhanças pontuais com
palavras reais podem ocorrer por acaso, sobretudo em formas curtas.

A sintaxe básica continua sujeito–objeto–verbo, com casos nominais, partículas de
tempo e plural e uma cópula presente que pode se fundir à palavra predicativa.
Esta edição muda a aparência do vocabulário e os morfemas de uso frequente,
sem transformar o Neo em outra família linguística.

## Inventário e ortografia

| Letra | IPA | Observação |
| --- | --- | --- |
| a, e, i, o, u | /a e i o u/ | vogais estáveis, sem alteração automática pelo português |
| aa, ee, ii, oo | /aː eː iː oː/ | duração longa, duas letras, um núcleo |
| ai, ei, oi, ui | /ai̯ ei̯ oi̯ ui̯/ | ditongo quando i termina o núcleo |
| i entre vogais | /j/ | i representa a semivogal; não existe letra j no Neo 3 |
| p, t, k | /p t k/ | oclusivas surdas |
| d, g | /d ɡ/ | oclusivas sonoras; g sempre /ɡ/ |
| f, s, h | /f s h/ | h aspirado, s sempre surdo |
| m, n, l, r | /m n l ɾ/ | r vibrante simples; l não se vocaliza |

Outras sequências de vogais são hiatos. Nem toda vogal dupla significa
alongamento: em **taane**, aa é longo; em **taelor**, a-e é hiato.
Não se usa b, v, j ou y em raízes canônicas; terminações em u são excluídas.
O u permanece possível em posição interna. As terminações mais frequentes
são a, e, i, o, com n, r, l e s ocasionais. Evitam-se repetições mecânicas e
triplas. Grupos iniciais limitados (pr, tr, kr, pl, kl, fl, st, sk) dão variedade
sem tornar as palavras difíceis de articular.

A tonicidade regular é penúltima, contando vogais longas como um núcleo. As
grafias canônicas não exigem acento gráfico. A implementação em
`src/engine/phonology.js` fornece uma pronúncia IPA previsível para o dicionário.

| Significado | Neo 2 | Neo 3 | IPA |
| --- | --- | --- | --- |
| humano | toju | toio | /ˈto.jo/ |
| Deus | vara | aarela | /aː.ˈɾe.la/ |
| terra | vero | taane | /ˈtaː.ne/ |
| cachorro | gese | rasko | /ˈɾa.sko/ |
| gato | gasa | liora | /li.ˈo.ɾa/ |
| cavalo | gata | taelor | /ta.ˈe.loɾ/ |
| vaca | geve | meena | /ˈmeː.na/ |

## Formação de palavras

Cada conceito-base possui uma raiz independente. Assuntos como animais,
plantas e substâncias químicas não recebem prefixo temático obrigatório.
Só se partilha uma raiz quando existe uma relação morfológica real. Por
exemplo, comida **narea** → comer **nareatir**.

| Sufixo | Função |
| --- | --- |
| -ner | agente |
| -tir | verbo derivado |
| -len | adjetivo |
| -mi | ferramenta |
| -sa | lugar |
| -noi | resultado |
| -rei | processo |
| -sen | coletivo |
| -lin | diminutivo |
| -reo | aumentativo |
| -nie | contrário, somente quando semanticamente possível |
| -sai | ideologia |
| -ae | advérbio de modo, quando produtivo |

Colisões de grafia são verificadas durante a geração; em raras derivações,
o hífen separa morfemas para evitar ambiguidade. O antigo preenchimento
mecânico de cada raiz com todos os sufixos não representa vocabulário
independente. Essas entradas foram reformuladas e preservadas para consulta
histórica, mas não entram no dicionário ativo por padrão.

## Núcleo gramatical

- Pronomes: ae (eu), tei (você), sei (ele/ela), anei (nós), teinei (vocês),
  seinei (eles/elas).
- Presente: verbo-base sem marcador temporal; cópula a, fundida quando possível.
- Passado: da; futuro: ao; negação: ne; plural: li.
- Afirmação: hae; e: ea; ou: ore; mas: mea.
- Caso ergativo -ka/-ke, genitivo -na/-ne, dativo -ra/-re,
  instrumental -ta/-te e locativo -la/-le.
- Harmonia posterior: a/o/u; anterior: e/i. A última vogal do radical
  seleciona a variante. Uma raiz terminada em consoante recebe a ou e
  de ligação. Nomes próprios de lugar conservam o locativo especial
  consoante + -ia ou vogal + -la.
- Numeral maior que um, seguido de substantivo, dispensa li. A composição dos
  numerais usa as novas formas e morfemas separados por hífen.

Exemplo em ordem SOV:

**Aeniala, aarelaka oira ea taane da eilara.**

começo-LOC, Deus-ERG céu e terra PAS criar-INF.

No começo, Deus criou o céu e a terra.

## Dados, auditoria e reprodução

- `src/data/neo-v3.json`: raiz, classe, significado, origem, forma reformulada,
  formas derivadas e tabela de migração do Neo anterior.
- `src/data/neo-v3-meta.json`: contagens calculadas, não estimativas.
- `extras/Neo_Raizes_v3.tsv`: todas as raízes canônicas, com IPA, em arquivo
  tabulado importável em planilhas.
- `tools/neo_v3_curated.tsv`: seleção temática de conceitos.
- `tools/neo_v3_concepts.tsv`: seleção final de 10.000 conceitos novos.
- `tools/build_neo_v3.py`: gera o léxico v3 de maneira determinística.
- `tools/export_neo_v3.js`: exporta o catálogo completo das raízes.
- `src/engine/legacyEngine.js`: tradutor preservado para compatibilidade
  histórica; os testes v2 têm seu próprio conjunto.

A seleção de conceitos inclui curadoria temática e lemas de português
atestados em corpora. Os corpora oferecem somente **rótulos de significado**,
não grafias ou fonética para o Neo. A seleção automática não equivale a
revisão humana de todos os sentidos e registros; a nova edição é uma base
revisável para refinamento linguístico.

Recriar a partir da seleção congelada:

```sh
python tools/build_neo_v3.py
node tools/export_neo_v3.js
npm test
```

O tradutor roda offline e utiliza o Neo 3 como padrão. A tradução de
português é heurística: estruturas complexas, ambiguidade lexical, colocação
e concordância podem exigir revisão; o léxico não deve ser confundido com
um sistema completo de tradução neural ou com uma gramática já finalizada.
