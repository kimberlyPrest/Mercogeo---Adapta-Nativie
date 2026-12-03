# AP-2026-12-02-2153 — Agregação não soma unidades diferentes e ausência nunca vira zero

- Status: candidato
- Escopo: projeto do cliente
- Task/SPEC: T2.21 / SPEC-2-008 (CA-2-14; UX-F2-008); consequência registrada na T2.22
- Sinal: o mesmo recurso aparece em mais de uma composição da solução. Somar parcelas de unidades diferentes (1,5 kg com 1,5 m) e tratar ausência como zero produzem um total que parece medido e não é — erro silencioso, sem tela vermelha. A task separou por `resource_id` + unidade **com aviso**, tratou ausência como **pendência** e manteve a origem de cada parcela visível. A consequência de desenho apareceu na T2.22: `unidade_divergente` é a única das 8 pendências que **avisa sem bloquear**, porque a consolidação da T2.21 já resolve o caso separando por unidade — bloquear ali puniria o engenheiro por um comportamento tratado.
- Evidência: `05_entregas/fase-2/evidencias/t2-21/ACEITE-T2.21.md` (provas `0.1+0.2 -> 0.3`, `9007199254740993 + 1`, kg vs m separado com aviso, 17 h ÷ (2×8) → 2 pessoas); `ACEITE-T2.22.md` (tabela dos 8 tipos e o `blocks:false` de `unidade_divergente`).
- Regra reutilizável: em total consolidado, agrupar por (recurso **e** unidade), nunca somar unidades distintas, nunca converter por conta própria, e representar ausência como pendência com dono — não como zero. Cada total deve manter a origem por parcela. Pendência cuja causa já é resolvida pela própria consolidação avisa sem bloquear; pendência que o dado não sabe resolver por si bloqueia.
- Quando aplicar: consolidação de quantitativos, custo, horas e equipe; qualquer tela ou rota que exiba total derivado de mais de um item — inclusive a T2.23 (exportação) e a T2.6 (cálculo).
- Quando não aplicar: quando a unidade é única por contrato e validada na gravação (aí a divergência é erro de entrada, não de agregação); e em soma de valores já normalizados por uma regra de conversão homologada e registrada.
- Confiança: alta — decimal exato e separação por unidade provados em teste e na tela; a exceção que não bloqueia está declarada no recibo da T2.22.
- Privacidade: sem segredo, dado pessoal ou conteúdo bruto.
