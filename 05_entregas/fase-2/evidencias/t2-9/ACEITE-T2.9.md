# ACEITE T2.9 — Congelar versão reconfirmada sem pendências

**Data:** 08/12/2026 · **SPEC:** SPEC-2-004 · **Critérios:** CA-2-07; UX-F2-004
**Provas:** GREEN-P2-004A / REG-P2-004 + UX-004-CONGELAR
**Preview:** 0.0.282 (`a046dbb`) · QA PASS · `tsc --noEmit` limpo

---

## O que a task resolve

A T2.8 deixou a solução num estado perigoso se nada viesse depois: o engenheiro
pode ajustar, confirmar, ajustar de novo — para sempre. Sem congelar, "confirmado"
seria só o estado de agora, e não haveria resposta para a pergunta que importa
meses depois: **o que estava aprovado no dia em que decidimos?**

Congelar fecha essa porta. Depois dele a solução é memória: não se calcula, não se
ajusta, não se confirma de novo.

## 🔴 Um defeito de raiz tinha de cair primeiro

A rota de pendências lia `run.input_values` para saber quais parâmetros já tinham
sido informados. **Nada no projeto grava esse campo — e ele nem existe na coleção**
(conferido em `skip_cloud_get_collection_details`).

O mapa chegava sempre vazio → todo parâmetro obrigatório virava
`parametro_ausente` → `canConfirm: false` **para sempre** → **congelar seria
impossível**.

A T2.7 não pegou porque o hook de confirmação reimplementa o guard lendo
`confirm_memory`. Duas fontes para a mesma pergunta, e só uma certa.

Provado no servidor real, antes da correção:

```
calcular area=1000  -> 200
pendências depois   -> canConfirm: false
                       "Falta informar area (m2) na composicao DEMO-T26-CALCULO v1."
```

**Correção**: `valuesFromCalculation(memoria)` deriva de
`confirm_memory.resultados[].entradas[].informado`. O valor que vale é o que o
cálculo recebeu — se o motor gravou `area = 1000`, "falta informar área" deixou de
ser verdade naquele instante. `informado === null` fica fora do mapa: ausência não
vira zero.

Depois: **`canConfirm: true`, 0 bloqueantes**.

## `frozen_snapshot` é cópia, não referência

O CA-2-07 diz: *"composição nova não muda orçamento/snapshot congelado"*.

Se o congelado apontasse para as versões vivas do catálogo, homologar uma v2 no dia
seguinte **mudaria o documento** — e o registro do que foi aprovado deixaria de ser
verdade. Por isso o campo grava o conteúdo inteiro no momento do congelamento:

- itens da solução
- snapshot das composições (inputs, AST, unidade, precisão)
- memória do cálculo (entradas, passos, resultados)
- **os ajustes** com original/novo/motivo/autor/data
- a confirmação: quem, quando, justificativa, versão

## A regra de "congelado", e por que não existe descongelar

| | Salvar | Congelar |
|---|---|---|
| Diz | "isto é o que eu quero agora" | "isto é o que **FICOU**" |
| Depois | editável | somente leitura |

Congelar responde uma pergunta só: **o que estava aprovado no dia da decisão.**
Se um congelado pudesse ser reaberto, o documento passaria a mostrar o estado de
hoje — e o histórico não se recupera. Meses depois ninguém distingue "sempre
esteve aqui" de "entrou num descongelamento que ninguém registrou".

A SPEC não desenha unfreeze em lugar nenhum. Desenha **clone**
(`POST /dimensioning/clone`): *"nova versão de resultado preserva anterior"*.
Quem precisa mexer, clona (T2.10). O congelamento anterior continua sendo o que foi
aprovado, e ao lado dele nasce o novo.

Verificado: 9 rotas no módulo, **nenhuma** de descongelar; busca por
`descongel|unfreeze|thaw|unlock` no projeto, zero resultados.

## Migration 0077

`frozen_at` · `frozen_by` · `freeze_reason` (2000) · `frozen_version` ·
`frozen_snapshot` (400 KB). Nada é sobrescrito; tudo soma.

## Rota `POST /backend/v1/dimensioning/freeze`

| # | Verificação | Recusa |
|---|---|---|
| 1 | perfil | **403** `forbidden_role` — só Engenharia/Admin |
| 2 | formato (motivo 20–2000, `expected_version`) | **400** |
| 3 | oportunidade existe | **404** |
| 4 | acesso ao dado (dono/time/prova) | **403** |
| 5 | existe solução | **409** `no_solution` |
| 6 | estado `confirmado` | **409** `not_confirmed` |
| 7 | `confirm_version` == `expected_version` | **409** `stale_solution` |
| 8 | pendências (guard da T2.22) | **409** `pendencies_block` |
| 9 | já congelado nessa versão | **200 idempotente** |

**Por que assinatura antes de pendências**: se a versão é outra, avaliar pendências
de um conteúdo que ninguém viu seria responder a pergunta errada.

## Provas no servidor real — 13/13

```
OK  calcular area=1000 .......................... 200
OK  pendencias canConfirm (era false p/ sempre) .. True, 0 bloqueantes
OK  confirmar ................................... 200
OK  congelar com motivo curto ................... 400 justification_invalid
OK  congelar com versao antiga .................. 409 stale_solution
OK  congelar .................................... 200, readOnly: true, 7 ajustes
OK  congelar de novo ............................ 200 idempotente
OK  o congelado NAO regravou (hash igual) ....... 85bc51fb... === 85bc51fb...
OK  ajustar congelado ........................... 409 frozen
OK  leitura: status congelado ................... congelado
OK  leitura: readOnly true ...................... True
OK  leitura: frozen presente .................... True
OK  sem token ................................... 401
```

O **hash idêntico** no congelamento repetido é a prova da idempotência: regravar
criaria um segundo "momento do congelamento" para o mesmo conteúdo, e a prova
passaria a depender de qual linha alguém leu.

## 🔴 O defeito que o Paulo encontrou no teste

**Primeiro teste dele:**
> "A solucao mudou desde que voce abriu a tela (voce viu a versao 2, a atual e 12)."

Nenhum caminho de saída — recalcular subia a versão, confirmar criava mais confusão.

**Causa**: **cada rota escolhia um run diferente** para a mesma oportunidade.

| Rota | Ordenava por | Preferia |
|---|---|---|
| leitura | `-updated` | rascunho, depois congelado |
| congelamento | `-created` | confirmado/congelado |
| ajuste / cálculo / pendências | `-created` | o primeiro |

A fixture tinha **6 runs** — resíduo das minhas provas automatizadas, que criavam
um run novo a cada rodada. A tela lia um; o congelamento travava por outro.

**Regra única agora, em todas as rotas**: a solução vigente é a **mais recente por
`created`**, sem preferência por status. Um rascunho antigo não pode esconder um
confirmado novo; um congelado antigo não pode esconder o clone que está sendo
montado (T2.10).

Corrigido em `dimensioning_solution_read.js`, `dimensioning_freeze.js` e
`dimensioning_confirm.js`.

**A lição**: minhas provas passavam porque cada passo recalculava na mesma
requisição — o defeito só aparece quando a tela lê num momento e a ação escreve
noutro. E eu nunca conferi `runCount`. Prova que não olha o estado acumulado não
prova o que promete.

## Correções de tela (0.0.275–0.0.282)

1. **"Ajustes preservados: 0"** quando havia 7. A linha agora só aparece quando o
   número é conhecido — mostrar zero quando são sete é pior do que não mostrar.
2. **O painel exigia recalcular** para aparecer, mas recalcular sobe
   `confirm_version` e **invalida a confirmação que se quer congelar** — o caminho
   feliz era impossível. Movido para o `SolutionBuilder`, aparece sobre a versão
   confirmada sem cálculo novo.
3. **Banner somente leitura** com versão e data: "Versão 2, congelada em
   08/12/2026, 10:04:52" — e os painéis de calcular/ajustar/confirmar somem.
4. **Migrations de fixture (0078–0083)**: congelado não se descongela por rota
   (é o contrato), então a fixture volta a `confirmado` por migration — limpando
   `frozen_snapshot`, `frozen_at`, `frozen_by`, `freeze_reason` e
   `frozen_version` **junto**. Run não congelado com documento congelado daria à
   leitura duas fontes para a mesma pergunta.

## Guard em três cópias, com trava

O guard vive em três lugares (lib, rota de pendências, hook de congelamento) porque
o runtime do Skip recusa `require`. `pendingValuesFromCalculation.test.ts` compara
os três e **falha** se divergirem — foi uma divergência de fonte que criou o defeito
de `input_values`.

## O que foi entregue

- `pocketbase/migrations/0077_congelamento_solucao.js`
- `pocketbase/hooks/dimensioning_freeze.js` — `POST /dimensioning/freeze`, 9 recusas + auditoria
- `pocketbase/hooks/dimensioning_solution_read.js` — devolve `frozen`, `readOnly` e a regra única de run
- `pocketbase/hooks/dimensioning_pending.js` — correção da fonte dos parâmetros
- `pocketbase/hooks/dimensioning_confirm.js` — regra única de run
- `src/services/dimensioningFreeze.ts`
- `src/components/dimensioning/FreezePanel.tsx`
- `src/components/dimensioning/SolutionBuilder.tsx` — banner somente leitura + painel
- `src/lib/pendingValuesFromCalculation.test.ts` — trava das três cópias

## ACEITE HUMANO — 08/12/2026

**Paulo Romeiro (champion) aprovou em 08/12/2026**, após testar no preview com a
própria conta:

> "Testei e funcionou"

E perguntou, em seguida: *"e se caso precise descongelar?"* — respondido em
`work/mercogeo-adapta/t29/DESCONGELAR.md`: não existe descongelar por desenho; o
caminho é clonar (T2.10), porque o congelado é a prova do que foi aprovado.

## Pendências que seguem (não bloqueiam)

1. **T2.10 (clonar)** — liberada agora, é o caminho para mexer num congelado.
2. **T2.23 (ensaio/exportação)** — bloqueada por T2.9, agora satisfeita.
3. `COMP-TESTE-01` real não calcula (formula_ast antigo) — pendência de cadastro.
4. `GET /compositions/{id}`, `POST /compositions/simulate` e
   `/dimensioning/selftest` seguem em 400 por `require` local — herdado.
