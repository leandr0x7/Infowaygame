# 📜 HISTÓRICO DE ATUALIZAÇÕES — INFOPLAY

Este arquivo registra cronologicamente todas as alterações estruturais, correções de bugs, adições de conteúdo e refatorações do sistema, servindo como memória técnica do projeto.

---

## [2026-10-27] — Workspace Andressa: trilha em 100%
- **O que foi alterado:** as 10 lições restantes do módulo 14 (revisão espaçada) da trilha Google Workspace foram marcadas `completed` no `progresso_licao` da andressalauanne; `progresso_trilhas` passa a 100% (113/113).
- **Por que foi alterado:** após o conteúdo base não havia continuidade de matéria nova — só revisão; pedido para fechar a trilha em 100%.
- **Impacto no Sistema:** só dados da conta dela. Sem migration de schema.

## [2026-10-26] — Aviso: Temporada do Hype em 01/11
- **O que foi alterado:** aviso geral (`painel_avisos` + notificações `sistema`) anunciando a Temporada do Hype a partir de 01/11 (1 mês), chance de outro 1º lugar e prêmio para quem terminar em primeiro.
- **Por que foi alterado:** preparar a base para a disputa após o fim da temporada atual em 31/10.
- **Impacto no Sistema:** só push in-app. Temporada nova ainda não criada no banco — só o aviso.

## [2026-10-26] — Temporada Ranqueada até 31/10 + aviso campeã Andressa
- **O que foi alterado:** `arena_temporadas` (`2026-09-lancamento`) com `fim = 2026-10-31` (migration `20261026120000_*`). Datas da temporada e dias restantes no topo da Arena, cartão Ranqueada e texto do ranking. Aviso geral (`painel_avisos` + 265 notificações `sistema`) parabenizando Andressa (1º lugar) e confirmando que a premiação já foi entregue.
- **Por que foi alterado:** temporada tinha fim aberto (2099); pedido para fechar em 31/10 e comunicar a campeã a todos.
- **Impacto no Sistema:** dados já no Supabase. Deploy do app para as datas na UI. Após 31/10 ainda é preciso desativar a temporada / abrir a próxima (o flag `ativa` não cai sozinho).

## [2026-10-13] — Chat geral: aba Meu chat (conversas com amigos)
- **O que foi alterado:** painel do Chat geral ganha abas **Geral** / **Meu chat**; em Meu chat lista conversas abertas, botão Nova, escolha de amigo e thread embutida (`MeuChatPanel` + `AmigoChat` embedded). Badge de não lidas na aba.
- **Por que foi alterado:** atalho para o chat entre amigos sem sair do painel do header.
- **Impacto no Sistema:** só cliente. Página `/amigos` (Mensagens) permanece.

## [2026-10-13] — Loja: sem cadeado na vitrine nem no ícone
- **O que foi alterado:** removidos cadeado/aviso de bloqueio no ícone da loja (`TopStatsBar`), banner da página e cards/sheet por `compraTravada`; itens mostram preço normal. Compra continua desabilitada (“Compra em breve”) + gate no RPC para quem não está liberado.
- **Por que foi alterado:** todos devem entrar e olhar a loja sem visual de cadeado; só a compra fica restrita.
- **Impacto no Sistema:** só cliente. Cadeado de mérito (requisito) dos itens permanece.

## [2026-10-13] — Word: questão sem alternativas (travava Andressa)
- **O que foi alterado:** restauradas as 4 alternativas da questão `bbb18891-…` («O que destacar nas experiências anteriores, segundo a aula?») e checagem de cobertura das MC/seleção da trilha Word (sem questões com 0 opções).
- **Por que foi alterado:** a aluna andressalauanne ficava presa na lição — múltipla escolha sem opções e sem como avançar (alternativas da migration não estavam no banco).
- **Impacto no Sistema:** só dados no Supabase. Ela pode atualizar/reabrir a trilha Word e responder normalmente.

## [2026-10-13] — Header: sem ícone de ranking; layout cabe no celular
- **O que foi alterado:** removida a patente/ranking do `TopStatsBar`; faixa vira `flex` (stats à esquerda, chat + loja + menu à direita), sem `translate` que empurrava o chat sobre a ofensiva; chips um pouco mais compactos no mobile.
- **Por que foi alterado:** em telas estreitas o chat ficava em cima da ofensiva; o ícone de ranking ocupava espaço desnecessário (a Arena já mostra a patente no menu inferior).
- **Impacto no Sistema:** só cliente. Patente permanece no BottomNav da Arena.

## [2026-10-13] — Menu inferior: Atividades dentro do Aprender
- **O que foi alterado:** removido o botão Atividades do `BottomNav`; Material digital e Atividades entram no hub `/aprender` (`AprenderModeSelector`). `/atividades` redireciona para Aprender; voltar das subpáginas aponta para `/aprender`. Badge de atividades passa para o ícone Aprender.
- **Por que foi alterado:** simplificar o menu inferior e concentrar estudos no Aprender.
- **Impacto no Sistema:** só cliente. Rotas `/atividades/material`, `/atividades/lista` e `/atividades/[id]` seguem iguais.

## [2026-10-13] — Desafiante separado por ranking + banner Lendário da Andressa
- **O que foi alterado:** `listar_ranking_arena` calcula Desafiante pela posição **global** no escopo `global` e pela posição entre **alunos** nos demais; cliente alinhado (`ArenaLeaderboardList`, textos de patente). Concedido e equipado `banner_raios` (Tempestade de Raios) para andressalauanne (mérito Lendário).
- **Por que foi alterado:** no ranking global a patente Desafiante seguia o ranking de alunos (ex.: 4ª aluna fora do top 4 global); Andressa tinha o mérito Lendário sem o banner no perfil/Meus itens.
- **Impacto no Sistema:** RPC já no banco. Refresh limpa cache do ranking. Banner já equipado na conta dela.

## [2026-10-13] — Loja: vitrine aberta para todos; compra só para selecionados
- **O que foi alterado:** `/loja` deixa de mostrar tela cheia de bloqueio — todos veem a vitrine; itens ficam com cadeado/`compraTravada` e botão “Compras ainda não liberadas” quando `area_bloqueada_para('loja')`. Banner no topo da loja. Menu/TopStatsBar e card de ofensiva do Aprender sempre abrem `/loja` (texto “vitrine aberta · compras em breve”). RPC `comprar_item_loja` já rejeita compra se a área estiver bloqueada para o usuário.
- **Por que foi alterado:** pedido para todos poderem olhar a loja, e só contas liberadas no painel (modo selecionados) poderem comprar.
- **Impacto no Sistema:** cliente + gate já no banco. Quem está em `areas_app_liberacoes` continua comprando; demais só navegam. Deploy/refresh.

## [2026-10-12] — Tag de marco: tooltip cabe na viewport
- **O que foi alterado:** `EmblemaMarcoBadge` mede o balão, escolhe lado com espaço e faz clamp nas bordas da tela; ranking/perfil preferem `labelSide="left"`.
- **Por que foi alterado:** descrição ainda cortava à direita no ranking e no nome do perfil.
- **Impacto no Sistema:** só cliente. Deploy/refresh.

## [2026-10-12] — Tag de marco no ranking: tooltip completo (portal)
- **O que foi alterado:** `EmblemaMarcoBadge` renderiza a descrição via `createPortal` no `body` (posição fixed), sem cortar no `overflow-hidden` da linha do ranking.
- **Por que foi alterado:** ao clicar na tag no ranking da Arena o texto ficava quebrado/cortado pelo retângulo da linha.
- **Impacto no Sistema:** só cliente. Deploy/refresh.

## [2026-10-12] — Deploy: UI Aprender/Arena/perfil + emblemas comprimidos
- **O que foi alterado:** arte/visual de trilhas (`TrilhaVisual`, `AprenderArte`), ajustes em TrilhaList/PathView/ModuleSectionHeader, dinâmica/campeonato, ranking (`PodioIcone`), medalhas no perfil, PNGs dos emblemas menores, tipografia/CSS.
- **Por que foi alterado:** publicar alterações locais pendentes no `main`.
- **Impacto no Sistema:** só cliente + assets. Deploy via push.

## [2026-10-12] — Data histórica do marco (via partidas da Arena)
- **O que foi alterado:** coluna `marco_em` + `estimar_data_marco_pa` (soma acumulada de `arena_partidas`). Backfill: Ester 1k → 27/09/2026; Andressa 10k → 09/10/2026. UI/notificação usam `marco_em`.
- **Por que foi alterado:** a data da concessão (hoje) não era o dia em que cruzaram os PA; dava para estimar pelo histórico de partidas.
- **Impacto no Sistema:** já no banco. Estimativa pelas partidas da temporada (duelo/painel fora da soma podem deslocar um pouco). Deploy/refresh.

## [2026-10-12] — Tag de marco: data na descrição ao clicar no perfil
- **O que foi alterado:** `EmblemaMarcoBadge` mostra «Marco em DD/MM/YYYY» sob o nome ao clicar; `listar_emblemas_marco_ativos_nome` passa `concedido_em` (ranking/chat).
- **Por que foi alterado:** quem olha o perfil deve ver quando o marco foi alcançado.
- **Impacto no Sistema:** RPC já no banco. Deploy/refresh do cliente.

## [2026-10-12] — Aprender: rótulos sem borda; transferência de emblemas 1k/10k
- **O que foi alterado:** em `AprenderModeSelector`, «7 trilhas + Concurso» e «Simulador» ficam texto puro (sem pill/borda). Emblema 1k removido de leandroz7 e concedido a estersamely; 10k concedido a andressalauanne. `conceder_emblema_marco` inclui **Data do marco** (DD/MM/YYYY) na notificação.
- **Por que foi alterado:** pedido de UI limpa nos nomes do hub Aprender e redistribuição das tags de marco com mensagem datada.
- **Impacto no Sistema:** banco já atualizado (transferência + função). Deploy/refresh do cliente para o Aprender.

## [2026-10-12] — Medalhas só conquistadas + clique no rótulo; online clicável
- **O que foi alterado:** galeria de medalhas sem retângulo, só ícone tamanho do verificado (18px), clique mostra o nome («Primeiro jogador a chegar a X pontos»); só exibe conquistadas; bolinha online redonda e clicável («Online»). Nomes atualizados em `emblemas_marco`.
- **Por que foi alterado:** pedido de UI limpa no perfil e feedback ao tocar no online.
- **Impacto no Sistema:** nomes já no banco; deploy/refresh do cliente.

## [2026-10-12] — Perfil: Medalhas/tags mais visível + online no ranking (canto esq. superior)
- **O que foi alterado:** `ProfileEmblemasMarcoSection` em Card (após amigos), fallback por tabela se a RPC falhar; bolinha online do ranking em `-left/-top` no avatar.
- **Por que foi alterado:** a área de medalhas não aparecia claramente no perfil; online estava no canto inferior direito.
- **Impacto no Sistema:** só cliente. Deploy/refresh (PWA: fechar e reabrir).

## [2026-10-10] — Campeonato: limpar inscrição abandonada (limite de 3)
- **O que foi alterado:** `campeonato_limpar_inscricao_abandonada` cancela inscrição vazia ou parada há +6h; `criar_campeonato` limpa antes do limite; RPC `listar_meus_campeonatos_abertos` + UI na tela Criar (abrir/encerrar). Conta leandroz7: 3 fantasmas (CZW66W, C7372G, CVA5WV) cancelados.
- **Por que foi alterado:** criar novo falhava com «já tem 3 abertos» embora não houvesse campeonato ativo na tela — só inscrição abandonada no banco.
- **Impacto no Sistema:** migration já no banco. Deploy/refresh do cliente para a lista na UI.

## [2026-10-10] — Emblemas de marco (1k / 10k / 20k PA)
- **O que foi alterado:** tabelas `emblemas_marco` + `emblemas_marco_usuario` (um titular por emblema; um `ativo_nome` por perfil); seed dos 3 emblemas com assets em `public/badges/emblema-{1k,10k,20k}.png`; RPCs de aluno (`listar_meus_emblemas_marco`, `definir_emblema_marco_nome`, `definir_emblema_marco_visivel`), painel (`painel_listar/buscar/conceder/remover`) e `listar_emblemas_marco_ativos_nome`; trigger em `arena_ranking.pontos_temporada` para auto-concessão ao cruzar limiar (incl. 20k) se ainda livre; notificação `conquista` ao receber; UI perfil (seção Medalhas/tags + editar + tag no nome), ranking/chat, painel `/painel/emblemas`. Concedido `primeiro_1k` ao usuário leandroz7 para teste.
- **Por que foi alterado:** tags exclusivas de marco na Arena, no estilo verificado, com escolha de qual fica ao lado do nome e galeria no perfil.
- **Impacto no Sistema:** migrations já no banco remoto. Deploy/refresh do cliente. Painel Dev → Emblemas marco para conceder/remover. Auto-concede só se ninguém tiver o emblema ainda.

## [2026-10-10] — Selo ADM (A) no mesmo tamanho visual do P de professor
- **O que foi alterado:** `TeacherVerifiedBadge` / `AdminVerifiedBadge` aplica `scale: 1.28` no ícone A (mais margem no PNG) para alinhar ao P dourado.
- **Por que foi alterado:** o A azul parecia menor que o verificado de professor no ranking/perfil/chat.
- **Impacto no Sistema:** só cliente. Deploy/refresh.

## [2026-10-10] — Ranking Arena: status online no avatar
- **O que foi alterado:** `listar_ranking_arena` passa a devolver `online` (`last_seen_at` < 3 min). `ArenaLeaderboardList` mostra o ponto verde no avatar. Migration `20261010120000_ranking_arena_online.sql`.
- **Por que foi alterado:** pedido para ver quem está online no ranking, mesmo sem ser amigo.
- **Impacto no Sistema:** migration já no banco. Precisa deploy/refresh do cliente. Usa o mesmo heartbeat `touch_last_seen` dos amigos.

## [2026-10-10] — Ranking Arena: cast role::text (lista voltou)
- **O que foi alterado:** `listar_ranking_arena` / `obter_ranking_arena` passam `p.role::text` para `arena_patente_slug`. Migration `20261010011000_fix_arena_patente_slug_role_cast.sql`.
- **Por que foi alterado:** o enum `user_role` não casava com o parâmetro `text` — a RPC falhava e o ranking sumia.
- **Impacto no Sistema:** já no banco. Deploy só documenta a migration no repo.

## [2026-10-10] — Desafiante: 3 vagas entre alunos (4º aluno volta a valer)
- **O que foi alterado:** `arena_patente_slug` + `listar_ranking_arena` / `obter_ranking_arena` passam a calcular Desafiante pela **posição entre alunos** (com Lendário aluno: 2º–4º; senão 1º–3º). Professores não ocupam mais essas vagas. UI usa `patente_slug` do ranking. Migration `20261010010000_desafiante_vagas_alunos.sql`.
- **Por que foi alterado:** o 4º do ranking de alunos (Ester) ficava Elite III porque um professor pegava a 4ª vaga global.
- **Impacto no Sistema:** já no banco. Deploy do cliente para o ranking refletir o slug. Lendário segue 1º global com 10.000+ PA.

## [2026-10-09] — Aviso Chat geral: apagar antigo e reenviar formatado
- **O que foi alterado:** removidas as 256 notificações do aviso antigo do Chat geral; criado aviso novo (`b3f31111-…`) com texto em seções e quebras de linha. Em `/notificacoes`, `whitespace-pre-wrap` para a mensagem não colar tudo numa linha.
- **Por que foi alterado:** a versão exibida ficou sem quebra, tudo junto; pedido para apagar de todos e mandar de novo.
- **Impacto no Sistema:** banco já atualizado. Deploy do cliente necessário para as quebras aparecerem na tela.

## [2026-10-09] — Selo verificado ADM (ícone A) na conta admin
- **O que foi alterado:** asset `public/badges/verificado-admin.png`; `AdminVerifiedBadge` / `VerifiedRoleBadge` no mesmo fluxo do selo de professor (perfil, ranking, amigos, chat geral). Contas `role = admin` (ex.: username `67`) mostram o A azul; toque abre o rótulo «Administrador».
- **Por que foi alterado:** pedido para o ADM 67 ter verificado igual aos professores, com o ícone enviado.
- **Impacto no Sistema:** só cliente + asset estático. Precisa deploy/refresh.

## [2026-10-09] — Chat geral: rolar todas as mensagens das 24h
- **O que foi alterado:** RPC `listar_chat_geral` passa a devolver até **500** msgs (antes teto 100; a UI pedia só 60). `ChatGeralButton` pede 500 e só auto-rola para o fim se o usuário já estiver perto do final da lista. Migration `20261009170000_chat_geral_listar_24h.sql`.
- **Por que foi alterado:** com o chat movimentado, mensagens de ~30 min sumiam ao rolar porque ficavam fora do lote das 60 mais recentes; o scroll também puxava de volta ao fim a cada atualização.
- **Impacto no Sistema:** migration já aplicada no banco. Precisa deploy/refresh do cliente. Ainda vale a janela de 24 h; o teto de 500 é só proteção.

## [2026-10-09] — Botão voltar do celular: fecha popup e confirma sair
- **O que foi alterado:** `HistoryBackProvider` + `useHistoryBackLayer`. O chat geral registra uma camada no histórico: o voltar fecha o painel (como o X). Sem camadas e sem tela anterior na aba, pede confirmação antes de sair do app. Ligado no `AppShell`.
- **Por que foi alterado:** o voltar do celular atravessava o chat e ia saindo de tudo, às vezes até da sessão visualmente.
- **Impacto no Sistema:** só cliente. Outros modais podem usar `useHistoryBackLayer(open, onClose)`.

## [2026-10-09] — Chat geral: editar mensagem enviada
- **O que foi alterado:** RPC `editar_chat_geral` + coluna `editado_em`. Na UI, o autor vê o lápis, edita no lugar e salva; aparece o rótulo «editado». Migration `20261009160000_chat_geral_editar.sql`.
- **Por que foi alterado:** pedido para corrigir o que foi enviado no chat geral.
- **Impacto no Sistema:** já no banco. Só o autor edita; vale o mesmo filtro de ofensas/links e o limite de 300 caracteres. Mensagens com mais de 24 h não entram na lista e não editam.

## [2026-10-09] — Chat geral sem aviso de 24h; confirmar Sair no painel
- **O que foi alterado:** removido o subtítulo «As mensagens somem depois de 24 horas» do chat geral. No `PanelSidebarLayout`, o botão Sair abre `ConfirmDialog` antes de encerrar a sessão.
- **Por que foi alterado:** o aviso de 24h não deve aparecer; no painel admin um clique acidental em Sair expulsava a sessão.
- **Impacto no Sistema:** só cliente (chat geral e painéis que usam a sidebar compartilhada).

## [2026-10-09] — Duelo: cota de aposta sobe para 600 PA/dia
- **O que foi alterado:** `duelo_aposta_limite_dia()` e `DUELO_APOSTA_LIMITE_DIA` passam de 100 para 600. Textos em FAQ, card da Arena, testes e `INFO_ARCH.md`. Migration `20261009140000_duelo_aposta_limite_600.sql`.
- **Por que foi alterado:** pedido para permitir apostar até 600 PA no dia.
- **Impacto no Sistema:** já aplicado no banco. A cota usada hoje continua; só o teto sobe. Convites e salas já abertos não mudam.

## [2026-10-09] — Chat geral: barra sobe com o teclado
- **O que foi alterado:** `ChatGeralButton` / `PainelChat` passou a usar os mesmos hooks do chat com amigos (`useChatKeyboardLift`, `useChatComposerBottom`, baseline/estimate). O rodapé com o campo e o botão Enviar fica `position: fixed` e sobe com o teclado; ao fechar, desce.
- **Por que foi alterado:** no celular o teclado cobria a barra de digitação do chat geral.
- **Impacto no Sistema:** só cliente. Reaproveita `.chat-composer-dock` e `chat-keyboard-open`.

## [2026-10-09] — Perfil: ícone de patente e card de nível
- **O que foi alterado:** `PatenteIcon` mantém a caixa do tamanho pedido e dá zoom na arte (em vez de crescer o wrapper). Ajuste forte em mestre/elite/platina, que tinham muita margem transparente. No `StatsGrid` do perfil, os três cards (Ofensiva / Nível / Patente) passam a ocupar a coluna inteira; `NivelXpButton` usa `flex w-full` nesse modo.
- **Por que foi alterado:** o brasão de Mestre parecia espremido e sobrava um vão enorme até o rótulo; o card de Nível não preenchia a coluna da grade.
- **Impacto no Sistema:** só UI do cliente. Vale para header e grade do perfil e para qualquer lugar que use `PatenteIcon`.

## [2026-10-05] — Informática Concurso, pedidos de liberação, campeonato para alunos, código no celular
- **O que foi alterado:**
  - "Informática Avançada" passou a se chamar **Informática Concurso** (banco e telas).
  - **Pedido de liberação:** no cartão bloqueado da trilha, o botão "Estou no fim do curso — pedir liberação" pede um motivo. O pedido aparece em `/painel/liberacoes` com o progresso nas 7 essenciais e os botões Aprovar e Recusar. Ao aprovar, a trilha abre (`avancada_liberada` = concluiu a Fase 1 ou teve o pedido aprovado) e o aluno recebe uma notificação. SQL em `20261005130000_concurso_pedidos_campeonato_alunos.sql`.
  - **Campeonato:** qualquer aluno pode organizar (até 3 abertos por pessoa). O texto da tela fala em "organizador". Confronto com prazo vencido fecha quando qualquer pessoa abre a chave, sem depender da tela do organizador. O campeonato não começa com inscrito sem equipe.
  - **Dinâmica e campeonato:** a página abre com a escolha "Entrar" ou "Criar", e o voltar leva ao Duelo.
  - **Código no celular:** o campo não converte mais para maiúsculas a cada tecla (no Gboard isso duplicava letras e dava "inválido" na 1ª tentativa). Mostra em maiúsculas e normaliza no envio (`CodigoInput`). A sala aceita "ab12", que vira "SALA-AB12". Um código de campeonato digitado na dinâmica leva ao campeonato.
  - **Confronto:** se uma resposta falha (rede ou clique duplo), a pergunta se sincroniza com o servidor e o aluno não fica preso.

## [2026-10-05] — Avatares Gossip Girl, Informática Avançada em provas reais, fases manuais no campeonato
- **O que foi alterado:**
  - **Avatares:** nova biblioteca `packages/gossip-girl-avatars` (15 personagens, imagens da wiki do Fandom), no mesmo padrão das outras. Entra em "Séries / Filmes" no `AvatarPicker`.
  - **Informática Avançada:** `scripts/pack-revisao-trilha.mjs avancada` gera `supabase/migrations/20261005110000_informatica_avancada_provas.sql`, com 475 questões de provas reais em 95 lições e 10 módulos ("Questões de provas reais"). A origem fica no enunciado, por exemplo "(CESPE · DPU 2016)", e cada lição leva o nome do tópico mais frequente nela. Ficaram fora as 53 marcadas como `desatualizada` e 2 que sobravam para fechar lições de 5. **Ainda não aplicada no banco**: a CLI está sem permissão (403).
  - **Avançada liberada em duelo, sala personalizada, dinâmica e campeonato** (`20261005120000_avancada_em_duelos.sql`): as funções aceitam a trilha mesmo com `ativo = false`, e o duelo não exige mais a Fase 1 concluída. No app, `trilhasDueloDisponiveis()` sempre inclui a avançada.
  - **Campeonato:** a próxima fase não abre mais sozinha. Quando uma rodada termina, todos veem o aviso "🏁 Oitavas de final finalizadas!" com quem passou e a chave completa. O professor clica em "▶ Iniciar Quartas de final" (ou na próxima rodada dos grupos) e os outros veem "Aguardando o professor iniciar…".

## [2026-10-04] — Dinâmica em times e mini campeonato da turma
- **O que foi alterado:**
  - **Dinâmica ao vivo:** formato da rodada (todos contra todos, 2 vs 2, 3 vs 3 ou 6 vs 6). Os times são sorteados e equilibrados quando o professor começa, e quem entra depois vai para o time menor. Placar dos times (normalizado se um time tem 1 a menos), selo "Você está no Time N" e "Time campeão" no fim. SQL em `supabase/migrations/20261004100000_dinamica_times.sql`.
  - **Campeonato** (`/pratica/campeonato`, `supabase/migrations/20261004110000_campeonato.sql`): equipes solo, dupla, trio, quarteto ou sexteto, mata-mata ou grupos + mata-mata, matérias, nível, perguntas por confronto e tempo. Inscrição por código, sorteio de equipes e chave automática: grupos (todos contra todos, vitória 3 e empate 1, passam 2) e depois 16avos, oitavas, quartas, semi e final, com folga para os cabeças de chave. Os dois lados respondem as mesmas perguntas. O servidor pontua e fecha o confronto quando todos respondem ou o prazo vence. O desempate no mata-mata vai por pontos, depois acertos, depois tempo.
  - **Chave ao vivo** para professor, jogadores e espectadores. Mostra as tabelas dos grupos, as colunas do mata-mata com "A definir", confrontos ao vivo, os finalizados ("Equipe 3 passou") e "Aguardando N confrontos terminarem para definir o próximo chaveamento…".
  - A lógica da chave está em `src/lib/campeonato/chave.ts`, com testes em `tests/unit/campeonato-chave.test.ts` e `campeonato-chave-view.test.tsx`.
  - **Assistir ao vivo** (`campeonato_assistir`, `20261005100000_campeonato_assistir.sql`): abas para trocar entre os confrontos em andamento e cartões da chave clicáveis. Mostra placar, em que pergunta cada jogador está e ✔/✖ de cada resposta. A alternativa marcada e o gabarito só aparecem no fim do confronto.
  - **Abertura "VS"** (`VersusIntro`): card de luta com avatares das equipes, corte diagonal azul × vermelho, clarão, VS com tremida e contagem 3·2·1·VALENDO! para quem vai jogar. Quem assiste vê todos os confrontos da rodada nova em sequência. Tem botão Pular e respeita a configuração de reduzir movimento.
- **Impacto no Sistema:** as migrations já foram aplicadas no banco ao vivo. As rodadas são abertas pelo app do professor, então a tela dele precisa ficar aberta durante o campeonato.

## [2026-10-02] — Info Ice: circuito radical, descida fluida, avalanche que soterra
- **O que foi alterado:**
  - **Fluidez:** a física não faz mais raycast nas faces do terreno. `lib/terrainRaycast.ts` monta um campo de alturas dos tiles do deck e amostra com Catmull-Rom bicúbico (altura e inclinação contínuas). O raycast fica só nas estruturas (rampas, halfpipe) sob o rider. O grão fino de ruído do mapa caiu de 0,55 para 0,18.
  - **Mapa v2** (`scripts/gen_descida_longa_blender.py`): mega-saltos na face de 30°, halfpipe construído, caverna de gelo com cristais que brilham, penhasco com cornija, linha de trilhos longos, estradas reposicionadas e placas de cada área. O GLB exporta `MAP_SPOTS`, com 55 pontos de itens.
  - **Itens por exploração:** `ItemField` usa os pontos fixos (`lib/mapSpots.ts`) no lugar do fluxo aleatório. O ponto exige a manobra: no ar (salto), no trilho (grind), na parede do halfpipe ou fora da pista. Feixe de luz de longe e bússola no HUD ("item a 30 m · salte para pegar"). As fases seguem as zonas do mapa (`ZONAS_MAPA`) e `distribuirItens` define a meta. `lib/peripherals.ts` foi removido.
  - **Avalanche:** solta depois de 400 m e começa 220 m atrás. Quando alcança, o rider é soterrado (rola na onda, afunda, tela de neve) e renasce 3 s depois, com −80 pts.
  - **Céu e luz:** `RealSky` procedural (gradiente, sol na direção da luz, nuvens) com IBL gerado do próprio céu. O HDRI de 5,4 MB foi removido. Névoa azulada e mais leve, e o hemisfério rebate a luz clara da neve.
  - **Correções:** trilhos registravam só 1 de 6 (dedupe pelo nome do pai do GLB). A altura do grind agora acompanha a encosta. A fumaça de erro saía em quadrados.
- **Por que foi alterado:** pedido de descida sem "degraus", itens que exigem manobra e exploração em vez de passar por cima, avalanche com morte e renascimento, e mapa mais radical.
- **Impacto no Sistema:** o GLB `descida-longa.glb` foi regenerado. Sondas de dev novas: `__INFO_ICE_STEP`, `__INFO_ICE_P`, `__INFO_ICE_GROUND`, `__INFO_ICE_SPOTS`.

## [2026-10-02] — Tag da matéria nas questões, dinâmica da turma, Ranqueada
- **O que foi alterado:** toda questão mostra a tag da matéria nas cores do programa (`TrilhaTag`). Dinâmica do professor (quiz ao vivo com código, pódio, apelidos e tempo por pergunta), em `supabase/migrations/20261002100000_*` e `20261002110000_*`. "Competição" virou "Ranqueada". Tutoriais viraram um popup só. "Desafiar" no perfil abre direto a configuração do duelo. As alternativas não reembaralham mais a cada atualização. Corrigido o envio de avisos do painel (`20261002120000_*`).
- **Impacto no Sistema:** as migrations já foram aplicadas no banco ao vivo.

## [2026-09-30] — Atalhos do Word em português
- **O que foi alterado:** no banco, negrito deixou de aceitar Ctrl+B. Nas questões Q6, Q7, Q21, Q22, Q36, Q37 e Q113 a única resposta de negrito passou a ser Ctrl+N. A Q191 (verdadeiro/falso) passou a ser falsa. A Q110 continua com Ctrl+B como salvar; a explicação agora diz que F12 abre Salvar como. SQL em `supabase/migrations/20260930180000_word_atalhos_ptbr.sql`. Catálogo em `docs/catalogo-questoes/parts/word.txt` e `docs/TODAS_QUESTOES.txt`.
- **Por que foi alterado:** no Word em português, negrito é Ctrl+N, itálico é Ctrl+I, sublinhado é Ctrl+S e Ctrl+B salva. Ctrl+T seleciona tudo e F12 abre Salvar como.
- **Impacto no Sistema:** já aplicado no banco ao vivo. A migration é idempotente. Quem tinha acertado marcando Ctrl+B como negrito não é reavaliado.

## [2026-09-30] — Revisão espaçada de Windows e Segurança
- **O que foi alterado:** 500 questões de Windows e 500 de Segurança da informação entraram no banco como revisão. Cada trilha ganhou 10 módulos e 100 lições de 5 questões (`tipo = review`). SQL em `supabase/migrations/20260930160000_windows_revisao_espacada.sql` e `supabase/migrations/20260930170000_seguranca_revisao_espacada.sql`, gerado por `scripts/pack-revisao-trilha.mjs`. Nota em `INFO_ARCH.md`.
- **Por que foi alterado:** o pacote novo precisava entrar no caminho de aprender sem empilhar o mesmo conceito na mesma lição ou em lições seguidas.
- **Impacto no Sistema:** já aplicado no banco ao vivo. Não rode essas migrations de novo (as chaves já existem). Quem tinha concluído a última lição de cada trilha recebe a primeira lição nova como disponível. `resposta_digitada` desses pacotes ficou em dificuldade básico.

## [2026-09-30] — Snowboard: HUD de vidro, portões de gelo, sombras e neve voando
- **O que foi alterado:**
  - **HUD:** barra de vidro embaixo (`RideHUD`) com XP (✔/✖), fluxo e multiplicador, km/h, tempo e portões, mais a linha de progresso.
  - **Portões de gelo:** 19 portões de cristal translúcido (`IceGates`, `lib/iceGates.ts`), 3 draw calls. Passar dá bônus e combo; perder marca ✖.
  - **Sombras:** o sol segue o rider, com uma caixa de sombra de 120 u à frente dele (mapa 2048 no desktop, 1024 no celular). O preenchimento de luz foi reduzido para a sombra azul aparecer na neve branca.
  - **Neve voando:** blocos de neve arremessados pela borda na curva, com gravidade, em coordenadas do mundo.
  - **Flocos caindo:** `AtmosphereFX` ligado; os flocos agora ficam na altura do rider e giram com ele.
  - **Dica de controles:** some depois de 8 s.
- **Por que foi alterado:** para chegar ao GIF de referência.
- **Impacto no Sistema:** só cliente, sem migração. Até ~357k triângulos e 144 draw calls por quadro no desktop, contando o passe de sombra.

## [2026-09-30] — Snowboard: câmera de perseguição, prancha de lado, marca na neve e avalanche
- **O que foi alterado:**
  - **Câmera:** baixa, atrás do rider, gira 360° junto com ele e inclina com a encosta (`CameraFollow`). Nunca entra na neve.
  - **Inclinação na curva:** vem da física (`atan(v·ω/g)`), até 40°. Corrigido o bug que invertia o lado da prancha ao soltar o botão (`Player.boardRollTarget`).
  - **Marca na neve:** persistente, cerca de 800 u de sulco, 1 draw call (`CarveTrail`). Fina no carve, larga na derrapagem.
  - **Avalanche:** desce atrás do rider (`lib/avalancheChase.ts`, `AvalancheChase.tsx`), com aviso no HUD, estrondo e tremida. Se alcançar, −100 XP.
  - **Visual:** pinheiros com neve em cima de cada camada; luz mais clara.
  - **Removido:** a avalanche lateral antiga, que não era usada (`AvalancheHazard`, `lib/avalanche.ts`).
- **Por que foi alterado:** para chegar à fluidez e ao visual do GIF de referência.
- **Impacto no Sistema:** só cliente e assets, sem migração. A câmera baixa vê mais longe: até ~240k triângulos por quadro no desktop.

## [2026-09-30] — Snowboard: mapa "Descida Longa" e física sem motor
- **O que foi alterado:** mapa novo, gerado no Blender por `scripts/gen_descida_longa_blender.py` (arquivos `descida-longa.glb` e `Descida_Longa.blend` em `public/models/environment/glacier/`). São 3.400 u de descida, cerca de 3–4 min fazendo curvas, passando por cume, face aberta, bowl, floresta, trecho íngreme, lago congelado, park (kickers e box), canal, colinas, mata, chegada, vila e teleférico. A física da prancha agora usa velocidade 2D (`lib/rideDynamics.ts`): só a gravidade no terreno acelera; atrito e arrasto ∝ v² dão velocidade terminal; a prancha gira 360° e a curva nunca cria velocidade. A câmera desenha até 1.500 u (antes 3.000).
- **Por que foi alterado:** a prancha acelerava sozinha e ficava travada a ±45° da linha de queda. O mapa antigo era curto (~1 min).
- **Impacto no Sistema:** só cliente e assets. Draw calls caíram de ~515 para 65–122. O mapa antigo (`resort-map-root.glb`) continua no repositório; para voltar a ele, troque `RESORT_MAP_GLB_PATH`.

## [2026-09-30] — Snowboard: periféricos de entrada x saída
- **O que foi alterado:** a descida agora espalha periféricos. Os de entrada (teclado, mouse, webcam, microfone, scanner) dão +100 XP, com partículas verdes e popup subindo. Os de saída (monitor, impressora, caixa de som) tiram 50 XP, com faíscas vermelhas, fumaça, anel, tremida de câmera e popup que treme. A partida termina em t≈0.9 da descida. Há 3 riders low-poly novos (Byte, Pixel, Hacker), gerados por `scripts/gen_riders_blender.py`. Arquivos: `lib/peripherals.ts` (pool), `lib/peripheralMeshes.ts`, `components/PeripheralField.tsx`, `components/PickupPopups.tsx`, `ExploreHUD.tsx`, `LobbyScreen.tsx`, `useSnowboardState.ts`.
- **Por que foi alterado:** para a descida ensinar a diferença entre periféricos de entrada e de saída.
- **Impacto no Sistema:** só cliente, sem migração. `SANDBOX_OPEN` continua `true`, então a partida não grava ranking.

## [2026-09-30] — Revisão espaçada de IPD
- **O que foi alterado:** 10 módulos novos na trilha IPD (6 a 15), 100 lições de revisão com 5 questões cada (500) e 1.707 alternativas. Quem já tinha concluído «Revisão rápida: termos e atalhos» recebeu a primeira lição nova liberada. SQL: `supabase/migrations/20260930140000_ipd_revisao_espacada.sql`.
- **Por que foi alterado:** o pacote novo de IPD entra inteiro, mas o mesmo assunto fica separado por pelo menos 3 lições, como revisão, em vez de ficar empilhado.
- **Impacto no Sistema:** dados já gravados no Supabase. Sem variável nova e sem deploy de código. `informatica_avancada` continua fora da Arena global. Lições de redes do IPD não foram alteradas.

## [2026-09-30] — Nível sem XP na vista
- **O que foi alterado:** header e card do perfil mostram só o nível. O clique abre a barra com o XP deste nível e quanto falta para o próximo. Arquivos: `xp.ts`, `NivelXpButton.tsx`, `TopStatsBar.tsx`, `ProfileSections.tsx`.
- **Por que foi alterado:** o total de XP (ex.: 1.271) não deve ficar na vista; o progresso fica no clique.
- **Impacto no Sistema:** só UI. Sem migração.

## [2026-09-30] — Nível da conta pelo XP
- **O que foi alterado:** `nivelConta` (1 nível a cada 100 XP) na barra do app, ao lado do XP, e no card do perfil (próprio e público). Arquivos: `src/lib/gamification/xp.ts`, `TopStatsBar.tsx`, `ProfileSections.tsx`.
- **Por que foi alterado:** a conta só mostrava o total de XP; o nível passa a ser a leitura desse número.
- **Impacto no Sistema:** só UI. Sem migração. Patente da Arena continua pelo PA.

## [2026-09-30] — Conquistas de trilha ignoram lição suspensa
- **O que foi alterado:** `conceder_badges` passa a contar trilha completa só com lições `ativo = true` (igual ao percentual do perfil). Backfill da série `trilhas`. Arquivo: `supabase/migrations/20260930130000_conquistas_trilha_so_licoes_ativas.sql`.
- **Por que foi alterado:** Prática Simulador e reservas estão `ativo = false` e não aparecem no caminho, mas a conquista exigia 100% de todas as linhas. Quem fechou as lições ativas ficava com 0 trilhas no perfil de conquistas.
- **Impacto no Sistema:** migração já aplicada. Andressa ficou com 6 trilhas (IPD ainda tem o módulo de redes ativo e incompleto). As outras metas dela (ofensiva 15 dias, 200 lições, 1.725 PA, etc.) continuam bloqueadas porque o número ainda não bate.

## [2026-09-30] — Conquistas atrasadas liberadas
- **O que foi alterado:** backfill das badges já cumpridas e não concedidas. Gatilho em `arena_ranking` chama `conceder_badges` quando PA ou partidas sobem. `sincronizar_notificacoes_conquistas` passa a reavaliar ao abrir o app. Arquivo: `supabase/migrations/20260930120000_liberar_conquistas_pendentes.sql`.
- **Por que foi alterado:** `finalizar_arena_competitiva` somava PA sem conceder conquista (lição/quiz concediam). Andressa tinha 1.713 PA e a série parava em 1.650. O sync do app só lembrava moedas.
- **Impacto no Sistema:** migração já aplicada no Supabase. Quem estava atrasado recebeu as badges e um aviso único no sino. Próximas rodadas da Competição liberam na hora.

## [2026-09-29] — Catálogo completo de questões (texto)
- **O que foi alterado:** gerado `docs/TODAS_QUESTOES.txt` com as **994** questões ao vivo do Supabase (enunciado, tipo, alternativas/`[CORRETA]`, explicação, módulo/lição). Atualizado `docs/CATALOGO_QUESTOES_TRILHAS.md` (resumo + ponteiro para o `.txt`). Scripts auxiliares: `scripts/assemble-catalogo-questoes.mjs`, `scripts/extract-mcp-catalogo-parts.mjs`; partes em `docs/catalogo-questoes/parts/`.
- **Por que foi alterado:** o catálogo antigo (jul/2026, 292 Q do seed) estava desatualizado; pedido de arquivo de texto com todas as questões do sistema.
- **Impacto no Sistema:** só documentação/export. Não muda app nem banco. Regenerar: exportar cada trilha para `parts/<slug>.txt` e rodar `node scripts/assemble-catalogo-questoes.mjs`.

## [2026-09-29] — Chat desce quando o teclado fecha
- **O que foi alterado:** a elevação do input+Enviar só vale com a estimativa «armada». No blur, ao tocar nas mensagens ou quando a VirtualKeyboard reporta altura 0, desarma e o campo volta ao rodapé. Arquivos: `useKeyboardOpen.ts`, `AmigoChat.tsx`.
- **Por que foi alterado:** no Android o teclado fechava e o campo ficava flutuando no meio da tela.
- **Impacto no Sistema:** só o chat de amigos no celular. Precisa de deploy.

## [2026-09-29] — Chat sobe no Android (Gboard)
- **O que foi alterado:** quando o teclado abre e a API não reporta altura (comum no Android com `overlays-content`), o chat estima ~45% da tela e sobe input+Enviar com `bottom`. Também liga `virtualKeyboard.overlaysContent` e re-mede nos primeiros 700ms. Arquivos: `useKeyboardOpen.ts`, `AmigoChat.tsx`, `globals.css`.
- **Por que foi alterado:** no celular o Gboard cobria o campo «Digite uma mensagem» — o texto digitado ficava invisível.
- **Impacto no Sistema:** só o chat de amigos no celular. Precisa de deploy.

## [2026-09-29] — Chat sobe de verdade com o teclado
- **O que foi alterado:** o campo «Digite uma mensagem» + Enviar usam `bottom` com a altura real do teclado (`useChatComposerBottom`), em vez de `top` só com `visualViewport`. Arquivos: `useKeyboardOpen.ts`, `AmigoChat.tsx`, `globals.css`.
- **Por que foi alterado:** no celular o input e o Enviar continuavam fixos no footer da seção quando o teclado abria.
- **Impacto no Sistema:** só o chat de amigos no celular. Precisa de deploy.

## [2026-09-28] — Emblemas de clã todos pintados
- **O que foi alterado:** os SVGs saíram do seletor. Escudos, armas, elmo, coroa, caveira, torre, sol, lua, runa etc. viraram PNG no mesmo padrão das criaturas (`public/clans/clan-real-*.png`, 54 retratos). `clan-avatars.ts` só lista PNG. SVGs antigos ficam no disco.
- **Por que foi alterado:** o seletor misturava vetor com retrato realista; o pedido era o mesmo padrão de imagem para todos.
- **Impacto no Sistema:** só arquivos estáticos + picker. Precisa de deploy. Clã que já usava SVG continua mostrando o vetor até trocar o avatar.

## [2026-09-28] — Avatares pintados de clã (criaturas)
- **O que foi alterado:** 16 retratos PNG estilo jogo (leão, morcego, dragão, lobo, tigre, fênix, kraken…) em `public/clans/clan-real-*.png`. O seletor ganhou seção **Criaturas** (pintados) e **Emblemas** (SVG). Padrão ao criar clã: leão pintado. Arquivos: `clan-avatars.ts`, `ClanAvatarPicker.tsx`.
- **Por que foi alterado:** os SVGs eram ícones vetoriais; o pedido era retrato gamer mais realista, tipo leão/morcego/dragão.
- **Impacto no Sistema:** só arquivos estáticos + picker. Precisa de deploy. Clãs antigos com SVG continuam iguais.

## [2026-09-28] — Mais emblemas de clã
- **O que foi alterado:** +32 avatares em `public/clans` (urso, corvo, touro, grifo, pantera, espartano, escudo verde/azul, arco, lança, tridente, tocha, âncora, vulcão, runa, grimório…). Lista em `clan-avatars.ts`.
- **Por que foi alterado:** o seletor de clã tinha poucos emblemas de guerra.
- **Impacto no Sistema:** só arquivos estáticos + picker. Precisa de deploy. Clãs já criados não mudam sozinhos.

## [2026-09-28] — Convite para o clã
- **O que foi alterado:** tabela `clan_convites` + tipo `convite_clan`. Qualquer membro convida pelo perfil (`/perfil/[username]`) ou pela lista de amigos na aba do clã. O convidado aceita ou recusa no sino/lista. RPCs `clan_convidar`, `clan_estado_convite_perfil`, `clan_listar_amigos_para_convidar`, `clan_cancelar_convite`, `clan_responder_convite`. Arquivos: `20260928120000_clan_convite_enum.sql`, `20260928121000_clan_convites.sql`, `clans.ts`, `PublicProfileActions.tsx`, `ClanMyPanel.tsx`, `ClanInviteFriendsSheet.tsx`, `notificacoes/page.tsx`, `INFO_ARCH.md`.
- **Por que foi alterado:** o dono do clã precisava chamar gente pelo ranking e pelos amigos, e quem recebia precisava aceitar ou recusar.
- **Impacto no Sistema:** migrations aplicadas no banco. Precisa de deploy do app. Quem já está em um clã não recebe convite.

## [2026-09-27] — Criar clã e emblemas de guerra
- **O que foi alterado:** `obter_meu_clan` e `clan_obter` passaram a VOLATILE (chamam `clan_garantir_ranking`, que faz INSERT). 21 emblemas de guilda em `public/clans` (escudo, espadas, elmo, lobo, dragão, fênix…). Arquivos: `20260927210000_clan_obter_volatile.sql`, `clan-avatars.ts`, `ClanAvatarPicker.tsx`.
- **Por que foi alterado:** criar clã falhava com «cannot execute INSERT in a read-only transaction». Os avatares antigos (DiceBear) não tinham cara de guerra de clã.
- **Impacto no Sistema:** migration aplicada no banco. Precisa de deploy do app para os emblemas novos.

## [2026-09-27] — Área de clãs reorganizada
- **O que foi alterado:** `ClanHub` saiu das pílulas + botões duplicados (Criar / Ver / Explorar / Ranking). Agora: card do seu clã ou «Criar meu clã», depois Explorar e Ranking em cards grandes. `ClanRankingPanel` com pódio e lista. Arquivos: `ClanHub.tsx`, `ClanRankingPanel.tsx`, `INFO_ARCH.md`.
- **Por que foi alterado:** a tela estava bagunçada e pouco acessível no celular.
- **Impacto no Sistema:** só UI. Precisa de deploy.

## [2026-09-27] — Super Painel envia avisos (push in-app)
- **O que foi alterado:** `/painel/notificacoes` com título, mensagem, público (todos/alunos/professores) e link interno. RPCs `painel_enviar_aviso`, `painel_listar_avisos`, `painel_contar_destinatarios_aviso`. Tipo `sistema` no sino, lista e toast. Histórico em `painel_avisos`. Arquivos: `20260927120000_painel_aviso_sistema_enum.sql`, `20260927121000_painel_avisos_sistema.sql`, `PainelAvisosView.tsx`, `painel-avisos.ts`, `importance.ts`, `INFO_ARCH.md`.
- **Por que foi alterado:** mandar atualizações e novidades do app para os usuários sem misturar com Arena ou atividades.
- **Impacto no Sistema:** migrations aplicadas no banco. Precisa de deploy do app. Teto 8 avisos/hora.

## [2026-09-27] — Ícone da Arena é a patente do jogador
- **O que foi alterado:** na nav de baixo, o atalho Arena deixou as espadas e passou a mostrar `PatenteIcon` da patente atual (PA + top 3). Arquivos: `BottomNav.tsx`, `INFO_ARCH.md`.
- **Por que foi alterado:** o jogador vê o ranking atual no atalho da Arena, em vez do ícone genérico.
- **Impacto no Sistema:** só UI. Precisa de deploy.

## [2026-09-26] — Topo do app respeita a barra de status do iPhone
- **O que foi alterado:** `.top-stats-bar-slot` ganhou `padding-top: env(safe-area-inset-top)`. Classe `.safe-top` (Arena em foco). Login/cadastro e header mobile do painel também afastam do notch. Toast de ofensiva desce junto. Arquivos: `globals.css`, `ArenaFocusShell.tsx`, `(auth)/layout.tsx`, `PanelSidebarLayout.tsx`, `StreakAlertToast.tsx`, `INFO_ARCH.md`.
- **Por que foi alterado:** no iPhone pequeno (PWA / `viewport-fit: cover`) a barra de hora, bateria e sinal cobria XP, moedas e ofensiva.
- **Impacto no Sistema:** só CSS/layout. Precisa de deploy. Sem migration.

## [2026-09-26] — Área de clã liberada (até 50 membros)
- **O que foi alterado:** `areas_app.clan` = `todos`. `max_membros` padrão 50. Perfil `/cla/[id]` com membros clicáveis para `/perfil/[username]`. Explorar e Ranking abrem o perfil. Arquivos: `20260926200000_clan_liberar_max_50.sql`, `cla/[id]/page.tsx`, `ClanExplorePanel`, `ClanRankingPanel`, `ClanMyPanel`, `INFO_ARCH.md`.
- **Por que foi alterado:** ativar a área de clã com criação, entrada, cargos, ranking e perfil público. Guerra 10×10 fica para depois.
- **Impacto no Sistema:** migration no banco (já aplicada). Precisa de deploy do app.

## [2026-09-25] — Sair do duelo dá vitória a quem ficou
- **O que foi alterado:** `abandonar_duelo` finaliza a sala com `vencedor_id` de quem ficou (`abandonou_id` de quem saiu) e liquida a aposta. `responder_duelo` devolve `encerrado` em vez de erro. A UI mostra «Você venceu» sem «Erro ao registrar resposta». Arquivos: `20260925210000_duelo_abandono_vitoria.sql`, `ArenaDueloGame.tsx`, `ArenaDueloResult.tsx`, `useDueloWait.ts`.
- **Por que foi alterado:** quem saía cancelava a sala; o outro tentava responder e travava no erro.
- **Impacto no Sistema:** migration no banco (já aplicada). Precisa de deploy do app.

## [2026-09-25] — Abrir notificações marca como visto
- **O que foi alterado:** `/notificacoes` chama `marcarTodasLidas` ao carregar. Saiu o botão «Marcar todas». Arquivos: `notificacoes/page.tsx`, `INFO_ARCH.md`.
- **Por que foi alterado:** quem abre a lista já viu o que estava lá; o sino continuava vermelho até clicar uma por uma.
- **Impacto no Sistema:** só cliente. Precisa de deploy.

## [2026-09-25] — Avatares de Diários de um Vampiro
- **O que foi alterado:** pacote `vampire-diaries-avatars` com 16 personagens principais (Elena, Stefan, Damon, Caroline, Bonnie, Matt, Tyler, Jeremy, Katherine, Klaus, Rebekah, Elijah, Alaric, Enzo, Jenna, Lexi). Franquia **Diários de um Vampiro** na aba Séries / Filmes do `AvatarPicker`. URLs da wiki Fandom (`vampirediaries`).
- **Por que foi alterado:** pedido de franquia de série com os principais de Diários de um Vampiro.
- **Impacto no Sistema:** só seletor de avatar. Precisa de `npm install` (dep `file:`) e deploy.

## [2026-09-25] — Duelo retoma depois de sair sem querer
- **O que foi alterado:** saída acidental (refresh/aba) chama `pausar_duelo` e congela o relógio dos dois. O oponente vê «Carregando… esperando reconectar». Reabrir o Duelo chama `retomar_duelo` (countdown 3s e segue da questão). RPCs: `pausar_duelo`, `retomar_duelo`, `obter_duelo_pendente`, `obter_duelo_conexao`. Sala zumbi Erick×Willian cancelada; Andressa×Cecilia ficou pausada para retomar. Arquivos: `20260925200000_duelo_pausar_retomar.sql`, `ArenaDueloGame.tsx`, `ArenaDueloReconnect.tsx`, `useArenaMatchmaking.ts`, `INFO_ARCH.md`.
- **Por que foi alterado:** o duelo travava, o outro terminava, a sala `ativo` bloqueava o próximo aceite («já está em outro duelo») e a aposta/pontos ficavam com quem continuou.
- **Impacto no Sistema:** migration no banco. O app precisa de deploy. Sair/Cancelar continua abandonando.

## [2026-09-25] — Campo digitado sobe acima do teclado
- **O que foi alterado:** o input do chat fica mais alto (folga de 36px acima do teclado). Nas atividades (e outros campos), o scroll sobe o textarea, some a barra de baixo e abre espaço no `app-main-scroll`. Arquivos: `useKeyboardOpen.ts`, `AppShell.tsx`, `AmigoChat.tsx`, `atividades/[id]/page.tsx`, `globals.css`, `INFO_ARCH.md`.
- **Por que foi alterado:** no celular o teclado cobria a mensagem e a resposta da atividade — não dava para ver o que estava sendo digitado.
- **Impacto no Sistema:** só UI mobile. Precisa de deploy.

## [2026-09-24] — 8 Ball Pool (Miniclip) na Diversão
- **O que foi alterado:** entrou **8 Ball Pool** oficial (`8ballpool.com/en/game`) no catálogo da Área Diversão, ao lado do 9 Ball Pool. Abre em nova aba. Arquivo: `arcade-catalog.ts`.
- **Por que foi alterado:** o 9 Ball Pool do Poki é arcade (sem PvP real). O 8 Ball Pool da Miniclip faz matchmaking contra jogadores online.
- **Impacto no Sistema:** só `/pratica/diversao`. Sem iframe (o site não libera embed). Sem XP/PA. Precisa de deploy.

## [2026-09-24] — Ordem da Diversão: Ping Pong e sinuca mais à frente
- **O que foi alterado:** no catálogo da Área Diversão, **Ping Pong Go!** ficou no lugar do Rodeo Stampede e **9 Ball Pool** no lugar do Drive Mad. Rodeo e Drive Mad foram para o fim da grade. Arquivo: `arcade-catalog.ts`.
- **Por que foi alterado:** o professor pediu essa ordem de exibição.
- **Impacto no Sistema:** só a grade de `/pratica/diversao`. Precisa de deploy.

## [2026-09-24] — Ping Pong Go e sinuca na Diversão
- **O que foi alterado:** no catálogo da Área Diversão entraram **Ping Pong Go!** e **9 Ball Pool** (sinuca no Poki). Abrem no Poki em nova aba, igual aos outros jogos do portal. Arquivo: `arcade-catalog.ts`.
- **Por que foi alterado:** o Poki não libera iframe desses jogos no app (o embed é bloqueado).
- **Impacto no Sistema:** só o hub `/pratica/diversao`. Sem XP/PA. Precisa de deploy.

## [2026-09-24] — Voltar do perfil mantém aba e rolagem
- **O que foi alterado:** o Ranking Arena grava aba, turma, quantas linhas estavam abertas e a rolagem (`sessionStorage`). A lista fica em cache ~90s e não mostra «Carregando» ao voltar. Loja e Clã guardam a aba; Amigos e Perfil guardam a rolagem. Arquivos: `page-session.ts`, `ranking-ui.ts`, `leaderboard-cache.ts`, `ArenaRankingSection.tsx`, `useArenaLeaderboard.ts`, `loja/page.tsx`, `ClanHub.tsx`.
- **Por que foi alterado:** clicar um perfil no Global e voltar recarregava a Arena na aba Alunos, no topo, e lento.
- **Impacto no Sistema:** só cliente. Precisa de deploy.

## [2026-09-24] — Páginas leves: só o que a tela precisa
- **O que foi alterado:** `/aprender` abre na hora (sem esperar ofensiva/ranking). O AppShell deixou de chamar `obter_ranking_arena` e os syncs pesados na abertura — lê XP/moedas/ofensiva/PA e o resto (posição, notificações, duelo, presença, badge de atividades) sobe no idle. Notificações viraram um cache só (não disparam duas vezes). Arquivos: `AppShell.tsx`, `aprender/page.tsx`, `useNotifications.ts`, `AuthGuard.tsx`, `ArenaMatchmakingContext.tsx`, `idle.ts`.
- **Por que foi alterado:** Aprender estava lento porque cada página puxava ranking, syncs, 80 notificações e canal de duelo antes de pintar.
- **Impacto no Sistema:** só cliente. Precisa de deploy. Convite de duelo e sino podem aparecer ~2s depois da abertura.

## [2026-09-24] — Editar perfil em tela cheia
- **O que foi alterado:** o popup de **Editar perfil** ocupa a tela inteira (por cima da barra e do menu). A grade de avatares não fica mais presa numa faixa baixa. Arquivos: `EditProfileSheet.tsx`, `AvatarPicker.tsx`, `INFO_ARCH.md`.
- **Por que foi alterado:** a folha antiga só usava uma fatia da tela e apertava nome, bio e avatares.
- **Impacto no Sistema:** só UI do `/perfil`. Precisa de deploy.

## [2026-09-24] — Ranking mais leve no celular
- **O que foi alterado:** `obter_ranking_arena` deixou de chamar `listar_ranking_arena` (montava os 174 perfis em toda página só para o top 5). Nova `obter_posicao_ranking_arena` no perfil. A lista da Arena só busca quando o bloco entra na tela; pinta 25 linhas (sem spring em cada row); amigos só na aba Amigos; avatares remotos com `loading=lazy`. Arquivos: `20260924140000_ranking_arena_leve.sql`, `ArenaRankingSection.tsx`, `ArenaLeaderboardList.tsx`, `useArenaLeaderboard.ts`, `useAmigos.ts`, `AvatarImage.tsx`, páginas de perfil, `INFO_ARCH.md`.
- **Por que foi alterado:** no celular a Arena/ranking abria 170+ cards, avatares e patentes (PNG de 350–900 KB) e o app inteiro repetia esse ranking no topo.
- **Impacto no Sistema:** migration aplicada no banco. A UI precisa de deploy. «Mostrar mais» revela o restante.

## [2026-09-24] — Indicador em Alunos e borda no Global
- **O que foi alterado:** o Ranking Arena continua abrindo na aba **Alunos**. A categoria **Global** ganhou borda (`border-accent`) para ficar marcada mesmo sem estar selecionada. Arquivo: `ArenaRankingSection.tsx`.
- **Por que foi alterado:** o indicador precisa começar em Alunos, e o Global precisa se destacar na barra.
- **Impacto no Sistema:** só UI.

## [2026-09-24] — Global antes de Alunos no ranking
- **O que foi alterado:** na barra de categorias do Ranking Arena, **Global** ficou à esquerda de **Alunos**. Arquivo: `ArenaRankingSection.tsx`.
- **Por que foi alterado:** o professor pediu essa ordem.
- **Impacto no Sistema:** só UI. A aba que abre por padrão continua **Alunos**.

## [2026-09-24] — Ranking Meus alunos por turma
- **O que foi alterado:** `listar_ranking_arena` agora devolve `turma_id`, `dia_semana` e `turno`. Na aba **Meus alunos** o professor escolhe **Todas** ou uma turma (`professor_listar_minhas_turmas`). Todas agrupa e reordena por turma; uma turma filtra e reordena só aquele grupo. Arquivos: `20260924131000_ranking_arena_turma_campos.sql`, `ArenaRankingSection.tsx`, `professor-turmas.ts`, `useArenaLeaderboard.ts`, `INFO_ARCH.md`.
- **Por que foi alterado:** o professor via todos os alunos misturados e precisava separar por turma.
- **Impacto no Sistema:** migration aplicada no banco. A UI precisa de deploy. Aluno na aba Minha turma não muda.

## [2026-09-24] — Ranking só de alunos na Arena
- **O que foi alterado:** `listar_ranking_arena` aceita `p_escopo = alunos` (só `role = student`). Aba **Alunos** no ranking da Arena, aberta por padrão. Arquivos: `20260924130000_ranking_arena_alunos.sql`, `ArenaRankingSection.tsx`, `useLeaderboard.ts`, `INFO_ARCH.md`.
- **Por que foi alterado:** o Global mistura professor/admin e o aluno quer um ranking só entre alunos.
- **Impacto no Sistema:** migration aplicada no banco. A aba precisa de deploy.

## [2026-09-24] — Notificações no topo do menu mobile
- **O que foi alterado:** no menu de overflow do celular (`TopStatsBar.tsx`), Notificações ficou acima da Loja.
- **Por que foi alterado:** o sino precisa aparecer primeiro no menu.
- **Impacto no Sistema:** só UI mobile.

## [2026-09-24] — Texto do token de nome mais curto
- **O que foi alterado:** o aluno sem token vê só «Para trocar o nome você precisa de um token de troca de nome.» em `EditProfileSheet.tsx`.
- **Por que foi alterado:** o trecho «Visível, mas bloqueado» era desnecessário.
- **Impacto no Sistema:** só UI.

## [2026-09-24] — Sem texto de professor/admin no nome
- **O que foi alterado:** removido o aviso «Professor e admin podem alterar o nome» em `EditProfileSheet.tsx`.
- **Por que foi alterado:** o texto era desnecessário na tela de edição.
- **Impacto no Sistema:** só UI. Aluno continua vendo o aviso do token.

## [2026-09-24] — Categorias de avatar mais visíveis
- **O que foi alterado:** no seletor de avatar, as categorias viraram uma grade (não mais uma faixa apertada). Ordem: Séries / Filmes → Anime → Desenhos → Games → Estilos. Abre em Séries / Filmes. Arquivo: `AvatarPicker.tsx`.
- **Por que foi alterado:** a faixa parecia ter só Anime e o resto passava despercebido.
- **Impacto no Sistema:** só UI do editar perfil. Precisa de deploy.

## [2026-09-24] — Um botão Editar perfil
- **O que foi alterado:** no `/perfil` saíram os botões soltos de avatar, bio e nome. Um único **Editar perfil** abre a folha com nome, biografia e grade de avatares. Aluno vê o nome travado (precisa de `tokens_troca_nome`). Professor/admin editam o nome. Arquivos: `EditProfileSheet.tsx`, `ProfileSections.tsx`, `AvatarPicker.tsx`, `perfil/page.tsx`, `20260924120000_tokens_troca_nome.sql`, `INFO_ARCH.md`.
- **Por que foi alterado:** a tela do perfil estava poluída com vários botões de edição.
- **Impacto no Sistema:** migration `20260924120000_tokens_troca_nome.sql` no banco. O app precisa de deploy. Alunos começam com 0 tokens.

## [2026-09-24] — Campo do chat sobe acima do teclado
- **O que foi alterado:** o input + Enviar do chat ficam fixos na base da área visível (`visualViewport`), não atrás do teclado. A lista de conversas some enquanto a pessoa digita. Arquivos: `useKeyboardOpen.ts`, `AmigoChat.tsx`, `amigos/page.tsx`, `globals.css`.
- **Por que foi alterado:** no celular o teclado cobria o campo e não dava para ver o que estava sendo digitado.
- **Impacto no Sistema:** só UI do chat em `/amigos`. Precisa de deploy para valer no app.

## [2026-09-24] — Cronômetro da Competição pausa na saída acidental
- **O que foi alterado:** `arena_partida_estado` ganhou `pausada_em` e `decorrido_ms`. RPCs `pausar_arena_competitiva` e `retomar_relogio_arena_competitiva`. Refresh/troca de aba pausa o tempo; ao voltar, o cronômetro continua de onde parou. Clique em Sair/Cancelar segue em `abandonar_arena_competitiva` (−25 PA). Arquivos: `20260924110000_pausar_cronometro_competicao.sql`, `ArenaCompeticaoGame.tsx`, `ArenaTimer.tsx`, `ArenaCompeticaoRegrasCard.tsx`, `INFO_ARCH.md`.
- **Por que foi alterado:** atualizar a página sem querer não deve queimar o tempo da questão nem aplicar abandono.
- **Impacto no Sistema:** migration `20260924110000_pausar_cronometro_competicao.sql` no banco. O app precisa de deploy para pausar no cliente.

## [2026-09-24] — Refresh na Competição retoma a rodada
- **O que foi alterado:** se a página atualiza no meio da Competição, `iniciar_arena_competitiva` devolve a partida aberta em vez de bloquear. `obter_partida_competitiva_pendente` deixou de fazer UPDATE (era STABLE e o card Retomar falhava). A tela retoma sozinha.
- **Por que foi alterado:** atualizar a página deixava o aluno preso em «partida em andamento» sem voltar às perguntas.
- **Impacto no Sistema:** migration `20260924100000_retomar_competicao_refresh.sql` no banco. O app precisa de deploy para retomar sozinho; clicar em Iniciar já retoma depois da migration.

## [2026-09-23] — Recuperar senha não trava se o Resend/SMTP faltar
- **O que foi alterado:** `/api/auth/reset-password` deixa de devolver 503 «Envio de e-mail não configurado». Sem Resend/SMTP ou service role, pede o e-mail pelo `recover` do Supabase Auth.
- **Por que foi alterado:** no ar o servidor não tinha as vars de e-mail Infoway; o aluno via «Fale com o suporte» e o link não saía.
- **Impacto no Sistema:** só o app. Precisa de deploy. Com `RESEND_API_KEY` (ou SMTP) + `SUPABASE_SERVICE_ROLE_KEY` no Vercel, o e-mail volta a ser o da Infoway em português.

## [2026-09-23] — Cadastre-se verde e primeira visita no cadastro
- **O que foi alterado:** o botão Cadastre-se ficou verde (`#58cc02`). Quem abre o site/app pela primeira vez (sem sessão) cai em `/cadastro?role=student` (`infoplay_visitou`). Na próxima vez vai ao login.
- **Por que foi alterado:** o botão se misturava com o Entrar; aluno novo deve ver o cadastro na hora.
- **Impacto no Sistema:** só o app. Precisa de deploy. Recuperação de senha e login de professor não mudam.

## [2026-09-23] — Código 03prof para cadastro de professor
- **O que foi alterado:** `03prof` voltou em `invite_codes` (audience teacher). O cadastro de professor pede o código de novo; `PROF2026` ainda vale.
- **Por que foi alterado:** o campo tinha saído e o código precisa existir para criar conta de professor.
- **Impacto no Sistema:** migration `20260923230000_codigo_professor_03prof.sql` no banco. O campo na tela precisa de deploy.

## [2026-09-23] — Rodadas da Competição acumulam se o aluno não jogar
- **O que foi alterado:** cada dia civil (Brasília) concede 3 rodadas; as não usadas somam no saldo (`arena_competicao_cota_hoje`). 1 dia parado → 6; 5+ dias → 15 ou mais. Quem joga todo dia segue com 3. O contador mostra `15 de 15` quando há saldo. `iniciar_arena_competitiva` usa a cota, não o teto fixo 3.
- **Por que foi alterado:** quem fica sem jogar um ou mais dias deve poder recuperar as rodadas daqueles dias.
- **Impacto no Sistema:** migration `20260923220000_competicao_rodadas_acumuladas.sql` no banco. O app precisa de deploy para o contador. Acúmulo começa em 2026-09-23 (não retroage). Professor/admin sem teto. Treino/Duelo não mudam.

## [2026-09-23] — Atalho de negrito aceita Control N e Ctrl+B
- **O que foi alterado:** digitada/lacuna aceitam `Control N`, `Ctrl+N`, `Ctrl N` e a letra `N`/`B`. Nas múltiplas, `Ctrl+N` e `Ctrl+B` estão certos (Word PT-BR).
- **Por que foi alterado:** no Word em português Ctrl+N é negrito; quem escrevia «Control N» era marcado errado.
- **Impacto no Sistema:** migration `20260923200000_negrito_atalho_flexivel.sql` no banco. App precisa de deploy para a digitada no cliente (treino/trilha).

## [2026-09-23] — Rodadas da Competição zeram à 0h de Brasília
- **O que foi alterado:** `app_inicio_do_dia()` marca 00:00 no fuso `America/Sao_Paulo`. `arena_partidas_hoje_count` só conta partidas desse dia (00:00→00:00). Textos da Competição: «volta à 0h».
- **Por que foi alterado:** o limite não pode ser janela de 24h depois da última rodada nem meia-noite UTC (21h no Brasil). À 0h o aluno já tem 3 de novo.
- **Impacto no Sistema:** migration `20260923190000_arena_reset_meia_noite_brasilia.sql` no banco. App precisa de deploy para o texto. Limite e início de rodada já usam a mesma função.

## [2026-09-23] — Contador de rodadas da Competição (X de 3)
- **O que foi alterado:** `arena_partidas_hoje_count` passa a usar `app_hoje()` (Brasília). `obter_ranking_arena` sempre conta as partidas do aluno — não zera mais se `arena_garantir_ranking` falhar. O botão Iniciar some quando já usou 3.
- **Por que foi alterado:** o card mostrava «0 de 3» com as 3 rodadas já jogadas: o ranking zerava o número, e o dia UTC cortava partidas da noite em Brasília.
- **Impacto no Sistema:** migration `20260923180000_arena_partidas_hoje_app_hoje.sql` no banco. O app precisa de deploy para o botão. Aluno 3/dia; professor/admin sem teto.

## [2026-09-23] — Timeout do duelo não escolhe mais a certa
- **O que foi alterado:** ao acabar o tempo, Duelo, Competição e sala custom enviam `timeout: true` **sem** alternativa. O banco marca erro, zera `alternativa_id` e não pontua acerto. A UI não destaca nenhuma opção.
- **Por que foi alterado:** o cliente mandava a 1ª alternativa (quase sempre a correta) e o RPC do Duelo/Competição ignorava a flag de timeout se o relógio do servidor ainda estava nos 2s de folga — o sistema “acertava” sozinho.
- **Impacto no Sistema:** migration `20260923170000_timeout_duelo_sem_alternativa.sql` no banco. App precisa de deploy para não mandar mais o ID fantasma. Treino e trilhas não têm timer.

## [2026-09-23] — Aceite de duelo travado por sala antiga
- **O que foi alterado:** helper `duelo_encerrar_salas_stale` cancela salas `ativo`/`aguardando` com mais de 20 min. `criar_duelo` chama isso antes do EXISTS. Salas zumbi já abertas (sem resposta, há dias/semanas) foram encerradas.
- **Por que foi alterado:** o aceite mostrava «Um dos jogadores já está em outro duelo» sem ninguém estar jogando — quem saía sem `abandonar_duelo` deixava a sala `ativo` e o cron `fechar_partidas_expiradas` não rodava.
- **Impacto no Sistema:** migration `20260923160000_duelo_encerrar_salas_stale.sql` no banco. Sem deploy do app. Duelo real com menos de 20 min continua bloqueando um segundo aceite.

## [2026-09-23] — @67 ADM com acesso a todos os painéis
- **O que foi alterado:** a conta `@67` (`britoleandro820@gmail.com`) passou a `role = admin` e entrou em `is_painel_dev` / `PAINEL_ADMIN_EMAILS`. Abre Super Painel, Professor e Gestor.
- **Por que foi alterado:** essa conta ADM precisa das mesmas telas de gestão que o super admin.
- **Impacto no Sistema:** migration `20260923150000_painel_dev_conta_67.sql` no banco. O app precisa de deploy para o gate das rotas `/painel`, `/professor` e `/gestor`.

## [2026-09-23] — Convite de duelo valendo PA: aviso e não inicia sem saldo
- **O que foi alterado:** o destinatário vê **VALENDO N PA** no modal e na notificação. Aceitar sem PA/cota suficiente mostra o motivo e **não cria a sala**. Quem desafia também é avisado e o envio não segue. O aceite só some o convite se o duelo nascer.
- **Por que foi alterado:** o aceite falhava em silêncio quando faltava PA; dava a impressão de que o duelo não ia.
- **Impacto no Sistema:** RPC `notificar_desafio_duelo` ganhou `p_aposta_pa` (migration `20260923140000_duelo_notificar_aposta_pa.sql`). Precisa de deploy do app.

## [2026-09-23] — Avatares de JoJo's Bizarre Adventure
- **O que foi alterado:** pack `jojo-avatars` (Jonathan, Dio, Joseph, Jotaro, Josuke, Giorno, Jolyne e o elenco principal) no seletor de avatar, categoria Anime. Espelho `/api/avatar` usa `jojo.fandom.com` como origem da wiki `jjba`.
- **Por que foi alterado:** a franquia entra com a mesma lógica das demais (Fandom CDN + cartão de franquia).
- **Impacto no Sistema:** `npm install` para ligar o pacote local. Só o app.

## [2026-09-23] — Aposta opcional de PA no Duelo
- **O que foi alterado:** `duelo_convites.aposta_pa`, `duelo_salas.aposta_pa` / `aposta_liquidada`; helpers de cota 100/dia; RPCs `obter_duelo_aposta_saldo`, `registrar_convite_duelo` (p_aposta_pa), `criar_duelo` (revalida e grava) e `finalizar_duelo` (transfere PA do perdedor ao vencedor). UI: passo «Apostar PA?» no desafio, convite «vale N PA», resultado +N/−N. Textos em FAQ, card da Competição, tour, `INFO_ARCH.md`.
- **Por que foi alterado:** o duelo podia ficar só diversão ou, se os dois quiserem, transferir PA no ranking — sem criar pontos novos e com teto diário.
- **Impacto no Sistema:** migration `20260923120000_duelo_aposta_pa.sql` aplicada em produção. Valor 0 continua amistoso. Empate/cancelamento não transfere. Clã, Competição e sala custom não mudam. Precisa de deploy do app.

## [2026-09-23] — Data flutuante no chat (Hoje / Ontem)
- **O que foi alterado:** o balão ficou só com a hora. A data vai para um selo no topo da conversa (`Hoje`, `Ontem` ou `dd/MM/aaaa`) e muda ao rolar as mensagens, como no WhatsApp.
- **Por que foi alterado:** a data no balão poluía a conversa; o dia visível precisa acompanhar o scroll.
- **Impacto no Sistema:** só a UI do chat.

## [2026-09-23] — Campo e Enviar do chat sobem com o teclado
- **O que foi alterado:** o input e o botão Enviar do chat deixam de ficar fixos no fundo da página. Com o teclado aberto, os dois sobem juntos (`useChatKeyboardLift`, `bottom` + `env(keyboard-inset-bottom)`).
- **Por que foi alterado:** no celular o teclado cobria o que se digitava; o compositor precisava acompanhar a abertura.
- **Impacto no Sistema:** só o chat no celular. A barra de baixo some enquanto o teclado está aberto.

## [2026-09-23] — Foguinho de professor e ADM não desce de 2
- **O que foi alterado:** `ofensiva_piso_staff` + `sincronizar_ofensiva` / `atualizar_streak` (piso 2 para `teacher` e `admin`). Contas staff já abaixo de 2 ou com ofensiva quebrada foram ajustadas. Cliente (`streak.ts`, `AppShell`, `TopStatsBar`) respeita o mesmo piso.
- **Por que foi alterado:** o foguinho dos professores e das contas ADM não pode apagar nem cair abaixo de 2; se jogarem, pode subir.
- **Impacto no Sistema:** migration `20260923100000_ofensiva_piso_professor_admin.sql` no banco. Alunos continuam zerando se pularem um dia.

## [2026-09-23] — Área de toque maior no botão Voltar
- **O que foi alterado:** `BackLink`, `ArenaBackLink`, `AprenderBackLink` e o voltar de notificações ganharam `min-w-[10rem]` e padding à direita, sem mudar ícone, texto ou cores.
- **Por que foi alterado:** o controle no canto superior esquerdo estava estreito demais no celular; a área clicável precisa ser mais larga.
- **Impacto no Sistema:** só o alvo de toque fica maior; navegação e aparência continuam iguais.

## [2026-09-23] — Horário no chat e teclado no celular
- **O que foi alterado:** cada mensagem do chat mostra o horário em letra pequena no canto do balão. No celular, ao digitar, o chat ocupa a área visível acima do teclado, a barra de baixo some e o campo fica com fonte 16px (sem zoom do iOS).
- **Por que foi alterado:** não dava para ver o horário nem o que estava sendo digitado com o teclado aberto.
- **Impacto no Sistema:** só o app. Precisa de deploy.

## [2026-09-22] — Recuperar senha em português e abre a tela certa
- **O que foi alterado:** o e-mail de redefinir senha deixa de ir pelo mailer do Supabase (inglês). O app envia em português, remetente Infoway, com link direto para `/redefinir-senha`. A tela lê `token_hash` (e ainda o hash antigo). Se o link antigo cair em `/` ou `/login`, redireciona para a nova senha.
- **Por que foi alterado:** o e-mail vinha do Supabase em inglês e, na maioria das vezes, só recarregava o login.
- **Impacto no Sistema:** precisa de `SUPABASE_SERVICE_ROLE_KEY` e `RESEND_API_KEY` ou SMTP no servidor. Precisa de deploy.

## [2026-09-22] — Acerto da Competição: fácil +4, média +6, difícil +8
- **O que foi alterado:** `arena_calc_pontos` e o app passam a somar +4 / +6 / +8 no acerto, em qualquer PA. Erro continua −3 / −2 / −1. O card de pontos e os testes acompanham.
- **Por que foi alterado:** os pontos da Competição ficam nesses valores.
- **Impacto no Sistema:** migration `20260922180000_arena_acerto_4_6_8.sql` aplicada em produção. A tela precisa de deploy.

## [2026-09-22] — Regras da Competição só com o que o aluno precisa
- **O que foi alterado:** em “Como funcionam os pontos?”, saíram teto de 3 rodadas, professor sem limite, perguntas sem repetir, fácil/médio até 500, redes e textão até 1000, e o texto de que o acerto vale mais no começo para o ranking não ficar duro. Ficam acerto, gabarito, erro, tempo, abandono e inatividade. Textos iguais no suporte e no card da rodada.
- **Por que foi alterado:** essas regras internas desanimam o aluno e parecem informação de desenvolvimento.
- **Impacto no Sistema:** só a UI. O sorteio e os limites no banco continuam iguais. Precisa de deploy.

## [2026-09-22] — Atraso de uma semana libera a próxima aula na hora
- **O que foi alterado:** nas atividades da apostila, o intervalo de 3 dias continua. Se o aluno levou 7 dias ou mais desde que a aula estava disponível até enviar, a próxima já libera na hora (`atividade_esta_liberada` + lista no app).
- **Por que foi alterado:** quem esquece e faz depois não pode atrasar ainda mais esperando mais 3 dias.
- **Impacto no Sistema:** migration `20260922170000_atividade_catchup_atraso_7_dias.sql` aplicada em produção. A lista/textos precisam de deploy. Arena não muda.

## [2026-09-22] — Professor marca entrega no checklist
- **O que foi alterado:** no painel do professor (`/professor`), o X cinza da grade (nomes + checks) ficou clicável. Abre confirmação: o aluno entregou essa atividade? Confirmar grava a entrega; Não cancela. Check verde não desmarca. Também vale no checklist individual do aluno. RPC `professor_marcar_atividade_aluno`.
- **Por que foi alterado:** o professor precisava marcar à mão quem entregou no papel/sala, sem usar Liberar até a aula para a turma inteira.
- **Impacto no Sistema:** migration `20260922160000_professor_marcar_atividade_aluno.sql` aplicada em produção. A tela precisa de deploy.

## [2026-09-22] — Aluno novo herda atividades já liberadas da turma
- **O que foi alterado:** ao Liberar até a aula, a turma guarda até qual aula foi marcada. Quem entra nessa turma depois recebe as mesmas atividades liberadas e já como entregues. Alunos que já estavam e faltava o recorte também foram preenchidos.
- **Por que foi alterado:** quem chegava depois da liberação via a lista do zero, como se a turma não tivesse avançado.
- **Impacto no Sistema:** migration `20260922150000_atividades_liberadas_aluno_novo.sql` aplicada em produção. Vale na hora no cadastro/troca de turma. O texto da tela do professor precisa de deploy.

## [2026-09-22] — Professor e admin sem limite de Competição
- **O que foi alterado:** `iniciar_arena_competitiva` deixa de bloquear a 4ª rodada do dia se o perfil for professor ou admin. Na UI, o texto “3 de 3” vira “sem limite”. Aluno continua com 3/dia.
- **Por que foi alterado:** professor e admin precisam jogar à vontade, sem o teto dos alunos.
- **Impacto no Sistema:** migration `20260922140000_competicao_sem_limite_professor_admin.sql` aplicada em produção. Textos da tela precisam de deploy.

## [2026-09-22] — Ícone da Área Diversão com capas dos jogos
- **O que foi alterado:** no card da Área Diversão (hub da Arena), o gamepad genérico virou uma miniatura 2×2 com capas dos jogos do catálogo.
- **Por que foi alterado:** o ícone deve mostrar o que tem lá, não um controle genérico.
- **Impacto no Sistema:** só o app. Precisa de deploy.

## [2026-09-22] — PA maior até Platina e chat sobe com o teclado
- **O que foi alterado:** na Competição, até 1200 PA (Diamante I) o acerto vale fácil +6, média +8, difícil +10. A partir de Diamante volta +2/+3/+5. No chat de amigos, ao digitar, mensagens e campo de texto sobem com o teclado virtual.
- **Por que foi alterado:** os primeiros rankings estavam duros demais; no celular o teclado cobria o que a pessoa estava escrevendo.
- **Impacto no Sistema:** migration `20260922120000_arena_acerto_boost_ate_diamante.sql` aplicada em produção. O chat precisa de deploy.

## [2026-09-22] — Trilha abre na última lição feita
- **O que foi alterado:** ao entrar numa trilha em `/aprender/trilhas`, o caminho já rola até a próxima lição disponível (a seguinte à última concluída). Se a trilha estiver 100%, vai até a última lição.
- **Por que foi alterado:** quem já avançou precisava arrastar o caminho inteiro de novo a cada entrada.
- **Impacto no Sistema:** só o app. Precisa de deploy.

## [2026-09-21] — Notificação de mensagem, toast no topo e sino só do importante
- **O que foi alterado:** chat de amigos gera notificação (`tipo mensagem`, trigger `trg_notificar_mensagem_amigo`). Toast no topo da tela para mensagem, ultrapassagem e conquista, escondido em partida. O número vermelho do sino conta só ultrapassagem, mensagem, conquista, pedido de amizade e convite de duelo. PA/moedas/ranking ficam empilhados em “Pontos e avisos” com Ver mais.
- **Por que foi alterado:** a mensagem não avisava o destinatário; o sino misturava pontos com o que pede ação.
- **Impacto no Sistema:** migration `20260921130000_notificacoes_mensagem_amigo.sql` aplicada em produção (enum + trigger + `marcar_notificacoes_mensagem_lidas`). O toast/lista/sino precisam de deploy.

## [2026-09-21] — Professor e admin editam o próprio nome
- **O que foi alterado:** no perfil, professor/admin têm um lápis ao lado do nome. RPC `atualizar_meu_nome` grava `display_name` e `nome_completo` e atualiza `professor_nome` das turmas/alunos daquele nome. Sem seção nova.
- **Por que foi alterado:** o perfil já está cheio; o professor não conseguia mudar o nome da conta.
- **Impacto no Sistema:** migration `20260921120000_professor_atualizar_meu_nome.sql` aplicada em produção. O lápis precisa de deploy.

## [2026-09-21] — Login e cadastro com o nome InfoPlay no formulário
- **O que foi alterado:** o card de login, cadastro de aluno e cadastro de professor passam a mostrar **InfoPlay** no topo do formulário, com a logo. O título da página de auth continua InfoPlay (não Infoway).
- **Por que foi alterado:** o nome do jogo no formulário ainda parecia Infoway.
- **Impacto no Sistema:** só o app. Precisa de deploy.

## [2026-09-21] — Inicialização com o nome InfoPlay
- **O que foi alterado:** o PWA (`manifest.json`) deixou de se chamar Infoway Duolingo. `name` e `short_name` são **InfoPlay**. Título da aba, splash iOS, tela de login, aviso de instalar e sessão expirada usam o mesmo nome.
- **Por que foi alterado:** na abertura do app instalado o Chrome mostra o `name` do manifesto; o nome do jogo é InfoPlay.
- **Impacto no Sistema:** só o app. Precisa de deploy. Quem já instalou o PWA pode continuar vendo o nome antigo até remover e instalar de novo.

## [2026-09-19] — Ranking mostra todos, PA mínimo 0
- **O que foi alterado:** `listar_ranking_arena` e `obter_ranking_arena` listam aluno, professor e admin sem filtro de PA. Quem cair abaixo de 0 fica com 0 (`CHECK` + `greatest(0, …)`) e continua na lista.
- **Por que foi alterado:** 0 PA deixava professor invisível no ranking; a regra agora é exibir todos, nunca esconder por pontuação.
- **Impacto no Sistema:** migration `20260919150000_ranking_exibir_todos_pa_minimo_zero.sql` aplicada em produção. Sem deploy.

## [2026-09-19] — Professor que jogou aparece no ranking
- **O que foi alterado:** `listar_ranking_arena` e `obter_ranking_arena` passam a incluir professor/admin com `partidas_jogadas > 0`, mesmo com 0 PA. Antes só entrava aluno, a própria conta logada, ou professor com PA > 0.
- **Por que foi alterado:** a conta `lailsondeassis@gmail.com` (professor Lailson) fez duas rodadas (+22 e abandono −25), ficou com 0 PA e sumia do ranking para todo mundo — como se não existisse.
- **Impacto no Sistema:** migration `20260919140000_ranking_professor_que_jogou.sql` aplicada em produção. Sem deploy. Professor ocioso continua fora do ranking público.

## [2026-09-19] — Competição fácil e média até 500 PA
- **O que foi alterado:** abaixo de 500 PA a Competição só sorteia `basico` e `intermediario` (`arena_competicao_avancado_min_pa`). O difícil entra depois. Texto nas regras da rodada.
- **Por que foi alterado:** no começo da temporada o aluno engaja e sobe mais fácil, sem cair em pergunta avançada cedo.
- **Impacto no Sistema:** migration `20260919130000_arena_competicao_facil_medio_ate_500pa.sql` aplicada em produção. Vale na próxima rodada. O texto das regras precisa de deploy.

## [2026-09-19] — Cadastro de professor sem código na tela
- **O que foi alterado:** o campo de código no cadastro de professor saiu. Vai `PROF2026` sozinho. A tela começa no nome, e-mail e senha.
- **Por que foi alterado:** o mesmo critério do aluno — o código já está definido.
- **Impacto no Sistema:** só o app. Precisa de deploy.

## [2026-09-19] — Cadastro de aluno já entra nas escolhas de turma
- **O que foi alterado:** o passo do código sumiu. O aluno começa em professor / dia / horário. O código `INFO2026` (Informática) vai automaticamente. Completar cadastro também não pede mais o código.
- **Por que foi alterado:** quem se cadastra agora já é de Informática; pedir código só atrasava.
- **Impacto no Sistema:** só o app. Precisa de deploy.

## [2026-09-19] — Área Diversão: links sequestrados e jogos travados
- **O que foi alterado:** catálogo da Diversão deixou de usar espelhos (`.embed` / `.io` de terceiros). Subway, Temple Run 2, Moto X3M, DeadRise, Drive Mad, Monkey Mart, Level Devil e Slope passam a abrir a página da Poki em nova aba. Iframe só nos jogos no domínio próprio; sandbox impede o site de trocar a página do InfoPlay. Botão **Navegador** no player embutido.
- **Por que foi alterado:** Temple Run ia para outro site (`gemwin1.io`); Subway ficava preso na tela de carregamento; DeadRise/Level Devil caíam na Poki dentro do iframe (a Poki não roda assim).
- **Impacto no Sistema:** só o app (`arcade-catalog.ts`, `ArenaDiversaoSection`). Precisa de deploy. Sem XP/PA.

## [2026-09-19] — Textão só depois de 1000 PA
- **O que foi alterado:** 26 perguntas com enunciado grande marcadas como `basico` passaram para `intermediario`. Nenhuma questão da Arena estava sem nível. Competição, Treino, Duelo e Sala deixam de sortear textão (`arena_enunciado_e_grande`) enquanto o aluno tem menos de 1000 PA; no Duelo os dois precisam da marca. Básico nunca puxa enunciado grande. RPCs `arena_questoes`, `arena_questoes_por_trilha`, `arena_competicao_sortear`, `criar_duelo`.
- **Por que foi alterado:** perguntas longas caem o engajamento no começo; textão no modo fácil (e no Duelo básico) parecia questão complexa.
- **Impacto no Sistema:** migration `20260919120000_arena_enunciado_grande_apos_1000pa.sql` aplicada em produção. Vale na próxima rodada, sem deploy. O app só muda o texto das regras (textão/1000 PA) — isso sim precisa de deploy.

## [2026-09-18] — Fim dos avisos nativos do Chrome
- **O que foi alterado:** saíram `window.confirm` / `window.prompt` de Liberar aula, excluir pergunta (professor), excluir turma e comentário do Word Online. Tudo usa o `ConfirmDialog` do app.
- **Por que foi alterado:** o Chrome escreve o endereço da página no título (`…vercel.app diz`).
- **Impacto no Sistema:** só o app. Precisa de deploy.

## [2026-09-18] — Confirmação de liberar aula no visual do app
- **O que foi alterado:** em Liberar até a aula, o `window.confirm` do Chrome saiu. A confirmação é o `ConfirmDialog` do InfoPlay.
- **Por que foi alterado:** o aviso nativo é feio e ainda escreve o endereço da página (`infowaygame-g4hh.vercel.app diz`) — o Chrome sempre usa o domínio atual, não o principal.
- **Impacto no Sistema:** só o app. Precisa de deploy. Abrir pelo domínio principal (`infoplaypro.com`) também some o texto da Vercel.

## [2026-09-18] — Franquias do avatar em cartões
- **O que foi alterado:** o seletor de franquia deixou de ser um `<select>` e virou faixa de cartões com rostos, nome e quantidade. Dá para deslizar e ver o que tem em cada biblioteca.
- **Por que foi alterado:** a lista simples não mostrava as franquias; o aluno não via que havia mais opções.
- **Impacto no Sistema:** só o app (AvatarPicker). Precisa de deploy para o celular.

## [2026-09-18] — Seta no seletor de franquia do avatar
- **O que foi alterado:** o campo Franquia do seletor de avatar ganhou uma seta à direita (`ChevronDown`).
- **Por que foi alterado:** o `<select>` nativo perde a seta no CSS global; o botão parecia um rótulo fixo e ninguém via que havia mais franquias.
- **Impacto no Sistema:** só o app. Precisa de deploy para valer no celular.

## [2026-09-18] — Super Painel: editar professor e pontos
- **O que foi alterado:** em `/painel/alunos` há aba **Professores**. Dá para mudar nome, @ e PA da temporada. Alunos também ganharam o campo de pontos. O ranking do Super Painel lista professor/admin. RPCs `painel_listar_alunos`, `painel_atualizar_aluno`, `painel_set_pontos_arena` e `painel_listar_ranking_arena`.
- **Por que foi alterado:** o Super Painel só editava aluno; professor ficava de fora e o ajuste de PA recusava conta que não fosse aluno.
- **Impacto no Sistema:** migration `20260918220000_painel_editar_professores.sql` aplicada em produção. O app precisa de deploy para a aba aparecer. Ranking público do jogo continua só com alunos.

## [2026-09-18] — Varredura de gabaritos (Workspace e digitada)
- **O que foi alterado:** restauradas 4 alternativas do Google Workspace (Hebert) que tinham UUID trocado entre questões; a VF de permissões na nuvem passou a `multipla_escolha` (4 opções); índice único `(questao_id, ordem)`; `questao_resposta_correta` ignora acento em lacuna/digitada, igual ao app.
- **Por que foi alterado:** depois do falso-erro de ordenação, a varredura achou MC sem gabarito (a opção certa estava numa VF), VF com dois “Verdadeiro”, Calendar com Google Docs duplicado, e Competição que reprovava “sao paulo” vs “São Paulo”.
- **Impacto no Sistema:** migration `20260918210000_fix_gabaritos_workspace_e_acentos.sql` já aplicada em produção. Não precisa de deploy. Vale na próxima tentativa/rodada. Checkbox, lacuna, digitada e ordenação (depois do conserto 0-index) não tinham outro furo de gabarito.

## [2026-09-18] — Ordenar blocos certos marcados como erro
- **O que foi alterado:** `questao_resposta_correta` compara a sequência pelos IDs na ordem dos blocos (`alternativas.ordem`), em vez de exigir 1, 2, 3, 4. Várias questões do Windows (Hebert) começam no 0.
- **Por que foi alterado:** na Competição, quem montava Explorador → Downloads → localizar → abrir via a revisão mostrar a resposta certa e mesmo assim perder o ponto.
- **Impacto no Sistema:** migration `20260918200000_fix_ordenacao_blocos_ordem_zero.sql` já aplicada em produção. Não precisa de deploy. Vale nas próximas rodadas.

## [2026-09-18] — Competição: mais tempo por pergunta
- **O que foi alterado:** relógio da Arena — curtas **35s** (difícil **40s**); checkbox **45s**; ordenação, texto longo, imagem e Excel de função (SOMA, SE, PROCV…) **60s**. Espelho no app (`arena-scoring.ts`) e no banco (`arena_tempo_max_seg`).
- **Por que foi alterado:** 25s/40s apertavam enunciados grandes e fórmulas de Excel.
- **Impacto no Sistema:** migration `20260918190000_arena_tempo_competicao_mais_folga.sql` já aplicada em produção. Vale nas **próximas** rodadas (Competição, Duelo e Sala). Quem já está no meio de uma partida continua com o tempo gravado. O app precisa de deploy só para o preview local bater com o servidor.

## [2026-09-18] — Gabarito da ordem de armazenamento (BOSS IPD)
- **O que foi alterado:** na questão de ordenar RAM / pen drive / SSD / HD, o gabarito passou a ser RAM → pen drive → SSD → HD. Antes o pen drive estava por último (como se fosse o maior).
- **Por que foi alterado:** os próprios blocos já mostram as capacidades; quem ordenava pelos números era marcado errado.
- **Impacto no Sistema:** migration `20260918180000_fix_ipd_ordem_armazenamento_pen_drive.sql` já aplicada em produção. Não precisa de deploy do app — a próxima tentativa da questão usa a ordem certa.

## [2026-09-18] — Avatar da Ana Lyvia e fotos quebradas nas bibliotecas
- **O que foi alterado:** o `<img>` volta a usar a URL original e só cai no espelho `/api/avatar` se o CDN recusar. Piper e Schwoz (Henry Danger) saíram de arquivo de YouTube (`video/youtube`) para retrato real; Wandinha/Família Addams e Rei Gelado saíram da Wikimedia (429) para a Fandom. A aluna `annalivya` (Anna livya) teve o avatar atualizado para a nova foto da Piper.
- **Por que foi alterado:** a foto dela aparecia e parou — o espelho rejeitava `Content-Type: video/youtube`. O mesmo tipo de URL quebrada estava no seletor.
- **Impacto no Sistema:** banco (perfil da Ana Lyvia) + app. 364 fotos das bibliotecas conferidas (todas imagem válida). Recarregar o seletor. Produção precisa de deploy para o fallback e para a foto dela voltar no celular.

## [2026-09-18] — Mais MJ no Homem-Aranha e fotos do Percy Jackson
- **O que foi alterado:** Homem-Aranha ganhou mais retratos da MJ (Sem Volta Pra Casa, 2024, Peter Pan, De Volta ao Lar e Mary Jane dos filmes do Raimi). Percy Jackson saiu da Wikimedia (que barrava várias fotos de uma vez) e foi para a wiki Fandom.
- **Por que foi alterado:** pedido de mais imagens da Mary Jane; Grover, Luke, Poseidon e Ares apareciam quebrados no seletor.
- **Impacto no Sistema:** só o app. Recarregar o seletor de avatar. Quem já tinha Percy antigo no perfil pode trocar o avatar para atualizar a foto.

## [2026-09-18] — Cadastro de professor: convite com funções duplicadas
- **O que foi alterado:** removidas as versões antigas de `resgatar_codigo_convite` (1 e 2 parâmetros). Ficou só a de 5 parâmetros. O cadastro de professor passa os mesmos campos (turma vazia).
- **Por que foi alterado:** ao criar conta com PROF2026 o banco não sabia qual função usar e o cadastro falhava.
- **Impacto no Sistema:** migration `20260918160000_drop_resgatar_codigo_overloads.sql` já aplicada em produção. A conta do Lailson que tentou agora já existe como professor — ele entra, não cadastra de novo.

## [2026-09-18] — Avatares de novo no localhost
- **O que foi alterado:** fotos da Fandom/Wikimedia passam pelo espelho `/api/avatar` (o app baixa com cabeçalho de navegador e entrega no localhost).
- **Por que foi alterado:** antes o localhost mostrava. O Cloudflare da Fandom passou a recusar o otimizador do Next no PC (403). No celular a Vercel pede pelo Chrome e ainda abre. `no-referrer` piorava.
- **Impacto no Sistema:** só o app. Recarregar o localhost. Produção não precisa mudar para o celular continuar ok.

## [2026-09-18] — Textos de liberar aulas sem jargão
- **O que foi alterado:** textos da tela Liberar até a aula (professor), do Super Painel de atividades e do tour das atividades. Saíram palavras como bypass, preview, auditoria, intervalo e inativa; ficou o que a ação faz.
- **Por que foi alterado:** o professor precisa entender a tela sem termos técnicos.
- **Impacto no Sistema:** só textos na interface. Precisa de deploy do app.

## [2026-09-18] — Atividades: intervalo de 3 dias entre aulas
- **O que foi alterado:** cooldown da apostila 7 → **3 dias** no app (`ATIVIDADE_INTERVALO_DIAS`) e no banco (`atividade_esta_liberada`, trigger e `enviar_atividade_resposta`). Textos da lista/aula e do bypass do professor/painel atualizados.
- **Por que foi alterado:** pedido para o aluno poder responder a próxima atividade mais cedo.
- **Impacto no Sistema:** migration `20260918140000_atividades_intervalo_3_dias.sql` já aplicada em produção. Quem já passou de 3 dias da aula anterior libera na hora. O app precisa de deploy para o relógio da tela bater com o servidor. Arena não muda.

## [2026-09-18] — Nome do aluno acima do checklist
- **O que foi alterado:** no hub do professor, a faixa do nome (avatar + nome em uma linha) fica **acima** dos checks, em vez da coluna estreita à esquerda. Progresso vai na mesma faixa.
- **Por que foi alterado:** o nome quebrava em várias linhas e desalinhavava a tabela no celular/tela estreita.
- **Impacto no Sistema:** só layout do checklist. Deploy do app para valer.

## [2026-09-18] — Ícone de engrenagem no Super Painel
- **O que foi alterado:** o item Super Painel na sidebar do professor e do gestor passou de brilhos (`sparkles`) para engrenagem (`Settings`).
- **Por que foi alterado:** pedido para o Super Painel usar ícone de engrenagem.
- **Impacto no Sistema:** só visual no menu dos painéis. Deploy do app para valer.

## [2026-09-18] — Liberar aulas agrupadas por matéria
- **O que foi alterado:** em Liberar aulas, **Até a aula** deixou de ser o `<select>` nativo (no Windows os grupos quase não aparecem) e virou lista com faixa **IPD / Windows / Segurança / Word…**, `#` global e Aula 1, 2… em cada matéria. Os títulos das matérias ficam no lugar (não grudam no topo ao rolar).
- **Por que foi alterado:** a lista única misturava todas as matérias; o agrupamento anterior não dava para ver nessa tela.
- **Impacto no Sistema:** só o app (precisa de deploy). O valor enviado continua sendo `ordem_global`.

## [2026-09-18] — Ver respostas no perfil da aluna no checklist
- **O que foi alterado:** no perfil do aluno (`/professor/alunos/[id]`), clicar numa atividade **Feito** abre as respostas enviadas (enunciado + texto). A lista de “Atividades enviadas recentemente” já entra nessa atividade aberta.
- **Por que foi alterado:** o professor via o check de entrega, mas não lia o que a aluna escreveu sem ir para outra tela.
- **Impacto no Sistema:** só o app (precisa de deploy). Continua só atividades, sem Arena.

## [2026-09-18] — Lições inativas visíveis como “disponível em breve”
- **O que foi alterado:** o caminho Aprender mostra lições com `ativo = false` (Turing, Ada, práticas de simulador, etc.) com opacidade baixa, relógio e o texto **Disponível em breve**. Elas não entram no % do módulo/trilha — o aluno ainda fecha 100% nas lições ativas. Placeholders internos `Reserva (reorg 5q)` continuam ocultos. Abrir o quiz de uma lição inativa mostra a mesma mensagem.
- **Por que foi alterado:** as fases suspensas sumiam da trilha; o aluno não via que ainda viriam, e o desbloqueio pulava o buraco.
- **Impacto no Sistema:** só o app (precisa de deploy). O 100% no banco (`progresso_trilhas`) já ignorava lições inativas.

## [2026-09-18] — Trilha IPD travada depois do BOSS de armazenamento
- **O que foi alterado:** `finalizar_quiz` passa a desbloquear a próxima lição **visível** no Aprender (`proxima_licao_aprender`), pulando o módulo IPD Redes (só Competição) e lições inativas. Backfill liberou quem já tinha concluído a fase anterior e ficou no cadeado: 4 alunos em **Hardware e periféricos** (IPD), 1 no checkbox do Windows, 3 em IBM PC (lições inativas no meio), 1 na Segurança digital.
- **Por que foi alterado:** ao terminar o BOSS de armazenamento o banco apontava para “Internet e endereços IP”, que some da trilha; o módulo **5. Seleção múltipla — fundamentos** ficava 0% trancado. O mesmo furo valia para módulos novos (checkbox / na prática) inseridos depois que o aluno já tinha fechado o último da trilha antiga.
- **Impacto no Sistema:** migration `20260918120000_unlock_aprender_skip_ipd_redes.sql` já aplicada em produção. Basta atualizar Aprender — não precisa de deploy do app. Redes continua só na Competição.

## [2026-09-18] — Apagar mensagem no chat entre amigos
- **O que foi alterado:** pressionar e segurar (ou botão direito) a própria mensagem no chat abre confirmação para apagar; `DELETE /api/chat/mensagem`; RLS `mensagens_amigos_delete` só para o remetente; Realtime remove a bolha para os dois.
- **Por que foi alterado:** dava para enviar, mas não apagar uma mensagem já enviada.
- **Impacto no Sistema:** migration `20260918100000_mensagens_amigos_delete_own.sql` já aplicada em produção. Precisa do deploy do app. Só o autor apaga a própria mensagem.

## [2026-09-17] — Contas leandro, leandrox7 e leandrostf45 apagadas
- **O que foi alterado:** removidos do Auth e de `profiles` os alunos `leandro` (`designerwb.jl@gmail.com`), `leandrox7` (`leandrostfj46@gmail.com`) e `leandrostf45` (`leandrostf45@gmail.com`).
- **Por que foi alterado:** pedido para apagar essas três contas.
- **Impacto no Sistema:** essas contas não entram mais. A conta professor `leandroz7` não foi alterada.

## [2026-09-17] — Trilha sem nome de quem enviou o material
- **O que foi alterado:** migration `20260917120000_strip_teacher_names_from_trail_titles.sql` remove `(Hebert)` e outros nomes de professor no fim dos títulos de módulos/lições/atividades; a trilha do aluno (`learn-core`) também corta esse sufixo na exibição.
- **Por que foi alterado:** no Windows na prática (e nos outros módulos) aparecia o nome de quem mandou o conteúdo, o que não deve aparecer no jogo.
- **Impacto no Sistema:** já aplicado no banco de produção. O app precisa do deploy só para o corte extra na UI; os títulos no banco já saem sem o nome.

## [2026-09-17] — E-mail de redefinir senha com nome Infoway
- **O que foi alterado:** recuperar senha passa por `POST /api/auth/reset-password`; o link é gerado no servidor e enviado pelo Resend/SMTP com remetente **Infoway** e logo no corpo (`src/lib/email/password-reset-mail.ts`). Remetente compartilhado em `src/lib/email/send.ts`.
- **Por que foi alterado:** o Gmail mostrava o remetente como “supabase” porque o Auth usava o mailer padrão.
- **Impacto no Sistema:** em produção precisa de `RESEND_API_KEY` (ou SMTP) + `SUPABASE_SERVICE_ROLE_KEY` (já usados no cadastro/suporte). A bolinha do Gmail ao lado do nome continua vindo do domínio (`infoway.pro`); o nome e a logo no e-mail passam a ser Infoway. Deploy do app para valer.

## [2026-09-17] — Select de professor no padrão do app
- **O que foi alterado:** novo `Select` (`src/components/ui/Select.tsx`) com fundo `surface-elevated`, seta própria e `color-scheme: dark`; cadastro de aluno, completar cadastro e cadastro de professor deixam de usar `<select>`/`datalist` nativo branco.
- **Por que foi alterado:** o campo de escolher o nome do professor aparecia como um quadrado branco fora do padrão e desalinhado.
- **Impacto no Sistema:** só visual no cadastro. Deploy do app para valer em produção.

## [2026-09-17] — Cadastro: professora Elielma
- **O que foi alterado:** `Elielma` incluída em `PROFESSORES_CADASTRO` (`src/lib/data/signup-turma.ts`).
- **Por que foi alterado:** alunos de informática precisam se inscrever pelo nome dela no cadastro.
- **Impacto no Sistema:** o nome aparece no select de professor (cadastro, completar cadastro e painel). Ordem alfabética na tela do aluno. Deploy do app para valer em produção.

## [2026-09-16] — Login no celular, ver senha e Sair no menu
- **O que foi alterado:** `consumeRateLimit` deixa de bloquear o login quando o contador falha; limite de tentativas de login 8 → 30; `PasswordInput` com olho em login/cadastro/redefinir senha; botão **Sair da conta** no menu do topo (`TopStatsBar`, ⋯ no celular e ícone no desktop).
- **Por que foi alterado:** no celular aparecia “Não foi possível entrar / muitas tentativas” com a senha certa (PC já tinha sessão; o rate limit falhava fechado). Faltava ver a senha digitada e sair da conta pelo menu de cima.
- **Impacto no Sistema:** o celular volta a conseguir entrar. Deploy do Next.js precisa ir ao ar para valer. Rate limit de login continua, só não derruba o formulário se o RPC falhar.

## [2026-09-16] — Nova temporada de lançamento com PA zerado
- **O que foi alterado:** migration `20260916100000_arena_nova_temporada_lancamento.sql` aplicada em produção. Encerrou `acumulativo`, criou `2026-09-lancamento` (início 2026-09-16), inscreveu os 33 alunos com 0 PA, fechou 5 partidas competitivas órfãs e recolocou todos na liga Pedra. XP, duelos, clãs, snowboard e atividades não foram alterados; as temporadas antigas ficaram só como arquivo.
- **Por que foi alterado:** deixar o ranking da Arena limpo para o início em produção, sem misturar pontuação de teste.
- **Impacto no Sistema:** o ranking da Competição/Arena começa em 0 para todos. Quem tinha PA antigo só o vê se consultar a temporada encerrada. Liberação de redes (1000 PA) recomeça do zero. Atualizar a tela da Arena para ver o ranking novo.

## [2026-09-16] — Migrações pré-lançamento aplicadas em produção
- **O que foi alterado:** aplicadas no banco remoto as 9 migrations validadas (`prelaunch_security_baseline` até `optimize_arena_question_pools`); versões em `schema_migrations` alinhadas aos arquivos locais `20260915*`; atualizado `docs/PRE_LAUNCH_AUDIT.md` com a evidência pós-aplicação. Patches só de replay local (histórico 20240622–20260817 / `base_content`) não foram aplicados.
- **Por que foi alterado:** o gate local já tinha aprovado o pacote; o banco de produção ainda estava em `clans_hub_rpcs_b`, com RLS da Arena desligado e sem os índices/RPCs canônicos.
- **Impacto no Sistema:** RLS ligado nas tabelas Arena; partida/convite únicos; relógio servidor no duelo/competição; `obter_ranking_arena()` VOLATILE; pools MATERIALIZED. Advisors restantes (FKs frias, `auth_rls_initplan`, políticas sobrepostas) seguem fora deste lote. O app Next.js ainda precisa do deploy correspondente se o frontend/RPCs clientes ainda não estiverem no ar.

## [2026-09-15] — Gate local aprovado para 200 usuários
- **O que foi alterado:** corrigido o replay limpo das migrations e do seed; criado `scripts/prepare-supabase-test.mjs` para ordenar o histórico legado em workdir isolado; adicionadas as migrations `20260915185000_fix_obter_ranking_arena_volatility.sql` e `20260915190000_optimize_arena_question_pools.sql`; reforçado `scripts/load-test.mjs` com p95 por operação; ajustados CI, pgTAP e Playwright autenticado; atualizada a evidência em `docs/PRE_LAUNCH_AUDIT.md`.
- **Por que foi alterado:** o Docker expôs migrations fora de ordem, uma RPC `STABLE` que executava escrita e helpers de sorteio reavaliados para cada questão. Isso causava erro total no ranking e p95 de 9,0 s na Competição.
- **Impacto no Sistema:** o gate local passou com 200 sessões por 30 minutos, 12.730 requisições, zero erros e p95 de 151 ms. Em 2026-09-16 as migrations validadas foram aplicadas no banco de produção.

## [2026-09-15] — Auditoria e estabilização pré-lançamento

- **O que foi alterado:** criada a baseline de qualidade com Vitest, Playwright, pgTAP, CI, matriz auditável em `docs/PRE_LAUNCH_AUDIT.md` e carga isolada em `scripts/load-test.mjs`; adicionados rate limit persistente e hardening de Auth/APIs/RLS; migrations canônicas para Arena, duelo, clãs, retomada, relógio servidor, limpeza stale, índices quentes e atividades em lote; otimizados AppShell, áreas, Realtime, histórico e bundles de avatar; adicionados `src/app/(app)/error.tsx`, `loading.tsx` e smoke E2E crítico; corrigido o seed local; atualizadas dependências até `npm audit` reportar zero vulnerabilidades.
- **Por que foi alterado:** remover bloqueadores de segurança/concorrência e criar evidência reproduzível para avaliar até 200 usuários simultâneos sem executar carga em produção.
- **Impacto no Sistema:** requer aplicar, primeiro em banco isolado, as migrations `20260915170000_prelaunch_security_baseline.sql` até `20260915184000_atividades_liberacao_lote.sql`. O gate de produção permanece bloqueado: Docker local não iniciou, não há branch Supabase disponível, as seis tabelas Arena de produção ainda estão sem RLS e foram observados 165 timeouts PostgREST/24h. A carga exige variáveis `LOAD_TEST_*`; testes E2E autenticados exigem `E2E_STUDENT_EMAIL` e `E2E_STUDENT_PASSWORD`.

## [2026-09-15] — Splash: entrar direto na animação (sem logo estática)

- **O que foi alterado:** `SplashScreen` — remove hold da logo no centro; animação contínua ~1.75s; enquanto checa sessão só mostra fundo `#12122b`.
- **Por que foi alterado:** No mobile a logo ficava parada no fundo escuro antes de animar.
- **Impacto no Sistema:** Hard refresh / nova aba pra ver de novo (splash 1× por sessão).

## [2026-09-15] — Splash mobile: fundo azul do sistema (sem preto fosco)

- **O que foi alterado:** `manifest.json` `background_color`/`theme_color` `#121214` → `#12122b`; `layout` themeColor + body inline; `SplashScreen` fundo explícito `#12122b`.
- **Por que foi alterado:** No PWA mobile o OS mostrava splash quase preto antes da animação azul.
- **Impacto no Sistema:** Reinstalar/atualizar o PWA no celular pode ser necessário p/ o manifest novo pegar.

## [2026-09-11] — Cadastro: label da senha “Crie uma senha”

- **O que foi alterado:** `StudentCadastroWizard` + `AuthForms` (aluno/professor) — label do campo senha de “Senha” → “Crie uma senha”. Login permanece “Senha”.
- **Por que foi alterado:** Pedido de copy mais clara no cadastro.
- **Impacto no Sistema:** Só texto na UI de cadastro.

## [2026-09-11] — Login: Cadastre-se só com brilho pulsando

- **O que foi alterado:** `globals.css` — `cadastre-pulse` sem `scale`; botão estático, só `box-shadow`/glow anima.
- **Por que foi alterado:** Pedido — chamar atenção sem mexer o botão.
- **Impacto no Sistema:** Só visual no login/role picker.

## [2026-09-11] — Login: Cadastre-se com pulso mais forte

- **O que foi alterado:** `globals.css` — `cadastre-pulse` mais rápido (1.1s), scale 1.08 e glow maior no CTA Cadastre-se (`AuthForms` / `RolePicker`).
- **Por que foi alterado:** Pedido para o botão chamar mais atenção na tela de login.
- **Impacto no Sistema:** Só visual no login/role picker.

## [2026-09-10] — Login: botão Cadastre-se pulsando

- **O que foi alterado:** `AuthForms` + `RolePicker` — CTA “Cadastre-se” em botão full-width com animação `animate-cadastre-pulse` em `globals.css`.
- **Por que foi alterado:** Chamar atenção para novos usuários no login.
- **Impacto no Sistema:** Só visual na área de auth.

## [2026-09-10] — INFO ICE: caminhos laterais + face ×1.20

- **O que foi alterado:** Blender — deck X ×1.20 (span 237.5→285); props laterais; rotas **Glade L**, **Pista azul R**, **Bowl powder R** (sculpt + pines/tracks/flags + `ZONE_*`); reexport GLB. Código — `TRACK_HALF` 170 / `PISTE_HALF` 34; snow types por rota; waypoints + SVG; colliders `GladePine`/`PowBowlPine`. Doc `PLANO_CAMINHOS_LATERAIS.md`.
- **Por que foi alterado:** Plano de novos caminhos e expansão lateral sem open-world.
- **Impacto no Sistema:** Hard refresh `/dev-ice`. Se o `.blend` estava aberto: File → Revert.

## [2026-09-10] — INFO ICE: alongar descida nevada ×1.35

- **O que foi alterado:** Blender — stretch Y ×1.35 na neve (corte Y −348; vila/lago rígidos); deck span 564→737; marker `INFO_ICE_STRETCH_SNOW_135`; reexport `resort-map-root.glb`. Código — `RUN_FINISH` length 874→1141; spawn 211; lift 18s / board −272; waypoints + SVG + fog vale; `ResortMapRoot` fit pelo **deck** (não cena inteira); fix import `EXPLORE_NPC_AHEAD`. Doc `PLANO_ALONGAR_DESCIDA.md`.
- **Por que foi alterado:** Pedido de pista/descida nevada mais longa sem esticar a cidadizinha.
- **Impacto no Sistema:** Hard refresh `/dev-ice`. Se o `.blend` já estava aberto: File → Revert.

## [2026-09-10] — INFO ICE: Etapa 22 — pass final + perf mobile (plano fechado)

- **O que foi alterado:** Caps VFX em `DESCENT_ONLY` (spray 48/16, clumps 16, track slots 48); `VFX_TRAIL_SEGMENTS` 28 / `VFX_WAKE_SEGMENTS` 10; wake update a cada 2 frames sem `computeVertexNormals`; spawn cap 6/frame. Plano 1–22 marcado feito + checklist.
- **Por que foi alterado:** Fechar `PLANO_ESCALA_E_NEVE` com alvo mobile 30+ FPS.
- **Impacto no Sistema:** Hard refresh. Validar FPS no device; polish manual das refs.

## [2026-09-10] — INFO ICE: redes apagadas de vez + rastros bem visíveis no Blender

- **O que foi alterado:** `MapRoot_Resort.blend` — **delete** das 285 redes (não só hide); `RR_PisteTrack` escala/contraste altos (sulco escuro); reexport GLB; preview `docs/refs/snowboard/escala-pass/no-nets-trails-preview.png`.
- **Por que foi alterado:** No viewport o hide/stash não parecia mudança; delete + rastros fortes deixam óbvio. Se o Blender já tinha o arquivo aberto, precisa **File → Revert** / reabrir.
- **Impacto no Sistema:** Hard refresh no jogo também. Cercas madeira do penhasco/crista permanecem.

## [2026-09-10] — INFO ICE: pista por rastros — sem redes de proteção

- **O que foi alterado:** Blender — redes B/A/Alt/Ridge/`RR_Net`/`SafetyNet` movidas para `COL_NETS_STASH` (ocultas); rastros `RR_PisteTrack` reforçados (material sulco + escala); reexport GLB. Runtime — `ResortMapRoot` esconde redes residuais e pinta tracks como rastros de outros skiers; `propColliders` ignora nets.
- **Por que foi alterado:** Pedido do jogador — caminho = rastros na neve, não redes de proteção.
- **Impacto no Sistema:** Hard refresh. Cercas de madeira no penhasco mantidas.

## [2026-09-10] — INFO ICE: Etapa 21 — corduroy / groomers legíveis

- **O que foi alterado:** `ResortMapRoot` — faixas corduroy no vertex color do eixo + material dos `RR_PisteTrack` realçado. Blender — 5× `RE_GroomCat_*` mid laterais (`COL_ZONE_GROOM`); reexport GLB. `sampleGroomerEnvelope` alongado no mapa resort.
- **Por que foi alterado:** `PLANO_ESCALA_E_NEVE` Etapa 21 — leitura “pista tratada” (`gma-09`) vs powder fora; snowcat parado nas laterais.
- **Impacto no Sistema:** Hard refresh. Próximo: Etapa 22 (pass final + perf).

## [2026-09-10] — INFO ICE: Etapa 20 — tipos de neve jogáveis

- **O que foi alterado:** `sampleSnowTypeResort` (eixo \|x\| + steep/fbm); `SURFACE_FRICTION` / `SNOW_GRIP` / `SNOW_YAW_DAMP` / spray / `SNOW_TRAIL_WIDTH` / `SNOW_WAKE_DEPTH` recalibrados; física usa yaw-damp por tipo; CarveTrail/SnowWake/SnowSpray ligados aos muls; off-piste também gera spray.
- **Por que foi alterado:** `PLANO_ESCALA_E_NEVE` Etapa 20 — powder vs ice vs packed legíveis no feeling e no VFX.
- **Impacto no Sistema:** Hard refresh. Centro = packed/piste_fast; laterais = powder; gelo = slide.

## [2026-09-10] — INFO ICE: Etapa 19 — árvore reage ao impacto

- **O que foi alterado:** `lib/treeReaction.ts` + `TreeReaction` — Pine/Forest lean/spring 0,3–0,65 s ao hit hard; shake câmera 0,35–0,6; soft (bush/bench) quase sem freio. Registro no `propColliders` / `GameCanvas`.
- **Por que foi alterado:** `PLANO_ESCALA_E_NEVE` Etapa 19 — feedback tátil sem derrubar árvore.
- **Impacto no Sistema:** Hard refresh; colidir com pinheiro na mata lateral.

## [2026-09-10] — INFO ICE: Etapa 18 — wake / sulco vivo sob a prancha

- **O que foi alterado:** Novo `SnowWake.tsx` — canal + bermas sob a board e ribbon atrás com afundamento (cede) que some ~2,8 s; largura/depth por snowType. Ligado em `GameCanvas` junto do carve trail.
- **Por que foi alterado:** `PLANO_ESCALA_E_NEVE` Etapa 18 — feedback de neve local sem world-paint permanente.
- **Impacto no Sistema:** Hard refresh. Próximo: Etapa 19 (árvore reage ao hit).

## [2026-09-10] — INFO ICE: Etapa 17 — spray + neve saindo do chão

- **O que foi alterado:** `SnowSpray` — partículas nascem no contato sob a board e sobem; taxa ∝ speed × carve × `SNOW_SPRAY_MUL` (powder↑, ice↓); pool powder 64→96. `constants` — mul de spray recalibrado para feedback visual.
- **Por que foi alterado:** `PLANO_ESCALA_E_NEVE` Etapa 17 — ao virar/frear, neve levanta do chão e cai.
- **Impacto no Sistema:** Hard refresh. Próximo: Etapa 18 wake local sob a board.

## [2026-09-10] — INFO ICE: Etapa 16 — carve trail no Explorar

- **O que foi alterado:** `CarveTrail` religado em `GameCanvas`; sulco contínuo com fade ~4 s, largura ↑ em powder / ↓ em gelo; cor de sulco neve (não cyan arcade).
- **Por que foi alterado:** `PLANO_ESCALA_E_NEVE` Etapa 16 — rastro legível atrás da prancha no Explorar.
- **Impacto no Sistema:** Hard refresh; sulco aparece ao carvear/andar.

## [2026-09-10] — INFO ICE: Etapa 15 — neve fofa (look)

- **O que foi alterado:** `ResortMapRoot` — deck com `MeshPhysicalMaterial` (sheen, roughness 0.97, clearcoat leve, normals suaves); vertex colors pista packed vs powder off-piste + micro-grain. `MountainSun` — luz um pouco mais alta/difusa.
- **Por que foi alterado:** `PLANO_ESCALA_E_NEVE` Etapa 15 — neve sem look de plástico chapado.
- **Impacto no Sistema:** Hard refresh. Próximo: Etapa 16 carve trail.

## [2026-09-10] — INFO ICE: Etapa 14 — vila + lago densos

- **O que foi alterado:** Blender — densificar `COL_TOWN` (+9 `RT_Chalet_D*`, 4 `RT_Road_*`, 10 `RT_Lamp_*`, racks/snowcat/bancos/arbustos) e `COL_ZONE_LAKE` (10 `RE_LakeShore_*`, 14 `RE_LakeFloe_*`, floes RI_* do lago na coleção); reexport GLB. `propColliders`: road/shore/floe walkable; lamp/bush/bench soft. Script `scripts/tmp-etapa14-town-lake.py`.
- **Por que foi alterado:** `PLANO_ESCALA_E_NEVE` Etapa 14 — mood vila/lago (`gma-03`/`04`/`11`) sem wake jogável.
- **Impacto no Sistema:** Hard refresh. Bloco II (9–14) fechado; próximo = Etapa 15 neve fofa.

## [2026-09-10] — INFO ICE: limpeza de duplicatas no mapa Blender

- **O que foi alterado:** `MapRoot_Resort.blend` — removidos `BLOCK_Peak_*.002` (picos duplicados sobrepostos), `RouteSign_Mesh.001`, `Mountain_Group_2` + `RootNode` (import lixo em Z~5800); stash de cercas oculto; masters de template ocultos; reexport `resort-map-root.glb`.
- **Por que foi alterado:** Duplicação acidental do mapa (picos um em cima do outro) gerando z-fighting / silhueta dobrada.
- **Impacto no Sistema:** Hard refresh. Só uma camada de peaks canônicos.

## [2026-09-09] — INFO ICE: Etapa 13 — park mid-size + kicker impulso leve

- **O que foi alterado:** Blender — `RE_ParkBox_2`, `RE_ParkRail_1`, `RE_ParkKicker_1` (+2 flags) em `COL_ZONE_PARK`; lip nos kickers; reexport GLB. Código — `mapGrindRails` registra kickers + `sampleMapRampBoost`; `sampleRampBoost` no mapa; impulso leve (`~0.67–0.73× JUMP`) em `useSnowboardPhysics`.
- **Por que foi alterado:** `PLANO_ESCALA_E_NEVE` Etapa 13 — park mid-size legível (`gma-07`) com grind extra e rampa jogável.
- **Impacto no Sistema:** Hard refresh. Kickers do GLB passam a lançar no Explorar.

## [2026-09-09] — INFO ICE: Etapa 12 — face alternativa 2 (liga no hub)

- **O que foi alterado:** Blender — 2º corredor em `COL_ZONE_ALTFACE` (`RE_Alt2Net*` / `RE_Alt2Flag_*`, funil X 33–43 → 18–28, Y 58→−98); `ZONE_ALTFACE_2` + `ZONE_ALTFACE_MERGE`; 3 pinheiros mid afastados; reexport GLB. Waypoint **Face 2**. `propColliders`: `RE_AltNet` / `Alt2Net` → netB.
- **Por que foi alterado:** `PLANO_ESCALA_E_NEVE` Etapa 12 — segunda linha aberta com B-net + flags, merge na bancada/hub, eixo limpo.
- **Impacto no Sistema:** Hard refresh. Escolha de linha direita sem labirinto.

## [2026-09-09] — INFO ICE: Etapa 11 — mata densa lateral (manchas)

- **O que foi alterado:** Blender — 114 pinheiros `RE_Forest_*` em 22 clusters (`COL_ZONE_FOREST`); laterais `|x|≥26` (eixo limpo); `ZONE_FOREST_L/R`; reexport GLB. Waypoint **Mata**.
- **Por que foi alterado:** `PLANO_ESCALA_E_NEVE` Etapa 11 — laterais tipo `gma-06` em manchas (não fila), sem sujar o meio da pista.
- **Impacto no Sistema:** Hard refresh. Colisão hard via `Pine|Forest` em `propColliders`.

## [2026-09-09] — INFO ICE: Etapa 10 — crista longa + névoa de vale

- **O que foi alterado:** Blender — ridge spine Y +10→−275 (~2×); `RE_RidgeFence/Net_EXT_*`, A-nets, 8 flags; `ZONE_RIDGE_IN/OUT/MID`; reexport GLB. Código — `ExploreValleyFog` (near/far densos no mid-vale); waypoint Crista t≈0.28; mapa SVG alongado.
- **Por que foi alterado:** `PLANO_ESCALA_E_NEVE` Etapa 10 — corredor de crista longo com bandeiras e haze tipo `gma-08`.
- **Impacto no Sistema:** Hard refresh. Névoa aumenta no meio da descida; crista à esquerda do eixo.

## [2026-09-09] — INFO ICE: Etapa 9 — penhasco principal (cliff ride)

- **O que foi alterado:** Blender — drop-off esquerdo (shelf X −48…−72, queda além −72, Y −40…−210); `COL_ZONE_CLIFF` com cercas madeira, A-nets, B-nets de retorno; empties `ZONE_CLIFF_IN/OUT/DROP`; reexport GLB. Código — sair da malha vira queda (sem undo/parede), exceto fim de pista lento; waypoint/mapa **Penhasco**.
- **Por que foi alterado:** `PLANO_ESCALA_E_NEVE` Etapa 9 — cliff ride legível tipo `gma-02`/`08`, madeira só no penhasco, retorno ao eixo.
- **Impacto no Sistema:** Hard refresh. Ir à esquerda no mid → penhasco; sair da prateleira = queda no vazio.

## [2026-09-09] — INFO ICE: Etapa 8 — pass de escala (prints + GLB)

- **O que foi alterado:** Prints EEVEE `docs/refs/snowboard/escala-pass/01–04` (cume, mid, íngreme, vila) + README; reexport `resort-map-root.glb`; script `scripts/pass-escala.mjs`; `window.__INFO_ICE_WARP` no `GameCanvas` (dev).
- **Por que foi alterado:** `PLANO_ESCALA_E_NEVE` Etapa 8 — fechar Bloco I com evidência visual antes de penhascos (Bloco II).
- **Impacto no Sistema:** Só docs/assets + sonda dev. Revisar prints e seguir Etapa 9 se aprovado.

## [2026-09-09] — INFO ICE: Etapa 7 — waypoints + mapa alinhados ao terreno

- **O que foi alterado:** `routeWaypoints.ts` — marcos `t` sincronizados com empties `ZONE_*` (Bowl, Face, Crista, Park, Bancada, Íngreme, Respiro, Base, Vila, Lago); `MAP_LABEL_IDS`. `ResortMap.tsx` — zonas SVG (ridge/park/steep/breath) + texto do lobby atualizado.
- **Por que foi alterado:** `PLANO_ESCALA_E_NEVE` Etapa 7 — HUD/lobby devem refletir a montanha pós-escala (1–6).
- **Impacto no Sistema:** Sem GLB. Hard refresh no lobby → Mapa e no HUD → Mapa.

## [2026-09-09] — INFO ICE: Etapa 6 — marcações no comprimento novo

- **O que foi alterado:** Blender — B-nets fill ao longo do run; A-nets extras no íngreme (bordas ±24); postes/placas laterais; poles com `matrix_world` sincronizado (estavam no origin); RouteSigns fora do eixo; eixo limpo; coleção `COL_ROUTE_SCALE_FILL`; reexport GLB.
- **Por que foi alterado:** `PLANO_ESCALA_E_NEVE` Etapa 6 — após alongar/alargar, o caminho por marcações precisa cobrir o deck novo sem sujar o meio.
- **Impacto no Sistema:** Hard refresh. Colisão soft/hard das nets/postes via `propColliders` como antes.

## [2026-09-09] — INFO ICE: Etapa 5 — silhueta de fundo + haze de vale

- **O que foi alterado:** Blender — 8 picos `FAR_Peak_*` (laterais, back, vale) em `COL_FAR_SILHOUETTE`; reexport GLB. Código — hint `FAR_Peak`; material mais claro sem sombra; fog Explorar `#c2d4e8` near 160 / far 980.
- **Por que foi alterado:** `PLANO_ESCALA_E_NEVE` Etapa 5 — overview tipo `gma-08` (massa distante + névoa), sem colisão.
- **Impacto no Sistema:** Hard refresh. Far peaks não entram em `propColliders` (só look).

## [2026-09-09] — INFO ICE: Etapa 4 — íngreme longo + platô de respiro

- **O que foi alterado:** Blender — rampa íngreme contínua Y −130→−255 (~125 m, drop/m≈0.22); platô de respiro −300→−360 antes da vila; empties `ZONE_STEEP_IN/OUT`, `ZONE_BREATHER`; reexport GLB. Código — waypoint **Respiro**; Íngreme em t≈0.62.
- **Por que foi alterado:** `PLANO_ESCALA_E_NEVE` Etapa 4 — sensação de queda real e alívio antes da cidadizinha.
- **Impacto no Sistema:** Hard refresh. HUD mostra marco Respiro após o íngreme.

## [2026-09-09] — INFO ICE: Etapa 3 — bowls e bancadas no deck

- **O que foi alterado:** Blender — 4 bowls laterais (prof. ~4–5 m) + 2 bancadas suaves tipo `gma-10` no `BLOCK_MountainDeck`; empties `ZONE_BOWL_0…3` / `ZONE_BENCH_0…1` em `COL_ZONE_BOWLS`; reexport GLB.
- **Por que foi alterado:** `PLANO_ESCALA_E_NEVE` Etapa 3 — silhueta que respira e linhas laterais sem entupir o eixo.
- **Impacto no Sistema:** Hard refresh. Raycast segue no deck único; sem mudança de scroll/constants.

## [2026-09-09] — INFO ICE: Etapa 2 — alargar a face ×1.25

- **O que foi alterado:** Blender — deck/peaks stretch X ×1.25 (span 190→237.5); peaks L/R mais afastados; props/empties laterais; reexport GLB. Código — `TRACK_HALF_WIDTH` 120→145; `PISTE_HALF_WIDTH` 22→28.
- **Por que foi alterado:** `PLANO_ESCALA_E_NEVE` Etapa 2 — face aberta tipo `gma-01`/`06`, não corredor.
- **Impacto no Sistema:** Hard refresh. Física permite mais lateral; eixo continua limpo (props só escalados do centro).

## [2026-09-09] — INFO ICE: Etapa 1 — alongar deck ×1.3 (escala downhill)

- **O que foi alterado:** Blender — `BLOCK_MountainDeck` + peaks stretch Y ×1.3 a partir do cume (Y 145); props/empties reposicionados; 2 platôs intermediários leves; reexport `resort-map-root.glb`. Código — `RUN_FINISH` 672→874; `RIDE_SPAWN` 181; `LIFT_DURATION` 14s; zona lift `−208`.
- **Por que foi alterado:** `PLANO_ESCALA_E_NEVE` Etapa 1 — descida mais longa sem open-world.
- **Impacto no Sistema:** Hard refresh (GLB maior ~4.4 MB). Waypoints por `t` relativos continuam válidos.

## [2026-09-09] — INFO ICE: Plano 22 etapas — escala, penhascos e neve viva

- **O que foi alterado:** Novo `docs/PLANO_ESCALA_E_NEVE.md` (22 etapas: alongar/alargar mapa, penhascos/crista/mata/park/vila, neve fofa, rastro, spray/deslocamento, árvore reage); links em `PLANO_MAPA.md` e `PLANO_EXPANSAO.md`.
- **Por que foi alterado:** Próximo ciclo pós A–E — aproximar refs GMA e aumentar tamanho, com feedback de neve pedido (rastro, neve que sai do chão, hit em árvore).
- **Impacto no Sistema:** Só documentação; execução começa na Etapa 1 (alongar deck).

## [2026-09-09] — INFO ICE: Polish E2 — grind jogável no park do mapa

- **O que foi alterado:** `lib/mapGrindRails.ts` (registro AABB de `RE_ParkBox_*` / `RE_ParkRail_*`); `ResortMapRoot` registra/limpa; `sampleGrindRail` usa o mapa quando `RESORT_MAP_GLB`; `propColliders` não trata box/rail como hard (libera o grind).
- **Por que foi alterado:** Critério E2 “box grindável” — o park visual já existia; faltava sample de trilho alinhado ao GLB (o procedural estava vazio em `DESCENT_ONLY`).
- **Impacto no Sistema:** No hub/park, aproximar box/rail com velocidade ≥ `GRIND_MIN_SPEED` entra em grind. Hard refresh se o GLB já estava em cache.

## [2026-09-09] — INFO ICE: Fase E5 — mapa da nossa descida (lobby + HUD)

- **O que foi alterado:** `ResortMap.tsx` redesenhado com `ROUTE_WAYPOINTS` (cume, park, crista, hub, lift, vila, lago); `LobbyScreen` aba Mapa no Explorar sem seletor de linha; `ExploreHUD` ganha botão/minimapa in-game; docs E5 marcados feitos.
- **Por que foi alterado:** Última entrega do `PLANO_EXPANSAO` Fase E — orientação espacial da *nossa* montanha (não o mapa genérico GMA antigo).
- **Impacto no Sistema:** Lobby → Mapa; in-run → botão Mapa. Só visual/orientação; sem score.

## [2026-09-09] — INFO ICE: Fase E — crista, park, lago e face alternativa

- **O que foi alterado:** Blender — `COL_ZONE_RIDGE` (redes A + cercas + zonas IN/OUT); `COL_ZONE_PARK` (2 boxes + rail + kicker no hub); `COL_ZONE_LAKE` (lâmina de gelo + floes na vila); `COL_ZONE_ALTFACE` (corredor B-net paralelo); reexport GLB. Código — waypoints Face aberta / Park / Crista / Lago; `propColliders` para Lake/Park/Ridge.
- **Por que foi alterado:** `PLANO_EXPANSAO` Fase E — ramificações laterais sem substituir a pista principal. Park grindável full fica para polish futuro (visual+colisão agora).
- **Impacto no Sistema:** Hard refresh + Explorar; HUD marca as novas zonas. Ciclo A–E do plano de expansão concluído.

## [2026-09-09] — INFO ICE: Fase D — NPCs esquiando + fila na vila

- **O que foi alterado:** `ExploreNpcs` + `config/exploreNpcs.ts` (6 riders em lanes ±2–6 m, recycle ahead/behind; 6 estáticos na base/lift); `lib/npcColliders.ts` + soft bump na física; montado no `GameCanvas` com `RESORT_MAP_GLB`; Blender `COL_NPC` (`NPC_Path_*`, `NPC_Stand_*`) + reexport GLB.
- **Por que foi alterado:** `PLANO_EXPANSAO` Fase D — pista viva sem lotar o eixo.
- **Impacto no Sistema:** Hard refresh + Explorar. Próximo: Fase E (cenários laterais).

## [2026-09-09] — INFO ICE: Fase C — teleférico jogável base → cume

- **O que foi alterado:** Blender — `COL_LIFT_LINE` (12 pylons + gondolas + cabos), empties `ZONE_LIFT_BOARD`/`ZONE_LIFT_TOP`; reexport GLB. Código — `config/liftStation.ts` (zona de embarque na lateral da vila); `LiftRide` usa `sampleGroundSurfaceY` + destino `RIDE_SPAWN_SCROLL`; montado no `GameCanvas`; `ExploreHUD` com **Pegar teleférico** / status “Subindo”; `LIFT_DURATION_SEC=11`; reset da física não roda ao desembarcar do lift.
- **Por que foi alterado:** `PLANO_EXPANSAO` Fase C — loop explorar (desce → sobe no teleférico).
- **Impacto no Sistema:** Hard refresh; desça até a cidadizinha, aproxime da direita (pylons) e toque em Pegar teleférico. Próximo: Fase D (NPCs).

## [2026-09-09] — INFO ICE: Fase B — cidadizinha + cabanas laterais

- **O que foi alterado:** Blender — `COL_TOWN` com rua em L no platô (`RT_Chalet*`/`RT_Lodge`/`RT_Ticket`/`RT_Bench*`/`RT_Kiosk`); `COL_MID_CABINS` com 5 `RM_Cabin_*` fora do corredor; materiais `Town_Wood` / `Town_SnowRoof`; snap no deck; reexport `resort-map-root.glb` + save `.blend`. Código — `propColliders` reconhece `RT_`/`RM_Cabin`/`Cabin`/`Kiosk`.
- **Por que foi alterado:** `PLANO_EXPANSAO` Fase B — pista desemboca numa vila legível.
- **Impacto no Sistema:** Hard refresh + Explorar até o fim. Próximo: Fase C (elevador jogável).

## [2026-09-09] — INFO ICE: Fase A — mapa alongado + elevações + platô da cidadizinha

- **O que foi alterado:** Blender `MapRoot_Resort.blend` — deck/peaks ×1.4 no downhill; bowls/lombadas no meio; trecho íngreme; platô quase plano no fim (`ZONE_TOWN`); nets coladas no solo; rastros refeitos; removido deck duplicado não-esticado; reexport `resort-map-root.glb`. Código — `RUN_FINISH_SCROLL` 480→672, `RIDE_SPAWN_SCROLL` 158, `RIDE_END` ajustado; waypoints com Íngreme + Cidadizinha.
- **Por que foi alterado:** Início do `PLANO_EXPANSAO` Fase A (fundação antes de casas/lift/NPCs).
- **Impacto no Sistema:** Hard refresh + Explorar. Próximo: Fase B (casas na vila).

## [2026-09-09] — INFO ICE: plano de expansão (pista → cidadizinha)

- **O que foi alterado:** Novo `docs` `src/features/snowboard-game/docs/PLANO_EXPANSAO.md` (fases A–E: relevo, vila, elevador, NPCs, cenários); link no `PLANO_MAPA.md`.
- **Por que foi alterado:** Alinhar próximo ciclo: casas, NPCs, lift de volta, mapa maior, elevações, cidadizinha no fim — com refs GMA/resort-pass.
- **Impacto no Sistema:** Só documentação; implementação começa na Fase A (Blender).

## [2026-09-09] — INFO ICE: limpa eixo da pista + rastros de prancha + placas laterais

- **O que foi alterado:** Blender — escondeu `RR_Pole*` do corredor; moveu `RR_Sign*` para fora das redes; gerou `RR_PisteTrack*` (5 faixas paralelas ao longo da rota); reexport `resort-map-root.glb` + save `.blend`. Runtime — waypoints/`RouteMarkers` com `x` lateral (±8/9), fora do meio.
- **Por que foi alterado:** Pedido — sem cones/placas no meio; placas nas laterais; visual de caminho já “usado” por várias pranchas.
- **Impacto no Sistema:** Hard refresh + Explorar.

## [2026-09-09] — INFO ICE: B/A-nets na pista + colisão de props + .blend salvo

- **O que foi alterado:**
  - Blender: cercas de madeira da rota → stash `COL_FENCE_CLIFF_STASH`; laterais com `RR_BNet*` (~2 m) e `RR_ANet*` (trechos externos); `RR_CliffFence*` nas laterais dos penhascos; limpeza de props no eixo da pista; salvo `MapRoot_Resort.blend` + reexport `resort-map-root.glb`.
  - Runtime: `lib/propColliders.ts` + registro em `ResortMapRoot`; física reage a hard/net (empurrão, freio, shake).
- **Por que foi alterado:** Refs de esqui — delimitar com redes (não cerca de madeira); madeira só em penhasco; colisão em casa/árvore/estrutura.
- **Impacto no Sistema:** Hard refresh + Explorar. Abrir o `.blend` no Blender daqui pra frente (não depende mais só do Temp).

## [2026-09-09] — INFO ICE: mapa completo Blender (`resort-map-root.glb`)

- **O que foi alterado:** `config/resortMap.ts` aponta para `resort-map-root.glb` (em vez do deck leve); `ResortMapRoot` mantém materiais originais dos props e só restila neve/picos; raycast continua exclusivo no `BLOCK_MountainDeck`; `PLANO_MAPA` atualizado.
- **Por que foi alterado:** Com o render corrigido, o root (~37 meshes / ~730 KB) é viável — lodge, lift, árvores, rota e hub voltam a aparecer.
- **Impacto no Sistema:** Hard refresh + Explorar. `GlacierDressing` continua off.

## [2026-09-08] — INFO ICE: fim da cena vazia — render manual, largada e limites do mapa

- **O que foi alterado:**
  - `GameCanvas` — novo `WorldRender` (`useFrame(..., 2)` chamando `gl.render`). A física usa `useFrame(..., 1)`; com renderPriority > 0 o R3F desliga o render automático e quem desenhava era o `EffectComposer` do `PostFX`, removido na refatoração → 0 draw calls.
  - `GameCanvas` — luz recalibrada (ambient 0.12 / hemi 0.28 / sol rasante 1.35), `toneMappingExposure 0.78`, fog 240→1400; `GltfErrorBoundary` também no mapa e no céu; sonda `window.__INFO_ICE_DBG()` só fora de produção.
  - `constants.ts` — `RIDE_SPAWN_SCROLL = 138` (cume tem platô plano até ~120, onde a gravidade não vence o arrasto), `RIDE_END_SCROLL = RUN_FINISH_SCROLL - 14`, `CAM_BEHIND_PHI_DEG` 45° → 26°.
  - `useSnowboardPhysics` — largada só depois de `isTerrainReady()`; clamp do scroll no fim da malha; se o raycast sai da malha, desfaz o passo em vez de despencar.
  - `ResortMapRoot` — deck com `flatShading` + cor por vértice (inclinação/altura); piso de espera centrado na largada.
  - `Player` — `ContactShadows` (do drei) trocado por disco com `fog={false}`: o fog tingia o plano da sombra e virava um retângulo claro na neve.
  - `terrainRaycast` — `isTerrainReady()` / `terrainMeshCount()`.
  - Novos: `scripts/dbg-snowboard.mjs` (teste automatizado em Chrome headless), `scripts/dbg-deck-line.mjs` (perfil de altura do deck), `src/app/dev-ice/page.tsx` (rota de teste, `null` em produção).
- **Por que foi alterado:** A tela azul com HUD vivo não era contexto perdido nem GLTF: a cena montava (20 meshes, câmera correta) mas `renderer.info.render.calls` era 0 — ninguém chamava `gl.render`. Achado com sonda de runtime + Chrome headless.
- **Impacto no Sistema:** Nada de produção novo (a rota `/dev-ice` e a sonda só existem em dev). Para rodar o teste: `npm run dev`, `npm i --no-save puppeteer-core`, `node scripts/dbg-snowboard.mjs` — screenshots e veredito em `.debug/` (git-ignored). Resultado: render, descida completa (scroll 138 → 548), avanço, remount após Sair, física finita, sem queda no vazio, sem erros de console.

## [2026-09-08] — INFO ICE: explorador limpo — mapa Blender + waypoints + céu HDRI

- **O que foi alterado:** `RESORT_MAP_GLB=true` (`resort-deck.glb`); `GameCanvas` mínimo (mapa/player/câmera/luz/céu); sem LobbyPreview3D no sandbox; `ExploreHUD` (Sair + próximo marco, sem pontos/km/meta); `routeWaypoints` + `RouteMarkers`; HDRI Poly Haven em `public/textures/sky/explore-sky.hdr` + `ExploreSky`; física sandbox sem score/challenge/freio de finish; removido PostFX no Play.
- **Por que foi alterado:** Refatoração — tela não renderizava com legado dual-Canvas + HUD + mapa desligado; jogo limpo só para explorar o mapa.
- **Impacto no Sistema:** Hard refresh `/jogo/snowboard` → TOQUE PARA EXPLORAR. FreerideHUD legado permanece no repo mas não monta.

## [2026-09-08] — INFO ICE: checklist tela branca (GLTF/câmera/luz/loop)

- **O que foi alterado:** Removida instrumentação de debug; `GltfErrorBoundary` em Player/WorldEntities (falha GLTF não mata a pista); confirmado `far=3000` + `CAM_FAR`, luzes ambient/hemi/dir já presentes; mantido fix `isContextLost` no contexto WebGL.
- **Por que foi alterado:** Checklist clássico Three.js — no nosso caso o crash era no `onCreated` (equiv. item 4); itens 2–3 já ok; item 1 reforçado com boundary.
- **Impacto no Sistema:** Hard refresh + Play em `/jogo/snowboard`.

## [2026-09-08] — INFO ICE: fix crash onCreated (tela branca)

- **O que foi alterado:** `GameCanvas.onCreated` — não chama mais `gl.isContextLost()` no Renderer (não existe no Three atual; usa `getContext().isContextLost()`); `LobbyPreview3D` só `dispose()` sem forçar `WEBGL_lose_context` (driver não suporte).
- **Por que foi alterado:** Runtime: `Uncaught TypeError: gl.isContextLost is not a function` abortava o setup do Canvas → tela só clear-color.
- **Impacto no Sistema:** Hard refresh em `/jogo/snowboard` e Play de novo.

## [2026-09-07] — INFO ICE: fix tela branca — dual WebGL Context Lost

- **O que foi alterado:** `SnowboardGame` atrasa `GameCanvas` ~180ms após Play (lobby Canvas some primeiro); `LobbyPreview3D` dá `dispose` + `loseContext` no unmount; `preload.ts` só loadout (não catálogo inteiro) + `clearSnowboardGltfCache` após contextlost; `GameCanvas` remount com limpeza de cache e dpr/antialias leves; removidos preloads de módulo em `SnowboardBoard`.
- **Por que foi alterado:** Causa real da tela azul/branca com HUD/km/h vivos: `THREE.WebGLRenderer: Context Lost` ao montar o Canvas do jogo no mesmo commit em que o LobbyPreview ainda existia (2 contextos). Render para; `useFrame`/física seguem.
- **Impacto no Sistema:** Hard refresh em `/jogo/snowboard`. Flags `RESORT_MAP_GLB`/`GLACIER_DRESSING` continuam `false` (pista procedural).

## [2026-09-07] — INFO ICE: varredura — Context Lost (não era falta de export GLB)

- **O que foi alterado:** Diagnóstico: `WebGL Context Lost` + `Textures/colormap.png` faltando em boards; preloads em massa (GlacierDressing/Kenney); 2 Canvas no lobby (preview+loja). Fixes: `RESORT_MAP_GLB=false` + `GLACIER_DRESSING=false` (pista procedural estável); remount Canvas em contextlost; 1 canvas no lobby; colormap copiado; preloads agressivos removidos; Suspense no dressing; guard NaN na câmera.
- **Por que foi alterado:** Tela azul com HUD/km/h vivos = GPU morta, não “mapa não exportado”. Bug anterior ao MapRoot completo.
- **Impacto no Sistema:** Jogo deve renderizar neve procedural de novo. Mapa Blender (`resort-deck.glb`) reativa depois com `RESORT_MAP_GLB=true` (sem exportar o mapa inteiro).

## [2026-09-07] — INFO ICE: fix Context Lost — mapa leve (só deck)

- **O que foi alterado:** Causa: `WebGL Context Lost` ao carregar `resort-map-root.glb` (~1100 meshes). Novo `resort-deck.glb` (deck+3 peaks); `ResortMapRoot` usa materiais simples sem texturas.
- **Por que foi alterado:** Tela azul clara = clear color com GPU morta; física seguia no CPU (km/h).
- **Impacto no Sistema:** Props (cercas/hub) ficam para uma 2ª camada depois. Hard refresh.

## [2026-09-07] — INFO ICE: tela azul — Canvas fullscreen + mapa sem suspender cena

- **O que foi alterado:** `GameCanvas` `absolute inset-0` + clearColor opaco; `ResortMapRoot` Suspense próprio + fallback plano; esconde meshes não essenciais (~1k draws); luz fill; Player em Suspense separado.
- **Por que foi alterado:** HUD rodava sobre `bg-slate-950` — cena 3D não aparecia (suspend/GLB pesado / canvas sem fill).
- **Impacto no Sistema:** Recarregar hard a página do snowboard.

## [2026-09-07] — INFO ICE: fix tela azul do mapa resort

- **O que foi alterado:** `ResortMapRoot` — calibração por AABB sem `scale.z` negativo (rotY π); `terrainRaycast` origem/far maiores + `updateMatrixWorld` antes do hit.
- **Por que foi alterado:** Tela só azul escuro — mapa/personagem fora da visão / raycast quebrado pelo scale negativo.
- **Impacto no Sistema:** Recarregar `/jogo/snowboard` após o hot-reload.

## [2026-09-07] — INFO ICE: MapRoot_Resort no jogo (esticado)

- **O que foi alterado:** Export `public/models/environment/glacier/resort-map-root.glb`; flag `RESORT_MAP_GLB`; `ResortMapRoot.tsx` + `config/resortMap.ts`; `ProceduralSlope` troca chunks/dressing pelo GLB; `terrainRaycast` devolve normal; física usa normal do deck; preload/céu alpine.
- **Por que foi alterado:** Trocar o mapa procedural pelo mapa Blender, esticado START→FINISH (~480 / span 310).
- **Impacto no Sistema:** Superfície jogável = mesh Blender. Desligar: `RESORT_MAP_GLB = false` em `constants.ts`.

## [2026-09-07] — INFO ICE mapa: etapa 12 pass + export GLBs

- **O que foi alterado:** Pass visual (snap Z hub/base); 5 prints em `docs/refs/snowboard/resort-pass/`; export GLB dos masters (shelter, rack, flags, snowcat, chalet, ticket, bench, lodge, pylon, gondola, route-sign, peaks) + refresh cercas/postes/rede em `public/models/environment/glacier/`. `PLANO_MAPA.md` — 12/12.
- **Por que foi alterado:** Fechar o ciclo Blender-first do mapa resort (prints + kit reutilizável).
- **Impacto no Sistema:** Assets novos no `public/`; jogo ainda não wired. Próximo (quando quiser): integrar kit no runtime.

## [2026-09-07] — INFO ICE mapa: etapas 10–11 hub/base + atmosfera

- **O que foi alterado:** Blender `COL_RESORT_HUB` (chalés, ticket, benches, flags em Z7) + `COL_RESORT_BASE` (lodge, ticket, racks, snowcat, 4 pylons + cabos + gondolas em Z8) + `COL_RESORT_ATMO` (sun key, fill sky, rim, world azul-haze). Docs: progresso 10–11.
- **Por que foi alterado:** Seguir o plano — crescer áreas de hub e base após o cume; atmosfera de resort.
- **Impacto no Sistema:** Só Blender/docs. Próximo: etapa 12 pass visual + export GLBs.

## [2026-09-07] — INFO ICE mapa: cercas da rota realinhadas à tangente

- **O que foi alterado:** Blender `COL_RESORT_ROUTE` — cercas/redes reconstruídas em duas bordas paralelas (L/R, half≈5m) ao longo da polilinha dos postes: yaw = tangente do caminho, espaçamento contínuo (~3.2m); redes nos trechos íngremes.
- **Por que foi alterado:** Feedback: caminho trilhado, mas várias cercas estavam de lado / abertas em vez de retas formando o corredor.
- **Impacto no Sistema:** Só Blender. Sem mudança de código do jogo.

## [2026-09-07] — INFO ICE mapa: etapa 9 marcos de cume

- **O que foi alterado:** Blender `COL_RESORT_SUMMIT` — masters low-poly (shelter, ski rack, flags R/B, snowcat) + placements no hub alto ao lado do início da rota (`RS_*`); seed de rack em `Z1_Cume`. Docs: progresso etapa 9.
- **Por que foi alterado:** Próxima etapa do plano — marcar o cume como área, mantendo face aberta e caminho por marcações.
- **Impacto no Sistema:** Só Blender/docs. Próximo: etapa 10 hub + base.

## [2026-09-07] — INFO ICE mapa: lógica gravada + etapa 8 marcações de rota

- **O que foi alterado:** `PLANO_MAPA.md` / `REF_*` — lógica permanente (crescer áreas, alto→baixo, íngreme/suave, caminho=marcações); Blender `COL_RESORT_ROUTE` (~138): postes, cercas, redes (trechos íngremes), placas ao longo da polilinha cume→base.
- **Por que foi alterado:** Confirmar entendimento + executar etapa 8.
- **Impacto no Sistema:** Só Blender/docs. Próximo: etapa 9 marcos de cume.

## [2026-09-07] — INFO ICE mapa: face aberta (anti-vale) + escala ↑

- **O que foi alterado:** Deck rebuild **sem corredor** (removido `PisteRibbon`); mapa maior (~190×310); zonas/laterais/gelo **espalhados**; scatter no campo aberto; princípio no `PLANO_MAPA.md`: caminho = marcações (etapa 8), não forma de vale.
- **Por que foi alterado:** Feedback — assets amontoados + estrutura ainda “vale”; refs GMA usam marcações para definir rota.
- **Impacto no Sistema:** Só Blender. Próximo: etapa 8 (cercas/postes/redes como path).

## [2026-09-07] — INFO ICE mapa: etapa 7 acento gelo (Blender)

- **O que foi alterado:** `COL_RESORT_ICE` — ice walls/floes densos à direita no cânion + icicle clusters; shelf existente mantida; `PLANO_MAPA.md`.
- **Por que foi alterado:** Etapa 7 do recomeço (bioma gelo / opção A).
- **Impacto no Sistema:** Só Blender. Próximo: etapa 8 bordas (cerca/rede/postes só na beira).

## [2026-09-07] — INFO ICE mapa: etapa 6 laterais natureza (Blender)

- **O que foi alterado:** Coleção `COL_RESORT_LATERALS` no `MapRoot_Resort` — ~172 instâncias linkadas (pines Z2/Z3/Z6, cliffs Z4, rocks/mounds/bushes); regra |x|≥14 (fora da pista); `PLANO_MAPA.md`.
- **Por que foi alterado:** Etapa 6 do recomeço — densificar laterais sem props no centro.
- **Impacto no Sistema:** Só Blender. Próximo: etapa 7 acento gelo.

## [2026-09-07] — INFO ICE mapa: etapa 5 relevo fino (Blender)

- **O que foi alterado:** Rebuild `BLOCK_MountainDeck` / `BLOCK_PisteRibbon` — platô Z1, mounds na face, cânion mais fundo + crista, terraço Z5, queda Z8; resolução ↑; `BLOCK_IceShelf_R` alinhado; `PLANO_MAPA.md`.
- **Por que foi alterado:** Próxima etapa do recomeço resort (só Blender).
- **Impacto no Sistema:** Só cena Blender. Próximo: etapa 6 laterais natureza (clusters pine/cliffs/bushes fora do centro).

## [2026-09-07] — INFO ICE mapa: etapas 2–4 (silhueta + pista + zonas)

- **O que foi alterado:** Blender `MapRoot_Resort` — `BLOCK_MountainDeck` (heightfield com pinch de cânion / face aberta / base larga), peaks, `BLOCK_PisteRibbon`, gelo R no chute, markers `VOL_Z*` nos ombros; progresso em `PLANO_MAPA.md`.
- **Por que foi alterado:** Executar etapas do recomeço (só Blender).
- **Impacto no Sistema:** Só cena Blender; jogo intacto. Próximo: etapa 5 relevo fino.

## [2026-09-07] — INFO ICE mapa: RECOMEÇO resort (12 etapas)

- **O que foi alterado:** Abordagem nova em `PLANO_MAPA.md` — **12 etapas** Blender (não vale endless); `MapRoot_Resort` no Blender (Z1–Z8, pista central vazia, ombros, masses); vale antigo oculto; kits reaproveitáveis depois.
- **Por que foi alterado:** Vale endless não chega no nível das refs GMA; usuário pediu recomeçar.
- **Impacto no Sistema:** Só Blender + docs; jogo não integrado a este root ainda.

## [2026-09-07] — INFO ICE mapa: foco só Blender (parar integração jogo)

- **O que foi alterado:** `PLANO_MAPA.md` realinhado — sem wiring no jogo até o vale composto no Blender; regra “nada no centro da pista”; próximos = Blockout-A → Bordas-B.
- **Por que foi alterado:** Cerca apareceu no meio da pista por layout precoce no dressing; usuário pediu foco só mapa visual/estrutural.
- **Impacto no Sistema:** Documentação; nenhuma nova implementação no runtime nesta decisão.

## [2026-09-07] — INFO ICE mapa M1: kits de borda (Blender → jogo)

- **O que foi alterado:** Blender `KIT_Borders` — `fence-wood-a/b`, `pole-orange/blue`, `safety-net`, `bush-a/b/c` exportados em `public/models/environment/glacier/`; `GLACIER_KIT` + `GlacierDressing` (Z1/Z2/Z3/Z6); progresso em `PLANO_MAPA.md`.
- **Por que foi alterado:** Executar fases do mapa (só mapa) — bordas como nas refs GMA.
- **Impacto no Sistema:** Mais props na descida; preload automático via `GLACIER_KIT`. Próximo: M2 densificar ou M4 cume.

## [2026-09-07] — INFO ICE: plano só-mapa (até ~1000 etapas)

- **O que foi alterado:** `docs/PLANO_MAPA.md` (fases M0–M11, ~240 etapas + microciclos até ~1000); `REF_MOVIMENTO_E_MAPA.md` e `PLANO_NIVEL_GMA.md` realinhados — jogo adiado.
- **Por que foi alterado:** Foco exclusivo na criação do mapa (Blender + composição + relevo visual) até nível das refs GMA.
- **Impacto no Sistema:** Só documentação; próxima execução = M1 kits de borda no Blender.

## [2026-09-07] — INFO ICE: Onda 1+2 (relevo + clusters laterais)

- **O que foi alterado:** `heightmap.ts` (mounds na face, platô/terraço/queda, cânion mais fundo, mesh 2 octaves); `HEIGHT_AMP` 5.4; `GlacierDressing.tsx` em clusters por bioma do storyboard; mesh `ProceduralSlope` um pouco mais denso em DESCENT_ONLY; progresso em `PLANO_NIVEL_GMA.md`.
- **Por que foi alterado:** Executar primeiras ondas do plano nível GMA — chão legível + laterais densas.
- **Impacto no Sistema:** Descida deve parecer menos “plana/vazia”; custo leve de mesh/props. Playtest em `/jogo/snowboard`.

## [2026-09-07] — INFO ICE: plano nível GMA + refs de descida ordenadas

- **O que foi alterado:** `docs/PLANO_NIVEL_GMA.md` (~100 marcos / ondas até ~500–1000 micro-tarefas); `docs/REF_MOVIMENTO_E_MAPA.md` atualizado com storyboard da sequência WhatsApp 18.58.32→45.
- **Por que foi alterado:** Guardar a descida em ordem como referência gold e traçar estratégia até qualidade perto do GMA, sem implementar features agora.
- **Impacto no Sistema:** Só documentação; próxima execução sugerida = Onda 1+2 (relevo + clusters).

## [2026-09-07] — INFO ICE: âncora de refs movimento + mapa

- **O que foi alterado:** `src/features/snowboard-game/docs/REF_MOVIMENTO_E_MAPA.md` (GIFs de movimento + zonas do mapa GMA; sem código de gameplay).
- **Por que foi alterado:** Guardar intenção de carve/fluxo/câmera e continuidade das refs de mapa antes de mexer no cenário.
- **Impacto no Sistema:** Documentação só; nenhuma mudança de runtime.

## [2026-09-07] — INFO ICE: avalanche jogável (efeito + perigo)

- **O que foi alterado:** `lib/avalanche.ts` (2 zonas na descida); `AvalancheHazard.tsx` (aviso → slide VFX → hit/escape); `hazardBanner` no HUD; `shakeBoost` na física/câmera; ligado em `GameCanvas` com `GLACIER_DRESSING`.
- **Por que foi alterado:** Etapa final do plano Glacier — avalanche como feature, não só décor.
- **Impacto no Sistema:** Dois eventos por corrida; desvie para o lado oposto à parede de origem para escapar. Desliga com `GLACIER_DRESSING=false`.

## [2026-09-07] — INFO ICE: etapa atmosfera Glacier (céu/névoa/sol frio)

- **O que foi alterado:** `GLACIER_LIGHTING` + `ACTIVE_LIGHTING` quando `GLACIER_DRESSING`; fog mais limpa perto / haze longe; `GlacierSky` (gradiente + nuvens finas); sol mais alto/frio em `MountainSun`; hemi/ambient em `GameCanvas`; névoa do vale azul-fria em `AtmosphereFX`.
- **Por que foi alterado:** Etapa 10 do plano — mood das refs (céu azul vivo, sombra fria).
- **Impacto no Sistema:** Corrida com look mais “Pure Nature”; desliga com `GLACIER_DRESSING=false`.

## [2026-09-07] — INFO ICE: etapa 9 — descida/morros mais fortes (heightmap)

- **O que foi alterado:** `mountainGrade` com queda ~−295 + bancadas/morros; `rollingHillDelta`/`moundField` mais vivos; `HEIGHT_AMP` 4.6; `FALL_LINE_GRAVITY` 30; prateleira de largada mais curta.
- **Por que foi alterado:** Próxima etapa do plano — sensação de montanha descendo (não pista plana).
- **Impacto no Sistema:** Freeride mais ondulado e aceleração na face; testar em `/jogo/snowboard`. Avalanche ainda não.

## [2026-09-07] — INFO ICE mapa: neve entre montanhas + rota de pista

- **O que foi alterado:** Blender — `SnowFill_*`, `SnowSaddle_*`, `SnowRoute_Piste` + bermas; materiais neve mais ricos. Jogo — `sideMassif`/vale reforçados em `heightmap.ts`; cores de rota no `ProceduralSlope` (lite).
- **Por que foi alterado:** Laterais vazias entre picos e pista “padrão” demais; usuário pediu neve no vão e rota mais clara.
- **Impacto no Sistema:** Corrida com flancos mais nevados e linha central legível; avalanche ainda fora do escopo.

## [2026-09-07] — INFO ICE mapa: picos, pedras, densidade e atmosfera (Blender→jogo)

- **O que foi alterado:** No Blender — `PeakMod`, `RockMod`, `MoundMod`, mais árvores/gelo, céu azul + volume haze; export `peak/rock/mound` GLBs; `GlacierDressing` + `GLACIER_KIT` atualizados.
- **Por que foi alterado:** Continuar etapas do mapa (ainda faltava horizonte, props e densidade das refs).
- **Impacto no Sistema:** Corrida com mais décor nas laterais/fundo; solo jogável ainda procedural.

## [2026-09-07] — INFO ICE: integrar kits Glacier no freeride

- **O que foi alterado:** Export GLBs em `public/models/environment/glacier/`; `GLACIER_KIT` + flag `GLACIER_DRESSING`; componente `GlacierDressing.tsx` ligado em `ProceduralSlope` (mesmo com `DESCENT_ONLY`).
- **Por que foi alterado:** Etapa 4 do plano — cenário Blender nas laterais sem religar o décor pesado antigo.
- **Impacto no Sistema:** Pinheiros/penhascos/gelo aparecem na corrida; gelo só à direita (opção A). Queda/avalanche = etapa futura na heightmap/física.

## [2026-09-07] — INFO ICE mapa: penhascos + gelo turquesa (Blender)

- **O que foi alterado:** `CliffMod_A/B` + 8 instâncias nas laterais; `IceMod_Wall/Floe` + paredes/floes/água à direita (só cenário, opção A).
- **Por que foi alterado:** Etapas 2 e 3 do plano Glacier Mountains.
- **Impacto no Sistema:** Ainda Blender-only; próxima = export GLB + integrar no INFO ICE.

## [2026-09-07] — INFO ICE mapa: kit pinheiros com neve (Blender)

- **O que foi alterado:** Collection `SCENERY_TREES` — protótipos `Pine_Tall/Med/Short` + 30 instâncias em clusters nos `ZONE_Trees_*` (laterais da pista).
- **Por que foi alterado:** Etapa 1 do plano Glacier Mountains (vegetação estilizada das refs).
- **Impacto no Sistema:** Ainda só no Blender; export GLB + integração no jogo nas próximas etapas.

## [2026-09-07] — INFO ICE: plano mapa Glacier + blockout Blender (opção A)

- **O que foi alterado:** Decisão gelo turquesa = só cenário (A); cena Blender limpa; blockout `MapRoot_GlacierValley` com collections PLAYABLE / CLIFFS / ICE / PEAKS / ATMOSPHERE.
- **Por que foi alterado:** Iniciar estruturação do mapa por etapas alinhada às refs Glacier Mountains.
- **Impacto no Sistema:** Ainda só no Blender (não integrado ao Three.js); próxima etapa = kit de pinheiros.

## [2026-09-07] — Cursor: MCP Blender configurado no projeto

- **O que foi alterado:** `uv` instalado em `C:\Users\leandro\.local\bin`; servidor `blender` adicionado em `.cursor/mcp.json` (mantém `supabase-infoplay`).
- **Por que foi alterado:** Permitir criação/edição no Blender via Agent do Cursor (BlenderMCP).
- **Impacto no Sistema:** No Blender, Start MCP Server (painel N); no Cursor, recarregar MCP. Blender precisa estar aberto e conectado.

## [2026-09-01] — INFO ICE: fix tela azul (BOARD_DECK_Y no Player)

- **O que foi alterado:** Restaurado import de `BOARD_DECK_Y` em `Player.tsx` (quebrado ao adicionar lean procedural).
- **Por que foi alterado:** `ReferenceError` derrubava o Canvas R3F — só aparecia o fundo azul, sem montanha/personagem.
- **Impacto no Sistema:** Lobby e corrida voltam a renderizar o 3D; recarregar a página se o HMR ficou em cache quebrado.

# 📜 HISTÓRICO DE ATUALIZAÇÕES — INFOPLAY

Este arquivo registra cronologicamente todas as alterações estruturais, correções de bugs, adições de conteúdo e refatorações do sistema, servindo como memória técnica do projeto.

---

# 📜 HISTÓRICO DE ATUALIZAÇÕES — INFOPLAY

Este arquivo registra cronologicamente todas as alterações estruturais, correções de bugs, adições de conteúdo e refatorações do sistema, servindo como memória técnica do projeto.

---

## [2026-09-01] — Área Diversão: correção de links quebrados (404)

- **O que foi alterado:** URLs atualizadas em `arcade-catalog.ts` — Crossy Road, Stickman Hook, Drive Mad, Temple Run 2, Tetris, gamedistribution (×5), Slope `/en/`; jogos só no Poki passam a **Abrir** (nova aba) em vez de iframe.
- **Por que foi alterado:** Vários `.embed` e IDs GameDistribution retornavam 404 ou página vazia.
- **Impacto no Sistema:** 24 jogos com destino válido; Poki/itch abrem em nova aba; embed mantido só onde o host permite iframe.

## [2026-09-01] — INFO ICE: fix PBR deck visível + pés no deck

- **O que foi alterado:** Orientação manual da `base-basic-pbr.glb` (deitada no chão); pés voltam via `deckY` no personagem (revert do `bodyRef` elevado); botão **Prancha** abre a loja; thumb 🧊 na **Pro PBR Deck**.
- **Por que foi alterado:** Prancha PBR invisível (modelo em pé) e personagem flutuando após refactor de posição.
- **Impacto no Sistema:** Loja → aba Pranchas → 1º card **Pro PBR Deck**; preview com pés colados ao deck.

## [2026-09-01] — INFO ICE: prancha PBR + lobby esqui no gelo

- **O que foi alterado:** `public/models/boards/base-basic-pbr.glb`; entrada `base-pbr-pro` em `assets.ts` (`preservePbr`); `Player.tsx` — rider em `riderDeckY` colado ao deck, lobby `ride` (sem rotação); `SnowboardCharacter` clip `ride`; pista de gelo em `LobbyPreview3D`.
- **Por que foi alterado:** Importar prancha Meshy PBR; personagem flutuando; substituir giro idle por esqui procedural/com clip Run no gelo.
- **Impacto no Sistema:** Nova prancha na loja; preview mostra carve + deslize; materiais PBR preservados (sem tint).

## [2026-09-01] — INFO ICE: carve procedural (roll Z até 25°)

- **O que foi alterado:** `BOARD_LEAN_MAX` / `BOARD_LEAN_SPEED` em `constants.ts`; `Player.tsx` aplica `rotation.z` no container prancha+rider via lerp (`applyBoardLean`), driven por `steer` (input) ou `lean` (física); corpo reduz roll duplicado no chão.
- **Por que foi alterado:** Inclinação visual fraca (~6°) — personagens só com Idle precisam inclinar proceduralmente ao virar, sem animação extra.
- **Impacto no Sistema:** Carve visível ao pressionar ←/→ ou em curva; preview da loja também inclina suavemente.

## [2026-09-01] — INFO ICE: raycast na neve (anti-afundar)

- **O que foi alterado:** `lib/terrainRaycast.ts` (Raycaster vertical nos chunks de `ProceduralSlope`); `useSnowboardPhysics` usa `sampleGroundSurfaceY` + `TERRAIN_SURFACE_CLEARANCE` (0.05); chunks registram mesh para colisão; física roda após o terreno (`useFrame` priority 1).
- **Por que foi alterado:** Personagem/prancha afundavam porque a altura analítica (`sampleHeightFast`) não batia com o mesh visual da neve.
- **Impacto no Sistema:** Prancha flutua no topo real do terreno; fallback analítico `sampleHeightMesh` se raycast falhar (largada / chunk ainda não pronto).

## [2026-09-01] — INFO ICE: personagem filho da prancha (alinhamento deck)

- **O que foi alterado:** `Player.tsx` — rider dentro de `boardRef` (filho da prancha); `SnowboardBoard` expõe `onDeckReady(deckY)`; `SnowboardCharacter` usa `deckY` dinâmico em vez de só `BOARD_DECK_Y` fixo; intro esconde só o mesh da prancha (`boardVisualRef`), não o personagem.
- **Por que foi alterado:** Pés devem acompanhar inclinação/rotação do deck; offset Y calculado pelo topo real do bounding box da prancha.
- **Impacto no Sistema:** Melhor colagem pés↔prancha em carve/edge; troca de prancha recalcula altura automaticamente.

## [2026-09-01] — Área Diversão: capas dos jogos sem logo

- **O que foi alterado:** `thumbUrl` adicionado aos 15 jogos que usavam só inicial colorida em `arcade-catalog.ts`; helper `POKI_CDN_LOGO`; domínios `www.datocms-assets.com` e `golddigger.frvr.com` em `next.config.ts`.
- **Por que foi alterado:** Pedido para completar logos/capas faltantes na grade da Área Diversão.
- **Impacto no Sistema:** Todos os 24 jogos do catálogo arcade exibem imagem de capa; Tetris usa arte oficial (tetris.com); demais via CDN Poki.

## [2026-09-01] — INFO ICE: personagem Personagem Marrom (GLB importado)

- **O que foi alterado:** `public/models/characters/personagem-marrom.glb`; entrada em `CHARACTERS` + miniatura na loja (`CharacterSelectScreen`).
- **Por que foi alterado:** Pedido de adicionar o modelo `personagem marrom 1.glb` ao jogo.
- **Impacto no Sistema:** Mesh rígido (sem ossos/animações do GLB) — usa pose procedural como o Pingüim; intro da loja é rotação, não clips.

## [2026-08-29] — INFO ICE: corrida do lobby na direção certa (não de costas)

- **O que foi alterado:** `WALK_FACE_Y` em `Player.tsx` — de `π+π/2` para `π−π/2` (personagem olha pra −X, sentido da corrida +X→centro).
- **Por que foi alterado:** Boneco Teste (e outros com intro) corriam de costas na entrada do lobby.
- **Impacto no Sistema:** Só orientação visual da intro na loja.

## [2026-08-29] — INFO ICE: lobby intro do Boneco Teste via useAnimations

- **O que foi alterado:** `SnowboardCharacter` usa `useAnimations` (drei) no esqueleto clonado; removido Idle forçado que cancelava a intro; Player já pede `walk`/`run` no 1º frame da seleção.
- **Por que foi alterado:** Itens do GLB ocultavam ok, mas a entrada no lobby não animava — binding manual do mixer + Idle forçado.
- **Impacto no Sistema:** Intro Run → Idle → Wave do Boneco Teste (e outros com clips) no lobby.

## [2026-08-29] — INFO ICE: Boneco Teste — animações + camo mais clara

- **O que foi alterado:** Clips com nome exato (`CharacterArmature|Idle/Run/Walk/Wave`); Idle arranca ao montar; `SkinnedMesh.frustumCulled=false`; remount por `key`; camuflagem regenerada bem mais clara + emissive; luz do lobby um pouco mais forte.
- **Por que foi alterado:** Personagem escuro demais e animações do esqueleto não apareciam na prática.
- **Impacto no Sistema:** Só Boneco Teste / lobby 3D.

## [2026-08-29] — INFO ICE: Boneco Teste — intro Run + camo exército

- **O que foi alterado:** Textura `army-camo.png`; `CharacterAsset.skinTexture` / `introRun`; Boneco Teste com camuflagem militar; intro da loja chega com clip **Run** + Wave; armas do GLB ocultas; bones Quaternius (Shoulder/Abdomen/Torso) ajustados.
- **Por que foi alterado:** Pedido de animação de chegada e textura de exército no personagem teste (esqueleto).
- **Impacto no Sistema:** Só visual/animação do Boneco Teste no lobby e corrida (`clipGameplay`).

## [2026-08-28] — Arena Diversão: +15 jogos embed (coleção web)

- **O que foi alterado:** `arcade-catalog.ts` — 15 jogos novos (Drive Mad, Venge.io, Rodeo Stampede, Vectaria, Monkey Mart, Gold Digger, Soccer Skills, Master Chess, Brain Test, Crossy Road, Narrow.one, Tetris, Level Devil, WBWWB, Who Is); Subway/Temple/Moto/Stickman/Smash migrados para URLs embed; `ArcadeThumb` com fallback sem capa.
- **Por que foi alterado:** Pedido de incluir coleção HTML embed; ignorar duplicatas já no catálogo.
- **Impacto no Sistema:** `/pratica/diversao` com 24 jogos; Slope/2048/Basketball ainda Poki externo.

## [2026-08-28] — Arena Diversão: DeadRise.io (embed no app)

- **O que foi alterado:** `arcade-catalog.ts` — DeadRise.io em 1º lugar com `embed: true`; `ArenaDiversaoSection` — player iframe fullscreen para embeds; Poki continua nova aba; `img.poki-cdn.com` em `next.config.ts`.
- **Por que foi alterado:** Pedido de adicionar DeadRise.io no topo, rodando dentro do InfoPlay.
- **Impacto no Sistema:** Só `/pratica/diversao`; depende de deadrise.io permitir iframe.

## [2026-08-28] — Fix build: AprenderBackLink em ClanLockedNotice

- **O que foi alterado:** `ClanLockedNotice.tsx` — `fallbackHref` → `href`; `PainelAreasPanel.tsx` — `resolveAreaModo` para `modo_liberacao` opcional.
- **Por que foi alterado:** TypeScript falhava no deploy Vercel.
- **Impacto no Sistema:** Só correção de tipos; build passa.

## [2026-08-28] — Arena Diversão: abrir jogo direto em nova aba

- **O que foi alterado:** `ArenaDiversaoSection` — removido modal de confirmação; cards viram links `target="_blank"` para a Poki; removido `arcadeHeroThumb`.
- **Por que foi alterado:** Pedido de ir direto ao jogo sem página intermediária.
- **Impacto no Sistema:** Só UX em `/pratica/diversao`.

## [2026-08-28] — Arena: Área Diversão como card + página

- **O que foi alterado:** Hub mostra só `ArenaDiversaoCard` (estilo Competição/Duelo); grade de jogos em `/pratica/diversao` (`ArenaDiversaoSection`).
- **Por que foi alterado:** Pedido de botão retangular igual aos outros modos, abrindo página dedicada.
- **Impacto no Sistema:** Nova rota `/pratica/diversao`; catálogo inalterado.

## [2026-08-28] — Arena Diversão: capas Poki + UI limpa

- **O que foi alterado:** `arcade-catalog.ts` — `thumbUrl` oficiais (CDN Poki); cards e tela de lançamento com capas reais; removido aviso técnico sobre iframe; `img.poki.com` em `next.config.ts`.
- **Por que foi alterado:** Pedido de ícones/logos reais e tela sem texto explicativo.
- **Impacto no Sistema:** Só UI `/pratica/diversao`; imagens hotlink Poki.

## [2026-08-28] — Arena Diversão: Ir para jogo (sem iframe Poki)

- **O que foi alterado:** `ArenaDiversaoSection` — remove iframe (Poki bloqueia → tela preta no mobile); botão central **Ir para jogo** abre no navegador; texto explicativo mobile-first.
- **Por que foi alterado:** Jogos Poki não funcionam embutidos; no celular precisa abrir aba externa.
- **Impacto no Sistema:** Só UI `/pratica/diversao`.

## [2026-08-28] — INFO ICE: personagem Boneco Teste (GLB rigged + clips)

- **O que foi alterado:** `public/models/characters/boneco-teste.glb` (Quaternius/Mixamo); entrada em `CHARACTERS` com `clipGameplay`; intro loja Walk/Wave; corrida usa Idle/Run/Jump do GLB; miniatura na loja.
- **Por que foi alterado:** Modelo de teste com esqueleto editável e animações embutidas.
- **Impacto no Sistema:** Só loadout INFO ICE; arquivo ~1 MB em `public/models/characters/`.

## [2026-08-28] — Arena: Área Diversão (arcade online)

- **O que foi alterado:** Seção abaixo do INFO ICE em `ArenaHub` — grade de jogos (`arcade-catalog.ts`) + player fullscreen com iframe (`ArenaDiversaoSection`); docs em `INFO_ARCH.md`.
- **Por que foi alterado:** Cantinho de jogos online para o intervalo dos alunos.
- **Impacto no Sistema:** Só UI na Arena; embeds externos (Poki). Sem XP/PA. Se o portal bloquear iframe, usar **Nova aba**.

## [2026-08-28] — INFO ICE: fix import skeletonClone (Three.js)

- **O que foi alterado:** `SnowboardCharacter` importa `{ clone as skeletonClone }` de `SkeletonUtils.js` (API atual do Three; não há export `SkeletonUtils`).
- **Por que foi alterado:** Build Turbopack falhava: `Export SkeletonUtils doesn't exist`.
- **Impacto no Sistema:** Só corrige o build do snowboard.

## [2026-08-28] — INFO ICE: intro Walk/Wave nos chars com armature

- **O que foi alterado:** Intro da loja em **Executivo**, **Santa** e **Esqueleto** via `AnimationMixer` (clips Walk / Wave / Idle do GLB). `SkeletonUtils.clone` + finder Quaternius; braços mais baixos na pose de ski; pinguim sem intro falsa (mesh rígido).
- **Por que foi alterado:** Pedido para aplicar andar/tchau onde o modelo permite; esses três têm skins + animações.
- **Impacto no Sistema:** Só preview/loja; na corrida continua pose procedural. Executivo usa clip **Wave**; Santa/Esqueleto usam Wave procedural se não houver clip.

## [2026-08-28] — INFO ICE: pinguim é mesh rígido (sem ossos)

- **O que foi alterado:** Confirmado `penguin.glb` = 1 malha, 0 skins/anims — braços/pernas **não** são editáveis por código. Intro passa a waddle/tchau no **root** do Player; `SnowboardCharacter` ignora poses ósseas se não houver armature. Finder de ossos ampliado p/ Quaternius (`UpperArm.L`, etc.).
- **Por que foi alterado:** Animações procedurais de braço/passo não tinham efeito; usuário pediu abaixar braços.
- **Impacto no Sistema:** Para abaixar braços / walk real / wave de mão, precisa **trocar** o GLB por um pinguim *rigged* (Mixamo/Quaternius). Personagens com armature (`business-man`, `santa`, `skeleton`) passam a poder usar poses.

## [2026-08-28] — INFO ICE: pinguim anda de verdade + tchau na loja

- **O que foi alterado:** Intro refeita — 6 passos discretos sincronizados com o gait nos ossos Mixamo (sem deslize/hop); hold → virada suave pra câmera → wave; `lobbyAnim.stand` ereto. `Player` + `SnowboardCharacter`.
- **Por que foi alterado:** A intro anterior deslizava o root e parecia um pulo lateral.
- **Impacto no Sistema:** Só preview/loja do pinguim; corrida inalterada.

## [2026-08-28] — INFO ICE: pinguim entra andando e dá tchau na loja

- **O que foi alterado:** Intro procedural no preview — ao escolher o pinguim, anda da esquerda até o centro (`walk`) e acena pra câmera (`wave`); depois volta ao idle de ski. Ossos em `SnowboardCharacter`; sequência em `Player` (preview).
- **Por que foi alterado:** Pedido de animação de entrada/tchau quando o pinguim é selecionado na loja.
- **Impacto no Sistema:** Só no lobby/preview 3D; corrida inalterada. Outros personagens sem intro especial.

## [2026-08-28] — INFO ICE: tamanho padrão de riders e pranchas

- **O que foi alterado:** Fit por bounding box — `RIDER_TARGET_HEIGHT` (1.45) em `SnowboardCharacter`; `BOARD_TARGET_LENGTH` (1.85) único para surf/skate/trenó em `SnowboardBoard`; scales do catálogo em `assets.ts` resetados para `1` (só fine-tune relativo).
- **Por que foi alterado:** Modelos GLB vinham com escalas nativas diferentes; scales manuais por personagem/prancha deixavam uns gigantes e outros minúsculos.
- **Impacto no Sistema:** Só visual 3D do loadout; para variar de propósito, use `transform.scale` ≠ 1 como multiplicador após o fit.

## [2026-08-28] — INFO ICE: pose de ski mais viva (pinguim/riders)

- **O que foi alterado:** `posture.ts` — torso inclinado, braços abertos, poses de curva/ar/freio; `SnowboardCharacter` — blend “corpo mole”, sway de equilíbrio, braços mais abertos (extra no pinguim); `Player` — `speed01` na pose + idle animado no lobby.
- **Por que foi alterado:** Rider parecia estático; pedido de animação estilo ski (coluna, braços, fluidês).
- **Impacto no Sistema:** Só animação procedural dos ossos Mixamo; sem assets novos.

## [2026-08-28] — INFO ICE: neve/rastro MVP estilo GMA

- **O que foi alterado:** `SnowTracks` com canal afundado + bermas elevadas + `MATERIAL_DEPTH` por snowType; `SnowSpray` com mais spray nas bordas e clumps de neve no carve; corduroy leve + specular no path `DESCENT_ONLY` de `ProceduralSlope`; constants `TRACK_BERM_HEIGHT` / `TRACK_GROOVE_SINK` / `VFX_TRACK_EDGE_CLUMPS`.
- **Por que foi alterado:** Fechar o gap visual vs referência GMA (sulco 3D + superfície) sem tessellation pesada.
- **Impacto no Sistema:** Só VFX/terreno visual do snowboard; sem migration.

## [2026-08-28] — INFO ICE: pranchas Magma/Frost sob os pés

- **O que foi alterado:** `SnowboardBoard` — meshes Kenney (skate/trenó) usam orientação manual em vez do auto-rotator; offsets zerados; escala adequada sob o rider.
- **Por que foi alterado:** Auto-orientação tombava Magma Deck e Frost Sled de lado, coladas no corpo.
- **Impacto no Sistema:** Só render 3D das pranchas Kenney; surf clássico inalterado.

## [2026-08-28] — INFO ICE: liberado só para @leandroz7

- **O que foi alterado:** Allowlist em `src/lib/games/info-ice-access.ts`; `ArenaInfoIceCard` e `/jogo/snowboard` liberam só se `profiles.username` = `leandroz7`; demais usuários continuam com “Estará disponível em breve!!” + cadeado na tag Jogar.
- **Por que foi alterado:** Acesso antecipado só para a conta admin do dono.
- **Impacto no Sistema:** Só cliente; para liberar mais contas, acrescente usernames em `INFO_ICE_ALLOWED_USERNAMES`.

## [2026-08-28] — Arena: INFO ICE bloqueado para todos

- **O que foi alterado:** `ArenaInfoIceCard` sem link, texto “Estará disponível em breve!!”, cadeado ao lado da tag **Jogar** (sem opacidade/fade); `/jogo/snowboard` retorna tela de bloqueio.
- **Por que foi alterado:** Manter o card visível na Arena, mas indisponível para jogar.
- **Impacto no Sistema:** Só UI/rota; para liberar de novo, restaurar o card com link e a página dinâmica do jogo.

## [2026-08-28] — INFO ICE: loja de pranchas + assets Kenney

- **O que foi alterado:** Catálogo `BOARDS` expandido (16 pranchas: surf coloridas, skate Kenney Mini Skate, trenós Holiday); assets em `public/models/boards/kenney-*.glb`; UI de **Pranchas** no `CharacterSelectScreen` (preview, habilidades, Selecionar / Oferta, grade com badges); docs Kenney.
- **Por que foi alterado:** Referência visual da loja de pranchas e falta de variedades de mesh além do `classic-surf`.
- **Impacto no Sistema:** Novos GLB CC0 locais; sem migration. Loadouts antigos com ids válidos continuam ok.

## [2026-08-28] — INFO ICE: tela de personagens com miniaturas

- **O que foi alterado:** `CharacterSelectScreen` — preview 3D + nome, grade de miniaturas clicáveis, busca, abas Personagens/Pranchas/Melhorias/Coleções; aberta por **Eu** / **Loja** no `LobbyScreen`.
- **Por que foi alterado:** Referência de seleção estilo Subway Surfers (thumbnails → preview → selecionar).
- **Impacto no Sistema:** Só UI do lobby snowboard; sem migration.

## [2026-08-28] — INFO ICE: lobby arcade reestruturado

- **O que foi alterado:** Novo `LobbyScreen` (preview 3D fullscreen, topo com moedas/posição, laterais, “Toque para jogar”, bottom nav Missões/Eu/Loja/Mapa + sheets); `GameUI` usa só esse overlay no IDLE/GAME_OVER; `LobbySelector` reexporta `LobbyScreen`; docs em `INFO_ARCH.md`.
- **Por que foi alterado:** Organizar o lobby com base na referência de interface tipo Subway Surfers (hierarquia clara, CTA central, ações nas bordas).
- **Impacto no Sistema:** Só UI do jogo `/jogo/snowboard`; sem migration.

## [2026-08-28] — Arena INFO ICE: nova miniatura do personagem

- **O que foi alterado:** `public/games/info-ice/character-v2.jpg`; `ArenaInfoIceCard` aponta para o novo arquivo.
- **Por que foi alterado:** Substituir a miniatura pela arte atualizada enviada pelo usuário.
- **Impacto no Sistema:** Só asset/UI; sem migration.

## [2026-08-28] — Arena INFO ICE: correção thumb + fundo para cima

- **O que foi alterado:** Miniatura em `public/games/info-ice/character.jpg` (novo nome para evitar cache); fundo com `object-[50%_22%]` (foco mais alto); `unoptimized` na thumb local.
- **Por que foi alterado:** Thumb antiga ainda aparecia por cache do Next Image; fundo deveria subir, não descer.
- **Impacto no Sistema:** Só UI/assets; sem migration.

## [2026-08-28] — Arena INFO ICE: layout do card (fundo, thumb, tags)

- **O que foi alterado:** `ArenaInfoIceCard` — fundo com `object-position` mais baixo; nova miniatura em `public/games/info-ice/thumb.jpg`; badges **Jogar** e **Arcade** no canto superior direito.
- **Por que foi alterado:** Evitar tags sobre o personagem no arte de fundo e usar a arte promocional correta na miniatura.
- **Impacto no Sistema:** Só UI/assets; sem migration.

## [2026-08-28] — Clãs: RPCs aplicadas no Supabase remoto

- **O que foi alterado:** Migrations `clans_hub_rpcs_a` e `clans_hub_rpcs_b` aplicadas no projeto remoto; `DROP FUNCTION clan_criar(text,text)` no arquivo local; CTAs rápidos no `ClanHub` e botões de entrada no detalhe do `ClanExplorePanel`.
- **Por que foi alterado:** Schema já existia, mas as RPCs (buscar, entrar, solicitar, hierarquia) ainda não estavam no banco — a UI falhava ao carregar.
- **Impacto no Sistema:** `/cla` funcional com área `clan` liberada; sem ação extra se o remoto já recebeu as duas migrations.

## [2026-08-28] — Clãs: hub completo (criar, explorar, hierarquia, avatar)

- **O que foi alterado:** Migration `20260828_clans_hub_completo` — `avatar_url`, `descricao`, `privacidade`, papéis `vice_lider`/`anciao`, tabela `clan_solicitacoes`, RPCs de busca/entrada/gestão; UI `ClanHub` com abas Meu clã · Explorar · Ranking · Criar; emblemas em `clan-avatars.ts`; docs em `INFO_ARCH.md`.
- **Por que foi alterado:** Área de clã precisava de fluxo real: criar, ver outros clãs, pedir entrada, avatar e administração por hierarquia.
- **Impacto no Sistema:** Rodar migration `20260828_clans_hub_completo.sql` no Supabase. Requer área `clan` liberada no painel.

## [2026-08-28] — Arena: card INFO ICE com arte promocional

- **O que foi alterado:** `ArenaInfoIceCard` na hub `/pratica` (abaixo de Duelo, acima do ranking); imagens em `public/games/info-ice/bg.jpg` e `thumb.jpg`; link para `/jogo/snowboard`; respeita trava `areas_app.snowboard`.
- **Por que foi alterado:** Dar acesso visual destacado ao jogo INFO ICE dentro da Arena.
- **Impacto no Sistema:** Só UI/assets; sem migration.

## [2026-08-28] — Painel: busca de admin/professor para liberar áreas

- **O que foi alterado:** RPC `painel_buscar_usuarios_liberacao` (todos os roles); `PainelAreasPanel` usa essa busca, mostra badge de role e botão **Liberar minha conta**; docs em `INFO_ARCH.md`.
- **Por que foi alterado:** A busca antiga (`painel_listar_alunos`) só listava `role = student`, então a conta de admin/professor não aparecia.
- **Impacto no Sistema:** Migration `20260828_painel_buscar_usuarios_liberacao` aplicada no remoto.

## [2026-08-28] — Áreas do app: cache atualiza após liberação no painel

- **O que foi alterado:** `useAreasApp` recarrega ao trocar de rota, voltar à aba e mudar sessão; exporta `invalidateAreasAppCache()`.
- **Por que foi alterado:** Liberação no painel (ex.: clã para usuário selecionado) não aparecia sem recarregar a página inteira.
- **Impacto no Sistema:** Só cliente; sem migration.

## [2026-08-28] — Menu inferior: ícone Arena brilha na cor da patente

- **O que foi alterado:** `BottomNav` recebe PA e posição da temporada; ícone de Arena usa `getPatente` + animação `arena-nav-icon-glow` com `--arena-patente-rgb`; indicador ativo também segue a cor da patente; `AppShell` repassa os dados já carregados.
- **Por que foi alterado:** Destaque visual da patente atual do jogador no menu principal.
- **Impacto no Sistema:** Só UI/CSS; sem migration.

## [2026-08-28] — Super Painel: liberação de áreas por usuário ou para todos

- **O que foi alterado:** Coluna `modo_liberacao` em `areas_app`; tabela `areas_app_liberacao_usuario`; funções `area_bloqueada_para`, `listar_areas_app_usuario`, `painel_listar_areas_config`, `painel_definir_area_modo`, `painel_area_liberar_usuario`, `painel_area_revogar_usuario`; `clan_area_liberada` passa a usar o helper; UI `PainelAreasPanel` com modos Todos / Selecionados / Bloquear + busca de alunos; cliente `listarAreasApp` via RPC por usuário; docs em `INFO_ARCH.md`.
- **Por que foi alterado:** Admin supremo precisa liberar áreas bloqueadas para todos ou só para alunos escolhidos (beta, turma piloto, etc.).
- **Impacto no Sistema:** Migration `20260828_areas_app_liberacao_usuario`. Modo legado `bloqueado` boolean continua sincronizado via trigger. Efeito imediato no app após alteração no painel.

## [2026-08-28] — Clãs: modal “em breve” visível no menu

- **O que foi alterado:** `ClanNavItem` — modal renderizado via `createPortal` no `document.body` com `z-[70/71]` (antes ficava preso/clipped dentro do `bottom-nav` com `contain: paint`).
- **Por que foi alterado:** Ao tocar em Clã no menu inferior, a mensagem de “em breve” não aparecia.
- **Impacto no Sistema:** Só UI; sem migration.

## [2026-08-28] — Clãs: schema + pontos por duelo inter-clã (UI bloqueada)

- **O que foi alterado:** Tabelas `clans`, `clan_membros`, `clan_ranking_temporada`, `clan_duelo_registros`; RPCs `clan_criar`, `obter_meu_clan`, `listar_ranking_clans`; hook em `finalizar_duelo` → `clan_registrar_vitoria_duelo`; área `clan` em `areas_app`; UI `/cla`, `ClanNavItem` no menu (bloqueado + modal), `src/lib/data/clans.ts`; docs em `INFO_ARCH.md`.
- **Por que foi alterado:** Preparar clãs da escola com pontuação só por vitórias em duelos contra outros clãs; mesma escola, sem contar duelos internos.
- **Impacto no Sistema:** Migration `20260828_clans_duelo_pontuacao`. Criação de clã bloqueada até liberar em `/painel` → Áreas do app. Pontos do clã já acumulam quando existirem clãs e duelos finalizados.

## [2026-08-27] — Competição: redes só após 1000 PA

- **O que foi alterado:** `iniciar_arena_competitiva` — abaixo de 1000 `pontos_temporada` monta 8 mistas; a partir de 1000 libera Q8 de redes (`arena_competicao_redes_min_pa`). Textos em `INFO_ARCH.md`, `ArenaCompeticaoRegrasCard` e subtítulo do jogo.
- **Por que foi alterado:** Poucas perguntas de redes; evitar esgotar o pool cedo na temporada.
- **Impacto no Sistema:** Migration `20260827_arena_competicao_redes_apos_1000pa`. Quem já tem ≥1000 PA continua com 7+1 redes.

## [2026-08-27] — Super Painel: picos de uso simultâneo

- **O que foi alterado:** Tabelas `uso_simultaneo_amostras` / `uso_simultaneo_picos`; amostragem em `touch_last_seen` via `registrar_uso_simultaneo_amostra`; RPC `painel_uso_simultaneo`; UI `PainelPicosUsoPanel` no hub e em `/painel/engajamento`; docs em `INFO_ARCH.md`.
- **Por que foi alterado:** Mapear engajamento com picos de usuários online ao mesmo tempo (dia, hora, alunos/profs).
- **Impacto no Sistema:** Migration `20260827_uso_simultaneo_picos` já aplicada no remoto. Histórico começa a partir desta data (amostras ~1/min enquanto houver heartbeat). Retenção ~90 dias (amostras) / 180 dias (picos horários).

## [2026-08-27] — Competição: ciclo anti-repetição (riscado)

- **O que foi alterado:** Tabela `arena_competicao_visto`; helpers `arena_competicao_ids_pool_mistas/redes` e `arena_competicao_sortear`; `iniciar_arena_competitiva` passa a sortear 7 mistas + 1 redes só entre não vistas, resetando o pool quando esgota; backfill do histórico competitivo; regra em `INFO_ARCH.md` e texto em `ArenaCompeticaoRegrasCard`.
- **Por que foi alterado:** Evitar que o aluno pegue de novo, em pouco tempo, perguntas que já viu na Competição, mantendo aleatoriedade.
- **Impacto no Sistema:** Rodar a migration `20260827_arena_competicao_visto_ciclo`. Não muda o limite de 3 rodadas/dia. Treino/Duelo não usam este riscado.

## [2026-08-26] — Snowboard: ritmo controlável + rastro no gelo

- **O que foi alterado:** Física mais lenta (`FALL_LINE_GRAVITY` 26, `MAX_SPEED` 58, `INITIAL_SPEED` 5.5, steer mais responsivo). `SnowTracks` com sulco + mancha que se espalha; spray de gelo/neve mais frequente ao passar a prancha.
- **Por que foi alterado:** Pedido de leveza, controle e fluidez do gelo (esq/dir), com rastro e gelo se espalhando.
- **Impacto no Sistema:** Só física/VFX do snowboard.

## [2026-08-26] — Snowboard HUD mobile: stats + mapa

- **O que foi alterado:** Stats à direita em coluna no mobile (`HudStatsColumn`); slots desktop espaçados. Minimapa esquerdo oculto — só botão **Mapa** abre o overlay.
- **Por que foi alterado:** No mobile os nomes ficavam um em cima do outro; mapa sempre aberto ocupava a esquerda.
- **Impacto no Sistema:** Só HUD do freeride.

## [2026-08-26] — Snowboard: fluidez (menos hitch no terreno)

- **O que foi alterado:** Chunks 12→9, malha 64×32, cor leve em `DESCENT_ONLY` (sem steep/snowType×vértice), rebuild máx. 1–2 chunks/frame, bounds manuais, `sampleHeightMesh` 1 octave, menos VFX, `dpr` 1, sem shadow no canvas.
- **Por que foi alterado:** Travava após densificar o mapa; o custo era rebuild + amostras por vértice.
- **Impacto no Sistema:** Mantém bounds corretos (sem buracos); performance bem melhor.

## [2026-08-26] — Snowboard: buracos no gelo / mapa sumindo

- **O que foi alterado:** `ProceduralSlope` — `computeBoundingBox/Sphere` após deslocar a neve (culling quebrado com montanha alta); malha mais densa; 12 chunks (+1 atrás); plano de fundo em y=-420 (não atravessa a pista); material opaco.
- **Por que foi alterado:** Após a descida mais alta, chunks eram cullados e dava pra ver “através do gelo”.
- **Impacto no Sistema:** Só render do terreno; reiniciar a partida.

## [2026-08-26] — Snowboard: descida mais alta e íngreme

- **O que foi alterado:** `mountainGrade` queda ~−235 (antes −82), face mais íngreme no início; prateleira de largada mais curta; cânion mais fundo. `FALL_LINE_GRAVITY` 28→48, `HEIGHT_AMP` 2.45→3.8, `INITIAL_SPEED` 14, menos drag, pista +60 de comprimento, `PLAYER_SLOPE_TILT_MAX` ↑.
- **Por que foi alterado:** Pedido — estava lento, pouco íngreme e sem sensação de descida alta.
- **Impacto no Sistema:** Só terreno/física do snowboard; recarregar a partida.

## [2026-08-26] — Snowboard: rotação sem inverter o personagem

- **O que foi alterado:** `YAW_MAX` → ±π/4 (GMA turn_cap). `Player.tsx` — up nunca invertido, base com det>0, spin no ar só em torno do up, lean/pitch clamp + slerp (`PLAYER_FRAME_INTERP`). Física: lean/pitch/normals clampados.
- **Por que foi alterado:** Virar para o outro lado acumulava rotação e o boneco ficava de cabeça pra baixo.
- **Impacto no Sistema:** Virada no solo limitada a ~45° (estilo GMA); descida/velocidade mantidas.

## [2026-08-26] — Snowboard: câmera de cabeça pra baixo

- **O que foi alterado:** `CameraFollow` — `camera.up` resetado antes do `lookAt`; roll via `rotateZ` (remove `rotation.z =` que invertia a vista).
- **Por que foi alterado:** Câmera aparecia de cabeça para baixo (gimbal após lookAt).
- **Impacto no Sistema:** Só câmera do snowboard.

## [2026-08-26] — Snowboard: pulo na direção da prancha

- **O que foi alterado:** Em `doPop`, impulso horizontal no nariz (`POP_FORWARD_FRAC`) e zera derrapagem; no ar o deslocamento segue yaw (com leve spin) sem lateral de carve.
- **Por que foi alterado:** Ao pular, a trajetória deve ir para o lado que a prancha está apontando.
- **Impacto no Sistema:** Só física do snowboard; sem migration.

## [2026-08-26] — Liberar aulas: só turmas do próprio professor

- **O que foi alterado:** `professor_listar_minhas_turmas` e `professor_pode_gerir_turma` passam a filtrar sempre por `display_name` = `turmas.professor_nome` (sem listar/alterar turmas de outros, mesmo para painel_dev). Migration `20260826_professor_liberar_somente_turmas_proprias`.
- **Por que foi alterado:** Pedido para o professor ver e liberar apenas as turmas dele.
- **Impacto no Sistema:** Quem precisar liberar outra turma continua usando o Super Painel.

## [2026-08-26] — Professor: liberar e marcar atividades até a aula

- **O que foi alterado:** RPCs `professor_listar_minhas_turmas`, `professor_listar_atividades`, `professor_preview_ate_aula`, `professor_liberar_e_marcar_ate_aula` (+ helper `professor_pode_gerir_turma`). UI em `/professor/liberar` (menu e card no hub). Migration `20260826_professor_liberar_ate_aula`.
- **Por que foi alterado:** Professores precisam liberar o bypass e marcar entregas até a aula em que a turma parou, sem afetar outras turmas.
- **Impacto no Sistema:** Só teacher/admin (ou painel_dev). Escopo estrito por `turma_id`; professor comum só nas turmas com `professor_nome` igual ao `display_name`. Não mistura Arena/Duelo.

## [2026-08-26] — Perfil: biografia acima do ID do jogador

- **O que foi alterado:** Em `/perfil` e `/perfil/[username]`, `ProfileBioBlock` fica acima de `CodigoAlunoCard`.
- **Por que foi alterado:** Pedido de layout.
- **Impacto no Sistema:** Só UI do perfil.

## [2026-08-26] — Username: pula da/de/do no sobrenome

- **O que foi alterado:** `baseUsernameFromDisplayName` usa só nomes significativos (ignora da/de/do/das/dos…). Ex.: "Kaique de Sales" → `kaiquesales`; "José da Silva" → `josesilva`.
- **Por que foi alterado:** Pedido para não usar partícula como sobrenome no @ do jogo.
- **Impacto no Sistema:** Só cadastro/alocação de username novos. Usernames já criados não mudam.

## [2026-08-26] — Super Painel: editar próprios pontos da Arena

- **O que foi alterado:** `painel_listar_ranking_arena` / `painel_set_pontos_arena` passam a incluir a conta do `is_painel_dev` (mesmo sem role aluno). UI marca a linha com selo **você**.
- **Por que foi alterado:** Pedido para alterar também os próprios pontos no ranking.
- **Impacto no Sistema:** Migration `20260826_painel_pontos_proprios` (aplicada no remoto).

## [2026-08-26] — Super Painel: alterar pontos do ranking Arena

- **O que foi alterado:** RPCs `painel_listar_ranking_arena` e `painel_set_pontos_arena` (migration `20260826_painel_set_pontos_arena`). Página `/painel/ranking` com busca e edição de `pontos_temporada`. Link no hub e no menu lateral.
- **Por que foi alterado:** Pedido para o painel supremo ajustar pontos dos usuários no ranking da Arena.
- **Impacto no Sistema:** Só `is_painel_dev`. Auditoria via `painel_audit`. Migration já aplicada no remoto.

## [2026-08-26] — Avatar Estelar: imagem alternativa

- **O que foi alterado:** URL da Estelar em `teen-titans-avatars` → `Tt_starfire_174x252.png` (retrato do desenho 2003).
- **Por que foi alterado:** A imagem anterior (`Star_fly.png`) não carregava.
- **Impacto no Sistema:** Só pacote de avatares.

## [2026-08-26] — Avatares: Desenhos separados + Jovens Titãs cartoon

- **O que foi alterado:** Nova categoria **Desenhos** no `AvatarPicker` (separada de Anime). Pacote `teen-titans-avatars` atualizado para o desenho animado 2003 (wiki `teentitans`, 15 personagens). Inclui **Hora da Aventura** e Coraline em Desenhos; remove Jovens Titãs live-action de Séries/Filmes.
- **Por que foi alterado:** Pedido para separar anime de desenho e biblioteca de Jovens Titãs em estilo cartoon.
- **Impacto no Sistema:** Só UI de escolha de avatar. Sem migration.

## [2026-08-25] — Word Online: sombreamento adaptável + estilo na seleção

- **O que foi alterado:** Sombreamento com classe `word-shading` (padding em `em`, `box-decoration-break: clone`) cobre o texto independente do tamanho da fonte. `applyInlineTextStyle` / cor / fonte / tamanho extraem o trecho selecionado e sobrescrevem estilos já existentes na mesma linha.
- **Por que foi alterado:** Pedido para o fundo acompanhar o glifo (como no Word) e permitir mudar estilo de trechos já formatados na mesma linha.
- **Impacto no Sistema:** Só editor Word Online.

## [2026-08-25] — Word Online: tabela — mover e resize proporcional

- **O que foi alterado:** Remove botões `+` inserir linha/coluna do chrome (conflito com o handle de mover). Handle de mover mais à esquerda. `moveWordTableToPoint` ignora hit na própria tabela/chrome. Canto diagonal redimensiona com **escala uniforme** (largura+altura juntas).
- **Por que foi alterado:** Sobreposição dos controles; arrastar não movia; resize só horizontal.
- **Impacto no Sistema:** Só Word Online.

## [2026-08-25] — Word Online: arrastar e redimensionar tabela

- **O que foi alterado:** `WordTableChrome` — ícone de setas (canto superior esquerdo) arrasta a tabela no documento; ao passar o mouse entre colunas/linhas aparece o ícone de redimensionar célula; o quadradinho do canto inferior direito redimensiona a tabela inteira. Ops em `word-table-ops` (`moveWordTableToPoint`, resize de coluna/linha/caixa).
- **Por que foi alterado:** Pedido para mover a tabela e ajustar largura/altura como no Word.
- **Impacto no Sistema:** Só UI/edição do Word Online. Sem migration.

## [2026-08-25] — Word Online: sombreamento e formatação na mesma linha

- **O que foi alterado:** Sombreamento (Início) aplica fundo só no trecho/letra selecionada (`applyParagraphShading` → highlight por span). Realce deixa de usar `backColor` (que pintava o parágrafo no Chromium). Estilos de caractere da galeria e estilos personalizados respeitam seleção parcial na mesma linha; Colar tenta HTML da área de transferência.
- **Por que foi alterado:** Pedido para sombreamento atrás apenas do selecionado e para misturar cor/fonte/tamanho/colar com estilos diferentes na mesma linha.
- **Impacto no Sistema:** Só editor Word Online. Sombreamentos antigos no parágrafo inteiro são limpos ao usar Sem cor / nova cor no trecho.

## [2026-08-25] — Word Online: diálogo Bordas e sombreamento

- **O que foi alterado:** `WordPageBordersDialog` (definição Nenhuma/Caixa/Sombra/3D/Outra, estilo, cor, largura, visualização com lados, sombreamento). Design → Bordas de Página abre o diálogo. Layout ganha `pageBorderLineStyle`, `pageBorderWidthPt`, `pageBorderSides`, tipo `three_d`/`custom`.
- **Por que foi alterado:** Pedido para configurações de borda no modelo do Word.
- **Impacto no Sistema:** Campos novos no JSON `layout` do documento. Sem migration SQL.

## [2026-08-25] — Username: ponto + inicial em vez de número

- **O que foi alterado:** `allocateUniqueUsername` — se `joaopedro` já existir, gera `joaopedro.s` (letra do próximo nome, pulando da/de/do). Constraint `username_format` e painel aceitam ponto. Validadores TS alinhados.
- **Por que foi alterado:** Pedido para não usar sufixo 2/3/4 quando nome+sobrenome colidem.
- **Impacto no Sistema:** Migration `20260825_username_dot_initial` (já aplicada no remoto via MCP). Cadastros novos usam o novo padrão; usernames antigos com número continuam válidos.

## [2026-08-24] — Word Online: cor da página, temas, formas e cor do texto

- **O que foi alterado:** Design → **Cor da Página** abre via `Menu` (portal) por cima da folha. Temas/Cores atualizam pageColor, fontes, headingColor, borda e esquema. Menu **Formas** à esquerda com clamp na viewport. `FontColorPicker` com portal (z-index alto); no modo mini o botão A também abre a paleta.
- **Por que foi alterado:** Paletas ficavam atrás/cortadas pelo overflow da faixa; formas saíam da tela; cor do texto na Início não abria.
- **Impacto no Sistema:** Só UI do Word Online. Sem migration.

## [2026-08-24] — Word Online: corrige rolagem horizontal Inserir/Design

- **O que foi alterado:** `RibbonHScrollBar` — remove snap obrigatório que “puxava” de volta o scroll; seta `scrollLeft` direto; mede o trilho com mais confiabilidade. Classes de overflow alinhadas em Inserir/Referência/Revisão.
- **Por que foi alterado:** Barras de Inserir e Design não moviam as ferramentas (snap-mandatory + medição do polegar).
- **Impacto no Sistema:** Só UX mobile do ribbon. Sem migration.

## [2026-08-24] — Word Online mobile: barra de rolagem horizontal clássica

- **O que foi alterado:** `RibbonHScrollBar` (setas + trilho + polegar) substitui o botão “Mais ferramentas →” em Início, Inserir, Design, Layout, Referência, Revisão e faixas que usam `RibbonToolsScroll`.
- **Por que foi alterado:** Indicar no mobile que há mais ferramentas escondidas, com a mesma linguagem visual de uma barra de rolagem.
- **Impacto no Sistema:** Só UX mobile do ribbon. Sem migration.

## [2026-08-24] — Word Online: régua sticky + rolagem na página

- **O que foi alterado:** Régua voltou para a coluna do documento (`word-studio-scroll`) com `position: sticky; top: 0` — acompanha as ferramentas ao rolar e a barra de rolagem fica de novo na área da página.
- **Por que foi alterado:** Ao tirar a régua do scroll, a barra de rolagem saiu do contexto da folha; pedido para restaurar a rolagem na página sem a régua ficar presa só na 1ª folha.
- **Impacto no Sistema:** Só layout do Word Studio. Sem migration.

## [2026-08-24] — Word Online: régua fixa na faixa de ferramentas

- **O que foi alterado:** `WordRuler` saiu da área rolável das páginas e ficou no chrome, logo abaixo das guias/ferramentas.
- **Por que foi alterado:** Ao descer para outras páginas a régua sumia com a 1ª folha; deve acompanhar a barra de ferramentas.
- **Impacto no Sistema:** Só layout do Word Studio. Sem migration.

## [2026-08-24] — Word Online Design: temas e ferramentas completas

- **O que foi alterado:** Guia **Design** no layout Word — Temas (grade com 20 temas Office), Cores, Fontes, Espaçamento entre Parágrafos, Efeitos, Definir como Padrão; grupo **Plano de Fundo da Página** (Marca-d'água, Cor da Página, Bordas). Campos novos em `WordDocLayout` + aplicação na folha/CSS.
- **Por que foi alterado:** Completar ferramentas e temas que faltavam em relação ao Word.
- **Impacto no Sistema:** Layout de documento ganha campos persistidos no JSON `layout`. Sem migration SQL. “Definir como Padrão” usa `localStorage`.

## [2026-08-24] — Word Online Início: Fonte em 3 fileiras

- **O que foi alterado:** Grupo **Fonte** na `WordHomeRibbon` — 3 linhas: (1) nome + tamanho + A↑/A↓/limpar; (2) N/I/S/ab/x₂/x²; (3) efeitos/realce/cor/Aa. Alinhado ao topo com Área de Transferência.
- **Por que foi alterado:** Pedido para subir fonte/tamanho e organizar a seção em 3 fileiras.
- **Impacto no Sistema:** Só layout da guia Início. Sem migration.

## [2026-08-24] — Word Online mobile: rolagem lateral em todas as faixas

- **O que foi alterado:** `RibbonToolsScroll` em `WordRibbonChrome` (rolar + “Mais ferramentas →”). Aplicado em Início, Design, Layout, Tabela e Formas. `RibbonBar` em coluna com `min-w-0`.
- **Por que foi alterado:** Pedido para as barras no mobile rolarem para o lado como na página inicial / Inserir.
- **Impacto no Sistema:** Só UX mobile do Word Online. Sem migration.

## [2026-08-24] — Word Online: Salvar como com tipos do Word

- **O que foi alterado:** `word-export.ts` com a lista de tipos do Word (docx, docm, doc, modelos, PDF, XPS, MHT, HTML, RTF, TXT, XML, ODT…). `WordStudio` Salvar como usa essa lista; padrão **.docx**.
- **Por que foi alterado:** Pedido para baixar em outros tipos como o Word permite.
- **Impacto no Sistema:** Só exportação local. Conteúdo rico vira texto/estrutura simples em OOXML/ODT; PDF continua por captura das folhas. Sem migration.

## [2026-08-24] — Word Online: formatação só no trecho / estilo ao digitar

- **O que foi alterado:** `WordStudio.apply` permite formato com cursor (sem exigir seleção de texto). Fora do editor a faixa volta ao padrão e limpa o range salvo. `applyFontSizePx` só altera tags novas da seleção; com cursor cria span para o próximo texto.
- **Por que foi alterado:** Pedido: alteração só no selecionado; ao desmarcar, UI padrão; se configurar antes de escrever, o texto novo herda o estilo.
- **Impacto no Sistema:** Só comportamento de formatação do Word Online. Sem migration.

## [2026-08-24] — Word Online Início: Área de Transferência + Fonte

- **O que foi alterado:** `WordHomeRibbon` — grupo **Área de Transferência** (Colar/Recortar/Copiar/Pincel) e **Fonte** no layout de 2 linhas do Word (incl. subscrito, realce, maiúsculas/minúsculas, A↑/A↓). Helpers de formato/caso/realce em `word-edit.ts`.
- **Por que foi alterado:** Pedido para organizar a página inicial como no print do Word.
- **Impacto no Sistema:** Só UI Word Online. Sem migration.

## [2026-08-24] — Word Online Início: grupo Parágrafo estilo Word

- **O que foi alterado:** `WordHomeRibbon` — grupo **Parágrafo** em 3 linhas (listas/recuo; alinhamento/espaçamento; sombreamento/bordas/classificar/¶) + diálogo de parágrafo. Helpers em `word-edit.ts`. Estilos separados. CSS de marcas ¶.
- **Por que foi alterado:** Pedido para espelhar a estrutura Parágrafo do Word e incluir ferramentas que faltavam.
- **Impacto no Sistema:** Só UI Word Online. Sem migration.

## [2026-08-24] — Word Online: fontes com preview e tamanho digitável até 120

- **O que foi alterado:** `WordHomeRibbon` — lista de fontes mostra o nome no próprio tipo; tamanho com menu + **dois cliques** (ou “Digitar…”) até **120**. `WORD_FONT_SIZES` ampliado; `applyFontSizePx` com clamp 1–120. Design → Fontes também com preview tipográfico.
- **Por que foi alterado:** Pedido para ver o modelo da fonte e editar o tamanho digitando.
- **Impacto no Sistema:** Só UI/helpers do Word Online. Sem migration.

## [2026-08-24] — Word Online Arquivo: Salvar primeiro, Informações por último

- **O que foi alterado:** Menu lateral de **Arquivo** — ordem: Salvar, Novo, Imprimir, Meus docs, Informações. Abrir Arquivo inicia em Salvar.
- **Por que foi alterado:** Pedido de UX: Salvar como primeira opção; Informações por último.
- **Impacto no Sistema:** Só UI do backstage Arquivo. Sem migration.

## [2026-08-24] — Word Online: guia Revisão

- **O que foi alterado:** Nova guia **Revisão** (`WordReviewRibbon`) com Ortografia, Sinônimos, Contagem, Ler em voz alta, Acessibilidade, Idioma, Comentários, Marcação/Controle, Comparar, Proteger e Tinta. Helpers em `word-review.ts`; `WordPageSheet` aceita `bodyLocked`.
- **Por que foi alterado:** Pedido para criar a guia Revisão espelhando a faixa do Word.
- **Impacto no Sistema:** Só Word Online. Sinônimos são um dicionário curto local; comparar é hint pedagógico. Sem migration.

## [2026-08-24] — Word Online Referência: notas, citações e legendas

- **O que foi alterado:** `WordReferencesRibbon` com Sumário, Notas de Rodapé, Citações/Bibliografia e Legendas. Helpers em `word-references.ts` + diálogo `WordManageSourcesDialog`. `WordStudio` liga as ações; busca de ferramentas inclui itens de Referência.
- **Por que foi alterado:** Pedido para espelhar a faixa Referências do Word (print).
- **Impacto no Sistema:** Só Word Online. Fontes bibliográficas ficam no `localStorage` do navegador. Sem migration.

## [2026-08-24] — Word Online Layout: grupo Organizar

- **O que foi alterado:** `WordPageSetup` — grupo **Organizar** (Posição, Quebra de texto, Avançar/Recuar, Painel de seleção, Alinhar, Agrupar desabilitado, Girar). Helpers em `word-edit.ts`. `WordStudio` mantém seleção ao abrir Layout e usa Organizar no objeto.
- **Por que foi alterado:** Pedido para espelhar as ferramentas Organizar do Word na guia Layout.
- **Impacto no Sistema:** Só Word Online. Agrupar ainda não implementado (UI desabilitada). Sem migration.

## [2026-08-24] — Word Online mobile: lupa, sem chips, rolagem Inserir

- **O que foi alterado:** `WordToolSearch` + catálogo `word-tool-search.ts` (lupa ao lado de Salvar com sugestões). `WordInsertRibbon` — remove chips/busca mobile; botão “Mais ferramentas” com seta. `RibbonGroup` — rótulos de categoria ocultos no mobile. `WordStudio` abre guia + menu ao confirmar busca.
- **Por que foi alterado:** Pedido UX mobile: menos clutter no topo; busca global; hint de que há ferramentas à direita na guia Inserir.
- **Impacto no Sistema:** Só UI Word Online. Sem migration.

## [2026-08-24] — Fix build Vercel: FreerideHUD trickText pos

- **O que foi alterado:** `FreerideHUD.tsx` — estado `pos` tipado como `{ x: number; y: number }` (não literais de `as const`).
- **Por que foi alterado:** Type check na Vercel falhava ao passar `trickText.stop` para `setPos` inferido de `start`.
- **Impacto no Sistema:** Só types do HUD. Sem migration.

## [2026-08-24] — Fix build Vercel: WordInsertTableDialog types

- **O que foi alterado:** `WordInsertTableDialog.tsx` — `fixedWidth` salvo nas prefs usa valor local tipado (`"auto" | number`), sem `undefined` vindo de `WordTableInsertOptions`.
- **Por que foi alterado:** `next build` na Vercel falhava no type check (`undefined` não assignable a `number | "auto"`).
- **Impacto no Sistema:** Só type-safety no diálogo Inserir tabela. Sem migration.

## [2026-08-22] — Snowboard: física estilo GMA (sem motor)

- **O que foi alterado:** `constants.ts` — largada `INITIAL_SPEED=0`, yaw ±180°, teto ~260 km/h, gravidade só por grade da prancha, rebolada mais forte. `useSnowboardPhysics.ts` — aceleração pelo nariz (desce/sobe), scroll assinado (dá pra voltar), lean contra a board. `Player.tsx` — torso contra-rota o yaw da prancha. `useSnowboardState.ts` — HUD com |velocidade|.
- **Por que foi alterado:** Pedido para igualar Grand Mountain Adventure: jogador no controle, sem “motor”, velocidade na descida, rebolada pra andar no plano/subida.
- **Impacto no Sistema:** Só feel do snowboard. Sem migration.

## [2026-08-22] — Snowboard: tira travadeira (glide liso)

- **O que foi alterado:** `constants.ts` / `materials.ts` — menos drag, hockey brake leve, gravidade downhill maior, atrito de neve/off reduzido. `useSnowboardPhysics.ts` — dt capped 33ms, freio lateral só com prancha bem de lado, sem hard-stop em curva lenta, borda suave. `heightmap.ts` — ombros como powder (quase sem `off`).
- **Por que foi alterado:** Pedido para eliminar a sensação de travadeira e deixar a descida lisa e estável.
- **Impacto no Sistema:** Só física/feel do snowboard. Freio S/pull continua forte. Sem migration.

## [2026-08-22] — Snowboard: far plane + DoubleSide (sem limbo)

- **O que foi alterado:** `constants.ts` — `CAM_FAR` 320→3000, `CAM_NEAR` 0.1. `GameCanvas.tsx` — `camera.far/near`. `ProceduralSlope.tsx` — terreno com `side={THREE.DoubleSide}`.
- **Por que foi alterado:** Eliminar vazio/limbo no horizonte e paredes invisíveis em ângulos íngremes.
- **Impacto no Sistema:** Só render/câmera. Sem migration.

## [2026-08-22] — Snowboard: rebolada busca o baixo + esqui em paredao

- **O que foi alterado:** `useSnowboardPhysics.ts` — rebolada empurra ao lado mais baixo e alinha downhill; wall-ski em faces ingremes; borda suave. `heightmap.ts` — ombros skiaveis. `materials.ts` — off_piste 10→1.65.
- **Por que foi alterado:** Pedido: L/R para sair de lugares ruins indo ao mais baixo; em ambientres ingremes nao parar de vez.
- **Impacto no Sistema:** Freeride mais permissivo nas laterais. Sem migration.

## [2026-08-22] — Snowboard: pista aberta estilo GMA (sair do vale)

- **O que foi alterado:** `constants.ts` — `CHUNK_WIDTH` 320, `TRACK_HALF_WIDTH` 120, `PISTE_HALF_WIDTH` 22. `heightmap.ts` — vale raso, flancos baixos, ombros/plateaus escalaveis com saidas laterais; canion vira bowl raso.
- **Por que foi alterado:** Pedido para montanha aberta como Grand Mountain Adventure e poder ir para os lados / sair do vale eterno.
- **Impacto no Sistema:** Continua heightmap procedural (nao arquivo de mapa). Sem migration.

## [2026-08-22] — Snowboard: só descida (sem rampas/obstáculos)

- **O que foi alterado:** Flag `DESCENT_ONLY` em `constants.ts`. `GameCanvas` sem GrindRails/WorldEntities/sombras. `ProceduralSlope` sem décor e malha 36×18. `heightmap` sem park/kickers/halfpipe.
- **Por que foi alterado:** Pedido: jogo travando — retirar rampas e obstáculos, deixar só a descida.
- **Impacto no Sistema:** Freeride mais leve. Religar com `DESCENT_ONLY = false`. Sem migration.

## [2026-08-22] — Snowboard: visual/física estilo Grand Mountain Adventure

- **O que foi alterado:** `ProceduralSlope.tsx` — subdivisão 96×48, remove `flatShading`, neve `roughness: 0.9`, `castShadow`/`receiveShadow`, cores azul/violeta nos vales. `heightmap.ts` — vale central suave + cânions laterais mais profundos (física + mesh). `MountainSun.tsx` — sol mais alto/forte, shadow map 2048. `GameCanvas.tsx` — lighting `ACTIVE_LIGHTING` (neve), câmera inicial `[0,20,20]` FOV 42. `constants.ts` + `CameraFollow.tsx` — modo isométrico GMA (`CAM_AERIAL`). `INFO_ARCH.md` atualizado.
- **Por que foi alterado:** Pedido para aproximar aparência e terreno do Grand Mountain Adventure (neve suave, vales/cânions, sombras, câmera tilt-shift).
- **Impacto no Sistema:** Física do heightmap muda o ride (vales/cânions). Sombras continuam só em desktop (`useShadowQuality`). Sem migration.

## [2026-08-22] — Snowboard: pulo com dois botões + rebolada

- **O que foi alterado:** `useSnowboardPhysics.ts` — `applySteer`: Esq+Dir juntos dispara ollie; alternar Esq/Dir gera energia de rebolada e acelera pra frente (mais forte quando lento/subida). Constantes em `constants.ts`. Hint em `ManeuverPad.tsx`. `INFO_ARCH.md` atualizado.
- **Por que foi alterado:** Pedido de controle: pulo clicando os dois botões ao mesmo tempo e rebolada alternando para passar em locais difíceis / subir.
- **Impacto no Sistema:** Toque e teclado (A/D) usam a mesma lógica. Toque duplo na pista e Espaço continuam como pulo alternativo. Sem migration.

## [2026-08-22] — Snowboard: corrige GameCanvas travado no preview da montanha

- **O que foi alterado:** `GameCanvas.tsx` — remove o ramo que, com `SANDBOX_OPEN`, substituía a cena jogável por `MountainTerrain` + `OrbitControls` (sem player/física).
- **Por que foi alterado:** O jogo ficava “parado”: só a malha estática, sem descida.
- **Impacto no Sistema:** Freeride volta a usar `ProceduralSlope` + player. `MountainTerrain.tsx` permanece no repo para integração futura sem bloquear o jogo.

## [2026-08-22] — Snowboard: GameCanvas preview da MountainTerrain

- **O que foi alterado:** `GameCanvas.tsx` — com `SANDBOX_OPEN`, cena de inspeção (luz diurna, `Sky`, `MountainTerrain` 250×800, `OrbitControls`); jogo completo preservado quando sandbox off.
- **Por que foi alterado:** Passo seguinte para visualizar o relevo procedural na montanha.
- **Impacto no Sistema:** Em sandbox o freeride mostra só o preview da malha (sem física/pista antiga). Sem migration.

## [2026-08-22] — Snowboard: componente MountainTerrain (relevo procedural)

- **O que foi alterado:** `src/components/MountainTerrain.tsx` — malha PlaneGeometry com Simplex Noise (inclinação, lombadas, vale central, cores por vértice neve/sombra).
- **Por que foi alterado:** Passo 2 da montanha procedural para o minigame.
- **Impacto no Sistema:** Componente ainda não montado na cena; depende de `simplex-noise` (já no package). Sem migration.

## [2026-08-22] — Word Online: régua mais fina

- **O que foi alterado:** `WordRuler.tsx` — altura ~22→14px; ticks, números e marcadores de recuo mais compactos.
- **Por que foi alterado:** Pedido para a régua ocupar menos altura vertical.
- **Impacto no Sistema:** Só UI do Word Online. Sem migration.

## [2026-08-22] — Word Online: guia Layout de tabela + botões +

- **O que foi alterado:** `src/lib/simulator/word-table-ops.ts` (inserir/excluir linhas e colunas, alinhamento). `WordTableLayoutRibbon.tsx` / `WordTableChrome.tsx`. `WordStudio.tsx` seleciona a tabela ao clicar/inserir e mostra a guia Layout.
- **Por que foi alterado:** Pedido para editar tabela como no Word (nova guia ao clicar + adicionar linhas/colunas pelo +).
- **Impacto no Sistema:** UX do Word Online; sem migration.

## [2026-08-22] — Word Online: folha em branco sem rótulos de cabeçalho/rodapé

- **O que foi alterado:** Defaults vazios em `word-pages.ts` / `documentos-word.ts`; `WordStudio` e `WordPageSheet` ocultam a faixa (`word-chrome-hidden`) até duplo clique ou Inserir; remove texto legado “Cabeçalho”/“Rodapé”; templates “Em Branco” sem placeholder; `INFO_ARCH.md` atualizado.
- **Por que foi alterado:** A folha deve parecer totalmente em branco; cabeçalho/rodapé só ao ativar (2 cliques ou menu Inserir).
- **Impacto no Sistema:** Documentos antigos com o rótulo padrão são limpos no normalize. Sem migration.

## [2026-08-21] — Snowboard: áudio de ride + poses GMA

- **O que foi alterado:** `lib/rideAudio.ts` + `RideAudio` (volumes/intervals de `audio.yaml`: vento, esqui/neve, curva, freio; one-shots de pulo/pouso). `lib/posture.ts` + `SnowboardCharacter` aplicam articulações de `posture_snowboard` / `posture_ski` (basic, jump, brake, turn, sharp/slide, rail). `Player` alimenta `poseRef`; montado em `GameCanvas`.
- **Por que foi alterado:** Pedido para SFX por ação e poses padrão snowboard/esqui.
- **Impacto no Sistema:** Áudio sintético (Web Audio); mute global do SoundsContext. Sem migration.

## [2026-08-21] — Snowboard: NPCs, lifts e obstáculos no caminho

- **O que foi alterado:** `lib/lift.ts` + `MountainLifts` (cabo/torres/T-bar/`release_speed` do `lift.yaml`). `lib/ingameElements.ts` + `PathHazards` (rochas, cercas, banners, snowbanks com colisão). `LiftRide`/`finishLift` usam offsets e release do draglift. `MountainNpcs` já cobria `npc.yaml`. Montado em `GameCanvas`.
- **Por que foi alterado:** Povoar a montanha com bots, teleféricos e obstáculos interativos dos YAMLs de referência.
- **Impacto no Sistema:** Mais geometria na pista; colisão de PathHazards reduz speed/fluxo. Sem migration.

## [2026-08-21] — Snowboard: HUD GMA (minimap / challenge / gui)

- **O que foi alterado:** `lib/hudLayout.ts` com coords de `minimap_modern`, `challenge_hud`, `gui`. `FreerideHUD` reposiciona pontos/vel/meta/relógio no topo-direita; fluxo sob o mapa; trick popups animados. `HudResortMap` escala/cores da pista; `ManeuverPad` em `ingamebutton` 0.5/0.85.
- **Por que foi alterado:** Pedido para mapear escala e posições da UI de referência.
- **Impacto no Sistema:** HUD durante partida muda de layout (barra inferior removida). Sem migration.

## [2026-08-21] — Snowboard: desafio freeride + score system

- **O que foi alterado:** `lib/freerideChallenge.ts` com params exatos do yaml (speed 15–30, scoretotal 450, drops, landings, penalties). `challengeTracker` compartilhado. `useScoreSystem` atualizado (tricks + combos + metas). Física registra tick; GAME_OVER mostra nota do desafio.
- **Por que foi alterado:** Pedido para pontuação de manobras e metas de tempo/pontos dos desafios.
- **Impacto no Sistema:** Freeride avalia grade S–D / 0–3★. Sem migration.

## [2026-08-21] — Snowboard: EffectComposer cinematográfico (neve / mountains)

- **O que foi alterado:** `lib/postprocess.ts` — bloom com `dothighlight_th` 0.95 e `power_range` 0.45; saturação 0.35; vinheta; filmgrain/chroma exatos; paleta `mountains` (skybox_idx 3). `PostFX` + BrightnessContrast. `SkyboxAtmosphere`, fog/sol/horizonte alinhados ao skybox.
- **Por que foi alterado:** Pedido para visual cinematográfico de neve com params de postprocess/render/scene_skyboxes.
- **Impacto no Sistema:** Look mais frio/azul (mountains) no lugar do pêssego puro. Sem migration.

## [2026-08-21] — Snowboard: NPCs descendo a pista (npc.yaml)

- **O que foi alterado:** `lib/npc.ts` com velocidades/física do yaml (`npc.speed` 10, `ai.gravity` 20, groomer 5, swing, scale 1.33). Componente `MountainNpcs` — bots low-poly em rotas S na piste, reciclados à frente do rider.
- **Por que foi alterado:** Pedido para bots descerem a montanha com as velocidades do original.
- **Impacto no Sistema:** Em `SCENERY_LIGHT` (dev) só 2 skiers. Sem migration.

## [2026-08-21] — Snowboard: pontuação GMA (trick_score.yaml)

- **O que foi alterado:** `lib/trickScore.ts` com bases/graus exatos (spin/flip/roll/rodeomisty, rail, press, bonk, duration, length, landing params). Hook `useScoreSystem.ts`. Física de pouso/grind usa o hook; combo continua no Zustand (flow×combo).
- **Por que foi alterado:** Pedido para calcular pontos de manobras aéreas e combos com os multiplicadores do yaml original.
- **Impacto no Sistema:** Scores de trick ficam na escala GMA (maiores). Sem migration.

## [2026-08-21] — Snowboard: pós-processamento GMA (EffectComposer)

- **O que foi alterado:** `lib/postprocess.ts` (valores de `postprocess.yaml` / `scene_skyboxes.yaml` + `render.yaml` filmgrain/chroma/fog + lightenv saturação). `PostFX` com Bloom, HueSaturation, Vignette, Noise, ChromaticAberration. `DynamicFog` usa `clear_color.fog_t01` e `renderer.various.fog`. Pacotes `@react-three/postprocessing` + `postprocessing`.
- **Por que foi alterado:** Portar a pilha visual do GMA Wonderlands para R3F.
- **Impacto no Sistema:** Em `development` a pilha fica mais leve (sem grain/chroma). Pode custar FPS em GPUs fracas.

## [2026-08-21] — Snowboard: correção de FPS (dev + custo real)

- **O que foi alterado:** Corrigido export duplicado em `constants` (HMR quebrava). Spray limitado; terreno com menos segmentos; cenário light no `development`; DPR 1; less React setState (combo/HUD).
- **Por que foi alterado:** FPS caindo / travando no `npm run dev`.
- **Impacto no Sistema:** Em produção o cenário volta ao completo. Sem migration.

## [2026-08-21] — Snowboard: partículas de neve (particles.yaml)

- **O que foi alterado:** `lib/particles.ts` com `player_trail` / `powderblow` (emit_vel 10, turn_power 5, emit_size, max_size 2, turbulence 30, emit_dist 0.3). `SnowSpray` emite mais e maior ao fazer curvas/frear na neve; sem spray em `off`.
- **Por que foi alterado:** Pedido para usar taxa, velocidade e tamanho do yaml nas partículas atrás da prancha.
- **Impacto no Sistema:** Só snowboard-game. Sem migration.

## [2026-08-21] — Snowboard: atrito por superfície (materials.yaml)

- **O que foi alterado:** `lib/materials.ts` com friction GMA (pista rápida 0.1, neve 0.2, fora/asfalto 10). `SnowType` ganhou `piste_fast` e `off`. `sampleSnowType` marca fora da pista como `off`. Física aplica `SURFACE_FRICTION` — saída da neve freia forte. Visual da pista diferencia asfalto/grama e corduroy rápida.
- **Por que foi alterado:** Pedido para variar atrito por superfície como no jogo original.
- **Impacto no Sistema:** Só snowboard-game. Sem migration.

## [2026-08-21] — Snowboard: física GMA (player.yaml)

- **O que foi alterado:** Novo `usePlayerPhysics.ts` com constantes exatas (`turn_around_speed` 800, `ground_pull_force` 5, `jump_strenght` 4, `breaking.power` 2.5, `ground_deceleration` 150, atrito ar 0.006). `useSnowboardPhysics` usa turn-around, pull ao chão, freio e desaceleração de yaw com esses valores.
- **Por que foi alterado:** Pedido para alinhar a física ao jogo de referência.
- **Impacto no Sistema:** Só snowboard-game. Sem migration.

## [2026-08-21] — Snowboard: câmera GMA (camera.yaml)

- **O que foi alterado:** Novo `CameraFollow.tsx` com FOV 60, pitch behind 35°, dist/offset, near/far 5–270, interpolação eye 0.99 / offset 0.6 / focus 0.99, inclinação e shake do `camera.yaml` do GMA Wonderlands. Constantes em `constants.ts`; `GameCanvas` usa FOV 60.
- **Por que foi alterado:** Pedido para igualar o enquadramento do jogo de referência.
- **Impacto no Sistema:** Só snowboard-game. Sem migration.

## [2026-08-21] — Word Online: cabeçalho/rodapé por página

- **O que foi alterado:** Cada folha é independente (`WordPageSheet`): corpo, cabeçalho e rodapé próprios. `layout.pageChromes[]` + separador `<!--word:page-->` no HTML. Inserir página em branco / quebra cria nova folha com chrome vazio. Números de página usam índice da folha.
- **Por que foi alterado:** Com duas páginas, o usuário precisa editar cabeçalho/rodapé (e inserir número) em cada uma sem afetar a outra.
- **Impacto no Sistema:** Documentos antigos com quebras legadas são convertidos ao abrir. Sem migration SQL.

## [2026-08-21] — Word Online: página em branco com duas folhas iguais

- **O que foi alterado:** Ao inserir **Página em branco**, a folha atual é preenchida até a altura A4 e a nova folha tem a mesma altura; gap entre folhas maior; rolagem cresce com as páginas.
- **Por que foi alterado:** As duas folhas ficavam com tamanhos diferentes e pouco separadas.
- **Impacto no Sistema:** Só Word Online. Sem migration.

## [2026-08-21] — Word Online: ícones Desfazer/Refazer + histórico

- **O que foi alterado:** Ícones no estilo Word (seta curva esquerda, chevron, seta curva direita). Chevron abre lista do histórico (até 25). Refazer mais visível (opacidade desabilitado 45%).
- **Por que foi alterado:** Referência visual enviada pelo usuário.
- **Impacto no Sistema:** Só Word Online. Sem migration.

## [2026-08-21] — Word Online: margens em cm + personalizadas

- **O que foi alterado:** Menu Margens mostra dimensões em cm; opção **Margens personalizadas…** abre diálogo (Superior/Inferior/Esquerda/Direita + orientação). Layout guarda `marginCustom`; página usa padding por lado.
- **Por que foi alterado:** Referência do Word e pedido do usuário.
- **Impacto no Sistema:** Só Word Online. Sem migration.

## [2026-08-21] — Word Online: mais opções de Colunas (até 6)

- **O que foi alterado:** Layout → Colunas agora oferece 1 a 6 colunas (antes só até 3), com ícone de prévia. `WordColumns` e `normalizeWordLayout` atualizados.
- **Por que foi alterado:** Pedido para exibir mais quantidade de colunas.
- **Impacto no Sistema:** Só Word Online. Sem migration.

## [2026-08-21] — Word Online: Inserir mais responsivo no mobile

- **O que foi alterado:** Chips de grupo + busca no mobile; faixa de ferramentas com scroll horizontal (snap/touch); rótulos curtos (Caixa/Capitular/Data); menus limitados à viewport.
- **Por que foi alterado:** Muitas ferramentas em Inserir apertavam no celular.
- **Impacto no Sistema:** Só UI Word Online. Sem migration.

## [2026-08-21] — Word Online: histórico Desfazer/Refazer (25) + título

- **O que foi alterado:** Pilha de histórico do documento com até **25** ações (digitação com debounce, formatação, inserir/remover). Botões e Ctrl+Z / Ctrl+Y / Ctrl+Shift+Z. Título deslocado à direita dos botões (separador + gap).
- **Por que foi alterado:** Pedido de histórico confiável e de não sobrepor o título às setas.
- **Impacto no Sistema:** Só Word Online. Sem migration.

## [2026-08-21] — Word Online: botão Remover em Formato

- **O que foi alterado:** Em Formato de Forma / Formato da Imagem, botão **Remover** exclui o objeto selecionado (forma, imagem ou caixa). Tecla Delete/Backspace também remove com objeto selecionado.
- **Por que foi alterado:** Pedido do usuário para apagar qualquer elemento selecionado.
- **Impacto no Sistema:** Só Word Online. Sem migration.

## [2026-08-21] — Word Online: Desfazer / Refazer na barra do título

- **O que foi alterado:** Duas setas curvas ao lado do título (Desfazer = Ctrl+Z, Refazer = Ctrl+Y) via `document.execCommand`.
- **Por que foi alterado:** Pedido do usuário para atalhos visuais como no Word.
- **Impacto no Sistema:** Só Word Online. Sem migration.

## [2026-08-21] — Word Online: Opções de Layout (quebra de texto)

- **O que foi alterado:** Botão flutuante ao lado do objeto selecionado abre **Opções de Layout** com ícones (Alinhado, Quadrado, Justo, Através, Superior/Inferior, Atrás, Em frente) + rádios “Mover com o texto” / “Corrigir posição na página”. `applyWordObjectWrap` vale para imagem e forma.
- **Por que foi alterado:** Referência visual do Word enviada pelo usuário.
- **Impacto no Sistema:** Só Word Online. Sem migration.

## [2026-08-21] — Word Online: régua com marcadores de recuo

- **O que foi alterado:** Régua horizontal no topo do documento (estilo Word), com escala em cm e marcadores arrastáveis: primeira linha, recuo esquerdo/deslocado e recuo direito. Aplica `margin-left` / `text-indent` / `margin-right` no parágrafo do cursor.
- **Por que foi alterado:** Pedido do usuário com referência visual da régua do Word.
- **Impacto no Sistema:** Só Word Online. Sem migration.

## [2026-08-21] — Word Online: Formato de Forma + bolinhas de redimensionar

- **O que foi alterado:** Seleção de formas/caixas/imagens abre guia contextual (**Formato de Forma** / **Formato da Imagem**) com estilos, preenchimento, contorno, organizar e tamanho. Overlay com 8 bolinhas para redimensionar e arrastar para mover (`WordObjectHandles`).
- **Por que foi alterado:** Referência visual da guia Formato de Forma do Word e pedido de alças + arrastar.
- **Impacto no Sistema:** Só Word Online. Sem migration.

## [2026-08-21] — Word Online: galeria Caixa de Texto + ícones nos menus

- **O que foi alterado:** Grupo Texto com botões separados (Caixa de Texto, WordArt, Letra Capitular, Data e Hora). Galeria “Inserido” com prévias de caixas/barras laterais. `MenuItem` aceita ícone; menus de Inserir (e sublinhado na Início) passam a mostrar miniaturas.
- **Por que foi alterado:** Referência visual do Word e pedido de ícones ao lado de cada opção de texto.
- **Impacto no Sistema:** Só Word Online. Sem migration.

## [2026-08-21] — Word Online: diálogo Inserir tabela

- **O que foi alterado:** Menu Tabela → **Inserir tabela…** abre diálogo (colunas/linhas, ajuste automático fixo/conteúdo/janela, lembrar dimensões). `wordTableHtml` passa a respeitar o autofit.
- **Por que foi alterado:** Referência visual do diálogo do Word enviada pelo usuário.
- **Impacto no Sistema:** Só Word Online. Sem migration.

## [2026-08-21] — Word Online: galeria de Formas (estilo Word)

- **O que foi alterado:** Inserir → **Imagens** e **Formas** separados. Galeria com ícones por categoria (Recentes, Linhas, Retângulos, Formas Básicas, Setas Largas) + opção de caixa de texto. Catálogo em `word-shapes.ts`.
- **Por que foi alterado:** Referência visual do menu de formas do Word enviada pelo usuário.
- **Impacto no Sistema:** Só Word Online. Sem migration.

## [2026-08-21] — Word Online: galeria visual de cabeçalho/rodapé

- **O que foi alterado:** Inserir → **Cabeçalho**, **Rodapé** e **Nº página** separados. Galeria com prévias (Em Branco, 3 colunas, Título, Linha, Animação, etc.) + Editar/Remover.
- **Por que foi alterado:** Referência visual do Word enviada pelo usuário.
- **Impacto no Sistema:** Só Word Online. Sem migration.

## [2026-08-21] — Word Online: duplo clique cabeçalho/rodapé

- **O que foi alterado:** 2 cliques no cabeçalho/rodapé entram na edição; 2 cliques no corpo do texto (ou Esc) saem. Corpo fica escurecido enquanto edita o chrome.
- **Por que foi alterado:** Comportamento igual ao Word, pedido pelo usuário.
- **Impacto no Sistema:** Só UI do Word Online. Sem migration.

## [2026-08-21] — Word Online: galeria de Estilos (referência Word)

- **O que foi alterado:** Menu **Aa / Estilos** vira galeria com prévia visual (Normal, Sem Espaçamento, Títulos, Ênfases, Citação, Referência, etc.), mais Criar estilo, Limpar formatação e Aplicar estilos…
- **Por que foi alterado:** Referência visual do Word enviada pelo usuário.
- **Impacto no Sistema:** Só Word Online. Sem migration.

## [2026-08-21] — Word Online: Inserir organizado + mobile

- **O que foi alterado:** Faixa **Inserir** em grupos estilo Word (Páginas, Tabelas, Ilustrações, Links, Cab./Rodapé, Texto), com busca e filtro por grupo. Inclui caixa de texto e data/hora. Botões compactos + scroll horizontal no mobile.
- **Por que foi alterado:** Caber, achar e editar as ferramentas também no celular.
- **Impacto no Sistema:** Só UI do Word Online. Sem migration.

## [2026-08-21] — Word Online: personalizar/desenhar tabela + nº página

- **O que foi alterado:** Inserir → Tabela com grade 8×8 (personalizar) e **Desenhar tabela** (arrastar na folha). Nova ferramenta **Nº página** (rodapé/cabeçalho/cursor, formatos 1 / Página 1 / Página 1 de N).
- **Por que foi alterado:** Pedido de opções iguais ao Word.
- **Impacto no Sistema:** Só Word Online. Sem migration.

## [2026-08-21] — Word Online: páginas separadas na quebra

- **O que foi alterado:** Quebra/página em branco vira faixa cinza entre folhas (vão + sombra), com página em branco na altura da folha. No PDF a faixa some.
- **Por que foi alterado:** Novas páginas ficavam coladas no mesmo bloco branco.
- **Impacto no Sistema:** Só visual do Word Online. Sem migration.

## [2026-08-21] — Word Online: Salvar abre dispositivo + menus sobre o doc

- **O que foi alterado:** Botão **Salvar** do cabeçalho abre Salvar como (PDF/DOC + nome). Menus da faixa (`Menu` em portal `fixed`) passam a sobrepor o documento.
- **Por que foi alterado:** Pedido de exportar no botão Salvar; dropdowns de Inserir ficavam cortados atrás da folha.
- **Impacto no Sistema:** Só UI do Word Online. Autosave na conta segue ativo.

## [2026-08-21] — Word Online: Inserir páginas, cabeçalho, rodapé, capitular e formas

- **O que foi alterado:** Guia **Inserir** ganha Páginas (em branco / quebra), Cabeçalho, Rodapé, Letra capitular e Formas. Layout do doc guarda `headerEnabled`/`footerEnabled`/`headerHtml`/`footerHtml`.
- **Por que foi alterado:** Pedido de opções no estilo Word na faixa Inserir.
- **Impacto no Sistema:** Só Word Online (JSON `layout`). Sem migration SQL.

## [2026-08-21] — Word Online: botão Salvar no cabeçalho

- **O que foi alterado:** O texto “Salvo/Salvando…” à direita do título vira botão **Salvar** (atalho de `persist`). Autosave continua.
- **Por que foi alterado:** Pedido de atalho manual sem remover o salvamento automático.
- **Impacto no Sistema:** Só UI do Word Online. Sem migration.

## [2026-08-21] — Word Online: menu Arquivo estilo Backstage

- **O que foi alterado:** Ao clicar em Arquivo, abre tela cheia com botões verticais à esquerda (Informações, Novo, Salvar, Imprimir, Meus docs) e painel à direita — como o Word.
- **Por que foi alterado:** Pedido de UX igual ao Word (botões à esquerda em cima, não sheet embaixo).
- **Impacto no Sistema:** Só UI do Word Online. Sem migration.

## [2026-08-21] — Word Online: faixa Fonte compacta no desktop

- **O que foi alterado:** Em `WordHomeRibbon`, a seção Fonte deixa de usar `flex-1`/`min-w` largo; select de fonte com largura fixa (~7.75rem) à esquerda.
- **Por que foi alterado:** No desktop a faixa esticava e empurrava alinhamento/listas/estilos para a direita.
- **Impacto no Sistema:** Só UI do Word Online. Sem migration.

## [2026-08-21] — Professores Makissuel e Jonas no cadastro

- **O que foi alterado:** Inclusão de `Makissuel` e `Jonas` em `PROFESSORES_CADASTRO` (`src/lib/data/signup-turma.ts`).
- **Por que foi alterado:** Disponibilizar esses nomes no cadastro de aluno, sugestões do cadastro de professor, completar cadastro e edição de alunos no painel.
- **Impacto no Sistema:** Só lista de opções de UI. Sem migration.

## [2026-08-20] — Avatares Homem-Aranha e Spider-Verse

- **O que foi alterado:** Pacotes `spider-man-avatars` (MCU) e `spider-verse-avatars`; duas franquias novas na aba Séries / Filmes do `AvatarPicker`.
- **Por que foi alterado:** Pedido de biblioteca de avatares do Homem-Aranha com pelo menos duas seções.
- **Impacto no Sistema:** Deps `file:packages/*`; imagens via Fandom CDN (já permitido no Next).

## [2026-08-20] — Material digital: card inteiro clicável


- **O que foi alterado:** Em `/atividades/material`, o retângulo inteiro de cada assunto abre o link do Drive (não só o texto “Abrir material”).
- **Por que foi alterado:** Facilita o toque no celular.
- **Impacto no Sistema:** Só UI.

## [2026-08-20] — Perfil: remove seção Informações

- **O que foi alterado:** Removida a seção Informações (ex-Matrícula) do perfil próprio e público. Turma continua só no chip do cabeçalho.
- **Por que foi alterado:** Pedido de simplificar o perfil.
- **Impacto no Sistema:** Só UI.

## [2026-08-20] — Perfil: Amigos abaixo de Informações

- **O que foi alterado:** Ordem no perfil: Informações → Amigos (próprio e público).
- **Por que foi alterado:** Ajuste de posição pedido.
- **Impacto no Sistema:** Só UI.

## [2026-08-20] — Perfil: biografia abaixo do ID

- **O que foi alterado:** Biografia sai do cabeçalho e fica logo abaixo do card do ID (`CodigoAlunoCard`) no perfil próprio e público.
- **Por que foi alterado:** Ajuste de posição pedido.
- **Impacto no Sistema:** Só UI. Sem migration.

## [2026-08-20] — Perfil: Informações + biografia

- **O que foi alterado:** Seção **Matrícula** renomeada para **Informações**. Biografia abaixo da turma (borda/arredondado), máx. **40 palavras**; adicionar/editar no próprio perfil e exibir no perfil público.
- **Por que foi alterado:** Pedido de UI do perfil.
- **Impacto no Sistema:** Usa coluna `profiles.bio` já existente. Sem migration.

## [2026-08-20] — Bloquear Atividades com computador (painel)

- **O que foi alterado:** Nova área `computador_atividades` em `areas_app` (bloqueada por padrão). Rotas de atividades/sessões/assuntos trancadas; Word Online e o hub de Computador Online seguem liberados. Card no hub mostra bloqueio. Desbloqueio pelo Super Painel.
- **Por que foi alterado:** Pausar só as práticas guiadas sem fechar o Word Online.
- **Impacto no Sistema:** Migration `20260820_areas_computador_atividades.sql` (aplicada no remoto). No painel: **Desbloquear** em “Atividades com computador”.

## [2026-08-20] — Amigos: remover só no perfil

- **O que foi alterado:** Removido o botão Remover amigo da grade em `/amigos`. Continua disponível no perfil público do amigo.
- **Por que foi alterado:** Pedido de centralizar a remoção no perfil.
- **Impacto no Sistema:** Só UI. RPC `remover_amizade` inalterada.

## [2026-08-20] — Word Online: Subtítulo, criar estilo e Referência/Sumário

- **O que foi alterado:** Em Estilos: **Subtítulo** (H3) e **Criar um estilo…** (salva formatação atual em `layout.customStyles`). Nova guia **Referência** com **Sumário** (inserir/atualizar a partir de Título 1/2/Subtítulo).
- **Por que foi alterado:** Faltavam subtítulo, estilos do usuário e sumário tipo Word.
- **Impacto no Sistema:** Só Word Online. Estilos custom no JSON `layout` (sem migration).

## [2026-08-20] — Amigos: opção de remover

- **O que foi alterado:** RPC `remover_amizade(p_amigo_id)`. Botão **Remover amigo** (com confirmação) na grade de `/amigos` e no perfil público; também **Cancelar pedido** se o envio ainda estiver pendente.
- **Por que foi alterado:** Não havia como desfazer amizade pela UI.
- **Impacto no Sistema:** Migration `20260820_remover_amizade.sql` (já aplicada no remoto via MCP). Fora de Arena/`atividades`.

## [2026-08-20] — Perfil/Trilhas: só porcentagem (sem contagem de lições)

- **O que foi alterado:** Certificados no perfil e cards de trilhas/módulos deixam de mostrar `X/Y lições`; exibem só a porcentagem.
- **Por que foi alterado:** Pedido de UI mais limpa, sem revelar quantidade de lições.
- **Impacto no Sistema:** Só UI. Sem migration.

## [2026-08-20] — Word Online: arrastar imagem + quebra justa

- **O que foi alterado:** Quebra de texto ganhou **Justa** (esq/dir), **Na frente do texto** e **Atrás do texto**. Arrastar a imagem move no fluxo (soltar no ponto do texto) ou livre na página nos modos frente/atrás. Faixa de imagem com dica de uso.
- **Por que foi alterado:** Não dava para reposicionar a figura nem usar quebra justa como no Word.
- **Impacto no Sistema:** Só Word Online. Sem migration.

## [2026-08-20] — Perfil: conquistas agrupadas por série

- **O que foi alterado:** Em `ProfileSections` (`BadgesList`), conquistas do mesmo `criterio.tipo` (amigos, XP, lições, duelos, PA, ofensiva etc.) ficam empilhadas: a maior desbloqueada no topo; as menores sob “Ver outras N desta série”. Em “A desbloquear”, mostra a próxima meta e esconde o restante da série.
- **Por que foi alterado:** A lista de 200+ badges repetia só a quantidade e ficava longa no perfil.
- **Impacto no Sistema:** Só UI de `/perfil` (e perfil público). Sem migration. Contagem desbloqueadas/total e coleta de moedas inalteradas.

## [2026-08-19] — Word Online: teclado, folha A4 e guia de imagem

- **O que foi alterado:** Painel Arquivo/Salvar como sobe com `visualViewport` para não ficar atrás do teclado. Folha no celular usa a proporção real do papel e a área editável preenche a página. Clique na imagem abre **Formatar imagem** (tamanho, quebra de texto, avançar/recuar, estilos rápidos). PDF ignora sobra mínima para não gerar página fantasma.
- **Por que foi alterado:** No celular o teclado cobria o nome ao salvar; a folha parecia duas páginas e a edição parava no meio; faltava ferramenta de figura.
- **Impacto no Sistema:** Só `/aprender/computador/word-online`. Sem migration. Fora da Arena/`atividades`.

## [2026-08-19] — Snowboard: etapa 14 (speedwing no céu)

- **O que foi alterado:** 3 asas (laranja/amarelo/rosa) com piloto pendurado descem a montanha ao lado da pista. Mapa marca “Asa”. Ref `gma-14-speedwing.png`. Série GMA 14-ref concluída.
- **Por que foi alterado:** Parte 14 de 14 — o print é speedwing rasante; o jogador não entra em voo nem HUD de alvo.
- **Impacto no Sistema:** Só `/jogo/snowboard`. Sem modo de voo. Sem migration.

## [2026-08-19] — Snowboard: etapa 13 (lifts cheios + casas coloridas)

- **O que foi alterado:** T-bar duplo na borda da face groomed com dummies subindo. Mais cabines coloridas no teleférico visual. Casas coloridas no vilarejo e placa vermelha. Mapa marca “Lifts”. Ref `gma-13-busy-lifts.png`.
- **Por que foi alterado:** Parte 13 da série de 14 — estância movimentada, sem misturar com o teleférico no clique nem Arena.
- **Impacto no Sistema:** Só `/jogo/snowboard`. T-bar não embarca o jogador. Sem migration.

## [2026-08-19] — Snowboard: etapa 12 (tiroline + estacionamento)

- **O que foi alterado:** Zip visual sobre o lago (dummy azul/laranja no cabo). Estacionamento na margem com 5 carros Kenney. NPCs na beira. Estrada com mais carros. Mapa marca “Zip”. Ref `gma-12-zipline-lake.png`.
- **Por que foi alterado:** Parte 12 da série de 14 — o print é zip + parking; o cabo não é jogável.
- **Impacto no Sistema:** Só `/jogo/snowboard`. Sem zip ride. Sem migration.

## [2026-08-19] — Snowboard: etapa 11 (lago cable park, visual)

- **O que foi alterado:** Lago mais largo. Cabo de wake + 3 boxes menta na água. Casas coloridas e kicker na margem. Mapa marca “Wake”. Ref `gma-11-wake-lake.png`.
- **Por que foi alterado:** Parte 11 da série de 14 — o print é cable park; aqui continua só décor ao lado da pista.
- **Impacto no Sistema:** Só `/jogo/snowboard`. Água e floats não são jogáveis. Sem migration.

## [2026-08-19] — Snowboard: etapa 10 (colinas + gates)

- **O que foi alterado:** `sampleRollingHillsEnvelope` ondula a pista depois do park. 5 gates vermelhos com faixa xadrez (só visual). Arbustos nas bordas. Mapa marca “Colinas”. Ref `gma-10-rolling-hills.png`.
- **Por que foi alterado:** Parte 10 da série de 14 — colinas abertas e portões; parapente fica na 14.
- **Impacto no Sistema:** Só `/jogo/snowboard`. Gates não pontuam nem viram Race. Sem migration.

## [2026-08-19] — Snowboard: etapa 09 (pista groomed)

- **O que foi alterado:** Corduroy mais forte na face. 4 snowcats (borda da pista), NPCs e cercas nesse trecho, balão ao fundo. Mapa marca “Pista”. Ref `gma-09-groomers.png`.
- **Por que foi alterado:** Parte 9 da série de 14 — pista trabalhada, máquinas e gente, sem virar Race nem Arena.
- **Impacto no Sistema:** Só `/jogo/snowboard`. Cats/NPCs são só visual (sem colisão). Sem migration.

## [2026-08-19] — Snowboard: etapa 08 (crista, drop, névoa)

- **O que foi alterado:** Cânion mais fundo. Câmera aérea sobe e olha o precipício. `DynamicFog` mais densa na crista. `ValleyMist` no drop e no vale. Vilarejo/lago visíveis de mais longe. Arbustos na crista. Ref `gma-08-ridge-fog.png`.
- **Por que foi alterado:** Parte 8 da série de 14 — altura, névoa no fundo e vilarejo distante.
- **Impacto no Sistema:** Só `/jogo/snowboard`. Sem migration.

## [2026-08-19] — Snowboard: etapa 07 (park: box, rail, kicker)

- **O que foi alterado:** `TERRAIN_PARK` na montanha finita (início do vilarejo). Boxes menta e rail grindáveis; kickers no heightmap + mesh; lift extra em t≈0.59. Rails infinitos a cada 88 m saíram. Ref `gma-07-box-grind.png`.
- **Por que foi alterado:** Parte 7 da série de 14 — parque no primeiro plano da foto, sem misturar com Arena/`atividades`.
- **Impacto no Sistema:** Só `/jogo/snowboard`. Grind continua fora da Arena. Sem migration.

## [2026-08-19] — Snowboard: etapa 06 (face aberta)

- **O que foi alterado:** `sampleOpenFaceEnvelope` alarga a pista no trecho 9–31% da montanha. Pinheiros mais longe. Flags vermelho/azul na borda. Sulcos cruzados na cor do terreno e tubos `FaceGrooves`. Ref `gma-06-open-face.png`.
- **Por que foi alterado:** Parte 6 da série de 14 — face larga com pegadas de outros riders e bandeiras, sem virar Race.
- **Impacto no Sistema:** Só `/jogo/snowboard`. Flags não são gates. Sem migration.

## [2026-08-19] — Snowboard: etapa 05 (mapa isométrico)

- **O que foi alterado:** `ResortMap.tsx` — esquema da descida (SVG) no lobby e minimapa no HUD. Toque abre o mapa com rótulos. O ponto ciano segue `mountainProgress`; no teleférico anda no cabo. Ref `gma-05-map-fiedeljoch.png`.
- **Por que foi alterado:** Parte 5 da série de 14 — o print do GMA é o mapa da estância; aqui vira orientação da montanha finita, sem abrir o mundo.
- **Impacto no Sistema:** Só `/jogo/snowboard`. Sem teleport. Sem migration.

## [2026-08-19] — Snowboard: etapa 04 (vilarejo slalom)

- **O que foi alterado:** Trecho de vilarejo mais longo. `SlalomStreet`: chalés dos dois lados, cerca de madeira, flags azul/vermelho (só visual). NPCs/casas Kenney nessa rua. Golden hour um pouco mais quente. Ref `gma-04-slalom-houses.png`.
- **Por que foi alterado:** Parte 4 da série de 14 — descer no meio das casas, não só no vale.
- **Impacto no Sistema:** Só `/jogo/snowboard`. Flags não são gates da Race. Sem migration.

## [2026-08-19] — Snowboard: montanha finita + teleférico no clique

- **O que foi alterado:** Heightmap de uma descida (cume alto → vale plano). Décor fixa ao longo da montanha (sem wrap infinito). Chegada no vale: botão **Pegar teleférico** (não sobe sozinho). Biblioteca Kenney continua em `public/models/kenney/`.
- **Por que foi alterado:** A pista parecia reta infinita e o lift era automático.
- **Impacto no Sistema:** Só `/jogo/snowboard`. Sem migration.

## [2026-08-19] — Snowboard: chegada + teleférico, texturas Kenney, menos peso

- **O que foi alterado:** Linha de chegada (`FinishLine`) e status `LIFTING` com cabine subindo até a largada (`LiftRide`). Texturas `colormap.png` / `variation-*.png` em `public/models/kenney/**/Textures/` (corrigia o erro do GLTFLoader). Menos GLBs no wrap, preload menor, Kenney sem shadow map, `dpr` teto 1.15.
- **Por que foi alterado:** O elevador precisa de um fim de pista para voltar a subir; os GLB Kenney pediam texturas externas; o packing de carros/casas deixou o canvas pesado.
- **Impacto no Sistema:** Só `/jogo/snowboard`. Sem migration.

## [2026-08-19] — Snowboard: assets Kenney (carros/casas) até a etapa 03

- **O que foi alterado:** Pacote CC0 Kenney em `public/models/kenney/` (Car Kit, Holiday Kit, City Kit Suburban). Catálogo `config/kenney.ts`. Estrada com carros GLB ao lado da pista; carros/casa/trenó no vale do lago; casas e cercas Kenney no wrap. Docs em `gma-14/README.md` (o que falta até a 03).
- **Por que foi alterado:** Os “carros” eram caixas; faltava biblioteca genérica só para representar o vilarejo.
- **Impacto no Sistema:** Só `/jogo/snowboard`. Modelos extra no bundle. Sem migration.

## [2026-08-19] — Snowboard: etapa 03 (vale, lago, chalés)

- **O que foi alterado:** Heightmap com bacia de lago fora da pista (ilha no centro). Decoração wrap: água escura, chalés escuros, carros e cabo de lift sobre o vale. Luz/céu/névoa de golden hour. Ref `gma-03-valley-village.png`.
- **Por que foi alterado:** Parte 3 da série de 14 — vale com água e vilarejo no outro lado, ainda no downhill endless.
- **Impacto no Sistema:** Só `/jogo/snowboard`. Lago e chalés são só visual (não dá para entrar na água). Sem migration.

## [2026-08-19] — Snowboard: etapa 02 (crista, cliff, ponte)

- **O que foi alterado:** Heightmap com cânion lateral e crista estreita. Faces de pedra escuras. `LowPolyScenery`: falésias jagged, ponte laranja (só visual) e bandeira verde na crista. Ref `gma-02-ridge-rocks.png`.
- **Por que foi alterado:** Parte 2 da série de 14 — precipício e ponte da referência.
- **Impacto no Sistema:** Só `/jogo/snowboard`. Ponte não é jogável. Sem migration.

## [2026-08-19] — Snowboard: 14 refs GMA + etapa 01 (face ondulada)

- **O que foi alterado:** Refs em `docs/refs/snowboard/gma-14/`. Heightmap com mounds/bowls na pista, corredor mais largo, mesh mais densa, neve branca/lilás + corduroy/sulcos fantasma. Câmera aérea um pouco mais alta.
- **Por que foi alterado:** Replicar as 14 imagens uma a uma, começando pela face da 01 — sem virar mapa aberto.
- **Impacto no Sistema:** Só `/jogo/snowboard`. Próximo: 02 (cristas/pedra). Sem migration.

## [2026-08-19] — Snowboard: casas maiores + morros na descida

- **O que foi alterado:** Casas/iglus ~3× maiores. Heightmap com ondulação, vale em S e morros laterais (fora da pista). Trechos mata/vilarejo/bacia/crista na décor. Chunk mais largo.
- **Por que foi alterado:** A pista parecia uma reta infinita; o pedido foi variar elevação e cenário, ainda endless downhill.
- **Impacto no Sistema:** Só `/jogo/snowboard`. Sem mapa aberto jogável. Sem migration.

## [2026-08-19] — Snowboard: câmera aérea (teste GIF) + neve azul

- **O que foi alterado:** `CAM_AERIAL`: câmera alta atrás, look downhill, pouco yaw. Neve/névoa mais azul; sulcos mais longos. Steer em arco (S-carve). Decoração wrap mais longe. Ref `07-gma-aerial-carve.png`.
- **Por que foi alterado:** Testar a vista de cima e o carve do GIF de referência.
- **Impacto no Sistema:** Só `/jogo/snowboard`. Voltar à follow: `CAM_AERIAL = false`. Sem migration.

## [2026-08-19] — Snowboard: sandbox aberto (sem competição)

- **O que foi alterado:** Flag `SANDBOX_OPEN`. Timer e Race não encerram a run; ranking/submit desligados. Sem spawn de cristais, itens, obstáculos/animais e gates no meio da pista. Lobby esconde modo Race e ranking. HUD mostra “Aberto” + Sair.
- **Por que foi alterado:** Construir o ambiente da pista primeiro; a competição volta depois.
- **Impacto no Sistema:** Só `/jogo/snowboard`. Religar competição: `SANDBOX_OPEN = false` em `constants.ts`. Sem migration.

## [2026-08-19] — Snowboard: décor de estância, lean e sulco no chão

- **O que foi alterado:** Refs GMA em `docs/refs/snowboard/` (`04`–`06`). `Player` inclina quadril + torso; `SnowboardCharacter` aplica roll em ossos Hips/Spine se existirem. `LowPolyScenery` ganha casas/iglu, NPCs estáticos, cerca de ripas e estação de teleférico (pilares em T, cabines verde-água) — só visual, wrap endless. `SnowTracks` vira sulco mais longo (#8aa3b8 / #c5d4e0). Sol mais raso; pedra extra só nos flancos.
- **Por que foi alterado:** Chegar mais perto das refs de Grand Mountain Adventure sem virar mapa aberto nem elevador jogável.
- **Impacto no Sistema:** Só `/jogo/snowboard`. Fora da Arena/`atividades`. Sem migration.

## [2026-08-19] — Snowboard: 2 botões + gestos e sombras adaptativas

- **O que foi alterado:** Pad só com Esquerda/Direita. `RideGestures`: puxar para trás = freio (`PULL_BRAKE` + spray), toque duplo = pulo. Removido o swipe horizontal de direção. Sol baixo (`MountainSun`) e névoa azul-violeta. Shadow map (pinheiros/player, pista recebe) só no desktop; no celular permanece ContactShadows. `useShadowQuality.tsx` (JSX) no lugar do `.ts` que quebrava o build.
- **Por que foi alterado:** Controles no estilo da referência e look de neve sem derrubar FPS no celular.
- **Impacto no Sistema:** Só `/jogo/snowboard`. Fora da Arena/`atividades`. Sem migration.


## [2026-08-19] — Snowboard: câmera follow nas costas + spray/rastro de velocidade

- **O que foi alterado:** `CameraRig` passa a third-person follow: posição atrás do rider no eixo da prancha, `lookAt` na direção do deslize, heading com mola. Ângulo mais baixo. `SnowSpray` sai constante de trás da prancha em movimento (e mais forte no freio). `CarveTrail` só aparece em curva fechada, fita azul translúcida.
- **Por que foi alterado:** Alinhar fluidez e câmera à referência (visão traseira presa ao giro + feedback de velocidade).
- **Impacto no Sistema:** Só `/jogo/snowboard`. Sem migration.


## [2026-08-18] — Snowboard: freio de lado, spray de gelo e parada real

- **O que foi alterado:** Prancha quase a 90° vira hockey stop (`SIDE_BRAKE`) e a velocidade pode chegar a **0** (sumiu o piso `MIN_SPEED = 6`). O mundo não continua descendo parado. `SnowSpray` arremessa pó e pedaços de gelo para o lado/trás conforme o movimento. Prancha inclina mais no freio.
- **Por que foi alterado:** Pedido para o giro lateral funcionar como freio, o gelo parecer jogado, e o rider parar de verdade ao desacelerar.
- **Impacto no Sistema:** Só `/jogo/snowboard`. Sem migration.


## [2026-08-18] — Snowboard: pista no estilo das refs (neve, pinheiros, teleférico)

- **O que foi alterado:** `ProceduralSlope` pinta a pista de branco/gelo (menos pedra cinza) com `flatShading`. Decoração GLB mista trocada por `LowPolyScenery` (pinheiros de cones, pedras, teleférico simples). Estacas da linha sugerida ficam gelo/branco. Horizonte e céu/névoa mais claros.
- **Por que foi alterado:** Pedido para seguir o caminho de restilizar a pista atual (física endless) em vez de usar o mapa 3D do lobby como pista.
- **Impacto no Sistema:** Só `/jogo/snowboard`. Shadow map da pista continua off. Sem migration.


## [2026-08-18] — Snowboard: lobby rolável no desktop

- **O que foi alterado:** Tela do lobby deixa de centralizar com flex (isso cortava o topo). Agora rola do início. No desktop, preview 3D à esquerda e opções à direita; preview mais alto.
- **Por que foi alterado:** No computador não dava para subir e ver título, ranking e todas as escolhas.
- **Impacto no Sistema:** Só lobby de `/jogo/snowboard`. Sem migration.

## [2026-08-18] — Snowboard: plano visual + 1ª leva rumo às refs

- **O que foi alterado:** Refs em `docs/refs/snowboard/` + `PILARES.md`. Névoa exp2, luz azulada/sol quente, ContactShadows no rider, rastro de carve, spray mais visível, aura no salto, shake de câmera no pouso, HUD em barra de vidro embaixo (Pontos / Fluxo / Velocidade / tempo) e aviso **Fora do corredor**.
- **Por que foi alterado:** Chegar no visual e no game feel das referências (low poly limpo, VFX, HUD premium), sem misturar com Arena/`atividades`.
- **Impacto no Sistema:** Só `/jogo/snowboard`. Shadow map da pista continua off (celular). Sem migration.

## [2026-08-18] — Word Online: formatação só na seleção

- **O que foi alterado:** Negrito, fonte, cor e demais ações de texto aplicam só no trecho marcado. A faixa não apaga mais a seleção ao tocar (pointerdown). Sem seleção, aviso **Selecione o que quer alterar.** Alinhamento, listas e estilos de parágrafo seguem o parágrafo do cursor.
- **Por que foi alterado:** Selecionar uma letra e tocar em N não respondia: o toque na barra desfazia a seleção.
- **Impacto no Sistema:** Só editor Word Online. Sem migration.

## [2026-08-18] — Aviso de instalar o app só para quem ainda não tem

- **O que foi alterado:** Modal **Instale o Infoway** no login e no app (`InstallAppPrompt` + `usePwaInstall`). Some se o jogo já está instalado (ícone na tela inicial / `appinstalled`). No iPhone mostra o passo Compartilhar → Adicionar à Tela de Início; no Android usa o prompt nativo quando o Chrome oferece.
- **Por que foi alterado:** Pedido para sempre lembrar quem ainda não instalou, sem incomodar quem já tem o app.
- **Impacto no Sistema:** Só PWA/UI. Sem migration. Desktop não mostra. **Agora não** vale só até fechar a aba.

## [2026-08-18] — Fix: type check da Vercel (QuestaoTipo e efeitos de texto)

- **O que foi alterado:** `ProfessorQuestoesView.tsx` importa `QuestaoTipo`. `TEXT_EFFECTS` na faixa Início tipado como `Record<string, string>`.
- **Por que foi alterado:** O build da Vercel falhou no type check (`Cannot find name 'QuestaoTipo'`). O segundo erro (`WordHomeRibbon`) ia quebrar o rebuild.
- **Impacto no Sistema:** Só compilação. Sem migration.

## [2026-08-18] — Word Online: Salvar como PDF

- **O que foi alterado:** Arquivo → **Salvar** abre **Salvar como** (nome + tipo). **PDF** é a primeira opção; Documento Word (`.doc`) vem em seguida. Dependências `jspdf` e `html2canvas`. Tour e `INFO_ARCH.md` atualizados.
- **Por que foi alterado:** Pedido para baixar PDF e deixar esse formato em primeiro no tipo ao salvar.
- **Impacto no Sistema:** Só Word Online. Autosave na conta continua. Sem migration.

## [2026-08-18] — Word Online: aviso webkitTextStroke

- **O que foi alterado:** Efeitos de texto usam `WebkitTextStroke` no React (e `-webkit-text-stroke` no DOM).
- **Por que foi alterado:** O console acusava propriedade com prefixo inválida ao abrir a paleta de efeitos.
- **Impacto no Sistema:** Só UI. Sem migration.

## [2026-08-18] — Word Online: bordas, marcadores e efeitos na Início

- **O que foi alterado:** Removido **subscrito**. Guia Início ganhou **Bordas** (inferior, superior, laterais, todas, externas, internas, linha horizontal), **Biblioteca de Marcadores** (nenhum, círculo, vazio, quadrado, cruz, losango, seta, visto) e **Efeitos de texto** (grade de estilos + contorno, sombra, reflexo, brilho).
- **Por que foi alterado:** Pedido para as opções da faixa do Word no lugar do subscrito, com os marcadores da biblioteca.
- **Impacto no Sistema:** Só editor Word Online. Sem migration.

## [2026-08-18] — Word Online: menus da Início por cima da folha

- **O que foi alterado:** Faixa **Início** deixa de recortar os menus (`overflow` visível + `z-index`). Listas, cor, sublinhado, espaçamento e estilos abrem por cima do documento, como na guia Layout.
- **Por que foi alterado:** Os dropdowns da Início ficavam presos na barra e não cobriam a folha.
- **Impacto no Sistema:** Só UI do Word Online. Sem migration.

## [2026-08-18] — Super Painel: bloquear e desbloquear áreas

- **O que foi alterado:** Tabela `areas_app` + RPC `definir_area_bloqueada`. No hub `/painel`, botões **Desbloquear** / **Bloquear** para Loja, Computador Online e Snowboard. O app lê o estado no banco (sem mudar código).
- **Por que foi alterado:** Pedido para liberar áreas bloqueadas pelo painel admin e poder travar de novo.
- **Impacto no Sistema:** Migration `20260818_areas_app_liberacao.sql` aplicada. Só a conta do Super Painel altera. Alunos autenticados só leem. Fora da Arena e de `atividades`.

## [2026-08-18] — Word Online: Início compacta como o Word

- **O que foi alterado:** Guia **Início** mostra as ferramentas na faixa, no grupo Fonte + Parágrafo: fonte e tamanho, N/I/S (setinha de sublinhado), tachado, subscrito, sobrescrito, limpar, cor, alinhamento, listas, espaçamento e estilos. Removido o botão **Mais**.
- **Por que foi alterado:** Pedido para ver tudo organizado/abreviado, sem esconder ferramentas.
- **Impacto no Sistema:** Só UI do Word Online. Sem migration.

## [2026-08-18] — Word Online: paleta de cor da página

- **O que foi alterado:** **Cor da página** (Design) usa o mesmo seletor da guia Início: grade de cores do tema + cores padrão.
- **Por que foi alterado:** Pedido para escolher a cor do papel com a paleta já conhecida do Word.
- **Impacto no Sistema:** Só UI do Word Online. Sem migration.

## [2026-08-18] — Word Online: cor da página sem quebrar

- **O que foi alterado:** Design deixa de chamar `toLowerCase` em campos vazios. Layout antigo (sem cor/borda) é preenchido com o padrão ao abrir e ao mudar a página.
- **Por que foi alterado:** Documentos criados antes do Design quebravam ao escolher a cor da página.
- **Impacto no Sistema:** Só Word Online. Sem migration.

## [2026-08-18] — Word Online: Inserir e Design na faixa

- **O que foi alterado:** Guia **Inserir** na mesma visualização da Layout (Imagens, Tabela, Quebra de página, Link, com setinha). Nova guia **Design**: temas prontos (Office, Facet, Integral, Íon, Orgânico, Retrospecto), cor da página, borda da página e fontes do tema.
- **Por que foi alterado:** Pedido para as ferramentas de inserir e o visual da página ficarem no modelo Word, não num painel embaixo.
- **Impacto no Sistema:** Campos de design gravados em `documentos_word.layout` (json). Sem migration.

## [2026-08-18] — Word Online: Salvar no dispositivo

- **O que foi alterado:** Arquivo → **Salvar** baixa o documento no celular (`.doc`). Removido **Exportar HTML**. Autosave na conta continua; ao sair da edição o texto pendente é gravado.
- **Por que foi alterado:** O aluno pede salvar no aparelho, sem opção de HTML, e precisa saber que o doc não some se sair sem querer.
- **Impacto no Sistema:** Só Word Online. Sem migration.

## [2026-08-18] — Word Online: folha A4 e Layout tipo Word

- **O que foi alterado:** Folha sempre visível como papel (A4 padrão). Guia Layout com **Margens**, **Orientação**, **Tamanho** (A4, Carta, Ofício, A5, A3) e **Colunas**, cada um com setinha e lista. Sem modo “mobile solto”.
- **Por que foi alterado:** Deixar a página e as ferramentas de configuração iguais ao grupo Layout do Word.
- **Impacto no Sistema:** Layout gravado em `documentos_word.layout` (json). Documentos antigos abrem como A4.

## [2026-08-18] — Atividades com computador + Word Online

- **O que foi alterado:** Hub do Computador Online com duas entradas: **Atividades com computador** (práticas guiadas) e **Word Online** (criar/editar/salvar/exportar). Tabela `documentos_word`. Editor com guias Arquivo, Início (B/I/U, cor, alinhamento, marcadores, Mais), Inserir (imagem, tabela, quebra, link) e Layout (mobile/A4, retrato/paisagem, margens). Com o teclado aberto, a faixa some para a folha ocupar a tela. App em vertical.
- **Por que foi alterado:** Separar prática guiada do Word livre e usar o espaço do celular quando o teclado aparece.
- **Impacto no Sistema:** Não mistura com `atividades`. Fora da Arena. Aplicar `20260818_documentos_word_online.sql`. Editor em tela cheia (esconde nav).

## [2026-08-18] — Faixa Word: estado dos botões, paleta e fontes

- **O que foi alterado:** N/I/S e alinhamento acendem (opacidade + fundo) quando o trecho está formatado. Seletor de cor no estilo Word (A + setinha, cores do tema e padrão). Tamanho de fonte até 48. Mais fontes comuns (Cambria, Comic Sans, Courier, Tahoma…).
- **Por que foi alterado:** Pedido para deixar a faixa mais parecida com o Word e fácil de ver o que está ativo.
- **Impacto no Sistema:** Só UI do simulador. Sem migration.

## [2026-08-18] — Editor Word avançado (texto longo, seleção, página)

- **O que foi alterado:** Simulador Word com documento longo, seleção por clique e arraste, fonte, cor, alinhamento, borda da página, cor do papel, cabeçalho e rodapé. Faixas Início / Inserir / Design. Vitória por trecho (`mustContain`) e estilo da página. Nova sessão Word “Documento longo” (título, cabeçalho/rodapé, ABNT + borda). Questões antigas da faixa Início continuam válidas.
- **Por que foi alterado:** Chegar perto do Word no celular para práticas reais, sem clonar o Office (sem mala direta, estilos, revisão, etc.).
- **Impacto no Sistema:** Fora da Arena. Aplicar `20260818_word_editor_avancado.sql`.

## [2026-08-18] — Computador Online liberado + imagem de teste IPD removida

- **O que foi alterado:** `COMPUTADOR_ONLINE_BLOQUEADO = false` (card do hub clicável, rotas `/aprender/computador` ativas). `imagem_url`/`imagem_legenda` da 1ª pergunta IPD (`a5a5a5a5-…0001`) voltaram a `NULL`; arquivo `public/questoes/teste-ipd-primeira.png` removido.
- **Por que foi alterado:** Liberar o simulador para teste e tirar a figura de teste da primeira questão de IPD.
- **Impacto no Sistema:** Aprender → Computador Online abre assuntos/sessões. A pergunta “O que significa a palavra informática?” volta a ser só texto. Rodar `20260818_remover_imagem_teste_ipd.sql` se o banco ainda tiver a URL.

## [2026-08-17] — Simulador Word no Computador Online

- **O que foi alterado:** `mode: "word"` em `pratica_windows` (faixa Início + página). `WordSimulator` + parse no Computador Online e no quiz. Hub `/aprender/computador` reaberto. Sessão Word “Faixa Início e página” (negrito, centralizar, itálico). Fora da Arena.
- **Por que foi alterado:** Plano do editor Word no celular, na mesma área do Computador Online (o desktop Windows não serve bem no toque).
- **Impacto no Sistema:** Flag `COMPUTADOR_ONLINE_BLOQUEADO = false`. Aplicar `20260817_simulador_word_computador.sql`. Lição placeholder da sessão fica `ativo=false` nas trilhas.

## [2026-08-17] — Admin pode definir @ com 1 caractere

- **O que foi alterado:** CHECK `username_format` e RPC `painel_atualizar_aluno` aceitam `^[a-z0-9_]{1,20}$`. Painel Dev valida 1–20. Cadastro do aluno continua mínimo 3.
- **Por que foi alterado:** Pedido para o admin supremo poder colocar @ de 1 caractere.
- **Impacto no Sistema:** `@a` passa a ser válido no banco; alunos novos ainda precisam de 3 caracteres no formulário de cadastro.

## [2026-08-17] — Super admin pode alterar o @ dos alunos

- **O que foi alterado:** `painel_atualizar_aluno` aceita `p_username`. Campo @ no modal de Editar aluno do painel Dev.
- **Por que foi alterado:** O @ era só leitura; o admin supremo não conseguia corrigir username de aluno.
- **Impacto no Sistema:** Só `is_painel_dev()`. Username 3–20 (`a-z0-9_`), único. O @ antigo deixa de abrir `/perfil/antigo`.

## [2026-08-17] — Revisão só da mesma trilha + timer Arena

- **O que foi alterado:** RPC `revisoes_pendentes` filtra por `trilha_slug` e devolve imagem. Quiz Aprender injeta só revisões da trilha atual. Timer da Arena ignora `tempo_max_seg` null/0 e reinicia pelo índice da questão (`safeArenaTempoMax`).
- **Por que foi alterado:** A 1ª pergunta do IPD vinha como revisão de Word (“controle de visualização da folha”). `null * 1000 === 0` fazia o cronômetro expirar na hora e o sistema “responder sozinho”.
- **Impacto no Sistema:** IPD começa pela lição de informática. Competição/Duelo/Sala não enviam timeout instantâneo. Rodar a migration `20260817_revisao_mesma_trilha.sql`.

## [2026-08-17] — Imagem de teste na 1ª pergunta IPD

- **O que foi alterado:** `public/questoes/teste-ipd-primeira.png` vinculada em `questoes.imagem_url` da primeira pergunta da trilha IPD (`O que significa a palavra "informática"?`).
- **Por que foi alterado:** Pedido de print de teste para conferir a referência visual no Aprender.
- **Impacto no Sistema:** Só essa questão passa a exibir figura; demais continuam só texto.

## [2026-08-17] — Referência visual opcional nas questões das trilhas

- **O que foi alterado:** Colunas `questoes.imagem_url` / `imagem_legenda` (nullable). Bucket Storage `questao-imagens`. RPCs da Arena (`arena_questoes`, `arena_questoes_por_trilha`, `iniciar_arena_competitiva`, `criar_duelo`, `sala_custom_payload`, `iniciar_sala_custom`) devolvem a imagem; tempo 40s se houver URL. UI `QuestaoImagem` nos cards de Aprender/Arena. Painel: upload na criação e vincular/trocar/remover em questão existente. Sem seed de imagens.
- **Por que foi alterado:** Permitir prints junto do enunciado nas trilhas quando o conteúdo visual for definido.
- **Impacto no Sistema:** Questões atuais continuam só texto. Professores/admins sobem os arquivos depois. `next.config` aceita `*.supabase.co` no Storage. Simulador Word no celular documentado só como fatia futura.

## [2026-08-15] — Largada/preview em área plana (fora do topo)

- **O que foi alterado:** `START_SCROLL=82` + `startShelfBias` no heightmap (prateleira plana com declive suave). Lobby: câmera baixa, pad de neve plano, `WinterSceneMap` abaixado/recuado (pico fora do frame).
- **Por que foi alterado:** Pedido para tirar a visualização do topo da colina e colocar em área mais plana.
- **Impacto no Sistema:** Spawn e linha de largada mudam de Z; relevo perto da largada fica mais suave.

## [2026-08-15] — Lobby: sem mapa da corrida por trás + preview de frente

- **O que foi alterado:** `GameCanvas`/`PostFX` só montam em `PLAYING`. Overlay do lobby opaco. `LobbyPreview3D` com câmera `lookAt` downhill e `WinterSceneMap` rotacionado (~180°) para mostrar a face da cena.
- **Por que foi alterado:** Na tela de modos o mapa da pista aparecia por trás / pela traseira do diorama.
- **Impacto no Sistema:** Lobby mais leve (sem WebGL da pista); preview isolado no card 3D.

## [2026-08-15] — Linha de largada inclinada + vista da descida

- **O que foi alterado:** Spawn em `START_SCROLL` com normal Three.js correta (`nz` invertido hm→three); prancha aponta −Z (descida); câmera atrás olhando downhill e re-snap na largada; clearance do solo ↑; chunks sob os pés no idle; `StartLine` (faixa + bandeiras).
- **Por que foi alterado:** Visual inicial com board enterrada e “traseira” do mapa; pedido de largada inclinada para descer.
- **Impacto no Sistema:** Idle e PLAYING partem na mesma pose de largada; orientação da board/câmera alinhada à pista.

## [2026-08-15] — Fix: mapa estático, terreno à frente

- **O que foi alterado:** Removido scroll do mundo (`WorldTravel`). Jogador/câmera avançam em −Z; chunks, gates, decor e rails ficam fixos no mundo à frente. Heightmap mapeia `hmZ = −threeZ`. Entidades spawnam à frente e não “correm” sob o player.
- **Por que foi alterado:** Elevações apareciam por trás e o mapa parecia se mover com o personagem parado.
- **Impacto no Sistema:** Sensação correta de descida na montanha; relevo já posicionado na frente.

## [2026-08-15] — Fix: prancha no chão + boneco na deck

- **O que foi alterado:** Hierarquia do `Player`: prancha fora do body (lean/compressão não afunda a board). `SnowboardCharacter` alinha pés em `BOARD_DECK_Y`. Física usa `sampleHeightFast` (igual ao mesh) + clearance `PLAYER_GROUND_OFFSET=0.12` / normal.
- **Por que foi alterado:** Visual sob o terreno e personagem atravessando a prancha.
- **Impacto no Sistema:** Contato visual bate com a neve renderizada; crouch só no boneco.

## [2026-08-15] — Etapa 9: grind, halfpipe, tipos de neve

- **O que foi alterado:** Tipos `powder`/`packed`/`ice`/`slush` com grip/drag/fluxo. Halfpipe periódico no heightmap (U + wall-ride). Rails de grind (mount por tuck/air, score tick, bail, pop-out). Visuais: cores de neve/pipe, `GrindRails`, sparks, HUD snow/pipe/GRIND.
- **Por que foi alterado:** Etapa 9 (final) do simulador — features avançadas de park.
- **Impacto no Sistema:** Ice escorrega mais; powder freia; pipe dá boost nas paredes; grind soma combo. Plano 1–9 completo.

## [2026-08-15] — Etapa 8: VFX leve (neve, vento, rastros, pós)

- **O que foi alterado:** `AtmosphereFX` (neve ambiente 64 pts, wind streaks, slope-rush). `SnowTracks` densos no skid + fade. `DynamicFog` por velocidade. `PostFXOverlay` CSS (vignette, bloom soft, shear lateral, flash de pouso). Spray um pouco maior. Sem lib de postprocessing pesada.
- **Por que foi alterado:** Etapa 8 do simulador — atmosfera visual sem matar performance (após remoção do snowfall pesado).
- **Impacto no Sistema:** VFX só em PLAYING; dpr continua ≤1.25. Próximo: Etapa 9 (grind, halfpipe, tipos de neve).

## [2026-08-15] — Etapa 7: gates, cronômetro, linha, 2 modos

- **O que foi alterado:** Modos `freeride` (timer regressivo + score) e `race` (cronômetro crescente + 12 gates). Seleção de linha Vale/Esquerda/Direita (`sampleLineCenterX`). Spawns/gates seguem a linha. Miss de gate, penalidade de tempo na Race, finish com bônus. Lobby com seletor de modo/linha; HUD adapta o relógio.
- **Por que foi alterado:** Etapa 7 do simulador — estrutura de corrida vs freeride aberto.
- **Impacto no Sistema:** Race termina ao resolver todos os gates (pass/miss). Freeride mantém countdown. Próximo: Etapa 8 (VFX).

## [2026-08-15] — Etapa 6: combo + medidor de fluxo

- **O que foi alterado:** Sistema de combo (`combo` / `comboHeat` / `maxCombo`) com janela `COMBO_WINDOW` e mult até `COMBO_MULT_MAX`. Pontos = fluxo × combo. Clean/gate/item sobem combo; Slam/obstáculo quebram; Shaky só renova a janela. HUD com barra de fluxo + badge COMBO ×N. Sync de fluxo corrigido (hit/gate sem anular carve). Game Over mostra max combo.
- **Por que foi alterado:** Etapa 6 do simulador — score em cadeia e leitura visual do fluxo.
- **Impacto no Sistema:** Encadear cleans/gates/itens multiplica pontos; deixar a barra de combo esfriar zera o multiplicador. Próximo: Etapa 7 (gates/timer/linha/2 modos).

## [2026-08-15] — Etapa 5: pop + rotação 3 eixos + aterrissagem

- **O que foi alterado:** Pop com carga (segurar Space/↑, soltar = ollie; max auto-pop). No ar: spin (Q/E), flip (W/S ou ▲▼), cork/roll (A/D). Julgamento `clean` / `shaky` / `slam` por alinhamento flip+cork e impacto. Pad de manobras com hold/release. Snapshot: `flip`, `cork`, `popCharge`, `landingGrade`, `justLanded`.
- **Por que foi alterado:** Etapa 5 do simulador — manobras aéreas e feedback de pouso.
- **Impacto no Sistema:** Clean sobe fluxo/pontos; Slam corta velocidade/fluxo e dá kick na câmera. Controles: segurar pop; no ar girar nos 3 eixos. Próximo: Etapa 6 (combo + medidor de fluxo).

## [2026-08-15] — Etapa 4: câmera mola + FOV dinâmico

- **O que foi alterado:** `CameraRig` com spring-damper em posição, look-at, roll e FOV. Punch de FOV em jump/land/skid. Constantes `CAM_SPRING_*` / `CAM_FOV_*`. Zoom manual (+/−) mantido.
- **Por que foi alterado:** Etapa 4 do simulador — sensação de perseguição elástica e dinâmica visual.
- **Impacto no Sistema:** Acelerar = FOV abre; carve = roll; aterrissar = “kick” de FOV. Próximo: Etapa 5 (pop/rotação/aterrissagem).

## [2026-08-15] — Etapa 3: prancha alinhada à normal

- **O que foi alterado:** Física guarda `normalX/Y/Z` (suavizada; upright no ar). `Player` ganha grupo `align` com quaternion da base (right/up/forward) a partir da normal + yaw. Offset Y segue `normal.y`. Body lean/tuck fica em cima do align.
- **Por que foi alterado:** Etapa 3 do simulador — prancha acompanha a inclinação real do heightmap.
- **Impacto no Sistema:** Visual cola no relevo; no ar a normal interpola para (0,1,0). Pronto para Etapa 4 (câmera mola/FOV).

## [2026-08-15] — Etapa 2: carve/derrapagem + perf

- **O que foi alterado:** Física com grip (`GRIP_CARVE`/`GRIP_SKID`), `slip`, gravidade na fall-line, spray ligado à derrapagem. Perf: `sampleHeightFast`, mesh 40×20, 6 chunks, 14 decors, `tickElapsed` 4×/s, seletores no GameUI, sem Trail, dpr≤1.25.
- **Por que foi alterado:** Etapa 2 do simulador + aliviar hitch do heightmap/UI.
- **Impacto no Sistema:** Steer suave = carve (fluxo sobe); steer brusco/rápido = skid (freia, mais spray).

## [2026-08-15] — Removidos flocos de neve (perf)

- **O que foi alterado:** Removido `Snowfall` da cena e deletado o componente (partículas + GLB).
- **Por que foi alterado:** Estava pesado demais na corrida.
- **Impacto no Sistema:** Menos custo de CPU/GPU; neve caindo pode voltar leve na Etapa 8 (VFX).

## [2026-08-15] — Etapa 1: montanha aberta + heightmap real

- **O que foi alterado:** `heightmap.ts` reescrito com FBM (relevo aberto), vale sugerido (não corredor), `sampleNormal` / `sampleSteepness`. Área jogável `TRACK_HALF_WIDTH=42`, chunks `110×56`. `ProceduralSlope` com cores por inclinação/altitude, decor nos flancos, postes só na linha sugerida.
- **Por que foi alterado:** Plano do simulador — Etapa 1 (montanha aberta + heightmap).
- **Impacto no Sistema:** Base pronta para Etapa 2 (carve/derrapagem) e Etapa 3 (prancha na normal). Ainda sem alinhar a board à normal.

## [2026-08-15] — Carve fluido e movimento mais realista

- **O que foi alterado:** Física com `yawVel` (inércia), grip de carve, deslize lateral, lean/pitch/compression no snapshot. `Player` em hierarquia root/body/board com sway, crouch e prancha alinhada ao solo. Câmera segue o lean com roll suave.
- **Por que foi alterado:** Pedido de mais fluidez e movimentação realista do personagem.
- **Impacto no Sistema:** Controles iguais; sensação de curva/peso/aterrissagem mais natural.

## [2026-08-15] — Fix início/prancha + flocos caindo

- **O que foi alterado:** Removido PathGuide (neve bugada no caminho); chunks realinhados no start; personagem trava no heightmap com offset 1.45; prancha com auto-orientação “deitada”; `Snowfall` (partículas + `snowflake.glb`); rastros só após 1.2s de warm-up; lean menor.
- **Por que foi alterado:** Bug no início (boneco sob a neve), artefatos no caminho, prancha de lado e pedido de flocos caindo.
- **Impacto no Sistema:** Asset `snowflake.glb` preloadado na cena de corrida.

## [2026-08-15] — Pista visível, rastros, zoom e anti-afundar

- **O que foi alterado:** Offset do personagem `PLAYER_GROUND_OFFSET`; pista com corduroy + borda cinza + guia ciano à frente; `SnowTracks` (rastros da prancha); zoom de câmera (+/−, scroll, teclas `=`/`-`); horizonte sem “disco-mar”; névoa/cores mais nevadas.
- **Por que foi alterado:** Terreno parecia mar, boneco afundava, caminho ilegível e pedido de controle de câmera + rastros no chão.
- **Impacto no Sistema:** Store ganha `cameraZoom` / `nudgeCameraZoom`.

## [2026-08-15] — Personagem avança (não o mapa “passando”)

- **O que foi alterado:** `WorldTravel` leva pista+player em −Z; câmera persegue com atraso (chase), FOV por velocidade e enquadramento mais baixo; horizonte com parallax lento; leve offset −Z do player com a speed.
- **Por que foi alterado:** Sensação de personagem parado e mapa deslizando; pedido para o boarder com a prancha ir pela pista.
- **Impacto no Sistema:** Colisões/scroll lógico iguais; só câmera, parallax e pose visual.

## [2026-08-15] — Prancha GLB restaurada (classic-surf)

- **O que foi alterado:** `SnowboardBoard` voltou a carregar `/models/boards/classic-surf.glb` com auto-fit (centrar, deitar, escala ~1.85u) e tint da cor escolhida em materials clonados. Transforms das skins no catálogo ajustados.
- **Por que foi alterado:** O asset de prancha havia sido substituído por mesh procedural após o “borrão” da escala nativa; o usuário pediu o asset de volta.
- **Impacto no Sistema:** Lobby e corrida mostram o modelo GLB; skins continuam por cor.

## [2026-08-15] — Fluidez: velocidade ↓, chão sync, menos clutter

- **O que foi alterado:** Velocidade base/máx reduzidas; spawn/gates mais espaçados; decor/postes rarefeitos. Chão (`SlopeChunks`) sincroniza origem mundial e reconstrói geometria ao reciclar + plano de neve de fundo. Heightmap contínuo com bank L/R nas curvas. HUD enxuto no topo; pad de manobras compacto. Câmera/física com lerp mais suave.
- **Por que foi alterado:** Correção de terreno dessincronizado, ritmo rápido demais e excesso de informação na tela/pista.
- **Impacto no Sistema:** Timer inicial 75s; sensação de corrida mais lenta e inclinada nas curvas.

## [2026-08-15] — Pista com curvas/descidas + botões de manobra

- **O que foi alterado:** Heightmap por segmentos (reta → descida → curva → reta…), sem moguls constantes. Decor/entidades usam `sampleDecorHeight` + Y travado (sem “pulo”). `ManeuverPad` (Jump / Spin ←→ / Tuck) + teclas Espaço/Q/E/Shift via `maneuverBridge`. Postes e árvores seguem o centro curvo da piste.
- **Por que foi alterado:** Pedido de menos ondulação, ritmo pista (curvas/descidas/retas), assets estáveis e controles de manobra na UI.
- **Impacto no Sistema:** Rampas auto-jump só em pontos raros; salto principal é manual. Controles touch de virar ignoram toques nos botões `data-maneuver`.

## [2026-08-15] — Pista, ondulações, pulos e spawn fluido

- **O que foi alterado:** Pista visual (cor + postes vermelho/azul). Heightmap com bancos, ondulações e rampas de salto. Física com airborne + burst de neve. Árvores/props em pool de refs (48 slots, sem setState). Entidades (`WorldEntities`) movem em refs — fim do “pulsar”. Escalas de árvores/troncos/placas aumentadas; assets `snow-tree`, `tree-snow-jakers`, `dead-tree-large`, `house` no catálogo.
- **Por que foi alterado:** Fluidez, caminho tipo pista com laterais livres, e feedback ao passar em ondulações.
- **Impacto no Sistema:** Controles iguais; salto automático em rampas/crestas (+bônus de pontos).

## [2026-08-15] — Fix borrão da prancha sobre o personagem

- **O que foi alterado:** Prancha GLB (escala nativa enorme + `colorTint`) substituída por `SnowboardBoard` procedural. `GlbModel` agora clona materials antes de tint/emissive (evita corromper cache compartilhado).
- **Por que foi alterado:** O mesh da prancha cobria o personagem com a cor escolhida, impossibilitando ver o modelo.
- **Impacto no Sistema:** Skins de prancha continuam por cor; asset `classic-surf.glb` fica só no catálogo (não renderizado no Player).

## [2026-08-15] — Freeride physics + terreno híbrido

- **O que foi alterado:** Removidas 3 faixas. Física em `useSnowboardPhysics` (yaw, speed, playerX, heightmap). `ProceduralSlope` + `CameraRig` na corrida. `WinterSceneMap` (OBJ) no lobby. `FreerideHUD` (pontos/fluxo/kmh/gates). Gates, spray/trilha. Fix `GlbModel` (sem dispose compartilhado; filtro shadow meshes). Mapa em `public/models/maps/winter-scene/`.
- **Por que foi alterado:** Alcançar gameplay freeride estilo referência (movimento livre + métricas).
- **Impacto no Sistema:** Controles: ←→/AD contínuos e drag touch. Timer base 60s. Ranking/RPC inalterados.

## [2026-08-15] — Snowboard: assets GLB + lobby de loadout

- **O que foi alterado:** 40 modelos `.glb` organizados em `public/models/` (characters, boards, collectibles, obstacles, environment). Catálogo `src/features/snowboard-game/config/assets.ts`, preload em `config/preload.ts`, componentes `GlbModel`, `CollectibleItem`, `ObstacleItem`, `EnvironmentProps`, `LobbySelector`, `LobbyPreview3D`. Store `useSnowboardLoadout` (personagem + prancha, persist localStorage). `Player.tsx` carrega GLB dinâmico via `useGLTF`.
- **Por que foi alterado:** Integrar assets 3D reais e lobby de seleção antes da corrida (Data Avalanche / Hardware Runner).
- **Impacto no Sistema:** Bundle 3D maior; preload no mount do canvas. Mountain Cabin `.obj` reservado (converter para GLB). Acesso em `/jogo/snowboard`.

## [2026-08-15] — Minigame Snowboard Data Run

- **O que foi alterado:** Feature `src/features/snowboard-game/` (R3F + Zustand), rota `/jogo/snowboard`, deps `three`/`@react-three/fiber`/`@react-three/drei`/`zustand`. Migration `20260830_snowboard_minigame.sql` (`snowboard_partidas`, `snowboard_melhores`, RPCs `finalizar_snowboard_partida` e `listar_ranking_snowboard`, `xp_fonte` `snowboard`). AppShell fullscreen para `/jogo/*`. Tipos em `database.ts`. Seção em `INFO_ARCH.md`.
- **Por que foi alterado:** Minigame arcade estilo endless runner no gelo, isolado da Arena, com ranking próprio e recompensas de XP/moedas.
- **Impacto no Sistema:** Aplicar migration no Supabase remoto. Acesso via URL direta `/jogo/snowboard` (sem botão no hub). Bundle 3D carregado sob demanda (`dynamic` + `ssr: false`).

## [2026-08-14] — Ícone circular Infoway (favicon + PWA)

- **O que foi alterado:** Nova logo branca em fundo preto aplicada como círculo em `public/icon-192x192.png`, `icon-512x512.png`, `favicon.png` / `favicon.ico`, `apple-touch-icon.png` e `icon-maskable-512x512.png`. Script `scripts/gen_app_icons.js`. Metadata em `src/app/layout.tsx`.
- **Por que foi alterado:** Pedido para usar a logo Infoway como ícone do navegador e do app instalado, em formato circular.
- **Impacto no Sistema:** Hard refresh / reinstalar o PWA para ver o ícone novo (cache agressivo de favicon).

## [2026-08-14] — Tutorial por área (primeira visita)


- **O que foi alterado:** Guia modal na 1ª visita de cada área (`AreaTourHost` + `AreaTourModal`); conteúdo em `tour-areas.ts`; progresso em `localStorage` (`infoplay-area-tours-v1`). Botão **Pular** bloqueado **15s** com aviso para não pular; **Avançar** sempre livre. Áreas: Aprender, Trilhas, Arena (+ Competição/Treino/Duelo/Ranking), Atividades (+ material/lista), Amigos, Perfil, Loja, Notificações.
- **Por que foi alterado:** Orientar alunos novos sobre o propósito e o uso de cada seção sem deixá-los perdidos.
- **Impacto no Sistema:** Só client-side. Para refazer um guia: limpar a chave `infoplay-area-tours-v1` no navegador (ou `resetAllAreaTours()`).

## [2026-08-14] — Arena: 40s para ordenação e enunciados longos


- **O que foi alterado:** Migration `20260829_arena_tempo_enunciado_longo_ordenacao.sql` (`arena_enunciado_linhas` / `arena_enunciado_e_grande`; `arena_tempo_max_seg` → 40s em `ordenacao_blocos` e enunciados com >3 linhas). UI de `OrdenacaoBlocosCard` com selo “Ordenar” e instruções claras. Espelho em `arena-scoring.ts` + `INFO_ARCH.md`.
- **Por que foi alterado:** Enunciados longos e ordenação pediam mais tempo de leitura/montagem.
- **Impacto no Sistema:** Novas partidas (Competição/Duelo/Sala) já usam 40s. Partidas em andamento mantêm o `tempo_max_seg` gravado.

## [2026-08-14] — Migration remota: duelo_convites + finalizar cancelado


- **O que foi alterado:** Aplicada via MCP `duelo_convites_e_finalizar_cancelado` no projeto `erwpykvdhqckdmtfjizw` (tabela `duelo_convites`, RPCs de convite, `criar_duelo` com `p_convite_id`, `finalizar_duelo` trata `cancelado`).
- **Por que foi alterado:** Remediações da auditoria ainda não estavam no banco remoto.
- **Impacto no Sistema:** Convites de duelo passam a ter fonte de verdade no servidor. Reiniciar o app / testar Desafiar amigo.

## [2026-08-14] — MCP Supabase do projeto

- **O que foi alterado:** `.cursor/mcp.json` aponta para o MCP hospedado do projeto `erwpykvdhqckdmtfjizw`. Credenciais de app (`NEXT_PUBLIC_SUPABASE_*`) ficam em `.env.local` (gitignored).
- **Por que foi alterado:** Conectar o Cursor ao Supabase InfoPlay via MCP.
- **Impacto no Sistema:** No Cursor: Settings → MCP → autenticar no Supabase (OAuth). A chave anon **não** autentica o MCP; ela serve só ao cliente Next.js.

## [2026-08-14] — Auditoria 100 usuários: remediações (Computador Online segue bloqueado)

- **O que foi alterado:**
  - Migration `supabase/migrations/20260828_duelo_convites_e_finalizar_cancelado.sql`: tabela `duelo_convites`, RPCs `registrar_convite_duelo` / `cancelar_convite_duelo` / `recusar_convite_duelo`; `criar_duelo` com `p_convite_id` idempotente; `finalizar_duelo` responde `cancelado` sem ficar preso em espera.
  - Duelo: botão “Sair da espera”, `pagehide` → `abandonar_duelo`, submit com lock anti-duplo, não inventa ranking se `finalizar_duelo` falhar.
  - Matchmaking: TTL de convite **entrante e sainte** pausa juntos; convite persistido no servidor antes do broadcast.
  - `ArenaTimer`: `onExpire` via ref (não reinicia o cronômetro a cada re-render).
  - Cadastro aluno: redeem falho após Auth → `needsCompletarCadastro` (não 400 opaco).
  - Trilhas: erro de `finalizar_quiz` visível com “Tentar de novo”.
  - Arena `multipla_selecao`: gabarito pós-resposta usa `resultCorrect` do servidor (sem flags `correta` nas alternativas).
  - Sala custom: `pagehide` abandona countdown/jogo/espera.
- **Por que foi alterado:** Remediações da auditoria de escala (~100 usuários); Computador Online permanece bloqueado por decisão explícita.
- **Impacto no Sistema:** **Aplicar a migration `20260828_…` no Supabase** antes de duelar — sem ela, `registrar_convite_duelo` falha ao desafiar amigo.

## [2026-08-14] — Avatares: Jasper, Charlotte e O Coisa transformado

- **O que foi alterado:** Henry Danger — Jasper (`Hero-jasper-s5.png`) e Charlotte (`Charlotte.png`); Quarteto Fantástico — O Coisa com a imagem MCU transformado (`Thing_Infobox.png`).
- **Por que foi alterado:** Pedido para trocar Jasper/Charlotte e usar o Coisa em forma rochosa.
- **Impacto no Sistema:** Recarregar o seletor de avatar.

## [2026-08-14] — Avatares só em live-action (sem desenho)

- **O que foi alterado:** Percy Jackson passou da ilustração Viria para o elenco da série Disney+; Jovens Titãs para fotos da série *Titans*; Família Addams para o elenco de *Wandinha*; O Coisa deixou de ser HQ. Removidos Red John (carinha desenhada) e Hora da Aventura do picker (a série é desenho).
- **Por que foi alterado:** Pedido explícito para não usar avatares em modo desenho.
- **Impacto no Sistema:** Recarregar o seletor de avatar.

## [2026-08-14] — Avatares das franquias: fotos reais dos personagens

- **O que foi alterado:** Removidos os fallbacks Dicebear genéricos. Os 10 pacotes passam a usar a foto de infobox da wiki de cada personagem (Fandom) — Patrick Jane, Robin/Estelar/Ravena, Harry/Hermione, Percy/Annabeth, Carly/Sam, Phoebe/Max, Kid Danger/Captain Man, Wandinha/Mortícia, Finn/Jake, Mr. Fantastic etc. Rony Weasley recolocado; O Coisa e Rei Gelado via Wikimedia quando a wiki falhou.
- **Por que foi alterado:** Os avatares anteriores não tinham nada a ver com as franquias (bonecos genéricos).
- **Impacto no Sistema:** Recarregar o picker de avatar. Quem já salvou um Dicebear antigo precisa escolher de novo.

## [2026-08-13] — Duelo: velocidade + nível aleatório + avatares

- **O que foi alterado:**
  - Pontuação por velocidade já existia no RPC (`arena_calc_pontos_duelo`); a UI de duelo/sala agora **soma todos os pontos** (incluindo erro/timeout) e deixa claro o bônus por tempo.
  - Nível **Aleatório** no desafio de amigo e na revanche; `criar_duelo` recebe `NULL` nesse caso (misto).
  - Sala personalizada: escolha Básico / Intermediário / Avançado / Aleatório; migration `20260827_sala_custom_dificuldade.sql` (coluna `sala_custom.dificuldade` + RPCs).
  - Avatares das 10 franquias novas: URLs Fandom corrigidas onde possível; fallback Dicebear; picker com `referrerPolicy="no-referrer"` para carregar CDN.
- **Por que foi alterado:** Pedido de scoring por velocidade, níveis na sala/duelo e imagens quebradas (paths 404 no Fandom).
- **Impacto no Sistema:** Migration já aplicada no remoto InfoPlay; ambientes locais precisam rodar `20260827_sala_custom_dificuldade.sql`.

## [2026-08-13] — Cadastro em etapas + duelo refresh/reenvio + avatares

- **O que foi alterado:**
  - Cadastro aluno: `StudentCadastroWizard` (Código → Turma → Conta) ligado em `AuthForms.tsx` no lugar do formulário único.
  - Duelo/amigos: botão **Atualizar página** em `ArenaSocialArea`; após **3s** (`CONVITE_REENVIO_MS`) libera novo convite (`podeReenviarConvite`); `reconectarLobby` remonta o canal Realtime; novo envio cancela o anterior.
  - Avatares: deps no `package.json` raiz + franchises no `AvatarPicker` (Séries): O Mentalista, Jovens Titãs, Harry Potter, Percy Jackson, iCarly, The Thundermans, Henry Danger, Família Addams, Hora da Aventura, Quarteto Fantástico (pacotes sob `packages/*-avatars`).
- **Por que foi alterado:** Cadastro longo demais numa tela; convite de duelo às vezes travava sem sair/entrar; expandir catálogo de avatares pedido.
- **Impacto no Sistema:** Rodar `npm install` para linkar os novos pacotes locais. Sem migration.

## [2026-08-13] — Pacotes de avatares (9 franchises)

- **O que foi alterado:** Criados 9 pacotes sob `packages/` no padrão `mentalist-avatars` (`package.json` + `characters.ts` + `index.ts`): `teen-titans-avatars`, `harry-potter-avatars`, `percy-jackson-avatars`, `icarly-avatars`, `thundermans-avatars`, `henry-danger-avatars`, `addams-family-avatars`, `adventure-time-avatars`, `fantastic-four-avatars`. URLs via Fandom CDN; getters `get*Avatar` / `is*AvatarUrl`.
- **Por que foi alterado:** Expandir o catálogo de avatares por franchise, sem alterar `AvatarPicker` nem o `package.json` raiz (wiring pelo parent).
- **Impacto no Sistema:** Pacotes prontos para consumo; ainda não wired no picker/root.

## [2026-08-13] — Remoção de contas de alunos (pedido operacional)

- **O que foi alterado:** Removidos do remoto (`auth.users` + `profiles` e dados em cascata) os usernames: `beatriz_ss`, `bia_ty`, `catarina007`, `isabela_c` (Isabela Campos), `leandroz71`, `leandrox77`.
- **Por que foi alterado:** Solicitação explícita para retirar essas contas do banco.
- **Impacto no Sistema:** Progresso, arena, amizades e demais FKs com `ON DELETE CASCADE` desses profiles foram limpos junto.

## [2026-08-13] — Seed Hebert Google Workspace (PDF) + variantes

- **O que foi alterado:**
  - Migrations `supabase/migrations/20260826_seed_hebert_workspace.sql` e `20260826_hebert_workspace_variantes.sql`; geradores `scripts/gen_hebert_workspace_{seed,variantes}.mjs`.
  - Módulo **4. Workspace na prática (Hebert)** (`a2a2…700`): **8×5 = 40** questões (`c9c9…` / alts `d2d2…`) + **24** variantes (`e5e5…` / `e4e4…`, `semanas_apos` 2/3) — Drive/permissões, Gmail, Calendar, Forms→Sheets, Admin.
  - Aplicado no remoto InfoPlay via MCP.
- **Por que foi alterado:** Ampliar a trilha `workspace` (~33 qs) com Gmail operacional, Calendar e admin, sem adiar o lote de 40.
- **Impacto no Sistema:** Trilha `workspace` passa a **73** questões. Variantes entram na revisão espaçada.

## [2026-08-13] — Seed Hebert PowerPoint (PDF) + variantes (sem adiar o lote)

- **O que foi alterado:**
  - Migrations `supabase/migrations/20260825_seed_hebert_powerpoint.sql` e `20260825_hebert_powerpoint_variantes.sql`; geradores `scripts/gen_hebert_ppt_{seed,variantes}.mjs`.
  - As 23 páginas antes em **adiar** entraram no seed (atalhos Ctrl, hiperlink/tema/timing, etc.); fora só clones literais **57≡56** e **106≡105** (+ eco 99 já coberto pelo Mestre).
  - Aplicado via MCP: módulo **4. PowerPoint na prática (Hebert)** (`a2a2…690`) — **20×5 = 100** questões (`b7b7…` / alts `b6b6…`) + **24** variantes (`b5b5…` / `b4b4…`, `semanas_apos` 2/3).
- **Por que foi alterado:** Incluir o PDF inteiro (pedido: não adiar as 23) e fechar revisão espaçada com variantes em outros formatos.
- **Impacto no Sistema:** Trilha `powerpoint` passa a **132** questões. Rodar/aplicar as migrations `20260825_*` se outro ambiente precisar do mesmo lote.

## [2026-08-13] — Seed Hebert Excel (PDF) + variantes espaçadas

- **O que foi alterado:**
  - Migration `supabase/migrations/20260824_seed_hebert_excel.sql`: módulo **5. Excel na prática (Hebert)** — **15×5 = 75 questões** (`c6c6…` / alts `c5c5…`).
  - Migration `supabase/migrations/20260824_hebert_excel_variantes.sql`: **24** variantes (`a7a7…` / `a6a6…`) com `semanas_apos` 2/3.
  - Geradores `scripts/gen_hebert_excel_*.mjs`; overlaps saturados adiados (célula, =, MÉDIA, MÁXIMO, contas triviais).
  - Aplicado no remoto InfoPlay (módulo `a2a2…680`).
- **Por que foi alterado:** Ampliar Excel com $, SE/E/OU, CONT.SE/SOMASES, filtro, erros e MÉDIASE, sem clonar fundamentos já no banco.
- **Impacto no Sistema:** Trilha `excel` ganha módulo Hebert (ordem 4). Variantes entram na revisão espaçada.

## [2026-08-13] — Apply remoto: seed Hebert Word + variantes

- **O que foi alterado:**
  - Aplicados via Supabase MCP (`execute_sql`) os lotes `atividades/_hebert_word_mod.sql`, `_hebert_word_qs_1–3.sql`, `_hebert_word_alts_1–4.sql`, `_hebert_word_var.sql`.
  - Módulo **5. Word na prática (Hebert)** (`a2a2…670`) na trilha Word: 15 lições, 75 questões (`d7d7…`), 233 alternativas (`d6d6…`), 24 variantes (`e7e7…`) + 80 `variante_alternativas` (`e6e6…`).
- **Por que foi alterado:** Materializar no banco remoto InfoPlay o conteúdo Hebert Word já preparado localmente (incluindo revisão por variantes).
- **Impacto no Sistema:** Verificação: qs=75, alts=233, vars=24, licoes=15, módulo presente. Migrations locais `20260823_seed_hebert_word.sql` / `20260823_hebert_word_variantes.sql` espelham o mesmo conteúdo.

## [2026-08-13] — Seed Hebert Segurança (PDF IPD) + variantes espaçadas

- **O que foi alterado:**
  - Migration `supabase/migrations/20260822_seed_hebert_seguranca.sql`: módulo **4. Segurança digital (Hebert)** na trilha `seguranca_informacao` — **15 lições × 5 = 75 questões** (`f8f8…` / alts `f9f9…`) a partir de `QUESTÕES IPD.pdf` (conteúdo = segurança, não IPD).
  - Migration `supabase/migrations/20260822_hebert_seguranca_variantes.sql`: **24** `questao_variantes` (`b8b8…`) + **74** `variante_alternativas` (`b9b9…`) em outros formatos (lacuna / digitada / VF / MC) com `semanas_apos` 2 ou 3.
  - Geradores `scripts/gen_hebert_seguranca_seed.mjs`, `scripts/gen_hebert_seguranca_variantes.mjs`; inventário/decisões já em `atividades/_hebert_ipd_*`.
  - Aplicado no remoto InfoPlay (módulo `a2a2…640`, lições `650–664`).
- **Por que foi alterado:** Colocar o lote Hebert de segurança na trilha correta, com formas pedagógicas e pares do mesmo conceito espaçados ≥3 lições; variantes para revisão por tempo (como no Windows).
- **Impacto no Sistema:** Trilha `seguranca_informacao` passa a ter o módulo Hebert (ordem 3). Variantes entram em `revisoes_pendentes` via `agendar_revisoes_tentativa`. Páginas 38 e 72 do PDF foram omitidas (redundantes) para fechar múltiplo de 5.

## [2026-08-13] — Variantes Hebert Windows (outros formatos + revisão por tempo)

- **O que foi alterado:**
  - Migration `supabase/migrations/20260821_hebert_windows_variantes.sql`: **24** `questao_variantes` + **84** `variante_alternativas` reescrevendo conceitos Hebert (lacuna / digitada / VF / MC).
  - Gerador `scripts/gen_hebert_windows_variantes.mjs`; relatório `atividades/_hebert_windows_variantes_report.json`.
  - Aplicado no remoto InfoPlay (`hebert_windows_variantes`).
- **Por que foi alterado:** Mesmo conceito em outro modelo; entra na revisão espaçada via `semanas_apos` (2≈14 dias, 3≈21 dias) quando o aluno acerta a origem no Aprender.
- **Impacto no Sistema:** 60 questões Hebert no caminho + 24 variantes no fluxo `revisoes_pendentes` / `agendar_revisoes_tentativa`. Não cria lições novas.

## [2026-08-13] — Apply remoto: Hebert Q+A, checkbox 61QCB, RPCs duelo/IPD/purge

- **O que foi alterado:**
  - Seeds remotos via Supabase MCP: `seed_hebert_windows_questoes` (só `INSERT questoes` de `_chunk_hebert_1.sql`), `seed_hebert_windows_alternativas` (`_chunk_hebert_2.sql`), checkbox 61QCB em partes (`seed_checkbox_61qcb_*` a partir de `_chunk_checkbox_full.sql`).
  - RPCs: `duelo_dificuldade_filtro`, `ipd_duelo_sem_avancado` (apply + `execute_sql` por colisão de version), `purge_demo_e_ranking_professor`.
- **Por que foi alterado:** Materializar no DB remoto o conteúdo já preparado em arquivos locais e alinhar filtros de Duelo/Treino + purge demo.
- **Impacto no Sistema:** Verificação esperada: `multipla_selecao` no enum; Hebert 60 qs / 218 alts; 61 `multipla_selecao`; módulo Hebert `a2a2…630` presente.

## [2026-08-13] — Seed checkbox 61QCB (questões + alternativas)

- **O que foi alterado:** Aplicados via Supabase MCP os lotes `atividades/_cbq1.sql`–`_cbq3.sql` e `_cba1.sql`–`_cba4.sql` (migrations `seed_checkbox_61qcb_qs_*` / `seed_checkbox_61qcb_alts_*`; `_cbq3` e `_cba3` via `execute_sql` por colisão de `schema_migrations`).
- **Por que foi alterado:** Completar o seed de questões `multipla_selecao` (61QCB) e alternativas associadas no banco remoto.
- **Impacto no Sistema:** Verificação: `multipla_selecao` no enum; 61 questões checkbox; 80 IDs `c8c8c8c8%`; 298 alts `c9c9c9c9%`. Hebert permanece (60 qs / 218 alts).

## [2026-08-13] — Seed Hebert Windows (PDF) — só trilha windows

- **O que foi alterado:**
  - Migration `supabase/migrations/20260820_seed_hebert_windows.sql`: módulo **5. Windows na prática (Hebert)** — **12 lições × 5 = 60 questões** (`windows`) a partir de `QUESTÕES WINDOWS.pdf`.
  - Inventário/decisões: `atividades/_hebert_windows_*.json|md|txt`; gerador `scripts/gen_hebert_windows_seed.mjs`.
  - Fila segurança (Firewall, Defender, Hello, BitLocker, UAC p.48–49/64–67) em `atividades/_hebert_windows_fila_seguranca.json` — **não** seedada aqui.
- **Por que foi alterado:** Aproveitar material do Hebert sem saturar conceitos já cobertos; MC A–E viraram 4 opções; pares Snap/monitores/energia/arrastar espaçados ≥3 lições.
- **Impacto no Sistema:** Aplicar a migration no Supabase. Segurança fica para seed futuro em `seguranca_informacao`. Itens adiados (Secure Boot, NTFS efetivas, netstat) e saturados (Win+E, Task Manager clone, etc.) fora deste lote.

## [2026-08-12] — Checklist professor: nomes longos não engolem as ATVs

- **O que foi alterado:** `ProfessorAlunosChecklistHub` — coluna Aluno com largura máxima (~7.5–9rem); nome quebra em até 2 linhas (`line-clamp-2` + `break-words`); `@username` continua truncado; título completo no hover.
- **Por que foi alterado:** Nomes grandes empurravam o checklist da direita e apertavam as colunas de atividades.
- **Impacto no Sistema:** Só UI do hub do professor; sem migration.

## [2026-08-12] — IPD: tirar Turing/Ada/prog do jogo e do duelo

- **O que foi alterado:**
  - Migration `supabase/migrations/20260812_ipd_duelo_sem_avancado.sql`: apaga questões Turing / Ada / Python-Java-Assembly (e “programador”); desativa lições Turing/Ada.
  - Corrige `arena_quiz_ids_redes()` (pós-reorg: quizzes `500–504` + módulo Redes).
  - Novo `arena_quiz_ids_fora_duelo()` + filtro de enunciado: Duelo/Treino **não** sorteiam redes, armazenamento técnico nem programação no IPD.
  - `arena_questoes` e `arena_questoes_por_trilha` atualizados (Competição continua podendo usar redes só na última via `iniciar_arena_competitiva`).
- **Por que foi alterado:** Aluno do IPD básico via questões de redes/manutenção/programação no desafio entre amigos — conteúdo que ainda não aprenderam; após a reorg o filtro antigo de redes apontava para quizzes errados.
- **Impacto no Sistema:** Aplicar a migration no Supabase. Se faltar pergunta no nível escolhido do duelo IPD, o RPC já retorna erro claro.

## [2026-08-12] — Remover demos + ranking “Meus alunos” (professor)

- **O que foi alterado:**
  - Migration `supabase/migrations/20260812_purge_demo_e_ranking_professor.sql`: apaga contas `demo_aluno*` / `@demo.infoway.local` / UUIDs `c1000000-…`, remove turmas demo `b1000000-…` vazias, dropa `seed_infoway_demo_alunos()`.
  - `listar_ranking_arena('turma')` para teacher/admin lista alunos via `listar_alunos_do_professor`.
  - UI `ArenaRankingSection`: aba **Meus alunos** (em vez de Minha turma) para professor/admin; aba liberada sem precisar de `turma_id` no perfil.
- **Por que foi alterado:** Tirar contas fictícias do ranking/jogo; professor enxerga ranking dos próprios alunos.
- **Impacto no Sistema:** Aplicar a migration no Supabase (SQL Editor ou CLI). Contas reais não entram no critério de purge. Não rode mais `seed_demo_alunos.sql`.

## [2026-08-12] — Duelo: nível das perguntas + cancelar convite

- **O que foi alterado:**
  - Migration `supabase/migrations/20260812_duelo_dificuldade_filtro.sql`: `arena_questoes_por_trilha` e `criar_duelo` aceitam `p_dificuldade` (básico/intermediário/avançado) e sorteiam só questões daquele nível.
  - UI Desafiar (assunto → nível); convite/revanche levam `dificuldade`; modal do desafiado mostra o nível.
  - Botão **Cancelar envio** após mandar desafio (card do amigo, área social, revanche) — broadcast `convite_cancelado` fecha o modal do oponente e limpa o estado local.
- **Por que foi alterado:** Permitir calibrar a dificuldade do duelo entre amigos; evitar ficar preso em “aguardando” quando o convite buga e só volta com F5.
- **Impacto no Sistema:** Aplicar a migration no Supabase. Sem nível suficiente no assunto, `criar_duelo` retorna erro claro. Sala custom continua mista (sem filtro de nível).

## [2026-08-12] — Ícone PWA = logo circular da entrada

- **O que foi alterado:**
  - `public/icon-192x192.png`, `public/icon-512x512.png` regenerados a partir de `public/logo-infoplay.png` (logo que gira no splash).
  - Novos `public/icon-maskable-512x512.png` (zona segura ~80%) e `public/apple-touch-icon.png` (180×180).
  - `public/manifest.json` com `purpose: any` / `maskable`; `src/app/layout.tsx` aponta Apple Touch para o novo asset.
- **Por que foi alterado:** O app instalável usava ícones antigos/pesados; o usuário pediu a mesma logo circular da entrada do jogo.
- **Impacto no Sistema:** Só assets + metadata PWA. Em instalação já feita, pode ser preciso desinstalar/reinstalar ou limpar cache para o SO atualizar o ícone.

## [2026-08-06] — Seed 61QCB checkbox + variantes espaçadas

- **O que foi alterado:**
  - `atividades/_checkbox_61_parsed.json`: gabarito SOMA corrigido para opções **1, 3 e 4**; questão “hiperlinks no Word” movida de `windows` → `word`.
  - Migration `supabase/migrations/20260819_seed_checkbox_61qcb.sql`: 61 `multipla_selecao` + 19 variantes (VF/lacuna/digitada/MC/ordenação) em novos módulos/lições (5q) nas trilhas ipd/windows/word/excel.
  - Gerador `scripts/gen_checkbox_61_seed.js` e relatório `atividades/_checkbox_61_seed_report.json`.
- **Por que foi alterado:** Ingestão do PDF 61QCB com checkbox nativo; revisão espaçada (≥3 lições) sem saturar conceitos já cobertos; corrigir dois erros de conteúdo do material.
- **Impacto no Sistema:** Aplicar no Supabase, nesta ordem: `20260807_multipla_selecao.sql` (enum) → `20260819_seed_checkbox_61qcb.sql`. MCP remote auth falhou nesta sessão — migrations locais prontas. Contagens: ipd 15 / windows 15 / word 16 / excel 15 checkbox; +19 variantes.

## [2026-08-06] — Modalidade `multipla_selecao` (checkbox)

- **O que foi alterado:**
  - Migration `supabase/migrations/20260807_multipla_selecao.sql`: enum `questao_tipo` + `multipla_selecao`; `questao_resposta_correta` compara conjunto exato via `alternativa_ids`; `arena_tipos_questao` e tempo 32s.
  - UI `MultiplaSelecaoCard` (marcar várias + Enviar); wired em quiz/Arena/duelo/sala.
  - Validação cliente `validate-answer.ts`; admin `QuestionForm` com checkboxes de gabarito; tipos/labels/INFO_ARCH/`.cursorrules`.
- **Por que foi alterado:** Preparar o ambiente para questões em que o aluno precisa marcar mais de uma alternativa correta antes de enviar.
- **Impacto no Sistema:** Aplicar a migration no Supabase. Ainda sem seed de conteúdo — só infraestrutura. Gabarito exige ≥2 alternativas `correta = true`.

---

## [2026-07-31] — Teste: remover borda do badge de patente

- **O que foi alterado:** `PatenteBadge` sem `rounded-full` / `border` / classes de brilho no chip (só ícone + “Patente Nome”).
- **Por que foi alterado:** Teste visual na Arena — a borda circular em volta do ícone e do nome (ex.: Desafiante) atrapalhava a leitura.
- **Impacto no Sistema:** Só UI; fácil reverter. Card externo da liga (`ArenaLeagueHeader`) mantém a borda do card.

---

## [2026-07-31] — Mobile: topo compacto + menu ⋯

- **O que foi alterado:** `TopStatsBar` no mobile mostra só XP / moedas / ofensiva / patente + botão **⋯**; Loja, Notificações, Sons e Painel professor abrem em bottom sheet. Desktop mantém ações inline. `ProfessorPanelLink` ganhou variant `menu`.
- **Por que foi alterado:** No celular a barra superior quebrava com muitos chips/botões; navegação principal continua na bottom nav.
- **Impacto no Sistema:** Só UI do AppShell; sem migration. Badge de não lidas aparece no ⋯.

---

## [2026-07-27] — Professor: rótulos ATV no checklist

- **O que foi alterado:** Labels do checklist e do feed recente de `Aula N` para `ATV N` (hub, detalhe do aluno e `aula_label` em `professor-alunos-checklist.ts`).
- **Por que foi alterado:** Alinhar a nomenclatura à linguagem de atividades do InfoPlay.
- **Impacto no Sistema:** Só UI/texto; sem migration.

---

## [2026-07-27] — Professor: checklist com recentes + separação por matéria

- **O que foi alterado:**
  - Hub `/professor`: seção **Atividades enviadas recentemente** acima do checklist (aluno, aula/matéria, turma, tempo relativo); filtro de turma também aplica ao feed.
  - Checklist horizontal e detalhe do aluno: colunas/listas agrupadas por trilha (IPD, Windows, Word…), com barra vertical/horizontal entre matérias e numeração de aula por matéria.
  - `turma-checkins.ts` passa a carregar `modulo`/`trilha` e ordenar por trilha → módulo → `ordem_global`.
  - `professor-alunos-checklist.ts`: `gruposPorMateria`, `fetchAtividadesEnviadasRecentemente`, labels curtos de matéria.
  - UI: `ProfessorAlunosChecklistHub`, `ProfessorAlunoChecklistDetailView`, `professor/page.tsx`.
- **Por que foi alterado:** Professor precisa ver entregas recentes de uma olhada e distinguir visualmente as matérias no grid de aulas (barra como divisor de coluna).
- **Impacto no Sistema:** Sem migration. Continua só `atividade_respostas` / atividades ativas (sem Arena). Feed limitado a ~12 entregas das turmas do professor.

---

## [2026-07-27] — Professor: checklist de alunos por turma + voltar ao painel

- **O que foi alterado:**
  - `PanelHubBackLink` nos layouts professor/gestor/painel — "Voltar" vai ao hub (`/professor`, `/gestor`, `/painel`), não ao jogo; footer mantém "Ir para o jogo".
  - Removido `BackLink` "Voltar ao jogo" → `/aprender` do layout do professor.
  - Hub `/professor` redesenhado: checklist de atividades com filtro por turma, grid Aluno × Aula N (✓/✗), barra de progresso %.
  - Nova rota `/professor/alunos/[alunoId]` com checklist detalhado do aluno.
  - Data layer `src/lib/data/professor-alunos-checklist.ts` (reusa `loadTurmasChecklistData` / `atividade_respostas`, sem Arena).
  - Componentes `ProfessorAlunosChecklistHub`, `ProfessorAlunoChecklistDetailView`.
- **Por que foi alterado:** Botão voltar dos painéis não deve expulsar para o jogo; professor precisa ver progresso de atividades dos seus alunos agrupado por turma, no estilo do mock de checklist.
- **Impacto no Sistema:** Sem migration. Professores só veem alunos das turmas vinculadas (`professor_id` / `professor_nome`). Marcar atividades em lote continua no Painel Dev (`/painel/atividades`).

---

## [2026-07-27] — Chat: censura de palavras ofensivas (estilo jogos)

- **O que foi alterado:**
  - Dependência `profanity-guard` (PT-BR + EN, zero deps, detecção de leetspeak).
  - `src/lib/social/chat-filter.ts` — `censurarTextoChat` substitui termos por `*`.
  - `POST /api/chat/mensagem` — censura no servidor antes de gravar em `mensagens_amigos`.
  - `AmigoChat.tsx` — preview censurado na tela + envio via API (não insert direto).
- **Por que foi alterado:** Ambiente escolar/jogo — palavras inadequadas devem aparecer censuradas (como Roblox/Minecraft), não cruas no chat entre alunos.
- **Impacto no Sistema:** Rodar `npm install`. Sem migration. Mensagens antigas também são censuradas na exibição. Lista customizável via `addWords`/`whitelist` em `chat-filter.ts`.

---

## [2026-07-24] — Painel: progresso detalhado de atividades por aluno

- **O que foi alterado:**
  - Nova rota `/painel/detalhado` + `/painel/detalhado/[alunoId]` com árvore real `módulos → atividades → questões`.
  - Data layer `src/lib/data/painel-detalhado.ts` (`listAlunosParaDetalhado`, `fetchDetalheAluno`) usando `atividade_respostas.respostas_json` por id de questão.
  - UI: `PainelDetalhadoAlunosList.tsx`, `PainelDetalhadoAlunoView.tsx`; nav/hub do Super Painel com item/card **Detalhado**.
  - Turmas: checklist voltou a chips planos (`turma-checkins.ts` / `AlunoCheckinsBar`); link opcional “Detalhado” no painel de turmas.
- **Por que foi alterado:** O agrupamento por módulo em Turmas confundia; o detalhe módulo/atividade/questão precisa de página própria, só de Atividades (não Arena).
- **Impacto no Sistema:** Sem migration. Acesso restrito ao Painel Dev (mesmo layout). Gestor/professor de turmas mantêm overview plano; detalhe fino só em `/painel/detalhado`.

---

## [2026-07-24] — Painel: alunos por turma e check-ins por módulo

- **O que foi alterado:**
  - `PainelAlunosView.tsx`: lista de alunos agrupada por turma (cabeçalho professor · dia · horário).
  - `turma-checkins.ts`: carrega `modulo`/`trilha` das atividades; helper `groupAtividadesCheckinByModulo`.
  - `AlunoCheckinsBar` (`AdminForms.tsx`): chips de check-in separados por módulo (com trilha no subtítulo).
- **Por que foi alterado:** Facilitar leitura no painel — alunos por turma e progresso de atividades por módulo.
- **Impacto no Sistema:** UI do painel/gestor/professor em turmas-checklist; sem migration.

---

## [2026-07-24] — Ajuste: critérios de `ordenacao_blocos`

- **O que foi alterado:** `INFO_ARCH.md` e `.cursorrules` — ordenação válida também para ordem temporal, velocidade/prioridade, funções/sintaxe (não só passo a passo); continua proibida ordem arbitrária.
- **Por que foi alterado:** Feedback pedagógico: ordenar “quem vem primeiro”, magnitudes e pedaços de função faz sentido além de procedimentos de menu.
- **Impacto no Sistema:** Só documentação/regras para seeds futuros; conteúdo Word no banco não foi revertido automaticamente.

---

## [2026-07-24] — Pedagogia: `resposta_digitada` + Word espaçado

- **O que foi alterado:**
  - [`INFO_ARCH.md`](INFO_ARCH.md) + [`.cursorrules`](.cursorrules): revisão espaçada (≥3 lições entre variantes), títulos amplos, distratores controversos, `ordenacao_blocos` só procedural, tipo `resposta_digitada` (só básico, sem chips).
  - Migrations: `20260724_resposta_digitada.sql` (enum + `arena_tipos_questao` + `questao_resposta_correta`) e `20260724_word_pedagogia_espacada.sql` (redistribuição Word + qualidade); helpers `scripts/_word_pedagogia_reorg.cjs` / `_word_pedagogia_compact.cjs`.
  - Frontend: `RespostaDigitadaCard.tsx`, wire em `QuizQuestionRenderer`, `validate-answer.ts`, `AdminForms`, types/validators/`professor-questoes`.
  - Word: 35 clusters com espaçamento ≥3; títulos amplos; 9 ordenações frágeis → digitar; piloto ~21 `resposta_digitada`; amostra de distratores reforçada. Continua **29×5**.
- **Por que foi alterado:** Variantes coladas e ordenações sem passo a passo deixavam o Aprender repetitivo/fácil; faltava modalidade só digitação para termos básicos.
- **Impacto no Sistema:** Arena/Duelo aceitam `resposta_digitada`. Pool `trilha_slug=word` inalterado em quantidade. Outras trilhas ainda não receberam o mesmo tratamento pedagógico.

---

## [2026-07-23] — Reorganizar Fase 1 (exceto Word): lições × 5 questões

- **O que foi alterado:**
  - Migration canônica `supabase/migrations/20260723_reorg_fase1_licoes_5q.sql` (+ helper `scripts/_reorg_fase1_licoes_5q.mjs`); aplicada no projeto `erwpykvdhqckdmtfjizw` (partes remotas: `reorg_fase1_licoes_5q`, `reorg_fase1_windows_5q`, `reorg_fase1_seguranca_5q`, `reorg_fase1_excel_licoes_5q`, `reorg_fase1_powerpoint_licoes_5q`, `reorg_fase1_workspace_licoes_5q`).
  - Redistribui questões ativas (sem apagar) em lições com **exatamente 5** Q (`ordem` 0–4):
    - `ipd` 16→**21** (105 Q ativas; 1 em Reserva)
    - `windows` 9→**9** (45 Q; 3 `pratica_windows` ficam na lição `Prática: Menu e Desktop` com `ativo=false`)
    - `seguranca_informacao` 6→**8** (40 Q; 3 em Reserva — trio disponibilidade)
    - `excel` 7→**8** (40 Q; 1 em Reserva)
    - `powerpoint` 5→**5** (25 Q; 4 em Reserva)
    - `workspace` 4→**5** (25 Q; 4 em Reserva)
  - **Word não alterado** (já 29×5).
  - Lições inativas `Reserva (reorg 5q)` (`900–904`) guardam remainders sem criar lição “magra”; Arena/Duelo seguem via `trilha_slug`.
  - Progresso: novas lições `locked`; desbloqueia próxima após `completed` mais avançada; 1ª lição de cada trilha preservada.
  - Simuladores `Prática Simulador%` permanecem `ativo=false` (sem novas Qs neles).
- **Por que foi alterado:** INFO_ARCH §6 exige 5 questões por lição no Aprender; completar o padrão já aplicado em Word nas demais trilhas da Fase 1.
- **Impacto no Sistema:** Totais `trilha_slug` inalterados (Arena/Duelo/Treino). Lições ativas do Aprender passam a ter sempre 5 Q. Remainders ficam só em Reserva inativa (ou prática Windows inativa).

---

## [2026-07-23] — Reorganizar Word: 29 lições × 5 questões

- **O que foi alterado:**
  - Migration `supabase/migrations/20260723_reorg_word_licoes_5q.sql` (aplicada no projeto `erwpykvdhqckdmtfjizw`): redistribui as **145** questões ativas da trilha `word` em **29** lições com **exatamente 5** questões cada (`ordem` 0–4).
  - Reusa lições/quizzes `021–027`; cria `400–421` (lições + quizzes).
  - 3 módulos temáticos: Interface e Primeiros Passos (10), Layout e Estrutura (10), Recursos Avançados e ABNT (9, com boss final).
  - Progresso: novas lições entram `locked` para quem já tem progresso Word; desbloqueia a próxima ativa após a `completed` mais avançada.
  - Helper `scripts/_reorg_word_lessons.mjs` (geração/consulta da fatia linear).
  - **Não** apaga questões; simuladores `Prática Simulador%` permanecem `ativo = false` (4 Qs inativas).
- **Por que foi alterado:** INFO_ARCH §6 exige 5 questões por lição no Aprender; Word estava com poucas lições “inchadas” (ex.: 48 Qs numa única). Maximiza a trilha e prepara escala até ~100 lições.
- **Impacto no Sistema:** Arena/Duelo/Treino seguem com **~149** questões `trilha_slug='word'` (145 ativas + 4 do simulador). Alunos mid-trail: 1ª lição (`021`) preservada; quem já concluiu a antiga 1ª continua com a próxima `available`. Outras trilhas (Excel, PPT, etc.) ainda têm densidade alta e precisam do mesmo tratamento depois.

---

## [2026-07-23] — Suspender práticas com simulador nas trilhas

- **O que foi alterado:**
  - Coluna `licoes.ativo` (default `true`); **16** lições `Prática Simulador%` com `ativo = false` (IPD, Segurança, Word, Excel, PowerPoint, Workspace).
  - View `progresso_trilhas`, RPC `get_progresso_trilhas_aluno` e `finalizar_quiz` ignoram/pulam lições inativas.
  - `learn-core.ts` só lista lições `ativo = true`.
  - Migration `supabase/migrations/20260723_suspender_praticas_simulador.sql`; alunos parados no simulador são desbloqueados para a próxima lição ativa.
- **Por que foi alterado:** Simulador ainda não está pronto — não deve aparecer nem travar o progresso das trilhas.
- **Impacto no Sistema:** Modo Computador Online já estava bloqueado na UI. Para reativar: `UPDATE licoes SET ativo = true WHERE titulo ILIKE 'Prática Simulador%'`.

---

## [2026-07-23] — Seed Rayane 45×3 (trilhas Word + correlatas)

- **O que foi alterado:**
  - Migration `supabase/migrations/20260723_seed_rayane_45x3_trilhas.sql`: **135** novas `questoes` (45 conceitos × 3 formas: `multipla_escolha` → `complete_lacuna` → `ordenacao_blocos`) + **479** `alternativas`.
  - **35** conceitos WORD → trilha `word` (**105** linhas), distribuídas em: Conhecendo o Word; Fontes/Estilos; Configurar Página; Colunas/Bordas; Tabelas; Modelos/Acadêmico.
  - **10** não-Word no destino correto: IPD (4+2 teclado em Periféricos), Excel (1), Workspace (1), Segurança (2) → **30** linhas.
  - Helper `atividades/_seed_rayane_word.js` (gera o SQL a partir de `_rayane_usable.json` + `rayane-extracted.txt`); relatório `atividades/_rayane_seed_report.json`.
  - IA/IoT permanece fora (reservado em `rayane-ia-iot-reservado.md`).
- **Por que foi alterado:** Aproveitar as 45 questões usáveis do PDF Rayane com evolução pedagógica completa, priorizando a trilha Word sem forçar IPD/Excel/Workspace/Segurança nela.
- **Impacto no Sistema:** Conteúdo já aplicado no Supabase `erwpykvdhqckdmtfjizw` (execute_sql + marker migration `seed_rayane_45x3_trilhas`). Arena/Duelo/Treino passam a poder sortear as novas questões das 7 trilhas. Lições Word ficam com mais de 5 questões (mesmo padrão de seeds PDF anteriores). Sem colunas novas; sem misturar com `atividades`.

---

## [2026-07-23] — Painéis: códigos moedas, restrições professor, turmas/checklist

- **O que foi alterado:**
  - Migration `20260723_painel_codigos_moedas_gestor.sql`: tipo `bonus_moedas` em `painel_codigos`; RPCs `painel_criar_codigo` (parâmetro `p_tipo`), `painel_listar_codigos`, `resgatar_codigo_painel` (credita `profiles.moedas`); helper `painel_pode_gerir_codigos()` (Dev + Gestor).
  - `PainelCodigosView`: abas Pontos Arena, Códigos de moedas e placeholder **Muito em breve** (QR prêmios); rotas `/painel/codigos` e `/gestor/codigos`.
  - Professor: removidos ranking Arena (`ProfessorRankingSection`), nav/card de Perguntas; `/professor/questoes` redireciona; turmas filtradas só do professor + criar turma própria.
  - Dev/Gestor: `/painel/questoes`, `/gestor/questoes` (edição de quizzes); `/painel/turmas`, `/gestor/turmas/checklist` com filtro por turma/professor e checklist `atividade_respostas` por aluno (`AdminTurmasChecklistView`, `loadTurmasChecklistData`).
  - `/resgatar`: exibe moedas ou PA conforme tipo do código.
- **Por que foi alterado:** Separar operações escolares (atividades/turmas) de Arena/quiz editing; centralizar gestão de conteúdo no Dev/Gestor; habilitar códigos resgatáveis de moedas sem misturar com tabelas Arena.
- **Impacto no Sistema:** Rodar migration no Supabase (`painel_codigos_moedas_gestor`). Gestor cria só códigos de moedas; Dev cria Arena + moedas. Professores não editam questões nem veem ranking Arena.

---

## [2026-07-23] — Sidebar recolhível e footer do Gestor

- **O que foi alterado:** `PanelSidebarLayout` ganhou botão para recolher a sidebar no desktop (preferência em `localStorage` `infoplay-panel-sidebar-collapsed`) e barra com hambúrguer para reabrir; footer do layout `gestor` passa a incluir "Ir para o jogo" para todos e "Super Painel" para conta painel-dev.
- **Por que foi alterado:** Liberar espaço horizontal nos painéis admin e alinhar navegação do Gestor com Professor/Painel Dev (jogo + Super Painel para dev).
- **Impacto no Sistema:** Apenas UI client-side nos painéis que usam `PanelSidebarLayout`; sem migration.

---

## [2026-07-23] — Reserva IA/IoT do PDF Rayane (Kids)

- **O que foi alterado:** `atividades/rayane-ia-iot-reservado.md` com questões de IA/IoT do PDF Rayane; artefatos de análise `_rayane_*.json` (não importados no banco).
- **Por que foi alterado:** Separar conteúdo Kids; contar o que pode entrar nas trilhas sem duplicata.
- **Impacto no Sistema:** Nenhum no runtime — só arquivos em `atividades/`.

---

## [2026-07-23] — Fix: ícones do sidebar sem passar função Server→Client

- **O que foi alterado:** `PanelSidebarLayout` usa chaves de ícone (`"dashboard"`, `"clipboard"`, …) resolvidas no client; layouts professor/gestor/painel deixam de passar componentes Lucide.
- **Por que foi alterado:** Erro Next.js “Functions cannot be passed directly to Client Components” em `/professor` (ClipboardList, Sparkles, Gamepad2, etc.).
- **Impacto no Sistema:** Só painéis admin; visual dos ícones permanece igual.

---

## [2026-07-23] — Links Google Drive no Material digital

- **O que foi alterado:**
  - `src/lib/atividades/materiais-drive.ts`: mapa `MATERIAIS_DRIVE_URLS` (7 trilhas Fase 1) + lista `MATERIAIS_DIGITAIS` para a UI.
  - `src/app/(app)/atividades/material/page.tsx`: consome o config central; links abrem pasta do Drive em nova aba.
- **Por que foi alterado:** Disponibilizar apostilas e materiais de apoio por assunto nas 7 trilhas essenciais, conforme pastas compartilhadas no Google Drive.
- **Impacto no Sistema:** Apenas frontend; sem migration. Atualizar URLs futuras em `MATERIAIS_DRIVE_URLS` por slug.

---

## [2026-07-23] — Notificações de conquistas e moedas pendentes

- **O que foi alterado:**
  - Migration `20260723_notificacoes_conquistas_moedas.sql`: enum `conquista_moedas`; funções `notificar_moedas_conquistas_pendentes`, `limpar_notificacoes_conquista_moedas`, `sincronizar_notificacoes_conquistas`; `conceder_badges` enriquecido (payload com deep link + hint de moedas); `coletar_moedas_conquista` / `coletar_todas_moedas_conquistas` limpam lembretes ao coletar.
  - `TipoNotificacao` + `NotificacaoTypeIcon` (`conquista` → Medal, `conquista_moedas` → Coins).
  - `/notificacoes`: clique e botão "Ver conquistas" levam a `/perfil#conquistas`.
  - `BadgesList` com `id="conquistas"` e `scroll-mt-24` para âncora.
  - `AppShell` chama `sincronizar_notificacoes_conquistas` no carregamento (junto com `sincronizar_ofensiva`).
- **Por que foi alterado:** Avisar o aluno quando desbloqueia badge e lembrar moedas não coletadas em conquistas (`moedas_coletadas = false`), no sino e na lista — padrão server-side como demais notificações.
- **Impacto no Sistema:** Rodar migration no Supabase (`erwpykvdhqckdmtfjizw` já aplicada via MCP). Lembrete `conquista_moedas` no máximo 1×/24 h; suprimido por 2 h após desbloqueio recente. Coletar moedas remove lembretes pendentes.

---

## [2026-07-23] — Novo ícone de moeda dourada

- **O que foi alterado:** `public/icons/moeda.png` sobrescrito com arte de moeda dourada (fundo preto removido via sharp, trim, 152×160px PNG com alpha).
- **Por que foi alterado:** Atualizar visual da moeda no app sem alterar código React.
- **Impacto no Sistema:** Só asset; `MOEDA_ICON_SRC` (`/icons/moeda.png`) e componente `Coins` inalterados — TopStatsBar, Loja e conquistas refletem o novo ícone automaticamente.

---

## [2026-07-23] — Ícones de jogo nas notificações

- **O que foi alterado:**
  - Novo `NotificacaoTypeIcon` mapeia cada `TipoNotificacao` para ícones de `@/lib/icons/game`.
  - Página `/notificacoes` deixa de exibir emojis do campo `icone` e usa ícones tipados na lista.
  - Toasts (`StreakAlertToast`, `PedidoAmizadeToast`) e botão Recusar da lista passam a usar `CrossMark` em vez de Lucide `X`.
- **Por que foi alterado:** Unificar a UI de notificações com o visual de jogo já adotado em Arena, amigos, ofensiva e conquistas.
- **Impacto no Sistema:** Só UI; backend e campo `icone` no banco permanecem inalterados.

---

## [2026-07-23] — Conquistas: desbloqueadas vs bloqueadas no perfil

- **O que foi alterado:**
  - `fetchBadgesForProfile` em `badges.ts` passa a carregar o catálogo completo de `badges` e mesclar com `badges_usuario`, retornando `all` com `desbloqueado: true/false`.
  - `BadgesList` em `ProfileSections.tsx` exibe seções **Desbloqueadas** (cor, anel accent, coleta de moedas só para `isOwn`) e **A desbloquear** (grayscale, opacidade reduzida, cadeado e rótulo "Bloqueada", sem valores de moeda).
  - Páginas `perfil/page.tsx` e `perfil/[username]/page.tsx` passam `badgesList.all` em vez de só desbloqueadas.
- **Por que foi alterado:** Antes só apareciam conquistas já alcançadas — as pendentes nem eram listadas, então não havia contraste visual entre feito e a fazer.
- **Impacto no Sistema:** Só UI + leitura de dados no perfil; sem migration. Visitantes veem bloqueadas/desbloqueadas sem moedas; dono mantém coleta individual e "Coletar todas".

---

- **O que foi alterado:** `BadgesList` em `ProfileSections.tsx` — valores `+{recompensa_moedas}` e ícone `Coins` nos cards só aparecem quando `isOwn`; perfil público (`perfil/[username]`) já omitia `isOwn` (default `false`).
- **Por que foi alterado:** Recompensas em moedas são informação privada do dono da conta; visitantes devem ver apenas nome, ícone e data de desbloqueio.
- **Impacto no Sistema:** Só UI da seção Conquistas; coleta individual e barra "Coletar todas" continuam restritas ao dono.

---

## [2026-07-23] — Ajustes UI: moeda, selo professor e conquistas

- **O que foi alterado:**
  - Novo `MoedaInfoBadge` — clique no chip de moedas da `TopStatsBar` exibe "Info moeda".
  - `ProfileSections`: selo verificado no avatar menor; removido ao lado do nome no cabeçalho.
  - `BadgesList` (Conquistas): layout horizontal por linha, botão de resgate à direita, ícone `Coins` nos valores e botões de coleta.
- **Por que foi alterado:** Melhorar clareza da moeda no topo, reduzir redundância do selo professor no perfil e tornar a seção de conquistas mais legível em telas estreitas.
- **Impacto no Sistema:** Só UI; ranking/amigos mantêm o selo professor inalterado.

---

## [2026-07-23] — Ícone hexagonal de moedas

- **O que foi alterado:**
  - Asset `public/icons/moeda.png` (hexágono ouro/ciano, fundo transparente).
  - `Coins` em `game.tsx` passa a usar esse asset; TopStatsBar e Loja atualizados.
- **Por que foi alterado:** Pedido de ícone customizado para moedas.
- **Impacto no Sistema:** Só UI de saldo/preço.

---

## [2026-07-23] — Splash de entrada InfoPlay

- **O que foi alterado:**
  - Asset `public/logo-infoplay.png` (símbolo circular, fundo transparente).
  - `SplashScreen` / `EntrySplash` — zoom → giro 360° → zoom de entrada; uma vez por sessão.
  - Integrado em `src/app/(app)/layout.tsx`.
- **Por que foi alterado:** Pedido de animação de entrada no jogo.
- **Impacto no Sistema:** Só UI do app autenticado; não afeta auth/painéis.

---

## [2026-07-23] — Nomes públicos sem @ nas listas

- **O que foi alterado:** `profilePublicName` deixa de prefixar `@`; `LeaderboardList` idem.
- **Por que foi alterado:** Pedido — nomes no ranking/amigos sem arroba.
- **Impacto no Sistema:** Ranking, amigos, chat e demais usos de `profilePublicName`.

---

## [2026-07-23] — Selo professor no ranking/amigos + clique “Professor”

- **O que foi alterado:**
  - Asset `public/badges/verificado-professor.png` (P dourado brilhante, fundo transparente).
  - Novo `TeacherVerifiedBadge` — clique mostra a palavra **Professor** (sem navegar).
  - Selo só para `role === 'teacher'` (conta criada como professor).
  - Exibido no perfil (nome + avatar), ranking Arena e lista de amigos.
  - Migration `20260723_teacher_role_ranking_amigos.sql`: `listar_ranking_arena` e `listar_amigos` passam a incluir `role`.
- **Por que foi alterado:** Pedido de verificado visível ao lado do nome e identificação ao clicar.
- **Impacto no Sistema:** Migration aplicada no Supabase `erwpykvdhqckdmtfjizw`.

---

## [2026-07-23] — Troca temporária do selo professor

- **O que foi alterado:** `public/badges/verificado-professor.png` substituído pelo P mecânico/dourado enviado (fundo transparente).
- **Por que foi alterado:** Pedido de troca momentânea do verificado.
- **Impacto no Sistema:** Só asset; UI do perfil inalterada.

---

## [2026-07-23] — Selo professor sem círculo/fundo

- **O que foi alterado:** `verificado-professor.png` com fundo transparente; UI do badge sem `rounded-full`/borda/anel — só o ícone P.
- **Por que foi alterado:** Pedido de verificado limpo, sem círculo ao redor.
- **Impacto no Sistema:** Só asset + CSS do perfil.

---

## [2026-07-23] — Selo verificado de professor (ícone P dourado)

- **O que foi alterado:**
  - Asset `public/badges/verificado-professor.png` (ícone P ouro/ciano).
  - `ProfileSections.tsx` — miniatura no avatar do professor e ao lado do nome (substitui o “P” CSS genérico).
- **Por que foi alterado:** Pedido de badge visual de conta professor verificada.
- **Impacto no Sistema:** Só UI de perfil; aparece para `role === teacher` ou `admin`.

---

## [2026-07-23] — Trilha: tempo, mensagens de velocidade e barra só com progresso

- **O que foi alterado:**
  - `src/lib/quiz/speed-messages.ts` — faixas Relâmpago / Raio / Que veloz! / Rápido (média por pergunta; mín. 60% de acerto).
  - `useQuizSession` + `QuizResult.tempo_ms` — duração da tentativa (`iniciado_em`/`finalizado_em` ou fallback no cliente).
  - `RewardScreen` — card de tempo + banner animado de velocidade; stats sem contagem `acertos/total` no card.
  - `quiz/[licaoId]/page.tsx` — remove `1 / 5` no topo; permanece só a barrinha (e “revisão” se houver).
- **Por que foi alterado:** Pedido de feedback de ritmo na trilha (5 perguntas/sessão) e UI mais limpa no progresso.
- **Impacto no Sistema:** Só frontend do quiz de trilha; sem migration.

---

## [2026-07-23] — Celebração de trilha: baú, confete e selo Gabaritou

- **O que foi alterado:**
  - `Confetti.tsx` — queda com gravidade + formas (chip/diamante/spark), paleta InfoPlay (sem burst radial genérico).
  - `TreasureChest.tsx` — baú com ripas/fecho/faixa metálica; fases shake → abrir → burst de partículas/XP.
  - `RewardScreen.tsx` — remove troféu genérico + “Perfeito! 🎉”; selo **Gabaritou / 100%** no acerto total; títulos sem emoji.
- **Por que foi alterado:** Pedido de UI — celebração da trilha estava genérica e animação básica.
- **Impacto no Sistema:** Só frontend de recompensa do quiz/trilha.

---

## [2026-07-22] — Menu lateral mobile + Gestor/Professor reorganizados por módulo (7 trilhas)

- **O que foi alterado:**
  - **Menu lateral (mobile + desktop):** novo `src/components/admin/PanelSidebarLayout.tsx` — sidebar fixa no desktop e drawer (hambúrguer) no mobile, com item ativo destacado. Aplicado em `src/app/(gestor)/gestor/layout.tsx`, `src/app/(admin)/professor/layout.tsx` e `src/app/(painel)/painel/layout.tsx` (substituindo os `<nav>` horizontais que quebravam em várias linhas no celular).
  - **Gestor — "módulo" agora = uma das 7 trilhas essenciais (Fase 1, INFO_ARCH.md §1):**
    - Migration `supabase/migrations/20260722_gestor_modulos_atividades_fase1.sql` reescreve a RPC `gestor_painel_atividades`: filtra `trilhas.slug` pelas 7 trilhas (`ipd, windows, seguranca_informacao, word, excel, powerpoint, workspace`), agrupando por trilha em vez do submódulo temático fino; adiciona a chave `modulos_atividades` (módulo → atividade → turmas que entregaram, com contagem de alunos), sem nunca expor `enunciado`/questões.
    - `src/lib/data/gestor-painel.ts`: novos tipos `GestorModuloAtividades`, `GestorModuloAtividade`, `GestorAtividadeTurmaEntrega`; `GestorPainelData.modulos_atividades`.
    - `src/components/gestor/GestorModulosView.tsx` reescrito: lista os 7 módulos → atividades → (expansível) turmas entregando, sem qualquer questão/enunciado.
  - **Professor — nova visão "Por módulo" com questões e respostas dos alunos:**
    - `src/lib/data/professor-atividades.ts`: `fetchAtividadesPorModuloProfessor` monta módulo (trilha) → atividade → questão (`atividade_questoes.enunciado`) → respostas dos alunos do professor (via `atividade_respostas`), filtrado pelas 7 trilhas (`FASE1_TRILHA_SLUGS`).
    - Novo `src/components/professor/ProfessorModulosAtividadesView.tsx` (accordion módulo → atividade → questão com respostas) e `src/components/professor/ProfessorAtividadesTabs.tsx` (abas "Por turma" / "Por módulo").
    - `src/app/(admin)/professor/atividades/page.tsx` passa a carregar os dois formatos e renderizar `ProfessorAtividadesTabs`.
- **Por que foi alterado:** Os painéis não tinham navegação usável no celular (links quebravam em várias linhas). O agrupamento de atividades por submódulo temático (até 20 grupos) não refletia as 7 trilhas do produto, e o Gestor precisava enxergar cobertura por atividade (não só por módulo) sem nunca ver o conteúdo das questões — enquanto o Professor precisava de uma forma de navegar pelas atividades com as perguntas e respostas dos alunos, sem depender de já ter uma entrega selecionada.
- **Impacto no Sistema:** Migration `20260722_gestor_modulos_atividades_fase1.sql` já aplicada ao projeto Supabase (`erwpykvdhqckdmtfjizw`) via MCP. Sem novas variáveis de ambiente. Não altera RLS (Professor já lia `atividade_respostas`/`atividades`/`atividade_questoes` via `is_teacher_or_admin()`). Atividades system continua isolado do fluxo Arena/Duelo (nenhuma tabela `questoes`/`alternativas` da Arena foi tocada).

---

## [2026-07-21] — Duelo: pontuação com bônus por tempo

- **O que foi alterado:**
  - Nova RPC `arena_calc_pontos_duelo` — base **8/12/18** + até **+6** por velocidade; erro **−4/−3/−2**.
  - `responder_duelo` e `responder_sala_custom` passam a usar essa fórmula (Competição segue em `arena_calc_pontos` 2/3/5).
  - Preview no duelo: `calcDueloPontos` + texto “base + bônus por tempo”.
- **Por que foi alterado:** Se ambos acertavam tudo, empatavam sempre; o tempo precisa desempatar.
- **Impacto no Sistema:** Migration `20260818_duelo_pontos_por_tempo.sql` (já aplicada). Ranking da temporada da Competição não muda.

---

## [2026-07-21] — Lacuna: feedback verde no acerto

- **O que foi alterado:** `CompleteLacunaCard` / `OrdenacaoBlocosCard` passam a usar `resultCorrect` do pai (igual múltipla escolha); chips/input/lacuna ficam verdes no acerto. Quiz lesson passa `lastCorrect`. Normalização de texto na validação ignora acentos.
- **Por que foi alterado:** Ao acertar lacuna, o Feedback confirmava certo mas a UI da questão ficava vermelha (revalidação local divergente).
- **Impacto no Sistema:** Só frontend do quiz/arena.

---

## [2026-07-21] — Avatares P&B trocados por arte colorida do anime

- **O que foi alterado:** Packs com retratos de mangá/P&B substituídos por designs coloridos do anime:
  - `tokyo-revengers-avatars` (todos `(Manga)` → `(Anime)`)
  - `blue-lock-avatars` (retratos mangá → S2 / anime design)
  - `attack-on-titan-avatars` (`character_image` mangá → `(Anime) character image`)
  - `seven-deadly-sins-avatars` (painéis/4KOA P&B → Season 3 / anime design)
- **Por que foi alterado:** Vários avatares apareciam como desenho preto e branco no seletor/perfil.
- **Impacto no Sistema:** Só URLs nos packages. Quem já salvou URL antiga precisa reescolher o avatar.

---

## [2026-07-21] — Badge professor dourado, foco no rosto e Coraline sem concept art

- **O que foi alterado:**
  - Removido o texto “Conta de professor” do perfil; emblema **P** virou selo dourado no avatar.
  - `AVATAR_FACE_CLASS` (`object-cover object-top`) nos círculos de avatar (perfil, picker, ranking, amigos, conversas).
  - Coraline: Other Mother e Bobinsky trocados de concept art (Shane Prigmore) por stills do filme.
- **Por que foi alterado:** Pedido de UI; avatares em círculo precisam do rosto; concept art parecia “desenho em papel”.
- **Impacto no Sistema:** Só frontend/URLs. Quem já tinha salvado as URLs antigas de Coraline precisa reescolher o avatar.

---

## [2026-07-21] — Fix BOM no package attack-on-titan-avatars

- **O que foi alterado:** Removido UTF-8 BOM de `packages/attack-on-titan-avatars/package.json`, `characters.ts` e `index.ts`.
- **Por que foi alterado:** Next/Turbopack falhava com `package.json is not parseable: expected value at line 1 column 1`.
- **Impacto no Sistema:** Só encoding dos arquivos do pack. Reiniciar ou hot-reload do `npm run dev` se o erro persistir no browser.

---

## [2026-07-21] — Loja temporariamente bloqueada (visível)

- **O que foi alterado:**
  - `src/lib/config/features.ts` — flag `LOJA_BLOQUEADA = true`.
  - `src/components/loja/LojaLockedNotice.tsx` — tela “Loja temporariamente indisponível” (padrão visual do Computador Online).
  - `src/app/(app)/loja/page.tsx` — early return com notice quando a flag está ativa (sem carregar RPC da loja).
  - `TopStatsBar.tsx` — ícone Loja permanece visível, muted + overlay de cadeado; clique abre a tela bloqueada.
  - `AprenderStreakCard.tsx` — CTA “Recuperar com moedas” substituído por badge “Loja indisponível” enquanto bloqueada.
- **Por que foi alterado:** Pedido de produto — manter a loja visível no UI, mas inacessível temporariamente.
- **Impacto no Sistema:** Só frontend. Para reativar: `LOJA_BLOQUEADA = false` em `src/lib/config/features.ts`. Sem migration.

---

## [2026-07-21] — Bibliotecas de avatares por franquia (14 packs)

- **O que foi alterado:**
  - Novos packages em `packages/*-avatars/`: `attack-on-titan`, `jujutsu-kaisen`, `blue-lock`, `bleach`, `one-piece`, `tokyo-revengers`, `teen-wolf`, `demon-slayer`, `coraline`, `mushoku-tensei`, `seirei-gensouki`, `seven-deadly-sins`, `my-hero-academia`, `fnaf` (cada um com `characters.ts` + `index.ts` + `package.json`; URLs remotas Fandom CDN).
  - `package.json` — dependências `file:packages/...` para os 14 packs.
  - `AvatarPicker.tsx` — categorias (Anime / Séries·Filmes / Games / Estilos) + select de franquia (em vez de dezenas de tabs).
  - `next.config.ts` — `remotePatterns` de `static.wikia.nocookie.net` ampliado para `/**`.
- **Por que foi alterado:** Expandir o seletor de avatar do perfil com franquias pedidas, sem imagens locais pesadas e sem UI inutilizável de muitas abas.
- **Impacto no Sistema:** Rodar `npm install` para linkar os novos packages locais. Avatares continuam só com URLs remotas; `isRemoteAvatarUrl` já cobre Wikia. Sem migration.

---

## [2026-07-21] — Ajustes UI Arena hub e loja no header

- **O que foi alterado:**
  - `ArenaHub.tsx` — removido o botão circular (`PatentesInfoModal`) sobreposto ao card “Sua temporada”.
  - `ArenaModeSelector.tsx` — anel/círculo do ícone de patente em Competição passa a usar `--arena-patente-rgb` / `glowRgb` (mesma cor do glow do card).
  - `TopStatsBar.tsx` — ícone da loja: `LockedChest` → Lucide `Store`, com label “Loja” a partir de `sm`; link `/loja` mantido; moedas à esquerda.
- **Por que foi alterado:** Pedidos de produto — limpar o overlay de info de patentes, unificar a cor do círculo da patente com o glow da Competição, e tornar o atalho da loja mais reconhecível.
- **Impacto no Sistema:** Só frontend. Tabela de patentes continua acessível pela aba Patentes do ranking em `/pratica`. Sem migration.

---

## [2026-07-21] — Glow da Competição na cor da patente

- **O que foi alterado:**
  - `patentes.ts` — campo `glowRgb` por família (Bronze→Elite) e Desafiante.
  - `globals.css` — animação `arena-glow-patente` / classe `.arena-mode-glow-patente` via CSS var `--arena-patente-rgb`.
  - `ArenaModeSelector` — botão Competição usa a cor da patente atual no glow, borda, gradiente e ponto ativo (Treino/Duelo inalterados).
- **Por que foi alterado:** Pedido de produto — as luzes ao redor de Competição devem brilhar na cor da patente do aluno.
- **Impacto no Sistema:** Só frontend. Fonte: `getPatente(pontosTemporada, isTop3Global)` já passado pelo `ArenaHub`. Sem migration.

---

## [2026-07-21] — Editar alunos, loja no header, gestor p/ dev, Arena em destaque

- **O que foi alterado:**
  - `PainelAlunosView` — edição abre em modal (antes o form ficava abaixo da lista e parecia “não fazer nada”); normaliza dia/turno/professor; debounce na busca.
  - `TopStatsBar` — saldo com ícone `Coins` à esquerda; atalho da loja (`LockedChest` → `/loja`) à direita.
  - `canAccessGestorPanel` + migration `20260817_gestor_allow_painel_dev.sql` (`is_gestor_educacao` inclui `is_painel_dev`); link Gestor no layout do Super Painel.
  - `ArenaModeSelector` — botões com o mesmo destaque forte de Trilhas (glow, sombra, badge “Abrir” no hub).
- **Por que foi alterado:** Corrigir fluxo de edição no painel, reposicionar moedas/loja, liberar `/gestor` para a conta dev e reforçar CTAs da Arena.
- **Impacto no Sistema:** Rodar/aplicar a migration no Supabase (já aplicada em `erwpykvdhqckdmtfjizw`). Conta `leandrostfj@gmail.com` passa a carregar RPCs do gestor.

---

## [2026-07-21] — Fix painel_metricas (enum user_role)

- **O que foi alterado:** RPC `painel_metricas()` — contagem de gestores usa só `admin`; `outros` compara via `role::text` (sem literais inválidos no enum).
- **Por que foi alterado:** `user_role` só tem `student`/`teacher`/`admin`; literais `gestor`/`coordinator` geravam `invalid input value for enum` e a UI mostrava “Falha ao carregar métricas”.
- **Impacto no Sistema:** Migration `20260816_painel_metricas_fix_roles.sql`. Recarregar `/painel`.

---

## [2026-07-21] — Badge P de professor no avatar

- **O que foi alterado:** `ProfileHeader` / `ProfileAvatar` — selo **P** (azul) à esquerda inferior do avatar para `role` teacher/admin; label “Conta de professor”.
- **Por que foi alterado:** Identificar contas de professor de forma visual, no estilo de verificado.
- **Impacto no Sistema:** Só UI de perfil. Sem migration.

---

## [2026-07-21] — Métricas de monitoramento no Super Painel Dev

- **O que foi alterado:** RPC `painel_metricas()` (só contagens); UI `PainelMetricasPanel` no hub `/painel` com refresh 30s — presença, contas, turmas, engajamento, conteúdo, economia/loja.
- **Por que foi alterado:** Monitorar uso do sistema em tempo quase real sem listar perfis (leve).
- **Impacto no Sistema:** Migration `20260815_painel_metricas.sql`. Acesso só `is_painel_dev()`. Sem listagem de usuários nas métricas.

---

## [2026-07-21] — Padrão completo nas 21 questões novas do PDF

- **O que foi alterado:** Migration `20260814_variantes_completas_21_pdf.sql` — **+42 variantes** (ME/lacuna/blocos faltantes) para cada uma das 21 questões `c7c7…`.
- **Por que foi alterado:** Completar o padrão pedagógico 3 formatos nas questões novas aproveitadas do PDF.
- **Impacto no Sistema:** Cada uma das 21 passa a ter origem + 2 variantes. Revisão espaçada. Sem mudança de UI.

---

## [2026-07-21] — Aproveitamento PDF: 21 novas + 25 variantes

- **O que foi alterado:** Migration `20260813_seed_pdf_aproveitamento_46.sql` — **21 questões novas** (IPD/Windows/Word/Excel/PPT/Segurança/Workspace) + **25 variantes** (`complete_lacuna` / `ordenacao_blocos`) ligadas a questões já existentes; alternativas e `variante_alternativas`.
- **Por que foi alterado:** Cruzamento com `perguntas para o jogo.pdf` — aproveitar o que não repetia e virar os 25 de mesmo tema em outros formatos pedagógicos.
- **Impacto no Sistema:** Novas entram no Aprender (quizzes das lições). Variantes entram na revisão espaçada. Rodar a migration no projeto Supabase (já aplicada em `erwpykvdhqckdmtfjizw`). Sem mudança de UI.

---

## [2026-07-21] — Loja no topo (direita), fora do menu inferior

- **O que foi alterado:** Removido “Abrir loja” do perfil; Loja saiu do `BottomNav`; chip de moedas (`/loja`) ficou à direita no `TopStatsBar`.
- **Por que foi alterado:** Liberar espaço no menu inferior para clãs; loja é utilitário (saldo + compra), não destino principal.
- **Impacto no Sistema:** Acesso à loja pelo chip **M** no header. Sem migration.

---

## [2026-07-21] — Fix moedas: coletar conquistas antigas + saldo só do dono

- **O que foi alterado:** `badges_usuario.moedas_coletadas` resetado para `false` (conquistas já desbloqueadas voltam a mostrar Coletar). Removido saldo de moedas do header do perfil; loja só no perfil próprio; sem label “Moedas coletadas”.
- **Por que foi alterado:** Migration tinha marcado tudo como já resgatado sem crédito; e moedas no perfil confundiam com perfil público.
- **Impacto no Sistema:** Jogadores podem coletar moedas das conquistas que já tinham. Saldo continua no header global (chip M) e em `/loja`.

---

- **O que foi alterado:**
  - Migrations `20260812_moedas_loja.sql` + `20260812b_moedas_loja_rpcs.sql`: `profiles.moedas`, `badges.recompensa_moedas`, `badges_usuario.moedas_coletadas`, `streaks.ofensiva_perdida_dias`, tabelas `loja_itens`/`loja_compras`, RPCs `coletar_*`, `obter_loja`, `comprar_item_loja`, `equipar`/`desequipar`; sync de ofensiva guarda dias perdidos.
  - UI: coletar moedas nas conquistas do perfil; `/loja` (consumíveis/tags/molduras); saldo no header; moldura/tag no perfil; atalho “Recuperar com moedas” na ofensiva azul.
- **Por que foi alterado:** Economia de moedas via conquistas + gastar em recuperar ofensiva e cosméticos de perfil (MVP sem vidas nas lições).
- **Impacto no Sistema:** Conquistas já desbloqueadas ficam marcadas como coletadas (sem crédito retroativo). Novas conquistas liberam coletar. Sem misturar com `atividades`.

---

## [2026-07-21] — Aprender: destaque Trilhas + ofensiva menos “botão”

- **O que foi alterado:** `AprenderModeSelector` — Trilhas com borda/glow verde, badge “Abrir” e sem opacity de desativado; Computador mais apagado (dashed/grayscale). `AprenderStreakCard` virou banner compacto (ring inset, sem card CTA). Hub com mais espaço e rótulo “Modos”.
- **Por que foi alterado:** Trilhas parecia desativada; ofensiva se confundia com os botões de modo.
- **Impacto no Sistema:** Só UI em `/aprender`.

---

## [2026-07-21] — Fix rodada competitiva: record "q" is not assigned yet

- **O que foi alterado:** `iniciar_arena_competitiva` — variável de loop renomeada para `v_q` e alias da tabela `questoes` para `rq` (migration `20260811_fix_iniciar_arena_q_record.sql`).
- **Por que foi alterado:** Em PL/pgSQL, `FOR q IN SELECT q.id FROM questoes q` faz o Postgres confundir a variável do loop com o alias da tabela e estourar `record "q" is not assigned yet` ao montar a 8ª questão (redes).
- **Impacto no Sistema:** Só a RPC de início da Competição. Já aplicado no Supabase remoto.

---

## [2026-07-20] — Sala personalizada: todos contra todos (FFA)

- **O que foi alterado:**
  - Migration `20260810_sala_custom_ffa.sql`: formato `ffa` (capacidade 20), coluna `vencedor_profile_id`; RPCs `criar`/`entrar`/`iniciar`/`sair`/`finalizar`/`trocar_time` atualizadas.
  - UI: opção **Todos** no painel; lobby com lista única; host inicia com ≥2; resultado com ranking individual.
- **Por que foi alterado:** Permitir sala aberta a quantos quiserem (até 20), sem times, com o dono controlando o início.
- **Impacto no Sistema:** Modos 1×1/2×2/3×3 inalterados. Em FFA, sair no meio da partida não cancela a sala para os outros. Sem PA da Arena.

---

## [2026-07-20] — Fix build Vercel: p_resposta_json null

- **O que foi alterado:** `buildArenaRpcParams` em `arena-answer.ts` passa a retornar `p_resposta_json: Record<string, unknown>` sempre (`null` → `{}`), alinhado ao tipo exigido por `SalaCustomGame` / `responder_sala_custom`.
- **Por que foi alterado:** O build na Vercel falhava no typecheck (`null` não assignable a `Record<string, unknown>`).
- **Impacto no Sistema:** Só tipagem/normalização do payload; comportamento RPC inalterado para múltipla escolha (`{}`).

---

## [2026-07-20] — Ofensiva: laranja diária + azul só após quebra

- **O que foi alterado:**
  - Migration `20260809_ofensiva_laranja_azul_simples.sql` (já no remoto): `sincronizar_ofensiva` zera laranja se `ultimo_dia_ativo < ontem` e grava `ultimo_gap_dias`; `atualizar_streak` só conta partida real (`p_apenas_entrada` não conta), continua sequência se jogou ontem, senão reinicia em 1 e **zera o azul**.
  - Client `streak.ts`: azul só com gap ≥ 2; laranja só se jogou hoje/ontem; azul escondido enquanto laranja está ativa.
  - UI: `AppShell` sincroniza ao abrir; header/perfil/Aprender mostram só laranja **ou** azul; Treino passa a chamar `atualizar_streak` ao terminar a rodada.
- **Por que foi alterado:** A ofensiva antiga misturava entrada no app, gap persistente e contagens inconsistentes. Nova regra: qualquer partida no dia = foguinho laranja; falhar um dia perde a sequência; dias sem jogar = foguinho azul (visível ao abrir a conta, antes de jogar); jogar de novo zera o azul.
- **Impacto no Sistema:** Entrar no app sozinho não conta ofensiva. Azul some ao jogar qualquer modo (trilha, arena, duelo, treino, computador). Sem env vars novas.

---

## [2026-07-18] — Super Painel Dev (MVP)

- **O que foi alterado:** Painel exclusivo em `/painel` para `leandrostfj@gmail.com` (hub + Alunos + Atividades + Códigos/QR). Login desse e-mail cai no Super Painel, com atalhos Professor / Jogo. Migrations `20260807`/`20260808`: `is_painel_dev`, audit log, liberações, marcar atividades concluidas, códigos `bonus_pontos` + `resgatar_codigo_painel`. Página `/resgatar?c=`. API `DELETE` Auth opcional.
- **Por que foi alterado:** Operar alunos, retroativo de atividades (meio do ano) e dinâmicas de pontos sem SQL/código; sem misturar com `/gestor` nem `/professor`.
- **Impacto no Sistema:** Coordenador e professores inalterados. Checklist: login Dev → `/painel`; editar turma; marcar feitas → gestor sobe %; QR → +PA uma vez.

---

## [2026-07-18] — Redes só na Competição + revisão rápida pós-partida

- **O que foi alterado:** Questões do módulo IPD Redes (quizzes `…212–216`) saem do Aprender, Treino e Duelo; em Competição entram **somente como última questão** (7 gerais + 1 redes). Migration `20260806_redes_so_competicao_ultima.sql`. Responders passam `resposta_correta`. UI `ArenaRoundReview` em Competição/Duelo/Treino (memória da rodada, limpa ao sair/recomeçar).
- **Por que foi alterado:** Separar redes do caminho IPD e usá-las só na Competição; permitir ver acertos/erros e gabarito logo após a partida.
- **Impacto no Sistema:** Migration aplicada no Supabase. Aprender deixa de listar o módulo 4 de redes; URL direta de lição redes é bloqueada.

---

## [2026-07-18] — UI: seletor de assunto no duelo e modal da patente

- **O que foi alterado:**
  - `AmigosGrid` (`DesafiarPopover`): lista de assuntos deixou de ser um popover absoluto preso à largura do botão Desafiar; agora abre modal via `createPortal` (bottom sheet no mobile, painel `max-w-md` no desktop), com linhas legíveis e scroll.
  - `PatenteDetailModal`: render via portal em `document.body` (não herda containing block de ancestrais com `transform`); dialog com largura fixa `min(100%,22rem)` + `shrink-0`.
  - `TopStatsBar`: centralização da patente com grid `1fr auto 1fr` em vez de `absolute` + `-translate-x-1/2` (que quebrava `position: fixed` do modal).
  - `PatenteIcon`: dimensões explícitas no wrapper e na `Image` (`object-contain`), evitando stretch.
- **Por que foi alterado:** No desktop, o seletor de módulo do desafio ficava numa “fresta” estreita; o popup da patente no header ainda esticava porque `fixed` ficava relativo ao wrapper com translate.
- **Impacto no Sistema:** Só frontend. Sem migration. Vale retestar Desafiar em Amigos/Arena e clique na patente do header em desktop largo.

---

## [2026-07-18] — Patente modal, rename trilha segurança, intervalo 7 dias em Atividades

- **O que foi alterado:**
  - `PatenteDetailModal` / `PatentesInfoModal`: centralização via flex (evita conflito Framer Motion × `-translate-*` que esticava o popup); `PatenteIcon` com `object-contain` e limites de tamanho.
  - Renomeação de display **Segurança Digital** → **Introdução à segurança digital** (`trilhas.nome`, seeds/constantes, Arena/Duelo labels, material digital, INFO_ARCH). Slug `seguranca_informacao` inalterado.
  - Atividades: cooldown de **7 dias** entre aulas (`ordem_global`). Client em `atividade-progresso.ts` + UI (“Liberada em X dias”); server com `atividade_esta_liberada`, trigger em INSERT e RPC `enviar_atividade_resposta` (migration `20260805_atividades_intervalo_7_dias.sql`).
- **Por que foi alterado:** Popup da patente bugado/esticado no header; nome pedagógico do módulo; ritmo de uma atividade por semana na apostila, sem misturar com Arena.
- **Impacto no Sistema:** Migration já aplicada no projeto remoto `erwpykvdhqckdmtfjizw`. Ambientes locais precisam rodar a migration. Reenviar respostas de uma atividade já concluída **não** reinicia o relógio de 7 dias. Primeira atividade da sequência permanece livre.

---

## [2026-07-18] — Correção do fluxo de convite de duelo entre amigos

- **O que foi alterado:**
  - `useArenaMatchmaking.ts`: TTL 30s; TTL local no destinatário (anti clock-skew); bloqueio de envio sem `SUBSCRIBED`; `await` no broadcast; timers de entrada/saída separados; pause/resume do TTL (aba oculta + gameplay); refs estáveis em aceitar/recusar; restaura convite se `criar_duelo` falhar.
  - `GlobalSocialOverlays.tsx`: pausa o TTL enquanto `useIsInGameplay` (quiz/atividade/duelo em foco).
  - `ArenaSocialArea` / `AmigosGrid`: feedback de erro se o envio falhar; Desafiar desabilitado sem lobby conectado.
  - `/amigos`: **bug crítico** — escolher módulo só redirecionava para `/pratica/duelo?amigo=…` sem chamar `enviarConvite` (slug ignorado). Agora envia o convite de verdade e só então navega.
  - Copy/UI de 15s → 30s (`ArenaDueloGame`, `ArenaDueloResult`, `ConviteDueloModal`).
- **Por que foi alterado:** Relatos intermitentes de “escolhi o assunto e o convite não foi” / “não chegou no outro celular”, especialmente em mobile.
- **Impacto no Sistema:** Só frontend + Realtime broadcast. Ambos os aparelhos ainda precisam estar online e inscritos em `lobby_geral`. Notificação `desafio_duelo` continua só informativa (não reconstrói o convite). Sem migration.

---

## [2026-07-18] — Super Painel do Gestor + UI header/ranking/cadastro

- **O que foi alterado:**
  - Header (`TopStatsBar`): ícone de patente centralizado no meio do header.
  - Ranking Arena: ordem das abas = Global → Minha turma → Amigos → Patentes.
  - Cadastro: labels `Prof.` → `Professor` (select e `formatTurma`).
  - Novo Super Painel do Gestor de Educação em `/gestor`, `/gestor/turmas`, `/gestor/modulos`, `/gestor/professores`.
  - Auth: redirect pós-login para `/gestor` quando e-mail for `infowaypro@gmail.com`; gate por allowlist + role `admin`.
  - Migration/RPC `is_gestor_educacao` + `gestor_painel_atividades` (agregados por turma/professor/módulo).
  - Conta Auth criada: `infowaypro@gmail.com` (role admin / username `gestor_educacao`).
- **Por que foi alterado:** Pedido de monitoramento pedagógico das entregas de atividades por todas as turmas, sem misturar com Arena/Duelo, além de polish de UI.
- **Impacto no Sistema:** Rodar migration `20260804_gestor_educacao_painel.sql` se ainda não aplicada no ambiente local. Login do gestor usa Auth normal (senha não fica no client). Painel isolado do fluxo aluno/professor.

---

## [2026-07-18] — Ajustes de UI: Atividades, Arena, ofensiva, ranking e perfil

- **O que foi alterado:**
  - Hub `/atividades` com áreas **Material digital** (`/atividades/material`, placeholders por assunto) e **Atividades** (`/atividades/lista`).
  - Arena: removido preview do top 5 (`ArenaLeaderboardPreview`) e o card de countdown da temporada; Competição usa ícone da **patente atual** (seletor, rodada e resultado).
  - Aprender: texto **«Ofensiva acesa hoje»** e visual de notificação (não botão) em `AprenderStreakCard`.
  - Ranking Arena: aba **Amigos** entre Patentes e Minha turma; pontos via `listar_amigos`.
  - Amigos: `PatenteIcon` real ao lado dos PA; perfil com patente centralizada no topo; lista de amigos do perfil limitada a 5 + seta para expandir; removido balão de mensagem à esquerda do ícone de amigos.
- **Por que foi alterado:** Pedido de polish de UX nas áreas Atividades, Arena, Aprender, ranking, amigos e perfil.
- **Impacto no Sistema:** Só frontend; sem migration. Links de material digital ficam prontos para preenchimento futuro.

---

## [2026-07-17] — Feedback visual ao recusar desafio de duelo

- **O que foi alterado:** Broadcast de recusa inclui `para_nome`; estado `conviteRecusadoNome`; toast vermelho animado (`ConviteRecusadoToast`) no overlay global; mesma linguagem na tela de resultado de revanche.
- **Por que foi alterado:** Quem desafia precisa ver claramente que o amigo recusou, com botão/aviso vermelho que aparece e some.
- **Impacto no Sistema:** Só frontend + Realtime payload; sem migration.

---

## [2026-07-17] — Duelo: sala personalizada colapsada + ordem amigos primeiro

- **O que foi alterado:** `SalaCustomPanel` começa fechado (botão «Sala personalizada»); opções criar/entrar só ao abrir. Em `/pratica/duelo`, **amigos** ficam acima; sala personalizada abaixo.
- **Por que foi alterado:** Pedido de UI mais limpa ao entrar no Duelo.
- **Impacto no Sistema:** Só frontend.

---

## [2026-07-17] — Lobby sala custom: trocar de time com um toque

- **O que foi alterado:** RPC `trocar_time_sala_custom` + `SalaCustomLobby` — toque no Time A ou B move o jogador (só no lobby, se houver vaga); Realtime atualiza os demais.
- **Por que foi alterado:** Pedido para mudar de time clicando no lado desejado.
- **Impacto no Sistema:** Migration `20260803_trocar_time_sala_custom.sql` (já aplicada).

---

## [2026-07-17] — Username automático no cadastro do aluno

- **O que foi alterado:** `username-from-name.ts` + cadastro aluno — username gerado pelos **dois primeiros nomes** (ex.: João Silva → `joaosilva`); se existir, usa `joaosilva2`, `joaosilva3`… Campo só leitura. API `/api/auth/signup` realoca username único no servidor para alunos.
- **Por que foi alterado:** Evitar o aluno inventar usuário e colisões de nome.
- **Impacto no Sistema:** Depende de RPC `username_disponivel`. Professor continua gerando username pelo e-mail.

---

## [2026-07-17] — Cadastro: lista fixa de professores + horários completos

- **O que foi alterado:** Select de professor no cadastro do aluno usa **somente** `PROFESSORES_CADASTRO` (Rayanne/Luis; sem Rayane/Luiz). RPC `listar_nomes_professores` filtra nomes antigos. Hint do horário deixa claro 08:00–18:00 + 19:30.
- **Por que foi alterado:** Rayane/Luiz ainda apareciam via merge com turmas do banco; horários novos não estavam claros na UI.
- **Impacto no Sistema:** Cadastro deixa de espelhar nomes legados do banco no select.

---

## [2026-07-17] — Cadastro: horários 8h–18h + 19:30 e limpeza de professores

- **O que foi alterado:**
  - `signup-turma.ts` — horários de **08:00 a 18:00** (de hora em hora) + **19:30 (noite)**; no **sábado** não há 19:30.
  - Lista de professores: **Rayanne** (ex-Rayane), **Luis** (ex-Luiz); removidos **Maria** e **VerifyProf** do select (`PROFESSORES_CADASTRO_EXCLUIDOS`).
  - `completar-cadastro` usa os mesmos horários por dia.
  - Migration `20260802_cadastro_horarios_professores.sql` (aplicada): turmas/alunos VerifyProf → **Leandro**; renomes Luiz→Luis e Rayane→Rayanne; turmas Maria removidas; seeds atualizados.
- **Por que foi alterado:** Pedido de grade horária realista e nomes corretos na lista de cadastro.
- **Impacto no Sistema:** Novos cadastros gravam `turno` como `HH:MM` (já suportado por `obter_ou_criar_turma`). Ranking por turma usa o `professor_nome` atualizado.

---

## [2026-07-17] — Sala personalizada de duelo (1x1 / 2x2 / 3x3)

- **O que foi alterado:**
  - Migration `20260801_sala_custom_duelo.sql` (aplicada no Supabase) — tabelas `sala_custom`, `sala_custom_membros`, `sala_custom_questoes`, `sala_custom_respostas`; RPCs `criar_sala_custom`, `entrar_sala_custom`, `sair`/`cancelar`/`iniciar`/`obter`/`responder`/`finalizar_sala_custom`.
  - UI em `/pratica/duelo`: `SalaCustomPanel`, `SalaCustomLobby`, `SalaCustomGame`, `SalaCustomResult` + hook `useSalaCustom` (Realtime por sala).
  - Qualquer aluno logado entra com ID + senha (sem amizade). Times A/B; placar por time. Sem PA na Arena.
- **Por que foi alterado:** Pedido de salas personalizadas com formatos 1x1, 2x2 e 3x3 para turma/escola, paralelo ao duelo entre amigos.
- **Impacto no Sistema:** Duelo de amigos intacto. Senha com `pgcrypto` (bcrypt). Canal Realtime `sala_custom:{id}`. Ofensiva (`atualizar_streak`) na finalização; badges de `duelo_salas` não contam salas custom.

---

## [2026-07-14] — Voltar das notificações + envio de atividade completo

- **O que foi alterado:** `notificacoes/page.tsx` — «Voltar» usa `router.back()` (fallback `/aprender` sem histórico). `useAtividades.ts` / `atividades/[id]/page.tsx` — `podeEnviar` exige **todas** as questões respondidas; removidos o texto de regra («pelo menos X de Y») e o contador do botão; `MIN_QUESTOES_PARA_ENVIO` eliminado.
- **Por que foi alterado:** Voltar levava sempre para /aprender em vez da página anterior; atividades podiam ser enviadas incompletas e a regra não deve ser anunciada na tela.
- **Impacto no Sistema:** Só frontend; botão de envio fica desabilitado até preencher tudo (mínimo de 3 caracteres por resposta). Sem migration.

---

## [2026-07-14] — Menu inferior 100% fixo (scroll interno, sem barra de endereço)

- **O que foi alterado:** `AppShell.tsx` — shell com altura travada em `100svh` e `overflow: hidden`; a rolagem passou para o `<main>` interno (`.app-main-scroll`). Novas classes `.app-shell-viewport` / `.app-main-scroll` em `globals.css`.
- **Por que foi alterado:** Na Arena (página longa), rolar o documento recolhia/expandia a barra de endereço do navegador mobile, movendo o nav fixo (tremedeira/efeito de "surgir de baixo"). Com o documento sem rolagem, a barra de endereço nunca se move e o menu fica imóvel em todas as páginas.
- **Impacto no Sistema:** Só layout. Barra superior de stats também fica sempre visível; rolagem por hash (`/pratica#ranking`) segue funcionando no container interno. Sem migration.

---

## [2026-07-14] — Fix: erro ao iniciar rodada competitiva (arena_tempo_max_seg)

- **O que foi alterado:** Migration `20260731_fix_arena_tempo_max_seg_cast.sql` (aplicada no Supabase) — `iniciar_arena_competitiva` e `criar_duelo` agora chamam `arena_tempo_max_seg(q.dificuldade::text, q.tipo::text)` com cast explícito.
- **Por que foi alterado:** `q.tipo` é do enum `questao_tipo` e o Postgres não faz cast implícito de enum para `text` na resolução de função — a rodada competitiva quebrava com «function arena_tempo_max_seg(text, questao_tipo) does not exist».
- **Impacto no Sistema:** Competição e Duelo voltam a iniciar; tempos confirmados em produção (fácil/médio 25s, difícil 30s, ordenação 32s). Sem mudança de schema.

---

## [2026-07-13] — Perfil: conquistas colapsadas (Ver mais)

- **O que foi alterado:** `BadgesList` em `ProfileSections.tsx` — lista colapsada com até 6 medalhas (1ª desbloqueada + 5 mais recentes, sem duplicar); botão «Ver conquistas» / «Ver menos» com chevron; controle oculto se ≤ 6.
- **Por que foi alterado:** Perfis com muitas conquistas ficavam longos demais; o preview destaca a primeira conquista e as recentes sem esconder o restante.
- **Impacto no Sistema:** Só UI no perfil próprio e público (componente compartilhado). Usa `desbloqueado_em` já retornado por `fetchBadgesForProfile`. Sem migration.

## [2026-07-13] — Tempos da Competição + ícone de acerto

- **O que foi alterado:**
  - Migration `20260724_arena_tempo_competicao_ajustes.sql`: `arena_tempo_max_seg(dificuldade, tipo)` — fácil/médio **25s**, difícil (`avancado`) **30s**, `ordenacao_blocos` **32s**; `iniciar_arena_competitiva` e `criar_duelo` passam o `tipo`.
  - `arena-scoring.ts`: espelho TS (`ARENA_TEMPO_MAX` + `arenaTempoMaxSeg`); `arena-answer.ts` fallback 20→25.
  - `FeedbackCard.tsx` / `PracticeSuccessOverlay.tsx`: ícone de acerto `StarStruck` → `Check` (`GiCheckMark`); `Shrug` de erro mantido.
- **Por que foi alterado:** Mais tempo nas questões cronometradas da Competição (e Duelo, mesma função); feedback de acerto com check claro em vez de estrelas.
- **Impacto no Sistema:** Rodadas já em andamento guardam `tempo_max_seg` antigo; novas partidas usam os valores novos. Treino sem cronômetro inalterado. Rodar a migration no Supabase se ainda não aplicada.

## [2026-07-13] — Feedback de acerto/erro com ícones de jogo

- **O que foi alterado:**
  - `FeedbackCard.tsx`: trocou emojis `🎯` / `😅` por ícones Game Icons (`StarStruck` no acerto, `Shrug` no erro), badge animado, `role="status"` / `aria-label`.
  - `PracticeSuccessOverlay.tsx`: check genérico → `StarStruck` (celebração na prática Windows).
  - `game.tsx`: novos exports `StarStruck`, `Shrug`.
- **Por que foi alterado:** Feedback visual mais polido e alinhado ao sistema de ícones de jogo; erro com tom encorajador (shrug) em vez de emoji genérico.
- **Impacto no Sistema:** Só UI. Afeta lições (`/quiz`), Treino, Competição e Duelo via `FeedbackCard` compartilhado. Animações (`SparkleBurst`, spring) preservadas.

---

## [2026-07-13] — Bottom nav mobile sem tremor (oscilação)

- **O que foi alterado:** `globals.css` (nav com `position: fixed` explícito em `bottom: 0`, sem transform/transition; `html`/`body` com `min-height: 100svh` + `overscroll-behavior-y: none`); `BottomNav.tsx` (removido portal/`useLayoutEffect` que remountava no `body`); `AppShell.tsx` (`min-h-svh`, nav como irmão fora da coluna flex); `layout.tsx` (`min-h-svh`, `interactiveWidget: overlays-content`).
- **Por que foi alterado:** No mobile o menu inferior oscilava sobe/desce — `min-h-dvh` reagia à barra de URL e competia com o fixed; o portal pós-mount e o teclado redimensionando o viewport agravavam o jitter.
- **Impacto no Sistema:** Apenas frontend. Padding de `.app-main-with-nav` e modo foco Arena (`bottom-nav--hidden`) inalterados. Teclado virtual passa a sobrepor o conteúdo em vez de redimensionar o layout.

---

## [2026-07-13] — Perfil: ID (ex-código de amigo) em todos os perfis

- **O que foi alterado:**
  - Removido o link «Ver meu perfil público →» em `perfil/page.tsx`.
  - Card «Código de amigo» passou a se chamar **ID** (`CodigoAlunoCard`); aparece no perfil próprio e no perfil público de qualquer aluno.
  - Adicionar amigo pede **ID do amigo** (`AmigoBuscaInput`, textos em `AmigosGrid`, FAQ suporte, `PublicProfileActions`).
  - Campo no banco continua `codigo_aluno` / RPC `p_codigo` (só mudança de UX).
- **Por que foi alterado:** Pedido de produto — ID visível em qualquer perfil e fluxo de amizade por ID.
- **Impacto no Sistema:** Só frontend/copy; sem migration.

---

## [2026-07-13] — Ícones de jogo (react-icons/gi) na plataforma

- **O que foi alterado:**
  - Dependência `react-icons`; módulo `src/lib/icons/game.tsx` (wrappers Game Icons com API `size`/`className`/`fill`).
  - ~59 telas/componentes (Arena, recompensas, atividades, aprender, perfil, nav, notificações, suporte) passaram de Lucide genérico para `Gi*` (troféu, espadas, fogo, alvo, cadeado, check, etc.).
  - **Mantido Lucide** em: `PatenteIcon` + podiums de ranking (`ArenaLeaderboardList` / `LeaderboardList`), simulador Windows, chevrons/X de UI e painel admin.
- **Por que foi alterado:** Visual de eSports/jogo em vez de ícones genéricos de app.
- **Impacto no Sistema:** `npm install` puxa `react-icons`. Framer Motion inalterado.

---

## [2026-07-13] — Catálogo de 290 conquistas (perfil leve)

- **O que foi alterado:**
  - Migration `20260729_conquistas_catalogo_200.sql` — ~290 badges (lições, XP, dias/semanas de ofensiva, PA, partidas, ranking Top N, duelos, atividades, amigos, trilhas); `conceder_badges` com novos critérios (`streak_dias`, `arena_pa`, `arena_partidas`, `arena_posicao`, `duelos_*`, `atividades`, `amigos`, `trilhas`).
  - Perfil: `fetchBadgesForProfile` carrega **só desbloqueadas** + `count` total; `BadgesList` não lista as bloqueadas.
- **Por que foi alterado:** Pedido de mais conquistas naturais (10/20/30/50 dias, ranking, etc.) sem pesar a página do perfil.
- **Impacto no Sistema:** Catálogo no banco; UI leve. Conquistas existentes (`primeira_licao`, `streak_4`, `xp_500`) preservadas via upsert.

---

## [2026-07-13] — Popup de detalhes ao clicar na patente

- **O que foi alterado:**
  - `PatenteDetailModal` + `PatenteTrigger` — popup com ícone grande, faixa de PA, seus pontos e próxima patente.
  - Clique ativo em: barra superior, perfil (avatar/badge/card), badge da Arena, tabela de patentes (linha inteira), ranking (ícone + nome).
  - `PatenteIcon` — tamanho `xl` para o popup; helpers `descricaoPatente` / `maxPontosPatente`.
- **Por que foi alterado:** Pedido de produto — ver detalhes da patente em qualquer lugar ao tocar no ícone/bloco.
- **Impacto no Sistema:** Só frontend; dados já em memória (sem request). Custo desprezível.

---

## [2026-07-13] — Módulos 01–07 em Atividades + ícones Platina/Mestre/Elite

- **O que foi alterado:**
  - `atividade-progresso.ts` — `labelTrilhaModulo` usa `trilhas.ordem` direto (1–7); removido `+1` que fazia IPD aparecer como Módulo 02.
  - `PatenteIcon.tsx` — escala ~18–22% maior para artes Platina, Mestre e Elite (mais margem interna nas PNGs).
- **Por que foi alterado:** Apostila tem 7 módulos com IPD como primeiro; ícones dessas patentes pareciam menores que Bronze–Diamante.
- **Impacto no Sistema:** Só UI; sem migration.

---

## [2026-07-13] — Revanche no duelo + conquistas no perfil

- **O que foi alterado:**
  - `ArenaDueloResult` — botão **Revanche** (escolhe módulo) + “Voltar à Arena”; convite marcado como revanche.
  - `useArenaMatchmaking` / `ConviteDueloModal` / migration `20260728_notificar_desafio_revanche.sql` — oponente vê “pediu revanche” (modal + notificação).
  - `ArenaDueloGame` — guarda `oponente_id` e inicia novo duelo também a partir da tela de resultado.
  - Perfil (`BadgesList`, `fetchBadgesForProfile`) — seção **Conquistas** abaixo de Certificados (próprio e público), com medalhas desbloqueadas e bloqueadas.
- **Por que foi alterado:** Pedido de produto — revanche pós-duelo e local claro para ver badges (ex.: 4 semanas seguidas).
- **Impacto no Sistema:** Migration aplicada no projeto remoto. Revanche reutiliza o fluxo de convite (15s). Badges já concedidas por `conceder_badges` passam a aparecer no perfil.

---

## [2026-07-13] — Link do professor na barra: “Painel”

- **O que foi alterado:** `ProfessorPanelLink.tsx` — texto do atalho na TopStatsBar de “Painel do professor” para “Painel”.
- **Por que foi alterado:** Na tela de jogo o rótulo longo ocupava espaço demais; “Painel” basta.
- **Impacto no Sistema:** Só UI no header do app; o título “Painel do Professor” na área `/professor` permanece.

---

## [2026-07-13] — Foguinho azul: gap nunca zera ao continuar ofensiva

- **O que foi alterado:**
  - Migration `20260727_foguinho_azul_gap_nunca_zera.sql` — `atualizar_streak` reforçada: ao continuar a ofensiva (dia seguido) preserva `ultimo_gap_dias` explicitamente; só atualiza o azul na quebra de sequência; restaura `ultimo_gap_dias = 7` na conta `leandroz7` zerada pelo clear-on-engagement antigo.
- **Por que foi alterado:** Produto quer laranja e azul sempre visíveis e independentes. O azul mostrava 0 após jogar porque a função anterior zerava o gap no 2º dia consecutivo (antes da migration de persistência).
- **Impacto no Sistema:** Migration aplicada no projeto `erwpykvdhqckdmtfjizw`. Recarregar o app para ver azul = 7 de novo na conta afetada. Futuras ofensivas não apagam o último gap.

---

## [2026-07-13] — Foguinho azul com quantidade + penalidade Arena fácil −3

- **O que foi alterado:**
  - `streak.ts` — `diasFolgaExibidos` passa a exibir `ultimo_gap_dias` sempre que > 0 (sem exigir “jogou hoje”); contador azul independente do laranja.
  - `TopStatsBar.tsx` / `StreakFlame.tsx` — contador numérico do foguinho azul sempre renderizado (mesmo padrão do laranja).
  - Migration `20260726_arena_erro_facil_menos3.sql` — `arena_calc_pontos` erro: fácil −3, média −2, difícil −1 (acertos +2/+3/+5 iguais).
  - `arena-scoring.ts` (`ARENA_ERRO`), `suporte.ts` (texto FAQ); `ArenaCompeticaoRegrasCard` já lê as constantes.
- **Por que foi alterado:** O azul só mostrava o número após jogar no dia (`estudouHoje`) e o contador era condicional; produto pediu quantidade sempre visível com gap > 0. Erros fáceis devem penalizar mais que difíceis.
- **Impacto no Sistema:** Migration aplicada no projeto `erwpykvdhqckdmtfjizw`. Partidas novas usam as novas penalidades; respostas já gravadas não são recalculadas.

---

## [2026-07-13] — Ofensiva 1ª jogada, gap azul persistente, revisão sem XP

- **O que foi alterado:**
  - Migration `20260725_ofensiva_primeira_jogada_gap_persistente.sql` (+ RPCs no projeto remoto): `app_hoje()` (America/Sao_Paulo); `atualizar_streak` retorna boolean e **não zera** `ultimo_gap_dias`; `touch_last_seen` só atualiza presença; `finalizar_quiz` sem XP em lição já concluída + flags `ofensiva_contou`/`revisao`; arena/duelo/computador passam a contar ofensiva e expor `ofensiva_contou`.
  - Frontend: `LessonNode` (badge Revisar), `RewardScreen` (foguinho só se `ofensiva_contou`), quiz page usa `dias_consecutivos` (não `semanas_consecutivas`), `streak.ts` com data local e textos “jogue hoje”.
- **Por que foi alterado:** Lições concluídas precisam comunicar revisão sem recompensar XP; ofensiva só na 1ª jogada do dia (sem celebrar nas seguintes); foguinho azul independente do laranja; bug UI “4 vs 2” por misturar streak semanal/diário.
- **Impacto no Sistema:** Rodar a migration no Supabase (já aplicada no projeto `erwpykvdhqckdmtfjizw`). Abrir o app **não** conta mais ofensiva — só quiz/arena/duelo/computador.

---

## [2026-07-13] — Código de amigo sequencial INFO-0001

- **O que foi alterado:** Migration `20260724_codigo_amigo_sequencial.sql` — `gerar_codigo_aluno()` usa sequência (`INFO-0001`, `INFO-0002`…); códigos existentes reatribuídos por data de criação. Validação frontend em `codigo-amigo.ts` + placeholders/textos de suporte/Arena.
- **Por que foi alterado:** Pedido de produto — códigos numéricos sequenciais em vez de alfanuméricos aleatórios.
- **Impacto no Sistema:** Migration aplicada. **Códigos antigos (INFO-XXXX alfanumérico) deixam de valer** — alunos precisam usar o novo código do perfil. Próximos cadastros continuam a sequência.

---

## [2026-07-13] — Fix finalizar_quiz: atualizar_streak ambígua

- **O que foi alterado:** Migration `20260723_fix_atualizar_streak_overload.sql` — remove `atualizar_streak(uuid)` legado; mantém só `atualizar_streak(uuid, boolean DEFAULT false)`.
- **Por que foi alterado:** Ao clicar em “Ver resultado” na trilha, `finalizar_quiz` falhava com `function atualizar_streak(uuid) is not unique` (duas overloads após migration do gap azul).
- **Impacto no Sistema:** Migration aplicada no Supabase. Chamadas `atualizar_streak(id)` e `atualizar_streak(id, true)` continuam válidas.

---

## [2026-07-13] — Ícone de patente no perfil

- **O que foi alterado:** `ProfileSections.tsx` — ícone da patente no avatar e badge sob o nome; `StatsGrid` usa `PatenteIcon` em vez do ícone genérico. Perfis próprio e público (`perfil/page.tsx`, `perfil/[username]/page.tsx`) passam PA + Top 3.
- **Por que foi alterado:** Pedido de produto — patente visível no perfil.
- **Impacto no Sistema:** Sem bucket Supabase — artes já estão em `public/patentes/` (estático, cacheável). Sem custo extra de Storage.

---

## [2026-07-13] — Barra superior: ícone de patente sem círculo

- **O que foi alterado:** `TopStatsBar.tsx` — removidos `rounded-full`, `border` e classes de badge do wrapper do ícone de patente.
- **Por que foi alterado:** Pedido de produto — ícone limpo ao lado dos foguinhos, sem moldura circular.
- **Impacto no Sistema:** Apenas UI.

---

## [2026-07-12] — Ícones Bronze I / II / III (atualização)

- **O que foi alterado:** Assets `public/patentes/bronze_i.png`, `bronze_ii.png`, `bronze_iii.png` substituídos pelas novas artes.
- **Por que foi alterado:** Pedido de produto — novas artes da patente Bronze.
- **Impacto no Sistema:** Apenas frontend/assets. Mapeamento em `PatenteIcon` já existia.

---

## [2026-07-12] — Ícones Prata I / II / III

- **O que foi alterado:** Assets `public/patentes/prata_i.png`, `prata_ii.png`, `prata_iii.png`; `PatenteIcon.tsx` mapeia os três níveis de Prata por slug.
- **Por que foi alterado:** Pedido de produto — arte própria por nível na patente Prata.
- **Impacto no Sistema:** Apenas frontend/assets.

---

## [2026-07-12] — Ícones Ouro I / II / III

- **O que foi alterado:** Assets `public/patentes/ouro_i.png`, `ouro_ii.png`, `ouro_iii.png`; `PatenteIcon.tsx` mapeia os três níveis de Ouro por slug.
- **Por que foi alterado:** Pedido de produto — arte própria por nível na patente Ouro.
- **Impacto no Sistema:** Apenas frontend/assets.

---

## [2026-07-12] — Ícone Desafiante atualizado

- **O que foi alterado:** Asset `public/patentes/desafiante.png` substituído pela nova arte (crest dourado/laranja).
- **Por que foi alterado:** Pedido de produto — novo símbolo da patente Desafiante.
- **Impacto no Sistema:** Apenas frontend/assets. `PatenteIcon` já aponta para esse caminho.

---

## [2026-07-12] — Ícones Elite I / II / III

- **O que foi alterado:** Assets `public/patentes/elite_i.png`, `elite_ii.png`, `elite_iii.png`; `PatenteIcon.tsx` mapeia os três níveis de Elite por slug.
- **Por que foi alterado:** Pedido de produto — arte própria por nível na patente Elite.
- **Impacto no Sistema:** Apenas frontend/assets.

---

## [2026-07-12] — Ícones Mestre I / II / III

- **O que foi alterado:** Assets `public/patentes/mestre_i.png`, `mestre_ii.png`, `mestre_iii.png`; `PatenteIcon.tsx` mapeia os três níveis de Mestre por slug.
- **Por que foi alterado:** Pedido de produto — arte própria por nível na patente Mestre.
- **Impacto no Sistema:** Apenas frontend/assets.

---

## [2026-07-12] — Ícones Platina I / II / III

- **O que foi alterado:** Assets `public/patentes/platina_i.png`, `platina_ii.png`, `platina_iii.png`; `PatenteIcon.tsx` mapeia os três níveis de Platina por slug.
- **Por que foi alterado:** Pedido de produto — arte própria por nível na patente Platina.
- **Impacto no Sistema:** Apenas frontend/assets.

---

## [2026-07-12] — Ícones Diamante I / II / III

- **O que foi alterado:** Assets `public/patentes/diamante_i.png`, `diamante_ii.png`, `diamante_iii.png`; `PatenteIcon.tsx` mapeia os três níveis de Diamante por slug.
- **Por que foi alterado:** Pedido de produto — arte própria por nível na patente Diamante.
- **Impacto no Sistema:** Apenas frontend/assets.

---

## [2026-07-12] — Ícones Bronze I / II / III

- **O que foi alterado:** Assets `public/patentes/bronze_i.png`, `bronze_ii.png`, `bronze_iii.png`; `PatenteIcon.tsx` passa a resolver arte por slug de nível (prioridade) e depois por família.
- **Por que foi alterado:** Pedido de produto — cada nível de Bronze tem símbolo próprio.
- **Impacto no Sistema:** Apenas frontend/assets.

---

## [2026-07-12] — Arena motor v2: pontuação por questão e patentes I/II/III

- **O que foi alterado:** Migration `20260722_arena_motor_pontuacao_v2.sql` — `arena_calc_pontos` (+2/+3/+5 acerto, −1/−2/−3 erro/timeout), bônus +3 gabarito 8/8, abandono −25, decay −15/dia, `arena_patente_slug` com níveis I/II/III (100 PA cada). Frontend: `arena-scoring.ts`, `patentes.ts`, `PatenteIcon.tsx`, regras/resultado Arena, `ArenaLeagueHeader`, `ArenaLeaderboardList`, `suporte.ts`.
- **Por que foi alterado:** Nova meta de progressão (~25 PA/rodada perfeita, patentes até 2.100+ PA); PA legado mantido sem reescala.
- **Impacto no Sistema:** Aplicar migration no Supabase `erwpykvdhqckdmtfjizw`. Desafiante: ≥2.100 PA + Top 3 global.

---

## [2026-07-12] — Competição: soma das 3 rodadas do dia no ranking

- **O que foi alterado:** Migration `20260721_arena_soma_todas_rodadas_dia.sql` — `finalizar_arena_competitiva` passa a somar `pontos_temporada` em toda rodada concluída (não substitui pela melhor do dia). Textos em `ArenaCompeticaoRegrasCard.tsx`, `ArenaCompetitiveResult.tsx` e `suporte.ts`.
- **Por que foi alterado:** Pedido de produto — limite diário de 3 partidas permanece; agora as três contribuem para o ranking.
- **Impacto no Sistema:** Aplicar a migration no Supabase remoto. Abandono (−75 PA) e decay de inatividade inalterados. `melhor_rodada_*` permanece só para desempate/estatística.

---

## [2026-07-12] — Barra superior: só ícone da patente

- **O que foi alterado:** `TopStatsBar.tsx` — removido o nome da patente ao lado do ícone; mantém `title`/`aria-label` com o nome.
- **Por que foi alterado:** Pedido de produto — barra superior mais limpa (XP + foguinhos + ícone).
- **Impacto no Sistema:** Apenas UI.

---

## [2026-07-12] — Ícones customizados de patentes (Platina → Desafiante)

- **O que foi alterado:** Assets em `public/patentes/` (`platina`, `diamante`, `mestre`, `elite`, `desafiante`); `PatenteIcon.tsx` mapeia essas patentes para `/patentes/{slug}.png`; `PatentesRankingTable.tsx` exibe um único ícone quando há arte customizada.
- **Por que foi alterado:** Pedido de produto — símbolos visuais próprios por patente (Platina e Diamante adicionados nesta etapa).
- **Impacto no Sistema:** Apenas frontend/assets. Bronze, Prata e Ouro continuam com emoji + Lucide até receberem arte.

---

## [2026-07-09] — Bottom nav estável no refresh (sem jitter)

- **O que foi alterado:** `BottomNav.tsx` (portal para `document.body` via `useLayoutEffect`, classes `fixed` inline no Tailwind), `globals.css` (estado oculto com `opacity`/`visibility` em vez de `translateY`, `transition: none`, slot `--top-stats-bar-height`), `AppShell.tsx` (`min-h-dvh`, header com altura reservada para `TopStatsBar`), `layout.tsx` (`min-h-dvh` no `body`).
- **Por que foi alterado:** No refresh o menu inferior parecia subir da parte de baixo — causado por `transform: translate3d(0,100%,0)` no estado oculto, posicionamento dentro do flex antes do portal, e possível FOUC antes do CSS `fixed` aplicar.
- **Impacto no Sistema:** Apenas frontend. Modo foco Arena continua ocultando nav/stats via CSS (`bottom-nav--hidden` + `hidden` no header), sem animação de entrada.

---

## [2026-07-09] — Patentes sem sigla (só nomes)

- **O que foi alterado:** Removido campo `sigla` de `patentes.ts`; coluna Sigla retirada de `PatentesRankingTable.tsx`; barra superior exibe nome da patente (`TopStatsBar.tsx`).
- **Por que foi alterado:** Pedido de produto — nomes já identificam as patentes; siglas eram redundantes.
- **Impacto no Sistema:** Apenas UI/tipos TypeScript.

---

## [2026-07-09] — Convite de duelo global, presença online e barra superior

- **O que foi alterado:** `GlobalSocialOverlays` + `ArenaMatchmakingProvider` — convite de duelo em qualquer tela (exceto quiz, atividade, competição/duelo em jogo); toast minimalista de pedido de amizade (5s). `usePresenceHeartbeat` — ping a cada 30s + atividade; janela online 3 min no SQL. `TopStatsBar` — label **XP**, patente ao lado dos foguinhos. `ProfileHeader` — online/offline no perfil público. Migration `20260720_presence_social_overlays.sql`.
- **Por que foi alterado:** Pedidos de produto — duelo visível fora da Arena, presença mais precisa, UX da barra e perfil.
- **Impacto no Sistema:** Migration aplicada no Supabase `erwpykvdhqckdmtfjizw`.

---

## [2026-07-09] — Chat entre amigos fluido (sem flash de carregamento)

- **O que foi alterado:** `AmigoChat.tsx` (UI otimista no envio, cache por amigo, scroll inteligente, altura fixa `h-72`, bootstrap só na primeira carga), `useConversasAmigos.ts` (`refresh({ silent: true })` no realtime), `ConversasList.tsx` (loading só quando lista vazia), `amigos/page.tsx` (`handleMessagesRead` estável com refresh silencioso).
- **Por que foi alterado:** Enviar/receber mensagens disparava reload completo com "Carregando..." e `scrollIntoView` suave em toda mudança — causando solavancos e lista sumindo a cada evento realtime ou leitura de mensagens.
- **Impacto no Sistema:** Apenas frontend. Mensagens aparecem na hora ao enviar; conversas atualizam em background; scroll só desce automaticamente se o usuário já estava no fim do chat.

---

- **O que foi alterado:** `BottomNav.tsx` (sempre montado, `memo`, indicador ativo com opacidade fixa, blur só em `md+`), `AppShell.tsx` (nav oculto via CSS em vez de desmontar), `globals.css` (`.bottom-nav`, `.app-main-with-nav` com altura alinhada a `--bottom-nav-height` + safe-area), `layout.tsx` (`viewportFit: cover`).
- **Por que foi alterado:** No mobile o menu inferior tremia ao rolar, navegar ou alternar modo foco Arena — causado por `backdrop-blur` em elemento `fixed`, desmontagem do nav (layout shift com `pb-24`) e repaint sem camada GPU.
- **Impacto no Sistema:** Apenas frontend. Modo foco Arena continua escondendo nav/stats; padding do `main` usa a mesma variável CSS da altura do nav.

---

## [2026-07-09] — Foguinho azul persistente, fix Duelo e modo foco Arena

- **O que foi alterado:** Migration `20260718_streak_gap_dias_duelo_fix.sql` — coluna `streaks.ultimo_gap_dias`, `atualizar_streak` grava o gap ao retornar após ausência, `responder_duelo` corrigido (INSERT sem coluna inexistente `questao_id`). Migration `20260719_streak_gap_clear_on_engagement.sql` — `atualizar_streak(p_apenas_entrada)` zera o gap azul ao concluir atividade; `touch_last_seen` passa `true` (só entrada no app). Frontend: `streak.ts` (`diasFolgaExibidos`), `StreakFlame.tsx`, `TopStatsBar.tsx`, `AppShell.tsx`, `AprenderStreakCard.tsx`. Arena: `ArenaFocusShell.tsx`, `ArenaFocusContext.tsx`, `ConfirmDialog.tsx`, `ArenaHub.tsx` (confirmação ao sair), `ArenaDueloGame.tsx` e `ArenaCompeticaoGame.tsx` (modo foco fullscreen, auto-avanço após resposta, erros visíveis na partida). Quiz: `AprenderBackLink` com confirmação ao sair da lição em andamento.
- **Por que foi alterado:** O foguinho azul zerava ao entrar no app; duelos não avançavam porque a RPC falhava no INSERT; competição e duelo precisavam de UI imersiva com confirmação antes de abandonar; o azul deve persistir após login até engajamento real (lição/arena).
- **Impacto no Sistema:** Migrations `20260718_streak_gap_dias_duelo_fix.sql` e `20260719_streak_gap_clear_on_engagement.sql` aplicadas no Supabase (`erwpykvdhqckdmtfjizw`). Durante partida ativa, nav/stats somem; sair exige confirmação. Azul mostra ausência atual ou último gap até completar atividade.

---

## [2026-07-08] — Foguinhos com contagens separadas (laranja e azul)

- **O que foi alterado:** `StreakFlame.tsx` — cada chama exibe seu próprio número (laranja = dias de ofensiva, azul = dias sem entrar). `TopStatsBar.tsx` — contadores independentes ao lado de cada foguinho. `AprenderStreakCard.tsx` e páginas Aprender passam `ultimoDiaAtivo` para o azul. `RewardScreen.tsx` — card de ofensiva usa contagens do componente em vez de número único.
- **Por que foi alterado:** A barra superior e os cards mostravam um único número para as duas chamas; o aluno precisa ver ofensiva e inatividade separadamente.
- **Impacto no Sistema:** Apenas frontend. Lógica em `streak.ts` inalterada.

---

## [2026-07-08] — UX Competição: tabela de pontos, countdown e copy

- **O que foi alterado:** Novo `ArenaCompeticaoRegrasCard` (tabela colapsável ganha/perde pontos, incluindo abandono −75 e decay −50/dia após 5 dias). `ArenaCompeticaoGame` — contagem regressiva 3-2-1 antes das questões (`ArenaDueloCountdown` com `variant="competicao"`), textos revisados. Copy amigável em `ArenaCompetitiveResult`, `ArenaLeagueHeader`, `ArenaModeSelector`, `ArenaLeaderboardPreview` e FAQ em `suporte.ts`. `ArenaDueloCountdown` generalizado para duelo e competição.
- **Por que foi alterado:** Alunos precisavam entender as regras de pontuação (incluindo abandono e inatividade) em linguagem natural; a rodada competitiva ganha preparação visual como no Duelo; remover jargão técnico (PA, contou_ranking) da interface.
- **Impacto no Sistema:** Apenas frontend. Sem migrations. Fluxo: menu → contagem → 8 questões → resultado.

---

## [2026-07-08] — Quiz trilha, abandono Arena e contagem diária

- **O que foi alterado:** Migration `20260717_arena_abandono_penalidade_count.sql` — abandono competitivo aplica −75 PA, `obter_ranking_arena` encerra partidas órfãs antes de contar, stale reduzido para 10 min. UI: `ArenaCompeticaoGame` (abandono ao sair/navegar, refresh do ranking), `ArenaCompetitiveResult`, `ArenaLeagueHeader` (“X de 3 rodadas usadas”), FAQ em `suporte.ts`. Quiz: voltar à trilha correta (`AprenderBackLink` com `href`), retomada de `tentativas_quiz` em `useQuizSession` e `quiz/[licaoId]/page.tsx`.
- **Por que foi alterado:** Voltar do quiz para a trilha certa; salvar progresso parcial da lição; abandonar rodada deve penalizar PA e contar no limite de 3/dia (UI mostrava contagem errada/confusa ao sair pelo navegador).
- **Impacto no Sistema:** Migration aplicada no projeto `erwpykvdhqckdmtfjizw`. Abandonar via botão, encerrar pendente ou sair da página consome rodada e desconta 75 PA.

---

## [2026-07-08] — Audit: cron de decay Arena + FAQ 3/dia

- **O que foi alterado:** Migration remota `enable_pg_cron_arena_decay` (+ arquivo `supabase/migrations/20260716_enable_pg_cron_arena_decay.sql`) — habilitou `pg_cron` e agendou `arena-decay-inatividade` (04:15 UTC → `aplicar_decay_arena_inatividade`). FAQ em `src/lib/data/suporte.ts` atualizado de “até 5/dia” para 3/dia + regras de abandono/timeout/decay.
- **Por que foi alterado:** Verificação pós-implementação: as RPCs/UI das regras da Competição já estavam OK, mas o decay **não rodava** porque `pg_cron` não estava instalado; o FAQ ainda citava 5 rodadas.
- **Impacto no Sistema:** Job ativo no projeto `erwpykvdhqckdmtfjizw`. Sem mudança de UX nas telas principais além do texto de suporte.

---

## [2026-07-08] — Regras da Competição, decay e bloqueio Computador Online

- **O que foi alterado:** Migration `20260715_arena_competicao_regras.sql` — limite diário 3 rodadas; abandono de rodada = 0 PA e conta no limite; timeout sem resposta = penalidade (−40/−50/−60 pts); decay fixo de −50 PA/dia a partir de 5 dias sem competição. UI: textos 3/dia; aba **Patentes** ao lado de Global/Minha turma; Computador Online bloqueado no seletor e nas rotas `/aprender/computador*`.
- **Por que foi alterado:** Pedidos de produto — fair play na Arena (limite, abandono, timeout) e pressão acumulativa de retorno; patentes só sob demanda; pausar o simulador.
- **Impacto no Sistema:** Migration aplicada no projeto Supabase `erwpykvdhqckdmtfjizw`. Cron `arena-decay-inatividade` permanece (04:15) com nova regra de −50 pts/dia.

---

## [2026-07-08] — Catálogo estruturado de questões das trilhas

- **O que foi alterado:** Documento `docs/CATALOGO_QUESTOES_TRILHAS.md` com ~292 questões e ~950 alternativas (7 trilhas Fase 1 via seed + Informática Avançada via Supabase); script `scripts/export-questoes-catalogo.mjs` para regenerar a partir do seed.
- **Por que foi alterado:** Disponibilizar lista estruturada (trilha → módulo → lição → questão → alternativas) para revisão pedagógica.
- **Impacto no Sistema:** Apenas documentação/scripts; conteúdo do banco não foi alterado.

---

## [2026-07-03] — Chat amigos: inbox, abas e atalhos de mensagem

- **O que foi alterado:** Migration `20260714_listar_conversas_amigos.sql` — RPC `listar_conversas_amigos` (última mensagem, preview, não lidas); `useConversasAmigos.ts`, `ConversasList.tsx`; `/amigos` com abas **Amigos | Mensagens**, inbox e deep link `?tab=mensagens&chat=username`; `AmigoChat.tsx` com `initialUsername`/`initialChatUserId`, dropdown oculto quando pré-selecionado, marcação de lidas; botões de mensagem em `ProfileFriendsSection.tsx`, `AmigosGrid.tsx` e `PublicProfileActions.tsx` via `buildAmigosChatUrl`.
- **Por que foi alterado:** Completar o fluxo social de mensagens entre amigos — abrir chat a partir do perfil ou da lista, ver conversas recentes e responder sem escolher amigo manualmente.
- **Impacto no Sistema:** Migration `20260714_listar_conversas_amigos.sql` aplicada no projeto Supabase `erwpykvdhqckdmtfjizw`. Links usam `/amigos?tab=mensagens&chat=USERNAME` (sem `@`).

---

## [2026-07-03] — UX de chat entre amigos (mensagens, atalhos e inbox)

- **O que foi alterado:** `buildAmigosChatUrl` em `chat-url.ts`; `useConversasAmigos.ts` + `ConversasList.tsx` (inbox com preview e não lidas); `AmigoChat.tsx` com `initialUsername`/`initialChatUserId`, marcação de lidas e realtime; `/amigos` com abas Amigos/Mensagens e query `?tab=mensagens&chat=username`; botão Mensagem em `AmigosGrid.tsx`; ícone/link de mensagem em `ProfileFriendsSection.tsx`; "Mandar mensagem" em `PublicProfileActions.tsx` quando amigos.
- **Por que foi alterado:** Facilitar iniciar conversas a partir de perfis e listas de amigos, com área dedicada de mensagens além do dropdown de chat.
- **Impacto no Sistema:** Sem migration — conversas agregadas client-side a partir de `mensagens_amigos` (RLS existente). Mensagens marcadas como lidas ao abrir o chat.

---

## [2026-07-03] — Apagar notificações, pedido aceito e amigos no perfil

- **O que foi alterado:** Migration `20260711_notificacoes_amigos_perfil.sql` — RPCs `excluir_notificacao`, `listar_amigos_perfil` e `responder_amizade` mantém notificação lida com `respondido: aceito`; `useNotifications.ts` + `notificacoes/page.tsx` com botão apagar; estado "Pedido aceito" em notificações e `/amigos`; `ProfileFriendsSection.tsx` com mini-avatares no perfil próprio e público.
- **Por que foi alterado:** Permitir dismiss de notificações, feedback claro ao aceitar pedidos de amizade e rede social no perfil (ver/adicionar amigos de outros alunos).
- **Impacto no Sistema:** Migration `20260711_notificacoes_amigos_perfil.sql` aplicada no projeto Supabase. Pedidos aceitos permanecem visíveis na lista até o usuário apagar.

---

## [2026-07-03] — Turmas, ranking na Arena, foguinho, nomes e chat amigos

- **O que foi alterado:** Migration `20260710_super_admin_streak_chat.sql` — `touch_last_seen` chama `atualizar_streak`, tabela `mensagens_amigos` + RLS/realtime, `excluir_turma` com bypass super admin; `super-admin.ts`; `professor/turmas/page.tsx` filtra por `professor_id`/nome + accordion/check-ins; `TurmaManager` em `AdminForms.tsx`; `ArenaRankingSection.tsx` + ranking em `ArenaHub.tsx`; `/ranking` redireciona para `/pratica#ranking`; nav Amigos em `BottomNav.tsx`; `AmigoChat.tsx`; foguinho laranja=sequência e azul=dias sem entrar em `streak.ts`, `StreakFlame.tsx`, `TopStatsBar.tsx`; `profilePublicName`/`profileDisplayName` em `display-name.ts`; `@username` em ranking/arena/amigos; cadastro exige nome completo; `BackLink` em páginas admin/app.
- **Por que foi alterado:** Pacote de 6 pedidos de produto — escopo de professor por turma, check-ins de atividades, botão voltar, lógica correta do foguinho, regras de exibição de nomes e reestruturação ranking/amigos.
- **Impacto no Sistema:** Aplicar migration `20260710_super_admin_streak_chat.sql`. Super admin `leandrostfj@gmail.com` acessa painel professor e todas as turmas. Chat amigos requer amizade aceita.

---

## [2026-07-02] — Pacote de features: ranking livre, amigos, turmas, streak, e-mail

- **O que foi alterado:** Migration `20260709_feature_requests.sql` — ranking acumulativo (cron mensal desativado, temporada `acumulativo`), RPCs `excluir_turma`, `aplicar_decay_arena_inatividade`, `notificar_amigos_ultrapassagem_arena`, `username_disponivel`, `touch_last_seen`, `listar_amigos` com online; colunas `nome_completo`, `last_seen_at`; página `/amigos`; `StreakFlame`/`TopStatsBar` com foguinhos azul+laranja; horários manhã/tarde 2h em `signup-turma.ts`; e-mail boas-vindas em `welcome-mail.ts` + `signup/route.ts`; exclusão de turma em `AdminForms.tsx`; `@username` no ranking; labels "Nome completo" no cadastro/perfil.
- **Por que foi alterado:** Implementar os 13 pedidos de produto (pontuação sem reset mensal, gestão de turmas, decay por inatividade, social/amigos, streak visual, nome completo, horários, e-mail pós-cadastro, notificações de ultrapassagem, username único).
- **Impacto no Sistema:** Aplicar migration `20260709_feature_requests.sql` no Supabase. E-mail de boas-vindas requer `RESEND_API_KEY` ou SMTP configurado (mesmas vars do suporte). Decay da Arena roda via pg_cron diário se extensão disponível.

---

## [2026-07-02] — Pacote WhatsApp: turmas, atividades, arena, foguinho

- **O que foi alterado:** `professor/turmas/page.tsx` e `AdminForms.tsx` — lista de alunos por turma; `useAtividades.ts` e `atividades/[id]/page.tsx` — envio liberado após ≥3 questões preenchidas; migration `20260708_whatsapp_fixes.sql` — timeout arena (0 pts), abandono de rodada/duelo, notificações `desafio_duelo`; `ArenaCompeticaoGame.tsx`, `ArenaDueloGame.tsx`, `arena-answer.ts`, `ArenaHub.tsx`; `notificacoes/page.tsx`, `useNotifications.ts`, `useArenaMatchmaking.ts`; `StreakFlame.tsx`, `AppShell.tsx`, `streak.ts` — foguinho diário; `ArenaTreinoResult.tsx` — removido texto "modo prática"; labels PA → pts na competição.
- **Por que foi alterado:** Pedidos recebidos via WhatsApp para melhorar gestão de turmas, trava pedagógica de atividades, UX da arena (timer, saída, notificações) e correção do indicador de ofensiva diária.
- **Impacto no Sistema:** Aplicar migration `20260708_whatsapp_fixes.sql` no Supabase. Duelos passam a gerar notificação persistente além do broadcast realtime.

---

- **O que foi alterado:** Removido pacote `taizai-avatars` (Nanatsu no Taizai / 7 Pecados); criado `packages/avengers-avatars` com 16 heróis MCU; `AvatarPicker.tsx` aba renomeada para "Vingadores"; `package.json` e `next.config.ts` atualizados para o novo pacote e domínio Fandom MCU.
- **Por que foi alterado:** Substituir o tema dos 7 Pecados Capitais por avatares dos Vingadores, mantendo o mesmo padrão de pacotes locais com imagens via Fandom CDN.
- **Impacto no Sistema:** Rodar `npm install` após pull. Sem migration de banco — `profiles.avatar_url` continua armazenando URLs; usuários com avatar Taizai antigo mantêm a URL salva, mas o personagem deixa de aparecer no seletor.

---

## [2026-06-30] — Práticas avançadas no Modo Computador Online

- **O que foi alterado:** Modo `practiceKind: typing` com `expectedText`; flag `noVisualHints` (sem highlight/pulse/hint); teclado com números e símbolos; `PracticeContextPanel` com enunciado e `contextImage`; mockups SVG em `public/simulador/`; migration `20260707_modo_computador_avancado.sql` reescreve ~29 questões.
- **Por que foi alterado:** Práticas de uma tecla com dicas visuais eram triviais; alunos precisam ler contexto (Excel/Word/Explorer) e digitar fórmulas/atalhos sem ajuda de cores.
- **Impacto no Sistema:** Aplicar migration `20260707_modo_computador_avancado.sql`. Testar Excel com fórmula `=SOMA(A1:A10)`.

---

## [2026-06-30] — Conteúdo Modo Computador para 6 assuntos restantes

- **O que foi alterado:** Migration `20260706_seed_modo_computador_conteudo.sql` — 16 sessões, 21 questões `pratica_windows` e vínculos `modo_computador_questoes` para IPD, Segurança, Word, Excel, PowerPoint e Workspace; lições/quizzes placeholder (prefixos f3/f4); cenários `open_word` e `open_powerpoint` em `scenarios.ts`, `types.ts`, `windows-engine.ts`, `StartMenu.tsx` e `WindowsSimulator.tsx`.
- **Por que foi alterado:** Assuntos do Modo Computador Online exibiam "Em breve" por não terem sessões — alunos precisam praticar simulador Windows/teclado alinhado a cada trilha da Fase 1.
- **Impacto no Sistema:** Aplicar migration `20260706_seed_modo_computador_conteudo.sql` no Supabase. Acesse **Aprender → Computador Online** e teste cada assunto. Deploy do frontend necessário para cenários Word/PowerPoint.

---

## [2026-06-18] — Modo Computador Online (separado das trilhas)

- **O que foi alterado:** Hub em `/aprender` com `AprenderModeSelector` (Trilhas | Computador Online); rotas `/aprender/trilhas`, `/aprender/computador`, `/aprender/computador/[assuntoSlug]`, `/aprender/computador/sessao/[sessaoId]`; componentes `ComputadorAssuntosGrid`, `ComputadorSessoesList`, `KeyboardSimulator`/`WindowsSimulator` reutilizados; migration `20260705_modo_computador.sql` — tabelas do modo, RPCs `modo_computador_home`, `modo_computador_assunto`, `finalizar_sessao_computador`; trilha `aprendendo-pc` desativada; conteúdo de prática migrado para assunto `windows`.
- **Por que foi alterado:** O simulador Windows/teclado deve ser um **modo de aprendizado** com assuntos de todas as trilhas, não uma trilha isolada — prática livre no celular simulando o computador.
- **Impacto no Sistema:** Aplicar migration `20260705_modo_computador.sql` no Supabase. Acesse **Aprender → Computador Online**. URLs antigas `/aprender?trilha=...` redirecionam para `/aprender/trilhas?trilha=...`.

---

## [2026-06-30] — Correção de toque no simulador Windows (criar pasta)

- **O que foi alterado:** `WindowsSimulator.tsx` — coordenadas relativas corretas no long-press da área de trabalho e `setPointerCapture` para não cancelar o gesto no mobile; `DesktopIcon.tsx` — mesma melhoria de captura de ponteiro; `MissionToast.tsx` — `pointer-events-none` para não bloquear toques; `ContextMenu.tsx` — `onPointerDown` nos itens e backdrop para resposta imediata no touch.
- **Por que foi alterado:** No cenário `create_folder`, o menu de contexto abria fora da tela (coordenadas subtraídas duas vezes) e o long-press era cancelado por `pointerleave` em dispositivos touch.
- **Impacto no Sistema:** Sem migration. Testar em `/aprender?trilha=aprendendo-pc` → módulo **Organização de Arquivos** → lição com prática **"Crie uma nova pasta no Desktop"** (toque longo na área vazia → Nova pasta).

---

## [2026-06-30] — Simulador de teclado virtual na trilha Aprendendo no Computador

- **O que foi alterado:** `KeyboardSimulator.tsx`, `keyboard-types.ts`, `keyboard-layout.ts`, `keyboard-validator.ts`; `parse-config.ts` com modo `keyboard`; `quiz/[licaoId]/page.tsx` roteia prática de teclado vs desktop; migration `supabase/migrations/20260704_aprendendo_pc_teclado.sql` — lição "Teclado e Atalhos" com 5 questões `pratica_windows` (Shift, Caps Lock, Backspace, Ctrl+C, tecla Windows).
- **Por que foi alterado:** Alunos da trilha `aprendendo-pc` precisam praticar teclas e atalhos com feedback visual no teclado virtual, sem quebrar o simulador de desktop existente.
- **Impacto no Sistema:** Migração `20260704_aprendendo_pc_teclado.sql` no Supabase `erwpykvdhqckdmtfjizw`. Sem novas dependências npm. Teste em `/aprender?trilha=aprendendo-pc` → lição **Teclado e Atalhos**.

---

## [2026-06-30] — Painel professor (Atividades primeiro) + trilha Aprendendo no Computador

- **O que foi alterado:** `src/app/(admin)/professor/page.tsx` — dashboard com seção **Atividades** no topo e **Ranking** no rodapé; `layout.tsx` — nav reordenada (Atividades em destaque); `ProfessorAtividadesView.tsx` — clique no nome do aluno expande respostas; `TrilhaList.tsx` + `fase1-slugs.ts` — card promocional 🖥️ para trilha `aprendendo-pc`; migration `supabase/migrations/20260703_seed_aprendendo_pc.sql` — 1 trilha, 2 módulos, 3 lições, 7 questões (3× `pratica_windows` + MC/VF); RPC `arena_questoes` exclui `aprendendo-pc`.
- **Por que foi alterado:** Professores precisam ver entregas dos alunos ao abrir o painel; alunos precisam de entrada dedicada para praticar Windows com simulador interativo, fora da trava da Fase 1 e da Arena global.
- **Impacto no Sistema:** Migração `20260703_seed_aprendendo_pc.sql` aplicada no Supabase `erwpykvdhqckdmtfjizw`. Acesse `/aprender?trilha=aprendendo-pc` ou o card azul no topo de **Aprender**. Professor: `/professor` mostra atividades primeiro.

---

## [2026-06-30] — Tabela de patentes da Competição (PA e ícones)

- **O que foi alterado:** `PatentesRankingTable.tsx`, `PatenteIcon.tsx`; `patentes.ts` com emojis e `faixaPontosPatente()`; tabela visível em `/pratica` e `/pratica/competicao`; modal `PatentesInfoModal` refatorado; ícones distintos por patente (Medal, Award, Star, Gem, Diamond, Flame, Sparkles, Crown).
- **Por que foi alterado:** Alunos e professores precisam consultar claramente quantos PA cada patente exige e qual ícone representa cada ranking na temporada competitiva.
- **Impacto no Sistema:** Apenas frontend. Sem migração. Consulte a tabela na Arena ou no modo Competição.

---

## [2026-06-30] — Painel do professor: banco de perguntas por trilha/módulo

- **O que foi alterado:** `ProfessorQuestoesView.tsx`, `ProfessorQuestoesPanel.tsx`, `professor-questoes.ts`; página `/professor/questoes` reestruturada; `QuestionForm` ampliado (tipos lacuna/ordenação, dificuldade, callback pós-criação); layout professor `max-w-4xl`.
- **Por que foi alterado:** Professores precisam consultar perguntas e alternativas organizadas por conteúdo, com paginação leve (3 iniciais + Ver mais), e poder adicionar ou excluir questões sem sobrecarregar a interface.
- **Impacto no Sistema:** Apenas frontend + RLS existente (`questoes_teacher`, `alternativas_teacher`). Nenhuma migração necessária. Acesse **Área do Professor → Perguntas**.

---


- **O que foi alterado:** Migration `supabase/migrations/20260702_seed_ipd_modulo4_redes.sql` e bloco correspondente em `supabase/seed_conteudo.sql` — novo módulo IPD M4 (`ordem` 3), 5 lições (L12–L16, incluindo boss), 5 quizzes e 25 questões sobre Internet/IP, modems/roteadores/cabos, Wi-Fi 2,4 vs 5 GHz, DNS e desafio boss integrador; todos com `trilha_slug = 'ipd'`.
- **Por que foi alterado:** Fechar o arco de conectividade da trilha IPD com conteúdo pedagógico sobre rede global, endereçamento IP (público/privado, IPv4/IPv6), infraestrutura doméstica, escolha de banda Wi-Fi e resolução DNS — seguindo o mix M3 (~2 MC, 1 VF, 1 lacuna, 1 ordenação por lição) e pegadinhas de concurso no boss.
- **Impacto no Sistema:** Requer aplicação da migração `20260702_seed_ipd_modulo4_redes.sql` no Supabase. IPD passa de 60 para 85 questões no modo Aprender. Novas questões entram na Arena/Duelo/Treino via filtro `trilha_slug = 'ipd'`.

---

## [2026-07-01] — IPD Módulo 3: Armazenamento e Arquivos (25 questões)

- **O que foi alterado:** Migration `supabase/migrations/20260701_seed_ipd_modulo3_armazenamento.sql` e bloco correspondente em `supabase/seed_conteudo.sql` — novo módulo IPD M3 (`ordem` 2), 5 lições (L7–L11, incluindo boss), 5 quizzes e 25 questões com mix de `multipla_escolha`, `verdadeiro_falso`, `complete_lacuna` e `ordenacao_blocos`; todos com `trilha_slug = 'ipd'`.
- **Por que foi alterado:** Expandir a trilha IPD com conteúdo pedagógico sobre memória vs armazenamento, HD/SSD, compressão, sistemas de arquivos (FAT32/NTFS/exFAT) e desafio boss integrador — alinhado à meta de 100 lições por trilha e ao padrão de 5 questões por lição.
- **Impacto no Sistema:** Requer aplicação da migração `20260701_seed_ipd_modulo3_armazenamento.sql` no Supabase. IPD passa de 35 para 60 questões no modo Aprender. Novas questões entram na Arena/Duelo/Treino via filtro `trilha_slug = 'ipd'`.

---

## [2026-06-29] — Expansão pedagógica IPD Módulo 1 (Fundamentos do Computador)

- **O que foi alterado:** Migration `supabase/migrations/20260631_expand_ipd_modulo1.sql` e bloco correspondente em `supabase/seed_conteudo.sql` — 3 novas questões (`complete_lacuna`, `ordenacao_blocos`, `multipla_escolha` nobreak) nas lições 1–3 do módulo IPD M1; 2 variantes de repetição espaçada (`complete_lacuna` para Q1, `ordenacao_blocos` para Q15) com alternativas em `variante_alternativas`.
- **Por que foi alterado:** Evoluir o padrão pedagógico em 3 formatos (múltipla escolha → completar lacuna → ordenação de blocos) no primeiro módulo da trilha IPD, reforçando etimologia de informática, fluxo usuário-sistema e distinção nobreak/estabilizador.
- **Impacto no Sistema:** Requer aplicação da migração `20260631_expand_ipd_modulo1.sql` no Supabase. Cada quiz do M1 passa de 5 para 6 questões no modo Aprender (18 total no módulo). Novos tipos entram na Arena/Duelo via `arena_tipos_questao()` existente.

---

## [2026-06-30] — Seed Informática Avançada (Fase 2) — Questões de Concurso Q33–Q42

- **O que foi alterado:** Migration `supabase/migrations/20260630_seed_informatica_avancada.sql` com trilha `informatica_avancada` (inativa por padrão), 2 módulos, 5 lições, quizzes e 10 questões reais de concurso (FGV/CESPE/VUNESP). Componentes `TrilhaList.tsx` e animações em `globals.css` (`trilha-avancada-glow-locked`, `trilha-avancada-glow-unlocked`, `trilha-avancada-icon-glow`) para destaque visual da trilha bloqueada/desbloqueada.
- **Por que foi alterado:** Introduzir a Fase 2 pedagógica com conteúdo de alto nível (concurso público), mantendo a trilha invisível na Arena global até o aluno concluir 100% das 7 trilhas essenciais — conforme `INFO_ARCH.md`.
- **Impacto no Sistema:** Requer aplicação da migração `20260630_seed_informatica_avancada.sql` no Supabase. A trilha só aparece desbloqueada em Aprender/Duelo/Treino quando `aluno_concluiu_fase1()` retorna verdadeiro; permanece excluída da Competição global por padrão.

---

## [2026-06-29] — Novos tipos pedagógicos, trava Fase 1 e RPCs Arena

- **O que foi alterado:** Migration `supabase/migrations/20260629_novos_tipos_e_travas.sql` — enum `questao_tipo` estendido com `complete_lacuna` e `ordenacao_blocos`; coluna `questoes.trilha_slug` denormalizada com trigger de sync; funções `fase1_trilha_slugs()`, `aluno_concluiu_fase1()`, `arena_tipos_questao()`, `questao_resposta_correta()`; RPCs `arena_questoes`, `duelo_questoes` e `finalizar_quiz` atualizados para filtrar Fase 1 e validar novos tipos. Frontend: `CompleteLacunaCard.tsx`, `OrdenacaoBlocosCard.tsx`, `QuizQuestionRenderer.tsx`, `validate-answer.ts`, `arena-answer.ts`, hooks `useFase1Unlock.ts` e lib `fase1-unlock.ts` / `fase1-slugs.ts`.
- **Por que foi alterado:** Implementar a evolução pedagógica em 3 formatos (múltipla escolha → completar lacuna → ordenação de blocos) e garantir no servidor que `informatica_avancada` e `pratica_windows` não entrem em sorteios globais da Arena sem autorização explícita.
- **Impacto no Sistema:** Requer aplicação da migração `20260629_novos_tipos_e_travas.sql`. Slugs canônicos de trilha normalizados (`windows`, `seguranca_informacao`). Quiz, Arena, Duelo e Treino passam a renderizar e validar os novos tipos de questão.

---

## [2026-06-29] — Documento de arquitetura INFO_ARCH e regras do Cursor

- **O que foi alterado:** Criação de `INFO_ARCH.md` na raiz do projeto e de `.cursorrules` com regras obrigatórias para agentes e desenvolvedores (separação Atividades vs Arena/Duelo, trava `informatica_avancada`, padrão pedagógico de variantes, nomes de colunas SQL, meta de 100 lições por trilha).
- **Por que foi alterado:** Centralizar a fonte única da verdade sobre modelagem de dados, regras de conteúdo e comportamento dos modos de jogo, evitando regressões quando o código é gerado por IA ou por múltiplos contribuidores.
- **Impacto no Sistema:** Toda nova migração, seed ou componente deve ser validada contra `INFO_ARCH.md`. Agentes do Cursor devem ler o arquivo antes de gerar código estrutural.

---

## [2026-06-30] — Correção de cadastro: turma criada automaticamente no signup

- **O que foi alterado:** Migrations `20240630120000_signup_turma_auto_create.sql` e `20240630130000_fix_turma_found_null.sql` — RPC `obter_ou_criar_turma`, correção de `find_turma_by_normalized_fields` (retorno `NULL` quando não há match real), integração em `resgatar_codigo_convite` e `handle_new_user`. Cadastro aceita dias Sáb→Sáb e horários Manhã/Tarde/19:30.
- **Por que foi alterado:** Alunos com código universal `INFO2026` falhavam ao se cadastrar quando a combinação professor+dia+turno ainda não existia na tabela `turmas`, ou quando a função de busca retornava linha vazia com `FOUND=true`.
- **Impacto no Sistema:** Requer aplicação das duas migrações no Supabase. Novos alunos passam a obter `turma_id` automaticamente sem intervenção manual do professor.

---

## [2026-06-29] — Duelo com espera do oponente e códigos de professor

- **O que foi alterado:** Migration `20240629200000_duelo_wait_professor_codes.sql` — flags de prontidão em `duelo_salas`, coluna `audience` em `invite_codes`, RPCs `listar_nomes_professores`, `listar_alunos_do_professor`, `obter_status_duelo`. Cadastro separado aluno (`INFO2026`) / professor (`PROF2026`); páginas `/recuperar-senha` e `/redefinir-senha`; área `/professor/atividades`.
- **Por que foi alterado:** O duelo encerrava prematuramente quando um jogador terminava antes do oponente; professores precisavam de fluxo de cadastro e convite distinto do aluno.
- **Impacto no Sistema:** Requer aplicação da migração no Supabase. Resultado do duelo só é exibido quando ambos os jogadores finalizam (poll + Realtime em `duelo_salas`).

---

## [2026-06-28] — Cadastro liberado e ranking Arena ampliado

- **O que foi alterado:** Ajustes em fluxo de cadastro e perfil (`0444ffe`); migrations `20240629130000_arena_ranking_todos_alunos.sql`, `20240629140000_ranking_turma_por_horario.sql`, `20240629180000_ranking_arena_participantes.sql` — ranking inclui alunos com 0 PA e filtro de turma por professor+dia+turno normalizados; página `/perfil/[username]` client-side; `inicializar_progresso_aluno` para alunos novos.
- **Por que foi alterado:** Professores e alunos sem turma eram excluídos do ranking; perfis públicos retornavam 404 ao abrir pelo leaderboard; trilhas vazias para contas recém-criadas.
- **Impacto no Sistema:** Ranking Arena e perfis públicos funcionam para todo aluno autenticado. Toggle Global | Minha turma em `/ranking` usa mesma regra de matching do cadastro.

---

## [2026-06-26] — Sons, avatares, amigos e duelo entre amigos

- **O que foi alterado:** `SoundsContext.tsx` (Web Audio API procedural), `AvatarPicker.tsx` com 44 presets DiceBear, componentes sociais (`AmigosGrid`, `DesafiarPopover`, `ConviteDueloModal`), migration `20240629170000_sugestoes_suporte.sql` (tabela `sugestoes_sistema`), página `/suporte`, foguinho diário `AprenderStreakCard`, embaralhamento Fisher-Yates em `QuestionCard`.
- **Por que foi alterado:** Elevar engajamento (feedback sonoro estilo Duolingo), identidade visual por avatar e interação social PvP fora do ranking mensal.
- **Impacto no Sistema:** Domínio `api.dicebear.com` liberado em `next.config.ts`. Sons persistidos via toggle em `localStorage`.

---

## [2026-06-25] — Módulo Social, Patentes e Arena estilo Free Fire

- **O que foi alterado:** Migration `20260625_modulo_social.sql` — `codigo_aluno` (INFO-XXXX), tabelas `amizades`, `duelo_salas`, `duelo_questoes`, `duelo_respostas` e RPCs sociais/de duelo. Componentes `ArenaDueloGame.tsx`, `ArenaCompeticaoGame.tsx`, `ArenaTreinoGame.tsx`, `PatenteBadge.tsx`, `src/lib/gamification/patentes.ts` (8 patentes Bronze→Desafiante). Rotas `/pratica` com abas Competição / Treino / Duelo.
- **Por que foi alterado:** Separar ranking mensal (PA) de duelos informais entre amigos; gamificação visual com patentes metálicas e efeitos CSS (`arena-mode-glow-*` em `globals.css`).
- **Impacto no Sistema:** Requer aplicação de `20260625_modulo_social.sql` e correção `20240629000000_arena_competitive_rpcs_fix.sql` no remoto. Treino deixa de conceder XP; Competição usa 8 questões mistas das trilhas Fase 1.

---

## [2026-06-24] — Perfil aluno/professor, matching de turma e atividades da apostila

- **O que foi alterado:** Migration `20240626000000_role_turma_matching.sql` — `profiles.curso`, `normalize_turma_field`, `find_turma_by_normalized_fields`, role no `handle_new_user`. Migration `20240625000000_atividades_apostila.sql` — `atividade_questoes`, `respostas_json`, 27 atividades e 131 questões extraídas dos PDFs 2026 via `scripts/extract_atividades_apostila.py`. Páginas `/login` e `/cadastro` com seletor Aluno/Professor; painel `/professor`.
- **Por que foi alterado:** Cadastro flexível sem turma fixa no código de convite; substituir tarefas genéricas por conteúdo real da apostila com desbloqueio progressivo linear.
- **Impacto no Sistema:** Seeds `seed_atividades_apostila.sql` devem ser aplicados após a migration de atividades. Professores redirecionam para `/professor` após login.

---

## [2026-06-24] — Dificuldade adaptativa e revisão espaçada

- **O que foi alterado:** Migration `20240624000000_dificuldade_revisao.sql` — constraint e backfill de `dificuldade`, tabelas `questao_variantes`, `variante_alternativas`, `revisao_agendada`, RPCs `revisoes_pendentes`, `concluir_revisao`, `agendar_revisoes_tentativa`. Componentes `StreakFlame`, `AtividadeResultScreen`; quiz ordena básico → avançado com revisões no início da sessão.
- **Por que foi alterado:** Fundar repetição espaçada e rampa de dificuldade no modo Aprender, aumentando retenção sem misturar com fluxo da Arena.
- **Impacto no Sistema:** `finalizar_quiz` agenda revisões automaticamente. `arena_questoes` exclui `pratica_windows`.

---

## [2026-06-22] — Cadastro universal INFO2026 e seção Atividades

- **O que foi alterado:** Migration `20240622000000_universal_signup_atividades.sql` — código de convite sem turma fixa, tabelas `atividades` e `atividade_respostas`, listagem e envio de respostas abertas semanais.
- **Por que foi alterado:** Permitir que cada aluno escolha turma no cadastro e responder tarefas escritas fora do fluxo de quiz/Arena.
- **Impacto no Sistema:** Lógica de `atividades` permanece isolada da Arena e do Duelo (regra permanente em `INFO_ARCH.md`).

---

## [2026-06-21] — Simulador Windows 11 (Prática interativa)

- **O que foi alterado:** Migration `20240621000000_pratica_windows.sql` e seed `seed_pratica_windows.sql` — tipo `pratica_windows` com cenários interativos (Menu Iniciar, pastas, etc.).
- **Por que foi alterado:** Treinar habilidades práticas de Windows 11 com simulação hands-on, distinta de múltipla escolha tradicional.
- **Impacto no Sistema:** Questões `pratica_windows` excluídas dos sorteios globais da Arena por padrão.

---

## [2026-06-18] — Arena competitiva mensal e multitrilha

- **O que foi alterado:** Migrations `20240618000000`–`20240618000300` e `20240627000000_arena_temporadas.sql` — `arena_temporadas`, `arena_cohortes`, `arena_ranking`, `arena_partidas`, RPCs `iniciar_arena_competitiva`, `responder_arena_competitiva`, `finalizar_arena_competitiva`, `obter_ranking_arena`, `virar_temporada_arena`, `progresso_trilha`, notificações, colunas `ilustracao` e `dificuldade`.
- **Por que foi alterado:** Criar competição mensal com ligas (Pedra→Diamante), PA separado do XP semanal de Aprender, e progresso independente por trilha.
- **Impacto no Sistema:** Limite de 5 rodadas competitivas/dia; job `pg_cron` no dia 1 para virada de temporada. `/ranking` deixa explícito que é XP semanal, não Arena.

---

## [2026-06-17] — Schema inicial e conteúdo das 7 trilhas essenciais

- **O que foi alterado:** Migration `20240617000000_initial_schema.sql`, seed `seed_conteudo.sql` (IPD, Windows, Segurança, Word, Excel, PowerPoint, Workspace), páginas login/cadastro/aprender/quiz/ranking/perfil, gamificação (XP, streaks, badges, `finalizar_quiz`). Projeto base Next.js 16 (commit `225928c`).
- **Por que foi alterado:** Fundar a plataforma InfoPlay com trilhas didáticas, autenticação Supabase e fluxo de quiz gamificado.
- **Impacto no Sistema:** Stack inicial: Next.js 16, React 19, Tailwind CSS 4, Supabase Auth + RLS, PWA via `@ducanh2912/next-pwa`.

---

## Como registrar alterações

Toda funcionalidade nova, correção de bug relevante, migração de banco ou refatoração estrutural deve gerar uma entrada **no topo** deste arquivo (abaixo do separador `---`), na data em que a alteração for concluída.

**Formato obrigatório:**

```markdown
## [AAAA-MM-DD] — Título resumido
- **O que foi alterado:** arquivos, tabelas, RPCs ou componentes tocados.
- **Por que foi alterado:** motivo técnico ou pedagógico.
- **Impacto no Sistema:** migrações a aplicar, variáveis de ambiente, mudança de fluxo.
```

**Regras:**

1. Uma entrada por entrega lógica (não misturar migração de Arena com seed de atividades na mesma data sem subtítulo claro).
2. Mencionar migrations pelo nome exato do arquivo em `supabase/migrations/`.
3. Escrever em português, objetivo e verificável.
4. Agentes do Cursor devem acrescentar a entrada antes de considerar a tarefa concluída (ver também `.cursorrules`).
5. O arquivo `.cursor/CHANGELOG.md` é legado interno do Cursor; o histórico oficial do projeto é **este** `CHANGELOG.md` na raiz.
