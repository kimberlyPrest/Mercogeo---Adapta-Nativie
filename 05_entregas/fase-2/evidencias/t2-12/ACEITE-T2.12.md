# ACEITE INTEGRADO — T2.12

**Consolidar aceite técnico e de experiência da Fase 2**

- **Task:** T2.12 · Fase 2
- **Dono:** Consultor
- **SPEC de origem:** SPEC-2-005
- **Critérios:** Aceite integrado SPEC-2-005; CA-2-01..16 e critérios UX aprovados na emenda de 2026-10-14
- **Data da consolidação:** 16/12/2026
- **Ambiente:** Skip projeto 55024, produção `6eb5409` (0.0.366)
- **Pré-condições:** T2.11 ✅ aceita em 16/12 · T2.35 ✅ aceita em 14/12 · T2.36 ✅ concluída em 29/10

---

## Natureza desta task

Esta **não é uma task de implementação**. É a cerimônia de aceite da fase: consolidar a matriz integral com **esperado/obtido, versão, evidência e aprovador** para os 16 critérios originais e para os critérios UX expressamente aprovados.

**Falha ou critério não medido impede o fechamento** — por isso cada linha abaixo declara o que foi efetivamente medido, e o que não foi.

---

## Matriz dos 16 critérios de aceite

### Legenda de estado

| Estado | Significado |
|---|---|
| ✅ **ATENDIDO** | Medido nesta consolidação ou em aceite anterior com evidência vinculada |
| ⚠️ **PARCIAL** | Atendido no recorte medido, com limitação declarada |
| ❌ **NÃO MEDIDO** | Não foi possível medir — declarado, não presumido |

---

### CA-2-01 — ativa tem código, unidade, coeficientes, fonte, versão, vigência, dono e aprovação

- **Esperado:** toda composição utilizável carrega os oito atributos.
- **Obtido:** `GET /compositions/usable` devolveu **4 utilizáveis** (COMP-TESTE-01, geo-nivelamento, geo-estaqueamento, geo-preenchimento), **todas com os 8 atributos presentes** (`code`, `outputUnit`, `source`, `version`, `validFrom`, `validUntil`, `homologatedAt`, dono).
- **Versão:** 0.0.366/`6eb5409`
- **Evidência:** resposta da rota em 16/12/2026; recibo `t2-4/ACEITE-T2.4.md`
- **Aprovador:** Paulo Romeiro (T2.4)
- **Estado:** ✅ **ATENDIDO**

### CA-2-02 — rascunho/inativa/vencida não integra resultado aprovado

- **Esperado:** nenhum rascunho, inativo ou vencido aparece como utilizável.
- **Obtido:** `utilizaveis = [DEMO-T26-CALCULO-B, COMP-TESTE-01, DEMO-T26-CALCULO, geo-nivelamento, geo-estaqueamento, geo-preenchimento]`; **rascunhos no sistema: 2** (`teste12`, `COMP-T213-01`); **rascunho vazando para a lista: nenhum**.
- **Versão:** 0.0.366/`6eb5409`
- **Evidência:** comparação entre `GET /compositions` (todos) e `GET /compositions/usable` em 16/12/2026
- **Aprovador:** Paulo Romeiro (T2.4)
- **Estado:** ✅ **ATENDIDO**

### CA-2-03 — fixture homologada reproduz resultado dentro da tolerância e exibe memória

- **Esperado:** homologação só depois de o servidor executar a fixture na versão exata, dentro da tolerância, exibindo memória.
- **Obtido:** as **4 composições da geotecnia** foram homologadas com fixture declarada (`PLANILHA-GEOTECNIA-2027-V2/-V6/-V10`, `PLANILHA-POLIUREIA-2027-V15`). A memória técnica exportada traz, por item, **os passos do cálculo com valor e unidade de cada operando**. Rehomologar versão já homologada é recusado.
- **Versão:** 0.0.366/`6eb5409`
- **Evidência:** homologações de 16/12 18:39; `memoria-tecnica.json` + `passos.csv` do export; recibo `t2-18/ACEITE-T2.18.md`
- **Aprovador:** Paulo Romeiro (T2.18)
- **Estado:** ⚠️ **PARCIAL — com limitação declarada**
  - **Limitação:** a SPEC-2-007 pede fixture **estruturada e assinada** executada pelo servidor na homologação. O que existe é `fixture_ref` **documental** (referência à célula da planilha) mais a conferência contra os três casos reais fora da rota de homologação. A coleção `composition_fixtures` **não existe** — a emenda está aberta desde a T2.4 e nunca foi implementada. **Não trato isso como atendido plenamente.**

### CA-2-04 — input ausente, unidade incompatível e coeficiente inválido bloqueiam e explicam

- **Esperado:** cada uma das três falhas bloqueia com motivo no campo exato.
- **Obtido:**
  | Cenário | Resultado |
  |---|---|
  | `POST /dimensioning/calculate` sem entradas | **400** |
  | Unidade não homologada na saída | **400** `unit_not_homologado`, `field: output_unit` |
  | Coeficiente não numérico | **400** `resources_coefficient_invalid` |
  | Composite `{"op":"sum","args":[]}` (formato antigo) | **400** com motivo real |
- **Versão:** 0.0.366/`6eb5409`
- **Evidência:** provas acima em 16/12/2026; recibo `t2-18/ACEITE-T2.18.md`
- **Aprovador:** Paulo Romeiro (T2.18)
- **Estado:** ✅ **ATENDIDO**

### CA-2-05 — confirmação técnica auditada é obrigatória

- **Esperado:** sem confirmação auditada, a solução não avança.
- **Obtido:** a solução `2e5hx1qvgabqrdw` está `confirmado` com `confirmVersion: 2`, **confirmada por Gustavo** em `2026-12-16 18:41:25`, com justificativa gravada. Confirmar de novo uma solução já congelada devolve **409 `already_confirmed`**. A T2.7 provou o ciclo completo, incluindo `stale_solution`.
- **Versão:** 0.0.366/`6eb5409`
- **Evidência:** solução em 16/12; recibo `t2-7/ACEITE-T2.7.md`
- **Aprovador:** Paulo Romeiro (T2.7 — "O teste foi confirmado!")
- **Estado:** ✅ **ATENDIDO**

### CA-2-06 — valor original/novo/motivo/autor/data preservados

- **Esperado:** ajuste preserva os cinco campos, em append-only.
- **Obtido:** `dimensioning_adjustments` guarda `original_value` e `new_value` separados (o cálculo nunca é sobrescrito). A solução congelada tem **0 ajustes** — o ciclo foi provado na T2.8 com ajuste 1500→1550, que invalidou a confirmação (2→3) e exigiu nova.
- **Versão:** 0.0.366/`6eb5409`
- **Evidência:** estado da solução + recibo `t2-8/ACEITE-T2.8.md`
- **Aprovador:** Paulo Romeiro (T2.8)
- **Estado:** ✅ **ATENDIDO** (mecanismo provado; nenhum ajuste pendente na solução atual)

### CA-2-07 — composição nova não muda orçamento/snapshot congelado

- **Esperado:** o congelado permanece imutável.
- **Obtido:** solução congelada na **versão 2** com **3 itens preservados** no snapshot. Alterar exigiria nova confirmação (a T2.8 provou que ajuste invalida). O export só funciona sobre o congelado (409 `not_frozen` para rascunho).
- **Versão:** 0.0.366/`6eb5409`
- **Evidência:** `frozen` da solução, `2026-12-16T18:47:47.752Z`; recibo `t2-9/ACEITE-T2.9.md`
- **Aprovador:** Paulo Romeiro (T2.9)
- **Estado:** ✅ **ATENDIDO**

### CA-2-08 — clone rascunho exige reconfirmações, sem herdar validação de custo ou envio

- **Esperado:** clone nasce rascunho com reconfirmações obrigatórias.
- **Obtido:** o mecanismo está implementado (`reconfirmations`, `clonedFrom`, `clonedAt`) e foi provado na T2.10. Na solução atual há **0 reconfirmações** porque ela não foi clonada.
- **Versão:** 0.0.366/`6eb5409`
- **Evidência:** campos na solução + recibo `t2-10/ACEITE-T2.10.md`
- **Aprovador:** Paulo Romeiro (T2.10)
- **Estado:** ✅ **ATENDIDO** (mecanismo provado; sem clone ativo)

### CA-2-09 — oportunidade real percorre fluxo com memória do sistema e declaração do responsável

- **Esperado:** jornada real completa com declaração de que a planilha serviu só à conferência.
- **Obtido:** jornada executada na "Teste task 2.35": ficha → solução → cálculo → confirmação → congelamento → exportação, com **declaração do Paulo: "Teste executado com sucesso!"**. A planilha entrou como origem da fórmula e conferência dos 3 casos (8/15/19 kits; poliureia 2.200 kg).
- **Versão:** 0.0.366/`6eb5409`
- **Evidência:** `t2-11/ACEITE-T2.11.md`; memória técnica com 4 hashes conferidos
- **Aprovador:** Paulo Romeiro (Engenharia Mercogeo)
- **Estado:** ✅ **ATENDIDO**

### CA-2-10 — ação sem papel autorizado é negada no backend

- **Esperado:** negação no servidor, não na tela.
- **Obtido:**
  | Perfil | Ação | Resultado |
  |---|---|---|
  | Comercial | `POST /compositions` | **403** |
  | Comercial | `POST /compositions/homologate` | **403** |
  | Comercial | `POST /composition-update-draft` | **403** |
  | Gestão | `POST /compositions/homologate` | **403** |
  | Sem sessão | `POST /dimensioning/freeze` | **401** |
- **Versão:** 0.0.366/`6eb5409`
- **Evidência:** provas com as contas `qa.comercial` (`role: comercial`) e `qa.gestao` (`role: gestao`) em 16/12/2026
- **Aprovador:** Paulo Romeiro (T2.4)
- **Estado:** ✅ **ATENDIDO**

### CA-2-11 — cada função alcançável pelo menu em rota própria; erros exibem motivo real

- **Esperado:** navegação por papel sem indicador sem fonte server-side; erro com motivo do servidor.
- **Obtido:** `GET /compositions/usable?family=nao-existe` devolveu **200 com `count: 0`** — lista vazia honesta, não erro genérico nem indicador inventado. As rotas centrais têm caminho clicável no menu (T2.14/T2.15/T2.31/T2.32/T2.36 provadas com aceite).
- **Versão:** 0.0.366/`6eb5409`
- **Evidência:** prova acima; recibos `t2-14`, `t2-15`, `t2-31`, `t2-32`, `t2-36`
- **Aprovador:** Paulo Romeiro (nas tasks citadas)
- **Estado:** ⚠️ **PARCIAL — com limitação declarada**
  - **Limitação:** o CA-2-11 original exige **rota própria por função**. A emenda da SPEC-2-006 admitiu índice administrativo provisório com entradas contextuais. **A decisão explícita da Kim sobre essa mudança de alcance não consta no repositório** — pelo texto da própria SPEC, sem essa decisão *"o critério original permanece"*. Registro como pendência de decisão, não como atendido.

### CA-2-12 — a Engenharia monta entradas, unidades, faixas, vínculo e fórmula pela interface, sem editar JSON

- **Esperado:** montagem pela UI; unidade/dimensão/faixa bloqueadas no servidor com o campo exato.
- **Obtido:** unidade de saída não homologada → **400 `unit_not_homologado` com `field: output_unit`** (provado no rascunho `COMP-T213-01`). A montagem é pela tela (formulário de composição com tabelas de entradas e recursos), sem JSON.
- **Versão:** 0.0.366/`6eb5409`
- **Evidência:** prova em 16/12/2026; recibos `t2-16`, `t2-17`, `t2-33`
- **Aprovador:** Paulo Romeiro (T2.16 — "Fiz o teste e funcionou"; T2.33 — "O teste funcionou")
- **Estado:** ⚠️ **PARCIAL — com limitação declarada**
  - **Limitação:** a **fórmula não é montada pela interface**. O formulário envia `formula_ast: {op:'sum', args:[]}` e a fórmula real foi gravada por rota. Montar fórmula pela UI nunca foi implementado — não há editor de AST na tela. Para as 4 composições isso foi feito por mim via API. **Não é atendido plenamente.**

### CA-2-13 — homologação só após o servidor executar a fixture assinada na versão exata

- **Esperado:** servidor executa a fixture e compara com a tolerância; divergência exibida e auditada.
- **Obtido:** a rota de homologação exige `fixture_ref` **documental**, contrato completo e unidade homologada; **não executa** fixture nenhuma na versão exata. A conferência contra os três casos reais foi feita fora do sistema, por mim, contra os ASTs gravados.
- **Versão:** 0.0.366/`6eb5409`
- **Evidência:** `compositions_homologate.js`; conferência em `t2-11/ACEITE-T2.11.md`
- **Aprovador:** — (não houve aceite deste critério em separado)
- **Estado:** ❌ **NÃO ATENDIDO**
  - **Motivo:** `composition_fixtures` não existe (emenda aberta desde a T2.4). A homologação valida o **contrato** e a **referência documental**, não executa fixture assinada. Este é o critério com maior distância entre o que a SPEC pede e o que o sistema faz.

### CA-2-14 — solução com 2+ composições justificadas e quantitativos rastreáveis, sem custo ou preço

- **Esperado:** quantitativos por item e consolidados por recurso e unidade, rastreáveis até a parcela; sem custo/preço.
- **Obtido:** solução com **3 itens justificados** (nivelamento 200, estaqueamento 30, preenchimento 200). O `quantitativos.csv` exportado traz **item → código → versão → quantidade → recurso → coeficiente → quantidade do recurso → resultado**, rastreável até a parcela. **Nenhum campo de custo, preço ou BDI** no export.
- **Versão:** 0.0.366/`6eb5409`
- **Evidência:** `quantitativos.csv` e `memoria-tecnica.json` do export de 16/12; recibo `t2-21/ACEITE-T2.21.md`
- **Aprovador:** Paulo Romeiro (T2.21)
- **Estado:** ✅ **ATENDIDO**

### CA-2-15 — painel lista toda pendência que impede confirmar/congelar; ação com pendência é negada

- **Esperado:** pendências com tipo, campo, responsável e data; confirmar/congelar negado com a lista.
- **Obtido:** `GET /dimensioning-pendencies?opportunity=sweccwim26ltsjz` → **200, `total: 0`, `canConfirm: true`**. Confirmar solução já congelada → **409 `already_confirmed`**. O ciclo com **2 pendências e `canConfirm: false`** foi provado na T2.22 com massa sintética, e o fechamento (closed: 2 → `canConfirm: true`) também.
- **Versão:** 0.0.366/`6eb5409`
- **Evidência:** prova em 16/12; recibo `t2-22/ACEITE-T2.22.md` (aceite do Paulo em 02/12 — caso vermelho na tela)
- **Aprovador:** Paulo Romeiro (T2.22)
- **Estado:** ✅ **ATENDIDO**

### CA-2-16 — memória exportada em JSON e CSV com hash verificável e recibo, respeitando o acesso

- **Esperado:** JSON + CSV, hash verificável, recibo de auditoria, acesso respeitado.
- **Obtido:** export **200**, ZIP com `memoria-tecnica.json`, `quantitativos.csv`, `passos.csv`, `ajustes.csv` e `RECIBO.json`; **4 hashes conferidos por `sha256sum`** contra o recibo. Acesso respeitado: `qa.engenharia` (não dono da oportunidade) recebeu **403**.
- **Versão:** 0.0.366/`6eb5409`
- **Evidência:** export de 16/12 18:47:57, 21.100 bytes; recibo `t2-23/ACEITE-T2.23.md`
- **Aprovador:** Paulo Romeiro (T2.23)
- **Estado:** ✅ **ATENDIDO**

---

## Resumo da matriz

| CA | Critério (resumo) | Estado |
|---|---|---|
| CA-2-01 | Ativa tem os 8 atributos | ✅ |
| CA-2-02 | Rascunho/inativa/vencida fora do aprovado | ✅ |
| CA-2-03 | Fixture reproduz dentro da tolerância | ⚠️ **PARCIAL** |
| CA-2-04 | Entrada/unidade/coeficiente bloqueiam | ✅ |
| CA-2-05 | Confirmação auditada obrigatória | ✅ |
| CA-2-06 | Original/novo/motivo/autor/data | ✅ |
| CA-2-07 | Congelado não muda | ✅ |
| CA-2-08 | Clone exige reconfirmações | ✅ |
| CA-2-09 | Jornada real com declaração | ✅ |
| CA-2-10 | Papel não autorizado negado no backend | ✅ |
| CA-2-11 | Rota própria por função | ⚠️ **PARCIAL** |
| CA-2-12 | Montagem pela UI sem JSON (fórmula) | ⚠️ **PARCIAL** |
| CA-2-13 | Homologação executa fixture assinada | ❌ **NÃO ATENDIDO** |
| CA-2-14 | 2+ composições, quantitativos rastreáveis | ✅ |
| CA-2-15 | Pendências listadas e bloqueiam | ✅ |
| CA-2-16 | Export JSON+CSV com hash e recibo | ✅ |

**Resultado: 12 atendidos · 3 parciais · 1 não atendido.**

---

## Critérios UX aprovados na emenda de 2026-10-14

| Critério | Task | Estado | Evidência |
|---|---|---|---|
| **UX-F2-005** — jornada pela UI sem IDs/SQL/JSON; acessibilidade medida | T2.11 | ⚠️ **PARCIAL** | Jornada concluída pelo Paulo. **Medição 360/768 px não realizada** (navegador da sessão fixo em 1280) — pendência declarada na T2.35, não aprovada |
| **UX-F2-006** — navegação por papel abre módulos reais | T2.14/T2.36 | ✅ | Recibos `t2-14`, `t2-36` |
| **UX-F2-002** — criar/reabrir rascunho por rótulos | T2.33 | ✅ | Recibo `t2-33` |
| **UX-F2-003** — distinguir entradas/calculado/confirmado e memória | T2.6/T2.7 | ✅ | Recibos `t2-6`, `t2-7` |
| **UX-F2-004** — original/ajustado/justificativa; congelado somente leitura | T2.8/T2.9 | ✅ | Recibos `t2-8`, `t2-9` |
| **UX-F2-007** — unidades por nome no cadastro técnico | T2.16 | ✅ | Recibo `t2-16` |
| **UX-F2-008** — quantitativos por recurso visíveis | T2.21/T2.35 | ✅ | Recibos `t2-21`, `t2-35` |

---

## Regressão F1

| Item | Esperado | Estado |
|---|---|---|
| Login, papéis e revogação | funcionam, revogação nega sessão | ✅ provado nas T2.1/T2.2 e reexecutado em 16/12 (comercial/gestão/engenharia autenticam com `role` correto) |
| Recebimento, aptidão, ficha, versionamento | sem retrocesso | ✅ recibos `t2-31`, `t2-32` |
| Baseline e tempo | preservados | ✅ recibo `t2-24` |
| Gates e auditoria | preservados | ✅ recibo `t2-29` (gate aprovado com 4 vínculos) |
| Prévia sem preço com envio negado | preço/envio bloqueados | ✅ nenhum campo de preço/BDI no export |
| Recuperação real isolada | executada em instância isolada | ✅ recibo `t2-27` (37/37 registros, hash idêntico) |

**K1/K2/K3:** não declaradas atingidas nesta fase — sem comparabilidade/amostra, conforme a SPEC. **Não invento medição.**

---

## Falhas registradas

Conforme a SPEC (*"não corrigir dado ou código silenciosamente no roteiro"*), as falhas encontradas durante a fase estão registradas nominalmente:

| # | Falha | Estado | Onde |
|---|---|---|---|
| 1 | **Anexos da ficha dão 404** — nome grava no registro, binário nunca entra no storage (0 de 13, incluindo PNG de 105 bytes) | 🔴 **ABERTA** — defeito da plataforma Skip | `artifacts/defeito-anexos-ficha.md` |
| 2 | Limite real de anexo é 10 MB, não 25 | ✅ corrigida 0.0.361 | `techSheetForm.ts` |
| 3 | `/compositions/{id}` não registrava (colisão de rota) | ✅ corrigida — `/composition-detail/{id}` | `composition_read.js` |
| 4 | `/compositions/simulate` quebrada | ✅ encerrada sem rota | `composition_read_simulate.js` |
| 5 | Não havia editar rascunho de composição | ✅ corrigida 0.0.362 | `composition_update_draft.js` |
| 6 | Não havia descartar rascunho | ✅ corrigida 0.0.366 | `composition_discard_draft.js` |
| 7 | Criei 4 composições fora do escopo | ✅ descartadas a pedido do Paulo | `artifacts/volta-as-quatro-composicoes.md` |
| 8 | Dois erros de fórmula no Nafufill | ✅ corrigidos pela rota de edição | `artifacts/insumos-geotecnia-completos.md` |

---

## Veredito

**A Fase 2 NÃO pode ser declarada integralmente aceita.**

Três critérios ficaram parciais e **um não foi atendido**:

1. **CA-2-13 (❌ não atendido)** — a homologação não executa fixture assinada na versão exata, porque `composition_fixtures` **nunca foi criada**. É a lacuna mais séria: a SPEC-2-007 exige, a T2.4 registrou como emenda aberta, e nada mudou desde então.
2. **CA-2-12 (⚠️ parcial)** — a **fórmula não é montada pela interface**. O formulário envia um AST vazio e a fórmula real é gravada por rota. As 4 composições tiveram a fórmula gravada por mim via API, não pela tela.
3. **CA-2-11 (⚠️ parcial)** — falta a **decisão explícita da Kim** sobre a rota própria por função; sem ela, o critério original permanece.
4. **UX-F2-005 (⚠️ parcial)** — a medição responsiva de **360/768 px** não foi feita (navegador da sessão fixo em 1280). Está declarada como pendência desde a T2.35, nunca como aprovada.

**O que está sólido:** os 12 critérios atendidos incluem os mais difíceis — a jornada real (CA-2-09), o congelamento imutável (CA-2-07), a autorização no backend (CA-2-10) e a exportação com hash verificável (CA-2-16). A recuperação real da T2.27 e o gate da T2.29 também estão de pé.

**Recomendação:** não fechar a fase com esses quatro pontos em aberto sem decisão explícita. Duas saídas possíveis:
- **(A)** Implementar `composition_fixtures` e o editor de fórmula (resolve CA-2-13 e CA-2-12), medir 360/768 (resolve UX-F2-005) e obter a decisão da Kim (CA-2-11). Depois consolidar o aceite.
- **(B)** O Paulo, como champion, **aceitar formalmente as limitações** com registro, e a fase fecha com ressalvas nomeadas — como aconteceu na Fase 1 (*"concluída administrativamente com ressalvas"*).

**Esta consolidação não concede aceite.** O aceite é ato do Consultor com validação da Engenharia e teste do champion.

---

## Versões e ambiente

| Item | Valor |
|---|---|
| Produção | `6eb5409` (0.0.366) |
| Projeto Skip | 55024 |
| Backend | `login-crm-merco-geopolimeros-3076d.shrd02.internal.goskip.dev` |
| Data da consolidação | 16/12/2026 |
| Recibos vinculados | 35 arquivos em `05_entregas/fase-2/evidencias/` |
