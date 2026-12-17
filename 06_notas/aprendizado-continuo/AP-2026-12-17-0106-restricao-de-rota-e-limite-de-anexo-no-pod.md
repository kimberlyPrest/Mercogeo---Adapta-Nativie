# AP-2026-12-17-0106 — Rota literal ao lado de rota parametrizada dá 404, e o proxy corta anexo bem antes do que a tela promete

- Status: candidato
- Escopo: projeto do cliente
- Task/SPEC: T2.11 — SPEC-2-005 (CA-2-09); rotas `/compositions/*` e formulário de anexo da ficha técnica
- Sinal: duas restrições do pod encontradas durante a jornada real, nenhuma delas detectada pelo QA (setup, estática, build e integrações verdes). (1) **`GET /compositions/{id}` respondia 404** porque `{id}` estava no mesmo nível dos caminhos literais `usable`/`homologate`/`revise`: o roteador do Go trata o literal como ambíguo e não casa a rota — um **caminho literal próprio** (`/composition-detail/{id}`) resolveu, sem mudar o handler. (2) **O limite real de anexo é 10 MB, não 25**: acima de ~10 MB o proxy devolve **413 com página HTML**, não um erro de negócio, e a tela prometia 25 MB — o recado agora é dado antes do envio, no cliente.
- Evidência: `05_entregas/fase-2/evidencias/t2-11/ACEITE-T2.11.md` (falhas #2 e #3, versões 0.0.360/`863a757` e 0.0.361/`4a9a2e0`); `changelog.md` 2026-12-16.
- Regra reutilizável: ao desenhar rota parametrizada no Skip, não deixá-la no mesmo nível de caminhos literais do mesmo recurso — dar à leitura por id um prefixo literal próprio. Para upload, tratar o limite do proxy como contrato: descobrir o teto real por teste no pod (o 413 vem em HTML) e validar no cliente com a folga que o servidor aceita, nunca com o número que a tela promete.
- Quando aplicar: criação de rota `/{id}` convivendo com rotas nomeadas do mesmo recurso; qualquer tela de upload de anexo; diagnóstico de 404 em rota recém-criada com handler correto na árvore.
- Quando não aplicar: rota parametrizada que não divide nível com literais; e 404 de hook não carregado, que é outra família (`AP-2026-12-14-1714-nome-do-hook-decide-rota-e-qa-nao-pega.md`).
- Confiança: alta — os dois comportamentos foram medidos na jornada real, com versão publicada e prova por API e por tela.
- Privacidade: sem segredo, dado pessoal ou conteúdo bruto.
