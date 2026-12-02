# ACEITE T2.4 — Homologar versão válida e encontrar somente composições utilizáveis

**Data:** 02/12/2026 · **SPEC:** SPEC-2-002 · **Critérios:** CA-2-01/02/10; UX-F2-002
**Preview:** 0.0.228 (`0b5a575`)

---

## O que faltava no código

`POST /backend/v1/compositions/homologate` e `GET /backend/v1/compositions/usable` estão na
SPEC-2-002 (§fluxo e §rotas) e **não existiam**. O que havia eram as equivalentes `catalog_*`,
de T1.8/T1.9, que operam sobre `catalog_items`.

## Entregue

| Rota | Regra |
|---|---|
| `POST /compositions/homologate` | contrato completo, unidade homologada, `fixture_ref`; rascunho → homologado; anterior do mesmo código vira `inativo` |
| `GET /compositions/usable?family=` | homologada + família + vigente hoje, com o caso de referência e o que está fora de janela |

**Contrato incompleto** devolve `missing` com **todos** os campos pendentes e o motivo
(`required`, `too_long`, `invalid_value`, `unit_not_homologado`) — não só o primeiro.

**Vigência em data civil de America/Sao_Paulo.** Em UTC cru, às 21h de Brasília uma versão
que vence hoje já apareceria vencida, e uma que vence amanhã ficaria de fora hoje à noite.

## Provas autenticadas no backend real

| Prova | Resultado |
|---|---|
| Homologar `COMP-TESTE-01 v1` | **200** — fixture `FIXTURE-SINTETICA-T2.3` |
| `GET /usable` depois | count **1**, versão utilizável |
| Homologar de novo | **400** "Esta versao ja esta homologada" |
| `?family=poliureia` | count **0** |
| `?family=geotecnia` | count **1** |
| Comercial | **403** (prova unitária) |
| Tela `/biblioteca` | renderiza; `COMP-TESTE-01` marcada **UTILIZÁVEL** |

**426/426** testes, `tsc` limpo, build OK, lint 0 erros. QA do Skip PASS.

## Correção mínima de 02/12 — o que caiu

A primeira versão exigia `reference_case_id` apontando para `budget_reference_cases`. Esse é o
caso de referência do **modelo de orçamento** (T2.18/T2.19), não da composição: artefato de
outra entidade, com outro contrato. A guarda estava na dimensão errada e por isso o caminho
feliz nunca fechava — inclusive recusava o próprio teste sintético.

A SPEC é explícita: `homologate` exige "todos os campos, **fixture** e assinatura", e a fixture
é da composição (`fixture_ref`). Exigência removida.

## Emenda aberta (não implementada)

A **fixture estruturada da composição** (`composition_fixtures`) **não existe**. A SPEC-2-002
manda: *"Se o contrato atual exigir caminho técnico inevitável, parar e registrar emenda de
dados antes de implementar."* Registrada aqui; implementar exige SPEC própria.

Hoje `fixture_ref` guarda uma referência textual verificável — o que a tarefa pede — mas não é
um registro estruturado com valores esperados executáveis.

## Referências

- PR #7 e #8 (código), commits `ddb97bc`, `dc0451e`
- Skip 0.0.225 → **0.0.228/`0b5a575`**
- Aprendizado: `AP-2026-12-02-*` (TDZ derruba a árvore; build e QA não provam página viva)
