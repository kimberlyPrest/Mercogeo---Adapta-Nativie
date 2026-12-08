# ACEITE T2.23 — Exportar memória técnica conferível pela interface

**Data:** 08/12/2026 · **SPEC:** SPEC-2-008 · **CA-2-16; UX-F2-008**
**Provas:** GREEN-P2-008C / REG-P2-008 + UX-008-EXP
**Preview/Produção:** 0.0.307 (`b977bcc`) · QA PASS · **31/31 provas** no servidor real

---

## O que a task entrega

Da versão **congelada**, um ZIP com quatro arquivos:

| Arquivo | Serve para |
|---|---|
| `memoria-tecnica.json` | o documento completo: itens, composições, entradas, recursos, passos, ajustes, confirmação |
| `quantitativos.csv` | **"o insumo está certo?"** — uma linha por item × recurso |
| `passos.csv` | **"de onde veio esse número?"** — uma linha por passo do cálculo |
| `RECIBO.json` | versão, cliente, autor, data e o SHA-256 de cada arquivo |

## A decisão de formato — por que dois CSVs

O congelado tem 4 níveis aninhados:

```
item → composição → recurso / entrada → passo
```

Um CSV só obriga a escolher um nível e perder o outro. O Paulo decidiu em
08/12/2026: **"a entrega dos csvs no mesmo download para facilitar a conferencia"**.
As duas conferências humanas vivem em arquivos diferentes, e obrigar a baixar
duas vezes faria uma delas não acontecer.

### O que sai em cada um (dados reais da fixture)

```csv
# quantitativos.csv
item;codigo;versao_composicao;quantidade;unidade_quantidade;recurso;unidade_recurso;coeficiente;quantidade_recurso;unidade_resultado;resultado_item
1;DEMO-T26-CALCULO;1;1100;m2;R-AREIA;kg;1.5;1650;m2;1500.00
```

```csv
# passos.csv
item;codigo;passo;operacao;valor_a;unidade_a;origem_a;valor_b;unidade_b;origem_b;resultado;unidade_resultado;exato
1;DEMO-T26-CALCULO;1;multiplicacao;1000;m2;area;1.5;1;1.5;1500;m2;sim
```

Separador **`;`** porque no Excel pt-BR a vírgula é decimal: com `,`, a planilha
joga a linha inteira numa coluna só e o arquivo "não abre".

## Só o congelado é exportável

Exportar rascunho seria exportar uma opinião. O congelado é o documento que
alguém aprovou. A rota recusa `409 not_frozen` **mesmo por chamada direta** —
esconder o botão não é impedir.

## Por que o hash é por arquivo, e não do ZIP

O ZIP carrega data/hora nos cabeçalhos: gerar de novo dá bytes diferentes ainda
que o conteúdo seja idêntico. O hash do ZIP não confere nada. Já o hash de cada
arquivo é verificável: a pessoa extrai e roda `sha256sum quantitativos.csv`.

## 🔴 O bug que quase passou: hash no cabeçalho não chega ao navegador

A primeira versão lia `X-Content-SHA256` e `X-Frozen-Version` dos cabeçalhos da
resposta. **Funcionava por `curl` e não no navegador.**

O backend está em outro domínio (`...shrd02.internal.goskip.dev`) e, por CORS, o
JavaScript só enxerga os cabeçalhos que o servidor declara em
`Access-Control-Expose-Headers`. Os nossos não estavam lá.

O sintoma era **silencioso**: a tela dizia "Arquivo gerado" e mostrava
**"versão 0"** sem hash nenhum. Nenhum erro, nenhum aviso.

**Correção:** o hash e a versão vêm do **recibo gravado no banco** — que é a
fonte da verdade auditável de qualquer jeito. A tela mostra o recibo, não um
cabeçalho de transporte.

> Lição: um valor que "existe no `curl`" não existe na tela. Testar onde o
> usuário vê, não onde é mais fácil testar.

## 🔴 Outro achado: quantidade com zero inútil

Primeira execução saiu `1650.0` onde a conta é `1100 × 1.5 = 1650`. O zero à
direita não acrescenta informação e faz o engenheiro conferir um número que
parece impreciso. Corrigido em `fmtDec` (remove zeros à direita).

## 🔴 E o nome de quem confirmou

O congelado guarda **`8r4xx6c79pbsrz1`**, não o nome. Num arquivo que circula
fora do sistema, o ID não diz nada a quem lê. A exportação resolve para
**"QA Engenharia"** e mantém o ID junto, para rastreio.

O recibo também trazia `codigo`/`titulo` vazios: esses campos **não existem** na
coleção `opportunities`. Os reais são `customer_name`, `location` e
`service_family` — agora no recibo e no nome do arquivo
(`memoria-tecnica-Cliente-sintetico-T2-20-v2.zip`).

## Provas — 31/31 no servidor real

```
OK  sem token -> 401
OK  sem opportunity -> 400 opportunity_required
OK  oportunidade inexistente -> 404 opportunity_not_found
OK  rascunho nao exporta -> 409 not_frozen
OK  exportar congelado -> 200
OK  content-type zip: application/zip
OK  cabecalho traz a versao: 2
OK  zip: 4976 bytes
OK  zip integro (CRC de cada arquivo)
OK  tem memoria-tecnica.json / quantitativos.csv / passos.csv / RECIBO.json
OK  hash de memoria-tecnica.json confere        (conferido com hashlib)
OK  hash de quantitativos.csv confere
OK  hash de passos.csv confere
OK  tamanho de cada arquivo confere
OK  json: versao congelada 2
OK  json: tem itens / tem resultados
OK  json: nao tem custo/preco
OK  json: confirmadoPor e NOME, nao id          -> 'QA Engenharia'
OK  json: traz o id junto (rastreio)
OK  quantitativos/passos: cabecalho + dado
OK  csv usa ; como separador
OK  quantitativos traz o recurso (R-AREIA)
OK  passos traz o calculo (multiplicacao, 1500)
OK  recibo registrado
```

Os hashes foram conferidos com **`hashlib` do Python**, não com a nossa própria
implementação — um teste que confere a implementação com ela mesma não prova nada.

## Prova na tela (conta não-dona, 0.0.307)

```
root: 50159 bytes · errs: []
botão "Baixar memória técnica (ZIP)": presente
clique -> blob de 4976 bytes, type application/zip
tela: "Arquivo gerado"
      memoria-tecnica-t4ck3kou974huwc.zip · 5 KB · versão 2
      1 item(ns) · 1 recurso(s) · 1 passo(s) · recibo registrado
      SHA-256: cabe828b9538bf5c7fa0338567b96522748ac8df731d00bee71e59117263bcd6
```

O hash mostrado na tela é **idêntico** ao `payload_hash` do recibo no banco.

## Arquivos entregues

**Backend**
- `migrations/0092_recibo_exportacao.js` — `dimensioning_export_receipts` (run, versão congelada, formato, hash, bytes, counts, autor)
- `hooks/dimensioning_export.js` — `GET /backend/v1/dimensioning/export` (ZIP escrito à mão: o runtime não tem CRC32 nem compressão)

**Front**
- `services/dimensioningExport.ts` — download por Blob + leitura do recibo
- `components/dimensioning/ExportPanel.tsx` — painel com a lista do que vai dentro
- `components/dimensioning/SolutionBuilder.tsx` — só aparece sobre o congelado

**Testes**
- `work/mercogeo-adapta/t223/provas.py` — 31 provas

## Armadilhas de plataforma encontradas

1. **`Blob` não existe** no runtime do Skip: `ReferenceError: Blob is not defined`.
   A assinatura é `e.blob(status, contentType, bytes)` — **três argumentos**, não
   um objeto `Blob` do navegador.
2. **Declaração de topo é reprovada**: o QA pega
   *"top-level declarations are referenced inside callbacks — JSVM executes
   callbacks in a separate VM pool"*. Todo o ZIP/CRC32/CSV teve que ir **inline**
   dentro do callback da rota.
3. **`skip_file_delete` de hook quebra o `apply_changes`** ("file not found on
   pod"): recriar o arquivo, aplicar, apagar de novo.
4. **`$security.sha256` existe e está correto** (`abc` → `ba7816bf...`, vetor
   conhecido). `crc32` não existe — foi implementado em JS.

## ACEITE DO PAULO — 08/12/2026

Decisão de formato pedida por mim e tomada por ele:

> "Então vamos seguir com isso, a entrega dos csvs no mesmo download para
> facilitar a conferencia"

Teste humano pendente do botão na aba Dimensionamento.
