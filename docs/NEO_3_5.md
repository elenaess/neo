# Neo 3.5 — prosódia, contrastes e revisão oral

## O que mudou

- O inventário de fonemas, a penúltima sílaba tônica, as regras de caso,
  a composição semântica e o registro oral 3.2 continuam.
- 1.125 raízes e 1.290 entradas foram reformadas por família. As formas
  antigas são aliases de leitura; as novas são as formas canônicas.
- Raízes com duas vogais idênticas (comprimento fonêmico): 2.912 → 2.126
  (−27,0%). Não se confundem vogais longas com ditongos ou hiatos.
- Raízes com qualquer sequência de vogais: 8.611 → 8.122 (−5,7%).
- O fundador escolheu Naasko (comunismo), naaskoner (comunista), aahlaka
  e skakoutir; essas formas continuam.
- Componentes de nomes geográficos e ideologias, numerais e partículas
  centrais foram protegidos. A revisão não altera os sentidos das raízes.

## Critérios

1. Preferir apagar a repetição de uma vogal quando a raiz e toda a família
   continuarem distintas das demais formas.
2. Quando necessário para evitar colisão, preservar o esqueleto consonantal
   e escolher uma única alteração vocálica na raiz curta. Rejeitar grafias
   que violem o inventário ou que colidam com outra raiz, flexão ou alias.
3. Reduzir seletivamente sequências vocálicas mais congestionadas, sem
   aplicar uma regra de eliminação indiscriminada a ai, ei, oi.
4. Recalcular a harmonia vocálica da família e os casos. Preservar aliases
   antigos de escrita, registro oral e formas flexionadas.
5. Conservar os contrastes restantes e identificá-los para teste de escuta.
   O acento regular é penúltimo; a duração vocálica permanece contrastiva,
   mas não deve ser a única diferença quando houver alternativa segura.

## Auditoria reprodutível

| Métrica | 3.4 | 3.5 |
| --- | ---: | ---: |
| Raízes | 12.037 | 12.037 |
| Entradas ativas | 14.154 | 14.154 |
| Entradas incluindo modelos produtivos | 21.577 | 21.577 |
| Homofonias lexicais em IPA completo | 0 | 0 |
| Grupos iguais sem acento/duração | 277 | 79 |
| Palavras nesses grupos | 571 | 164 |
| Pares a uma operação segmental de distância | 23.580 | 23.869 |
| Análises de superfície (casos, cópula, numerais etc.) | 175.943 | 175.961 |
| Colisões fonéticas entre grafias de superfície distintas | 0 | 0 |
| Duplicidades de grafia intencionais | 22 | 22 |

As 22 duplicidades são os numerais lexicalizados e o marcador de negação,
que repetem a própria entrada dicionarizada. A distância segmental é um
indicador de proximidade, não uma probabilidade de confusão: alguns pares
mínimos legítimos são inevitáveis. A simplificação aumentou levemente o
total de vizinhos segmentais; a prioridade desta revisão foi eliminar
contrastes frágeis e homofonia, e não descaracterizar o vocabulário.
Nem a auditoria IPA nem a glosa substituem testes perceptivos com falantes.
A polissemia contextual e a ambiguidade sintática de frases completas não
podem ser excluídas pela comparação automática de palavras isoladas.

- [Dados da auditoria](../extras/Neo_35_auditoria.json)
- [Contrastes antes/depois](../extras/Neo_35_contrastes.tsv)
- [Pares próximos](../extras/Neo_35_pares_proximos.tsv)
- [Colisões de superfície](../extras/Neo_35_colisoes_superficie.tsv)
- [Mapa de migração e famílias](../src/data/neo-v35.json)

Executar com Node: `node tools/build_neo35.js`, `node tools/audit_neo35.js`,
`node tools/compile_genesis.js` e `npm test`.

## Edição interlinear do Manifesto

A glosa em ordem Neo diferencia substantivos, verbos (infinitivo),
adjetivos, pronomes, partículas e numerais. AG/GEN/DAT/INS/LOC identificam
os casos, SER a cópula; sublinhado indica contraste dependente de duração
ou tonicidade. É uma ferramenta editorial de leitura, não uma tradução
portuguesa literária. A proposta suplementar meolaa (aguardente) passou a
meolai, evitando confundibilidade com meola (mandante). Locuções copulares
com caso flexionado foram separadas com a partícula a. O antigo kaironene
foi normalizado para kaironana (país-GEN).
