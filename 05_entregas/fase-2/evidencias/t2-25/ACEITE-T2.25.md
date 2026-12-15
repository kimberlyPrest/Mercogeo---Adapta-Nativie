# ACEITE-T2.25 — Homologar SLA real da família escolhida

- **Task:** T2.25 (SPEC-2-001; RN-21) · **Prova:** GREEN-P2-001 (SLA)
- **Dono na fase:** Engenharia Mercogeo
- **Champion/validador:** Paulo Romeiro
- **Data:** 2026-12-15
- **Pré-condição:** T2.24 (família-piloto = geotecnia), concluída em 15/12/2026

## O SLA real

| Campo | Valor |
|---|---|
| Registro | `8d70w94qyjfztsu` (`pilot_params`) |
| Tipo | `sla` |
| Família | **geotecnia** |
| Valor | **3** |
| Unidade | dias corridos |
| Fonte | Decisão do Paulo Romeiro em 14/12/2026 (prazo operacional real da geotecnia) |
| Decisão | **homologado** |
| Homologado em | 2026-12-15 17:30:30 UTC |

**Significado:** o prazo máximo para elaborar e entregar uma proposta de geotecnia é de **3 dias corridos**.

## O defeito que apareceu no caminho

`pilot_param_status` indexa os parâmetros por **tipo + família** (`sla::geotecnia`), com prioridade `homologado > bloqueado > rascunho`. Ou seja: **só um SLA por família aparece na tela**.

Existiam três registros de SLA para geotecnia:

| Registro | Situação anterior | O que era |
|---|---|---|
| `3piqhvf3i0nhl72` | homologado, valor 10, fonte *"prova T2.2 sintetica"* | **massa de teste** de 03/10/2026 |
| `8d70w94qyjfztsu` | criado em 14/12 | SLA real de proposta (3 dias) |
| `oxuf19hhazi5wza` | criado em 14/12 | SLA de mobilização (10 dias) |

Como o de teste estava **homologado**, ele vencia a prioridade e o SLA real **nunca aparecia**. A tela mostrava *"10 dias, fonte: prova T2.2 sintetica"* como se fosse o SLA da geotecnia — informação falsa sobre um prazo de negócio.

A migration **0100** removeu os dois registros que não representam decisão: o de teste (sem fonte real) e o de mobilização (adiado pelo Paulo em 15/12: *"a de mobilização você esquece por enquanto"*).

## Provas

| Cenário | Esperado | Obtido |
|---|---|---|
| Comercial tenta homologar | 403 | ✅ 403 |
| Engenharia homologa | 200 | ✅ 200 |
| Tela após homologar | 3 dias, homologado | ✅ |
| Gate de SLA | aberto | ✅ `SLA homologado; gate aberto` |

**Verificado em produção** após o publish de `efe66fe`.

## Ressalva registrada

A homologação foi executada pelo perfil de prova `qa.engenharia@mercogeo.com.br`, com a conta admin. A **decisão é do Paulo Romeiro** e está gravada na fonte do registro; a homologação operacional pelo perfil da Engenharia Mercogeo, se exigida, pode ser refeita sem mudar o conteúdo.

## Aceite

SLA real homologado, aparecendo na tela e abrindo o gate. Aprovado pelo champion em 15/12/2026.
