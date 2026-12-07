# ACEITE T2.8 — Ajustar valor com comparação e nova revisão obrigatória

**Data:** 07/12/2026 · **SPEC:** SPEC-2-004 · **Critérios:** CA-2-06; UX-F2-004
**Preview:** 0.0.271 (`b5d1f49`) · **Suite:** 496/496 · `tsc --noEmit` limpo

---

## O que a task resolve

O engenheiro confere o cálculo e, às vezes, precisa ajustar um número: o
coeficiente da composição não reflete a obra, o fornecedor mudou. Isso é
legítimo — o que não pode é o ajuste **apagar o cálculo original**.

A SPEC-2-004 pede três coisas juntas, e elas só fazem sentido juntas:

- **original/novo/motivo/autor/data preservados** (CA-2-06);
- ajuste cria **nova versão em rascunho**;
- e **invalida a aprovação anterior para aquele conteúdo**.

A terceira é a que dá sentido às outras duas. Sem ela o sistema teria o pior
defeito possível: **"confirmado" no banco enquanto o conteúdo já era outro**.

## Decisão de desenho: append-only, e por quê

`dimensioning_adjustments` (migration **0076**) guarda `original_value` e
`new_value` em campos separados. O campo `resultados` do run continua sendo
exatamente o que o motor calculou.

Se o ajuste substituísse o cálculo, a memória deixaria de contar o que a fórmula
produziu — e a comparação que a task pede desapareceria. Ajuste sobrescrevendo
cálculo é memória que mente.

Consequência prática: quem precisa do valor vigente combina as duas fontes, e a
tela mostra **sempre** o original ao lado do ajustado.

Valores são gravados como **texto decimal**, não float: o motor da T2.5 trabalha
com decimal escalado, e guardar `2.10` como ponto flutuante reintroduziria o erro
de arredondamento que aquela task eliminou.

## A regra central, provada em sequência real

| Passo | Esperado | Obtido |
|---|---|---|
| Confirmar (versão 1) | `confirmado`, versão 2 | **`confirmado`**, `version: 2` |
| Ajustar 1500.00 → 1550.00 | volta a rascunho, versão 3, confirmação invalidada | **`rascunho`**, `version: 3`, `confirmacaoInvalidada: true` |
| Confirmar com a versão 2 (antiga) | 409 | **409 `stale_solution`** — "você viu a versão 2, a atual é 3" |
| Confirmar com a versão 3 (nova) | 200 | **200**, `version: 4` |

Reaproveitar assinatura de conteúdo que mudou é o que a SPEC proíbe. Aqui está
mecanicamente impedido.

## Negativas provadas no backend real

| Cenário | Esperado | Obtido |
|---|---|---|
| Sem token | 401 | **401** |
| Motivo com menos de 10 caracteres | 400 | **400 `reason_invalid`** |
| Caminho fora de `itens[N].resultado` | 400 | **400 `path_invalid`** |
| Valor com vírgula (`15,60`) | 400 | **400 `value_invalid`** |
| Valor igual ao calculado | 400 | **400 `value_unchanged`** |
| Item inexistente (`itens[7]`) | 400 | **400 `path_not_found`** |
| Comercial tentando ajustar | 403 | **403 `forbidden_role`** |
| Versão congelada | 409 | **409 `frozen`** |

O `value_unchanged` não é preciosismo: ajustar para o mesmo número geraria uma
confirmação nova sem nada ter mudado no conteúdo.

## Prova NA TELA (0.0.271)

Painel **"Ajustar este valor"** sob cada resultado, com o valor calculado ao
lado. O botão só habilita com valor diferente, decimal válido e motivo de
10–1000 caracteres.

Fluxo executado: `1000` em `area` → Calcular → `1500.00 m2` → valor ajustado
`1525.00` + motivo de 53 caracteres (botão habilita) → **Registrar ajuste**.

Resultado na tela:

> **Valor ajustado.** DEMO-T26-CALCULO: ~~1500.00~~ **1525.00 m2** — o valor
> calculado foi preservado na memória.

E, quando havia confirmação: *"A confirmação anterior deixou de valer: o conteúdo
mudou. Revise e confirme novamente antes de congelar."*

Print: `artifacts/074dda17-15be-4451-af33-55072f270489.png`

## Duas armadilhas de plataforma (registradas para não repetir)

### 1. Apagar um hook quebra o `apply_changes`

`skip_file_delete` seguido de `apply_changes` falha em **integrations** com
`"Hook ...: file not found on pod"` — e o erro **persiste** nas tentativas
seguintes.

**Como sair**: recriar o arquivo com conteúdo inofensivo, aplicar (o pod
reconcilia), e só então apagar de novo.

### 2. 404 intermitente de rota recém-criada

`dimensioning/adjust` respondeu **404** com o arquivo correto na árvore.
Bisecção em cinco versões — mínima, +formato, +acesso e transação, +leitura do
run, +escrita em ajustes — e **todas responderam 200**; a versão completa passou
no deploy seguinte.

**Não era o código: foi implantação incompleta.** Uma sonda isolada confirmou o
raciocínio: sonda 200 + adjust 404 aponta o arquivo; se a sonda também falhasse,
seria o runtime.

**Regra**: ao ver 404 de rota recém-criada, refazer o `apply_changes` antes de
suspeitar do código.

### Armadilha de migration

Índice em `created` exige `AutodateField` **declarado** — coleção criada por
migration não herda o campo do sistema. Erro real da primeira aplicação:
`no such column: created`.

## O que foi entregue

- `pocketbase/migrations/0076_ajustes_valor.js` — coleção append-only, CRUD direto negado
- `pocketbase/hooks/dimensioning_adjust.js` — `POST /backend/v1/dimensioning/adjust`, 5 recusas ordenadas + auditoria
- `pocketbase/hooks/dimensioning_solution_read.js` — leitura devolve `adjustments` e `confirmVersion`
- `src/services/dimensioningAdjust.ts` — transporte
- `src/components/dimensioning/AdjustPanel.tsx` — painel com comparação original/ajustado
- Painel ligado no `CalculatePanel`, sob cada resultado

## ACEITE HUMANO — 07/12/2026

**Paulo Romeiro (champion) aprovou a task em 07/12/2026**, após testar no preview
com a própria conta:

> "Deu certo o teste."

Estado no momento do aceite: preview **0.0.271/`b5d1f49`**, QA PASS, **496/496**
testes, `tsc --noEmit` limpo.

## O que segue aberto (não bloqueia a T2.8)

1. **T2.9 (congelar)** — o caminho natural: agora que ajustar invalida a
   confirmação, congelar exige confirmação válida e sem pendências.
   `confirm_version` já serve de versão congelada.
2. **T2.10 (clonar)** — depende da T2.9.
3. Nova versão corrigida da `COMP-TESTE-01` (pendência de cadastro da T2.6).
4. `GET /compositions/{id}`, `POST /compositions/simulate` e
   `GET /dimensioning/selftest` seguem em 400 por `require` local — herdado.
