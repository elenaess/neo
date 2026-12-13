# Neo: eficiência sem sacrificar liricismo

## Norma e registro

- Pleno/poético é o padrão e mantém as formas atuais. A versão coloquial é opcional; não substitui a norma, não muda o léxico e não altera a tradução por voz.
- Na construção experimental de coordenação aditiva, a primeira oração tem sujeito **mai** explícito; a oração seguinte pode retomá-lo após **ei**. Não estender automaticamente a outros pronomes, à subordinação, a objetos, a mudanças de tempo, a mudanças de sujeito ou a limites de pontuação.
- A primeira implementação aceita apenas cadeias de orações simples no presente com varir, selir, velir, com ou sem ie. A fonte em português deve explicitar eu e a saída padrão precisa coincidir exatamente com a estrutura prevista. Repetição idêntica pode ser anáfora poética: manter a forma plena.
- Exemplo: mai varir ei mai selir → mai varir ei selir. A interpretação da construção reduzida depende da seleção explícita do registro coloquial. Fora dela, a tradução padrão permanece inalterada.
- Manter a forma plena quando o pronome é contrastivo, enfático, ritmicamente necessário ou o referente é incerto. Não usar a forma reduzida para preservar a métrica de um poema.

## Auditoria das propostas

O motor disponibiliza auditCompactForms() para verificar as propostas or, por, kai, enkai, em, prai, maie, maif e gyla contra o léxico ativo, formas legadas, análise derivacional, pronomes, partículas e numerais produtivos. Nenhuma delas vira forma oficial nesta etapa. Em já designa dez; gyla é adjetivo e não deve substituir automaticamente gylaia. A ausência de uma colisão escrita não garante ausência de colisões na fala.

O cálculo estimateSyllableRange() fornece apenas limites ortográficos de núcleos vocálicos; não define o inventário fonêmico, o acento, os ditongos nem a duração. Não usar essa função para afirmar velocidade real.

## Critérios para a próxima expansão

1. Documentar inventário fonológico, encontros lícitos, hiato versus ditongo, acento lexical, regras de ressilabificação e alternativas de registro. Preservar harmonia vocálica e finais vocálicos quando favorecerem a cadência.
2. Testar partículas e contrações com pares mínimos, homófonos, segmentação de fronteiras e morfologia produtiva. Uma contração precisa ser reversível no contexto licenciado. Não fundir marcas de caso, tempo, modalidade ou negação de forma irreversível.
3. Avaliar raízes por frequência em corpus, não só pelo tamanho: palavras frequentes e previsíveis são candidatas, mas conservar contraste auditivo entre sufixos produtivos. Evitar reformas em massa; introduzir formas alternativas com compatibilidade.
4. Comparar leitura neutra, fala rápida e recitação de versos. Medir sílabas realizadas, duração, pausas, acento, erros, compreensão e preferência de cadência. Avaliar também pares de palavras que diferem apenas na coda.
5. Usar frases de diferentes domínios e falantes treinados; registrar variante e velocidade. Só promover formas quando a redução for real e não prejudicar compreensão ou prosódia. Sem gravações, não há evidência de superioridade temporal.

## Testes

npm test

A primeira etapa implementa uma redução reversível no registro opt-in e auditoria de propostas. O corpus de frequência, a norma fonológica completa e a validação acústica permanecem pendentes; não há alegação de validação oral.
