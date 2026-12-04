# AP-2026-12-04-1746 — Prova de acesso só vale com conta que NÃO é dona do registro

- Status: candidato
- Escopo: projeto do cliente
- Task/SPEC: T2.6 / SPEC-2-003; complementa AP-2026-12-02-0153-prova-negativa-do-verificador
- Sinal: na T2.6 todos os testes de tela passavam e a tela ainda abria o registro, porque **a conta usada para testar era a dona da fixture**. Testar pelo caminho do dono exercita exatamente o ramo que sempre autoriza: nenhuma das três barreiras de acesso aparecia. O defeito só se revelou quando o dono da fixture passou a ser uma conta separada (migration 0074) e a conta de prova virou **não-dona**. Achado irmão no mesmo episódio: a fixture apontava para o usuário `qa.engenharia` que a **migration 0046 apagou** — registro com dono inexistente, que não reproduz o caso real e esconde a recusa.
- Evidência: `05_entregas/fase-2/evidencias/t2-6/ACEITE-T2.6.md` — "Testar com a conta que sempre funciona é não testar" e a seção "O caminho até o aceite: três barreiras" (0046, 0052, 0074), preview 0.0.255/`061a607`.
- Regra reutilizável: prova de autorização/visibilidade precisa de duas execuções com contas diferentes — uma **sem** privilégio sobre o registro (não-dona e fora do time) e uma autorizada. A fixture tem de ter dono distinto e existente; conta de prova que também é dona invalida o teste, mesmo com tudo verde.
- Quando aplicar: prova de tela ou de rota em que o resultado dependa de responsável, dono, vínculo de equipe ou permissão de módulo; preparação de fixture para aceite.
- Quando não aplicar: prova do caminho feliz do próprio dono (ali a conta dona é o caso legítimo) e dados abertos a qualquer autenticado, em que não há ramo privilegiado a isolar.
- Confiança: alta — o contraste dona/não-dona foi o que fez o defeito aparecer, e o aceite foi repetido com a conta não-dona.
- Privacidade: sem segredo, dado pessoal ou conteúdo bruto.
