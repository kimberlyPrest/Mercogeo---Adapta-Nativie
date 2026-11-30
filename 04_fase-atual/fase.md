# Fase 2 — Dimensionamento e catálogo homologado

## Resultado

Transformar a ficha técnica do serviço-piloto em quantitativos e recursos reproduzíveis, mantendo a decisão de engenharia humana e exibindo a memória de cálculo.

## Inclui

- biblioteca versionada de serviços, recursos e composições;
- dimensionamento assistido;
- validação de unidades, campos e vigência;
- ajustes técnicos com trilha de auditoria;
- gate de prontidão por família antes do uso real.

## Fora de escopo

- preço, faturamento e envio de propostas;
- integrações externas produtivas;
- IA generativa;
- assinatura eletrônica.

## SPECs da fase

- SPEC-2-001 — Prontidão por família (gate).
- SPEC-2-002 — Biblioteca versionada de composições.
- SPEC-2-003 — Motor de cálculo decimal.
- SPEC-2-004 — Memória de cálculo e ajustes.
- SPEC-2-005 — Validação da jornada.
- SPEC-2-006 — Navegação e áreas.
- SPEC-2-007 — Composição com unidades e parâmetros da ficha.
- SPEC-2-008 — Guardas de pendência.

## Emenda de jornada e UX — 20/10/2026

Kim aprovou a reformulação documental e sua publicação em 20/10. As tasks T2.1–T2.29 preservam IDs e histórico; T2.30–T2.36 detalham UX. Foco: demanda → ficha → solução/quantitativos → revisão. Preço, CRM, IA, envio e integrações produtivas permanecem fora da fase.

CA-2-11 é alterado explicitamente somente no recorte administrativo: superfícies centrais extraídas; funções administrativas existentes acessíveis por índice contextual, sem perda de função/controle. Não exigir extrair todo painel em uma sessão. Extrações adicionais exigem recorte próprio. Critérios UX-F2-001..008 e cenários estão nos aditivos de cada SPEC, no contrato de experiência e no roteiro de validação.

Próxima sequência: T2.3, T2.14, T2.15, T2.31 e T2.32 concluídas. T2.32 foi aceita pelo champion em 2026-10-27 ("Agora deu certo" após correção do item 9); recibo em `05_entregas/fase-2/evidencias/t2-32/ACEITE-T2.32.md`. As superfícies centrais de Oportunidades e Ficha estão extraídas; a T2.33 foi aceita em 2026-10-27 no recorte autorizado de tabelas e seletores (reabrir pendente de emenda de leitura por ID). A T2.16 (unidades e dimensões) foi concluída em 2026-10-27. A T2.17 (vínculo entrada↔parâmetro) foi concluída em 2026-10-29 com quatro rodadas de teste humano. A T2.34 (prontidão por rótulos, pré-condição T2.15) foi concluída em 2026-10-29. A T2.36 (índice administrativo, pré-condição T2.14) foi concluída em 2026-10-29; com isso, o corredor sem a T2.5 está esgotado no lado Produto e as demais tasks da fase dependem da T2.5 (pulada por decisão do champion) ou são documentais de dono Mercogeo. Apresentar análise e aguardar pedido/autorização explícitos. Uma task por vez e teste humano explícito antes de avançar. A T2.5 permanece pulada por decisão do champion, com a DÚVIDA de consultoria registrada.

T2.29 conserva somente vínculos suportados pelo gate existente; T2.28 é evidência documental obrigatória. Fixture executada/assinada na versão exata também é exigida pelos contratos de composição/cálculo, não inventada como campo de phase2_readiness. A aprovação do gate não dispensa homologação da composição. Gate de domínio pode usar UI existente sem esperar redesign T2.34.

Consultas seguras necessárias para seletores devem ser inventariadas antes do recorte. Se ausentes, parar e registrar necessidade de SPEC de dados/permissão; não criar acesso irrestrito nem inventar endpoint. Sem casos estruturados ainda, T2.33 preserva validação e referência documental vigente; seletor de composition_fixtures só em T2.19/T2.4.

## Critérios de aceite

> **Correção de 26/11/2026 (C16):** o bloco abaixo havia sido reescrito no commit `806f874` com um texto
> que não corresponde a nenhuma SPEC. Os 16 critérios foram restaurados **verbatim das SPECs**, que são
> a fonte de verdade (regra de precedência da fase). O texto anterior está no commit `4e437f2`.

- **CA-2-01:** ativa tem código, unidade, coeficientes, fonte, versão, vigência, dono e aprovação. *(spec-2-002.md)*
- **CA-2-02:** rascunho/inativa/vencida não integra resultado aprovado. *(spec-2-002.md)*
- **CA-2-03:** fixture homologada reproduz resultado dentro da tolerância e exibe memória. *(spec-2-003.md)*
- **CA-2-04:** input ausente, unidade incompatível e coeficiente inválido bloqueiam e explicam. *(spec-2-003.md)*
- **CA-2-05:** confirmação técnica auditada é obrigatória. *(spec-2-003.md)*
- **CA-2-06:** valor original/novo/motivo/autor/data preservados. *(spec-2-004.md)*
- **CA-2-07:** composição nova não muda orçamento/snapshot congelado. *(spec-2-004.md)*
- **CA-2-08:** clone rascunho exige reconfirmações, sem herdar validação de custo ou envio. *(spec-2-004.md)*
- **CA-2-09:** oportunidade real percorre fluxo com memória do sistema e declaração do responsável. *(spec-2-005.md)*
- **CA-2-10:** ação sem papel autorizado é negada no backend. *(spec-2-002.md)*
- **CA-2-11:** cada função entregue nas Fases 1 e 2 é alcançável pelo menu lateral em rota própria, conforme o papel. Nenhuma tela mostra indicador numérico sem fonte server-side, e erros de negócio exibem o motivo real retornado pelo servidor. *(spec-2-006.md)*
- **CA-2-12:** a Engenharia monta entradas, unidades, faixas, vínculo com a ficha e fórmula pela interface, sem editar JSON. Unidade não homologada, dimensão incompatível ou valor fora da faixa é bloqueado no servidor com o campo exato. *(spec-2-007.md)*
- **CA-2-13:** uma composição só é homologada depois que o servidor executa a fixture assinada na versão exata e o resultado fica dentro da tolerância. A divergência é exibida e auditada. *(spec-2-007.md)*
- **CA-2-14:** uma oportunidade tem solução técnica com duas ou mais composições justificadas, e o sistema mostra quantitativos por item e consolidados por recurso e unidade, rastreáveis até a parcela, sem custo ou preço. *(spec-2-008.md)*
- **CA-2-15:** o painel lista toda pendência que impede confirmar ou congelar (tipo, campo, responsável, data), e confirmação ou congelamento com pendência aberta é negado com a lista. *(spec-2-008.md)*
- **CA-2-16:** a memória de dimensionamento é exportada em JSON e CSV com hash verificável e recibo de auditoria, respeitando o acesso à oportunidade. *(spec-2-008.md)*

## Demonstração visível

- Biblioteca com versões, estados e papéis.
- Ficha técnica com pendências explicadas.
- Dimensionamento com memória e ajustes justificados.
- Gate com bloqueios por família.

## Fora desta fase

- Preço, faturamento, envio de propostas, CRM, IA generativa e integrações produtivas.

## Expansão de 14/10/2026

Aprovada pelo champion: unificação de superfícies por demanda (Oportunidades, Ficha, Biblioteca, Prontidão) preservando IDs de tasks e provas; T2.30–T2.36 detalham navegação e UX. Nenhum software novo aprovado por esta expansão.

## Resultado observável aprovado para planejamento

O champion valida cada task com teste humano no preview antes do fechamento; autorização é task a task.

## Limites, dependências e segurança

- Nenhum cálculo real antes do gate aberto com fixture e homologações.
- Papéis: Engenharia cria/homologa; Comercial lê; Admin administra.
- Nenhum segredo no repositório; credenciais fora do código.

## Fluxo e recuperação

- Demanda → ficha → composição → gate → dimensionamento → memória → ajustes → exportação.
- Cada etapa preserva estados anteriores; recuperação por versão.

## Critério adicional para aprovação

Tarefa só fecha com teste humano confirmado pelo champion e registro em changelog.

## TDD da emenda (aprovado para planejamento, não executado)

- RED-P2-002A duplicidade com motivo real (executada na T2.13).
- RED-P2-003A unidade incompatível (pendente T2.5).
- RED-P2-006A/B navegação e mensagens (executadas T2.13/T2.14).
- RED-P2-007A/B unidade, faixa e caso de referência (T2.16/T2.17/T2.19).
- RED-P2-008A/B itens e pendências (T2.20/T2.22).

## Checklist de liberação (pré-implementação)

- [x] Contrato e SPECs publicados.
- [x] Emenda de jornada e UX aprovada.
- [ ] Gate de prontidão com dados reais.
- [ ] Fixture estruturada registrada.

## Risco e rollback

- Migrations aditivas; rollback por versão do Skip.
- Nenhuma coleção existente alterada sem emenda.

### Regras de integração e precedência desta revisão

- Tabela de Tasks prevalece sobre seções descritivas.
- Emendas registram DÚVIDAs com dono e data.
- Extrações adicionais exigem recorte próprio.
