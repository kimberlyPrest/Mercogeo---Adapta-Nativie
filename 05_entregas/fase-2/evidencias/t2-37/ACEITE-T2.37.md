# ACEITE-T2.37 — Reativar unidade inativa com auditoria

- **Task:** T2.37 (SPEC-2-007; CA-2-12; UX-F2-007) · **Prova:** RED/GREEN-P2-007C
- **Champion/validador:** Paulo Romeiro
- **Data do aceite:** 2026-11-30
- **Versões Skip:** 0.0.158/`d799613` (implementação, preview) → mesma versão publicada em produção em 30/11/2026 16:50 UTC
- **Pré-condições:** T2.16 concluída (27/10) · **Decisão:** D-T2.16 (Kim, 09/11/2026, opção a — reativação com auditoria)
- **Repo de código:** `GustavoMerco/login-crm-merco-geopolimeros-e0irmoika`, branch `t2-37-reactivar-unidade`, PR #1, merge commit `7bfa78c`

## O que foi entregue

- **Rota nova `POST /backend/v1/units/reactivate`** (`pocketbase/hooks/units_reactivate.js`):
  transição única `inativo → homologado`; papel Engenharia/Admin (**403 para Comercial**);
  `id` (15 chars `[a-z0-9]`) e `reason` obrigatórios (≤1000); rejeições `unit_id_required`,
  `reason_required`, `unit_not_found`, `unit_not_inactive`; auditoria `unit_reactivated` com
  `{code, reason, reactivatedAt}` em transação; **C14**: confere a matriz `role_permissions`
  (módulo `unidades`, `can_edit`) além do papel.
- **Validação pura** `src/lib/unitLifecycle.ts` — espelha o hook no campo, com **10 provas**
  (`unitLifecycle.test.ts`): motivo ausente, motivo > 1000, id inválido, foco no primeiro erro,
  ids estáveis, transição só a partir de `inativo`.
- **Serviço** `reactivateUnit(id, reason)` em `src/services/units.ts`.
- **UI `/unidades`:** botão **Reativar** visível só em unidade `inativo`; diálogo com justificativa
  (mesmo padrão do de inativação); erro exibido com o motivo real do servidor; campos preservados
  quando a API nega.

## O que NÃO mudou (exigência da D-T2.16)

- `homologate` continua exigindo `rascunho` (`unit_not_draft`) — não há caminho paralelo sem motivo auditado.
- Nenhuma migration, nenhuma coleção de composição, nenhum índice: **o código permanece único e as versões homologadas não mudam**.

## Verificação automática

- **Vitest local: 256/256 em 14 arquivos** (10 novos da T2.37 + 2 da regressão T2.13 restaurada).
- `npm run build` ✓ · `tsc --noEmit` 0 erros · `lint` 0 erros (4 warnings pré-existentes) · `node --check` do hook OK.
- **QA Skip 0.0.158:** setup **PASS** · estática **PASS** · build **PASS** · integrações **PASS**; suíte do projeto pulada pela plataforma (`ran:false`).

## Teste humano (30/11/2026)

- **Resultado:** aprovado pelo champion — "O teste funcionou".
- Botão **Reativar** presente na unidade inativa (`m2`) no preview 0.0.158, exatamente o caso que
  havia travado o teste da T2.17 (código queimado permanente). Reativação com motivo concluída,
  unidade de volta a **HOMOLOGADO**.

## Achado de processo registrado (sincronia GitHub ⇄ Skip)

Durante o aceite ficou demonstrado que o repositório do GitHub e o projeto Skip **não compartilham
história de commits** (GitHub `b369b77`/0.0.155 vs Skip 0.0.157–0.0.158), embora o **conteúdo seja
equivalente** arquivo a arquivo. O `.skip.config.json` do GitHub estava congelado em refs de 09/11 e
induzia a erro de diagnóstico. Corrigido em 30/11 (`9970592`). Regra adotada: **Skip é a fonte da
verdade de deploy; o GitHub é o espelho revisável.** Procedimento completo em
`06_notas/debug/PROVA-T2.37.md` e em `STATUS.md`.

## Pendências pós-aceite (não reabrem a task)

1. `catalog_item_already_composed` (409 amigável da T2.17) segue pendente — entra na fatia 1 da T2.18.
2. Acompanhar a sincronia GitHub ⇄ Skip a cada deploy (registrar os refs no `.skip.config.json`).
