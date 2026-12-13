# Neo 3.6 — registro compacto experimental

Base exclusiva: Neo 3.5 (69806a7). Nenhuma raiz, regra de caso, harmonia,
Raeloe, forma histórica ou forma oral 3.2 é substituída. A opção padrão
continua a saída oral 3.5 e a grafia canônica permanece disponível.

## Propostas

- Formas átonas de primeira pessoa, com genitivo e ergativo distintos
  (ae/aene/aeke): os candidatos conservam os sufixos ne e ke.
- Partículas de alta frequência, sem apagar a distinção entre coordenação,
  contraste, condição e negação. Ne continua ne.
- Alternativas orais para heetoipreor, saretir e meor; a família canônica
  permanece intacta. Peaela é candidata somente como topônimo locativo.
- Numerais 11–99 não múltiplos de dez: duas formas combinatórias, unidade
  seguida de dezena, com hífen. Os números isolados e demais compostos
  permanecem como em 3.5; nenhuma sílaba combinatória é palavra autônoma.
  Cada número candidato é bloqueado individualmente quando conflita.
- Nenhuma omissão de sujeito, caso, tempo, negação, plural ou cópula é
  introduzida nesta revisão. Nomes estrangeiros desconhecidos não mudam.

## Como uma forma é admitida

O índice é criado somente ao solicitar o novo registro/auditoria. Confronta
cada candidato com o inventário do motor (entradas ativas e produtivas,
casos, locativos, cópulas, numerais, pronomes e partículas), formas orais 3.2
e aliases históricos. Bloqueia grafia ocupada, coincidência de IPA sem
acentuação, duração ou limite silábico, candidato concorrente, ausência de
economia de núcleos ou composição numérica segmentável em duas palavras
conhecidas. As formas aceitas são reversíveis no registro opt-in. Se uma
forma não passar, a forma oral anterior permanece. O relatório registra
também as alternativas rejeitadas.

As formas plenas mantêm o acento, os contrastes de duração e os hiatos
descritos na fonologia 3.5. As novas formas usam a mesma função fonológica;
a descrição "átona" designa a intenção prosódica, não um novo algoritmo
de acento. Para poesia, a forma canônica e a oral 3.5 permanecem disponíveis.
Não se aplica sinalefa automática em fronteiras de palavras: é necessário
testar a segmentação auditiva, incluindo palavras vizinhas e homófonos de
frase. Uma redução que perca cadência ou inteligibilidade deve ser retirada.

A auditoria de palavras e formas produtivas não demonstra ausência de
ambiguidade sintática, semântica ou perceptiva. Não mede frequência real,
velocidade de fala, ritmo de frase, nem a duração acústica das vogais.
A reforma generalizada de raízes frequentes exige corpus, teste de escuta
e revisão do fundador. O objetivo de 25–30 sílabas não é critério de aprovação
isolado.

## Reproduzir

    npm test
    node tools/audit_neo36.js

O relatório inclui a tradução pelo motor para a frase experimental, as
mudanças efetivamente ativadas, os núcleos estimados e uma retrotradução
comparável à saída 3.5 (que é heurística). Nomes próprios estrangeiros
podem não ter IPA definido pelo motor; não inventar uma pronúncia oficial.
A versão 3.6 continua experimental até revisão e validação oral.
