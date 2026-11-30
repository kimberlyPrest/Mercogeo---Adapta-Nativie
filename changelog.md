# Histórico operacional

## 2026-11-30 — T2.37 concluída (reativação de unidade com auditoria) e sincronia GitHub ⇄ Skip

- 2026-11-30 · Paulo Romeiro · **Task T2.37 concluída** após teste humano: "O teste funcionou". O botão **Reativar** apareceu na unidade inativa `m2` — exatamente o caso que travou o teste da T2.17 (código inativado ficava permanentemente indisponível) — e a reativação com justificativa devolveu a unidade para HOMOLOGADO.
- Entrega no repo de código (`GustavoMerco/login-crm-merco-geopolimeros-e0irmoika`, branch `t2-37-reactivar-unidade`, PR #1, merge `7bfa78c`): rota **`POST /backend/v1/units/reactivate`** (transição única `inativo → homologado`, papel Engenharia/Admin, **403 Comercial**, `reason` obrigatória, auditoria `unit_reactivated` em transação, conferência da matriz `role_permissions` — C14); validação pura `src/lib/unitLifecycle.ts` com 10 provas RED/GREEN-P2-007C; serviço `reactivateUnit`; UI `/unidades` com diálogo de justificativa e erro com o motivo real do servidor.
- **Nada de migration e nada em coleção de composição**: o código continua único e as versões homologadas não mudam (exigência da D-T2.16). O `homologate` continua exigindo `rascunho` — não há caminho paralelo sem motivo auditado.
- Verificação: Vitest local **256/256** (14 arquivos), build OK, `tsc` 0 erros, lint 0 erros (4 warnings pré-existentes), `node --check` do hook OK. QA Skip 0.0.158: setup/estática/build/integrações **PASS** (`ran:false`).
- **Regressão T2.13 restaurada**: o `main` do GitHub reprovava 2 testes de `getErrorMessage` porque a correção da Kim existia apenas na branch `ux-crm-propostas`, nunca enviada ao GitHub. Restaurada nesta entrega e, depois, alinhada à versão mais completa que já rodava no Skip.
- **Publicação:** versão **0.0.158/`d799613`** publicada em produção em 30/11/2026 16:50 UTC, após o aceite humano.
- 2026-11-30 · consultoria · **Achado de processo — sincronia GitHub ⇄ Skip.** O repositório do GitHub e o projeto Skip **não compartilham histórico de commits** (GitHub `b369b77`/0.0.155 contra Skip 0.0.157→0.0.158; `f8a4cdc` inexiste no GitHub e `d799613` inexistia lá), embora o **conteúdo seja equivalente arquivo a arquivo**. O `.skip.config.json` do GitHub estava congelado em refs de 09/11 (`eb87fc8`/`095b88a`) e induzia a conclusão errada de que o Skip estava atrasado — buildar o `main` do GitHub por cima teria **retrocedido** o trabalho de 09/11. Corrigido em 30/11 (`9970592`). **Regra adotada: o Skip é a fonte da verdade de deploy; o GitHub é o espelho revisável.** Ciclo: GitHub (branch+PR+merge) → portar para o Skip → `apply_changes` (QA) → teste humano no preview → `publish` só com aceite; registrar os refs no `.skip.config.json` a cada deploy. Armadilha registrada: a escrita de arquivo grande no Skip pode truncar conteúdo em silêncio — sempre reler e comparar antes de aplicar.
- Recibo: `05_entregas/fase-2/evidencias/t2-37/ACEITE-T2.37.md`.

## 2026-11-26 — Correção documental C16 (análise de coerência a pedido do champion)

- 2026-11-26 · Paulo Romeiro (champion) autorizou: "Vamos seguir conforme você orientou". Executada a correção documental antes de qualquer implementação. Nenhuma task de implementação foi iniciada; gate segue fechado.
- **C16 — Critérios de aceite da fase restaurados:** o bloco `## Critérios de aceite` da `04_fase-atual/fase.md` havia sido reescrito no commit `806f874` com texto que não corresponde a nenhuma SPEC (os 16 CA-2-xx divergiam). Restaurados verbatim das SPECs (fonte de verdade pela regra de precedência), com nota de correção no local.
- **Tabela de tasks realinhada às SPECs (refaz a C1):** T2.1, T2.2, T2.3, T2.31, T2.32 e T2.33 voltaram ao nome/dono/SPEC/critérios/pré-condições das SPECs; estados preservados.
- **Status sincronizados nas SPECs:** 11 tasks concluídas (T2.3, T2.5, T2.14, T2.15, T2.16, T2.17, T2.31, T2.32, T2.33, T2.34, T2.36) deixaram de aparecer como "bloqueada" dentro das tabelas das SPECs.
- **Matriz de rastreabilidade regenerada:** 37 linhas (inclui a T2.37, ausente antes), status espelhando a fase; a versão de 20/10 tinha 30/36 linhas "bloqueada".
- **Contagem fixada em 37** em CLAUDE.md ("29 tasks"/"36 registros" corrigidos) e STATUS.md.
- **AP-2026-10-27-1530:** a citação na C1 apontava para uma nota inexistente em `06_notas/aprendizado-continuo/`; substituída pela referência à regra de precedência das SPECs, com nota da correção.
- **Evidência da T2.1:** criada `05_entregas/fase-2/evidencias/t2-1/README.md` apontando para o recibo GREEN-P2-001 (PRONTIDAO-F2.md).
- **handoff-manifest.json regenerado** (sha256 dos 18 arquivos; divergências 0).
- **Achado de código registrado no STATUS:** submódulo `07_codigo` aponta para commit inexistente (`97d9790`); topo do repo de código é v0.0.155; sem commit 0.0.156/0.0.157 nem branch `ux-crm-propostas` no GitHub; `.skip.config.json` registra produção em `095b88a` (v0.0.150). A localização da v0.0.157 é pré-condição da T2.18.
- **Ordem acordada:** T2.37 antes da T2.18; T2.18 com recorte em 3 fatias (aceite por fatia); cobrança das tasks de dono Mercogeo (T2.24–T2.29) em paralelo.

