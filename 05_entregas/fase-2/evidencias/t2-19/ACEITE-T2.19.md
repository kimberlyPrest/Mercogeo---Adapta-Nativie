# ACEITE T2.19 — Caso de referência: conferir o modelo antes de homologar

**Data:** 01/12/2026 · **SPEC:** SPEC-2-007 · **Critérios:** CA-2-13; UX-F2-007
**Prova:** RED/GREEN-P2-007B + UX-007-REF · **Pré-condições:** T2.18 ✔
**Preview:** 0.0.222 (`98333af`) · **Produção:** `d799613` (aguardando `publish`)

---

## O critério

> **CA-2-13:** uma composição só é homologada depois que o servidor executa a fixture assinada na versão exata e o resultado fica dentro da tolerância. A divergência é exibida e auditada.

A task entrega o **caso de referência** e a **conferência**. A homologação em si é a **T2.4**, que depende deste caso (ordem C9 da spec). O caso real assinado é a **T2.28**.

---

## Aceite

**Confirmado pelo champion em 01/12/2026:** *"Conferido, está funcionando."*

Teste na tela `/administracao/modelos-orcamento`, painel de conferência da `geotecnia`.

Pendente apenas a **publicação em produção**, que segue a ordem do projeto (`publish` só depois do aceite).

---

## Entregue

### Coleção de casos de referência (C5)

`budget_reference_cases` — migration **0060**. Aditiva, CRUD direto negado; tudo passa pelas rotas.

| Campo | Papel |
|---|---|
| `model_code` + `model_version` | a **versão exata** do modelo |
| `label` | seleção por rótulo (UX-F2-007) |
| `origem` | `planilha_teste` \| `proposta_real` |
| `fonte` | qual planilha, qual aba |
| `inputs` | dados da visita |
| `expected` | itens esperados, com `tolerancia` por item |
| `status` | `pendente` \| `aprovado` \| `reprovado` |
| `last_run` / `last_run_at` | último resultado, para a tela e o recibo |

**Decisão de desenho:** guarda `model_version` e não uma relation para o registro do modelo. O caso vale para a versão **exata** — o índice único `(code, version)` da 0053 garante que ela não muda por baixo. Uma relation permitiria apontar para uma versão que nunca foi a conferida.

### Caso inicial obrigatório

Migration **0061**. Exatamente o que a spec nomeia:

> planilha de teste de geotecnia, 1.000 m² com 10 cm → **667 furos, 100 m³ de injeção, 667 fechamentos de furo, 1.000 m² de limpeza**

Mais os 4 itens da paridade da T2.18 (kits de nivelamento 17, kits de estaca 1, batidas 441, kits de solução 5). **Tolerância zero em todos** — a T2.18 provou paridade exata contra duas propostas reais sem ajuste manual.

### Rotas

| Rota | Arquivo | Função |
|---|---|---|
| `GET /backend/v1/budget-reference-cases?code=&version=` | `budget_reference_list.js` | lista por modelo/versão |
| `GET /backend/v1/budget-reference-cases/{id}` | `budget_reference_read.js` | caso com esperado e último resultado |
| `POST /backend/v1/budget-reference-cases/{id}/run` | `budget_reference_run.js` | executa na versão exata e compara |

Uma rota por arquivo, tudo inline, zero `require` (regra do runtime do Skip, provada em 01/12/2026). C14 pela matriz `role_permissions`, módulo `modelos`.

### Regra de comparação

- **Decimal escalado em inteiros**, nunca ponto flutuante. Comparar `0.3` com `0.1 + 0.2` em double daria diferença de 5.5e-17 e reprovaria com tolerância zero.
- Tolerância **absoluta** por item; ausente = igualdade exata.
- **Unidade divergente reprova mesmo com número igual** — 100 m³ não é 100 m².
- **Item ausente ou não calculado nunca aprova** — não existe aprovação por omissão.
- Caso sem item esperado **nunca aprova**.
- Se a versão conferida não existir mais: **409**, o caso não roda ("vale para a versão exata").

### Tela

Painel **"Conferência contra a planilha (antes de homologar)"** no editor do modelo, logo acima da prévia:

- seletor de caso por **rótulo**, com o status
- botão "Conferir contra a planilha"
- tabela **esperado × obtido × diferença × tolerância × situação**
- motivo de cada divergência em texto
- aviso de que o resultado fica registrado no caso e na auditoria

A tela **não recalcula nada**: apresenta o veredito do servidor.

---

## Provas

### Caso obrigatório — `geotecnia v2`, preview 0.0.222

```
APROVADO: True | 8 de 8 itens dentro da tolerancia.

item                      planilha      calc      dif  situacao
Furos                          667       667        0  dentro
Injecao                     100.00    100.00        0  dentro
Fechamentos de furo            667       667        0  dentro
Limpeza                    1000.00   1000.00        0  dentro
Kits de nivelamento             17        17        0  dentro
Kits de estaca                   1         1        0  dentro
Batidas                        441       441        0  dentro
Kits de solucao                  5         5        0  dentro
```

### Prova negativa — esperado errado de propósito

Migration **0062** cria o caso; **0063** remove depois da prova. Sem ela, "aprovou" poderia significar "não conferiu nada".

```
APROVADO: False | 1 de 2 dentro, 1 fora.
  Injecao | planilha 98.50 | calc 100.00 | dif 1.50 | fora
   motivo: "Diferenca 1.50 acima da tolerancia 0."
```

### Idempotência

Reexecutar o caso devolve o mesmo veredito (8/8 aprovado).

### Testes

| Arquivo | Testes | O que prova |
|---|---|---|
| `src/lib/referenceCase.test.ts` | 14 | caso obrigatório, tolerância absoluta, unidade divergente, ausente, não calculado, decimal sem float, vírgula pt-BR |
| `src/lib/referenceCaseParity.test.ts` | 7 | **executa o hook de verdade** num app falso e exige o mesmo veredito do cliente |

A paridade importa porque a regra existe duas vezes — e quem decide é a do servidor. Sem o teste, as cópias divergem em silêncio.

| Prova | Resultado |
|---|---|
| Suíte completa | **403/403** testes, 29 arquivos |
| `tsc --noEmit` | limpo |
| QA do Skip | setup / estática / build / integrations **PASS** (`test.ran: false` — plataforma pula a suíte) |
| Rotas | provadas **autenticadas** com token real, não 401 |
| Aceite humano | *"Conferido, está funcionando."* — 01/12/2026 |

---

## O que a task NÃO faz

- **Não homologa.** Os modelos `geotecnia` e `poliureia` seguem em **rascunho**. Homologar é a **T2.4**.
- **Não traz o caso real assinado** — é a **T2.28**.

---

## Referências

- PR #16 (merge `497b766`) — entrega de código
- PR #4 (merge `e4c4585`) — fechamento documental
- Migrations 0060, 0061, 0062, 0063
- Relatório da entrega: `artifacts/mercogeo-t2-19-relatorio.md`
