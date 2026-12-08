# AP-2026-12-08-1732 — "Qual é a versão vigente" precisa de uma regra só em todas as rotas

- Status: candidato
- Escopo: projeto do cliente
- Task/SPEC: T2.9 / SPEC-2-004 (CA-2-07; UX-F2-004)
- Sinal: cada rota do módulo escolhia o run da oportunidade com um critério diferente — leitura ordenava por `-updated` preferindo rascunho, congelamento por `-created` preferindo confirmado. Com 6 runs na mesma oportunidade a tela mostrou "versão 2" e o servidor respondeu "a atual é 12", sem caminho de saída: recalcular subia a versão e confirmar criava mais confusão. **O defeito foi achado pelo teste do champion, não pelas minhas provas**, porque cada passo das provas recalculava na mesma requisição e nunca conferia `runCount`. Corrigido com uma regra única em `dimensioning_solution_read.js`, `dimensioning_freeze.js` e `dimensioning_confirm.js`: a solução vigente é a **mais recente por `created`, sem preferência por status**.
- Evidência: `05_entregas/fase-2/evidencias/t2-9/ACEITE-T2.9.md`, seção "O defeito que o Paulo encontrou no teste"; preview 0.0.282/`a046dbb`.
- Regra reutilizável: quando várias rotas respondem sobre "o registro/versão atual" de uma entidade que acumula linhas, extrair a **seleção** para uma regra única e explícita (campo de ordenação + desempate + o que ignora) e conferir também o **estado acumulado** (`count`) na prova — prova que recria o estado a cada passo esconde divergência entre o que a tela lê e o que a ação escreve.
- Quando aplicar: coleções append-only ou versões múltiplas por entidade (runs, ajustes, versões de composição, recibos) quando leitura, ação e validação consultam a mesma entidade por rotas distintas.
- Quando não aplicar: entidade com registro único por chave, onde não há seleção a fazer; e quando a SPEC exige consultar uma versão nomeada pelo cliente, em vez da vigente.
- Confiança: alta — causa raiz confirmada no teste humano e correção aplicada nas três rotas na mesma entrega.
- Privacidade: sem segredo, dado pessoal ou conteúdo bruto.
