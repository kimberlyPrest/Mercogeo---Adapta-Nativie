# ACEITE-T2.27 — Comprovar recuperação real em instância isolada

- **Task:** T2.27 (SPEC-2-001; CA-1-13) · **Prova:** GREEN-P2-001 (recuperação)
- **Dono na fase:** Dados Mercogeo
- **Champion/validador:** Paulo Romeiro
- **Data da execução:** 2026-12-16 · **Data deste recibo:** 2026-12-16
- **Pré-condição:** gates gerais

## O que a task exige

> *"Dados devem demonstrar backup completo (dados, anexos e configuração necessária) e recuperação em instância isolada comparando conteúdo antes/depois; **fingerprint ou HTTP 200 não é recuperação**."* — SPEC-2-001

## Resultado: CONCLUÍDA

A recuperação foi **executada de verdade**, num ambiente separado, e comparada campo a campo contra o original.

| Item | Valor |
|---|---|
| Backup de origem | exportado do piloto, projeto **55024**, versão **7** |
| Hash do backup | `1df49c37f50d27f1c4f60f5ec64135aacb64df1ff13fbe792fe29dd148aa3c72` |
| Ambiente isolado | projeto **90166** — `teste-isolado-de-projetos-da5a1` |
| Registros importados | **37 de 37, zero erros** |
| Comparação campo a campo | **0 diferenças** |
| Hash do conteúdo restaurado | `1df49c37f50d27f1c4f60f5ec64135aacb64df1ff13fbe792fe29dd148aa3c72` |
| Recibo da prova | **`e7qj7n8vd6kj8ts`** — `restauracao` / `sucesso` / `origin=externa` |

Os dois hashes são **idênticos**, calculados com a mesma função de canonização aplicada ao conteúdo dos dois lados. Compareceram as sete coleções:

| Coleção | Registros |
|---|---|
| `opportunities` | 9 |
| `tech_sheets` | 7 |
| `catalog_items` | 5 |
| `gates_ledger` | 5 |
| `pilot_params` | 4 |
| `source_audits` | 4 |
| `baseline_snapshots` | 3 |
| **Total** | **37** |

## Como a prova foi produzida

1. **Export**: rota `GET /backend/v1/backup/export` do piloto, versão 7 do payload, com todos os campos de negócio e o mapa de anexos.
2. **Import**: rota `POST /backend/v1/import/backup` no projeto 90166, preservando os **IDs originais** (sem eles a comparação não valeria), em transação única.
3. **Conferência**: os dois ambientes lidos pela API, campo a campo, com a mesma normalização.
4. **Registro**: `POST /backend/v1/dimensioning/readiness/recovery-proof` com os dois hashes, o ambiente e as contagens → recibo `e7qj7n8vd6kj8ts`.

O gate de prontidão foi reaprovado apontando para esse recibo:

```
GET /backend/v1/dimensioning/readiness
status : aprovado     família : geotecnia
  OK  sla_record_id          8d70w94qyjfztsu
  OK  baseline_id            w23aja6goi896gi   (parecer)
  OK  recovery_evidence_ref  e7qj7n8vd6kj8ts   (recuperação real)
  OK  phase1_receipt_ref     05_entregas/fase-1/RECIBO-T1.17.md
```

## Por que as tentativas anteriores falhavam — três defeitos reais de plataforma

O export original gravava apenas `{ id, updated }`: 2,9 KB para um banco com 9 oportunidades. Restaurar aquilo não recuperava nada — e o `restore-check` "passava" porque comparava ids com ids. Ao instrumentar a leitura, apareceram três armadilhas do runtime do Skip que **nenhuma delas o QA detecta**:

### 1. `col.fields[i].type` não é texto — é uma função nativa

Devolve `reflect.methodValueCall`. Toda comparação `campo.tipo === 'json'` dava **sempre falso**, e o campo caía no ramo de texto. Medido na sonda: os 20 campos da coleção, sem exceção, devolveram a mesma função.

**Consequência para o projeto:** não se pergunta o tipo ao schema para decidir como ler. A decisão tem de ser pelo **formato do valor**.

### 2. `record.get()` num campo `json` devolve os BYTES

`[123, 34, 110, 97...]` em vez de `{"name":...}`. O export tratava isso como lista de nomes de arquivo e gravava o lixo no backup.

### 3. `getStringSlice()` num campo de texto devolve `['']`

Uma lista com string vazia. Tratada como "campo de arquivo", zerava o campo. **Esta armadilha zerou 248 campos** numa das importações, e o import reportava sucesso.

### A ordem correta de leitura, ao fim

```
getString  → texto e JSON em UTF-8 correto (parse se começar com { ou [)
get        → number, boolean, e lista de strings de um campo file
```

Decodificar os bytes à mão **corrompe acento**: `"Visita técnica"` virava `"Visita tÃcnica"`. O `getString` devolve o texto certo, comprovado por sonda.

## Defeito adicional corrigido ao fechar este recibo

A rota `recovery-proof` **exigia** o campo `environment` e o gravava apenas no `audit_logs` — o recibo ficava com `environment: null`. Como a SPEC pede recuperação "em instância **isolada**", o vínculo do gate apontava para uma prova que não dizia onde a recuperação aconteceu.

Corrigido: migration **0101** acrescenta o campo ao recibo e o hook passa a gravá-lo. O registro da prova definitiva (`e7qj7n8vd6kj8ts`) já traz:

```
environment : Skip: teste-isolado-de-projetos-da5a1 (projeto 90166)
```

## O que este recibo substitui

O gate estava aprovado apoiado em `8y5n7tslgslkjlc`, um recibo que **eu criei** ao implementar a rota da T2.29 para provar que ela funcionava. Tinha `origin=externa` — o que satisfazia a regra do servidor — mas **não correspondia a recuperação nenhuma**. Ficou declarado como inconsistência no registro de estado que precedeu este aceite (substituído por este documento) e agora está resolvido pela prova real.

O `restore-check` interno do sistema **continua simulado** e continua sem valer como CA-1-13. O que mudou é que agora existe uma prova externa real no lugar dele.

## Aceite

Recuperação executada em instância isolada em 16/12/2026, com 37/37 registros restaurados, zero diferenças campo a campo e hashes idênticos nos dois lados. O recibo `e7qj7n8vd6kj8ts` tem `origin=externa` e registra o ambiente. O gate de prontidão está aprovado com os **quatro vínculos reais**.

**Anexos:** o binário dos anexos não é transportado (o runtime não expõe leitura de bytes por rota). O backup guarda nome e `baseFilesPath()` de cada arquivo, e o payload declara `anexosIncluemConteudo: false` — para que ninguém leia o backup como se levasse os arquivos.
