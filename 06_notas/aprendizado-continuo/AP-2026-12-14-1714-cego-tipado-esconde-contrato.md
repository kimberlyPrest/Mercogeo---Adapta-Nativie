# AP-2026-12-14-1714 — `catch` que devolve `null` e cast `as never[]` desligam o compilador na linha do defeito

- Status: candidato
- Escopo: projeto do cliente
- Task/SPEC: T2.35 / SPEC-2-005 (UX-F2-005)
- Sinal: o painel "Quantitativos por recurso" **nunca renderizou em nenhuma versão publicada** e os três gates automáticos passavam: `build` verde, `tsc --noEmit` verde e QA do Skip verde. Duas escolhas somadas esconderam um defeito de contrato: (1) a chamada `consolidar(itens as never[], snapshot)` usava uma assinatura que deixou de existir na T2.21 (`consolidar({items})`) — o `throw` caía em `catch(_){return null}` e o painel simplesmente não aparecia, sem log, sem erro na tela; (2) o cast `as never[]` fez o compilador aceitar a chamada errada exatamente na linha errada, e o render lia `consolidacao.units`/`.warnings`/`r.label` quando o tipo tem `resources`/`divergent`/`resource_id`.
- Evidência: `05_entregas/fase-2/evidencias/t2-35/ACEITE-T2.35.md` ("Defeitos reais encontrados e corrigidos", item 1) e `changelog.md` 2026-12-14; correção no PR #21 (`8a5176a`), Skip 0.0.330/`57341c2`; prova na tela do champion (SINT-05, 08:22) com 1500 + 2250 = 3750 kg numa linha só.
- Regra reutilizável: `catch` que devolve valor neutro (`return null`, `return []`) sem registrar nada é proibido em caminho de render de contrato — ou registra a causa, ou deixa subir. Cast para escapar do tipo (`as never[]`, `as any`) numa chamada de função é sinal de contrato errado: corrigir a chamada, nunca calar o compilador. E nenhum dos três gates (build/tsc/QA) prova que o bloco aparece na tela: abrir a tela e conferir o conteúdo renderizado.
- Quando aplicar: qualquer `try/catch` em torno de função de domínio consumida por render; toda vez que um cast aparecer para "fazer compilar" uma chamada; toda entrega de painel/bloco novo ou alterado.
- Quando não aplicar: `catch` que registra a causa e devolve estado explícito de erro (`{error}`/propriedade de falha visível) — esse é tratamento correto; e cast em fronteira de dado externo já validado (ex.: leitura de JSON não tipado) com validação explícita em seguida.
- Confiança: alta — defeito silencioso confirmado por três gates verdes e pela correção seguida de prova em tela, com o valor errado distinguível do certo por construção da massa (coeficientes diferentes).
- Privacidade: sem segredo, dado pessoal ou conteúdo bruto.
