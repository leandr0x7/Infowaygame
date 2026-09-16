# Auditoria pré-lançamento do InfoPlay

Data da execução: 2026-09-15  
Meta: até 200 sessões simultâneas em ambiente local ou staging isolado.

## Critério de liberação

O lançamento somente está liberado quando:

- migrations e pgTAP passam em banco limpo;
- lint, TypeScript, testes unitários, build e smoke E2E passam;
- carga sustentada por 30 minutos apresenta erro HTTP/RPC abaixo de 1%;
- p95 das RPCs críticas fica abaixo de 750 ms;
- páginas críticas ficam abaixo de 2 s no p95;
- não há partida nem recompensa duplicada;
- Realtime reconecta em menos de 5 s;
- logs e advisors não apresentam regressões P0/P1.

## Inventário e evidências

| Área | Risco | Owner lógico | Evidência automatizada | Estado |
| --- | --- | --- | --- | --- |
| Auth e rotas públicas | P0 | Auth | `tests/e2e/public-auth.spec.ts` | Implementado |
| APIs e rate limit | P0 | Backend | `src/lib/security/rate-limit.ts` | Implementado |
| RLS Arena | P0 | Banco | `supabase/tests/prelaunch_security.test.sql` | 17 testes pgTAP passaram |
| Duelo e clãs | P0 | Arena | migrations `20260915173000` e `20260915174500` | 30 duelos concorrentes sem erro/duplicidade |
| Competição | P0 | Arena | migrations `20260915180000`, `20260915181500` e `20260915190000` | 50 partidas concorrentes, p95 106 ms |
| AppShell e áreas | P1 | Frontend | cache/deduplicação no AppShell e `useAreasApp` | Implementado |
| Chat e notificações | P1 | Social | subscription filtrada em `useConversasAmigos` | Implementado |
| Atividades | P1 | Atividades | paginação e RPC em lote | Implementado |
| Bundle mobile | P1 | Frontend | imports dinâmicos do AvatarPicker | Implementado |
| Rotas críticas | P1 | Frontend | `(app)/error.tsx` e `(app)/loading.tsx` | Implementado |
| Carga de 200 usuários | P0 | Plataforma | `scripts/load-test.mjs` | 30 min, 12.730 requisições, 0 erros, p95 151 ms |

## Matriz funcional

| Fluxo | Cobertura atual | Gate |
| --- | --- | --- |
| Cadastro, login, logout e reset | smoke público + middleware | Passou desktop/mobile |
| Papéis e negações por RLS | pgTAP de segurança | 17 testes passaram em banco limpo |
| Aprender e trava avançada | unitário de respostas + RPC server-side | Rota autenticada passou |
| Atividades professor/aluno/gestor | paginação e lote implementados | Rota autenticada e RLS passaram |
| Computador/Word | inspeção de isolamento | Rota autenticada passou |
| Loja, streak e conquistas | RPCs idempotentes | concorrência em staging |
| Social, chat e notificações | Realtime filtrado | reconexão de dois browsers |
| Competição | relógio servidor, retomada e unique index | Carga passou; p95 106 ms |
| Duelo, sala e clã | convite servidor, finalização canônica | Carga passou; zero sobreposição |
| Snowboard, PWA e suporte | smoke de build/rota | Build e E2E mobile passaram |

## Evidência de produção

Leitura pré-aplicação em 2026-09-15, sem alteração de dados:

- as seis tabelas Arena auditadas ainda estavam com RLS desativado;
- existiam cinco competições sem finalização e sete duelos abertos;
- nas últimas 24 horas ocorreram 165 timeouts PostgREST e três timeouts
  Realtime;
- `iniciar_arena_competitiva` teve 148 chamadas, média de 3.079,61 ms;
- `EXPLAIN (ANALYZE, BUFFERS)` de `arena_questoes(NULL, 8, false)` mediu
  6.971,79 ms e 1.162.116 blocos em cache;
- o índice pendente `alternativas_questao_id_idx`, criado em
  `20260915183000_hot_path_indexes.sql`, ataca o scan correlacionado comprovado;
- os advisors apontavam 60 FKs sem índice, 50 políticas com avaliação
  repetida de `auth.*` e 62 grupos de políticas permissivas sobrepostas. Não
  serão criados índices indiscriminadamente sem evidência de plano/carga.

Aplicação em 2026-09-16 no banco remoto (apenas o pacote validado
`20260915170000`–`20260915190000`):

- as 9 migrations estão em `schema_migrations` com as versões dos arquivos
  locais; o índice único de partida aberta foi criado com 5 partidas abertas
  e 0 usuários com duplicata;
- RLS ligado em `arena_temporadas`, `arena_cohortes`, `arena_partidas`,
  `arena_questoes_partida`, `arena_respostas_partida`, `arena_ranking` e nas
  tabelas novas (`api_rate_limits`, `duelo_participante_estado`,
  `duelo_finalizacoes_participante`, `arena_partida_estado`);
- `obter_ranking_arena()` está `VOLATILE`; os pools usam CTE `MATERIALIZED`;
- advisors após a aplicação: 10 tabelas com RLS sem policy (acesso só via
  RPC, esperado), 49 FKs sem índice (era 60), 50 `auth_rls_initplan` e 62
  políticas sobrepostas (inalterados de propósito).

Estado do gate local: **aprovado**. Estado do banco de produção:
**migrations validadas aplicadas**. O deploy do app Next.js permanece um
passo separado se o código cliente ainda não estiver no ar.

Execução isolada no Docker em 2026-09-15:

- 151 migrations aplicadas em banco limpo pelo workdir normalizado;
- 17 testes pgTAP passaram;
- lint sem erros, TypeScript, 8 testes unitários e build passaram;
- 14 testes Playwright autenticados/públicos passaram em desktop e mobile;
- carga de 200 sessões por 30 minutos: 12.730 requisições, 0 erros, p95 global
  151 ms;
- p95 por operação: login 352 ms, áreas 253 ms, ranking 132 ms, Competição
  106 ms, convite 22 ms, aceite de duelo 53 ms, sala 26 ms e heartbeat 131 ms;
- nenhuma partida/resposta duplicada e nenhum participante em dois duelos;
- nenhum `ERROR`, `FATAL` ou `PANIC` no PostgreSQL durante a janela de carga.

O primeiro ensaio revelou `obter_ranking_arena()` incorretamente `STABLE` e
sorteios que reavaliavam helpers por questão (2,7 s e 1.262.478 buffer hits).
As migrations `20260915185000` e `20260915190000` corrigiram as falhas; o
sorteio passou a 15 ms e 4.232 buffer hits no mesmo `EXPLAIN`.

## Execução local

Pré-requisito: Docker Desktop saudável. Nunca use as credenciais de produção.

```powershell
npm run db:test:prepare
npx supabase start --workdir .tmp/prelaunch-db
npm run test:sql
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
```

Para a carga completa, obtenha as chaves do `npx supabase status -o env` e execute:

```powershell
$env:LOAD_TEST_TARGET_KIND = "local"
$env:LOAD_SUPABASE_URL = "http://127.0.0.1:54321"
$env:LOAD_SUPABASE_ANON_KEY = "<anon local>"
$env:LOAD_SUPABASE_SERVICE_ROLE_KEY = "<service_role local>"
$env:LOAD_TEST_SEED_USERS = "1"
$env:LOAD_TEST_USERS = "200"
$env:LOAD_TEST_DURATION_SECONDS = "1800"
npm run test:load
```

O processo retorna código diferente de zero quando erro é maior ou igual a 1%,
quando o p95 global atinge 750 ms ou quando qualquer operação individual atinge
esse limite. O ambiente isolado deve ser resetado depois da execução.
