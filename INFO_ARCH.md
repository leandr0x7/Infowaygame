# INFOPLAY — Arquitetura de Dados, Regras de Conteúdo e Requisitos do Cursor

Este arquivo é a fonte única da verdade para a estrutura do InfoPlay. Toda e qualquer alteração no código, novas migrações de banco de dados ou inserção de perguntas via IA/Cursor **deve** seguir rigorosamente os padrões descritos aqui.

---

## 1. As 7 trilhas essenciais e o modo avançado

O conteúdo do InfoPlay é dividido em duas fases de progresso. O aluno só pode visualizar e acessar a Fase 2 após concluir 100% da Fase 1.

### Fase 1: O Essencial (acesso aberto por escolha)

Os alunos podem escolher por qual assunto querem navegar dentro destas 7 trilhas padrão:

1. `ipd` (Introdução à Informática)
2. `windows` (Windows 11 e Recursos Práticos)
3. `seguranca_informacao` (Introdução à segurança digital)
4. `word` (Word e Normas ABNT)
5. `excel` (Excel Essencial e Fórmulas de Negócios)
6. `powerpoint` (PowerPoint e Apresentações Impactantes)
7. `workspace` (Google Workspace e Produtividade em Nuvem)

### Fase 2: Informática Avançada (bloqueada)

- **Identificador:** `informatica_avancada`
- **Regra de trava:** Esta trilha permanece bloqueada e oculta dos modos de Competição e Arena até que o `progresso_licao` do aluno atinja 100% de conclusão nas 7 trilhas da Fase 1.

---

## 2. Comportamento dos modos de jogo

| Modo | Regra de conteúdo | Regra de filtro |
| :--- | :--- | :--- |
| **Aprender — Trilhas** | Sequencial por lição | Fixo por lição. Ordem: Básico → Avançado. Ao abrir uma trilha, o caminho já posiciona na próxima lição disponível (ou na última concluída se a trilha estiver 100%). |
| **Aprender — Computador Online** | Prática hands-on + Word livre | Hub com **Atividades com computador** (7 assuntos, `pratica_windows`) e **Word Online** (documentos livres). `pratica_windows` nunca entra na Arena. |
| **Competição** | Global aleatório sem reposição até esgotar | Puxa **apenas** as 7 trilhas essenciais (Fase 1). Nível misto. Cada aluno tem um ciclo “riscado” (`arena_competicao_visto`). Com menos de **500 PA** (`arena_competicao_avancado_min_pa`): só fácil e médio. Com menos de **1000 PA**: 8 mistas (sem redes e **sem enunciados grandes**). Com **1000 PA ou mais** (`arena_competicao_redes_min_pa`): 7 mistas + 1 redes (Q8); enunciados longos voltam a entrar. Quando o pool acaba, o riscado daquele pool reseta e recomeça. **PA por acerto:** fácil +4 / média +6 / difícil +8 (`arena_calc_pontos`). Erros seguem −3 / −2 / −1. **Timeout:** erro, nenhuma alternativa marcada (`timeout: true`, `alternativa_id` nula). **Refresh no meio da rodada:** `iniciar_arena_competitiva` retoma a partida aberta (`retomar_arena_competitiva`) em vez de «já tem partida em andamento». `obter_partida_competitiva_pendente` só lê (VOLATILE, sem UPDATE). A UI retoma sozinha ao reabrir a Competição. **Saída acidental** (refresh, troca de aba, `pagehide`): `pausar_arena_competitiva` congela `arena_partida_estado.decorrido_ms` e o cronômetro só volta em `retomar_relogio_arena_competitiva` / ao terminar a contagem. Sem registro de pausa, o tempo fora da tela não conta. **Sair/Cancelar** continua em `abandonar_arena_competitiva` (−25 PA e conta no limite do dia). **Limite diário:** aluno ganha **3** rodadas por dia civil de Brasília (`app_hoje()`). As não jogadas **acumulam** a partir de `2026-09-23` (`arena_competicao_cota_hoje`): 1 dia sem jogar → 6; 5+ dias → 15 ou mais. Quem joga todo dia continua com 3. Contador: `0 de 3` no ritmo diário; com saldo, `15 de 15` (restantes de cota). `obter_ranking_arena` devolve `partidas_hoje`, `partidas_cota_hoje`, `partidas_restantes_hoje`. `teacher` e `admin` sem teto. **UI aluno** (`ArenaCompeticaoRegrasCard`): só acerto/erro/gabarito/abandono/inatividade — sem teto de rodadas, redes, textão, 500 PA nem “primeiros rankings”. |
| **Treino** | Global aleatório | Filtra pelo nível de dificuldade escolhido pelo aluno. **Básico** nunca puxa enunciado grande. Abaixo de **1000 PA**, Treino misto/médio/difícil também exclui textão. |
| **Duelo** | Por assunto escolhido | Puxa 8 questões aleatórias da trilha selecionada. Enunciado grande só se **os dois** tiverem ≥ **1000 PA**; no filtro Básico, nunca. **Aposta opcional de PA** (`duelo_convites.aposta_pa` / `duelo_salas.aposta_pa`): 0 = amistoso (não mexe no ranking); N > 0 = o vencedor recebe N PA do perdedor em `arena_ranking.pontos_temporada` (piso 0, transferência — não cria PA). Teto **600 PA/dia** por conta (`duelo_aposta_usado_hoje`, fuso `app_hoje()`): soma de salas ativas ou já liquidadas naquele dia. Convite pendente **não** consome cota; consome ao criar a sala. Empate/cancelamento não transfere e a cota volta se a sala não liquidar. `obter_duelo_aposta_saldo`, `registrar_convite_duelo(..., p_aposta_pa)`, `criar_duelo` revalida os dois, `finalizar_duelo` liquida uma vez (`aposta_liquidada`). **Saída acidental** (refresh, troca de aba, `pagehide`): `pausar_duelo` congela o relógio dos **dois**; o outro vê «Carregando… esperando reconectar». Reabrir o Duelo chama `retomar_duelo` / `obter_duelo_pendente`: countdown de 3s e segue da questão em que parou. **Sair/Cancelar** chama `abandonar_duelo`: quem sai perde e **quem ficou vence** (`vencedor_id` + `abandonou_id`; aposta liquida). O outro deixa de ver «Erro ao registrar resposta» e cai na tela de vitória. Antes do bloqueio «já está em outro duelo», `criar_duelo` chama `duelo_encerrar_salas_stale` e cancela salas `ativo`/`aguardando` com mais de 20 min. **Timeout:** erro, nenhuma alternativa marcada (igual Competição e sala custom). Clã, Competição, atividades e sala custom/códigos **não** usam aposta. `informatica_avancada` segue as regras atuais do duelo. |

### Clãs (duelos entre clãs da escola)

- **Tabelas:** `clans`, `clan_membros`, `clan_ranking_temporada`, `clan_duelo_registros`, `clan_solicitacoes`, `clan_convites`.
- **Área:** `areas_app.chave = 'clan'` (`modo_liberacao = todos`). Super Painel ainda pode bloquear. Rotas `/cla` e `/cla/[id]` (perfil do clã).
- **Campos do clã:** `nome`, `tag`, `avatar_url`, `descricao`, `privacidade` (`aberto` | `fechado`), `max_membros` (**50** padrão, teto 80).
- **Hierarquia (`clan_membros.papel`):** `lider` > `vice_lider` > `anciao` > `membro`. Líder edita clã e cargos; vice-líder+ expulsam abaixo; ancião+ aprovam pedidos.
- **Entrada:** clã aberto → `clan_entrar`; fechado → `clan_solicitar_entrada` + aprovação (`clan_responder_solicitacao`). **Convite:** qualquer membro chama com `clan_convidar` (perfil público ou lista de amigos na aba do clã). O convidado aceita ou recusa em `/notificacoes` (`clan_responder_convite`). Tipo `convite_clan`. Quem já está em clã não recebe. Teto 40 convites pendentes por clã.
- **Pontuação:** só **vitórias em duelo 1x1** quando vencedor e perdedor estão em **clãs diferentes**. **+1 ponto** por vitória inter-clã na temporada ativa.
- **RPCs:** `clan_criar`, `obter_meu_clan`, `clan_buscar`, `clan_obter`, `clan_entrar`, `clan_solicitar_entrada`, `clan_responder_solicitacao`, `clan_sair`, `clan_expulsar`, `clan_alterar_papel`, `clan_transferir_lideranca`, `clan_atualizar`, `listar_ranking_clans`, `clan_convidar`, `clan_estado_convite_perfil`, `clan_listar_amigos_para_convidar`, `clan_cancelar_convite`, `clan_responder_convite`. **Não** mistura com Competição/Arena PA.
- **UI:** `/cla` (`ClanHub`) — card do seu clã (ou **Criar meu clã**), depois dois botões grandes **Explorar** e **Ranking**. Sem pílulas soltas nem botões duplicados. Ranking embaixo com pódio (1º–3º) e lista. Perfil `/cla/[id]` mostra descrição, privacidade, pontos e membros (link para `/perfil/[username]`). Explorar e Ranking abrem esse perfil. Emblemas em `/public/clans`: só retratos pintados PNG no seletor (**Criaturas** e **Emblemas**). SVGs antigos continuam no disco para clãs que já tinham escolhido vetor. `obter_meu_clan` e `clan_obter` são **VOLATILE** porque chamam `clan_garantir_ranking` (INSERT) — STABLE abria transação read-only e quebrava a criação. No perfil de outro aluno: **Convidar para o clã**. Na aba do seu clã: o mesmo botão abre a lista de amigos.

### Modo Computador Online (estrutura de dados)

- **Tabelas:** `modo_computador_assuntos`, `modo_computador_sessoes`, `modo_computador_questoes`, `progresso_modo_computador`
- **Rotas:** `/aprender/computador` (hub) → `/aprender/computador/atividades` (assuntos) → sessões; **Word Online:** `/aprender/computador/word-online` e `/aprender/computador/word-online/[id]`.
- **Regra:** Questões `pratica_windows` **nunca** entram na Arena. A trilha legada `aprendendo-pc` está **desativada** (`ativo = false`). Word Online **não** mistura com a tabela `atividades`.
- **XP:** Concedido na primeira conclusão de cada sessão via RPC `finalizar_sessao_computador` (fonte `modo_computador`). Word Online não gera XP.
- **Prática avançada:** `configuracao_pratica` aceita `noVisualHints`, `contextImage`, `practiceKind: "typing"` com `expectedText`, e atalhos sem `highlightKeys`. Imagens em `public/simulador/`.
- **Simulador Word (Atividades com computador):** `mode: "word"` em `pratica_windows`. Editor guiado com vitória. **Não entra na Arena.**
- **Word Online:** tabela `documentos_word` (RLS do próprio aluno). Folha sempre em papel (**A4** padrão; Carta, Ofício, A5, A3). No celular a altura da folha segue a proporção do papel (não `vh`/`mm` misturados). Guia **Início** compacta (fonte, N/I/S, tachado, sobrescrito, efeitos de texto, cor, bordas, biblioteca de marcadores, alinhamento, espaçamento, estilos com **Subtítulo** e **Criar um estilo**). Guia **Design** no modelo Word: **Temas** (grade Office), **Cores**, **Fontes**, espaçamento entre parágrafos, efeitos, definir como padrão; **Plano de Fundo da Página** (marca-d'água, cor, bordas). Guia **Referência** com **Sumário**, **Notas de Rodapé**, **Citações e Bibliografia** (APA/ABNT/MLA, fontes no navegador) e **Legendas**. Guia **Revisão** com ortografia, sinônimos, contagem, ler em voz alta, acessibilidade, idioma, comentários, marcação/controle, comparar, proteger e tinta. Negrito e formatação de texto só no trecho selecionado; sem seleção mostra “Selecione o que quer alterar.” Clique numa imagem abre a guia **Formatar imagem** (redimensionar, quebra de texto incl. **justa**/frente/atrás, avançar/recuar, estilos rápidos); **arrastar** a imagem reposiciona (fluxo ou livre). No **mobile**: rótulos de categoria da faixa ocultos; busca global (lupa ao lado de **Salvar**) com sugestões; nas guias com muitas ferramentas, **barra de rolagem horizontal** (estilo clássico) abaixo da faixa indica itens à esquerda/direita. Guia **Inserir**: imagens, **Páginas** (cada folha é independente: página em branco / quebra cria nova folha com **cabeçalho** e **rodapé** próprios), tabela com **grade personalizada** e **desenhar tabela**; clique na tabela abre a guia **Layout** das ferramentas de tabela (inserir/excluir linhas e colunas; botão **+** nas bordas), **cabeçalho** / **rodapé** (folha começa sem texto nem rótulos; só aparecem no **duplo clique** no topo/fundo ou em Inserir), **número de página** (da folha ativa), **letra capitular**, **formas** (retângulo, elipse, triângulo, linha) e link. **Layout** no modelo Word (setinha). Autosave na conta + botão **Salvar** no cabeçalho. Arquivo → menu estilo Backstage à esquerda. Salvar como: lista de tipos do Word (**.docx**, .doc, PDF, HTML, RTF, TXT, ODT, XML, XPS, modelos…). Sem exportar HTML cru na UI principal. Teclado virtual esconde a faixa (exceto com Arquivo aberto). App em vertical.
- **Áreas globais:** tabela `areas_app` (Loja, **Atividades com computador**, Computador Online/Word Online, Snowboard, Clã). Coluna `modo_liberacao`: `todos` | `bloqueado` | `selecionados`. Whitelist em `areas_app_liberacao_usuario` (profile_id + chave). Helper `area_bloqueada_para(chave, profile_id)`; app usa RPC `listar_areas_app_usuario` (bloqueio efetivo por aluno). Super Painel (`/painel` → Áreas do app): **Todos** / **Bloquear** / **Selecionados** + busca via `painel_buscar_usuarios_liberacao` (aluno, professor e admin) + atalho **Liberar minha conta**. Só `is_painel_dev`. Word Online pode ficar liberado com Atividades bloqueadas (`computador_atividades`). Não mistura com `atividades` escolares nem Arena. Informática Avançada continua pela regra da Fase 1 (por aluno).

### Notificações (sino + toast)

- **Tipo `mensagem`:** INSERT em `mensagens_amigos` dispara `trg_notificar_mensagem_amigo`. Agrupa por remetente enquanto estiver não lida. Abrir o chat chama `marcar_notificacoes_mensagem_lidas`.
- **Sino vermelho:** conta só tipos importantes — `ultrapassagem`, `mensagem`, `conquista`, `pedido_amizade`, `desafio_duelo`, `sistema`, `convite_clan`.
- **Toast no topo:** mensagem, ultrapassagem e conquista aparecem na frente da tela (~4,5s). **Não** aparece em partida (`useIsInGameplay`). Pedido de amizade e convite de clã têm toast próprio (abre `/notificacoes`); convite de duelo continua no modal.
- **Lista `/notificacoes`:** importantes na lista principal. PA/moedas/ranking (`conquista_moedas`, `subiu_ranking`) e o resto ficam em **Pontos e avisos**, empilhados, com **Ver mais**. Abrir a página chama `marcar_todas_notificacoes_lidas` (o sino zera: quem entrou já viu o que estava lá).
- **Aviso do sistema (`tipo = sistema`):** Super Painel `/painel/notificacoes` envia atualização/novidade (`painel_enviar_aviso`). Destino: `todos` | `alunos` | `professores`. Grava histórico em `painel_avisos` e um row em `notificacoes` por conta. Entra no sino vermelho, na lista principal e no toast do topo. Link opcional só caminho interno (`/aprender`). Teto 8 envios/hora. Só `is_painel_dev`. Não mistura com Arena nem `atividades`.

### Emblemas de marco (tags 1k / 10k / 20k PA)
- **Catálogo:** `emblemas_marco` (`primeiro_1k`, `primeiro_10k`, `primeiro_20k`) com `pa_marco` e `icone_path` em `/badges/emblema-*.png`.
- **Titular único:** `emblemas_marco_usuario` — índice único por `emblema_id` (só um dono). Índice parcial único `ativo_nome` por perfil (só uma tag ao lado do nome).
- **Auto:** trigger em `arena_ranking` ao subir `pontos_temporada` chama `tentar_conceder_emblemas_marco_auto` se ninguém tiver o emblema ainda (inclui 20k).
- **Painel:** `/painel/emblemas` — `painel_conceder_emblema_marco` / `painel_remover_emblema_marco` (só `is_painel_dev`). Concede + notificação `conquista`.
- **Perfil:** seção Medalhas/tags (após amigos, antes de ofensiva/nível/patente); editar visível + tag no nome. Galeria pública só `visivel_perfil`.

### PWA — aviso para instalar no celular

- **Nome do app:** `InfoPlay` (`public/manifest.json` `name`/`short_name`, `applicationName` e `appleWebApp.title`). Não usar Infoway Duolingo.
- Detectar se o jogo já está instalado: `display-mode: standalone` / `navigator.standalone` (abre pelo ícone), evento `appinstalled`, e `getInstalledRelatedApps` quando o Chrome expõe.
- Quem **já instalou** não vê o aviso. Quem abre no navegador do celular e **ainda não instalou** vê o modal (`InstallAppPrompt`) no login e no app.
- **Agora não** esconde só nesta sessão (`sessionStorage`). Na próxima abertura, o aviso volta se ainda não estiver instalado.
- Não exibir durante Arena em foco, Word Online em edição nem `/jogo/*`.
- **Safe area (iPhone):** `viewport-fit: cover` + `appleWebApp.statusBarStyle: black-translucent` pintam por baixo da barra de status. A barra de XP (`.top-stats-bar-slot`) e o `.safe-top` usam `env(safe-area-inset-top)` para o conteúdo não ficar escondido no iPhone SE / notch. A nav de baixo já usa `safe-area-inset-bottom`.
- **Ícone da Arena (nav):** o atalho `/pratica` mostra a **patente atual** do jogador (`PatenteIcon` + PA/posição já carregados no `AppShell`), não o ícone de espadas.

### Tutoriais por área (primeira visita)

- Na **primeira visita** de cada área do aluno, abrir um guia modal (`AreaTourHost`).
- Conteúdo: para que serve a área + como usar (`src/lib/onboarding/tour-areas.ts`).
- **Avançar** sempre disponível; **Pular** bloqueado por **15 segundos**, com aviso para não pular e não ficar perdido.
- Progresso em `localStorage` (`infoplay-area-tours-v1`). Não exibir durante foco de partida da Arena.

### Super Painel — picos de uso simultâneo

- **Tabelas:** `uso_simultaneo_amostras` (série temporal ~1/min), `uso_simultaneo_picos` (recorde por hora / dia / global, fuso `America/Sao_Paulo`).
- **Fonte:** heartbeat `touch_last_seen` → `registrar_uso_simultaneo_amostra` (online = `last_seen_at` nos últimos 3 min; breakdown alunos/professores/outros).
- **RPC:** `painel_uso_simultaneo(p_dias)` só `is_painel_dev`.
- **UI:** `/painel` (bloco) e `/painel/engajamento`.

### Super Painel — contas

- **Acesso:** `is_painel_dev` / `PAINEL_ADMIN_EMAILS` — `leandrostfj@gmail.com` e `@67` (`britoleandro820@gmail.com`). Essas contas abrem Super Painel, Professor e Gestor.
- **Alunos e professores:** `/painel/alunos` (`painel_listar_alunos` com `p_role` `student` | `teacher`). Edição via `painel_atualizar_aluno` (nome, @; turma só aluno). PA da temporada via `painel_set_pontos_arena` (aluno, professor e admin). Ranking do painel e o escopo `global` do jogo (`listar_ranking_arena` / `obter_ranking_arena`) incluem aluno, professor e admin. `listar_ranking_arena` devolve `online` (`last_seen_at` nos últimos 3 min) para qualquer jogador da lista — não exige amizade; a UI mostra o ponto verde no avatar. Escopo `alunos` lista só `role = student` (aba **Alunos** na Arena). Escopo `turma` para professor/admin (aba **Meus alunos**) devolve `turma_id`, `dia_semana` e `turno`; a UI filtra por chips (**Todas** ou uma turma) e, em Todas, agrupa e reordena por turma. O professor não entra na lista dos alunos. A barra do app lê só `profiles` + `streaks` + uma linha de PA (`arena_ranking`). Sync de ofensiva/conquistas, posição (`obter_posicao_ranking_arena`), notificações e matchmaking de duelo sobem depois do primeiro paint (`scheduleIdle`). `obter_ranking_arena` fica para a Arena. A lista completa só sobe quando o bloco Ranking entra na tela; a UI pinta 25 linhas e o resto em «Mostrar mais». Aba, filtro de turma, «Mostrar mais» e a rolagem ficam em `sessionStorage` + cache do ranking (~90s): voltar do perfil não remonta em Alunos nem refaz o RPC. Loja e Clã guardam a aba do mesmo jeito. Perfil usa `obter_posicao_ranking_arena(profile_id)`. `/aprender` não espera sync nem ranking — pinta o hub na hora. PA nunca fica negativo (`greatest(0, …)` + `CHECK pontos_temporada >= 0`); quem zera continua visível com 0.
- **Editar perfil:** um botão no `/perfil` abre a edição em tela cheia (nome, biografia e avatares). Professor e admin alteram o nome (`atualizar_meu_nome` atualiza `display_name`/`nome_completo` e o `professor_nome` das turmas/alunos). Aluno vê o nome bloqueado; só troca se tiver `tokens_troca_nome` ≥ 1 (consome 1). Sem token, o campo fica visível e travado.
- **Exclusão:** `painel_apagar_aluno` continua só aluno (confirmação pelo @).

### Cadastro

- **Primeira visita:** sem sessão e sem cookie `infoplay_visitou`, `/` e `/login` vão para `/cadastro?role=student`. Depois disso o `/` volta a abrir o login. Recuperação de senha e `?role=teacher` não são desviados.
- **Aluno:** código `INFO2026` (Informática) aplicado automaticamente (`CODIGO_CADASTRO_ALUNO`). Não digita código: começa na escolha de professor, dia e horário, depois conta.
- **Botão Cadastre-se:** verde `#58cc02` (diferente do Entrar).
- **Professor:** digita o código `03prof` (`invite_codes.audience = teacher`). `PROF2026` continua válido. Sem código válido o cadastro não segue.
- **Recuperar senha:** `POST /api/auth/reset-password`. Se houver `SUPABASE_SERVICE_ROLE_KEY` + `RESEND_API_KEY` (ou SMTP), gera o token e manda e-mail em português (remetente Infoway) para `/redefinir-senha?token_hash=…`. Sem essas vars no servidor, cai no `recover` do Supabase Auth (não trava com «e-mail não configurado»).

### Chat de amigos
- Mensagens mostram só a hora (`HH:mm`) no canto do balão. A data flutua no topo da conversa (`Hoje`, `Ontem` ou `dd/MM/aaaa`) e troca ao rolar, no estilo WhatsApp.
- No celular, o campo e o botão Enviar saem do fundo da página e ficam **acima** do teclado (`useChatComposerTop` + folga `KEYBOARD_FIELD_GAP`). A barra inferior some enquanto digita. Em atividades e outros campos, `useKeepFocusedFieldVisible` sobe o scroll para o texto digitado não ficar atrás do teclado.

### Atividades da apostila (turma)

- No celular, o textarea de resposta sobe com o teclado (`useKeepFocusedFieldVisible`); a barra inferior some enquanto digita.
- **Liberar até a aula** grava `turmas.atividades_marcadas_ate` (ordem_global). Alunos atuais recebem liberação + entrega marcada.
- **Aluno novo** na mesma turma herda o recorte (`aplicar_atividades_liberadas_da_turma` no INSERT/UPDATE de `turma_id`). Não mistura com Arena.
- **Checklist manual:** em `/professor` (e no checklist do aluno), o professor clica no X cinza, confirma a entrega e a RPC `professor_marcar_atividade_aluno` grava `atividade_respostas` (`origem` professor, `motivo` checklist_manual). Check verde não desmarca. Só turma que `professor_pode_gerir_turma`.
- **Intervalo:** 3 dias entre aulas. Se o aluno levou **7 dias ou mais** desde que a aula estava disponível até enviar, a próxima libera na hora (`atividade_esta_liberada`). Não mistura com Arena.

### Minigame Snowboard Data Run (isolado)

- **Rota:** `/jogo/snowboard` (acesso direto por URL; sem card no hub por enquanto).
- **Stack:** React Three Fiber + Zustand em `src/features/snowboard-game/`.
- **Performance temp:** DESCENT_ONLY = true — só descida (sem rampas/rails/obstáculos/décor pesado; malha leve). Voltar a alse depois.\n- **Gameplay (estilo GMA):** freeride — `playerX` + `yaw` (±180°) + velocidade **assinada** no heightmap. **Sem motor:** largada parado; acelera só se o nariz aponta pra descida (até ~260 km/h); dá pra tentar subir de volta. No toque: 2 botões (esq/dir); **os dois juntos = pulo**; **alternar (rebolada) = impulso** (plano/subida); puxar pra trás = freio; toque duplo na pista = pulo extra. No PC: A/D virar (A+D = pulo; alternar = rebolada), S freio, Espaço pulo. Corpo lean/contra-rota oposto à prancha. Spray no movimento/freio. **Pontuação** (`useScoreSystem` / `trick_score.yaml` + `freeride_challenge.yaml`): spins/flips/combos; metas score 450, vel 15–30, drops; nota S–D ao fim.
- **Câmera:** isométrica / tilt-shift estilo Grand Mountain Adventure (`CAM_AERIAL = true`): offset ~`[0, 20, 20]` (phi 45°, dist 28.28), FOV 42. `CAM_AERIAL = false` volta ao follow 3ª pessoa clássico.
- **Luz:** skybox **mountains** (`postprocess.skybox_idx: 3`) via `SkyboxAtmosphere` + `MountainSun` (direcional forte, shadow map 2048 no desktop). Cena usa `ACTIVE_LIGHTING` (ambient/hemi frios de neve). **Pós** (`PostFX`): Bloom, HueSaturation, BrightnessContrast, Vignette, filmgrain, chroma; névoa `fog_t01=1` / alpha 0.5.
- **Terreno:** heightmap **procedural** aberto (GMA): face larga (`CHUNK_WIDTH≈320`), ombros escalaveis, vale raso. Malha suave. Corduroy leve em `DESCENT_ONLY` (cor de vértice). **Rastro:** `SnowTracks` com canal afundado + bermas (`MATERIAL_DEPTH` + spray/clumps nas bordas). NPCs / Lifts / Obstáculos como antes. Fora da Arena/`atividades`.
- **Teleférico:** no vale, o jogador **clica** em **Pegar teleférico** (estação azul). Status `LIFTING` sobe até a largada; soltura com `draglift.release_speed`. Não é automático.
- **Rider:** lean de quadril + coluna (`Player` + ossos Mixamo em `SnowboardCharacter` com poses de `posture_snowboard`/`posture_ski`). Áudio de ride (`RideAudio` / `audio.yaml`): vento, neve, curva, pulo/pouso.
- **Assets:** catálogo em `config/assets.ts` + dressing CC0 Kenney (`config/kenney.ts`, `public/models/kenney/` — carros, casas, pinheiros com neve, cercas). Modelos em `public/models/`. Preload seletivo via `config/preload.ts`.
- **Lobby:** overlay arcade em `LobbyScreen`; seleção em `CharacterSelectScreen` (Personagens / Pranchas com grade + preview); catálogo de pranchas com meshes `classic-surf`, Kenney Mini Skate e trenó Holiday (CC0); loadout em `useSnowboardLoadout` (persist `infoplay-snowboard-loadout-v1`).
- **Regra:** **Não** entra no pool da Arena, Duelo, Competição nem em `atividades`. Ranking e partidas são **próprios**.
- **Tabelas:** `snowboard_partidas` (log), `snowboard_melhores` (recorde por aluno).
- **RPCs:** `finalizar_snowboard_partida(p_pontuacao, p_itens, p_duracao_seg)` — XP (`fonte = snowboard`, até 150/run), moedas (+5 recorde pessoal; +10/+5/+3 top 3 semanal global); `listar_ranking_snowboard(p_escopo)` — escopos `global` e `turma`.
- **UI:** fullscreen em `/jogo/*` (AppShell oculta nav/stats). HUD in-game alinhado a GMA (`hudLayout.ts`: minimap esquerdo, stats topo-direita, quickmenu canto, botões em 0.85). Alvo visual: `docs/refs/snowboard/`.

### Área Diversão (arcade na Arena)

- **Hub:** card retangular `ArenaDiversaoCard` abaixo do INFO ICE (mesmo padrão visual de Competição/Treino/Duelo). O ícone é uma grade 2×2 com capas dos jogos do `arcade-catalog`.
- **Rota:** `/pratica/diversao` — grade de jogos (`ArenaDiversaoSection` + `arcade-catalog.ts`).
- **Play:** jogos no **domínio próprio** (Venge, Smash Karts, Vectaria, Gold Digger, Narrow.one) abrem **iframe** no app, com sandbox (sem `allow-top-navigation`) para o jogo não sequestrar a página. **Poki** e portais (Subway, Temple Run, Moto X3M, DeadRise, Slope…) abrem em **nova aba** — espelhos `.embed` redirecionavam para outro site ou travavam o carregamento.
- **Regra:** **Não** gera XP, PA, ranking da Arena nem mistura com `atividades` / Competição / Duelo. Só lazer no intervalo.

---

## 3. Padrão de evolução pedagógica (variantes de questões)

Para fixação profunda, a mesma competência técnica pode existir em formatos progressivos (`questoes` e, quando couber, `questao_variantes`).

### Formato 1: Múltipla escolha / VF (`multipla_escolha` / `verdadeiro_falso`)

- **Objetivo:** Reconhecimento e discriminação.
- **Estrutura:** Pergunta direta com 4 alternativas (apenas 1 correta).
- **Distratores:** 3 falsas **plausíveis e controversas** (erros comuns reais). Proibido absurdo óbvio ou enunciado que já entrega a resposta.

### Formato 2: Completar lacuna (`complete_lacuna`)

- **Objetivo:** Lembrança de termos e sintaxe com apoio visual.
- **Estrutura:** O enunciado contém `_____`. A UI pode mostrar chips + campo “digite”. Alternativas guardam termos; o correto deve bater com o digitado/selecionado.

### Formato 3: Ordenação de blocos (`ordenacao_blocos`)

- **Objetivo:** Montar uma sequência em que a **ordem importa de verdade**.
- **Quando usar (válido):**
  - Passo a passo / procedimento (menu → comando → resultado; fórmula montada).
  - Ordem temporal ou hierárquica (“quem vem primeiro”, gerações, camadas).
  - Ordem de velocidade / magnitude / prioridade (mais rápido → mais lento, etc.).
  - Funções e sintaxe (pedaços de fórmula/caminho que só fecham numa ordem).
- **Quando NÃO usar:** se **qualquer** ordenação dos blocos for igualmente correta ou a ordem for arbitrária (lista de exemplos sem relação). Nesse caso → MC / lacuna / digitar.
- **Estrutura:** `alternativas` com pedaços e `ordem` (inteiro) da sequência correta.
  - *Exemplo:* `[=SOMASE(]` → `[A1:A10;]` → `[">50") ]`.
- **UI:** selo **Ordenar**, instrução “Monte a ordem correta” (1º → 2º → 3º), área “Sua ordem” vs “Blocos para ordenar”.
- **Tempo Arena:** **60 segundos** (`arena_tempo_max_seg`).

### Enunciados longos (regra de tempo Arena)

- **Definição:** enunciado com **mais de 3 linhas** — `max(linhas por \\n, ceil(length/48)) > 3` (soft-wrap mobile ~48 chars).
- **Tempo:** **60 segundos** em Competição / Duelo / Sala (mesmo valor da ordenação). Também **60s** se `imagem_url` estiver preenchida, ou se o enunciado pedir função/fórmula do Excel (SOMA, SE, PROCV…). Questões curtas: **35s** (fácil/médio) e **40s** (difícil). `multipla_selecao`: **45s**.
- **Nível:** textão **não** fica em `basico` — se o enunciado é grande, `dificuldade = intermediario` (vale Treino e Duelo fácil). Questão sem marca de nível → `intermediario` (não vaza no Básico).
- **Até 1000 PA:** Competição, Treino, Duelo e Sala **não** sorteiam enunciado grande (`arena_aluno_liberou_enunciado_grande`). No Duelo, os dois jogadores precisam da marca. Mesmo limiar da Q8 de redes (`arena_competicao_redes_min_pa`).
- Helper SQL: `arena_enunciado_e_grande(enunciado)`; JS: `arenaEnunciadoEGrande`.

### Formato 4: Resposta digitada (`resposta_digitada`)

- **Objetivo:** Evocar o termo/atalho **sem** chips nem alternativas na tela (só input).
- **Uso:** Somente `dificuldade = basico` (respostas curtas: `Ctrl+B`, `Ctrl+N`, `Writer`, etc.).
- **Atalhos:** `Control N`, `Ctrl+N` e `Ctrl + N` são o mesmo gabarito; no Word PT-BR negrito aceita **N** e **B**.
- **Gabarito:** Uma ou mais alternativas com `correta = true` (sinônimos aceitos); a UI **não** as exibe.
- **Não** substitui lacuna intermediária/avançada.

### Formato 5: Múltipla seleção / checkbox (`multipla_selecao`)

- **Objetivo:** Discriminar **várias** respostas corretas ao mesmo tempo (não basta uma).
- **Estrutura:** 3+ alternativas; **≥ 2** com `correta = true`; o aluno marca checkboxes e toca **Enviar**.
- **Correção:** conjunto **exato** — todas as corretas marcadas e nenhuma incorreta.
- **Distratores:** erros comuns plausíveis (mesma qualidade da MC).
- **UI:** `MultiplaSelecaoCard`; payload JSON `{ "alternativa_ids": ["…"] }`.
- **Arena:** incluída em `arena_tipos_questao()`; tempo máximo 45s (60s se enunciado grande).

### Referência visual opcional (`imagem_url`)

Não é um tipo novo. Qualquer formato pedagógico acima pode ter um print junto do enunciado.

- **Colunas em `questoes`:** `imagem_url text NULL`, `imagem_legenda text NULL`. Vazias até o professor anexar.
- **Seeds:** não precisam preencher imagem.
- **Storage:** bucket público `questao-imagens` (PNG/JPEG/WebP/SVG, até 2 MB). Path `{questao_id}/{uuid}.ext`. Upload só `is_teacher_or_admin()`.
- **UI aluno:** `QuestaoImagem` abaixo do enunciado; toque amplia. Sem URL = layout igual ao de hoje.
- **Painel:** anexo na criação e vincular/trocar/remover em questão já existente.
- **Arena:** RPCs devolvem `imagem_url` / `imagem_legenda`. Tempo **60s** se houver imagem (mesmo critério de enunciado longo).
- **Atividades:** sem imagem (não misturar com Arena/trilhas).

### Revisão espaçada (obrigatório ao seedar variantes)

- O trio pedagógico continua válido, mas **proibido** colocar 2+ formas do **mesmo conceito** na mesma lição ou em lições consecutivas.
- Distância mínima: **≥ 3 lições** (ou módulo seguinte) entre variantes do mesmo conceito.
- Primeira exposição: preferir `multipla_escolha` ou `resposta_digitada` (se básico). Formas seguintes = **revisão** mais à frente na trilha.
- **Injeção no Aprender:** `revisoes_pendentes` só traz itens da **mesma** `trilha_slug` da lição aberta. Word/Excel não entram no início do IPD (nem o inverso).

### Títulos de lição

- Títulos **amplos** (ex.: “Formatação de texto”, “Página e layout”).
- **Proibido** micro-tópico que force cluster (“Atalhos de negrito e realce”).
- Cada lição ativa: **exatamente 5 questões**, misturando assuntos do módulo.

### IPD — pacote de revisão (2026-09-30)

- Módulos **6 a 15** (`ordem` 5–14), título `N. Revisão espaçada`, depois do caminho que já existia.
- 100 lições `tipo = review`, ativas, 5 questões cada (500). Títulos amplos; a segunda metade de cada módulo leva o sufixo `(continuação)`.
- O mesmo conceito não se repete na mesma lição nem antes de 3 lições de distância, dentro desse bloco.
- `resposta_digitada` desse pacote fica em `dificuldade = basico`.
- Quem já concluiu a lição `a3a3a3a3-0000-4000-8000-000000000623` recebe a primeira lição nova como `available`.

### Windows e Segurança — pacote de revisão (2026-09-30)

- Windows: módulos **6 a 15** (`ordem` 5–14). Segurança da informação: módulos **5 a 14** (`ordem` 4–13). Título `N. Revisão espaçada`, depois do caminho que já existia.
- Cada trilha ganha 100 lições `tipo = review`, ativas, 5 questões cada (500). Títulos amplos; a segunda metade de cada módulo leva o sufixo `(continuação)`.
- O mesmo conceito não se repete na mesma lição nem antes de 3 lições de distância, dentro de cada bloco.
- `resposta_digitada` desses pacotes fica em `dificuldade = basico`.
- Quem já concluiu `a3a3a3a3-0000-4000-8000-000000000641` (Windows) ou `a3a3a3a3-0000-4000-8000-000000000664` (Segurança) recebe a primeira lição nova como `available`.

---

## 4. Modelagem de banco de dados (padrão SQL seed)

Sempre que gerar novos inserts no arquivo `seed_conteudo.sql`, certifique-se de preencher os metadados corretamente para não quebrar as RPCs da Arena e do Duelo.

### Tabela `questoes`

```sql
INSERT INTO questoes (id, licao_id, trilha_slug, tipo_questao, enunciado, explicacao, dificuldade, ordem)
VALUES
(
  'uuid-aqui',
  'uuid-da-licao',
  'excel',
  'multipla_escolha',
  'Enunciado da questão?',
  'Explicação didática para o feedback do aluno.',
  'intermediario',
  1
);
```

> Nota: no schema real a FK de lição passa por `quiz_id` → `quizzes` → `licoes`; `tipo` é a coluna enum `questao_tipo`.

### Tabela `alternativas`

```sql
INSERT INTO alternativas (id, questao_id, texto_alternativa, correta, ordem)
VALUES
(
  'uuid-alternativa',
  'uuid-da-questao',
  'Texto da resposta',
  TRUE,
  1
);
```

### Tabela `questao_variantes` (revisões espaçadas e repetições dinâmicas)

```sql
INSERT INTO questao_variantes (id, questao_pai_id, tipo_questao, enunciado, configuracao_variante)
VALUES
(
  'uuid-variante',
  'uuid-da-questao-original',
  'complete_lacuna',
  'Texto com _____ para o aluno completar.',
  '{"gabarito": "PROCX"}'
);
```

---

## 5. Instrução comportamental para o Cursor

- **NUNCA** misture dados das tabelas de `atividades` com o fluxo da Arena/Duelo.
- **NUNCA** mude a estrutura das rotas sem garantir que o middleware/proxy valide se o usuário está logado no Supabase.
- Ao criar queries de sorteio na Arena (`arena_questoes`), aplique o filtro `WHERE trilha_slug != 'informatica_avancada'` por padrão, a menos que o parâmetro do usuário explicitamente autorize a trilha avançada.
- **Ofensiva (foguinho):** aluno zera se pular um dia (`sincronizar_ofensiva`). `teacher` e `admin` têm piso 2 (`ofensiva_piso_staff`): na queda não descem de 2 e o foguinho laranja permanece; se jogarem, `atualizar_streak` sobe normalmente acima de 2.
- **Moedas / loja:** saldo em `profiles.moedas`; coleta via conquistas (`coletar_moedas_conquista`); gastos em `loja_itens` (restaurar ofensiva, tags, molduras). Não misturar com Atividades.
- **Nível da conta:** derivado de `profiles.xp_total` (`nivelConta`: 1 + floor(xp / 100)). A barra e o perfil mostram só o nível. O clique abre a barra de XP até o próximo (`progressoNivel`). Não é a patente da Arena (essa usa PA).
- **Conquistas:** `conceder_badges` roda ao terminar lição/quiz e, na Competição, no gatilho de `arena_ranking` (PA/partidas). Abrir o app (`sincronizar_notificacoes_conquistas`) reavalia quem já cumpriu e ainda não tinha a badge. Série `trilhas` conta só lições `ativo = true` de trilhas ativas (igual ao percentual do perfil). Prática Simulador e reservas suspensas não travam a conquista.
- Ao seedar conteúdo: respeitar §3 (espaçamento de variantes, títulos amplos, distratores, ordenação só procedural, `resposta_digitada` só em básico).

## 📏 6. DIRETRIZ DE ESCALA DE CONTEÚDO (META: 100 LIÇÕES)
- Cada uma das 7 trilhas essenciais deve evoluir progressivamente até atingir a meta de **100 lições**.
- Cada lição deve conter estritamente **5 questões** no modo 'Aprender' (progresso fixo ordenado do básico ao intermediário/avançado).
- As lições são agrupadas em Módulos Temáticos de 10 a 15 lições para manter a navegação scannable no app.
