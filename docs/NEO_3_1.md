# Neo 3.1 — revisão de pronúncia e romanização

A atualização mantém 12.111 raízes, 21.294 entradas totais, gramática e
significados. A raiz muda junto de seus derivados, nunca isoladamente.
O banco original de Neo 3.0 é preservado; o motor aplica um mapa
determinístico com 450 formas migradas, correspondentes a 283 famílias.

## Estratégia

- Em início de palavra, r tornou-se h quando havia outro r na raiz ou
  uma vogal longa logo depois; a mudança foi aplicada somente se a família
  inteira, seus casos e formas anteriores pudessem permanecer distintas.
- Para reduzir a dificuldade de r final, o mesmo processo tentou abrir
  a sílaba com a (harmonia A) ou e (harmonia E). 60 raízes terminaram com
  essa abertura. Sem alternativa livre, manteve-se a forma original.
- Não se troca r intervocálico arbitrariamente: é o toque breve /ɾ/.
- Grupos pr, tr, kr, pl, kl, fl, st, sk permanecem permitidos.
  Os outros encontros consonantais internos se dividem entre sílabas.
- Os morfemas gramaticais, as vogais longas e o exemplo toio são mantidos.

| Neo 3.0 | Neo 3.1 | Significado | Guia |
|---|---|---|---|
| rora | hora | voz | HO·ra |
| riler | hilere | mesa | hi·LE·re |
| rooma | hooma | caixa | HOO·ma |
| rikri | hikri | ontem | HI·kri |
| ronomor | honomora | chefe | ho·no·MO·ra |
| riiko | hiiko | maçã | HII·ko |
| toio | toio | humano | TO·io |

A guia usa pontos para separar sílabas e maiúsculas para a tônica;
nenhum desses sinais é obrigatório na romanização. O IPA continua sendo
a especificação fonética precisa: h = /h/ aspirado suavemente, r = /ɾ/,
g = /ɡ/, s = /s/, l = /l/ (não vocalizar). As vogais são plenas, com
aa/ee/ii/oo longas; i entre vogais não-i vale /j/. Nas sequências ai, ei,
oi, ui, o i final vale /i̯/ quando não há vogal seguinte. As restantes
sequências são hiatos. Cada componente separado por hífen tem sua
própria tonicidade penúltima; não se atribui um único acento a toda a
expressão composta. A pronúncia rejeita letras fora do inventário.

O dicionário Android exibe guia e IPA. O catálogo TSV também inclui ambos.

## Migração e reprodução

- [Mapa das famílias](../extras/Neo_3_1_Migracao.tsv)
- [Mapa completo de formas](../src/data/neo-v31-migration.json)
- [Gerador de migração](../tools/revise_neo31.py)

O motor reconhece a grafia anterior como alias quando diferente da atual.
O mapa não faz uma substituição global r → h; preserva palavras
não selecionadas e impede colisões canônicas, morfológicas e com aliases.

```sh
python tools/revise_neo31.py
node tools/export_neo_v3.js
node tools/compile_genesis.js
node tools/build_raeloe_demo.js
npm test
```
