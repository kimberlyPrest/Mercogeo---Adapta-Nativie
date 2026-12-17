# AP-2026-12-17-0106 — Critério de tela só se prova pela tela; montar pela API aprova o que não existe

- Status: candidato
- Escopo: projeto do cliente
- Task/SPEC: T2.12 — SPEC-2-005 (CA-2-12), consolidado no aceite da fase; origem nas tasks T2.16/T2.33
- Sinal: o CA-2-12 pede que a Engenharia **monte a fórmula pela interface, sem editar JSON**. O critério foi dado como atendido nas tasks de origem — o Paulo testou e respondeu "funcionou" na T2.16 e na T2.33 —, e na consolidação da fase ficou **parcial**: o formulário envia `formula_ast: {op:'sum', args:[]}` e **não existe editor de fórmula na tela**; as 4 composições da geotecnia tiveram o AST real gravado **por rota, por mim**. Nada quebrou: a tela funcionava e salvava — só não fazia a parte que o critério nomeava. O teste humano passou porque exercitou o caminho que existia, não o que o critério exigia.
- Evidência: `05_entregas/fase-2/evidencias/t2-12/ACEITE-T2.12.md` (CA-2-12, parcial, "a fórmula não é montada pela interface"); `changelog.md` 2026-12-16 ("a matriz dos 16 CAs aponta 4 lacunas"); recibos `t2-16`/`t2-33` com o aceite do champion.
- Regra reutilizável: para um critério que diz "pela interface", "pela tela" ou "sem editar JSON", a prova é executar **só pela tela**, com o campo que o critério exige existindo e sendo preenchido ali; se em algum momento o valor real entrou por rota ou por script, o critério **não está atendido**, por mais que o resultado final esteja correto. Ao aceitar, listar por critério **o que foi feito na tela** e **o que foi feito por API** — a diferença é a lacuna.
- Quando aplicar: aceite de qualquer critério de usabilidade/fluxo (montagem, edição, revisão, confirmação pela interface); antes de declarar atendido um CA que nomeia a superfície de interação.
- Quando não aplicar: critério que explicitamente admite rota/API (ex.: exportação por endpoint); carga inicial de dados que a SPEC declare como semeadura, não como operação do usuário.
- Confiança: alta — a lacuna está declarada no aceite da fase, com o payload da tela e as 4 composições gravadas por rota como evidência.
- Privacidade: sem segredo, dado pessoal ou conteúdo bruto.
