# ACEITE T2.7 — Revisar e confirmar tecnicamente a versão calculada

**Data:** 04/12/2026 · **SPEC:** SPEC-2-003 · **Critérios:** CA-2-05; UX-F2-003
**Preview:** 0.0.258 (`f162730`) · **Suite:** 496/496 · `tsc --noEmit` limpo

---

## O que a task resolve

A SPEC-2-003 diz: **"confirmação técnica auditada é obrigatória"**. Confirmar é o
ato do Engenheiro que **assume** o cálculo. Não é "salvar", não é "aprovar
automaticamente" e não pode ser implícito.

A task também exige duas negativas que não são óbvias:

- **pendência aberta** nega a confirmação (CA-2-15, o guard da T2.22);
- **alteração concorrente** nega a confirmação e orienta revisão.

E uma restrição de perfil: **Comercial não confirma**.

## O bloqueio encontrado antes de publicar

`POST /dimensioning/calculate` (T2.6) **calculava e devolvia o resultado, sem
persistir a memória**. Para a T2.7 isso é fatal: ela confirma **o que o
engenheiro viu calculado**.

Sem a memória gravada, sobravam duas saídas — e as duas são ruins:

1. **Recalcular no aceite** → o engenheiro confirma um número que ninguém
   conferiu, e uma composição alterada no meio do caminho muda o resultado por
   baixo do aceite.
2. **Aceitar sem memória** → aprovação implícita do cálculo, exatamente o que a
   SPEC proíbe.

**A saída correta foi a terceira:** o cálculo grava `confirm_memory` no mesmo
`dimensioning_runs` em rascunho e **sobe `confirm_version`**. A confirmação
congela aquela cópia. É o mesmo princípio que a T2.20 já aplica ao gravar
`composition_snapshot` em vez de só o id.

Consequência de escopo: **a T2.7 não era uma rota isolada** — exigiu alterar o
hook da T2.6, que carrega o motor decimal minificado. Feito e provado antes de
publicar qualquer coisa.

## Ordem das recusas (não é arbitrária)

| # | Recusa | Status | Por que nesta posição |
|---|---|---|---|
| 1 | perfil ≠ Engenharia/Admin | `403 forbidden_role` | antes de revelar qualquer coisa sobre o dado |
| 2 | formato / justificativa fora de 20–2000 | `400` | não consulta o banco |
| 3 | `expected_version` ≠ versão corrente | `409 stale_solution` | **o coração do REG-P2-003** |
| 4 | pendência aberta | `409 pendencies_block` | CA-2-15 |
| 5 | já confirmado / sem rascunho | `409 already_confirmed` · `409 no_draft` | estado |

A recusa **3** é o que impede confirmar aquilo que ninguém viu. Entre abrir a
tela e clicar, alguém pode ter trocado um item — e confirmar um resultado
invisível é pior do que recusar.

## Prova no backend real (0.0.256)

Cadeia completa, executada em sequência:

| Cenário | Esperado | Obtido |
|---|---|---|
| Calcular `area=1000` | 200 com resultado **e versão** | **200** · `version: 1`, memória persistida |
| Confirmar sem token | 401 | **401** |
| Justificativa curta | 400 | **400** `justification_invalid` |
| Sem `expected_version` | 400 | **400** `expected_version_required` |
| Versão errada (99 vs 1) | 409 | **409** `stale_solution` — "você viu a versão 99, a atual é 1" |
| **Caminho feliz** | 200 `confirmado` | **200** `confirmed: true`, `version: 2` |
| Reconfirmar | 409 | **409** `no_draft` |

## Prova NA TELA (0.0.258)

Painel **"Confirmar tecnicamente"** logo abaixo da memória do cálculo, com a
versão ao lado do título e campo de justificativa com contador ao vivo.

| Ação | Obtido |
|---|---|
| Calcular | painel aparece com "versão 1" |
| Justificativa curta | botão **desabilitado** ("0 de 20–2000 caracteres") |
| 81 caracteres | botão **habilita** |
| Confirmar | **"Solução confirmada tecnicamente."** e `status: confirmado` no banco (`vfb25zbff94kpgw`) |
| Confirmar de novo | recusa `no_draft` |
| Solução alterada entre calcular e confirmar | **`stale_solution` na tela**: "A solução mudou desde que você abriu a tela (você viu a versão 1, a atual é 2). Revise antes de confirmar." |

### Um defeito de feedback que só a tela mostrou

Na primeira versão (0.0.257), ao confirmar, o painel-filho mostrava o sucesso e o
pai — ao receber o callback — **desmontava o painel**, apagando o aviso. O banco
gravava `confirmado` corretamente; o usuário via a tela voltar ao início, **sem
prova nenhuma de que a ação funcionou**.

Corrigido na **0.0.258**: o estado de confirmação subiu para o pai e o aviso
sobrevive à desmontagem do painel.

**Nenhum teste automatizado pegaria isso** — o dado estava certo; a tela é que
não contava. É o segundo defeito desta família em dois dias (o primeiro foi a
unidade adimensional `1` grudada no número na T2.6).

## O que foi entregue

- `pocketbase/migrations/0075_confirmacao_solucao.js` — `confirmed_at`, `confirmed_by`, `confirm_reason`, `confirm_version`, `confirm_memory` (aditiva e idempotente)
- `pocketbase/hooks/dimensioning_confirm.js` — `POST /backend/v1/dimensioning/confirm`, 5 recusas ordenadas + auditoria
- `pocketbase/hooks/dimensioning_calculate.js` — passou a **persistir a memória** e devolver `version`
- `src/services/dimensioningConfirm.ts` — transporte
- `src/components/dimensioning/ConfirmPanel.tsx` — painel com justificativa e erro por motivo
- Painel ligado no `CalculatePanel`, abaixo da memória

## ACEITE HUMANO — 04/12/2026

**Paulo Romeiro (champion) aprovou a task em 04/12/2026.** Testou com a própria
conta no preview e confirmou:

> "O teste foi confirmado! E realmente apareceu a solução confirmada tecnicamente."

Estado no momento do aceite: preview **0.0.258/`f162730`**, QA PASS, **496/496**
testes, `tsc --noEmit` limpo, código na `main` (PR #18 → `b1e69f3`).

## O que segue aberto (não bloqueia a T2.7)

1. **T2.8/T2.9** — reconfirmação e congelamento. O campo `confirm_version` já
   nasce pronto para servir de versão congelada.
2. **Nova versão corrigida da `COMP-TESTE-01`** (pendência de cadastro da T2.6).
3. `GET /compositions/{id}`, `POST /compositions/simulate` e
   `GET /dimensioning/selftest` seguem em 400 por `require` local — herdado.
