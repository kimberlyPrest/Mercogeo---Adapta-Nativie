# AP-2026-12-08-1732 — Derivar nova versão não herda a aprovação da anterior

- Status: candidato
- Escopo: projeto do cliente
- Task/SPEC: T2.10 / SPEC-2-004 (CA-2-08; UX-F2-004)
- Sinal: a tentação ao clonar um documento aprovado é copiar o registro inteiro — e os campos de confirmação viajam junto. A versão nova nasceria **aprovada**, e alguém congelaria de novo reaproveitando a assinatura de ontem para um conteúdo que ninguém conferiu hoje. Na T2.10 o clone **não copia** `confirmed_at/by`, `confirm_reason`, `confirm_memory` nem `frozen_*`; `confirm_version` volta a 0; copia só o conteúdo técnico (`solution_items`, `composition_snapshot`). A resposta traz `inheritedApproval: false` para a tela afirmar "esta versão ainda não foi confirmada" sem inferir. As reconfirmações nascem todas `pendente` (custo, documento, premissa, prazo) e o clone fica bloqueado pelo guard da T2.22 (`canConfirm: false`, 1 bloqueante provado). A reconfirmação ganhou regra própria: exige **fonte nova** de 10+ caracteres (`400 source_invalid`) — "eu conferi" não é auditável — e duas coisas não se reconfirmam: item `custo` (fora da Fase 2, visível mas não bloqueante, `409 out_of_phase`) e item `stale` (está errado, corrige-se; aceitar transformaria "está errado" em "está ok", `409 stale_item`).
- Evidência: `05_entregas/fase-2/evidencias/t2-10/ACEITE-T2.10.md` (tabela campo-a-campo, 14/14 provas de clone + 10 de reconfirmar, `cloneSemAprovacao.test.ts` com 12 testes, preview 0.0.296/`e9788ed`).
- Regra reutilizável: ao derivar uma versão nova de um registro aprovado (clonar, duplicar, revisar), copiar apenas o conteúdo e **zerar toda assinatura**: quem/quando/justificativa/memória da confirmação e qualquer marca de congelamento; recomputar as pendências dessa versão e exigir reconfirmação com fonte identificável.
- Quando aplicar: clonar solução, revisar orçamento/proposta, versionar documento que já teve aceite, sempre que existir estado "aprovado" no registro de origem.
- Quando não aplicar: duplicação de rascunho (não há aprovação a perder) e quando a SPEC define explicitamente a nova versão como cópia fiel, inclusive do aceite.
- Confiança: alta — regra é o critério de aceite da task, implementada, provada no servidor e travada por teste que reprova o hook se ele carregar o guard.
- Privacidade: sem segredo, dado pessoal ou conteúdo bruto.
