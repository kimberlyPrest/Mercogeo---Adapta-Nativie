# AP-2026-12-01-1353 — Migration de seed create-only não corrige dado já semeado

- Status: candidato
- Escopo: projeto do cliente
- Task/SPEC: T2.18 / SPEC-2-007 (fatias 2 e 4)
- Sinal: a migration de seed que só cria o registro quando o `code` ainda não existe (0055, `if (existente) continue`) rodou antes de o conteúdo do seed ganhar dois itens novos (kits de primer normal e metálico). O banco ficou na versão velha e nenhuma execução posterior a atualizou: o arquivo de seed passou a descrever 6 itens enquanto o registro em banco continuava com 4. O defeito não aparece lendo o código nem o arquivo de seed — só conferindo o registro no banco.
- Evidência: Skip 0.0.181 → 0.0.194. A 0055 foi aplicada em 01/12 às 12:32Z deixando os dois modelos em `rascunho` v1; a 0056 (13:28Z) regravou os dois em v2 com o conteúdo atual. Conferência por sonda de leitura no banco: `geotecnia` v2 (6 campos/8 itens) e `poliureia` v2 (4 campos/6 itens). Complemento do mesmo episódio: o runtime de migration não tem `__hooks` nem `require` de arquivo do projeto — 0056/0057 falharam com `ReferenceError: __hooks is not defined` e a árvore de regras teve de ser inlinada na própria migration.
- Regra reutilizável: seed em migration é one-shot. Para corrigir dado já semeado é preciso uma migration corretiva explícita, que preserve o que uma pessoa editou (regravar apenas se o registro ainda for rascunho na versão do seed), e a conferência é sempre feita **no banco** — versão e contagem de itens do registro —, nunca no arquivo de seed.
- Quando aplicar: antes de homologar ou validar qualquer registro semeado (a T2.19 homologa exatamente esses dois modelos) e em toda correção de conteúdo de seed já aplicado.
- Quando não aplicar: coleção que nasce vazia e é preenchida pela tela; migration de schema (não de dado); ou quando o registro em banco já divergiu por edição humana — aí a correção é pela tela, não por migration.
- Confiança: alta — defeito reproduzido no preview, corrigido por migration e conferido no banco depois.
- Privacidade: sem segredo, dado pessoal ou conteúdo bruto.
