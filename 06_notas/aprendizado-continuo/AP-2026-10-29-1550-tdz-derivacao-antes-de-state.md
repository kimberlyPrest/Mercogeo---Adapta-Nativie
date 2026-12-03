# AP-2026-10-29-1550 — TDZ: derivação de opções antes da declaração do state

- Status: candidato
- Escopo: projeto do cliente
- Task/SPEC: T2.34 / SPEC-2-001 (UX-F2-001); recorrência em T2.4 / SPEC-2-002 (CA-2-01/02/10)
- Sinal: derivar lista de opções a partir de um `useState` declarado mais abaixo no componente lança ReferenceError no primeiro render (TDZ) e derruba a seção inteira antes de qualquer request — o servidor não registra nenhum log da rota, o que indica causa no frontend. Recorreu na T2.4 com a página inteira em branco: `loadUsable` usado antes da sua declaração derrubava `/biblioteca` com build, `tsc` e QA do Skip **todos verdes** — só o navegador mostrava.
- Evidência: Skip 0.0.141 (crash no teste humano; nenhum request a /backend/v1/dimensioning/readiness nos logs) → 0.0.142 (derivação movida; QA reprovou por declaração emendada em uma linha) → 0.0.143/f685e0f (QA PASS; reteste humano “Funcionou”). Recorrência: `05_entregas/fase-2/evidencias/t2-4/ACEITE-T2.4.md` (correção em 0.0.226/`0b5a575`).
- Regra reutilizável: declarar todos os `useState` e todos os valores derivados **depois** das declarações de que dependem; ao depurar “erro ao carregar seção” ou página em branco sem request correspondente nos logs do servidor, suspeitar de erro de render no frontend antes de investigar API — e nunca aceitar build/`tsc`/QA verde como prova de que a tela abre.
- Quando aplicar: telas que derivam opções/listas de estados carregados por consulta; toda entrega de página nova ou alterada, mesmo com suíte verde.
- Quando não aplicar: derivação dentro de useMemo/callback posicionado após as declarações, ou estados inicializados com literal.
- Confiança: alta — causa raiz confirmada por correção seguida de reteste humano aprovado, em duas ocorrências independentes.
- Privacidade: sem segredo, dado pessoal ou conteúdo bruto.
