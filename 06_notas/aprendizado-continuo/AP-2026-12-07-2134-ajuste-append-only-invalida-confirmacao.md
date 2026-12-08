# AP-2026-12-07-2134 — Ajuste de valor é append-only e invalida a confirmação do conteúdo alterado

- Status: candidato
- Escopo: projeto do cliente
- Task/SPEC: T2.8 / SPEC-2-004 (CA-2-06; UX-F2-004)
- Sinal: ajustar um valor calculado pode ser legítimo, mas três exigências da SPEC só fazem sentido juntas: preservar original/novo/motivo/autor/data, criar nova versão em rascunho e **invalidar a aprovação anterior daquele conteúdo**. Sem a terceira, o sistema ficaria "confirmado" no banco com conteúdo já diferente. A solução descartou sobrescrever o resultado: `dimensioning_adjustments` (0076) guarda `original_value` e `new_value` em campos separados, `resultados` continua exatamente o que o motor calculou, e ajustar conteúdo confirmado volta o run para `rascunho`, sobe a versão e um novo aceite com a versão antiga recebe `409 stale_solution`. Valores são gravados como texto decimal, não float, para não reintroduzir o erro de arredondamento que a T2.5 eliminou.
- Evidência: `05_entregas/fase-2/evidencias/t2-8/ACEITE-T2.8.md` — cadeia real: confirmar (v1→v2) → ajustar 1500.00→1550.00 (`rascunho`, v3, `confirmacaoInvalidada: true`) → confirmar com v2 = 409 → confirmar com v3 = 200; recusas `reason_invalid`, `path_invalid`, `value_invalid`, `value_unchanged`, `path_not_found`, `forbidden_role`, `frozen`; preview 0.0.271.
- Regra reutilizável: correção posterior sobre dado já confirmado entra em coleção append-only (original e novo em campos distintos, autor/motivo/data), gera nova versão e invalida a confirmação anterior; quem precisa do valor vigente combina as duas fontes e a tela mostra sempre original ao lado do ajustado.
- Quando aplicar: qualquer retificação de valor/parâmetro que já passou por aceite auditado (dimensionamento, proposta, laudo).
- Quando não aplicar: correção de erro de digitação antes de qualquer confirmação (aí o certo é editar o rascunho, sem gerar histórico de ajuste).
- Confiança: alta — regra central provada em sequência real no backend e na tela, com aceite humano.
- Privacidade: sem segredo, dado pessoal ou conteúdo bruto.
