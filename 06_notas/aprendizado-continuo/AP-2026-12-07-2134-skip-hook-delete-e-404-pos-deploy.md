# AP-2026-12-07-2134 — No Skip, apagar hook exige recriar+reaplicar, e 404 de rota nova é implantação incompleta

- Status: candidato
- Escopo: projeto do cliente
- Task/SPEC: T2.8 / SPEC-2-004 (evidência do ciclo de entrega, não da regra de negócio)
- Sinal: duas restrições de plataforma custaram tempo real na T2.8. (1) `skip_file_delete` de um hook seguido de `apply_changes` falha em **integrations** com "Hook …: file not found on pod", e o erro **persiste** nas tentativas seguintes. (2) A rota recém-criada `dimensioning/adjust` respondeu 404 com o arquivo correto na árvore; a bisecção em cinco versões (mínima, +formato, +acesso/transação, +leitura do run, +escrita em ajustes) mostrou todas 200, e a versão completa passou no deploy seguinte — não era código, era implantação incompleta.
- Evidência: `05_entregas/fase-2/evidencias/t2-8/ACEITE-T2.8.md`, seção "Duas armadilhas de plataforma"; preview 0.0.271/`b5d1f49`.
- Regra reutilizável: (a) para remover um hook, recriar o arquivo com conteúdo inofensivo, aplicar (o pod reconcilia) e só então apagar e aplicar de novo; (b) diante de 404 de rota recém-criada, refazer o `apply_changes` e confirmar com uma sonda isolada antes de suspeitar do código — sonda 200 + rota 404 aponta arquivo/implantação, sonda também falhando aponta runtime.
- Quando aplicar: qualquer remoção de hook no Skip e qualquer 404 recém-introduzido em rota nova.
- Quando não aplicar: 404 de rota que nunca existiu (aí é 404 legítimo) e falhas de QA que já nomeiam arquivo/sintaxe.
- Confiança: alta — os dois sintomas reproduzidos e o contorno validado no mesmo ciclo.
- Privacidade: sem segredo, dado pessoal ou conteúdo bruto.
