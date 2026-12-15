# ACEITE-T2.24 — Escolher e registrar a família-piloto

- **Task:** T2.24 (SPEC-2-001; RN-01/RN-21) · **Prova:** GREEN-P2-001 (família)
- **Dono na fase:** Comercial Mercogeo
- **Champion/validador:** Paulo Romeiro
- **Data da decisão e do aceite:** 2026-12-15
- **Pré-condição:** T2.28 (contrato e caso de referência da composição real), concluída em 10/12/2026

## Decisão

A família **geotecnia** é a piloto da Fase 2. A **poliureia** fica para a etapa seguinte, mantida como modelo válido — sem exclusão.

| Item | Valor |
|---|---|
| Família-piloto | **geotecnia** |
| Alternativa | poliureia, mantida, entra depois |
| Dono da decisão | Paulo Romeiro |
| Data | 2026-12-15 |
| Fixture associada | T2.28 — contrato e caso de referência da composição real |

**Motivo:** a geotecnia é a família com mais lastro no sistema — modelo `geotecnia` v2 homologado, caso de referência aprovado (8 de 8 itens dentro da tolerância) e as três composições do bloco A separadas (`geotecnia-nivelamento`, `geotecnia-estaqueamento`, `geotecnia-preenchimento`). A poliureia segue válida, apenas não é a primeira.

## O que o template exigia, e como ficou

O `TEMPLATE-D` pedia a resolução da divergência do BLK-4: *"os dois modelos aprovados reportam `family=geotecnia`, inclusive o registro nomeado Poliureia"* (achado da T1.15).

**Conferido no sistema em 15/12/2026 — a divergência não existe mais.** Estado real:

| Modelo | Família | Situação |
|---|---|---|
| `geotecnia` v2 | geotecnia | homologado |
| `geotecnia` v3 | geotecnia | rascunho |
| `geotecnia-nivelamento` v1 | geotecnia | rascunho |
| `geotecnia-estaqueamento` v2 | geotecnia | rascunho |
| `geotecnia-preenchimento` v1 | geotecnia | rascunho |
| `poliureia` v2 | **poliureia** | rascunho |

Ou seja: o BLK-4 foi **resolvido na prática** pela T2.28, que separou os modelos por família. O que faltava era o registro formal da decisão.

## O que NÃO foi feito, e por quê

Não foi criada coleção, rota ou tela de "família-piloto". A decisão vive como registro documental assinado, e o vínculo no sistema acontece na **T2.29**, pelo campo `pilot_family` do gate de prontidão.

Motivo: a SPEC-2-001 veda inventar vínculo server-side que ela não define. Criar uma coleção nova aqui seria contrato inventado pelo executor.

## Aceite

Decisão tomada e registrada pelo champion em 15/12/2026. A assinatura formal do Comercial/Engenharia Mercogeo, se exigida pela consultoria, entra como anexo — o conteúdo da decisão não muda.

**Nota de escopo:** a T2.24 é de dono Mercogeo pela fase. O registro aqui é a evidência da decisão, não substitui a assinatura institucional se ela vier a ser exigida.
