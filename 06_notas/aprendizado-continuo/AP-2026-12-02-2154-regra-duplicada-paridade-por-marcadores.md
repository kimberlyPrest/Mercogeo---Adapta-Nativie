# AP-2026-12-02-2154 — Regra duplicada (lib testável + inline na rota) precisa de teste de paridade

- Status: candidato
- Escopo: projeto do cliente
- Task/SPEC: T2.22 / SPEC-2-008 (CA-2-15); recorrência de T2.5 e T2.18
- Sinal: o runtime do Skip recusa `require` de arquivo local e recusa declaração no topo do hook, então a regra precisa existir **inline** na rota para valer em produção e numa **lib** para o Node poder testá-la. Duas cópias sem trava divergem em silêncio, e quem decide o veredito é a do servidor — o teste da lib passa e a produção recusa. A T2.22 fechou isso com um teste que compara os blocos linha a linha entre marcadores `GUARD-BEGIN`/`GUARD-END` e ainda verifica que a rota não usa `require` nem declara nada antes do `routerAdd()`. O teste pegou um erro real do formatador durante o trabalho. O mesmo defeito de cópia divergente já havia aparecido no motor decimal (T2.5) e no seed de modelos (T2.18).
- Evidência: `05_entregas/fase-2/evidencias/t2-22/ACEITE-T2.22.md` ("A trava contra divergência entre as duas cópias" — `pendingGuardInline.test.ts`, 3 testes); `ACEITE-T2.21.md` (achado herdado: `require` local derrubando `GET /compositions/{id}` e `POST /compositions/simulate` em 400, com QA verde).
- Regra reutilizável: quando a mesma regra existe em lib e inline, marcar os dois blocos com `BEGIN`/`END` e manter um teste que compare o texto linha a linha e reprove `require` ou declaração antes do `routerAdd()` na rota. Testar só a lib nunca prova o que a produção executa.
- Quando aplicar: guard de domínio, motor de cálculo, comparação decimal e validador de contrato que precisam rodar no JSVM do Skip; qualquer par (lib TypeScript + hook) mantido à mão.
- Quando não aplicar: quando a rota importa a lib de fato (runtime que aceita `require` ou bundling no build) — aí há uma cópia só; e quando a regra é gerada a partir de uma fonte única no build.
- Confiança: alta — trava implementada, testada, e o recibo registra que ela pegou um erro real antes do preview.
- Privacidade: sem segredo, dado pessoal ou conteúdo bruto.
