# AP-2026-12-04-1745 — Regra de acesso duplicada (collection rule + hook) exige correção nos dois lugares

- Status: candidato
- Escopo: projeto do cliente
- Task/SPEC: T2.6 / SPEC-2-003 (CA-2-03/04); recorrência de T2.20, T2.21 e T2.22
- Sinal: a T2.6 ficou provada no backend e não conseguia ser provada na tela por **três barreiras de acesso em série**. A terceira é a que custa: os hooks das T2.20/T2.21/T2.22/T2.6 **reafirmam `ehDono || ehTime` dentro do callback** (e o hook de cálculo exigia ainda a permissão do módulo `biblioteca`), ignorando qualquer exceção aberta na RLS. Liberar a `listRule` da coleção não abriu nada — a requisição continuava recusada pelo código. Uma regra de acesso escrita em dois lugares (rule da coleção + hook) não tem um dono; corrigir um dos lados deixa o comportamento intacto e o diagnóstico confuso, porque a tela mostra 404/erro genérico como se fosse dado inexistente.
- Evidência: `05_entregas/fase-2/evidencias/t2-6/ACEITE-T2.6.md` — seção "O caminho até o aceite: três barreiras" (fixture órfã da 0046, regra da 0052, e os 5 hooks reafirmando a regra), corrigido nas migrations 0072/0073/0074 + patch dos hooks, preview 0.0.255/`061a607`; `05_entregas/fase-2/evidencias/t2-22/ACEITE-T2.22.md` (mesma família de rotas).
- Regra reutilizável: quando uma rota customizada (`routerAdd`) lê ou grava uma coleção que tem rule própria, a checagem de acesso existe em dois lugares. Toda mudança de permissão deve ser feita nos dois e a verificação tem de ser feita por execução da rota, não por leitura da rule — se a liberação "não muda nada", o hook é o primeiro suspeito.
- Quando aplicar: liberação de acesso para prova interna, ajuste de escopo de time/dono e qualquer rota `POST` que reimplemente em código o filtro da coleção.
- Quando não aplicar: rotas que delegam a checagem inteiramente ao PocketBase (sem reafirmar condição no callback) — aí há um dono só; e negações que precisam continuar fechadas (a correção é a exceção, não a remoção da regra).
- Confiança: alta — três barreiras reproduzidas em sequência na mesma task, com defeito visível na tela e correção provada no preview.
- Privacidade: sem segredo, dado pessoal ou conteúdo bruto.
