# Changelog — Infoway Duolingo

Registro de mudanças relevantes para o projeto (Cursor / equipe).

Formato: data (AAAA-MM-DD), categorias **Features**, **Fixes**, **Database**.

---

## 2026-06-18

### Features
- **Arena competitiva mensal**: ligas Pedra→Diamante, temporadas mensais, cohorts (~30 alunos), pontuação por velocidade+precisão.
- **Abas Competição / Treino** em `/pratica`: competição cronometrada (8 questões, máx. 5/dia) vs treino com XP.
- **Ranking Arena separado**: `obter_ranking_arena` + UI de liga, posição no grupo e leaderboard do cohort.
- **Virada de temporada**: RPC `virar_temporada_arena` com promoção/rebaixamento e badges Top 3; job `pg_cron` dia 1.
- **Ranking Aprender clarificado**: `/ranking` deixa explícito que é XP semanal de quiz/trilhas, não Arena.

### Database
- Migration `20240627000000_arena_temporadas.sql`: `arena_temporadas`, `arena_cohortes`, `arena_ranking`, `arena_partidas`, RPCs competitivas, `profiles.liga_arena_id`, ligas Platina/Diamante.

---

## 2026-06-24

### Features
- **Escolha de perfil antes do login**: `/login` e `/cadastro` exibem seletor Aluno/Professor; rotas com `?role=student` ou `?role=teacher`.
- **Cadastro de professor**: conta com `profiles.role = 'teacher'`, sem código de convite; login redireciona para `/professor`.
- **Matching flexível de turma**: helper `normalizeTurmaField` + RPC `find_turma_by_normalized_fields`; cadastro aceita professor/dia/turno com comparação case-insensitive e sem acentos.
- **Perfil com matrícula**: `/perfil` e `/perfil/[username]` exibem curso, turma, dia, horário e professor.
- **Painel do professor**: `/professor` com cards de navegação e seção placeholder "Questionários ao vivo" (em breve).

### Database
- Migration `20240626000000_role_turma_matching.sql`: `profiles.curso`, `normalize_turma_field`, `find_turma_by_normalized_fields`, `handle_new_user` com role do metadata, `resgatar_codigo_convite` com campos normalizados.

### Features (anteriores no dia)
- **Atividades reais da apostila 2026**: extraídas dos 7 PDFs em `Apostilas 2026 Informática` (27 atividades, 131 questões abertas); substituem as 20 tarefas geradas por semana.
- **Estrutura módulo → aula → questões**: tabela `atividade_questoes`; respostas em JSON (`respostas_json`) por questão; UI com múltiplos campos de texto.
- **Desbloqueio progressivo**: concluir a atividade anterior libera a próxima (linear); removido gating por semana letiva nas atividades.
- **Script de extração**: `scripts/extract_atividades_apostila.py` (pdfplumber) gera `supabase/seed_atividades_apostila.sql`.

### Database
- Migration `20240625000000_atividades_apostila.sql`: `atividade_questoes`, remove `semana`/`prompt` de `atividades`, `ordem_global` + `aula_numero`, `respostas_json` em `atividade_respostas`.
- Seed `seed_atividades_apostila.sql` com conteúdo real dos PDFs (mapeamento PDF 1–7 → trilhas IPD, Windows, Segurança, Word, Excel, PowerPoint, Workspace).

### Features (anteriores no dia)
- **Dificuldade em todas as questões**: backfill via `calc_dificuldade_checkpoint` — padrão ~3 básico, ~3 intermediário, ~2 avançado por checkpoint (lição), com ajustes por tipo (`pratica_windows`) e posição no módulo.
- **Aprender com rampa de dificuldade**: quiz ordena questões básico → intermediário → avançado; revisões pendentes aparecem no início da sessão.
- **Animações pós-lição**: componente `StreakFlame` (foguinho) no `RewardScreen`; foguete animado no `ModuleCard` conforme progresso do módulo.
- **Badge de atividades**: contador de tarefas concluídas na aba Atividades do `BottomNav`.
- **Tela de resultado de atividade**: `AtividadeResultScreen` após primeiro envio de resposta aberta.
- **Repetição espaçada (fundação)**: tabelas `questao_variantes`, `variante_alternativas`, `revisao_agendada`; RPCs `revisoes_pendentes`, `concluir_revisao`, `agendar_revisoes_tentativa`; seed de exemplo na questão IPD #1.

### Database
- Migration `20240624000000_dificuldade_revisao.sql`: constraint `questoes_dificuldade_check`, backfill, schema de revisão, `arena_questoes` exclui `pratica_windows`, `finalizar_quiz` agenda revisões.

---

## 2026-06-22

### Features
- **Cadastro universal INFO2026**: código de convite sem turma fixa; aluno escolhe turma no cadastro.
- **Seção Atividades**: tarefas abertas semanais (`atividades`, `atividade_respostas`), listagem e envio de resposta.

### Database
- Migration `20240622000000_universal_signup_atividades.sql`.

---

## 2026-06-21

### Features
- **Simulador Windows 11 (Prática)**: questões `pratica_windows` com cenários interativos (Menu Iniciar, pastas, etc.).

### Database
- Migration `20240621000000_pratica_windows.sql`, seed `seed_pratica_windows.sql`.

---

## 2026-06-18

### Features
- **Arena**: RPC `arena_questoes` com filtro por dificuldade; ranking semanal e badges.
- **Multitrilha**: progresso independente por trilha (`progresso_trilha`).
- **Notificações**: streak em risco, ranking, conquistas.
- **Ilustrações e dificuldade**: colunas `ilustracao` e `dificuldade` em trilhas/módulos/lições/questões.

### Fixes
- Correções de fluxo da Arena e persistência de XP.

### Database
- Migrations `20240618000000`–`20240618000300`.

---

## 2026-06-17

### Features
- **Schema inicial**: turmas, trilhas, módulos, lições, quizzes, gamificação (XP, streak semanal), `finalizar_quiz`.
- **Conteúdo**: 7 trilhas (IPD, Windows, Segurança, Word, Excel, PowerPoint, Workspace) em `seed_conteudo.sql`.

### Database
- Migration `20240617000000_initial_schema.sql`.

---

## Animações e UX (retro)

- Estilo Duolingo: `RewardScreen` com baú, confete, contadores animados.
- `LearningPath` com nós de lição, anéis de progresso e conectores animados.
- Barra superior com XP e ofensiva (`TopStatsBar`).
