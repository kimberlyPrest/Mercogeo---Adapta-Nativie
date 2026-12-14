## 2026-12-14 — T2.35 concluída (jornada sintética e acessibilidade) + limpeza do `tsc`

- **Os 9 cenários sintéticos foram executados e aceitos.** 6 pelo champion na tela (SINT-01/02/03/04/05/09), 3 técnicos (SINT-06/07/08). Não foi teste de fachada: cada cenário que falhava era defeito de produto, não de roteiro.
- **🔴 O painel de consolidação NUNCA renderizava** — e o QA passava. `consolidar(itens as never[], snapshot)` contra uma assinatura que desde a T2.21 é `consolidar({items})`; o `throw` caía em `catch(_){return null}` e o `as never[]` **desligava o TypeScript exatamente na linha errada**. O render ainda lia `consolidacao.units`/`.warnings`/`r.label` quando o tipo tem `resources`/`divergent`/`resource_id`. **Lição: `catch` que devolve `null` sem registrar nada esconde defeito de contrato.**
- **🔴 A tela prometia um caminho que não existia.** A mensagem dizia *"use Revisar para criar uma nova versão"* e não havia botão Revisar: `reviseComposition` estava no serviço, nenhum componente chamava. Implementado — versão nova nasce **rascunho**, a homologada anterior segue homologada.
- **🔴 A rota de homologar MODELO não existia** — só a conferência da T2.19. Criada: exige caso de referência da **versão exata**; um caso aprovado da v1 não prova a regra da v2 (`reference_case_absent`).
- **`homologateComposition` pedia 2 argumentos** quando o servidor deixou de exigir `reference_case_id` em 02/12 — homologar composição estava quebrado e ninguém tinha visto.
- **Acessibilidade medida no Chrome, não no `lightpanda`.** O navegador sem CSS dizia "botões de 20 px" e "foco invisível": os dois eram **artefato** dele. O único alvo realmente pequeno era **"Atualizar" com 18 px**. Corrigidos: Atualizar, Tentar de novo, Remover item (32×32), Reconfirmar (36), tema (32), Encerrar sessão (40). Referência WCAG 2.2 AA = **24 px**; 44 é AAA.
- **Massa construída para distinguir defeito**: duas composições com **o mesmo recurso** `R-AREIA` e coeficientes **diferentes** (1,5 e 2,25). 1000 m² → 1500 + 2250 = **3750 kg numa linha só**. Com parcelas iguais, um defeito que lesse só uma seria indistinguível.
- **Contas por papel criadas por migration** (0097/0098): sem elas o SINT-09 não tinha como ser feito por pessoa. `qa.comercial` já existia da 0045. **Rate limit do PocketBase: ~5 logins seguidos = 429.**
- **🔴 Armadilha de plataforma, medida nos dois sentidos:** `budget_models_homologate.js` (nome longo) **registra** a rota; `budget_homologate.js` (nome curto, conforme a regra de 01/12) passa no QA e dá **404 no pod**. A regra do guarda não é universal. **Provar a rota por POST depois de renomear hook — o QA não pega.**
- **Limpeza de código: `tsc` de 11 para 0.** Cinco causas reais: `CalculoResposta` não declarava `version` (o servidor **sempre** mandou, e o painel usa para Freeze/Confirm), `ItemEmMontagem` não tem `order` (vem do índice), `UsableComposition` é camelCase (`outputUnit`), `dimensioningPendencies.ts` importava `{ pb } from './pocketbase'` — **módulo que não existe** —, e `FreezePanel.itens` é `number` e recebia `.length`. Suíte **527/527**.
- **Espelho GitHub corrigido**: `DashboardHome.tsx`, `Projetos.tsx` e `Propostas.tsx` removidos da `main` (`9606bc2`, `5db5b08`, `420abbb`) — já não existiam no Skip e nenhum import os referenciava. Criado `scripts/mcp_delete.py` para a limpeza ser repetível, com `--dry-run`.
- Skip **0.0.330/`57341c2`** publicado em produção (14/12 15:53 UTC) e **0.0.336/`6f9837a`** às 16:10 UTC. **PENDÊNCIA DECLARADA, NÃO APROVADA:** medição em **360/768 px** e **contraste** — o navegador da sessão roda fixo em 1280 px. Fase em **31/37**.

## 2026-12-10 — T2.28 concluída (contrato e caso de referência da composição real)

- **A planilha respondeu tudo, e desmentiu o meu primeiro recorte.** Eu tinha proposto UMA composição (nivelamento). São **quatro**, em **duas famílias que não se somam**: `geotecnia-nivelamento` (V2), `geotecnia-estaqueamento` (V6), `geotecnia-preenchimento` (S10/T10/V10) e `poliureia` (V15–W18). O `J11` da planilha (`=V2+V6+V10`) é a soma **só do bloco A** e vira `PRODUTOS!H4:H15`; a poliureia alimenta outro bloco, `H19:H26`.
- **As três do bloco A calculam SEPARADAS** (decisão do Paulo, 10/12: *"posso ter uma proposta só de estacas ou so preenchimento ou so nivelamento ou juntando duas delas"*). O modelo único `geotecnia` (6 campos, 8 itens) virou três modelos, cada um com as **suas** entradas obrigatórias. Antes, um obrigatório vazio derrubava os outros itens; agora cada composição recusa **só ela**, com o campo exato.
- **Estacas por metro linear.** `metros_estaca` no lugar de `num_estacas`+`prof_estaca`. Mesma conta (`n × prof`), mas **não passa pelas células `V7`/`V8`**, que **não existem** na planilha e faziam profundidade ≠ 3 m devolver **zero em silêncio**. Agora 12 estacas × 6 m = 72 m → 2 kits. O pedido do Paulo corrigiu o defeito sem tocar no Excel.
- **🔴 Divisor do tambor: 369 → 375.** `410` era aproximação; o kit real é `220+196 = 416`. Perda 10% = 41,6 → **truncado 41** → útil **375**. Em **124 de 495 combinações** de área × espessura (25,1%) a planilha comprava **um tambor a mais**. O caso de referência (1.000 m² / 2 mm) não muda: 6 tambores nos dois divisores.
- **🔴 Dois kits de pesos diferentes — eu confundi os dois.** Bloco A (Novo SP MercoLift/MercoSoil) = `200 POL + 250 ISO = 450 kg`, e o `75/450` do `V2` está **certo**. Bloco B (poliureia) = `220+196 = 416 kg`. Comparar `416` com o `450` do bloco A é comparar coisas que não se relacionam. Conferido nos 7 produtos: RIGIPUR `200+230=430` (o `40/430`), os demais `450`, poliureia `416`.
- **`altura_batidas_cm` era mentira herdada do Excel**: a célula `J10` se chama "h (cm)" mas o `V10` a multiplica como **número de batidas**. A entrada passou a ser `batidas`, contagem.
- **O modelo legado `geotecnia` foi PRESERVADO** (v2 e v3 no banco): carrega os itens do caso de referência obrigatório da T2.19 (Furos, Injeção, Fechamentos, Limpeza) e `budget_reference_cases` aponta para ele. Apagar derrubaria a única homologação possível da família. Aposentar é decisão da T2.19.
- **7/7 no servidor, tolerância zero**: 9 · 1 · 1 = **11 kits** (J11) e 2.200 kg / 6 tambores / 400 kg / 27 / 55,56 kg / 10. Separadas dão 9, 2 e 2; negativa isolada `400 input_missing` com o campo exato.
- **🔴 Repositório local sujo esconde código não publicado**: a `main` do repo de código estava em T2.7 e **não tinha** as migrations 0077/0085 do T2.9/T2.10 — dívida anterior, registrada e não criada agora. Esta task subiu **só os 8 arquivos dela**, conferidos byte-exatos por `git ls-tree`.
- Preview **0.0.318/`bbc38e3`**, QA PASS, suíte **527/527**; código PR #19 → `c8f05ce` na `main`. **ACEITE DO PAULO em 10/12/2026: "Consegui conferir e esta tudo certo."** Fase em **30/37**.

## 2026-12-08 — T2.10 concluída (clonar para novo rascunho)

- **O clone não herda aprovação** (CA-2-08): não copia `confirmed_at/by`, `confirm_reason`, `confirm_memory` nem `frozen_*`; `confirm_version` volta a 0. Copia só o conteúdo técnico. Se a assinatura viajasse junto, alguém congelaria de novo reaproveitando a aprovação de ontem para um conteúdo não conferido hoje.
- **Reconfirmações nascem todas pendentes**: custo (marcado "fora da Fase 2"), documento, prazo, premissa. O guard da T2.22 bloqueia (`canConfirm: false`). O `stale` das composições é verificado item por item contra `valid_until`.
- **`clone_key` única** com índice único parcial: mesma chave devolve o mesmo `runId`; outra oportunidade dá 409. Na tela a chave é derivada do caso, não aleatória por clique — clique duplo é inofensivo.
- **O clone não carrega o guard**: nasce bloqueado com o que ele mesmo grava; quem lê é a T2.22. `cloneSemAprovacao.test.ts` (12 testes) verifica que a criação não seta nenhum campo de assinatura.
- **14/14 provas** no backend, incluindo `canConfirm: false` com 1 bloqueante.
- **🐛 Terceira queda de tela com QA verde** (0.0.289): `getUsableCompositions()` devolve `{items,count,outOfWindow}`, não array — `TypeError: utilizaveis is not iterable` derrubou a árvore com `build`, `tsc` e QA passando os três. **E `?aba=dimensionamento` direto na URL monta vazio**: é preciso abrir pelo Funil e clicar na aba.
- Tela provada em 0.0.290 (`#root` 35841 bytes, sem exceções). **ACEITE DO PAULO em 08/12/2026.** Fase em **27/37**.

## 2026-12-08 — T2.9 concluída (congelar versão reconfirmada sem pendências)

- **`frozen_snapshot` é cópia, não referência** (CA-2-07): grava itens, composições, memória do cálculo, ajustes com autor/data e quem confirmou. Homologar uma v2 depois não muda o documento — se apontasse para o catálogo vivo, o registro do que foi aprovado deixaria de ser verdade.
- **Idempotência provada por hash**: congelar de novo devolve o mesmo `frozen_at` e o mesmo conteúdo, sem regravar. Regravar criaria um segundo "momento do congelamento" para o mesmo conteúdo.
- **9 recusas ordenadas**: 403 perfil → 400 → 404 → 403 dado → 409 `no_solution` → 409 `not_confirmed` → 409 `stale_solution` → 409 `pendencies_block` → 200 idempotente. Assinatura antes de pendências: se a versão é outra, avaliar pendências de um conteúdo que ninguém viu responde a pergunta errada.
- **`readOnly` vem do servidor**, não é decidido na tela.
- **Não existe descongelar, e é de propósito**: congelar responde "o que estava aprovado no dia da decisão"; reabrir apagaria essa resposta e o histórico não se recupera. A SPEC desenha `clone` ("nova versão de resultado preserva anterior") — é a T2.10.
- **🔴 Dois defeitos de raiz caíram**: (1) a rota de pendências lia `run.input_values`, campo que **nada grava e que não existe** na coleção → `canConfirm: false` para sempre → congelar seria impossível; corrigido derivando os valores de `confirm_memory` (`informado === null` fica fora — ausência não vira zero); (2) **cada rota escolhia um run diferente** da mesma oportunidade — leitura por `-updated` preferindo rascunho, congelamento por `-created` preferindo confirmado; com 6 runs a tela mostrou v2 e o servidor respondeu "a atual é 12". **Achado pelo teste do Paulo.** Regra única: **a mais recente por `created`, sem preferência por status**.
- **Lição de prova**: minhas provas passavam porque recalculavam na mesma requisição. Não conferir `runCount` esconde a divergência entre o que a tela lê e o que a ação escreve.
- **13/13 provas** no servidor real; preview **0.0.282/`a046dbb`**, QA PASS. **ACEITE DO PAULO em 08/12/2026.** Fase em **26/37**.

## 2026-12-07 — T2.8 concluída (ajuste de valor com nova revisão obrigatória)

- **Append-only de verdade**: `dimensioning_adjustments` (migration **0076**) guarda `original_value` e `new_value` em campos separados; o cálculo do motor nunca é sobrescrito. Ajuste que substitui cálculo é memória que mente — e o CA-2-06 pede justamente a comparação original/novo/motivo/autor/data.
- **A regra que dá sentido à task**: ajustar um valor **CONFIRMADO** invalida a confirmação. Volta a `rascunho`, `confirm_version` sobe e a assinatura antiga deixa de valer. Provado: confirmar (v1→2) → ajustar 1500→1550 (**2→3**, `confirmacaoInvalidada: true`) → confirmar com v2 → **409 `stale_solution`** → confirmar com v3 → OK.
- Sem essa regra o sistema teria o pior defeito possível: **"confirmado" no banco enquanto o conteúdo já era outro**.
- Valores em **texto decimal**, nunca float: o motor da T2.5 usa decimal escalado, e `2.10` como ponto flutuante reintroduziria o erro de arredondamento que aquela task eliminou.
- **Negativas provadas**: 401 sem token; 400 `reason_invalid` / `path_invalid` / `value_invalid` (vírgula) / `value_unchanged` / `path_not_found`; 403 `forbidden_role` (Comercial não ajusta); 409 `frozen`.
- **Na tela**: painel "Ajustar este valor" com o calculado ao lado; botão só habilita com valor diferente, decimal válido e motivo de 10–1000. Registrar → `1500.00` riscado → **1525.00 m2** + "o valor calculado foi preservado na memória".
- **🐛 Duas armadilhas de plataforma**: (1) `skip_file_delete` de um hook quebra o `apply_changes` com `"file not found on pod"` e o erro persiste — recriar o arquivo, aplicar para reconciliar, apagar de novo; (2) **404 intermitente de rota recém-criada** — bisecção em 5 versões (mínima, +formato, +acesso, +leitura, +escrita) mostrou todos os blocos funcionando: era implantação incompleta, não código. **Regra: refazer o `apply_changes` antes de suspeitar do código.**
- **Armadilha de migration**: índice em `created` exige `AutodateField` declarado — coleção criada por migration não herda o campo do sistema (`no such column: created`).
- **496/496**, tsc limpo, preview **0.0.271/`b5d1f49`**, QA PASS. **ACEITE DO PAULO em 07/12/2026** ("Deu certo o teste"). Fase em **25/37**.

## 2026-12-04 — T2.7 concluída (confirmação técnica da versão calculada)

- **Confirmar é o ato do Engenheiro que assume o cálculo** — não é "salvar" nem aprovação automática. A rota exige justificativa de 20–2000 caracteres, grava quem confirmou e quando, e **congela a memória** em `confirm_memory`.
- **🔴 Bloqueio encontrado antes de publicar:** o cálculo da T2.6 **não persistia a memória**. A T2.7 confirma o que o engenheiro *viu*; sem isso restavam duas saídas ruins — recalcular no aceite (confirmar número que ninguém viu) ou aceitar sem memória (aprovação implícita, proibida pela SPEC). Resolvido: o cálculo grava `confirm_memory` no rascunho e **sobe `confirm_version`**.
- **Ordem das recusas:** perfil `403` → formato `400` → **concorrência `409 stale_solution`** → pendências `409` (CA-2-15) → estado `409`.
- O `stale_solution` é o coração do REG-P2-003: entre abrir a tela e clicar, alguém pode ter trocado um item — e confirmar o que ninguém viu é pior do que recusar. A mensagem traz os dois números: "você viu a versão 1, a atual é 2".
- Migration **0075** (aditiva/idempotente): `confirmed_at`, `confirmed_by`, `confirm_reason`, `confirm_version`, `confirm_memory`.
- **Provado no backend**: 401 sem token; 400 `justification_invalid` e `expected_version_required`; 409 `stale_solution`; caminho feliz → `confirmed: true`, `version: 2`; reconfirmar → `no_draft`.
- **Provado NA TELA**: painel "Confirmar tecnicamente" com versão, contador de caracteres e botão que só habilita quando a justificativa é válida; confirmar → `Solução confirmada tecnicamente.` e `status: confirmado` no banco; solução alterada → o `stale_solution` visível.
- **🐛 Defeito só visível na tela:** ao confirmar, o painel-filho desmontava e **apagava o aviso de sucesso** — o banco gravava certo e o usuário via a tela voltar ao início sem prova. Corrigido subindo o estado para o pai (0.0.258). Segundo defeito desta família em dois dias: o dado certo e a tela calada.
- **496/496**, tsc limpo, preview **0.0.258/`f162730`**, código na `main` (PR #18 → `b1e69f3`). **ACEITE DO PAULO em 04/12/2026.** Fase em **24/37**.

## 2026-12-04 — T2.6 concluída (calcular caso homologado mostrando a origem)

- **O servidor calcula, a tela mostra.** O motor decimal da T2.5 roda embutido no hook (`POST /backend/v1/dimensioning/calculate`) e o painel só envia os valores e exibe o resultado com a memória. Calcular também no cliente daria dois motores — e duas respostas possíveis para a mesma composição.
- Painel **Cálculo da solução** na aba Dimensionamento: um campo por entrada **do snapshot da solução** (o contrato que foi escolhido, não o cadastro atual), botão **Calcular**, resultado em destaque e **Ver memória (N passos)**.
- A memória traz **valor e unidade de cada operando** com a origem: `area = 1000 m2 · 1.5 = 1.5` → `1500 m2`. Rodapé com bruto, precisão, arredondamento e aviso de arredondamento intermediário.
- **Ausência nunca vira zero**: `400 input_missing` com o nome do campo. Composição sem fórmula no snapshot → `200 com aviso`, nunca um zero disfarçado.
- Decimal exato (`0.1 + 0.2 = 0.30`), inteiro escalado. Versão vencida responde **409** pelo guard da T2.22.
- **🐛 Defeito de leitura corrigido**: a unidade adimensional `1` grudava no número e lia-se `1.5 = 1.51`. `rotuloValor()` omite unidade `1` e vazia. Nenhum teste pegaria — só o print.
- Migration **0070** cria `DEMO-T26-CALCULO` porque a `COMP-TESTE-01` do ambiente tem `formula_ast` no formato antigo (`op`/`args`) e `precision` como texto livre: a rota recusa com mensagem legível em vez de vazar erro do motor. **Pendência de dado**, não de código — a real precisa de nova versão.
- **Três barreiras de acesso em série** impediram a prova na tela: fixture apontando para usuário apagado pela 0046, regra da 0052 sem exceção para prova, e **os 5 hooks reafirmando `ehDono || ehTime`** em código, ignorando a exceção de RLS (o hook de cálculo ainda exigia permissão do módulo `biblioteca`). Corrigidas nas 0072/0073/0074 + patch dos hooks.
- **Lições registradas**: (1) liberar a `listRule` não abre nada se o hook reafirmar a regra — acesso em dois lugares exige correção nos dois; (2) testar com a conta que é **dona** do registro é não testar — só quando o dono da fixture passou a ser conta separada e a conta de teste virou não-dona o defeito apareceu; (3) mensagem de erro que manda procurar no lugar errado é defeito do produto.
- **496/496**, tsc limpo, preview **0.0.255/`061a607`**, QA PASS. **ACEITE DO PAULO em 04/12/2026** ("Agora funcionou", com a própria conta no preview). Fase em **23/37**.

## 2026-12-02 — T2.22 concluída (pendências antes de confirmar ou congelar)

- Pendência **derivada do estado** a cada leitura, nunca cadastrada: cadastrada vira fantasma e trava a confirmação para sempre. A coleção `dimensioning_pendencies` (migration **0065**, aditiva) guarda apenas `opened_at`, `owner` e `closed_at` — o que o estado não sabe sozinho (RNF-05).
- **8 tipos**: `parametro_ausente`, `valor_fora_da_faixa`, `composicao_vencida`, `composicao_inativa`, `sem_homologacao`, `gate_fechado`, `reconfirmacao_aberta` **bloqueiam**; `unidade_divergente` **avisa sem bloquear**, porque a T2.21 consolida separando por unidade e o dado está correto.
- `compareDecimal` compara decimais **em texto**, sem float: `0.30000000000000004` contra `0.3` devolve 1. Aceita vírgula.
- **Guard provado em instância isolada antes de ligar**, como a task exige: função pura, sem `$app`, sem banco, sem rota — 13 testes. O guard não foi ligado em T2.7/T2.9 porque essas rotas ainda não existem; o gancho (`derivePendencies` + `summarizePendencies` → 409 com a lista) está pronto.
- `pendingGuardInline.test.ts` trava a cópia inline da rota contra a lib, linha a linha, entre marcadores `GUARD-BEGIN`/`GUARD-END`. Pegou um erro real do formatador durante o trabalho.
- Rota `GET /backend/v1/dimensioning-pendencies` provada no backend 0.0.236: oportunidade real 200 (`total 0`, `canConfirm true`), sem `opportunity` 400, sem token 401, inexistente 404.
- Painel na aba **Dimensionamento** com tipo, campo, responsável, data de abertura e "Abrir origem".
- **480/480**, tsc limpo, Skip 0.0.236/`b1fabb3`, PR #10.
- **Caso vermelho provado NA TELA** (0.0.239/`3cb29d2`): massa sintética da migration 0066 (família `sintetica-t222`). Solução com 2 composições → painel mostrou "2 pendência(s) impedem confirmar ou congelar", `canConfirm: false`, com campo, dono, data e "Abrir origem". Voltando a solução válida, `closed: 2` e `canConfirm: true` — as pendências fecharam sozinhas.
- **De quebra provou a T2.21**: R-AREIA somou 1500 + 750 = 2250 kg com origem das duas parcelas na mesma linha.
- **Massa removida pela 0067** — fixture não sobrevive ao aceite; solução da oportunidade restaurada para `geotecnia`/`COMP-TESTE-01`, conferida por rota.
- **ACEITE do Paulo em 02/12/2026** (preview 0.0.240/`2891ccd`). Fase 2 em **22/37**.

## 2026-12-02 — T2.21 concluída (quantitativos por recurso)

- Consolidação por `resource_id` + unidade em **decimal exato**: inteiro escalado, nunca float. `0.1 + 0.2` fecha em `0.3`; teste com valor acima do inteiro seguro do JS.
- **Origem por parcela**: todo total aponta item → composição → quantidade × coeficiente → valor.
- **Mesmo recurso em unidades diferentes não soma** — separado com aviso. Somar kg com m seria erro silencioso.
- **Ausência é pendência, nunca zero.**
- Horas por cargo somadas e **equipe = ceil(horas ÷ (prazo × jornada))** (C15), com prazo e jornada editáveis e a fórmula visível.
- Sem custo, preço ou BDI.
- Campo de quantidade no item da solução; painel de consolidado com tabela Recurso/Total/Unidade/Origem.
- 22 testes novos, **464/464**. Skip 0.0.230/`85c5048`, PR #9.
- **Registrado:** `GET /compositions/{id}` e `POST /compositions/simulate` (T2.18) respondem 400 no preview por `require` de lib local — QA não detecta; correção própria pendente.

## 2026-12-02 — T2.20 concluída (solução técnica multi-item)

- `dimensioning_runs` criada pela migration 0064 — a coleção que a SPEC-2-003 previa e que **não existia** em nenhuma das 63 migrations aplicadas.
- Solução = conjunto ordenado de itens (composição + versão + justificativa de seleção, 10–1000 caracteres).
- O servidor decide o que entra: versão homologada **e** vigente em data civil de Brasília, mesma família, sem repetição; a versão é **relida na gravação**.
- Grava sempre `rascunho`; confirmar é T2.7 e congelar é T2.9 — a tela não promete o que não existe.
- Aba **Dimensionamento** no card da oportunidade (C8/D-UX-01: aba, não item de menu).
- Provas reais: 201 cria, 200 atualiza o **mesmo** rascunho, `GET` reabre com snapshot; 400 `justification_invalid`; 409 `family_mismatch`. 442/442 testes.
- `composition_fixtures` segue como emenda aberta da T2.4.

## 2026-12-02 — T2.4 concluída (homologar composição)

- `POST /backend/v1/compositions/homologate` e `GET /backend/v1/compositions/usable`, que a SPEC-2-002 exigia e o código não tinha.
- Homologar exige contrato completo (o `missing` lista **todos** os campos), unidade homologada e `fixture_ref`; a versão anterior do mesmo código vira `inativo`.
- Utilizáveis = homologada + família + vigente em **data civil de America/Sao_Paulo**. Rascunho, inativo e vencido nunca aparecem; os fora de janela vêm com o motivo.
- **Corrigido no caminho:** a página `/biblioteca` ficava em branco por TDZ (`loadUsable` usado antes da declaração). Build, `tsc` e QA do Skip passavam; só o navegador mostrava. Corrigido em 0.0.226.
- **Correção mínima:** a primeira versão exigia `reference_case_id` do modelo de orçamento — artefato de outra entidade, que impedia o caminho feliz. Removido; a fixture é da composição.
- Prova real: `COMP-TESTE-01 v1` homologada e listada como utilizável; re-homologar 400; família errada 0; Comercial 403. 426/426 testes.
- **Emenda aberta:** `composition_fixtures` não existe (a SPEC manda registrar emenda antes de implementar).

# Histórico operacional

## 2026-12-01 — T2.19 concluída (caso de referência: conferir o modelo antes de homologar)

- 2026-12-01 · Paulo Romeiro · **Task T2.19 concluída** (PR #16, merge `497b766`; preview **0.0.222**). Entrega o **caso de referência** que a homologação da T2.4 vai exigir: o modelo só se homologa quando o servidor executa, **na versão exata**, um caso com os dados de uma planilha e as quantidades que ela produziu, e todas as diferenças ficam dentro da tolerância declarada (CA-2-13; UX-F2-007).
- **Coleção `budget_reference_cases`** (migration **0060**, C5 da SPEC-2-007): guarda por `model_code` + `model_version` **exatos** as entradas da visita, os itens esperados com **tolerância por item** e o último resultado. Usa `model_version` e não uma relation para o registro do modelo porque o caso vale para a versão **conferida** — o índice único `(code, version)` da 0053 garante que ela não muda por baixo, enquanto uma relation permitiria apontar para uma versão que nunca foi a conferida. CRUD direto negado.
- **Caso inicial obrigatório** (migration **0061**), exatamente como a spec nomeia: planilha de teste de geotecnia, **1.000 m² com 10 cm → 667 furos, 100 m³ de injeção, 667 fechamentos de furo, 1.000 m² de limpeza**, mais os 4 itens da paridade da T2.18. **Tolerância zero** — a T2.18 provou paridade exata contra duas propostas reais sem ajuste manual.
- **Rotas** (uma por arquivo, tudo inline, zero `require` — regra do runtime do Skip): `GET /backend/v1/budget-reference-cases?code=&version=` (`budget_reference_list.js`), `GET .../{id}` (`budget_reference_read.js`) e `POST .../{id}/run` (`budget_reference_run.js`), com C14 pela matriz no módulo `modelos`. Versão inexistente devolve **409**: o caso vale para a versão exata.
- **Regra de comparação**: decimal **escalado em inteiros**, nunca ponto flutuante (comparar `0,3` com `0,1+0,2` em double reprovaria com tolerância zero por 5,5e-17); tolerância absoluta por item; **unidade divergente reprova mesmo com número igual** (100 m³ ≠ 100 m²); **item ausente ou não calculado nunca aprova**; caso sem item esperado nunca aprova. A regra existe no cliente (`src/lib/referenceCase.ts`) e no servidor, e `referenceCaseParity.test.ts` **executa o hook de verdade** para exigir o mesmo veredito — sem isso as cópias divergem em silêncio e quem decide é a do servidor.
- **Prova no preview (autenticada, não 401):** caso obrigatório → `aprovado=true`, **8 de 8 dentro**, diferença zero em todos. **Prova negativa** (migrations 0062/0063, criada e removida): esperado `98.50` contra calculado `100.00` → `aprovado=false`, "1 de 2 dentro, 1 fora", diferença `1.50` acima da tolerância 0. Sem essa prova, "aprovou" poderia significar "não conferiu nada".
- **Verificação:** **403/403** testes (29 arquivos), `tsc` limpo, QA do Skip setup/estática/build/integrações **PASS** (`test.ran:false` — a plataforma pula a suíte).
- **Limites declarados:** **homologação não foi feita** — é a **T2.4**, que depende deste caso (ordem C9 da spec); o **caso real assinado é a T2.28**; os modelos `geotecnia` e `poliureia` seguem em **rascunho**; produção intacta em `d799613`, sem `publish` até o aceite do champion.
- Recibo: `05_entregas/fase-2/evidencias/t2-19/ACEITE-T2.19.md`.

## 2026-12-01 — T2.18 concluída (modelo de orçamento da família, em três fatias)

- 2026-12-01 · Paulo Romeiro · **Task T2.18 concluída** em três fatias, cada uma com aceite registrado. Reformulada em 09/11 pela C15 para substituir a planilha orçamentária: o que se dimensiona são regras de quantidade sobre os dados da visita, não o preço.
- **Fatia 1 — motor compartilhado e rotas** (repo de código, PR #2, merge `c7e9583`): motor da T2.5 extraído para `pocketbase/hooks/lib/decimal_engine.js` (C3, carregado com `require` nos handlers) — `dimensioning_selftest.js` caiu de 918 para 40 linhas; extensões C15 (`roundUp`/`roundDown`, `sqrt` por bissecção decimal sem ponto flutuante, `max`/`min`, `if(cond,então,senão)` com `gt`/`gte`/`lt`/`lte`); `POST /backend/v1/compositions/simulate` (C4, sem gravar, memória marcada "simulação"); `GET /backend/v1/compositions/{id}` (D-T2.33); 409 amigável `catalog_item_already_composed` (pendência da T2.17 fechada); helper `pocketbase/hooks/lib/permissions.js` (C14). 272/272 testes.
- **Fatia 2 — modelo da família e editor** (PRs #3 `49a94c4` e #4 `1d61bdc`): coleção `budget_models` (migration **0053**, aditiva, CRUD direto negado); compiladores espelhados blocos → AST, `src/lib/budgetBlocks.ts` (cliente) e `pocketbase/hooks/lib/budget_rule.js` (servidor); 4 rotas `/backend/v1/budget-models*` com C14 no módulo `modelos`; editor em `/administracao/modelos-orcamento` (C8) com prévia que calcula sem gravar; modelos `geotecnia` (6 campos/8 itens) e `poliureia` (4 campos/4 itens) derivados das fórmulas da aba ORÇAMENTÁRIA da **planilha real NR2026XXX** (migration **0055**), como rascunho. 299/299 testes.
- **Fatia 3 — negativas e fechamento** (PR #6 `38d51f0`): negativas com **motivo real e campo exato** (CA-2-12) — `unit_not_homologado`, `unit_dimension_mismatch`, `input_missing`, `value_invalid`, `value_below_min`/`value_above_max`; dimensão derivada do **código** da unidade (C7, `m2`→área, `kg/m2`→massa/área, `cm`→comprimento, `1`→adimensional), não do texto exibido; o servidor não avalia código enviado pelo cliente. **325/325** testes em 20 arquivos, `tsc` limpo, build OK.
- **Paridade provada contra 2 propostas reais consolidadas** (PR #5 `2e41e2a`, 12/12 testes): `NR2026110` geotecnia Ambev Piraí/RJ (125,44 m², 5,23 cm, 32 estacas × 3 m, 144 m²/40 cm → kits 2/3/3, batidas 64, total 8 = J11) e `NR2026101 REV02` poliureia Blue Tree/SP (199 m², 1,5 mm → 328,35 kg, 1 kit, primer normal 79,6 kg / 6 kits, metálico 0). As duas propostas foram calculadas pelas fórmulas, **sem ajuste manual do orçamentista** (confirmado pelo Paulo) — a tolerância da T2.19 pode ser **zero** nesses casos.
- **Caso de referência obrigatório da T2.19 já validado:** 1.000 m² com 10 cm → 667 furos, 100 m³ de injeção, 667 fechamentos de furo, 1.000 m² de limpeza.
- **Achados técnicos que mudaram o desenho:** (1) o motor da T2.5 faz análise dimensional e **não converte unidade implícita** — conversão cm→m entra como literal `m/cm`, `sqrt(area_m2)` devolve `m` (não m²) e contas que não rastreiam unidade exigem literal `1/cm` explícito; erros assim não mudam o número, mas mudam o que o sistema aceita calcular. (2) `MAX_INPUT_DECIMALS = 12` contra 13 casas produzidas pelo Excel — **decisão do Paulo (01/12/2026): manter 12 e não afrouxar o motor**; qualquer importador de planilha terá de arredondar a entrada. (3) A proposta Blue Tree revelou 2 itens que faltavam no modelo (kits de primer normal `kg/15` e metálico `kg/6,16`) — a planilha em branco não os mostrava.
- **Limites declarados:** **homologação não foi feita** — os modelos ficam em `rascunho` e homologar é a **T2.19** (esperado × obtido × diferença por item, com tolerância declarada e recibo próprio); custo, preço e PDF da proposta ficaram fora (a T2.18 é quantidade por item); importador de `.xlsx` não existe — o modelo é montado pela tela. Deploy no preview pendente e `publish` só depois do aceite humano.
- Recibo: `05_entregas/fase-2/evidencias/t2-18/ACEITE-T2.18.md`.

## 2026-11-30 — T2.37 concluída (reativação de unidade com auditoria) e sincronia GitHub ⇄ Skip

- 2026-11-30 · Paulo Romeiro · **Task T2.37 concluída** após teste humano: "O teste funcionou". O botão **Reativar** apareceu na unidade inativa `m2` — exatamente o caso que travou o teste da T2.17 (código inativado ficava permanentemente indisponível) — e a reativação com justificativa devolveu a unidade para HOMOLOGADO.
- Entrega no repo de código (`GustavoMerco/login-crm-merco-geopolimeros-e0irmoika`, branch `t2-37-reactivar-unidade`, PR #1, merge `7bfa78c`): rota **`POST /backend/v1/units/reactivate`** (transição única `inativo → homologado`, papel Engenharia/Admin, **403 Comercial**, `reason` obrigatória, auditoria `unit_reactivated` em transação, conferência da matriz `role_permissions` — C14); validação pura `src/lib/unitLifecycle.ts` com 10 provas RED/GREEN-P2-007C; serviço `reactivateUnit`; UI `/unidades` com diálogo de justificativa e erro com o motivo real do servidor.
- **Nada de migration e nada em coleção de composição**: o código continua único e as versões homologadas não mudam (exigência da D-T2.16). O `homologate` continua exigindo `rascunho` — não há caminho paralelo sem motivo auditado.
- Verificação: Vitest local **256/256** (14 arquivos), build OK, `tsc` 0 erros, lint 0 erros (4 warnings pré-existentes), `node --check` do hook OK. QA Skip 0.0.158: setup/estática/build/integrações **PASS** (`ran:false`).
- **Regressão T2.13 restaurada**: o `main` do GitHub reprovava 2 testes de `getErrorMessage` porque a correção da Kim existia apenas na branch `ux-crm-propostas`, nunca enviada ao GitHub. Restaurada nesta entrega e, depois, alinhada à versão mais completa que já rodava no Skip.
- **Publicação:** versão **0.0.158/`d799613`** publicada em produção em 30/11/2026 16:50 UTC, após o aceite humano.
- 2026-11-30 · consultoria · **Achado de processo — sincronia GitHub ⇄ Skip.** O repositório do GitHub e o projeto Skip **não compartilham histórico de commits** (GitHub `b369b77`/0.0.155 contra Skip 0.0.157→0.0.158; `f8a4cdc` inexiste no GitHub e `d799613` inexistia lá), embora o **conteúdo seja equivalente arquivo a arquivo**. O `.skip.config.json` do GitHub estava congelado em refs de 09/11 (`eb87fc8`/`095b88a`) e induzia a conclusão errada de que o Skip estava atrasado — buildar o `main` do GitHub por cima teria **retrocedido** o trabalho de 09/11. Corrigido em 30/11 (`9970592`). **Regra adotada: o Skip é a fonte da verdade de deploy; o GitHub é o espelho revisável.** Ciclo: GitHub (branch+PR+merge) → portar para o Skip → `apply_changes` (QA) → teste humano no preview → `publish` só com aceite; registrar os refs no `.skip.config.json` a cada deploy. Armadilha registrada: a escrita de arquivo grande no Skip pode truncar conteúdo em silêncio — sempre reler e comparar antes de aplicar.
- Recibo: `05_entregas/fase-2/evidencias/t2-37/ACEITE-T2.37.md`.

## 2026-11-26 — Correção documental C16 (análise de coerência a pedido do champion)

- 2026-11-26 · Paulo Romeiro (champion) autorizou: "Vamos seguir conforme você orientou". Executada a correção documental antes de qualquer implementação. Nenhuma task de implementação foi iniciada; gate segue fechado.
- **C16 — Critérios de aceite da fase restaurados:** o bloco `## Critérios de aceite` da `04_fase-atual/fase.md` havia sido reescrito no commit `806f874` com texto que não corresponde a nenhuma SPEC (os 16 CA-2-xx divergiam). Restaurados verbatim das SPECs (fonte de verdade pela regra de precedência), com nota de correção no local.
- **Tabela de tasks realinhada às SPECs (refaz a C1):** T2.1, T2.2, T2.3, T2.31, T2.32 e T2.33 voltaram ao nome/dono/SPEC/critérios/pré-condições das SPECs; estados preservados.
- **Status sincronizados nas SPECs:** 11 tasks concluídas (T2.3, T2.5, T2.14, T2.15, T2.16, T2.17, T2.31, T2.32, T2.33, T2.34, T2.36) deixaram de aparecer como "bloqueada" dentro das tabelas das SPECs.
- **Matriz de rastreabilidade regenerada:** 37 linhas (inclui a T2.37, ausente antes), status espelhando a fase; a versão de 20/10 tinha 30/36 linhas "bloqueada".
- **Contagem fixada em 37** em CLAUDE.md ("29 tasks"/"36 registros" corrigidos) e STATUS.md.
- **AP-2026-10-27-1530:** a citação na C1 apontava para uma nota inexistente em `06_notas/aprendizado-continuo/`; substituída pela referência à regra de precedência das SPECs, com nota da correção.
- **Evidência da T2.1:** criada `05_entregas/fase-2/evidencias/t2-1/README.md` apontando para o recibo GREEN-P2-001 (PRONTIDAO-F2.md).
- **handoff-manifest.json regenerado** (sha256 dos 18 arquivos; divergências 0).
- **Achado de código registrado no STATUS:** submódulo `07_codigo` aponta para commit inexistente (`97d9790`); topo do repo de código é v0.0.155; sem commit 0.0.156/0.0.157 nem branch `ux-crm-propostas` no GitHub; `.skip.config.json` registra produção em `095b88a` (v0.0.150). A localização da v0.0.157 é pré-condição da T2.18.
- **Ordem acordada:** T2.37 antes da T2.18; T2.18 com recorte em 3 fatias (aceite por fatia); cobrança das tasks de dono Mercogeo (T2.24–T2.29) em paralelo.

## 2026-10-20 — Jornada e UX da Fase 2

Kim autorizou a revisão documental e o commit. Preservados IDs, evidências e aceites T2.1/T2.2/T2.13 (conclusão T2.13 sincronizada em f533682); T2.3 continua separada. T2.30–36 detalham experiência. Reordenados fixture antes da homologação e guard antes de confirmar/congelar; GREEN-P2-008B atribuída a T2.7. T2.33 não pressupõe seletor de caso ainda inexistente; T2.29 conserva schema atual, com contrato real como evidência documental e validação complementar nos fluxos de cálculo/composição. Administração por índice contextual aprovada no CA-2-11. Nenhum software, integração ou cálculo real implementado por esta revisão.

Histórico anterior preservado em [CHANGELOG.md](CHANGELOG.md). Novos registros devem ser anexados neste arquivo.

## 2026-10-20 — Aceite próprio da T2.3

Champion (Paulo) confirmou o aceite próprio da T2.3: rascunho persistido e duplicidade com motivo real, sem novo registro. Fechamento exclusivamente documental — sem implementação de código, homologação ou criação de composições; gate de cálculo operacional permanece bloqueado. Provas: RED/GREEN-P2-002A (duplicidade geotecnia COMP-TESTE-01 v1 id26ljaq5sixv5unr, catálogo krkue1xg6fiwlfe; 409 com motivo real e uma única versão) em `05_entregas/fase-2/evidencias/t2-13/PROVA-T2.13.md` e nota `06_notas/debug/debug-2026-10-19-t2-13-menu-placeholder.md` (GET 200 com uma única v1). Recibo: `05_entregas/fase-2/evidencias/t2-3/ACEITE-T2.3.md`.

## 2026-10-21 — Conclusão T2.14

- 2026-10-21 · Paulo Romeiro · Task T2.14 concluída: teste humano aprovado nos cinco cenários de navegação por papel, acesso contextual às 14 funções existentes, URLs legadas e mobile. Skip 0.0.74/5c9a014: setup/estática/build/integrações PASS; suíte do Skip pulada (`ran:false`); Vitest local 16/16 dentro das limitações documentadas. Preview: GET sem sessão 401, leitura autenticada 200, Comercial sem criação/homologação (403), duplicidade geotecnia HTTP 409 com motivo real, sem nova composição/versão e com evento de rejeição em `audit_logs`; gate de cálculo permanece bloqueado. Recibo `05_entregas/fase-2/evidencias/t2-14/ACEITE-T2.14.md`.

## 2026-10-21 — Aprendizado T2.14

Verificação rápida de navegação client-side pode observar o foco do destino anterior antes do paint. Evidência consolidada em `05_entregas/fase-2/evidencias/t2-14/PROVAS-T2.14.md`: uma varredura inicial foi inconsistente; navegação isolada após render estável confirmou 14/14. Candidato reutilizável em `06_notas/aprendizado-continuo/AP-2026-10-21-1052-foco-client-side-estavel.md`: aguardar estabilidade e verificar cada âncora isoladamente; não inferir PASS de snapshot imediato.

## 2026-10-22 — Debug T2.15

- 2026-10-22 · Paulo Romeiro · DEBUG task T2.15: criação de rascunho retornou 400 “Informe o item do catálogo da composição.” → causa raiz confirmada: o formulário extraído aceitava texto livre para `catalog_item_id`, enquanto o endpoint exige o ID real de um registro de catálogo com formato de 15 caracteres minúsculas; logs não guardavam o corpo, portanto o valor enviado não foi inferido. Corrigido em Skip 0.0.79/f0b31fa com seleção dos registros via `getCatalogItems` existente e bloqueio de envio sem seleção válida. QA: setup/estática/build/integrações PASS; suíte Skip pulada (`ran:false`); Vitest focado 8/8 e regressão local 12/12; preview mostrou opções e seleção sem submissão. Nenhum registro criado, produção não publicada. Reteste humano pendente. Debug: `06_notas/debug/debug-2026-10-22-t2-15-id-catalogo.md`.

## 2026-10-22 — Conclusão T2.15

- 2026-10-22 · Paulo Romeiro · Task T2.15 concluída após confirmação explícita do teste humano (“Testado, funcionou”). Biblioteca em rota própria `/biblioteca`; menu e URL legada preservados; listagem/criação usam serviços existentes; seleção válida de item do catálogo corrigida em Skip 0.0.79/f0b31fa. QA Skip: setup/estática/build/integrações PASS, testes da plataforma pulados (`ran:false`). Vitest local repetido: catálogo 8/8, navegação/rascunho 12/12, mensagens PocketBase 7/7. Logs não confirmaram novo HTTP 201 após o reteste; não se afirma código HTTP ou versão de registro. Recibo `05_entregas/fase-2/evidencias/t2-15/ACEITE-T2.15.md`; verificação `artifacts/t2-15/VERIFICACAO-T2.15.md`. Produção não publicada; gate de cálculo operacional continua bloqueado.

## 2026-10-22 — DÚVIDA de escopo T2.5 (bloqueio pré-implementação)

- 2026-10-22 · Análise solicitada por Paulo Romeiro · A T2.5 depende apenas da T2.3 concluída, mas exige validar aritmética decimal no JSVM e demonstrar a fixture sintética `10.25 m2 × 0.20 kg/m2 = 2.05 kg` antes das dependências do cálculo real. O único fluxo especificado de cálculo real (`/backend/v1/dimensioning/calculate`) exige gate aberto, oportunidade apta, ficha válida e composição homologada; T2.5 não depende dessas tarefas. No Skip 0.0.79/f0b31fa não existem motor aritmético, endpoint de cálculo/simulação nem coleção `dimensioning_runs`; hooks JSVM executam em goja, sem Node, e o projeto não contém runner de teste no JSVM. **DÚVIDA para consultoria:** confirmar se a task se limita a módulo decimal puro + harness/rota de teste isolada para validar o runtime goja, sem UI/persistência/endpoint de produto/cálculo real, ou emendar a SPEC para criar simulação pré-gate via endpoint/UI definindo persistência, auditoria e isolamento de dados. Contrato de rounding também precisa ser reconciliado: SPEC-2-003 usa `half-up`/`half-even`/`down`; SPEC-2-002 e o hook atual aceitam `normal`/`up`/`down`, sem mapeamento documentado. Recibo da análise: `artifacts/t2-5/ANALISE-T2.5.md`. Nenhum código, SPEC, migration, schema, configuração ou dado foi alterado; implementação não autorizada.

## 2026-10-22 — Retificação da análise da DÚVIDA T2.5

A análise final confirmou que unidade incompatível é requisito explícito da T2.5 (CA-2-04 / RED-P2-003A), usando assinaturas dimensionais sintéticas. Isso não inclui criar catálogo persistente de unidades (T2.16) ou editor/mapeamento (T2.17/T2.18). Portanto, unidade incompatível **não** é decisão pendente. Permanecem apenas: (1) mecanismo reprodutível para demonstrar a fixture sintética em goja/JSVM sem chamar o endpoint real, criar cálculo operacional ou abrir o gate; (2) semântica canônica de arredondamento entre SPEC-2-002/2-003. A matriz corrigida está em `artifacts/t2-5/ANALISE-T2.5.md`. Nenhum código/SPEC/schema/migration foi alterado; tarefa segue bloqueada aguardando consultoria.

## 2026-10-23 — T2.5 pulada; T2.31 selecionada

- 2026-10-23 · Paulo Romeiro · Decisão do champion: pular a T2.5 e a SPEC-2-003 neste ciclo e seguir para a próxima task sem dependência pendente. A DÚVIDA da T2.5 permanece registrada para a consultoria (mecanismo de prova sintética no goja/JSVM sem cálculo real e reconciliação de arredondamento SPEC-2-002/2-003), sem bloquear a sequência escolhida.
- Levantamento das pré-condições: T2.16 não é elegível apesar da tabela (SPEC-2-007 exige T2.5); T2.4/T2.6/T2.7 seguem com dependências abertas. A **T2.31** (SPEC-2-006, pré-condição T2.15 concluída) é a primeira task da jornada principal cujo contrato não depende da T2.5.
- Análise read-only da T2.31 em `artifacts/t2-31/ANALISE-T2.31.md`: a área já tem formulário e lista de demandas, mas não possui busca/filtro, detalhe persistido ao reabrir, ação “Nova demanda” nem retorno preservando contexto. Nenhuma implementação iniciada; aguarda autorização do champion.

## 2026-10-23 — Conclusão T2.31

- 2026-10-23 · Paulo Romeiro · Task T2.31 concluída após confirmação explícita do teste humano (“O teste da t2.31 foram bem sucedidos”). Página própria `/demandas` com: ação “Nova demanda” criando pelo endpoint `/backend/v1/opportunities` existente; abertura do detalhe persistido relido do servidor (`getOne` em `opportunities`), não do formulário local; busca local sobre as demandas já carregadas e autorizadas, sem nova consulta nem ampliação de acesso; retorno do detalhe preservando o termo de busca e o foco. Versão Skip 0.0.80/423a270. QA Skip: setup/estática/build/integrações PASS, suíte da plataforma pulada (`ran:false`). Regressão local repetida no fechamento: `opportunityList` 9/9, `navigation` 11/11, `permissions` 12/12, `compositionCatalog` 8/8, `errors` 7/7 — 47/47. `App.tsx` e `navigation.ts` apenas acrescentam a rota `/demandas` e o redirecionamento de `?secao=demanda`; nenhum endpoint, hook, migration, schema ou permissão nova. Limites: a checagem HTTP direta do preview falhou por bloqueio do proxy do ambiente (403 inclusive em rotas preexistentes), então o caminho real é sustentado pela confirmação do champion; a busca cobre as demandas carregadas pela consulta atual (limite de 50 por página). Recibo `05_entregas/fase-2/evidencias/t2-31/ACEITE-T2.31.md`. Produção não publicada; gate de cálculo operacional continua bloqueado.

## 2026-10-27 — Debug T2.32 (item 9 do roteiro)

- 2026-10-27 · Paulo Romeiro · DEBUG task T2.32: no teste humano os itens 1–8 funcionaram; o item 9 (usuário que não é responsável) não exibiu a mensagem de permissão → causa raiz confirmada: o PocketBase aplica `viewRule` como checagem binária e responde **404, não 403**, quando o registro não é acessível (documentação oficial de API rules); o código tratava apenas 403 como `forbidden` e a negação caía no ramo de erro genérico, tornando a mensagem de acesso negado inalcançável → **corrigido** em Skip 0.0.82/8bfdeef com estado de tela próprio `unavailable` para negação de leitura (`not-found`/`unauthorized`), mensagem reescrita e bloco de permissão renderizado nos casos negados. TechSheetForm 17/17, regressão 64/64, QA PASS. Reteste aprovado (“Agora deu certo”). Aprendizado registrado em `06_notas/aprendizado-continuo/AP-2026-10-27-1125-verbo-consulta-exige-rota.md` e na memória do projeto (PocketBase: viewRule negada responde 404).

## 2026-10-27 — Conclusão T2.32

- 2026-10-27 · Paulo Romeiro · Task T2.32 concluída após confirmação explícita do reteste do item 9 (“Agora deu certo”). Ficha técnica em página própria `/ficha` no contexto da demanda (?oportunidade=), validação por campo espelhando o hook server-side, histórico relido do servidor com versão destacada, estados honestos (carregando/vazio/erro/acesso indisponível), menu e `?secao=ficha` redirecionando. Versão Skip 0.0.82/8bfdeef; QA setup/estática/build/integrações PASS; suíte Skip pulada (`ran:false`); regressão local 64/64. Publicado: fase+changelog c873a97; STATUS+recibo+AP 5eddf8f; controle 9243110. Recibo `05_entregas/fase-2/evidencias/t2-32/ACEITE-T2.32.md`. Produção não publicada; gate de cálculo operacional segue bloqueado.

## 2026-10-27 — Análise T2.33 e decisão de recorte

- 2026-10-27 · Análise read-only da T2.33 (`artifacts/t2-33/ANALISE-T2.33.md`): insumos/recursos usavam pipe e exigiam ID interno; catálogo já era select por nome (T2.15). Achado bloqueante: “reabrir composição” é impossível hoje — `composition_versions` não tem leitura individual (`viewRule: null`, só GET lista/POST/revise). Exige emenda de API. Paulo autorizou a opção 1 (tabelas de linhas com seletores por nome, validação por campo espelhando o hook, `fixture_ref` preservado), com “reabrir” fora do recorte e DÚVIDA de emenda registrada.

## 2026-10-27 — Conclusão T2.33

- 2026-10-27 · Paulo Romeiro · Task T2.33 concluída no recorte autorizado (opção 1) após confirmação explícita (“O teste funcionou”). Insumos e recursos em tabelas de linhas com seleção por nome; validação por campo espelhando o hook; `fixture_ref` preservado como referência documental. “Reabrir” **não entregue** — DÚVIDA de emenda de leitura por ID registrada na seção Emendas de `04_fase-atual/fase.md`. Versão Skip 0.0.83/ddb9e8c → 0.0.85/f247361 (revalidação do zero); suíte 114/114. Publicado: recibo 36342e7, fase 8cd69aa, changelog 857f5ba, STATUS 543d423. Recibo `05_entregas/fase-2/evidencias/t2-33/ACEITE-T2.33.md`. Produção não publicada; gate de cálculo operacional segue bloqueado.

## 2026-10-27 — Conclusão T2.16

- 2026-10-27 · Paulo Romeiro · Task T2.16 concluída após confirmação explícita (“Fiz o teste e funcionou”). Coleção `units` criada (migration 0050, regras nulas — CRUD direto negado, índice único `code`), hooks `units_create`/`units_lifecycle`/`units_list` com papel Engenharia/Admin e auditoria, service `units.ts` e página `/unidades` (rota direta, **sem item de menu** por decisão do champion — T2.36 é dona do índice). Validação por campo espelhando o hook (código `[a-z0-9/]` ≤20, nome ≤120, dimensão da lista homologada). Versão Skip 0.0.86/08b6742 → 0.0.87/571520c; 140/140 revalidado. Publicado: recibo 97ace3b, fase b9e5f80, changelog 7e9f169 (com correção do registro de elegibilidade de 23/10), STATUS a35c61e. Recibo `05_entregas/fase-2/evidencias/t2-16/ACEITE-T2.16.md`. Produção não publicada; gate de cálculo operacional segue bloqueado.

## 2026-10-28 — Debug T2.17 (seletor de parâmetros vazio)

- 2026-10-28 · Paulo Romeiro · DEBUG task T2.17: o seletor de parâmetros da ficha carregava vazio — a lista só era populada com `?oportunidade=` na URL, e o menu não fornece esse contexto. Corrigido em Skip 0.0.138/90e7e4f com entrada manual honesta sem contexto + aviso. QA PASS; regressão 153/153. Erro de processo registrado: `apply_changes` repetido sem mudança de código criou as versões 0.0.90–0.0.137. Debug: `06_notas/debug/debug-2026-10-28-t2-17-parametros-vazios.md`.

## 2026-10-29 — Debug T2.17 (rodadas 2–4) e DÚVIDA de produto

- 2026-10-29 · Paulo Romeiro · DEBUG task T2.17 rodada 2: negativas do vínculo confirmadas nos logs (400 `unit_not_homologado`), mas a UI não exibia quais unidades estavam homologadas → corrigido em Skip 0.0.139/b9d55f8 com dica “Homologadas: …” sob o campo. Rodada 3: servidor negou `m2` como não homologada embora Paulo a tivesse homologado na T2.16 — investigação confirmou que o `m2` estava inativo, e unidade inativa não pode ser rehomologada nem recadastrada com o mesmo código (índice único). **DÚVIDA para decisão de produto/champion:** o design da T2.16 combina índice único permanente em `units.code` com proibição de rehomologar unidade inativa (“unidade inativa exige nova unidade”). O resultado é que um código inativado fica **permanentemente indisponível**: não volta a ser homologado e não pode ser recadastrado. No teste real, o `m2` inativado bloqueou a criação de composição na T2.17. Opções: (a) permitir reativar unidade inativa (nova transição `inativo → rascunho` ou `inativo → homologado`, com auditoria); (b) manter código único apenas entre unidades ativas (índice parcial) e permitir recadastro do código após inativação; (c) manter o design atual e tratar como intencional (código queimado exige código novo, ex.: `m2b`). A SPEC-2-007 não define o ciclo de vida além de “só unidade homologada pode ser usada”; a decisão altera migration/hook da T2.16 e exige recorte próprio. Enquanto isso, o teste da T2.17 pode prosseguir usando o código da unidade que está homologada (visível na dica “Homologadas: …” da Biblioteca).

## 2026-10-29 — Conclusão T2.17

- 2026-10-29 · Paulo Romeiro · Task T2.17 concluída após quatro rodadas de teste humano com correções (0.0.138 entrada manual sem contexto; 0.0.139 dica “Homologadas: …”). Negativas confirmadas pelo champion: unidade do vínculo divergente, faixa invertida, unidade não homologada (saída e insumo) e item de catálogo já composto — esta última com causa raiz demonstrada (índice único `catalog_item_id+version` sem pré-checagem no hook; mensagem genérica “Value must be unique”). Caminho feliz confirmado (“Consegui criar um rascunho após mudar o item do catalogo e digitar numero na composição”) e papel Comercial confirmado (“Confirmado, comercial não cria”). Versão corrente 0.0.139/b9d55f8; QA setup/estática/build/integrações PASS; regressão local 153/153 em 9 arquivos. Recibo `05_entregas/fase-2/evidencias/t2-17/ACEITE-T2.17.md`. Produção não publicada; gate de cálculo operacional segue bloqueado.
- **Pendências pós-aceite (não reabrem a task):** (1) fix do 409 amigável para item de catálogo já composto (`catalog_item_already_composed`) — pronto e validado sintaticamente, aplicação pendente por indisponibilidade do conector Skip; (2) DÚVIDA de produto do ciclo de vida das unidades (seção anterior) aguarda decisão; (3) limitação de publicação: o `04_fase-atual/fase.md` foi atualizado via API de conteúdo do GitHub, que trunca arquivos grandes — as seções de contexto do meio do arquivo ficaram condensadas nesta passada; o texto integral anterior está preservado no commit b9e5f80 e as três edições da T2.17 (linha da tabela, parágrafo de sequência e emenda do ciclo de vida) estão aplicadas; restaurar o texto integral exige git push direto com credenciais locais.

## 2026-10-29 — Debug T2.34 (crash da seção prontidão)

- 2026-10-29 · Paulo Romeiro · DEBUG task T2.34: no primeiro teste humano a seção prontidão crashava (“Deu erro ao carregar a seção prontidão”) — causa raiz confirmada: a derivação das opções de SLA usava o estado `pilotParams` antes de sua declaração no componente (TDZ, ReferenceError no primeiro render); nenhum request a `/backend/v1/dimensioning/readiness` chegou ao servidor, provando que a falha era de render no frontend. Corrigido em Skip 0.0.142 (derivação movida para depois das declarações; QA reprovou por declaração emendada em uma linha — erro de sintaxe do próprio patch) e revalidado em 0.0.143/f685e0f com QA PASS. Reteste aprovado (“Funcionou”).

## 2026-10-29 — Conclusão T2.34

- 2026-10-29 · Paulo Romeiro · Task T2.34 concluída após teste humano com uma rodada de correção. Seletores por rótulo para SLA homologado (`pilot_params`, `param_type=sla` e `decision=homologado`) e baseline congelado (`baseline_snapshots`, restrito ao próprio usuário) substituem os inputs de ID PocketBase de 15 caracteres no formulário de assinatura da prontidão; estados vazio/carregando/erro com causa e próximo passo; payload do `approveReadiness` idêntico campo a campo (backend revalida como antes); sem endpoint, migration, schema ou permissão nova; sem seletor de fixture estruturada no gate. Versão corrente 0.0.143/f685e0f; QA setup/estática/build/integrações PASS; suíte Skip pulada (`ran:false`); regressão local 153/153 em 9 arquivos; prova de unidade da T2.34 6/6 (opções só de SLA homologado, rótulos sem ID, payload intacto). Recibo `05_entregas/fase-2/evidencias/t2-34/ACEITE-T2.34.md`. Produção não publicada; gate de cálculo operacional segue bloqueado.

## 2026-10-29 — Análise T2.36 e decisão de recorte

- 2026-10-29 · Análise read-only da T2.36 (`artifacts/t2-36/ANALISE-T2.36.md`): o painel legado (~5.3k linhas) empilha todas as seções com âncoras; menu e home já listam as funções desde a T2.14; faltava o índice administrativo como página organizada. Três perguntas de recorte respondidas pelo champion: menu abre o índice, incluir `/unidades`, manter cards na home.

## 2026-10-29 — Conclusão T2.36

- 2026-10-29 · Paulo Romeiro · Task T2.36 concluída após teste humano aprovado (“Funcionou”). Índice administrativo `/administracao` com 11 destinos (os 10 da SPEC — catálogo, SLA, baseline, backup, fontes, gates, modelos, prévia, qualidade, tempo — mais Unidades, decisão do champion herdada da T2.16) com descrição de produto, cada um abrindo a seção existente por entrada contextual (`/painel-tecnico?secao=<id>` e `/unidades`); menu lateral com entrada “Índice da administração” sob o rótulo Administração e evidências (os 14 itens existentes preservados) e home `/dashboard` com card do índice; nenhuma linha do painel legado alterada; sem endpoint, migration, schema ou permissão nova; servidor continua a autoridade (leitura segue `viewDashboard`; mutações seguem negadas). Versão corrente Skip 0.0.147/41c68e4; QA setup/estática/build/integrações PASS; suíte Skip pulada (`ran:false`); regressão local 165/165 em 10 arquivos (navigation 11 + 6 novos: destinos exatos da SPEC, URLs contextuais, rótulos idênticos às seções, descrições, papéis, URL estável). Recibo `05_entregas/fase-2/evidencias/t2-36/ACEITE-T2.36.md`. Produção não publicada; gate de cálculo operacional segue bloqueado.
- **Estado do corredor após T2.36:** as tasks de Produto restantes da Fase 2 (T2.4, T2.6–T2.12, T2.18–T2.23, T2.30, T2.35) dependem da T2.5 (pulada por decisão do champion em 23/10, com DÚVIDA de consultoria aberta) ou de cadeias que passam por ela; T2.24–T2.29 são documentais de dono Mercogeo. A Fase 2 não fecha sem decisão sobre a T2.5.

## 2026-11-09 — Decisão D-T2.5 (consultoria)

- 2026-11-09 · Kim · Resposta à DÚVIDA da T2.5 registrada em 22/10. **Recorte:** módulo decimal puro + rota de prova isolada `GET /backend/v1/dimensioning/selftest` (Engenharia/Admin) que roda no goja/JSVM somente fixtures sintéticas fixas, sem persistência, sem endpoint de produto, sem cálculo real e sem abrir o gate; página de diagnóstico somente leitura para o teste humano. **Arredondamento canônico:** `half-up`, `half-even`, `down`, `up`; `normal` do hook de composição = `half-up`. **Divisão:** 30 casas internas com bit de inexatidão; acima de 18 inteiros recusa. Cenário "calcular sem gate" do RED-P2-003A vai para a T2.6. Registrado em `04_fase-atual/fase.md` (Emendas) e na SPEC-2-003. T2.5 liberada; implementação em preparação pela consultoria, entrega via Skip; aceite exige teste humano do champion. Nenhum código alterado por este registro.

## 2026-11-09 — T2.5 concluída, D-UX-01 e correções de coerência

- 2026-11-09 · Kim · **T2.5 concluída**: motor decimal e rota de prova sintética na v0.0.150 (`095b88a`); aceite registrado pela Kim informando teste do champion. Recibo `05_entregas/fase-2/evidencias/t2-5/ACEITE-T2.5.md`.
- 2026-11-09 · Kim · **Decisão D-UX-01**: arquitetura centrada na oportunidade (funil por etapa, card com abas da jornada, Hoje, Clientes derivados, Painel, Configurações), design system "Laje nivelada"/"Galpão à noite", desfecho ganha/perdida (RF-22/RN-17), leitura do time para Gestão/Aprovador/Admin (RF-24/RF-17) e admin de usuários e permissões (RNF-01). T2.30 concluída por esta decisão. Implementação pela consultoria no repo de código (branch `ux-crm-propostas`, migrations 0051/0052).
- 2026-11-09 · Kim · **Correções de coerência pré-implementação** (C1–C11, `04_fase-atual/fase.md`): tabela da fase realinhada às SPECs (prevalência da tabela Tasks vinculadas); T2.6 com composição sintética homologada e caso real movido para a T2.11; motor compartilhado, rota de simulação e `composition_fixtures` explícitos na T2.18/T2.19; arredondamento canônico; unidades × motor; superfícies no card; contagem sobre 36 tasks. Sem emenda: nenhuma das tasks afetadas havia sido implementada.
- 2026-11-09 · consultoria · Regressão encontrada na v0.0.149: `getErrorMessage` perdeu a leitura de corpos de negócio (T2.13). Restaurado no repo de código; corrigida também a massa do teste da T2.31. Suíte local 246/246.

## 2026-11-09 — Decisões D-T2.33 e D-T2.16; correções C12–C14

- 2026-11-09 · Kim · **D-T2.33:** reabrir composição via `GET /backend/v1/compositions/{id}` (mesmo recorte de papel da listagem), entregue na T2.18. **D-T2.16:** unidade inativa pode ser reativada com auditoria; criada a **T2.37** (SPEC-2-007).
- 2026-11-09 · Kim · **C12:** composições `synthetic` calculadas sem o gate, sempre como simulação, fora do Painel e de K1–K3 (T2.6). **C13:** `contrato-experiencia.md` e `inventario-superficies.md` alinhados à D-UX-01, com histórico preservado. **C14:** rotas novas a partir da T2.18 conferem a matriz `role_permissions`.
- 2026-11-09 · consultoria · Deploy: v0.0.157 (`f8a4cdc`) no preview com UX/admin; migrations 0051/0052 aplicadas; hooks de admin, permissões, desfecho e bloqueio ativos (401 sem login). Produção segue na v0.0.155 aguardando publicação.
- 2026-11-09 · Kim · Produção publicada na v0.0.157: card da oportunidade, área de Usuários e permissões e design system no ar (conferido no código servido em produção). Admin: Paulo Romeiro (migration 0051).

## 2026-11-09 — C15: substituir a planilha orçamentária

- 2026-11-09 · Kim · Após a análise das planilhas de teste de geotecnia e poliureia: a **T2.18** passa a montar o **modelo de orçamento da família** (campos da visita técnica + regra de quantidade de cada item em blocos visuais; motor estendido com arredondar, raiz, máximo/mínimo e condição); a **T2.19** passa a **conferir o modelo contra a planilha atual** (esperado × obtido por item; caso inicial: teste de geotecnia, 1.000 m² com 10 cm → 667 furos, 100 m³); a **T2.21** inclui **equipe e prazo** a partir das horas das composições. Sem emenda: nenhuma delas havia sido implementada.
