# AP-2026-12-16-0115 — Registro de teste homologado esconde o dado real quando o índice mostra um só

- Status: candidato
- Escopo: projeto do cliente
- Task/SPEC: T2.24 / T2.25 — SPEC-2-001 (RN-01/RN-21)
- Sinal: `pilot_param_status` indexa os parâmetros por **tipo + família** (`sla::geotecnia`) e aplica a prioridade `homologado > bloqueado > rascunho`. Efeito: **só um SLA por família aparece na tela**. Um registro de massa de teste de 03/10 (`3piqhvf3i0nhl72`, valor **10**, fonte *"prova T2.2 sintetica"*) estava **homologado** e vencia a prioridade, então o SLA real da geotecnia (**3 dias**, `8d70w94qyjfztsu`, criado em 14/12) **nunca aparecia**. A tela mostrava "10 dias" como se fosse o prazo de negócio da família — informação falsa sobre um compromisso comercial, e nenhuma tela de erro.
- Evidência: `05_entregas/fase-2/evidencias/t2-25/ACEITE-T2.25.md` ("O defeito que apareceu no caminho"), migration **0100** (remove do `pilot_params` o registro de teste e o de mobilização adiado pelo Paulo em 15/12), `changelog.md` 2026-12-15; conferido em produção após o publish de `efe66fe`.
- Regra reutilizável: quando uma projeção escolhe **um registro por chave** (prioridade ou `-updated`), qualquer linha de **massa de teste** com status alto sequestra a exibição do dado real, porque a chave não distingue teste de decisão. Índice de parâmetro de negócio exige (a) marcador explícito de origem/massa de teste fora da ordenação ou (b) índice único por chave, e (c) conferência de que o valor exibido é o **da fonte real** — na homologação, apagar/arquivar o resíduo de teste faz parte da entrega, não é limpeza opcional.
- Quando aplicar: todo parâmetro/vigência indexado por tipo+escopo (SLA, prazo, tolerância, faixa), todo `ORDER BY … LIMIT 1` sobre tabela que recebeu massa de QA, e toda tela que mostra "o valor atual" de um compromisso de negócio.
- Quando não aplicar: histórico append-only que lista todos os registros (não escolhe um) — ali o registro de teste aparece e é identificável, sem esconder nada; e coleção de prova cujo nome/origem já entra no filtro da consulta.
- Confiança: alta — o valor errado esteve na tela e foi provado contra o banco; o SLA real só passou a aparecer depois da remoção do resíduo pela 0100.
- Privacidade: sem segredo, dado pessoal ou conteúdo bruto.
