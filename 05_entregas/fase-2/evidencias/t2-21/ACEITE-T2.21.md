# ACEITE T2.21 — Conferir quantitativos por item e total por recurso

**Data:** 02/12/2026 · **SPEC:** SPEC-2-008 · **Critérios:** CA-2-14; UX-F2-008
**Preview:** 0.0.230 (`85c5048`)

---

## O que a task resolve

O mesmo recurso aparece em mais de uma composição da solução. Sem consolidação, o
engenheiro volta para a planilha para somar — exatamente o que o CA-2-14 quer eliminar.

## Regras implementadas

| Regra | Por quê |
|---|---|
| Soma por `resource_id` + unidade, **decimal exato** | `0.1 + 0.2` em double dá `0.30000000000000004`; a planilha diria `0.30` |
| **Origem por parcela** | todo total aponta item → composição → quantidade × coeficiente → valor |
| Mesmo recurso em **unidades diferentes não soma** | somar 1,5 kg com 1,5 m inventaria um número que não existe (o risco que a SPEC nomeia) |
| Ausência é **pendência**, nunca zero | zero inventaria quantitativo que ninguém mediu |
| Horas por cargo somadas; **equipe = ceil(horas ÷ (prazo × jornada))** | C15; arredondar para baixo falta gente numa obra |
| Sem custo, sem preço, sem BDI | fora do escopo da Fase 2 |

## Aritmética

Inteiro escalado com `BigInt`, nunca float. Provas:

```
0.1 + 0.2                     -> 0.3
9007199254740993 + 1          -> 9007199254740994  (acima do inteiro seguro do JS)
R1 repetido em 2 itens        -> 500 kg, parcelas item1=250, item2=250
mesmo recurso em kg e m       -> separado, com aviso; nunca somado
17 h ÷ (2 dias × 8 h/dia)     -> 2 pessoas (ceil, não 1)
```

## Provas

**Testes:** 22 novos casos · **464/464** na suíte · `tsc` limpo · build OK · lint 0 erros.

**Backend real:** gravação com `quantity: 1000` devolveu `quantity` 1000 e `quantity_unit` `m2`.

**Tela:** painel *Quantitativos por recurso* com colunas Recurso / Total / Unidade / Origem.
Leitura real da tela: `krkue1xg6fiwlfe | 1500 | m2 | item 1 (COMP-TESTE-01): 1000 × 1.5 = 1500`.

QA do Skip PASS (0.0.230/`85c5048`).

## Limite declarado

A quantidade de cada item é **informada** (é o que a composição produz). O cálculo da
fórmula a partir das entradas da ficha é a **T2.6** — esta task não o substitui, e a tela
não finge que calcula.

## Achado registrado (fora do escopo desta task)

`GET /compositions/{id}` e `POST /compositions/simulate`, da **T2.18**, respondem **400** no
preview. Causa: usam `require()` de lib local, que o runtime do Skip recusa — o mesmo
problema que derrubou os hooks da T2.18 em 01/12/2026. O QA da plataforma não detecta.
Não bloqueou a T2.21; precisa de correção própria.

## Referências

- PR #9 (merge `82f9662`), arquivos `dimensioningConsolidation.ts` e `.test.ts`
- `SolutionBuilder.tsx` (campo de quantidade + painel), `dimensioning_solution_save.js`
