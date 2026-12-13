# Neo 3.7 — proposta de fluidez fonética

Base: feat/neo-36-eficiencia (Neo 3.5 canônico + registro compacto experimental). Nenhuma alteração em Raeloe, tradutor, léxico ativo, gramática ou regras de acento nesta etapa.

## Direção

- Preferir ataques de uma consoante e sílabas abertas CV/CVC; reduzir pr, tr, kr, pl, kl, fl, sk, st quando o contraste puder ser preservado. A triagem inicial testa conservar a oclusiva (kr → k, pl → p, sk → k). Não é regra de fala: outras soluções, inclusive conservar a líquida, devem ser comparadas por família. Evitar vogal de apoio como padrão, pois pode aumentar núcleos.
- Encurtar aa, ee, ii, oo quando a família inteira e os contrastes permanecerem seguros. Uma grafia ā para /aː/ não reduz duração nem número de núcleos; portanto não adotar mácrons em massa. Duração excepcional pode permanecer na grafia legada até decisão posterior.
- Manter ditongos naturais ai, ei, oi, ui, além dos ditongos orais já autorizados quando fluidos. Não confundir hiato, semivogal e vogal longa.
- O atual ea é hiato, não schwa. Testar uma nova contração lexical ea → ë (vogal central /ə/, núcleo único) apenas quando houver benefício e a articulação real for confortável. É uma hipótese de novo fonema, não mera mudança de letras; é não é sinônimo de ë. Não reduzir ae, oa, eo, ia etc. automaticamente. Se uma vogal simples existente resolver o contraste, preferi-la a diacrítico novo. Não acentuar tonicidade previsível.
- Para ë, antes de adoção: definir comportamento em posição tônica e átona, decidir harmonia por classe lexical herdada quando for a última vogal, garantir distinção na escrita, tokenização, índices de tradução, aliases e IPA. O motor atual não aceita ë como núcleo. Não publicar texto com ë como Neo oficial.
- Manter Naasko, aahlaka e skakoutir, escolhidos pelo fundador, e suas bases nesta triagem. Não generalizar reduções a partículas, numerais, topônimos, nomes estrangeiros, casos e sufixos sem uma auditoria separada.

## Triagem de raízes

Executar: node tools/audit_neo37_preliminary.js (ou --full para todos os candidatos).
No catálogo de 12.037 raízes, a heurística de remoção de encontros, encurtamento e ea → ë produziu 6.023 candidatos; 931 bloqueados por coincidência de grafia com uma raiz existente ou outro candidato; 5.092 passaram somente esse filtro. Isto NÃO demonstra segurança fonética, familiar ou gramatical. Não é uma lista de migração.

Exemplos preliminares: platia → patia (aba), kitra → kita (abandonado), krepeen → kepen (abater), aari → ari (dia), preagio → pëgio (poesia), maomoplo → maomopo (sonho). kriha → kiha (abaixo) foi bloqueada; pamoo → pamo (aberto) e stoka → toka (acção) também.

## Critérios para adoção

Auditar todas as 14.154 entradas ativas, 21.577 incluindo modelos produtivos, aliases, formas flexionadas, cópula, numerais e grafias orais. Verificar colisão de escrita e IPA pleno, além de contraste frágil sem duração/tonicidade, preservação da harmonia, segmentação de frase, retrotradução e compatibilidade com Raeloe. Preservar as formas antigas como aliases somente se a interpretação for inequívoca; nunca sobrescrever uma raiz para registrar alias. Manter cadência em poesia e possibilidade de forma plena. Comparar esforço e duração em gravações reais, não estimar velocidade pela extensão escrita. A decisão de usar ë ou preferir uma vogal simples depende desse teste; a preferência geral é poucos diacríticos. Não houve teste acústico nem npm test nesta etapa; o filtro foi reproduzido em JavaScript sobre o TSV remoto.

## Dissimilação de ataques próximos (revisão adicional)

Preferência do fundador: evitar sequências como maomoplo → maomopo (sonho), que ainda repetem o ataque m em núcleos próximos. A regra estilística é independente da origem de uma língua natural; não se trata de uma avaliação de dificuldade das línguas bantas. Aplica-se a todas as consoantes, não apenas nasais. Repetição expressiva, morfemas transparentes e repetição distante não são proibidos.

A triagem usa um proxy ortográfico de ataques: última consoante de cada grupo pré-vocálico. Sinaliza ataques iguais consecutivos mesmo separados por núcleo sem ataque, ou ataques iguais com a mesma primeira vogal a distância de até dois ataques. Prioriza apagar uma unidade repetida quando seguro; testa substituição de ataque como alternativa e não exige aumento de sílabas. Não aprova mudanças de significado. Para sonho, maipo é a candidata preferida após mapo conflitar com a reserva de candidatos; mopo já significa suíte.

Resultados da triagem em JavaScript sobre o TSV remoto: 12.037 raízes; 1.413 sinalizadas antes da simplificação, 1.438 após; 1.283 candidatas sem colisão de raiz/reserva concorrente e 155 sem candidata nesse filtro. As contagens excluem bases protegidas da análise de repetição. São indicadores heurísticos, não medidas acústicas nem aprovação lexical.

- node tools/audit_neo37_repetition.js --full
- node tools/audit_neo37_families.js --full

O segundo script usa uma exportação somente leitura do inventário do motor: formas conhecidas, orais, legadas e compactas. Verifica famílias concatenativas, casos, cópulas potenciais, harmonia, grafias e assinaturas IPA sem duração/acentuação. É conservador e pode bloquear alternativas que seriam aceitáveis. Grafias novas com ë ficam bloqueadas enquanto a fonologia não as suporta. Nenhum alias é instalado. A execução local do segundo script, npm test, a validação perceptiva e a auditoria de segmentação em frases ainda não foram realizadas; não interpretar maipo ou outras candidatas como validadas.
