# Neo 3.2 — reforma oral conservadora

A grafia latina histórica e o léxico canônico de Neo 3.1 são preservados:
12.111 raízes, 21.294 entradas e as mesmas famílias morfológicas. A escrita
Raeloe não faz parte desta revisão. Em vez de inventar raízes ou substituir
vocabulário por empréstimos, o Neo 3.2 acrescenta um registro oral regular.
O aplicativo mostra esse registro como primeira opção de leitura, com a
grafia original abaixo; o tradutor também aceita as duas formas na entrada.

## Exemplos oficiais

| Grafia original | Forma oral | IPA oral | Significado |
|---|---|---|---|
| aarela | aahla | /ˈaːh.la/ | deus |
| aarelaka | aahlaka | /aːh.ˈla.ka/ | deus-ergativo |
| skakol | skakou | /ˈska.kou̯/ | chamada |
| skakoltir | skakoutir | /ska.ˈkou̯.tiɾ/ | chamar |
| tahol | tahou | /ˈta.hou̯/ | metal |
| listol | listou | /ˈlis.tou̯/ | ferramenta |
| pokol | pokou | /ˈpo.kou̯/ | ator |
| toio | toio | /ˈto.jo/ | humano |
| taane | taane | /ˈtaː.ne/ | terra |

O h de aahla deve ser uma expiração suave e audível: aala já significa
acessar. Não se confundem as duas raízes. Não há necessidade de pronunciar
um r forte nem de inserir uma nova sílaba no lugar de h.

## Regras e limites

1. **L em coda → u semivocálico.** Após vogal, antes de consonante
   ou no fim de palavra, l pode virar u /u̯/. O l em início de sílaba
   continua /l/; a regra não transforma l intervocálico nem o l de pl/kl/fl.
   Em skakoutir, ou é um único núcleo, não o hiato o-u. A restrição de
   não terminar raízes em u permanece na grafia original; o u da forma oral
   é uma representação fonética, não uma nova raiz.
2. **Consoantes repetidas.** Reduz-se a sequência de consoantes iguais
   quando a variante resultante não conflita com outra palavra.
3. **Grupos de três ou mais consoantes.** Uma vogal e de apoio pode
   abrir o grupo. Conservam-se encontros que já podem ser divididos em
   uma coda n/l/r/s e um ataque permitido (por exemplo, es-tro-a).
4. **Contração lexical registrada.** aarela → aahla, inclusive nas
   flexões de caso e na cópula. Não se generaliza a troca r → h para
   toda palavra: r e h continuam distintos.
5. **Ataques sk- e st-.** São mantidos na grafia e na forma oral comum.
   Quem tiver dificuldade pode acrescentar um e breve antes do grupo:
   skakoutir /ska.ˈkou̯.tiɾ/ → /es.ka.ˈkou̯.tiɾ/. A variante de apoio
   é uma pronúncia permitida, não uma transcrição canônica adicional.
6. **Estilo preservado.** Permanecem vogais longas, hiatos reconhecíveis,
   harmonia, consoantes originais, ausência de b/v/j/y, casos e derivação.
   No registro oral, ou, au, eu e iu podem ser ditongos; quando uma vogal
   longa é seguida por u semivocálico, a duração continua indicada.
   Cada palavra simples mantém o acento penúltimo por núcleo.

As formas preferidas são calculadas sobre as entradas do dicionário,
casos, pronomes, numerais e cópulas, não sobre palavras arbitrárias.
Conflitos com grafias canônicas, variantes históricas e outros candidatos
impedem a adoção da redução. Não se afirma que todos os sotaques tenham as
mesmas dificuldades, nem que a língua tenha sido testada com falantes reais.

## Base linguística

A revisão usa pesquisas sobre restrições silábicas, não palavras emprestadas:

- [Developmental Sequences in Second Language Phonology (Frontiers, 2021)](https://www.frontiersin.org/journals/communication/articles/10.3389/fcomm.2021.662934/full)
  — dificuldade de ataques s+consoante por falantes de português e espanhol
  e uso de vogais de apoio.
- [Linguistic Variation and Pronunciation in Elementary Courses of Portuguese as a Foreign Language (Alfa, 2022)](https://www.scielo.br/j/alfa/a/SxMQF5KT8HffWgPhBYyw5HS/?lang=en)
  — vocalização de l em coda no português brasileiro, com contraste
  em relação ao inglês e espanhol.
- [Phonotactic Constraints Are Activated across Languages in Bilinguals (2016)](https://pmc.ncbi.nlm.nih.gov/articles/PMC4870387/)
  — transferência de restrições fonotáticas do espanhol para o inglês.

## Implementação

- `spokenForm(w)`: grafia oral de forma conhecida.
- `canonicalSpoken(w)`: identifica a grafia original de uma variante.
- `pronounce(w)`, `pronunciationGuide(w)`: IPA e divisão silábica oral.
- `accessiblePronunciation(w)`: IPA com vogal de apoio para ataques sC.
- `pronounceCanonical(w)`, `pronunciationGuideCanonical(w)`: leitura histórica.
- `translatePtToNeo(text)`: devolve `text` (original) e `spokenText` (oral).
- `translateNeoToPt(text)`: aceita ambas, inclusive flexões e numerais.

A tabela [Neo_3_2_Fala.tsv](../extras/Neo_3_2_Fala.tsv) lista todas as
entradas lexicais que ganharam forma oral, com a raiz original, IPA e
guia de leitura. [Gênesis 1–3 oral](../texts/genesis-oral.tsv) permite
comparar as duas grafias e a glosa dos 80 versículos.

```sh
node tools/export_neo32_speech.js
npm test
```
