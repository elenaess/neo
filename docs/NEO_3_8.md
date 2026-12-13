# Neo 3.8 — norma fonotática e revisão obrigatória

A revisão 3.7 reduzia penalidades, mas aceitava milhares de formas residuais. O campo text do motor também continuava canônico e a tradução desconhecida podia passar sem revisão. A nova API pública neoEngine usa strict por padrão, sem modificar a base histórica 3.5 nem Raeloe. Registros anteriores permanecem explicitamente selecionáveis para leitura.

## Norma
- Sem grupos consonantais dentro de componente lexical, vogais duplicadas, hiatos não autorizados, ou ataques repetidos nas sílabas adjacentes; também se sinaliza a repetição de ataque e vogal com uma sílaba intermediária.
- Preservar ai, ei, oi, ui e os ditongos orais au, eu, ou já existentes; não criar diacríticos nem confundir hiato com schwa. A classe harmônica final não muda na nova busca.
- Preferir edição mínima, redução de núcleos quando compatível, e contrastes fonéticos e gráficos distintos de todo o inventário conhecido, incluindo aliases antigos. Preservar as exceções nominais expressamente escolhidas pelo fundador (Naasko, aahlaka, skakoutir); estas não constituem permissão geral para violações.
- Não inventar vocábulos para preencher lacunas. Uma forma que não tenha candidato seguro é bloqueada e entra na fila de revisão; texto e spokenText ficam vazios se houver diagnóstico. canonicalText é histórico, não uma alternativa para exportar como 3.8.
- A tradução heurística sinaliza múltiplos verbos finitos sem divisão segura e preposições pendentes. Isso não equivale a um parser completo; ambiguidade contextual, sintaxe, escopo, coerência de famílias, prosódia e liricismo precisam de revisão de frases e leitura humana.

## Critérios de publicação
Executar npm test e node tools/audit_neo38_strict.js. O auditor gera as pendências e retorna código não zero enquanto houver bloqueios. O gerador é determinístico, mas o custo de inicialização em Android ainda precisa de medição; antes de uma distribuição, considerar gerar e congelar o mapa em build e validar todos os aliases. Testar frases com escopo de negação, auxiliares, subordinadas, pronomes e casos; revisar os termos provisórios do livro como léxico separado, sem aprová-los por algoritmo. Uma tradução literária não pode ser declarada pronta só por passar no filtro fonotático.
