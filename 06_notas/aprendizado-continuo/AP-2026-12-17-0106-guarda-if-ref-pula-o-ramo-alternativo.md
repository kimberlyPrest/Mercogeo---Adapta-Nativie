# AP-2026-12-17-0106 — Guarda `if (ref)` sobre vínculo com duas fontes pula a verificação inteira

- Status: candidato
- Escopo: projeto do cliente
- Task/SPEC: T2.29 — SPEC-2-001 (RN-22, CA-1-13); hook `readiness_proofs.js` do gate de prontidão
- Sinal: depois de corrigir os três defeitos do gate, ele continuava `invalidado` com o parecer correto gravado. A causa: `const ref = current.getString('baseline_id')` vinha **vazio** quando a prova era o parecer — que vive em `baseline_parecer_id` — e o `if (ref) { ...verificação... }` **pulava a verificação por completo**, sem erro e sem log. O gate se declarava inválido sem nem tentar ler a alternativa. Corrigido resolvendo o ref (baseline **ou** parecer) **antes** da guarda, 0.0.339/`e720289`. Nada disso apareceu em QA: setup, estática, build e integrações verdes, porque o código não tem erro de sintaxe nem de tipo — tem um caminho morto.
- Evidência: `05_entregas/fase-2/evidencias/t2-29/ACEITE-T2.29.md` ("O defeito que só a prova no pod encontrou", com o trecho de código); `changelog.md` 2026-12-16 ("guarda por `if (ref)` esconde o ramo alternativo"); gate reaprovado com `baseline_id` = parecer `w23aja6goi896gi` e `recovery_evidence_ref` = `e7qj7n8vd6kj8ts`.
- Regra reutilizável: quando um vínculo tem duas fontes possíveis (A **ou** B), resolver a fonte efetiva para uma variável única **antes** da guarda e guardar sobre o resultado já resolvido (`if (!baselineRef && !parecerRef) recusar`). Verificação dentro de `if (ref)` é falha silenciosa: o caso alternativo deixa de ser verificado e o veredito negativo parece legítimo.
- Quando aplicar: validação de gate, aprovação, permissão ou vínculo que aceite mais de uma prova/origem; revisão de código em que a checagem aparece dentro de um `if` sobre campo opcional.
- Quando não aplicar: caminho único em que a ausência do ref é, ela mesma, a recusa explícita e testada (com motivo devolvido ao usuário, não pulo silencioso).
- Confiança: alta — defeito reproduzido no pod, corrigido e provado com o gate aprovado pelos quatro vínculos reais.
- Privacidade: sem segredo, dado pessoal ou conteúdo bruto.
