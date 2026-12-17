# AP-2026-12-17-0106 — No Skip, o tipo do campo não se pergunta ao schema: a leitura se decide pelo formato do valor

- Status: candidato
- Escopo: projeto do cliente
- Task/SPEC: T2.27 — SPEC-2-001 (CA-1-13, backup e recuperação); rotas `GET /backup/export` e `POST /import/backup`
- Sinal: três armadilhas do runtime, medidas com sonda durante a recuperação real — nenhuma delas o QA do Skip detecta. (1) **`col.fields[i].type` não é texto, é função nativa** (`reflect.methodValueCall`): toda comparação `campo.tipo === 'json'` dava sempre falso e o campo caía no ramo de texto; medido nos 20 campos da coleção, sem exceção. (2) **`record.get()` num campo `json` devolve os BYTES** (`[123,34,...]`), não o objeto — o export gravava esse lixo no backup. (3) **`getStringSlice()` num campo de texto devolve `['']`** — lista com string vazia; tratada como "campo de arquivo", **zerou 248 campos** numa importação e o import reportava sucesso. A ordem que funciona é `getString` (UTF-8 correto) → `parse` se começar com `{`/`[` → `get` para number/boolean e para a lista de strings de um campo `file`. Decodificar os bytes à mão corrompe acento (`"Visita técnica"` virava `"Visita tÃcnica"`).
- Evidência: `05_entregas/fase-2/evidencias/t2-27/ACEITE-T2.27.md` ("Por que as tentativas anteriores falhavam — três defeitos reais de plataforma"); `STATUS.md` (T2.27); `changelog.md` 2026-12-16; recibo `e7qj7n8vd6kj8ts` com 37/37 registros e hash idêntico nos dois lados (projeto 90166) depois das correções.
- Regra reutilizável: em leitura genérica de coleção no Skip, não perguntar o tipo ao schema — decidir pelo formato do valor lido (`getString` primeiro) e nunca usar `getStringSlice` para detectar campo de arquivo sem checar lista vazia (`['']`). Provar export/import com contagem de campos preenchidos antes e depois, não com o status de sucesso da rota.
- Quando aplicar: qualquer export/import, backup, cópia entre ambientes ou leitura que percorra coleção sem conhecer o schema; toda importação que "passa" sem conferir campo a campo.
- Quando não aplicar: leitura de campo escalar cujo tipo é conhecido no código (`getString`/`getFloat` direto), onde não há decisão por tipo.
- Confiança: alta — as três armadilhas foram medidas em sonda no pod e o resultado final foi provado por comparação campo a campo com hash idêntico.
- Privacidade: sem segredo, dado pessoal ou conteúdo bruto.
