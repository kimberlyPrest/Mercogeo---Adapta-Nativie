# AP-2026-12-02-0153 — Regra server-side de rejeição precisa mostrar na tela o conjunto aceito

- Status: candidato
- Escopo: projeto do cliente
- Task/SPEC: T2.17 / SPEC-2-007 (CA-2-12; UX-F2-007)
- Sinal: duas das quatro rodadas de teste da T2.17 falharam por percepção, não por regra: o servidor rejeitava corretamente (unidade não homologada; item de catálogo já composto), mas a tela não exibia quais códigos eram aceitos nem avisava que o seletor de parâmetros só carrega com `?oportunidade=` — o champion testou dado inválido e a entrega pareceu quebrada.
- Evidência: `05_entregas/fase-2/evidencias/t2-17/ACEITE-T2.17.md` — rodada 1 (0.0.138: entrada manual + aviso honesto quando não há contexto) e rodada 2 (0.0.139: dica "Homologadas: …" sob o campo de unidade; 153/153 no Vitest).
- Regra reutilizável: quando o servidor rejeita por regra de domínio, o próprio campo na tela deve dizer o que ele aceita (lista de valores homologados, faixa válida, dependência de contexto) antes do envio; mensagem genérica de unicidade/validação não é apresentação suficiente do motivo de negócio.
- Quando aplicar: campos com regra server-side de domínio (unidade, código único, faixa) e seletores que dependem de query param.
- Quando não aplicar: rejeições de autorização, em que revelar o conjunto aceito seria vazamento; e falhas de rede/500, que pertencem ao estado de erro.
- Confiança: alta — causa raiz confirmada em duas rodadas do teste humano no preview, com correção e reteste.
- Privacidade: sem segredo, dado pessoal ou conteúdo bruto.
