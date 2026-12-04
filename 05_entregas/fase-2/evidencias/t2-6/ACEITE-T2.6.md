# ACEITE T2.6 — Calcular caso homologado mostrando origem de cada valor

**Data:** 04/12/2026 · **SPEC:** SPEC-2-003 · **Critérios:** CA-2-03/04; UX-F2-003
**Preview:** 0.0.255 (`061a607`) · **Suite:** 496/496 · `tsc --noEmit` limpo

---

## O que a task resolve

A SPEC-2-003 pede que o engenheiro calcule pela fórmula homologada e veja
**de onde veio cada número** — entrada, unidade, resultado e a memória das
operações, tudo reproduzível. Sem isso o resultado é uma caixa-preta: o número
aparece e ninguém sabe se veio da fórmula certa, com o valor certo.

E pede ainda que **ausência não vire zero**. Um campo vazio não é "zero
calculado": é dado que falta, e precisa ser dito com o nome do campo.

## A decisão que define o desenho: o servidor calcula, a tela mostra

A aritmética decimal vive no servidor (o motor da T2.5, embutido no hook). A
tela **manda os valores e recebe o resultado com a memória**. Calcular também no
cliente daria dois motores e, portanto, duas respostas possíveis para a mesma
composição — e a memória que aparece na tela deixaria de ser a que o servidor
prova.

`CalculatePanel.tsx` não faz conta. Ele pede, mostra e explica.

## O que a tela entrega

Painel **"Cálculo da solução"** na aba Dimensionamento, entre a solução e os
quantitativos:

| Elemento | Comportamento |
|---|---|
| Campo por entrada | um `input` por entrada do **snapshot** da solução (o contrato que foi escolhido, não o cadastro atual) |
| `*` obrigatório | só quando a entrada é obrigatória no contrato |
| **Calcular** | `POST /backend/v1/dimensioning/calculate` |
| Resultado | valor + unidade em destaque (`1500.00 m2`) |
| **Ver memória (N passos)** | abre a tabela Passo / Operação / Origem / Resultado |
| Rodapé da memória | bruto, precisão, arredondamento, se houve arredondamento intermediário |
| Ausência de fórmula | aviso honesto: "não há o que calcular", sem simular zero |

A memória mostra, em cada passo, o valor e a unidade **de cada operando** com sua
origem — `area = 1000 m2 · 1.5 = 1.5` → `1500 m2`. É a rastreabilidade que o
CA-2-03 exige, na linha.

### Um defeito de leitura que só o print revelou

Na primeira execução a origem lia-se `1.5 = 1.51`. O `1` final era a **unidade
adimensional** colada ao número. O dado estava certo, o cálculo certo, e a tela
mentia na leitura.

Corrigido com `rotuloValor()`: unidade `1` e vazia não são impressas. Vale para a
memória e para o resultado. **Teste automatizado não pega isso** — só olhando a
tela.

## Negativas provadas no backend real

| Cenário | Esperado | Obtido |
|---|---|---|
| `area=1000` na composição de demonstração | 200 com resultado e memória | **200** · `1500.00 m2`, 1 passo |
| Entrada obrigatória ausente | 400 nomeando o campo | **400** `input_missing` · "Informe a entrada area (m2); ausência não vira zero." |
| Valor não numérico | 400 `decimal_invalid` | **400** |
| Versão vencida na hora do cálculo | 409 pelo guard da T2.22 | **409** |
| Sem `opportunity_id` | 400 | **400** |
| Sem token | 401 | **401** |
| Composição sem fórmula no snapshot | 200 com aviso, não zero | **200** + aviso |

`0.1 + 0.2` devolve `0.30` — decimal escalado em inteiros, como a T2.21.

## Prova na tela (0.0.255)

Oportunidade `t4ck3kou974huwc`, aba Dimensionamento:

1. Campo `area (m2) *` aparece — vem do snapshot da solução montada na T2.20.
2. `1000` → **Calcular** → **`1500.00 m2`**.
3. **Ver memória (1 passo)** → `1 | multiplicacao | area = 1000 m2 · 1.5 = 1.5 | 1500 m2`.
4. Rodapé: `Bruto: 1500 · precisão 2 · arredondamento half-up · exato`.

## O caminho até o aceite: três barreiras de acesso

Esta task ficou provada no backend antes de conseguir ser provada na tela. O
motivo não era o cálculo — era **acesso**, e foram três barreiras em série:

1. **Fixture órfã.** A oportunidade sintética apontava `responsible_user_id` para
   o usuário `qa.engenharia`, que a **migration 0046 apagou**. Registro com dono
   inexistente.
2. **Regra da coleção (0052).** Só o responsável ou gestão/aprovador/admin veem o
   registro. O 404 do PocketBase não distingue "não existe" de "não é seu" — e a
   tela traduzia os dois como "não encontrada".
3. **Os hooks repetem a regra em código.** T2.20/T2.21/T2.22/T2.6 reafirmam
   `ehDono || ehTime` dentro do callback e **ignoravam qualquer exceção de RLS**;
   o hook de cálculo ainda exigia permissão do módulo `biblioteca`.

**Lição que ficou registrada:** liberar a `listRule` da coleção não abre nada se
o hook reafirmar a regra. Regra de acesso duplicada precisa ser corrigida nos
dois lugares.

E a lição maior, que custou o dia: **a conta usada para testar era a dona do
registro**, então todo teste passava pelo caminho do dono e nunca exercitava a
regra. Só quando o dono da fixture passou a ser uma conta separada (0074) e
`qa.engenharia` virou **não-dono** o defeito apareceu. Testar com a conta que
sempre funciona é não testar.

### Migrations envolvidas

| Migration | O que fez |
|---|---|
| **0070** | `DEMO-T26-CALCULO` — composição de demonstração com fórmula válida |

`0071`–`0074` são de **acesso para a prova**, não do produto: criaram e depois
removeram a conta de gestão, liberaram a fixture `prova interna` para qualquer
autenticado, e separaram o dono da fixture. O dado de cliente real continua
protegido pela regra da 0052.

## Por que a composição real não serve

`COMP-TESTE-01` é o único registro homologado do ambiente e **não calcula**:

- `formula_ast` no formato antigo (`{"op":"sum","args":[]}`) — o motor da T2.5 lê
  `type`/`operands`;
- `precision` como texto livre (`"2 casas decimais"`) — o contrato exige inteiro.

A rota **diz isso** ao usuário em vez de vazar erro do motor: é a negativa
correta. Mas não serve para provar o caminho feliz, então a **0070** cria
`DEMO-T26-CALCULO` (família `demo-t26`, fórmula `area × 1.5`, precisão 2,
half-up), identificada como demonstração.

**Pendência de dado, não de código:** a `COMP-TESTE-01` precisa de uma **nova
versão** corrigida no cadastro. A demonstração não substitui isso.

## O que foi entregue

- `src/services/dimensioningCalculate.ts` — transporte e tipos do contrato
- `src/components/dimensioning/CalculatePanel.tsx` — painel, resultado e memória
- `pocketbase/hooks/dimensioning_calculate.js` — `POST /dimensioning/calculate` (motor embutido)
- `pocketbase/migrations/0070_demo_composicao_calculo.js` — composição de demonstração
- Painel ligado na aba **Dimensionamento** do card
- `src/lib/dimensioningCalculate.test.ts` (16) — contrato, negativas e decimal exato

## ACEITE HUMANO — 04/12/2026

**Paulo Romeiro (champion) aprovou a task em 04/12/2026**, após testar com a
própria conta (`gustavo@mercogeo.com.br`) no preview e responder
**"Agora funcionou"**.

Estado no momento do aceite: preview **0.0.255/`061a607`**, QA PASS, **496/496**
testes, `tsc --noEmit` limpo.

Antes do aceite, a prova foi repetida com a conta **não-dona** da oportunidade —
para garantir que o número não vinha do caminho privilegiado do dono.

## O que segue aberto (não bloqueia a T2.6)

1. **Nova versão corrigida da `COMP-TESTE-01`** (dado de cadastro, não código).
2. **Família real exige gate válido (409)** — o recorte de gate é da T2.7/T2.9;
   aqui o cálculo roda para composição sintética/de prova, como a emenda C2 define.
3. `GET /compositions/{id}`, `POST /compositions/simulate` e
   `GET /dimensioning/selftest` seguem em 400 por `require` local — herdado,
   tratamento à parte por decisão de 02/12.
