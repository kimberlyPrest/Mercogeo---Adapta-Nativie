# AP-2026-12-02-2152 — A SPEC pode descrever coleção que nenhuma migration criou

- Status: candidato
- Escopo: projeto do cliente
- Task/SPEC: T2.20 / SPEC-2-008 (CA-2-14; UX-F2-008); recorrência em T2.4/T2.19/T2.33
- Sinal: a SPEC-2-003 previa `dimensioning_runs` com `composition_version_ids` em lista, e a coleção **não existia** em nenhuma das 63 migrations aplicadas. Descobrir isso no meio da implementação custa retrabalho; descobrir depois de "pronto" custa entrega falsa. O mesmo padrão apareceu em quatro tasks seguidas: `dimensioning_runs` (T2.20), `composition_fixtures` (T2.4 e T2.20, virou emenda aberta), leitura individual de `composition_versions` (T2.33) e `budget_reference_cases` (T2.19, criada na própria task pela 0060).
- Evidência: `05_entregas/fase-2/evidencias/t2-20/ACEITE-T2.20.md` ("O que não existia" — 63 migrations, migration 0064 aditiva); `ACEITE-T2.4.md` (emenda `composition_fixtures`); `ACEITE-T2.33.md` (DÚVIDA de leitura por ID); changelog de 02/12.
- Regra reutilizável: antes de implementar uma task, inventariar na árvore de migrations e na lista de coleções **cada** entidade e rota que a SPEC nomeia, e declarar o resultado no recibo ("existia" / "criada aditiva na migration NNNN" / "emenda aberta"). Falta de entidade prevista é emenda registrada antes de implementar, nunca improviso no caminho.
- Quando aplicar: toda task cujo contrato assume coleção, campo, rota ou índice "que já existe"; sobretudo quando a SPEC descreve o modelo de dados e a migration correspondente foi escrita por outra pessoa.
- Quando não aplicar: quando a SPEC manda criar a estrutura explicitamente (aí a criação é escopo, não surpresa) e quando a lista de coleções já foi conferida nesta mesma sessão, com o resultado anotado.
- Confiança: alta — o caso da T2.20 é textual ("não existia em nenhuma das 63 migrations aplicadas") e o padrão se repete em quatro tasks com evidência própria.
- Privacidade: sem segredo, dado pessoal ou conteúdo bruto.
