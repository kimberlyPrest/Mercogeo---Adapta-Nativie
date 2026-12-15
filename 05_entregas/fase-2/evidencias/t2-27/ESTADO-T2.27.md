# T2.27 — Comprovar recuperação real em instância isolada

## ESTADO: PENDENTE — NÃO CONCLUÍDA

- **Task:** T2.27 (SPEC-2-001; CA-1-13) · **Prova:** GREEN-P2-001 (recuperação)
- **Dono na fase:** **Dados Mercogeo**
- **Champion/validador:** Paulo Romeiro
- **Data deste registro:** 2026-12-15
- **Pré-condição:** gates gerais

## O que a task exige

> *"Dados devem demonstrar backup completo (dados, anexos e configuração necessária) e recuperação em instância isolada comparando conteúdo antes/depois; **fingerprint ou HTTP 200 não é recuperação**."* — SPEC-2-001

## Por que não está concluída

**A recuperação real não foi executada.** Nenhuma restauração aconteceu em ambiente isolado.

O que existe hoje com aparência de prova:

| Registro | O que é | Vale como CA-1-13? |
|---|---|---|
| `fxrwc5vd408jvzh` (exportação, 15/12 17:49) | **backup real**, hash `1f8e2005142...`, contagens verdadeiras (9 oportunidades, 7 fichas) | **Não** — é o "antes", metade da prova |
| `nm299u2hl0h76iz` (restauração, sucesso, 15/12 17:51) | resultado do botão **"Testar restauração"** | **Não** — `origin=manual`, é o `restore-check` **simulado** |
| `kyspmey980lsuzf` (restauração, falha, 15/12 17:51) | mesmo botão, com hash digitado errado (`...ff8` em vez de `...ff7`) | **Não** — mesma razão |
| `8y5n7tslgslkjlc` (restauração, sucesso, `origin=externa`, 14/12) | recibo criado por mim ao implementar a rota da T2.29, para provar que ela funcionava | **Não** — é massa de teste técnico |

O gate de prontidão (`GET /dimensioning/readiness`) está hoje **aprovado** apoiado no `8y5n7tslgslkjlc`. **Isso é uma inconsistência conhecida e declarada**: aquele recibo tem `origin=externa`, o que satisfaz a regra do servidor, mas não corresponde a uma recuperação real — foi criado como prova de desenvolvimento.

Agravante: as contagens do `8y5n7tslgslkjlc` (4 oportunidades, 3 fichas) já **não batem** com o banco atual (9 e 7), porque o conteúdo mudou depois.

## Por que o sistema não consegue produzir essa prova

`POST /backend/v1/backup/restore-check` **é simulado**. O próprio código declara:

> *"Backup válido → restauração comprovada via recibo auditado (**simulada**: nenhum dado real é sobrescrito no piloto - linha vermelha de perda de dados)"*

Ele calcula o hash dos dados atuais e compara com o que o usuário digitou. Se nada mudou entre o backup e o teste, confere. **Isso prova integridade, não recuperação.**

Observação técnica adicional: o hash é calculado sobre `id + updated` de cada registro. Qualquer uso normal do sistema altera o `updated` e o hash muda — a "prova" quebra sozinha.

## O que falta, concretamente

1. **Instância isolada** — ambiente separado, que não seja preview nem produção
2. **Restaurar** o backup `fxrwc5vd408jvzh` (`hash_before = 1f8e200514212c7eec780fbf7d44dbca9997055cb7af207e77dd4b6509220ff7`) nesse ambiente
3. **Hash do conteúdo restaurado** naquele ambiente (`hash_after`)
4. **Contagens antes/depois** por coleção
5. **Registrar** com `POST /backend/v1/dimensioning/readiness/recovery-proof`, informando `hash_before`, `hash_after`, `environment` e `counts`

Se `hash_after` = `hash_before`, o sistema grava `sucesso` + `origin=externa` e a prova vale. Se divergir, grava `falha` e recusa — comportamento correto.

## O que já foi entregue de infraestrutura (T2.29)

A rota `POST /dimensioning/readiness/recovery-proof` **existe e foi provada**:

| Cenário | Esperado | Obtido |
|---|---|---|
| Hashes divergentes | 409 + recibo `falha` | ✅ 409 |
| Hashes iguais | 201 + `origin=externa` | ✅ 201 |
| Comercial tenta registrar | 403 | ✅ 403 |
| Hash malformado | 400 | ✅ 400 |

O que falta não é código — é a **execução real**, que depende de ambiente e do time de Dados.

## Pendência registrada

| Item | Valor |
|---|---|
| Bloqueio | recuperação real em instância isolada não executada |
| Dono | **Dados Mercogeo** |
| Insumo pronto | backup `fxrwc5vd408jvzh`, hash `1f8e2005142...` |
| Ferramenta pronta | `POST /backend/v1/dimensioning/readiness/recovery-proof` |
| Efeito no gate | o CA-1-13 fica **provisório** até a prova real entrar |

## Próximo passo

O time de Dados executa a restauração em ambiente isolado e entrega os dois hashes. Aí eu registro, valido e refaço o gate — que passará a ter os quatro vínculos com prova real.

**Este registro não é um aceite.** É a declaração de que a task segue aberta, com dono definido e insumo pronto.
