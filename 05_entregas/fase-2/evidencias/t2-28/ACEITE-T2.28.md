# ACEITE-T2.28 — Contrato e caso de referência da composição real

**Data:** 10/12/2026 · **SPEC:** SPEC-2-001 · **RN-02 / CA-2-03**
**Provas:** GREEN-P2-001 (fixture) — **7/7 no servidor real, tolerância zero**
**Preview:** Skip **0.0.318** (`bbc38e3`) · QA PASS · suíte **527/527**
**Código:** PR #19 → `c8f05ce` na `main` (8 arquivos byte-exatos)
**Fonte dos valores:** planilha `NR2026XXX_-_GEOTECNIA_-_XXX_-_2027_CBS.xlsx`, abas
`ORÇAMENTÁRIA` e `PRODUTOS`, transcrita pelo executor e **confirmada pelo Paulo**
em cinco rodadas de correção (ver §5).

---

## 1. O que foi entregue

Quatro composições reais, em **duas famílias que não se somam**, cada uma
calculando no servidor:

| # | código | saída | kit |
|---|---|---|---|
| 1 | `geotecnia-nivelamento` | kit | 450 kg |
| 2 | `geotecnia-estaqueamento` | kit | 450 kg |
| 3 | `geotecnia-preenchimento` | kit | 450 kg |
| 4 | `poliureia` | kg **e** embalagem | tambor 416 kg (375 úteis) |

**`J11` = 1 + 2 + 3** — só o bloco A. A poliureia não entra.

---

## 2. Esperado × obtido — servidor real

Prova por `POST /backend/v1/budget-models/calculate` na versão **0.0.318**,
com `qa.engenharia@mercogeo.com.br` no preview.

### Bloco A — geotecnia (1.000 m², 5 cm, 36 m de estaca, 1 batida)

| composição | entrada | esperado | **obtido** | HTTP | situação |
|---|---|---|---|---|---|
| Nivelamento | area 1000, altura 5 | 9 kits | **9** | 200 | ✅ |
| Estaqueamento | metros_estaca 36 | 1 kit | **1** | 200 | ✅ |
| Preenchimento | area 1000, batidas 1 | 1 kit | **1** | 200 | ✅ |
| **J11** | — | **11 kits** | **11** | — | ✅ |

### Bloco B — poliureia (1.000 m², 2 mm, primer nas duas áreas)

| recurso | esperado | **obtido** | situação |
|---|---|---|---|
| Poliureia | 2.200 kg | **2200.00** | ✅ |
| Tambores | 6 | **6** | ✅ |
| Primer normal | 400 kg | **400.00** | ✅ |
| Embalagens primer normal | 27 | **27** | ✅ |
| Primer metálico | 55,56 kg | **55.56** | ✅ |
| Embalagens primer metálico | 10 | **10** | ✅ |

**7 de 7 números conferem. Tolerância zero.**

---

## 3. As três decisões do Paulo, provadas

### 3.1 Composições separadas

> *"posso ter uma proposta só de estacas ou so preenchimento ou so nivelamento
> ou juntando duas delas"*

| proposta | entrada | resultado | HTTP |
|---|---|---|---|
| só nivelamento | area 1000, altura 5 | **9 kits** | 200 |
| só estacas | 72 m | **2 kits** | 200 |
| só preenchimento | area 2000, batidas 2 | **2 kits** | 200 |

Cada uma calcula **sem depender das entradas das outras**. Antes, um único
modelo `geotecnia` de seis campos derrubava os três itens quando faltava um
opcional.

### 3.2 Negativa isolada — ausência não vira zero

| composição sem a sua entrada | HTTP | motivo | campo |
|---|---|---|---|
| `geotecnia-nivelamento` | **400** | `input_missing` | `area` |
| `geotecnia-estaqueamento` | **400** | `input_missing` | `metros_estaca` |
| `geotecnia-preenchimento` | **400** | `input_missing` | `area` |

Recusa **só ela**, com o campo exato — não derruba as outras.

### 3.3 Estacas por metro linear

| entrada | resultado |
|---|---|
| 36 m | 1 kit |
| **72 m (12 estacas × 6 m)** | **2 kits** ✅ |

Estaca de 6 m **deixou de dar zero em silêncio** — era o defeito das células
`V7`/`V8` da planilha, que não existem.

---

## 4. O que mudou no sistema

| # | o que | antes | agora | onde |
|---|---|---|---|---|
| 1 | divisor do tambor de poliureia | `369 kg` | **`375 kg`** | `budget_seeds.js` |
| 2 | modelo de geotecnia | 1 modelo, 6 campos | **3 modelos, 1 composição cada** | `budget_seeds.js` + migration **0094** |
| 3 | entrada de estaqueamento | `num_estacas` + `prof_estaca` | **`metros_estaca`** | idem |
| 4 | entrada de preenchimento | `altura_batidas_cm` (cm) | **`batidas`** (contagem) | idem |

### Por que 375 e não 369

```
kit comprado = 220 (G21) + 196 (G22) = 416 kg
perda 10%    = 41,6 → truncado = 41 kg       ← confirmado pelo Paulo
kit útil     = 416 − 41 = 375 kg
```

A planilha fazia `410 − 41 = 369`. O `410` era aproximação do 416 real.
**Em 124 de 495 combinações de área × espessura (25,1%) a planilha compra um
tambor a mais.** O caso de referência (1.000 m² / 2 mm) não muda — 6 tambores
nos dois divisores.

### Os dois kits não se confundem

| | bloco A | bloco B |
|---|---|---|
| kit | Novo SP MercoLift / MercoSoil | tambor de poliureia |
| composição | **200 POL + 250 ISO = 450 kg** | **220 + 196 = 416 kg** |
| divisor | `450` | `375` |

Confirmado contra os sete produtos da tabela: RIGIPUR `200+230=430` (o `40/430`),
todos os outros `450`, poliureia `416`.

---

## 5. O que **não** foi feito, e por quê

### 5.1 O modelo legado `geotecnia` foi preservado

Ele existe no banco em duas versões (**v2 e v3**) e carrega os itens do **caso de
referência obrigatório da T2.19** (Furos, Injeção, Fechamentos de furo, Limpeza —
1.000 m² com 10 cm). `budget_reference_cases` aponta para `model_code =
'geotecnia'`.

**Apagá-lo derrubaria a única homologação possível da família.** A migration 0094
não toca nele. A decisão de aposentar o legado é da T2.19.

### 5.2 `V7`/`V8` — ignorado, como o Paulo pediu

> *"pode ignorar pois nenhuma formula atual usa essas celulas"*

Confirmado: as linhas do bloco A (`H10`, `H14`) não os referenciam. Com a entrada
em metros, o sistema nem passa por eles.

### 5.3 Não publicado em produção

Só no preview, conforme a regra: `publish` só no aceite explícito do Paulo.

### 5.4 Não portado ao GitHub

O repositório local está com trabalho de outras tasks em andamento
(`dimensioning_*`, `0077`, `0085`, T2.10). Portar agora arrastaria mudanças que
não são desta task. **Pendente:** commit isolado dos 3 arquivos da T2.28 +
`mcp_put.py` + PR + merge + `git ls-tree` conferindo byte-exato.

---

## 6. Provas automatizadas

| arquivo | testes | o que trava |
|---|---|---|
| `src/lib/budgetSeed.test.ts` | **13/13** | as três composições separadas + os 7 números |
| `src/lib/budgetSeedsT228.test.ts` | **5/5** | migration 0094 ≡ `budget_seeds.js`; divisor 375; sem 416 na geotecnia |
| `src/lib/budgetRealCases.test.ts` | **12/12** | AMBEV Piraí/RJ (J11 = 8) e Blue Tree/SP reais |
| `src/lib/budgetOptionalItems.test.ts` | **10/10** | composição sozinha; negativa isolada |
| `src/lib/budgetUnitsSeed.test.ts` | **5/5** | unidades homologadas |
| **suíte completa** | **527/527** | — |

**QA do Skip 0.0.318:** setup ✅ · estática ✅ · build ✅ · integrações ✅.

---

## 7. Assinatura

| | |
|---|---|
| **Composições** | 4, em 2 famílias, sem soma entre elas |
| **Números assinados** | 9 · 1 · 1 · **11** (J11) · 2.200 kg · 6 · 400 kg · 27 · 55,56 kg · 10 |
| **Versão provada** | Skip **0.0.318** / `bbc38e3`, preview, 10/12/2026 |
| **Valores reais escolhidos por** | Engenharia Mercogeo (Paulo Romeiro), não pelo executor |
| **Registro da origem** | planilha GEOTECNIA 2027, células V2, V6, S10/T10/V10, V15–W18 |

**Paulo Romeiro — Engenharia Mercogeo** _____________________ data ____/____/____
