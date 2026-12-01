# ACEITE T2.18 — Modelo de orçamento da família

**Data:** 01/12/2026 · **SPEC:** SPEC-2-007 · **Critérios:** CA-2-12; UX-F2-007
**Prova:** RED/GREEN-P2-007A + UX-007-FORM · **Pré-condições:** T2.5 ✔ · T2.17 ✔

---

## Entregue em três fatias

### Fatia 1 — Motor compartilhado + rotas (base técnica)
- `pocketbase/hooks/lib/decimal_engine.js` (C3): motor da T2.5 extraído; `dimensioning_selftest.js` caiu de 918 → 40 linhas carregando com `require`
- Extensões C15: `roundUp`/`roundDown`, `sqrt` (bissecção decimal, sem ponto flutuante), `max`/`min`, `if(cond,então,senão)` com `gt`/`gte`/`lt`/`lte`
- `POST /compositions/simulate` (C4) — sem gravar; `GET /compositions/{id}` (D-T2.33)
- 409 amigável `catalog_item_already_composed` (pendência da T2.17 fechada)
- `pocketbase/hooks/lib/permissions.js` (C14)
- **PR #2 → `c7e9583`** · 272/272 testes

### Fatia 2 — Modelo de orçamento da família (produto)
- Coleção `budget_models` (migration **0053**, aditiva, CRUD direto negado)
- Compiladores espelhados blocos → AST: `src/lib/budgetBlocks.ts` (cliente) e `pocketbase/hooks/lib/budget_rule.js` (servidor)
- 4 rotas `/backend/v1/budget-models*` com C14 (módulo `modelos`)
- Editor em `/administracao/modelos-orcamento` (C8), com prévia que calcula sem gravar
- Modelos `geotecnia` e `poliureia` derivados da **planilha real** (migration **0055**), como rascunho
- **PR #3 → `49a94c4`** e **PR #4 → `1d61bdc`**

### Fatia 3 — Negativas e fechamento
- `dimensaoDe()`: dimensão derivada do **código** da unidade (C7), não do texto exibido — `m2`→area, `kg/m2`→massa/area, `cm`→comprimento, `1`→adimensional
- `checkUnitsHomologadas()`: unidade precisa existir **e** estar homologada (regra da T2.16); dimensão do cadastro precisa bater com o código
- `checkRanges()`: obrigatório ausente, valor não numérico, abaixo do mínimo, acima do máximo
- Todas com **motivo real e campo exato** (CA-2-12), ligadas nas rotas de gravação e de cálculo
- **PR #5 → `2e41e2a`** (paridade real) e **PR #6** (fatia 3)

---

## Provas

| Prova | Resultado |
|---|---|
| Suíte completa | **325/325** testes, 20 arquivos |
| `tsc` | limpo |
| Paridade geotecnia (Ambev Piraí/RJ) | kits 2/3/3, batidas 64, **total 8 = J11** |
| Paridade poliureia (Blue Tree/SP) | 328,35 kg, 1 kit, primer 79,6 kg / 6 kits |
| Caso de referência T2.19 | 1.000 m² com 10 cm → **667 / 100 / 667 / 1.000** |
| Negativas | 14 casos (unidade não homologada, dimensão, faixa, ausência, código) |

---

## Achados que mudaram o desenho

1. **O motor não converte unidade implícita.** Conversão cm→m entra como literal `m/cm`; `sqrt(area_m2)` devolve `m`; contas da planilha que não rastreiam unidade exigem literal `1/cm` explícito.
2. **`MAX_INPUT_DECIMALS = 12` vs. Excel com 13 casas.** **Decisão do Paulo (01/12/2026): manter 12.** Importador futuro terá de arredondar a entrada.
3. **Faltavam os itens de *kits* de primer** (W16/W17) — descobertos pela proposta Blue Tree, não pela planilha em branco.
4. **Propostas reais sem ajuste manual** (Paulo, 01/12/2026): a paridade pode usar **tolerância zero** nesses casos.

---

## Limites declarados

- **Homologação não foi feita.** Os modelos estão em `rascunho`. Homologar é da **T2.19**, que compara esperado × obtido com tolerância declarada e emite recibo próprio.
- **Custo e preço ficaram fora.** A planilha é o orçamento geral (BDI, impostos, split payment, mão de obra, EPIs); a T2.18 é **quantidade por item**. Só as fórmulas de quantidade da aba ORÇAMENTÁRIA foram usadas.
- **Importador de planilha não existe.** O modelo é montado pela tela; ler o `.xlsx` direto é trabalho futuro.

---

## Pendente para o fechamento

1. **Deploy no preview** e teste humano do Paulo (pedido ao Merco IA)
2. **`publish` em produção** só depois do aceite
3. **Abrir a T2.19** — caso de referência por versão do modelo, tolerância, recibo
