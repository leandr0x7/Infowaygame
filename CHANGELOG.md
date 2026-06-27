# Changelog

Todas as mudanças relevantes do **Infoway Pro** (plataforma gamificada de informática) são documentadas neste arquivo.

O formato segue o padrão [Keep a Changelog](https://keepachangelog.com/pt-BR/1.0.0/), com entradas **da mais recente para a mais antiga**.

---

## [Unreleased]

### 🚀 Adicionado

- **Duelo Arena — estado de espera**: quem termina primeiro vê "Aguardando oponente…"; resultado só aparece quando ambos finalizam (poll + Realtime em `duelo_salas`).
- **Cadastro separado aluno/professor**: aluno usa `INFO2026` + turma; professor usa `PROF2026` (sem turma).
- **Recuperação de senha**: `/recuperar-senha` e `/redefinir-senha` via Supabase Auth.
- **Área do professor**: ranking com alunos destacados ("Seu aluno"), página `/professor/atividades` com entregas recentes.
- Migration `20240629200000_duelo_wait_professor_codes.sql` — flags de prontidão no duelo, `audience` em `invite_codes`, RPCs `listar_nomes_professores`, `listar_alunos_do_professor`, `obter_status_duelo`.

### 🔧 Modificado

- Cadastro de professor via `/api/auth/signup` com código `PROF2026`; nome de exibição com sugestões de `turmas.professor_nome`.
- `validar_codigo_convite` aceita `p_audience` (`student`|`teacher`); `INFO2026` permanece universal da escola (turma escolhida no formulário).
- `resgatar_codigo_convite_para_usuario` aguarda criação do perfil (retry) para signup com confirmação de e-mail.

### 🐛 Corrigido

- Duelo travava quando um jogador terminava antes do oponente — `finalizar_duelo` não encerra a sala até os dois estarem prontos.
- Cadastro de aluno falhava quando o perfil ainda não existia após signup com confirmação de e-mail.

### 🚀 Adicionado (anterior)

- **Sistema de sons** estilo Duolingo (Web Audio API procedural, sem dependências extras): feedback de acerto/erro no quiz, tap em botões e navegação, fanfarra ao completar lições/atividades/Arena; toggle de volume na `TopStatsBar` (persistido em `localStorage`).
- Página **`/suporte`**: FAQ, ajuda rápida, ideias do sistema (animações, avatares, competições, assuntos), contato e formulário de sugestões.
- Migration `20240629170000_sugestoes_suporte.sql` — tabela `sugestoes_sistema` + RPC `enviar_sugestao_sistema`.
- Link para Suporte no perfil (ícone LifeBuoy).
- **Foguinho diário** na área Aprender (`AprenderStreakCard`) — ofensiva por dia ao completar lições.
- **Notificação** ao receber pedido de amizade (`pedido_amizade`).
- **Perfil público** com botão adicionar amigo, PA Arena e certificados via `get_progresso_trilhas_aluno`.
- Cadastro: dias **Sáb→Sáb** e todos os horários (Manhã/Tarde/19:30) — turma criada automaticamente se não existir.
- Seed de **25 alunos demo** (`supabase/seed_demo_alunos.sql`) — 12 turmas (7 professores, dias variados, 19:30 seg–sex / 08:00 sáb), PA Arena distribuído para testar ranking; senha `Demo@2026`.
- Toggle **Global | Minha turma** na página `/ranking` (Arena PA) — filtro por dia + horário + professor, alinhado ao cadastro.
- Helpers SQL `perfil_campos_turma` e `perfis_mesma_turma`; util `src/lib/data/turma-match.ts` para a mesma regra no frontend.
- Ranking Arena mensal na página `/ranking` (somente PA mensal) com links para perfis dos alunos.
- RPC `listar_ranking_arena` e hook `useArenaLeaderboard` — lista todos os alunos (incluindo 0 PA e sem turma), até 500 posições.
- Componente `ArenaLeaderboardList` com pódio, avatares e patentes.
- Embaralhamento Fisher-Yates das alternativas em `QuestionCard` (quiz, Arena, duelo).

### 🔧 Modificado

- `listar_ranking_arena('turma')` filtra por professor + dia + turno normalizados (não só `turma_id`) — migration `20240629140000_ranking_turma_por_horario.sql`.
- Cohort da Arena unificado (sem split em ~30 jogadores) — migration `20240629120000_arena_ranking_unificado.sql`.
- `obter_ranking_arena` usa posição global; preview de top 5 na Arena com link para ranking completo.
- BottomNav: label **Rank. XP** renomeado para **Ranking**.
- Removido `ArenaCohortLeaderboard` (substituído por preview + `/ranking`).
- Removida aba **Aprender** da página `/ranking` — XP semanal permanece apenas no perfil.

### 🐛 Corrigido

- Perfil público (`/perfil/[username]`) retornava 404 ao abrir pelo ranking — página convertida para client-side com busca `ilike` no username.
- Trilhas vazias para alunos novos: `inicializar_progresso_aluno` ao abrir Aprender + progresso inicializado para alunos existentes sem lições.
- Perfil ausente no ranking Arena: filtros `role = 'student'` e `turma_id IS NOT NULL` excluíam professores e alunos sem turma — migration `20240629130000_arena_ranking_todos_alunos.sql`.
- Alternativa correta sempre aparecia em primeiro lugar — ordem fixa por `ordem` no banco; agora embaralhada na exibição (validação por `alternativa.id`).

## [2026-06-25] - Módulo Social, Patentes e Arena Free Fire

### 🐛 Corrigido

- Competição falhando com mensagem genérica: RPCs `iniciar_arena_competitiva`, `responder_arena_competitiva`, `finalizar_arena_competitiva` e `obter_ranking_arena` ausentes no Supabase remoto — migration `20240629000000_arena_competitive_rpcs_fix.sql`.
- Mensagens de erro da competição mais específicas (temporada inativa, partida em andamento, limite diário).
- Alternativa marcada em vermelho na competição/duelo mesmo com acerto — `QuestionCard` agora usa `resultCorrect` do servidor quando `correta` não vem nas alternativas.
- Ranking da competição vazio para quem já tinha PA — lista era só do cohort isolado (~30); `obter_ranking_arena` agora retorna ranking global da temporada (todos com PA > 0).
- Crash em `/perfil` por violação das Rules of Hooks (`useCallback` após `return` condicional de loading) — `handleAvatarChange` movido para o topo do componente.

### 🚀 Adicionado

- **Sistema de Patentes** (estilo Free Fire) com 8 níveis: Bronze, Prata, Ouro, Platina, Diamante, Mestre, Elite e Desafiante (`src/lib/gamification/patentes.ts`, `PatenteBadge.tsx`).
- Efeitos visuais por patente: bordas metálicas, glassmorphism, animações CSS de fogo e gradiente (`globals.css`).
- **Modo Duelo contra Amigos** na Arena (`/pratica`): terceira aba com área social, convites em tempo real via Supabase Broadcast e partidas PvP de 8 questões por trilha.
- Migration `20260625_modulo_social.sql`: `codigo_aluno` (INFO-XXXX), tabela `amizades`, salas de duelo (`duelo_salas`, `duelo_questoes`, `duelo_respostas`) e RPCs sociais/de duelo.
- Hooks `useArenaMatchmaking.ts` e `useAmigos.ts` para matchmaking e gestão de amizades.
- Componentes sociais da Arena: `ArenaSocialArea`, `AmigoBuscaInput`, `AmigosGrid`, `DesafiarPopover`, `ConviteDueloModal`, `ArenaDueloResult`.
- **Seletor de avatar** com 44 presets estilo personagem via DiceBear (`AvatarPicker.tsx`, `avatar-presets.ts`).
- Código de amigo compartilhável no perfil (`CodigoAlunoCard`) com `navigator.share` e fallback para clipboard.
- Tela `ArenaTreinoResult` para encerramento do modo treino sem recompensas.

### 🔧 Modificado

- **Competição**: 8 questões aleatórias misturadas de todas as trilhas (básico a avançado), timer por questão, pontos por velocidade e precisão; resultado exibe pontuação, ranking do cohort e patente atual.
- **Treino**: removida pontuação e XP — modo puramente prático, sem chamada a `finalizar_arena`.
- `ArenaLeagueHeader`, `ArenaCompetitiveResult` e `ArenaCohortLeaderboard` passam a exibir patentes, avatares e PA (Pontos de Arena) da temporada.
- `ProfileHeader` exibe `avatar_url` quando definido; `StatsGrid` mostra patente em vez de liga fixa.
- `next.config.ts`: domínio `api.dicebear.com` liberado em `images.remotePatterns`.

### 🐛 Corrigido

- Lógica de payload `duelo_aceito` no Broadcast para sincronizar desafiante e desafiado na mesma sala.
- Tipagem de pedidos de amizade pendentes em `useAmigos.ts`.

---

## [2026-06-18] - Atividades da Apostila e Redesign do Aprender

### 🚀 Adicionado

- Extração automatizada de atividades escritas dos 7 PDFs da apostila 2026 (`scripts/extract_atividades_apostila.py`).
- Seed `seed_atividades_apostila.sql`: **27 atividades** e **131 questões** distribuídas por módulo e aula.
- Página `/atividades` agrupada por trilha (módulo PDF) → aula, com cards por lição.
- `agruparAtividadesPorTrilha()` e `labelTrilhaModulo()` em `atividade-progresso.ts`.
- Redesign da trilha **Aprender**: seletor de trilha + caminho vertical estilo Duolingo (`TrilhaPathView`, `ModuleSectionHeader`).
- Hook `useLearnHome.ts` carrega caminho apenas quando uma trilha é selecionada.

### 🔧 Modificado

- `LearningPath.tsx` refatorado para exibir trilha completa vertical com cabeçalhos de módulo.
- `TrilhaList.tsx` com cards em largura total.
- `learn-core.ts` retorna todos os módulos e lições por trilha.

### 🐛 Corrigido

- Erro `iso_week_label(timestamp)` inexistente ao finalizar quiz — migration `20240628000000_fix_iso_week_label.sql`.
- Crash do Framer Motion em `NotificationBell.tsx` (animação `scale` com 3 keyframes em spring).

---

## [2026-06-17] - Arena Competitiva Mensal e Fundação da Plataforma

### 🚀 Adicionado

- **Arena Competitiva Mensal** com temporadas, cohorts (~30 jogadores), ligas e ranking separado do Aprender.
- Migration `20240627000000_arena_temporadas.sql`: tabelas `arena_temporadas`, `arena_cohortes`, `arena_partidas`, `arena_ranking` e RPCs competitivos.
- RPCs: `iniciar_arena_competitiva`, `responder_arena_competitiva`, `finalizar_arena_competitiva`, `obter_ranking_arena`, `virar_temporada_arena`.
- Componentes Arena: `ArenaGame`, `ArenaTimer`, `ArenaLeagueHeader`, `ArenaCohortLeaderboard`, `ArenaCompetitiveResult`.
- Fórmula de pontuação por dificuldade e tempo (`arena-scoring.ts` + `arena_calc_pontos` no Postgres).
- Limite de 5 rodadas competitivas por dia; apenas a melhor rodada do dia conta no ranking.
- **7 trilhas didáticas** completas no seed de conteúdo: IPD, Windows 11, Segurança Digital, Word, Excel, PowerPoint, Google Workspace (`seed_conteudo.sql`).
- Sistema de **revisão espaçada** e dificuldade adaptativa (`20240624000000_dificuldade_revisao.sql`).
- Simulador **Prática Windows** com questões interativas (`pratica_windows`).
- **Atividades** de resposta aberta vinculadas a módulos e aulas (`atividades`, `atividade_questoes`).
- Cadastro universal com código `INFO2026`, matching de turma por professor/dia/turno (`20240626000000_role_turma_matching.sql`).
- Painel do professor: turmas, questões, códigos de convite.
- Ranking semanal com Supabase Realtime (`useLeaderboard.ts`).
- Notificações in-app: streak, ultrapassagem, conquistas (`notificacoes` + `NotificationBell`).
- PWA via `@ducanh2912/next-pwa`.
- Stack inicial: Next.js 16, React 19, Tailwind CSS 4, Framer Motion, Supabase Auth + RLS.

### 🔧 Modificado

- `/ranking` renomeado conceitualmente para **Ranking Aprender** (XP semanal), distinto da Arena mensal.
- BottomNav: label "Rank. XP" para diferenciar do ranking competitivo.

### 🗑️ Removido

- _(nenhuma remoção relevante nesta sprint)_

---

## [2026-06-17] - Commit Inicial

### 🚀 Adicionado

- Projeto base **Next.js 16** (Create Next App) com App Router e TypeScript.
- Schema inicial Supabase: `profiles`, `trilhas`, `modulos`, `licoes`, `quizzes`, `questoes`, `alternativas`, gamificação (XP, streaks, badges, ligas).
- Páginas: login, cadastro, aprender, quiz, ranking, perfil.
- README com instruções de configuração e primeiro uso.

---

## Regra de manutenção

A partir desta versão do changelog, **toda nova funcionalidade, correção de bug ou refatoração relevante** deve ser registrada automaticamente na seção da **data atual**, no topo do arquivo, usando os tópicos:

- `### 🚀 Adicionado`
- `### 🔧 Modificado`
- `### 🐛 Corrigido`
- `### 🗑️ Removido`
