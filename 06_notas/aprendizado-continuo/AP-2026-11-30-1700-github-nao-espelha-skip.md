# AP-2026-11-30-1700 — GitHub e Skip não compartilham histórico; o GitHub não é espelho de deploy

- Status: candidato
- Escopo: projeto do cliente
- Task/SPEC: T2.37 / deploy de 30/11/2026 e T2.18 fatias
- Sinal: o repositório do GitHub e o projeto Skip evoluem em históricos de commit independentes (GitHub `b369b77`/0.0.155 contra Skip 0.0.157→0.0.158), embora o conteúdo dos arquivos seja equivalente. O `.skip.config.json` do GitHub estava congelado em refs de 09/11 e induzia à conclusão de que o Skip estava atrasado.
- Evidência: `changelog.md` (achado de processo de 2026-11-30), `STATUS.md` (seção de sincronia) e `06_notas/debug/PROVA-T2.37.md`; deploy 0.0.158/`d799613`; correção do `.skip.config.json` em `9970592`.
- Regra reutilizável: tratar o projeto Skip como fonte da verdade do deploy e publicar a partir dele; o `main` do GitHub é o espelho revisável e nunca deve ser buildado por cima do Skip. Ao portar trabalho do GitHub para o Skip, portar o diff sobre a versão real do Skip e conferir arquivo a arquivo depois de gravar.
- Quando aplicar: qualquer entrega, hotfix ou publicação no projeto do cliente; leitura de estado de versão.
- Quando não aplicar: quando o pedido for explicitamente de documentação do GitHub, que não tem efeito de deploy.
- Confiança: alta — divergência confirmada por comparação de SHAs e do `.skip.config.json`, com deploy real verificado depois.
- Privacidade: sem segredo, dado pessoal ou conteúdo bruto.
