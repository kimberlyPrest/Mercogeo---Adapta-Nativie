# ACEITE-T2.29 — Gate de prontidão: vínculos verificáveis e provas reais

- **Task:** T2.29 (SPEC-2-001; REG-P2-001; CA-1-13; RN-21; RN-22) · **Prova:** GREEN-P2-001
- **Dono na fase:** Dados Mercogeo
- **Champion/validador:** Paulo Romeiro
- **Data:** 2026-12-15 (implementação) · 2026-12-16 (fechamento com prova real)
- **Pré-condição:** gates gerais

## O que a task exige

O gate de prontidão é o que libera a fase: ele reúne os quatro vínculos que provam que o produto está pronto para receber o caso real da T2.11. A task exige que **cada vínculo aponte para um registro verificável**, não para texto autodeclarado.

| Vínculo | O que prova |
|---|---|
| `sla_record_id` | RN-21 — decisão de piloto e SLA homologado |
| `baseline_id` | RN-22 — baseline congelado **ou** parecer de limitação |
| `recovery_evidence_ref` | CA-1-13 — recuperação real em instância isolada |
| `phase1_receipt_ref` | Recibo da Fase 1 (T1.17) com bloqueios resolvidos |

## Resultado: CONCLUÍDA

O gate está **aprovado** com os quatro vínculos válidos, cada um apontando para um registro que existe e que satisfaz a regra:

| Vínculo | Registro | O que é |
|---|---|---|
| `sla_record_id` | `8d70w94qyjfztsu` | SLA da geotecnia, **3 dias corridos**, homologado 15/12/2026 17:30 |
| `baseline_id` | `w23aja6goi896gi` | Parecer de limitação da geotecnia, assinado por Paulo Romeiro em 15/12/2026 |
| `recovery_evidence_ref` | `e7qj7n8vd6kj8ts` | Recuperação real, `restauracao`/`sucesso`/`externa`, ambiente projeto 90166 |
| `phase1_receipt_ref` | `05_entregas/fase-1/RECIBO-T1.17.md` | Recibo da Fase 1 |

```
GET /backend/v1/dimensioning/readiness
status : aprovado     família : geotecnia
  OK  sla_record_id          8d70w94qyjfztsu
  OK  baseline_id            w23aja6goi896gi
  OK  recovery_evidence_ref  e7qj7n8vd6kj8ts
  OK  phase1_receipt_ref     05_entregas/fase-1/RECIBO-T1.17.md
```

## Os três defeitos que a task corrigiu

### Defeito 1 — o parecer de limitação não tinha caminho

A T2.26 aceita explicitamente **duas** provas para a RN-22: baseline congelado **ou** parecer de limitação. O gate só conhecia `baseline_snapshots`. Quem entregasse o parecer — prova legítima pela SPEC — **não conseguia aprovar**.

**Corrigido.** Migration 0099 cria a coleção `baseline_pareceres` (família, motivo, limitações, quem assina, data), e o hook `readiness_proofs.js` expõe `POST /backend/v1/dimensioning/readiness/parecer`. O gate passou a aceitar **baseline OU parecer**, e recusa os dois juntos (`baseline_ambiguous`).

Detalhe que o desenho exige: **parecer sem limitações declaradas é recusado.** Um atestado vazio não serve à RN-22 — a rota exige no mínimo 20 caracteres dizendo o que **não** pode ser comparado.

### Defeito 2 — quem assina não enxergava a baseline de outro

`baseline_snapshots.listRule` era `created_by = @request.auth.id`: o aprovador só via o que ele mesmo tinha criado. Se a baseline foi congelada pelo Dados, ou por um engenheiro que depois saiu, o seletor vinha vazio e a aprovação travava — **sem mensagem que explicasse o motivo**.

**Corrigido.** Migration 0099 troca a regra para `@request.auth.id != ''` (todo autenticado lê). A restrição de **escrita** continua intacta: criar baseline segue exigindo o papel certo.

### Defeito 3 — a recuperação aceitava texto livre

O gate validava `recovery_evidence_ref` apenas com `length > 10`. **Provado em 14/12:** a string `"ISTO-AQUI-NAO-EXISTE"` foi aceita como prova de recuperação real. E o `POST /backup/restore-check` do próprio sistema **é simulado** — o código diz "nenhum dado real é sobrescrito" —, então ele nunca poderia servir de lastro para o CA-1-13.

**Corrigido.** O gate agora exige que a referência aponte para um registro em `backup_receipts` com `kind='restauracao'`, `result='sucesso'` e `origin='externa'`. E existe rota para registrar a prova: `POST /backend/v1/dimensioning/readiness/recovery-proof`, que grava `falha` (409) quando os hashes antes/depois divergem — registrar sucesso ali seria mentir no recibo.

## O defeito que só a prova no pod encontrou

Depois dos três consertos, o gate continuava `invalidado` com o parecer correto gravado. A causa:

```js
const ref = current.getString('baseline_id')   // VAZIO quando a prova é o parecer
if (ref) { ...verificação inteira... }          // pulava tudo
```

Como o parecer vive em `baseline_parecer_id`, o `ref` vinha vazio e o `if (ref)` **pulava a verificação por completo**. O gate se declarava inválido sem nem tentar ler o parecer.

**Corrigido** resolvendo o ref para `baseline_parecer_id` **antes** do `if`. Versão **0.0.339/`e720289`**.

> **Lição registrada:** guarda por `if (ref)` esconde o ramo alternativo. Quando um vínculo tem duas fontes possíveis, a resolução tem de acontecer antes da guarda.

## Provas no pod

| Cenário | Esperado | Obtido |
|---|---|---|
| Comercial assina parecer | 403 | ✅ 403 |
| Parecer sem limitações | 400 | ✅ 400 |
| Parecer válido | 201 | ✅ 201 |
| Parecer de outra família no gate | 409 | ✅ 409 |
| Baseline **e** parecer juntos | 400 `baseline_ambiguous` | ✅ 400 |
| Registro de recuperação com hashes divergentes | 409 + recibo `falha` | ✅ 409 |
| Registro de recuperação válido | 201 + `origin=externa` | ✅ 201 |
| Comercial registra recuperação | 403 | ✅ 403 |
| Hash malformado | 400 | ✅ 400 |
| Gate com os quatro vínculos reais | `aprovado` | ✅ |

## Defeito adicional, achado ao fechar a T2.27

A rota `recovery-proof` **exigia** `environment` e o gravava só no `audit_logs` — o recibo ficava com `environment: null`. Como a SPEC pede recuperação "em instância **isolada**", o vínculo apontava para uma prova que não dizia **onde** a recuperação aconteceu.

**Corrigido em 16/12**: migration **0101** acrescenta `environment` a `backup_receipts` e o hook grava. Versão **0.0.356/`aa321fb`**.

## Aceite

Os três defeitos que impediam a aprovação foram corrigidos e provados no pod, mais dois achados durante as provas. O gate está aprovado com os quatro vínculos apontando para registros reais — **nada de texto autodeclarado**. Com a T2.27 concluída, o `recovery_evidence_ref` aponta para uma recuperação efetivamente executada.

**Versões:** 0.0.337/`d7ad59b` · 0.0.338/`efff036` · **0.0.339/`e720289`** (gate aprovado) · **0.0.356/`aa321fb`** (ambiente no recibo).

**Migrations:** 0099 (parecer + RLS + origem externa + campo no gate) · 0101 (ambiente no recibo).

**Código:** PR #25 → `7199da7`.

**Recibo que respalda o CA-1-13:** `e7qj7n8vd6kj8ts` — ver `evidencias/t2-27/ACEITE-T2.27.md`.
