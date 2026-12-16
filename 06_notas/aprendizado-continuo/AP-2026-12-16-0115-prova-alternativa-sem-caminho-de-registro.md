# AP-2026-12-16-0115 — Prova que a SPEC aceita sem caminho de registro é prova inalcançável

- Status: candidato
- Escopo: projeto do cliente
- Task/SPEC: T2.26 — SPEC-2-001 (RN-22)
- Sinal: a RN-22 aceita **duas** provas desde a SPEC — baseline congelado **ou** parecer de limitação. O gate de prontidão só conhecia `baseline_snapshots`: quem entregasse o parecer, prova legítima e a única possível no caso real (as 3 `baseline_snapshots` de geotecnia eram de 15/09 com `volume: 0`), **não conseguia aprovar**. A alternativa existia no texto e não existia no sistema — e o defeito só aparece quando a primeira alternativa se torna inviável, isto é, no pior momento.
- Evidência: `05_entregas/fase-2/evidencias/t2-26/ACEITE-T2.26.md` ("O caminho do parecer não existia"); coleção `baseline_pareceres` e rota `POST /dimensioning/readiness/parecer` (migration 0099), parecer com menos de 20 caracteres recusado (400) e baseline + parecer juntos recusado (`baseline_ambiguous`); `changelog.md` 2026-12-15.
- Regra reutilizável: para cada prova que a SPEC aceita em alternativa, o caminho de **registro e de aprovação** de cada alternativa tem de existir e ser exercitado; alternativa aceita só no texto é dívida que vence quando a outra fica impossível. Ao implementar um gate, enumerar as alternativas da SPEC e provar cada uma por execução — inclusive as negativas (prova vazia, prova da família errada, as duas juntas).
- Quando aplicar: gates de prontidão/aceite com critério "A ou B"; qualquer regra de negócio que admita prova substituta (parecer, justificativa, exceção assinada); revisão de SPEC em que uma alternativa nunca foi implementada nem testada.
- Quando não aplicar: alternativa explicitamente fora de escopo, registrada como tal na SPEC e no recibo — aí não é prova aceita, é decisão de escopo.
- Confiança: alta — o caminho foi construído e provado nas quatro negativas no pod antes do aceite.
- Privacidade: sem segredo, dado pessoal ou conteúdo bruto.
