# ACEITE T2.22 — Resolver pendências antes de confirmar ou congelar

**Data:** 02/12/2026 · **SPEC:** SPEC-2-008 · **Critérios:** CA-2-15; UX-F2-008
**Preview:** 0.0.236 (`b1fabb3`) · **Suite:** 480/480 · `tsc --noEmit` limpo

---

## O que a task resolve

A SPEC-2-008 pede que as pendências apareçam **antes** do bloqueio, não como erro
no momento de calcular: parâmetro ausente, valor fora da faixa, composição sem
homologação, gate fechado. Sem o painel, o engenheiro descobre o problema só
quando tenta confirmar e é recusado — e não sabe o que corrigir.

E pede mais: o **guard** que nega a confirmação tem de ser o mesmo para a tela e
para a chamada direta. Guardar isso na tela é o defeito clássico: esconde o
botão e deixa a rota aberta.

## A frase da task que definiu o desenho

> "Teste do guard em instância isolada antecede ligação das ações T2.7/T2.9."

Cumprido na ordem. O guard é uma **função pura**: recebe o estado, devolve a
lista. ZERO `$app`, ZERO banco, ZERO rota. É o que permite prová-lo antes de
ligá-lo — e é o que os 13 testes de `pendingGuard.test.ts` fazem.

## Decisão de desenho: pendência derivada, não cadastrada

Pendência cadastrada à mão vira fantasma: fica aberta para sempre e trava a
confirmação sem motivo real. Aqui ela é recalculada do estado a cada leitura, e
fecha sozinha quando a causa desaparece.

A coleção `dimensioning_pendencies` (migration **0065**) guarda **só** o que o
estado não sabe sozinho:

| Campo | Para quê |
|---|---|
| `opened_at` | "aberta em 02/12/2026", em vez de "aberta agora" a cada leitura (RNF-05) |
| `owner` | responsável por resolver — não é o usuário logado, é quem tem o dado |
| `closed_at` | quando a pendência deixou de existir |

Chave natural `run_id + kind + field`. Preservar `opened_at` quando a pendência
continua aberta é o que os testes de rastreio garantem.

## Os 8 tipos

| Tipo | Bloqueia? | De onde vem |
|---|---|---|
| `parametro_ausente` | sim | entrada obrigatória sem valor; solução sem nenhum item |
| `valor_fora_da_faixa` | sim | valor contra `min`/`max` declarados |
| `composicao_vencida` | sim | vigência contra a data civil de Brasília |
| `composicao_inativa` | sim | versão saiu do banco depois de entrar na solução |
| `sem_homologacao` | sim | status ≠ `homologado` |
| `gate_fechado` | sim | prontidão fase 2 não aprovada (dono Consultor) |
| `reconfirmacao_aberta` | sim | clone com reconfirmação pendente |
| `unidade_divergente` | **não** | mesmo recurso em unidades diferentes |

`unidade_divergente` avisa sem bloquear de propósito: a T2.21 consolida
separando por unidade, então o dado está **correto**. Bloquear ali seria punir
o engenheiro por um comportamento que a própria consolidação resolve.

## Aritmética

`compareDecimal()` compara dois decimais **em texto**, escalando pelo número de
casas. Nenhum float no domínio:

```
compareDecimal('0.3', '0.30')                  -> 0
compareDecimal('10', '9.999999999999')         -> 1
compareDecimal('0.30000000000000004', '0.3')   -> 1   (o caso que quebra double)
```

Aceita vírgula, porque a planilha da Mercogeo usa vírgula.

## A trava contra divergência entre as duas cópias

O runtime do Skip recusa `require` de arquivo local (`Invalid module`, provado
por sonda nas 3 formas de caminho em 02/12) e recusa declaração no topo
("JSVM executes callbacks in a separate VM pool"). Logo o guard vive **inline**
na rota, e a lib existe para o Node poder testá-lo.

Duas cópias sem trava divergem em silêncio — foi o que aconteceu com o motor
decimal e com o seed de modelos. `pendingGuardInline.test.ts` compara os blocos
linha a linha entre os marcadores `GUARD-BEGIN`/`GUARD-END`, e verifica ainda que
a rota não usa `require` e não declara nada antes do `routerAdd()`.

> Pegou um erro real durante o trabalho: o formatador reescreveu o bloco inline
> e o teste acusou na hora, antes de o defecto chegar ao preview.

## Prova no backend real (0.0.236)

| Cenário | Esperado | Obtido |
|---|---|---|
| `GET /dimensioning-pendencies?opportunity=t4ck3kou974huwc` | 200 com a lista | **200** · `total: 0`, `blocking: 0`, `canConfirm: true`, `runId: 2ytj9xgxczs52xv` |
| Sem `opportunity` | 400 | **400** |
| Sem token | 401 | **401** |
| Oportunidade inexistente | 404 | **404** |

O run real tem 1 item (`COMP-TESTE-01` v1, quantidade 1000 m²) e nenhuma
pendência — o caso verde, com dado de verdade.

## RED-P2-008B / GREEN-P2-008B (instância isolada)

| Teste | Prova |
|---|---|
| RED | item vencido → `composicao_vencida`, dono Engenharia, `blocks: true`, data na mensagem |
| RED | parâmetro obrigatório ausente → `parametro_ausente` com o nome do campo |
| RED | os dois juntos → as duas pendências, `blocking >= 2` |
| GREEN | versão vigente + parâmetro informado → **lista vazia**, `canConfirm: true` |
| — | versão inativada → `sem_homologacao` |
| — | valor acima do máximo → limite na mensagem, bloqueia |
| — | unidade divergente → `blocks: false` e `canConfirm` continua `true` |
| — | gate fechado → dono Consultor |
| — | solução vazia → não confirma |
| — | mesma pendência não aparece duas vezes |
| — | 23h UTC ainda é o dia anterior em Brasília |

## O que foi entregue

- `pocketbase/migrations/0065_pendencias_solucao.js` — rastreio (aditiva; CRUD direto negado)
- `pocketbase/hooks/lib/pending_guard.js` — a regra, testável no Node
- `pocketbase/hooks/dimensioning_pending.js` — `GET /dimensioning-pendencies`, guard inline
- `src/services/dimensioningPendencies.ts` — transporte (a lista nunca vem do cliente)
- `src/components/dimensioning/PendencyPanel.tsx` — tipo, campo, responsável, data, "Abrir origem"
- Painel ligado na aba **Dimensionamento** do card
- `src/lib/pendingGuard.test.ts` (13) + `src/lib/pendingGuardInline.test.ts` (3)

## O caso vermelho, provado NA TELA (02/12, 0.0.239/`3cb29d2`)

O painel verde sozinho não prova o CA-2-15 — um painel que só sabe dizer "está
tudo bem" não serve. Criada massa sintética identificada pela **migration 0066**
(família `sintetica-t222`, códigos `SINT-T222-*`, fixture `FIXTURE-SINTETICA-T2.22`):

| Composição | O que provoca |
|---|---|
| `SINT-T222-VENCIDA` | `area` obrigatória sem valor → `parametro_ausente`; vence em 3 dias |
| `SINT-T222-SEM-PARAM` | `profundidade` obrigatória sem valor → `parametro_ausente` |

Solução montada com as duas na oportunidade `t4ck3kou974huwc`. O painel mostrou:

```
2 pendência(s) impedem confirmar ou congelar.        canConfirm: false
[parametro_ausente] campo: area          dono: Engenharia   aberta em 02/12/2026
[parametro_ausente] campo: profundidade  dono: Engenharia   aberta em 02/12/2026
```

Na tela: tipo, campo, mensagem legível, responsável, data de abertura e o link
**"Abrir origem"** por linha.

**O ciclo fechou.** Trocada a solução de volta para a composição válida, a mesma
rota devolveu `total: 0`, `canConfirm: true` e `tracking: {created: 0, closed: 2}`
— as pendências fecharam **sozinhas** quando a causa desapareceu, que é
exatamente o comportamento que o desenho derivado se propõe a ter.

**De quebra, provou a T2.21 na tela:** o recurso `R-AREIA` somou
`1000 × 1.5 = 1500` + `500 × 1.5 = 750` = **2250 kg**, com a origem das duas
parcelas visível na mesma linha.

**Massa removida pela migration 0067** — fixture não sobrevive ao aceite. A
solução da oportunidade voltou para `geotecnia`/`COMP-TESTE-01`, conferida por
rota. O rastreio de abertura/fechamento foi preservado como evidência do CA-2-15.

## ACEITE HUMANO — 02/12/2026

**Paulo Romeiro (champion) aprovou a task em 02/12/2026**, após conferir o painel
na aba Dimensionamento e a prova do caso vermelho com massa sintética.

Estado no momento do aceite: preview **0.0.240/`2891ccd`**, QA PASS, **480/480**
testes, `tsc --noEmit` limpo, massa sintética já removida pela 0067 e ambiente
restaurado.

## O que segue aberto (não bloqueia a T2.22)

1. **Ligar o guard em T2.7/T2.9** quando essas rotas existirem. Gancho pronto:
   `derivePendencies` + `summarizePendencies` → 409 com a lista. A T2.22 entrega o
   guard provado; as ações que ele vai bloquear pertencem às duas tasks seguintes.
2. `GET /compositions/{id}`, `POST /compositions/simulate` e
   `GET /dimensioning/selftest` em 400 por `require` local — herdado, tratamento
   à parte (ver abaixo).

## Herdado, não bloqueia esta task

`GET /compositions/{id}`, `POST /compositions/simulate` e
`GET /dimensioning/selftest` seguem em 400 por `require` local. Corrigi-las exige
embutir 36.908 bytes de motor inline e a ferramenta trunca acima de ~30 KB.
Tratamento à parte, por decisão do Paulo em 02/12.
