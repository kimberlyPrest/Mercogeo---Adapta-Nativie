# AP-2026-12-07-2134 — Confirmar um resultado calculado exige que o cálculo persista a memória e devolva a versão

- Status: candidato
- Escopo: projeto do cliente
- Task/SPEC: T2.7 / SPEC-2-003 (CA-2-05; UX-F2-003)
- Sinal: a T2.7 não pôde ser entregue como rota isolada. O `POST /dimensioning/calculate` da T2.6 calculava e devolvia o resultado **sem gravá-lo**. Confirmar sem memória persistida só tinha duas saídas, ambas proibidas pela SPEC: recalcular no aceite (o engenheiro confirma um número que ninguém viu, e uma composição alterada no meio muda o resultado por baixo do aceite) ou aceitar sem memória (aprovação implícita do cálculo). A saída usada foi a terceira: o cálculo grava `confirm_memory` no próprio `dimensioning_runs` em rascunho e sobe `confirm_version`; a confirmação congela aquela cópia e exige `expected_version` igual à versão corrente (`409 stale_solution`).
- Evidência: `05_entregas/fase-2/evidencias/t2-7/ACEITE-T2.7.md` — migration `0075_confirmacao_solucao.js`, hook `dimensioning_confirm.js`, alteração do `dimensioning_calculate.js`; cadeia provada no backend 0.0.256 (versão 99 vs 1 → `stale_solution`) e na tela em 0.0.258.
- Regra reutilizável: toda confirmação/assinatura auditada de resultado derivado (cálculo, conferência, homologação) exige duas coisas no cálculo de origem: persistir a memória da execução e devolver uma versão de conteúdo; o aceite compara versão e recusa quando mudou, nunca recalcula nem aprova "o que estiver lá".
- Quando aplicar: rotas de aceite técnico, homologação ou assinatura sobre resultado calculado por fórmula ou motor externo.
- Quando não aplicar: resultado efêmero, sem valor probatório posterior, em que nada é assinado.
- Confiança: alta — causa raiz descrita e prova de sequência completa (calcular → confirmar → confirmar de novo → alterar e tentar confirmar versão antiga).
- Privacidade: sem segredo, dado pessoal ou conteúdo bruto.
