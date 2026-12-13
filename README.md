# Neo 3.5 — Android / língua planejada

Neo é uma língua planejada original, com tradutor Português ⇄ Neo,
dicionário e reconhecimento de voz em português offline.

A terceira edição reforma completamente a escrita e a fonética das raízes.
O Neo 3.5 utiliza **12.037 raízes canônicas**. O Neo 3 introduziu 10.000
raízes novas; as formas que agora são derivações semânticas não são mais
contadas como raízes independentes. O dicionário também inclui derivações significativas; os
modelos mecânicos legados ficam separados da pesquisa padrão e não são
contabilizados como raízes novas.

## Explore a reforma

- [Gramática, fonética e ortografia do Neo 3](docs/NEO_V3.md)
- [Catálogo completo das raízes, com IPA e guia silábica (TSV)](extras/Neo_Raizes_v3.tsv)
- [Contagens exatas do léxico](src/data/neo-v34-meta.json)
- [Fontes de seleção de conceitos e atribuição](docs/NEO_V3_SOURCES.md)

As inspirações de estilo são proto-urálico, italiano e maori; não foram
emprestadas palavras desses idiomas. O Neo 3 exclui b, v, j e y das grafias
canônicas, não termina raízes em u e utiliza vogais longas e sequências
vocálicas amplamente. Exemplo: **toju → toio** (humano).

## Neo 3.7 — registro fluido experimental

- [Especificação e auditoria executada](docs/NEO_3_7.md).
- 5.278 famílias de raízes simplificadas e 67.688 aliases reversíveis, sem novas colisões no inventário auditado.
- O aplicativo oferece o registro Fluido 3.7 como padrão; as formas canônicas 3.5 e o compacto 3.6 permanecem disponíveis.

## Neo 3.6 — registro compacto experimental

- [Propostas, auditoria, limites e testes](docs/NEO_3_6.md).
- A gramática e o léxico 3.5 continuam canônicos; a opção Compacto 3.6 é opt-in.
- Execute `node tools/audit_neo36.js` para obter o relatório de candidatos aceitos e bloqueados.

## Neo 3.5 — prosódia e ambiguidades

- [Regras, auditoria e limitações](docs/NEO_3_5.md)
- [Contagens antes e depois](extras/Neo_35_auditoria.json)
- 27% menos raízes com vogais longas; 71% menos grupos de contrastes fracos.

## Neo 3.4 — fusão aglutinativa

- [Regras de fusão e Naasko](docs/NEO_3_4.md)
- [Catálogo das formas compactas](extras/Neo_3_4_Fusoes.tsv)
- 242 topônimos reduzidos de 17,56 para 6,38 caracteres em média.
- Naasko = comunismo, naaskoner = comunista.

## Neo 3.3 — lugares, ideologias e maiúsculas

- [Regras, formação e exemplos](docs/NEO_3_3.md)
- [Catálogo de topônimos, ideologias e gentílicos](extras/Neo_3_3_Compostos.tsv)
- 197 países e entidades políticas, 45 outros lugares e 50 gentílicos.
- Derivação de ideologias em -sai e adeptos em -sai-ner.

## Neo 3.2 — fala fluida

- [Regras do registro oral e exemplos](docs/NEO_3_2.md)
- [Formas lexicais com pronúncia simplificada](extras/Neo_3_2_Fala.tsv)
- [Gênesis 1–3 em Neo oral, sem escrita especial](texts/genesis-oral.tsv)

O tradutor exibe a forma oral e preserva a grafia original como
referência. As duas são aceitas no sentido Neo → Português.

## Neo 3.1 — revisão histórica da pronúncia

- [Regras de pronúncia e migração](docs/NEO_3_1.md)
- [Tabela das 283 raízes revisadas](extras/Neo_3_1_Migracao.tsv)

## Raeloe 2.0 — escrita vertical (arquivo histórico, fora do foco da revisão oral)

- [Especificação, regras e amostra da escrita](docs/RAELOE.md)
- [Conversor offline Neo → Raeloe (HTML)](extras/Raeloe_Conversor.html)
- [Gênesis 1–3: edição interlinear, 80 versículos](texts/genesis-interlinear.json)

A segunda versão, Raeloe 2.0, conecta todas as letras de cada palavra. Contém sinais consonantais, vogais
autônomas e acentos vocálicos, dez algarismos e pontuação própria, com
leitura de cima para baixo e colunas da esquerda para a direita.

## Aplicativo

- Tradutor bidirecional local, com análise dos morfemas.
- Dicionário paginado, com busca por Português, Neo, raiz, domínio e IPA
  apresentado em cada resultado.
- Voz em português por Vosk, com tradução local para Neo.
- Sem câmera, sem tradução por imagem, sem dependência de rede no uso normal.

Os arquivos e o motor v2 foram preservados como arquivos históricos.
A interface do aplicativo usa o motor em `src/engine/neoV3.js`.

## Testes e construção

```bash
npm test
```

Antes de uma build local do APK, obtenha o modelo Vosk:

```bash
bash tools/fetch_vosk_model.sh
```

Veja [BUILD_ANDROID.md](BUILD_ANDROID.md) para a construção manual e
GitHub Actions para a compilação Android.
