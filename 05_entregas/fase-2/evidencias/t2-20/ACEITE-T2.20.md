# ACEITE T2.20 — Montar solução com várias composições na oportunidade

**Data:** 02/12/2026 · **SPEC:** SPEC-2-008 · **Critérios:** CA-2-14; UX-F2-008
**Preview:** 0.0.229 (`6c43c85`)

---

## O que não existia

`dimensioning_runs` — a coleção que a SPEC-2-003 já previa, com
`composition_version_ids` em lista — **não existia** em nenhuma das 63 migrations
aplicadas. A migration 0064 cria, aditiva, sem tocar em coleção existente.

## Entregue

A solução é um **conjunto ordenado de itens**: composição + versão + justificativa de
seleção. A ordem é a da execução.

| Rota | Papel |
|---|---|
| `POST /backend/v1/dimensioning-solutions` | grava (cria ou atualiza o rascunho) |
| `GET /backend/v1/dimensioning-solutions?opportunity=` | reabre o rascunho |
| `DELETE /backend/v1/dimensioning-solutions/{id}` | apaga só rascunho |

## Regras que o servidor decide

- só versão **utilizável**: homologada **e** vigente hoje, em data civil de America/Sao_Paulo
- todos os itens da **mesma família**
- **justificativa de seleção** de 10 a 1000 caracteres por item
- sem repetir a mesma versão (uma linha por composição)
- a versão é **relida na gravação** — entre a lista na tela e o clique, ela pode ter sido inativada
- acesso pela **oportunidade**: dono ou Gestão/Aprovador/Admin; montar exige Engenharia/Admin

## Provas autenticadas no backend real

| Prova | Resultado |
|---|---|
| `GET` solução vazia | `solution: null` |
| `POST` item sem justificativa | **400** `justification_invalid`, `field: items[0].justification` |
| `POST` família `poliureia` com composição `geotecnia` | **409** `family_mismatch`, expected/received |
| `POST` válido | **201**, 1 item, id `2ytj9xgxczs52xv` |
| `POST` de novo | **200**, **mesmo id** — atualiza, não duplica |
| `GET` depois | rascunho, 1 item, snapshot guardado |

Tela: aba **Dimensionamento** do card renderiza com família, itens, justificativa e o
rascunho reaberto. `#root` com 32.766 caracteres — não é página em branco.

**442/442** testes, `tsc` limpo, build OK, lint 0 erros. QA do Skip PASS.

## O que a task NÃO faz (de propósito)

Não calcula, não consolida recursos, não confere pendências, não exporta. São
T2.21, T2.22 e T2.23. Grava **sempre** em `rascunho`: confirmar é T2.7, congelar é T2.9.
A tela não promete o que ainda não existe.

## Emenda aberta

`composition_fixtures` segue sem existir (herdada da T2.4). O **snapshot** por versão já
está gravado em `composition_snapshot` — é dele que a T2.21 vai tirar os recursos para
consolidar, sem depender da versão continuar homologada.

## Referências

- PR #8 (merge `8d49832`), migration 0064
- Skip 0.0.229/`6c43c85`
