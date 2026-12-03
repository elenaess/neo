# Neo 3.3 — topônimos, composição semântica e maiúsculas

O registro oral do Neo 3.2 continua válido. A revisão não altera os sons,
os casos, a ordem básica da oração nem as raízes que não participam
das famílias revistas.

## Ortografia

- Na romanização, a primeira letra de cada frase é maiúscula, inclusive
  depois de ponto final, interrogação e exclamação.
- Nomes próprios geográficos têm inicial maiúscula em qualquer posição:
  **Haaro-taane** (Brasil), **Raelo-aasti** (Japão).
- O caso é acrescentado ao composto completo, na última palavra.
  Exemplo: **Haaro-taanela** (no Brasil).
- O hífen explicita os limites semânticos de compostos e cada componente
  conserva a tonicidade. A forma oral conserva a maiúscula:
  **Skakoltir** → **Skakoutir**, **Aarelaka** → **Aahlaka**.
- O catálogo interno guarda as grafias em minúsculas para a pesquisa;
  nomes próprios são exibidos com a inicial maiúscula. Expressões
  lexicais soltas podem ser consultadas sem pontuação e sem capitalização.
- Gentílicos usam o nome do lugar mais **-len**: **haaro-taane-len**
  (brasileiro). Como adjetivos, não exigem maiúscula em português ou Neo.

## Lugares

O catálogo cobre os 193 membros das Nações Unidas, os dois Estados
observadores (Palestina e Santa Sé/Vaticano), além de Kosovo e Taiwan,
totalizando 197 entidades, e 45 outros lugares (continentes, mares, regiões,
cidades e rios). Essa cobertura é lexical, não uma posição sobre
reconhecimento internacional.

| Lugar | Neo | Composição |
|---|---|---|
| Brasil | Haaro-taane | brasa + terra |
| Japão | Raelo-aasti | sol + origem |
| China | Imuas-maopoiri | centro + nação |
| Portugal | Tekaanoo-taane | porto + terra |
| França | Loemi-taane | lírio + terra |
| Argentina | Kiteis-taane | prata + terra |

A criação de exônimos não copia a fonética de idiomas reais. Quando
o sentido de um endônimo ou etimologia é suficientemente claro, o
composto usa essa motivação. Brasil alude à imagem da brasa associada ao
pau-brasil; Japão, ao sentido de Nihon/Nippon; China, ao sentido de
Zhongguo. Quando o étimo é incerto, um etnônimo sem tradução ou um nome
pessoal, pode-se escolher uma característica geográfica, histórica ou
cultural distinta. França usa a associação heráldica com o lírio, não
uma tradução da palavra *França*. O catálogo diferencia explicitamente
etimologia, interpretação tradicional e criação geográfica.

Referência consultada para etimologias e endônimos:
[The World Factbook — Country name (edição 2024)](https://thefactbook.org/fields/country-name/2024).
As glosas são propostas linguísticas originais do Neo, não definições
universais nem traduções literais obrigatórias de todos os nomes.

## Ideologias e doutrinas

**-sai** já era o morfema de ideologia no Neo 3; o Neo 3.3 aplica a
regra sistematicamente a uma seleção de doutrinas políticas e filosóficas.
**-sai-ner** é o adepto de uma ideologia, distinto da ocupação sugerida
por um agente simples **-ner**. As glosas são motivação morfológica,
não definições completas de ideias políticas.

| Conceito | Nome da ideologia | Adepto (quando lexicalizado) |
|---|---|---|
| pionigae — comunidade | pionigaesai — comunismo | pionigaesai-ner |
| maerni — dinheiro | maernisai — capitalismo | maernisai-ner |
| eloria — sociedade | eloriasai — socialismo | eloriasai-ner |
| pleta — liberdade | pletasai — liberalismo | — |
| maopoiri — nação | maopoirisai — nacionalismo | maopoirisai-ner |
| maelia-nimi — mulher + igualdade | maelia-nimi-sai — feminismo | maelia-nimi-sai-ner |
| feikase-nie — ausência/oposição à autoridade | feikase-nie-sai — anarquismo | feikase-nie-sai-ner |

O sufixo pode ser separado por hífen quando segue um composto.
Nem toda palavra portuguesa terminada em -ismo é ideologia (exemplo:
metabolismo, magnetismo, turismo). Essas palavras não sofrem a mudança.
Formas antigas como riomo (comunismo), naasko (comunista), doplo
(nacionalismo) continuam reconhecidas pelo tradutor, mas não são mais
raízes independentes ativas.

## Dados e regeneração

- [Catálogo de formas e glosas](../extras/Neo_3_3_Compostos.tsv).
- [Entradas semânticas e migração](../src/data/neo-v33.json).
- [Lista de topônimos](../tools/neo33_places.tsv).
- [Lista de ideologias](../tools/neo33_ideologies.tsv).
- [Lista de gentílicos](../tools/neo33_demonyms.tsv).
- [Contagens do léxico ativo](../src/data/neo-v33-meta.json).
- O banco Neo 3.1 continua congelado para auditoria. As entradas 3.3
  são uma camada explícita; ao transformar uma raiz independente em
  derivação verdadeira, não se conta mais a raiz antiga como independente.

```sh
node tools/build_neo33.js
node tools/export_neo33.js
node tools/export_neo_v3.js
node tools/export_neo32_speech.js
npm test
```
