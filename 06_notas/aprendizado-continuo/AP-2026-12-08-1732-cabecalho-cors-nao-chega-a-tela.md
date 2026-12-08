# AP-2026-12-08-1732 — Valor que só existe no `curl` não existe na tela (CORS e cabeçalhos)

- Status: candidato
- Escopo: projeto do cliente
- Task/SPEC: T2.23 / SPEC-2-008 (CA-2-16; UX-F2-008)
- Sinal: a primeira versão da exportação lia `X-Content-SHA256` e `X-Frozen-Version` dos cabeçalhos da resposta. **Funcionava por `curl` e não no navegador**: o backend está em outro domínio (`...shrd02.internal.goskip.dev`) e o JavaScript só enxerga os cabeçalhos que o servidor declara em `Access-Control-Expose-Headers` — os nossos não estavam lá. O sintoma era silencioso: a tela dizia "Arquivo gerado", mostrava "versão 0" e nenhum hash, sem erro nenhum. Corrigido lendo o **recibo gravado no banco** (`dimensioning_export_receipts`, migration 0092), que é a fonte auditável de qualquer forma. Na mesma entrega, dois ajustes de borda: quantidade saía `1650.0` (zero à direita inútil, corrigido em `fmtDec`) e o recibo tentava `code`/`title` em `opportunities`, campos que **não existem** — os reais são `customer_name`, `location` e `service_family`.
- Evidência: `05_entregas/fase-2/evidencias/t2-23/ACEITE-T2.23.md` ("O bug que quase passou: hash no cabeçalho não chega ao navegador"; 31/31 provas com hashes conferidos por `hashlib`, prova na tela 0.0.307/`b977bcc`).
- Regra reutilizável: dado que o front precisa exibir (versão, hash, contagem, validade) sai do **corpo da resposta ou de um registro consultável**, nunca de cabeçalho — e a prova de tela tem de ser feita no navegador, não por `curl`; antes de usar nome de campo de uma coleção, conferir em `skip_cloud_get_collection_details`.
- Quando aplicar: qualquer resposta consumida por JavaScript de outro domínio (backend Skip/API separada), download de arquivo, envio de versão/hash/expiração para a interface.
- Quando não aplicar: chamada servidor-a-servidor, onde os cabeçalhos são lidos mesmo; e conteúdo já carregado por uma segunda rota de leitura bem-sucedida.
- Confiança: alta — sintoma reproduzido, causa confirmada (CORS) e correção provada com o hash da tela igual ao `payload_hash` do recibo.
- Privacidade: sem segredo, dado pessoal ou conteúdo bruto.
