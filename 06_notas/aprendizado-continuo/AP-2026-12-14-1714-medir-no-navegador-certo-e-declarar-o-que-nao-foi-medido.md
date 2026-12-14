# AP-2026-12-14-1714 — Métrica de tela medida no navegador errado vira número falso; o que não foi medido se declara

- Status: candidato
- Escopo: projeto do cliente
- Task/SPEC: T2.35 / SPEC-2-005 (UX-F2-005), acessibilidade
- Sinal: o levantamento de acessibilidade feito no navegador headless `lightpanda` **não carrega CSS** e devolveu números falsos: "botões de 20 px" e "foco invisível" em uma tela cujo `*:focus-visible` tem `box-shadow` 2px+4px e cujos alvos são maiores. Refazendo a medição no Chrome, o único alvo realmente pequeno era o "Atualizar" com **18 px**. Na mesma task, a medição responsiva (360 px e 768 px) e de contraste **não pôde ser feita** porque o navegador da sessão roda fixo em 1280 px — e ficou registrada como **pendência declarada**, não como aprovada.
- Evidência: `05_entregas/fase-2/evidencias/t2-35/ACEITE-T2.35.md`, seções "Acessibilidade" e "Lacuna declarada"; correções de alvo em 0.0.330/`57341c2`; referência WCAG 2.2 AA (2.5.8) = 24 px, 44 px = AAA.
- Regra reutilizável: métrica de tela (tamanho de alvo, contraste, layout responsivo) só vale medida em navegador que aplica o CSS da página; antes de aceitar um número, provar que a folha de estilo está ativa. O que não puder ser medido na sessão (viewport fixo, por exemplo) vai para o aceite como **lacuna declarada e não aprovada**, com o efeito prático — nunca como estimativa nem silêncio.
- Quando aplicar: qualquer aceite com critério de acessibilidade, responsividade, contraste ou tamanho de alvo; qualquer verificação com navegador headless.
- Quando não aplicar: leitura de DOM/estrutura que não depende de CSS; e quando a medição responsiva é feita em dispositivo real ou sessão com viewport configurável, aí vira prova e a lacuna deixa de existir.
- Confiança: alta — o artefato do navegador foi desmentido pela mesma tela medida no Chrome, e o alvo real de 18 px foi corrigido.
- Privacidade: sem segredo, dado pessoal ou conteúdo bruto.
