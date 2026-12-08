# ACEITE T2.10 — Clonar para novo rascunho com reconfirmações visíveis

**Data:** 08/12/2026 · **SPEC:** SPEC-2-004 · **CA-2-08; UX-F2-004**
**Provas:** GREEN-P2-004B / REG-P2-004 + UX-004-CLONAR
**Preview/Produção:** 0.0.296 (`e9788ed`) · QA PASS · **518/518** testes locais

---

## O que a task resolve

A T2.9 fez o congelamento valer: o documento não muda mais. Mas a vida muda — o
cliente pede ajuste, uma composição é homologada numa v2, um prazo vence. Sem
clone, a única saída seria descongelar, e isso apagaria a prova do que foi
aprovado.

**O clone é a resposta para "preciso mexer num congelado"**: o congelado fica
intacto como registro do que foi aprovado, e a versão nova nasce ao lado.

## O coração da task: não herdar aprovação (CA-2-08)

A tentação óbvia ao implementar clone é copiar o run inteiro e deixar os campos
de confirmação viajarem junto. O clone nasceria **aprovado** — e alguém poderia
congelar de novo reaproveitando a assinatura de ontem para um conteúdo que
ninguém conferiu hoje.

| Campo | Clone | Por quê |
|---|---|---|
| `confirmed_at` / `confirmed_by` | **não copia** | a assinatura é de quem confirmou AQUELE conteúdo, naquele dia |
| `confirm_reason` | **não copia** | idem |
| `confirm_version` | **volta a 0** | se viesse com a versão do original, uma tela antiga passaria a ser "válida" para o clone |
| `confirm_memory` | **não copia** | é a memória do cálculo ORIGINAL; carregá-la faria a confirmação parecer feita |
| `frozen_at/by/reason/version/snapshot` | **não copia** | congelado é resultado de decisão, não ponto de partida |
| `solution_items` | **copia** | é o conteúdo técnico que continua valendo |
| `composition_snapshot` | **copia** | idem |

A resposta traz `inheritedApproval: false`: a tela pode afirmar "esta versão ainda
não foi confirmada" sem inferir nada.

## Reconfirmações — todas pendentes

Nascem com `status: 'pendente'`, e é por isso que o clone fica **bloqueado no
guard da T2.22** (`kind: reconfirmacao_aberta`).

| Tipo | Dono | Quando já vem com `stale` |
|---|---|---|
| `custo` | Comercial | sempre — marcado **"fora da Fase 2"**, porque o silêncio faria parecer aprovado |
| `documento` | Engenharia | composição inexistente, não homologada ou vencida |
| `premissa` | Engenharia | sempre |
| `prazo` | Engenharia | sempre |

O `stale` das composições é **verificado de verdade**, item por item: consulta a
versão viva e compara `valid_until` com a data civil de Brasília.

## `clone_key` única (REG-P2-004)

Índice único parcial no banco. Mesma chave + mesma oportunidade → **200
idempotente**, mesmo `runId`. Chave usada em outra oportunidade → **409**.

Sem a chave, dois cliques (ou uma repetição de rede) criariam duas versões do
mesmo caso. Na tela a chave é **derivada do caso** (`clone-<opportunity>-<fromRun>`),
não aleatória por clique — é o que torna o clique duplo inofensivo.

## Decisão de desenho: o clone não carrega o guard

O clone **não decide se pode seguir** — ele nasce bloqueado, com as
reconfirmações que ele mesmo grava. Quem lê essas pendências é o guard da T2.22,
na leitura.

Copiar o guard para cá seria uma quarta cópia da mesma regra, e foi uma cópia
divergente que criou o defeito do `input_values` na T2.9. O teste
`cloneSemAprovacao.test.ts` verifica isso: **o hook não contém
`derivePendencies` nem `valuesFromCalculation`**.

## Rota `POST /backend/v1/dimensioning/clone`

| # | Verificação | Recusa |
|---|---|---|
| 1 | perfil (Engenharia/Admin) | **403** `forbidden_role` |
| 2 | formato (`opportunity`, `clone_key` 8–120) | **400** |
| 3 | oportunidade existe | **404** |
| 4 | acesso ao dado | **403** |
| 5 | existe solução | **409** `no_solution` |
| 6 | origem já é rascunho | **409** `already_draft` |
| 7 | mesma chave, mesma oportunidade | **200 idempotente** |
| 8 | mesma chave, outra oportunidade | **409** `clone_key_conflict` |

O passo 6 é útil de verdade: clonar um rascunho não faz sentido — ele já é
editável. O caminho é editar.

## Provas no servidor real — 14/14

```
antes: status=congelado v=2 runCount=1
OK  sem token -> 401
OK  chave curta -> 400
OK  clonar -> 200                    rascunho, 1 item, 4 reconfirmacoes
OK  nasce rascunho
OK  nao herda aprovacao
OK  mesma chave -> 200 idempotente
OK  mesmo clone
OK  a leitura passa a mostrar o clone
OK  leitura: rascunho
OK  leitura: confirmVersion 0
OK  leitura: sem congelado
OK  canConfirm false (reconfirmacoes abertas)   total=1 blocking=1
OK  congelar clone -> 409 not_confirmed
OK  cobre custo/documento/prazo/premissa
```

O ponto que mais importa: **`canConfirm: false`** com 1 bloqueante. A versão nova
não pode virar solução aprovada sem alguém reconfirmar o que mudou.

## Prova na tela (0.0.290, conta não-dona)

```
root: 35841 bytes     <- árvore React montada
errs: []              <- nenhuma exceção
congelada: true       <- banner "Versão congelada — somente leitura"
clone: true           <- painel "Criar nova versão a partir desta"
naoAcompanha: true    <- "A aprovação anterior não acompanha"
```

O painel diz a consequência **antes** do botão:

| Campo | Valor |
|---|---|
| Itens que serão copiados | 1 |
| Aprovação anterior | **não acompanha** (vermelho) |
| Vai precisar reconfirmar | custos, documentos, prazos, premissas |

Depois do clique: `root: 43672`, a tela recarrega com a versão nova em rascunho e
o aviso "Esta é uma versão nova, criada a partir de outra. A aprovação anterior
não acompanha". O painel de clone desaparece — não há o que clonar quando já
existe um rascunho.

## 🔴 O defeito que derrubou a tela (0.0.289)

Depois do deploy da tela, a aba Dimensionamento ficou **em branco**: `#root` com
0 bytes, só "Criado com o Skip" na página.

`build`, `tsc --noEmit` e o QA do Skip passaram **os três**. O erro só existia em
runtime:

```
TypeError: utilizaveis is not iterable
```

**Causa**: `getUsableCompositions()` devolve `{ items, count, outOfWindow }` — um
objeto, não um array. O `SolutionBuilder` foi reescrito tratando a resposta como
lista e chamando `.map()` direto nela.

**Terceira vez** que esta armadilha aparece (TDZ em 02/12; agora esta): **a árvore
React inteira cai e nenhuma verificação estática pega.** Regra que vale: toda
entrega de tela exige abrir a rota no navegador e conferir
`document.getElementById('root').innerHTML.length > 0` **antes** de dizer que
está pronta.

**Segunda armadilha**: `?aba=dimensionamento` direto na URL monta vazio. É preciso
abrir pelo Funil e **clicar na aba** — foi assim que o defeito apareceu e foi
assim que a prova passou. Testar como o usuário faz, nunca só por URL.

## O que foi entregue

- `pocketbase/migrations/0085_clone_solucao.js` — campos do clone + índice único
- `pocketbase/hooks/dimensioning_clone.js` — `POST /dimensioning/clone`, 8 recusas + auditoria
- `pocketbase/hooks/dimensioning_solution_read.js` — devolve `clonedFrom`, `clonedAt`, `reconfirmation_items`
- `src/services/dimensioningClone.ts`
- `src/components/dimensioning/ClonePanel.tsx` — painel + `ListaReconfirmacoes`
- `src/components/dimensioning/SolutionBuilder.tsx` — painel no banner, aviso de versão nova
- `src/lib/cloneSemAprovacao.test.ts` — 12 testes travando a regra
- Migrations 0086/0087 — limpam clones de prova

## ACEITE HUMANO — 08/12/2026

**Paulo Romeiro (champion) aprovou em 08/12/2026**, após testar no preview:

> "O teste confirmou a mensagem de texto"

Confirmado no banco: clone criado às **16:56:49 UTC**, seis minutos antes da
mensagem — `status: rascunho`, `clonedFrom: nklj64cdidex5ri`, `confirmVersion: 0`,
4 reconfirmações (`custo`, `documento`, `premissa`, `prazo`).

## Pendências que seguem

1. **T2.23 (ensaio/exportação)** — liberada pela T2.9.
2. Reconfirmar item por item: hoje a lista é mostrada, mas **não há ação de
   "marcar como reconferido"**. A rota de reconfirmação (autor/data/fonte nova)
   que a SPEC descreve fica para a próxima task que a cobrir.
3. `COMP-TESTE-01` real não calcula (formula_ast antigo) — pendência de cadastro.
4. `GET /compositions/{id}`, `POST /compositions/simulate` e
   `/dimensioning/selftest` seguem em 400 por `require` local — herdado.

---

# Complemento: a ação de reconfirmar (0.0.292–0.296)

A primeira entrega deixou a lista de reconfirmações visível mas **sem ação**.
O Paulo pediu o complemento: *"Vamos completar a T2.10 e depois seguir para a
T2.23"*. `POST /backend/v1/dimensioning/reconfirm` fecha isso.

## A fonte é obrigatória, e é o ponto

A SPEC exige *"reconfirmação demanda autor/data e **fonte nova válida**"*.

**"Eu conferi" não é informação auditável.** Daqui a seis meses, sem a fonte,
ninguém sabe o que foi conferido nem contra o que. Se bastasse um checkbox, o
clone viraria o mesmo problema do original — um estado "conferido" que ninguém
consegue auditar.

A rota recusa fonte com menos de 10 caracteres (`400 source_invalid`) e grava
`confirmedBy`, `confirmedAt` e `source` no item.

## Duas coisas que NÃO se reconfirmam

| Item | Por quê |
|---|---|
| **custo** | a SPEC o mantém **fora da Fase 2**. Fica **visível** (o silêncio faria parecer aprovado) mas **não bloqueia** — bloquear para sempre algo fora do escopo desta fase travaria o fluxo técnico por um item que ninguém pode resolver ainda. Recusa `409 out_of_phase`. |
| item **`stale`** | aponta algo errado (composição vencida ou não homologada). Isso **corrige-se**, não se reconfirma: aceitar transformaria "está errado" em "está ok". Recusa `409 stale_item`. |

## O guard aprendeu as duas exceções

`reconfirmacao_aberta` agora ignora `kind === 'custo'` e `status === 'conferido'`.
Sem a segunda, a ação não teria efeito nenhum: o usuário faria o trabalho e a
tela não mudaria. Três testes travam os três estados.

## Provas — 10/10 no servidor real

```
OK  sem token -> 401
OK  fonte curta -> 400 source_invalid
OK  campo inexistente -> 404 item_not_found
OK  reconfirmar custo -> 409 out_of_phase
OK  reconfirmar documento -> 200        pendingBlocking: 2
OK  reconfirmar de novo -> idempotente
OK  reconfirmar prazo -> 200
OK  reconfirmar premissa -> 200
OK  nenhuma reconfirmacao bloqueia mais   kinds=['parametro_ausente']
OK  a pendencia restante e de calculo (esperado no clone)
```

A última é a leitura honesta: depois de reconfirmar o que dava, **o clone
continua bloqueado por `parametro_ausente`** — ele nasceu sem cálculo. Está
certo: falta calcular e confirmar.

## Prova na tela (0.0.294, conta não-dona)

```
root: 47307 · errs: []
botao "Reconfirmar este item": presente · 4 itens pendentes
```

Fluxo executado: abrir o item → escrever a fonte → **Registrar reconfirmação**:

```
antes:  4 pendentes
depois: documento "conferido"
        fonte "Contrato revisado em 08/12/2026, clausula 4.2"
        contador "2 pendentes"
```

## ACEITE DO COMPLEMENTO — 08/12/2026

> "Tudo certo, podemos seguir."

**T2.10 completa e fechada.** 28/37.
