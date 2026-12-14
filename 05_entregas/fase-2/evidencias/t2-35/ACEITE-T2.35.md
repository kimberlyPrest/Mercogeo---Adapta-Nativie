# ACEITE-T2.35 — Validar jornada sintética e acessibilidade antes do caso real

- **Task:** T2.35 (SPEC-2-005; UX-F2-005) · **Prova:** UX-005-SINT / UX-005-REG
- **Champion/validador:** Paulo Romeiro
- **Data do aceite:** 2026-12-14
- **Versões Skip:** 0.0.319 → 0.0.330 (implementação, preview) · **0.0.330/`57341c2` publicada em produção em 14/12/2026 15:53 UTC** · 0.0.336/`6f9837a` em 16:10 UTC (limpeza, sem mudança de comportamento)
- **Pré-condições:** T2.10 (08/12) · T2.23 (08/12) · T2.28 (10/12) · T2.22 (02/12)
- **Repo de código:** `GustavoMerco/login-crm-merco-geopolimeros-e0irmoika`, PRs #21 (`8a5176a`), #22 (`de94bb0`), #23 (`3685ca2`), #24 (`b1d3c60`)

## Objetivo da task

Validar a jornada completa **com dados e papéis sintéticos**, antes de arriscar o caso real da
T2.11: um champion/engenharia percorre o roteiro **sem IDs fornecidos pelo executor** e **sem o
mediador ensinar o caminho**. Protótipo ou documento não conta como software validado.

## Os 9 cenários — todos executados

| ID | Cenário | Quem executou | Resultado |
|---|---|---|---|
| SINT-01 | Criar demanda e chegar à oportunidade | Paulo, na tela | ✅ |
| SINT-02 | Preencher ficha técnica e ver erro real | Paulo, na tela | ✅ |
| SINT-03 | Biblioteca: criar versão nova de item já homologado (**Revisar**) | Paulo, na tela | ✅ |
| SINT-04 | Caso de referência e **homologar modelo** | Paulo, na tela | ✅ |
| SINT-05 | Consolidação por recurso (duas composições, mesmo recurso) | Paulo + prova técnica | ✅ |
| SINT-06 | Painel de pendências e guard | Técnico (API + tela) | ✅ |
| SINT-07 | Ajuste em valor confirmado invalida a confirmação | Técnico | ✅ |
| SINT-08 | Congelar → exportar → clonar | Técnico | ✅ |
| SINT-09 | Cada papel entra e vê o que lhe cabe | Paulo, na tela | ✅ |

**Aceites explícitos do champion, em ordem:** SINT-05 (08:22) → SINT-01/02 (08:28) → SINT-03
(10:13) → SINT-04 e SINT-09 (11:26) → **todos os 9** e autorização de publicação (11:26–12:00).

## Defeitos reais encontrados e corrigidos nesta task

Esta task **não foi um teste de fachada**: ela encontrou e fechou defeitos que o QA automático
deixava passar.

1. **Painel de consolidação nunca renderizava** (`SolutionBuilder.tsx`). Duas causas somadas:
   `consolidar(itens as never[], snapshot)` quando a assinatura desde a T2.21 é `consolidar({items})`
   — o `throw` caía em `catch(_){return null}` e o `as never[]` **desligava o TypeScript exatamente
   na linha errada**; e o render lia `consolidacao.units`/`.warnings`/`r.label` quando o tipo tem
   `resources`/`divergent`/`resource_id`. **Lição: `catch` que devolve `null` sem registrar nada
   esconde defeito de contrato.**
2. **A tela mandava "use Revisar" e o caminho não existia.** `reviseComposition` estava escrito no
   serviço, nenhum componente chamava. Implementado botão **Revisar** nas versões homologadas →
   abre formulário preenchido, item travado, salva via `/revise`, versão nova nasce **rascunho** e
   a anterior segue homologada.
3. **A rota de homologar MODELO não existia** — só a conferência (T2.19). Criada em
   `budget_models_homologate.js`; sem caso de referência da **versão exata** a homologação é negada
   (`reference_case_absent`).
4. **`homologateComposition` pedia 2 argumentos** quando o servidor deixou de exigir
   `reference_case_id` em 02/12 — homologar estava quebrado.
5. **ID cru exposto no rótulo** do seletor de catálogo (`fj0hmn9fbezs116`); agora `nome · família · tipo · status`.
6. **Recurso inexistente na massa**: as demos usavam `R-AREIA`, que não existe em `catalog_items`
   (migration 0096 aponta para o item real `fj0hmn9fbezs116`).
7. **Contas por papel ausentes**: sem elas o SINT-09 não tinha como ser executado por pessoa
   (migrations 0097/0098; `qa.comercial` já existia desde a 0045).

## Prova da consolidação (SINT-05)

A massa foi construída para que um defeito que lesse só uma parcela fosse **distinguível**:
duas composições, **mesmo recurso** `R-AREIA`, coeficientes **diferentes** de propósito.

```
COMP A: 1000 m² × 1,5  = 1500 kg
COMP B: 1000 m² × 2,25 = 2250 kg
TOTAL :                  3750 kg   (uma linha, R-AREIA)
```

Confirmado na tela do champion em 14/12 08:22, com as duas parcelas visíveis.

## Acessibilidade

Medição feita **no Chrome** (o navegador `lightpanda` não carrega CSS e devolve números falsos — os
"botões de 20 px" e o "foco invisível" de um levantamento anterior eram **artefato** dele; o
`outline:none` do `main.css` é substituído por `box-shadow` 2px+4px em `*:focus-visible`).

Corrigidos para ≥44 px: "Atualizar" (era **18 px** — único defeito real de alvo), "Tentar de novo",
"Remover item" (32×32), "Reconfirmar este item" (36), tema Claro/Escuro/Sistema (32), "Encerrar
sessão" (40).

**Referência:** WCAG 2.2 AA (2.5.8) exige **24 px**; 44 px é o nível AAA.

Em **1280 px**: sem rolagem horizontal, **0** inputs sem rótulo, todos os alvos ≥44 px, foco visível.

## Lacuna declarada (NÃO aprovada)

**A medição em 360 px e 768 px e a medição de contraste NÃO foram feitas.** O navegador da sessão
roda em 1280 px fixo e não redimensiona. Elas ficam registradas como **pendência**, não como
aprovação — a diferença importa, porque a task exige medir, e medir não é estimar.

**Consequência:** a T2.35 fecha com essa ressalva explícita. Se a T2.12 (aceite da fase) exigir a
medição responsiva, ela precisa ser executada antes — em um dispositivo real ou numa sessão com
viewport configurável.

## Verificação automática

- **`tsc --noEmit`: 0 erros** (eram 11 no início da limpeza de 14/12 — cinco causas reais: `version`
  ausente no tipo `CalculoResposta` — que o servidor sempre mandou —, `order` inexistente em
  `ItemEmMontagem`, `output_unit` em camelCase, import de `./pocketbase` (módulo inexistente) e
  `FreezePanel.itens` como `number`).
- **Vitest: 527/527 em 39 arquivos.**
- **QA Skip 0.0.330 e 0.0.336:** setup, estática, build e integrações **PASS**.

## Achado de plataforma registrado (14/12)

O nome do arquivo de hook muda o comportamento do runtime **nos dois sentidos**, e o QA não pega:

- `budget_models_homologate.js` (nome longo, repete o prefixo da rota) → **a rota registra** (400
  `model_id_required` no pod).
- `budget_homologate.js` (nome curto, conforme a regra de 01/12) → QA **verde** e **404 no pod**.

A regra do guarda `budgetOptionalItems.test.ts` **não é universal**; a exceção ficou registrada com
nome e data. **Consequência prática: provar a rota por POST depois de renomear hook, nunca confiar
só no QA.**

## Itens que NÃO fazem parte desta task

- **T2.11** (jornada com oportunidade real) segue bloqueada pela T2.29, de dono Mercogeo.
- **`composition_fixtures`** não existe — emenda aberta da T2.4.

## Aceite

O champion executou pessoalmente 6 dos 9 cenários e aceitou os 3 técnicos após prova apresentada.
Autorizou a publicação em produção, executada em 14/12/2026 15:53 UTC (**0.0.330/`57341c2`**), e
confirmou o painel do dashboard funcionando antes da publicação.

**Ressalva registrada:** medição responsiva (360/768) e contraste pendentes, conforme a seção
"Lacuna declarada".
