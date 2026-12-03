# Neo 3.4 — fusão aglutinativa

O Neo 3.4 preserva a fonética 3.2 e a motivação semântica 3.3. Os
topônimos muito longos passam a ter uma forma lexical compacta e um só
acento principal. Não se abreviam as raízes independentes no dicionário.

## Formação

1. Cada elemento semântico do composto contribui com um fragmento sonoro
   da raiz ou do composto geográfico já lexicalizado. Podem ser usadas
   sílabas iniciais ou finais; a seleção curada também admite recortes
   internos. O catálogo guarda as raízes originais e os fragmentos exatos.
2. Na junção, a repetição de vogais/consoantes iguais pode ser contraída.
   Uma vogal de ligação pode abrir um encontro consonantal difícil.
3. A forma compacta deve respeitar o inventário do Neo, a duração das
   vogais, a ausência de b/v/j/y e u final, e não gerar três consoantes
   consecutivas. O gerador escolhe candidatos de 2–5 sílabas e verifica
   a disponibilidade lexical, dos casos e das variantes orais.
4. Gentílicos acrescentam -len à nova base; casos se aplicam à palavra
   completa. A inicial de nomes de lugares continua maiúscula.
5. As formas extensas da edição 3.3 continuam como aliases de entrada.
   Não é uma regra de truncamento livre em qualquer palavra: as fusões
   são registradas no léxico, preservando significado e reversibilidade.

| Português | 3.3 | 3.4 |
|---|---|---|
| Brasil | Haaro-taane | Haarane |
| Japão | Raelo-aasti | Raesti |
| China | Imuas-maopoiri | Imaopoi |
| Portugal | Tekaanoo-taane | Tekaata |
| França | Loemi-taane | Loetaane |
| Alemanha | Saaren-imuas-taane | Saaine |
| Argentina | Kiteis-taane | Kiteane |
| Estados Unidos | Nadupri-risi | Nadurisi |
| Inglaterra | Lilao-niskea-taane | Linista |

Haarane é a fusão de **haar** (haaro, brasa) com **ane** (taane, terra).
O gentílico é **haaranelen** e o locativo **Haaranela** (no Brasil).

Os 242 topônimos passaram de uma média de 17,56 caracteres (incluindo
hífens) para 6,38; o máximo é nove caracteres nesse conjunto. O catálogo
inclui os mesmos 197 países/entidades políticas e 45 outros lugares.

## Ideologias

O morfema -sai continua produtivo. Compostos ideológicos longos também
podem ser fundidos: maelia-nimi-sai → mamisai (feminismo), feikase-nie-sai
→ seniesai (anarquismo). A composição permanece registrada.

Por escolha explícita da criadora, **naasko** é agora a forma canônica
para comunismo, uma exceção lexical motivada pelo conceito comunidade
+ ideologia. **naaskoner** é comunista (naasko + -ner). A forma 3.3
pionigaesai ainda é aceita para comunismo, pionigaesai-ner para comunista.
O antigo sentido isolado de naasko (comunista na edição 3.2) não pode
ser preservado simultaneamente sem ambiguidade; a nova edição resolve
a forma isolada como comunismo.

## Dados

- [Catálogo das fusões e IPA oral](../extras/Neo_3_4_Fusoes.tsv)
- [Camada lexical e aliases](../src/data/neo-v34.json)
- [Contagens e comprimentos](../src/data/neo-v34-meta.json)
- [Regra histórica 3.3](NEO_3_3.md)

```sh
node tools/build_neo34.js
node tools/export_neo34.js
node tools/export_neo_v3.js
node tools/export_neo32_speech.js
npm test
```
