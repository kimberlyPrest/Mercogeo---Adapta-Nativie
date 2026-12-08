# AP-2026-12-08-1732 — Registro do que foi aprovado guarda cópia, nunca referência

- Status: candidato
- Escopo: projeto do cliente
- Task/SPEC: T2.9 / SPEC-2-004 (CA-2-07; UX-F2-004)
- Sinal: congelar responde uma pergunta só — "o que estava aprovado no dia da decisão". Se o campo `frozen_snapshot` apontasse para as versões vivas do catálogo, homologar uma v2 no dia seguinte **mudaria o documento já aprovado** e o registro deixaria de ser verdade. Por isso o campo grava o conteúdo inteiro no momento do congelamento: itens, snapshot das composições (inputs, AST, unidade, precisão), memória do cálculo, ajustes com original/novo/motivo/autor/data e quem confirmou. Junto disso, a idempotência é provada por hash do conteúdo: congelar de novo devolve o mesmo `frozen_at` e os mesmos bytes (85bc51fb… === 85bc51fb…); regravar criaria um segundo "momento do congelamento" para o mesmo conteúdo. E não existe descongelar: reabrir apagaria a resposta e o histórico não se recupera — o caminho para mexer é o clone (T2.10).
- Evidência: `05_entregas/fase-2/evidencias/t2-9/ACEITE-T2.9.md` ("`frozen_snapshot` é cópia, não referência", migration 0077, 13/13 provas no servidor real, preview 0.0.282/`a046dbb`).
- Regra reutilizável: todo artefato de aprovação (congelamento, recibo, versão assinada) grava **cópia integral do conteúdo aprovado**, nunca ponteiro para o cadastro vivo; e a operação repetida tem de ser idempotente por hash do conteúdo, sem regravar nem mover a data do registro.
- Quando aplicar: congelar/assinar/emitir recibo de solução, orçamento, proposta ou qualquer documento cuja pergunta futura seja "o que estava aprovado então".
- Quando não aplicar: rascunho de trabalho, que deve refletir o cadastro vivo por definição; e quando a SPEC pede explicitamente leitura da versão corrente e não do histórico.
- Confiança: alta — regra escrita no CA-2-07, implementada e provada por hash idêntico na repetição.
- Privacidade: sem segredo, dado pessoal ou conteúdo bruto.
