# AP-2026-12-02-0153 — Conferência sem prova negativa pode "aprovar" sem conferir

- Status: candidato
- Escopo: projeto do cliente
- Task/SPEC: T2.19 / SPEC-2-007 (CA-2-13; UX-F2-007)
- Sinal: a rota de conferência do caso de referência aprovou 8 de 8 com diferença zero; esse mesmo resultado seria exibido por um verificador que não comparasse nada. Uma fixture negativa criada de propósito (esperado `98.50` contra calculado `100.00`) devolveu `aprovado=false`, "1 de 2 dentro, 1 fora", diferença `1.50` acima da tolerância, e foi removida em seguida.
- Evidência: `05_entregas/fase-2/evidencias/t2-19/ACEITE-T2.19.md` (migrations 0062/0063 temporárias, preview 0.0.222/`98333af`; `referenceCaseParity.test.ts` executa o hook real e exige o mesmo veredito); changelog de 2026-12-01 (comentário da T2.19).
- Regra reutilizável: todo verificador entregue com prova positiva precisa também de uma execução negativa temporária que mostre o veredito contrário, removida depois; comparar quantidades com tolerância declarada em inteiros escalados (nunca ponto flutuante) e reprovar unidade divergente mesmo com número igual.
- Quando aplicar: rotas de conferência, homologação e gates com tolerância declarada — sobretudo tolerância zero.
- Quando não aplicar: quando o critério não tem veredito binário (aprova/reprova) a exibir.
- Confiança: alta — prova negativa executada no preview e resultado registrado no recibo.
- Privacidade: sem segredo, dado pessoal ou conteúdo bruto.
