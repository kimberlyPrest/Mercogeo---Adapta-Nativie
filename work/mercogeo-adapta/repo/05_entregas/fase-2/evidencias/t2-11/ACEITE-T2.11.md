# ACEITE — T2.11

**Demonstrar a jornada com oportunidade real autorizada**

- **Task:** T2.11 · Fase 2
- **Dono:** Engenharia Mercogeo
- **SPEC de origem:** SPEC-2-005
- **Critérios:** CA-2-09; UX-F2-005
- **Data do aceite:** 16/12/2026
- **Aceite declarado por:** Paulo Romeiro (Engenharia Mercogeo) — *"Teste executado com sucesso!"*
- **Ambiente:** Skip projeto 55024, produção `6eb5409` (0.0.366)
- **Cenário:** GREEN-P2-005 + GREEN-P2-003B (fixture real assinada) + UX-005-REAL

---

## O que a task pede

Com o gate e as homologações reais atuais, o responsável percorre **ficha → solução → revisão com memória do sistema**; declara a planilha **apenas como conferência**; e **registra falhas sem corrigi-las silenciosamente**.

---

## Jornada executada

### 1. Pré-condições satisfeitas

| Pré-condição | Estado |
|---|---|
| T2.10 (clone e reconfirmação) | concluída |
| T2.23 (exportar memória técnica) | concluída |
| T2.28 (composições reais da geotecnia) | concluída — publicada `bbc38e3` |
| T2.29 (gate de prontidão) | concluída — gate APROVADO para geotecnia |
| T2.35 (validação sintética) | concluída — 9/9 cenários |

### 2. Composições reais homologadas

Quatro composições derivadas da planilha da orçamentária, todas **homologadas pela Engenharia** em 16/12/2026 18:39:

| Composição | Saída | Entradas | Célula | ID | Homologada |
|---|---|---|---|---|---|
| `geo-nivelamento` | kits (`1`) | área, altura | V2 | `juytlre66my7yp3` | 18:39:22 |
| `geo-estaqueamento` | kits (`1`) | metros de estaca | V6 | `v2idzydrhmgjp2q` | 18:39:15 |
| `geo-preenchimento` | kits (`1`) | área de batidas, altura | S10/T10/V10 | `nvdz05dwnevehbd` | 18:39 |
| `poliureia-aplicacao` | kg | área, espessura | V15 | `a8ko1wsqbvz1zi3` | 18:39 |

### 3. Solução montada e confirmada

Oportunidade `sweccwim26ltsjz` — **"Teste task 2.35"**, família `geotecnia`.

Solução `2e5hx1qvgabqrdw`, **3 itens**, status **`confirmado`**, `confirmVersion: 2`:

| Ordem | Composição | Quantidade | Justificativa |
|---|---|---|---|
| 1 | geo-nivelamento v1 | 200 | Aprovada e homologada |
| 2 | geo-estaqueamento v1 | 30 | aprovada e homologada |
| 3 | geo-preenchimento v1 | 200 | Aprovada e homologada |

Confirmado por **Gustavo** em `2026-12-16 18:41:25`.

### 4. Versão congelada

`POST /backend/v1/dimensioning/freeze` → **200**

- `version: 2`
- `frozenAt: 2026-12-16T18:47:47.752Z`
- `reason`: "Solucao com as 4 composicoes da geotecnia homologadas, validada pelo Paulo em 16/12/2026 (teste executado com sucesso)."
- Snapshot completo com os 3 itens

### 5. Memória técnica exportada

`GET /backend/v1/dimensioning/export?opportunity=sweccwim26ltsjz` → **200**, `application/zip`, **21.100 bytes**, 5 arquivos:

| Arquivo | Bytes | sha256 (conferido com `sha256sum`) |
|---|---|---|
| `memoria-tecnica.json` | 16.586 | `fdcb85bc48efff5332cc03fcce75f0606073f196940c82a5ce50c1f1b11ade04` ✅ |
| `quantitativos.csv` | 465 | `eac846efd2147f604f28756bbc4c066237939d4cfbe56d7eb5a682750646858e` ✅ |
| `passos.csv` | 2.154 | `2dce1496dce77fb6aee09904060fe325939354b3b282a59d9a47b7092236ee44` ✅ |
| `ajustes.csv` | 118 | `e69b9abdc2580e2367f0dc8dca355c17d2a0c78406e51e16d271603daac9ce69` ✅ |
| `RECIBO.json` | 1.237 | (contém os hashes acima) |

`status: congelado` · `pendenciasNoCongelamento: []` (nenhuma pendência).

O `RECIBO.json` registra: versão congelada 2, cliente "Teste task 2.35", local São Paulo/SP, família geotecnia, `confirmadoPor: Gustavo`, congelado em 18:47:47, exportado em 18:47:57.

### 6. A planilha como conferência

A planilha **não** foi fonte do cálculo em tempo de execução. Ela foi a **origem da fórmula** — cada composição declara a célula exata (`V2`, `V6`, `S10/T10/V10`, `V15`) e a fixture `PLANILHA-GEOTECNIA-2027-*`.

A conferência contra os três casos reais, com os ASTs **como gravados no sistema**:

| Caso | Nivelamento | Estaqueamento | Preenchimento | Soma | Planilha (J11) |
|---|---|---|---|---|---|
| NR2026110 AMBEV Piraí-RJ | 2 | 3 | 3 | **8** | **8** ✅ |
| NR2026112 HAVAN Pinhais-SC | 11 | 0 | 4 | **15** | **15** ✅ |
| NR2026113 HAVAN S.J.Campos-SP | 2 | 1 | 16 | **19** | **19** ✅ |

Poliureia: 1.000 m² × 2 mm → **2.200,00 kg** ✅

---

## Falhas registradas, não corrigidas silenciosamente

Conforme o critério da task, estas falhas foram **encontradas durante a jornada, registradas e declaradas** — não varridas para debaixo do tapete:

| # | Falha | Estado | Onde |
|---|---|---|---|
| 1 | **Anexos da ficha técnica dão 404** — o nome grava no registro, o binário nunca entra no storage do Skip (0 de 13 fichas, incluindo PNG de 105 bytes). Reproduzido por API e por tela, no preview e no interno. | 🔴 **ABERTA** — defeito da plataforma | `artifacts/defeito-anexos-ficha.md` |
| 2 | **Limite de anexo é 10 MB, não 25** — o proxy devolve 413 (página HTML) acima de ~10 MB, enquanto a tela prometia 25 MB. | ✅ **CORRIGIDA** 0.0.361 — a tela recusa antes do envio | `techSheetForm.ts` |
| 3 | `GET /compositions/{id}` não registrava (404 silencioso por colisão de rota no mesmo nível de `usable`/`homologate`/`revise`) | ✅ **CORRIGIDA** — caminho literal próprio `/composition-detail/{id}` | `composition_read.js` |
| 4 | `POST /compositions/simulate` quebrada (`require` no runtime do Skip) | ✅ **ENCERRADA** sem rota — nenhuma tela usava | `composition_read_simulate.js` |
| 5 | **Não havia como editar uma composição em rascunho** — corrigir um coeficiente de consumo exigia apagar e recriar | ✅ **CORRIGIDA** 0.0.362 — `POST /composition-update-draft` + botão Editar | `composition_update_draft.js` |
| 6 | **Não havia como descartar um rascunho** — a coleção não tem `deleteRule` e apagar exige superusuário | ✅ **CORRIGIDA** 0.0.366 — `POST /composition-discard-draft` com travas | `composition_discard_draft.js` |
| 7 | **Durante a execução, criei 4 composições que não estavam no escopo** ("composições de execução") para pendurar insumos por m² | ✅ **DESCARTADAS** a pedido do Paulo em 16/12 — as 4 originais permanecem | `artifacts/volta-as-quatro-composicoes.md` |
| 8 | **Dois erros de fórmula no Nafufill** durante o cadastro dos insumos: (a) usei altura de batidas como espessura em mm (903 kg em vez de 90); (b) coeficiente duplicado, porque a saída já é em kg (121,93 em vez de 67,74) | ✅ **CORRIGIDOS** pela própria rota de edição; resultado final bate com a planilha nos 3 casos | `artifacts/insumos-geotecnia-completos.md` |

**Declaração:** a falha **#1** continua aberta e é **defeito da plataforma Skip**, não do produto. Não impede a jornada — a ficha é preenchida e salva; o anexo é que não persiste. As falhas #5, #6 e #7 foram **deficiências minhas** encontradas no caminho; ficaram corrigidas e documentadas.

---

## Versões publicadas durante a jornada

| Versão | Hash | O que |
|---|---|---|
| 0.0.360 | `863a757` | `/composition-detail/{id}` funcionando |
| 0.0.361 | `4a9a2e0` | simulate encerrada + limite real de anexo (10 MB) |
| 0.0.362 | `5312d8b` | rota de edição do rascunho (consumo editável) |
| 0.0.363 | `da81f5f` | correção do Nafufill (entrada espessura_mm) |
| 0.0.364 | `5eaadaf` | coeficiente do Nafufill (saída já em kg) |
| 0.0.365 | `4b1ab4a` | botão Editar + painel de edição na Biblioteca |
| **0.0.366** | **`6eb5409`** | **rota de descarte do rascunho · produção atual** |

Todos com QA verde (setup, análise estática, build, integrações).

---

## Veredito

**CA-2-09 (jornada com oportunidade real):** ✅ **ATENDIDO**
O responsável percorreu a jornada com oportunidade real, composições reais homologadas, solução montada, cálculo executado pelo sistema, confirmação registrada e versão congelada com memória técnica exportada e hashes conferidos.

**UX-F2-005 (planilha como conferência):** ✅ **ATENDIDO**
A planilha entrou como origem da fórmula (célula declarada) e como conferência dos três casos — não como fonte do cálculo em tempo de execução.

**Registro de falhas sem correção silenciosa:** ✅ **ATENDIDO**
Oito falhas registradas nominalmente, com estado e localização. Uma permanece aberta e está declarada como tal.

**Aceite do validador:** ✅ **REGISTRADO** — Paulo Romeiro, "Teste executado com sucesso!", 16/12/2026.

---

## Evidências

- Solução congelada: `2e5hx1qvgabqrdw`, versão 2, `2026-12-16T18:47:47.752Z`
- Memória técnica: 5 arquivos, hashes conferidos por `sha256sum`
- Recibo da exportação com `versaoCongelada: 2` e `pendenciasNoCongelamento: []`
- Confirmação: Gustavo, `2026-12-16 18:41:25`, `confirmVersion: 2`
- Produção: `6eb5409` (0.0.366)
