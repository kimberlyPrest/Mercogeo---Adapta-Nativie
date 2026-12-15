# ACEITE-T2.26 — Congelar baseline ou assinar parecer de limitação

- **Task:** T2.26 (SPEC-2-001; RN-22) · **Prova:** GREEN-P2-001 (baseline)
- **Dono na fase:** Engenharia Mercogeo
- **Champion/validador:** Paulo Romeiro
- **Data:** 2026-12-15
- **Pré-condição:** T2.24 (família-piloto = geotecnia)

## Caminho escolhido: PARECER DE LIMITAÇÃO

A T2.26 aceita **duas** provas para a RN-22: baseline congelado **ou** parecer de limitação. Optamos pelo parecer, porque **não existe baseline medível** — e a razão está medida abaixo.

| Campo | Valor |
|---|---|
| Registro | `w23aja6goi896gi` (`baseline_pareceres`) |
| Família | **geotecnia** |
| Assinado por | **Paulo Romeiro** |
| Data da assinatura | 2026-12-15 |
| Motivo | Não há baseline congelado com tempos reais e volume suficiente para comparar |

## Limitações declaradas (o que NÃO pode ser comparado)

> Baseline não é comparável porque o histórico real cobre apenas duas oportunidades de geotecnia em estágio inicial (received), sem tempos medidos de apt/ready/sent; não há janela de coleta nem volume suficiente para congelar.

## Por que não havia baseline — a medição

Conferido no banco em 15/12/2026. As 9 oportunidades existentes:

| Oportunidade | Origem | Cadeia de marcos |
|---|---|---|
| `gzzqbej57g7qg9s` | Indicação | só `received` |
| `rezh9kcj5ashg6j` | Indicação | só `received` |
| `sweccwim26ltsjz` | Site / contato direto | só `received` |
| `t4ck3kou974huwc` | prova interna | só `received` |
| `1xg6aj5fopvo9l1` | teste | `received → ready → sent` (sem `apt`) |
| `m74s6rh4t5nkywq` | Cliente da carteira | completa, **porém criada em 14/12** (0h em todas as etapas) |
| `qttj51fs9xvlt7p` | **teste** | completa |
| `39jjgh06p0mm0j4` | TESTE | `received → apt` |
| `t8gdjjdjnm5oa2m` | teste | `received → apt` |

**Conclusão:** as duas únicas oportunidades **reais** que avançaram pararam em `received`. A única medição com duração real (94,8h de received→apt) é de uma oportunidade de **teste**. Não há volume nem janela de coleta para congelar baseline sem fabricar número.

Três `baseline_snapshots` de geotecnia existiam, todas de **15/09/2026** e com **`volume: 0`** — registros vazios de teste, não medição. Usá-las como prova da RN-22 seria declarar ganho sem medição, que é exatamente o que a SPEC proíbe.

## O que o sistema ganhou para isso ser possível

O caminho do parecer **não existia**. A T2.26 aceita o parecer desde a SPEC, mas o gate só conhecia `baseline_snapshots` — quem entregasse o parecer, prova legítima, **não conseguia aprovar**.

Foi criado:

- Coleção **`baseline_pareceres`** (migration 0099): família, motivo, limitações declaradas, quem assina, data — todos verificáveis, nenhum campo autodeclarado sem lastro
- Rota **`POST /backend/v1/dimensioning/readiness/parecer`**: só Engenharia/Admin (403 para Comercial); parecer com menos de 20 caracteres de limitação é **recusado** — atestado vazio não serve à RN-22
- O gate passou a aceitar **baseline OU parecer**, e recusa os dois juntos (`baseline_ambiguous`)

## Provas no pod

| Cenário | Esperado | Obtido |
|---|---|---|
| Comercial assina parecer | 403 | ✅ 403 |
| Parecer sem limitações | 400 | ✅ 400 |
| Parecer válido | 201 | ✅ 201 |
| Parecer de outra família | 409 | ✅ 409 |
| Baseline **e** parecer juntos | 400 `baseline_ambiguous` | ✅ 400 |
| Gate com o parecer | `aprovado` | ✅ |

## Aceite

Parecer assinado pelo champion em 15/12/2026 e aceito no gate de prontidão. A limitação está declarada em texto, com o motivo medido — não é uma aprovação silenciosa.
