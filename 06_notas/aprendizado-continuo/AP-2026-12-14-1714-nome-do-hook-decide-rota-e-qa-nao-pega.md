# AP-2026-12-14-1714 — No Skip, o NOME do arquivo de hook decide se a rota existe, e o QA não pega

- Status: candidato
- Escopo: projeto do cliente
- Task/SPEC: T2.35 / SPEC-2-005 (UX-F2-005), rota de homologar modelo
- Sinal: o mesmo código de hook, com dois nomes de arquivo, se comporta de formas opostas no pod: `budget_models_homologate.js` (nome longo, repetindo o prefixo da rota) **registra** a rota — POST devolve 400 `model_id_required`, ou seja, o handler rodou; `budget_homologate.js` (nome curto, conforme a regra deduzida em 01/12) passa no **QA verde** e a rota dá **404 no pod**. Ou seja: a regra de nome curto que valia antes **não é universal**, e o QA do Skip aprova arquivo cujo hook não é carregado.
- Evidência: `05_entregas/fase-2/evidencias/t2-35/ACEITE-T2.35.md`, seção "Achado de plataforma registrado (14/12)"; contraste com `AP-2026-12-07-2134-skip-hook-delete-e-404-pos-deploy.md` (mesma família: 404 de rota nova aponta implantação, não código).
- Regra reutilizável: depois de criar ou RENOMEAR um arquivo de hook no Skip, provar a rota por POST real no pod (401 sem sessão = rota existe; 404 = hook não carregou), antes de qualquer outro teste. QA PASS não é prova de que o hook foi carregado, e regra de nome de arquivo já registrada não vale como universal.
- Quando aplicar: toda criação, renomeação ou remoção de hook `routerAdd` no Skip; qualquer 404 de rota recém-criada mesmo com arquivo correto na árvore.
- Quando não aplicar: rota que nunca existiu (404 legítimo); erro de sintaxe/QA que já nomeia o arquivo; e quando o 404 vem de `viewRule`/`updateRule` negada, que responde 404 por desenho (`AP-2026-10-27-0922-negacao-leitura-404.md`).
- Confiança: alta — comportamento medido nos dois sentidos no mesmo dia, com a rota provada por POST no pod em cada nome.
- Privacidade: sem segredo, dado pessoal ou conteúdo bruto.
