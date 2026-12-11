# AP-2026-12-11-1723 — Transcrever planilha é seguir a célula que a fórmula usa, não o rótulo dela

- Status: candidato
- Escopo: projeto do cliente
- Task/SPEC: T2.28 / SPEC-2-001 (RN-02; CA-2-03)
- Sinal: a transcrição de uma planilha de orçamento para modelos de cálculo no servidor errou três vezes, sempre em silêncio; só a leitura célula por célula das fórmulas (V2, V6, S10/T10/V10, V15–W18) e a conferência com a Engenharia desfizeram o erro:
  1. **célula com nome que contradiz a conta**: a coluna "h (cm)" era multiplicada pela fórmula como **número de batidas**; a entrada foi renomeada para `batidas` (contagem), não para altura em centímetros;
  2. **referência a célula inexistente** (V7/V8): a conta devolvia **zero em silêncio** para profundidade de estaca diferente do padrão; passou a usar metros lineares de estaca e não passa mais por essas células;
  3. **constante aproximada**: o divisor do tambor usava 410, quando o kit real é 416; com a perda de 10% truncada o útil é 375, não 369. Em 124 de 495 combinações de área × espessura (25,1%) a planilha comprava um tambor a mais — **e o caso de referência não pegava**, porque ele dá o mesmo resultado nos dois divisores;
  4. **dois itens parecidos com pesos diferentes** (kit de 450 kg de uma família × tambor de 416 kg de outra) foram comparados como se fossem o mesmo material.
- Evidência: `05_entregas/fase-2/evidencias/t2-28/ACEITE-T2.28.md` §3.3, §4 ("O que mudou no sistema", "Por que 375 e não 369", "Os dois kits não se confundem"); preview 0.0.318/`bbc38e3`, suíte 527/527.
- Regra reutilizável: ao transcrever planilha para código, ler **a célula que a fórmula multiplica** e não o rótulo da coluna; referência a célula inexistente é defeito, não zero; a entrada se nomeia pelo que a conta usa. Constante derivada de embalagem/kit se recalcula dos componentes reais. E o caso de referência **não** valida coeficiente: escolher um segundo ponto em que o coeficiente mude o resultado antes de dizer que a transcrição está conferida.
- Quando aplicar: portar planilha/Excel para motor de cálculo, orçamento ou dimensionamento; qualquer fórmula com constante "de bolso" (divisor, perda, fator de embalagem).
- Quando não aplicar: célula que só exibe e não alimenta conta; e quando a aproximação é regra de negócio acordada e declarada como tal.
- Confiança: alta — os defeitos foram reproduzidos no servidor e corrigidos, com os números conferidos em tolerância zero (9 · 1 · 1 · 11 · 2.200 kg · 6 · 400 kg · 27 · 55,56 kg · 10).
- Privacidade: sem segredo, dado pessoal ou conteúdo bruto.
