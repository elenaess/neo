# Fontes de seleção semântica (Neo 3)

O vocabulário português utilizado como referência para escolher conceitos
inclui uma seleção temática própria e **lemas isolados** de quatro corpora
Universal Dependencies. Não se copiam frases, nomes ou formas em línguas
de inspiração do Neo. As grafias Neo foram criadas independentemente.

| Corpus | Revisão | Licença |
| --- | --- | --- |
| [UD Portuguese Bosque](https://github.com/UniversalDependencies/UD_Portuguese-Bosque) | 036da549f7d74034c666c19c04e5150e305fe43d | CC BY-SA 4.0 |
| [UD Portuguese GSD](https://github.com/UniversalDependencies/UD_Portuguese-GSD) | 58dccb570416fa13a52b6f6b398b17bea872907c | CC BY-SA 4.0 |
| [UD Portuguese Porttinari](https://github.com/UniversalDependencies/UD_Portuguese-Porttinari) | 36e089fdf03ee8c2b4b6f643347b675b5d0f9d3f | CC BY 4.0 |
| [UD Portuguese PetroGold](https://github.com/UniversalDependencies/UD_Portuguese-PetroGold) | a26c97c05033c6164e337280671411485a1d65a5 | CC BY-SA 4.0 |

Créditos aos respectivos autores e colaboradores listados nos repositórios
e nos metadados dos corpora. Extração: tipos lexicais de substantivos,
adjetivos, verbos e advérbios, frequência, desambiguação aproximada de
classe morfológica, remoção de duplicatas, nomes prováveis e formas
inadequadas, complementados por conceitos temáticos.

A seleção de lemas e as frequências extraídas disponíveis em
`tools/neo_v3_concepts.tsv` são disponibilizadas sob
[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
Os rótulos portugueses correspondentes que constam no catálogo gerado
mantêm essa atribuição. As formas Neo e o motor são criações do projeto,
não adaptações de formas lexicais nos corpora.

Para reextrair (opcional), utilize as quatro revisões acima e execute:

```sh
python tools/extract_neo_v3_concepts.py /caminho/bosque /caminho/gsd /caminho/porttinari /caminho/petrogold
```
