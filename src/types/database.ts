export type UserRole = "student" | "teacher" | "admin";
export type LicaoStatus = "locked" | "available" | "completed";
export type LicaoTipo = "lesson" | "review" | "boss";
export type QuestaoTipo =
  | "multipla_escolha"
  | "verdadeiro_falso"
  | "complete_lacuna"
  | "ordenacao_blocos"
  | "resposta_digitada"
  | "multipla_selecao"
  | "pratica_windows";
export type Dificuldade = "basico" | "intermediario" | "avancado";
export type TipoNotificacao =
  | "streak_risco"
  | "inatividade"
  | "ultrapassagem"
  | "subiu_ranking"
  | "conquista"
  | "conquista_moedas"
  | "generica"
  | "pedido_amizade"
  | "desafio_duelo"
  | "mensagem"
  | "sistema"
  | "convite_clan";

export interface Profile {
  id: string;
  username: string;
  display_name: string;
  nome_completo?: string | null;
  avatar_url: string | null;
  bio: string | null;
  role: UserRole;
  turma_id: string | null;
  dia_semana?: string | null;
  turno?: string | null;
  professor_nome?: string | null;
  curso?: string | null;
  xp_total: number;
  moedas?: number;
  tag_equipada_id?: string | null;
  moldura_equipada_id?: string | null;
  banner_equipado_id?: string | null;
  efeito_nome_equipado_id?: string | null;
  medalha_equipada_id?: string | null;
  codigo_aluno?: string | null;
  tokens_troca_nome?: number;
  liga_arena_id?: string | null;
  last_seen_at?: string | null;
  created_at: string;
}

export interface Streak {
  profile_id: string;
  semanas_consecutivas: number;
  ultima_semana_ativa: string | null;
  recorde: number;
  dias_consecutivos?: number;
  ultimo_dia_ativo?: string | null;
  recorde_dias?: number;
  ultimo_gap_dias?: number;
  ofensiva_perdida_dias?: number;
}

export interface Badge {
  id: string;
  slug: string;
  nome: string;
  icone: string;
  criterio: { tipo?: string; valor?: number } | Record<string, unknown>;
  recompensa_moedas?: number;
  created_at?: string;
}

export interface BadgeUsuario {
  id?: string;
  profile_id: string;
  badge_id: string;
  desbloqueado_em: string;
  moedas_coletadas?: boolean;
  badge?: Badge;
}

export type LojaItemTipo =
  | "consumivel"
  | "tag"
  | "moldura"
  | "medalha"
  | "efeito_nome"
  | "banner"
  | "boost"
  | "bau";

export type LojaRaridade = "comum" | "raro" | "epico" | "lendario";

/** Requisito (mérito) para comprar: todos os campos informados precisam ser cumpridos. */
export interface LojaRequisito {
  nivel?: number;
  ofensiva?: number;
  arena_pa?: number;
  /** slug da trilha que precisa estar 100% concluída */
  trilha?: string;
  trilhas_concluidas?: number;
  lendario?: boolean;
  top1_arena?: boolean;
  /** só quem é o 1º do ranking da Arena agora */
  top1_atual?: boolean;
  campeao?: number;
  duelos_vencidos?: number;
}

/** Conquistas do aluno usadas para liberar itens da loja. */
export interface LojaProgresso {
  nivel: number;
  ofensiva: number;
  arena_pa: number;
  trilhas?: string[];
  trilhas_concluidas?: number;
  lendario?: boolean;
  top1_arena?: boolean;
  top1_atual?: boolean;
  campeao?: number;
  duelos_vencidos?: number;
}

export interface LojaItem {
  id: string;
  slug: string;
  nome: string;
  descricao: string;
  tipo: LojaItemTipo;
  preco_moedas: number;
  payload: {
    texto?: string;
    tone?: string;
    cssClass?: string;
    efeito?: string;
  } & Record<string, unknown>;
  ordem?: number;
  raridade?: LojaRaridade;
  requisito?: LojaRequisito | null;
}

export interface LojaCompra {
  item_id: string;
  comprado_em: string;
  consumido_em?: string | null;
  slug?: string;
  tipo?: LojaItemTipo;
}

export interface LojaPayload {
  moedas: number;
  tag_equipada_id: string | null;
  moldura_equipada_id: string | null;
  banner_equipado_id?: string | null;
  efeito_nome_equipado_id?: string | null;
  medalha_equipada_id?: string | null;
  inventario?: { item_id: string; quantidade: number }[];
  boosts?: { mult_fator: number; mult_partidas: number; escudo_ate: string | null };
  progresso?: LojaProgresso;
  /** impulsos comprados nesta semana por grupo (dobro, triplo, escudo) */
  compras_semana?: Record<string, number>;
  limite_semanal?: number;
  ofensiva_perdida_dias: number;
  itens: LojaItem[];
  compras: LojaCompra[];
}

export interface Trilha {
  id: string;
  slug: string;
  nome: string;
  descricao: string | null;
  icone: string;
  ordem: number;
  ilustracao?: string | null;
  ativo?: boolean;
}

export interface Modulo {
  id: string;
  trilha_id: string;
  titulo: string;
  subtitulo: string | null;
  ordem: number;
  ilustracao?: string | null;
}

export interface Licao {
  id: string;
  modulo_id: string;
  titulo: string;
  tipo: LicaoTipo;
  ordem: number;
  ilustracao?: string | null;
  /** false = suspensa (ex.: Prática Simulador até o simulador ficar pronto) */
  ativo?: boolean;
}

export interface Quiz {
  id: string;
  licao_id: string;
  xp_base: number;
  tempo_estimado_min: number;
}

export interface Questao {
  id: string;
  quiz_id: string;
  trilha_slug?: string | null;
  enunciado: string;
  tipo: QuestaoTipo;
  ordem: number;
  explicacao: string | null;
  ilustracao?: string | null;
  imagem_url?: string | null;
  imagem_legenda?: string | null;
  dificuldade?: Dificuldade;
  configuracao_pratica?: Record<string, unknown> | null;
  configuracao_variante?: Record<string, unknown> | null;
  alternativas?: Alternativa[];
  /** Revisão espaçada vinculada (quando surfacing via RPC) */
  revisao_id?: string;
  questao_origem_id?: string;
}

/** Questão retornada pela RPC arena_questoes (alternativas embutidas) */
export interface ArenaQuestao {
  id: string;
  enunciado: string;
  tipo: QuestaoTipo;
  explicacao: string | null;
  ilustracao: string | null;
  imagem_url?: string | null;
  imagem_legenda?: string | null;
  dificuldade: Dificuldade;
  alternativas: Alternativa[];
}

export interface Alternativa {
  id: string;
  questao_id: string;
  texto: string;
  correta: boolean;
  ordem: number;
}

export interface ProgressoLicao {
  id: string;
  profile_id: string;
  licao_id: string;
  status: LicaoStatus;
  melhor_nota: number | null;
  tentativas: number;
}

export interface LeaderboardEntry {
  profile_id: string;
  username: string;
  display_name: string;
  avatar_url: string | null;
  xp_total: number;
  xp_semana: number;
  posicao: number;
  turma_id?: string | null;
}

export interface ProgressoTrilha {
  profile_id: string;
  trilha_id: string;
  trilha_nome: string;
  slug: string;
  total_licoes: number;
  licoes_concluidas: number;
  percentual: number;
}

export interface Turma {
  id: string;
  nome: string;
  ano_letivo: string;
  professor_id: string | null;
  curso?: string | null;
  turno?: string | null;
  dia_semana?: string | null;
  professor_nome?: string | null;
}

export interface Notificacao {
  id: string;
  profile_id: string;
  tipo: TipoNotificacao;
  titulo: string;
  mensagem: string;
  icone: string | null;
  data: Record<string, unknown>;
  lida: boolean;
  created_at: string;
}

export interface ArenaResult {
  xp_ganho: number;
  acertos: number;
  total: number;
}

export interface ArenaCompetitiveResult {
  pontos_rodada: number;
  acertos: number;
  total: number;
  tempo_total_ms?: number;
  contou_ranking?: boolean;
  pontos_temporada: number;
  posicao_cohort?: number;
  liga_id?: string;
  already_finished?: boolean;
}

export interface InviteCode {
  id: string;
  turma_id: string | null;
  code: string;
  max_uses: number;
  uses_count: number;
  expires_at: string | null;
  ativo: boolean;
  universal?: boolean;
}

export interface AtividadeQuestao {
  id: string;
  atividade_id: string;
  ordem: number;
  enunciado: string;
}

export interface Atividade {
  id: string;
  titulo: string;
  modulo_id: string | null;
  licao_id: string | null;
  aula_numero: number | null;
  ordem_global: number;
  ordem: number;
  ativo: boolean;
  created_at: string;
  questoes?: AtividadeQuestao[];
  modulo?: {
    id: string;
    titulo: string;
    trilha?: { id: string; nome: string; ordem: number };
  };
}

export interface AtividadeResposta {
  id: string;
  profile_id: string;
  atividade_id: string;
  respostas_json: Record<string, string>;
  concluida_em: string;
}

export interface AtividadeComStatus extends Atividade {
  concluida: boolean;
  disponivel?: boolean;
  resposta_id?: string;
  total_questoes?: number;
  /** Timestamp de conclusão desta atividade (para cooldown/catch-up da próxima). */
  concluida_em?: string | null;
  /** Quando a atividade fica liberada (após o intervalo da anterior). */
  liberada_em?: string | null;
  /** Dias restantes até liberar (null = anterior não concluída). */
  dias_restantes?: number | null;
}

export interface LicaoComProgresso extends Licao {
  status: LicaoStatus;
  quiz_id?: string;
  /** Inativa no banco: aparece na trilha, mas não entra no 100%. */
  comingSoon?: boolean;
}

export interface ModuloComLicoes extends Modulo {
  licoes: LicaoComProgresso[];
}

export interface QuizResult {
  xp_ganho: number;
  acertos: number;
  total: number;
  nota: number;
  /** Duração da tentativa (ms), calculada no cliente ou via iniciado_em/finalizado_em. */
  tempo_ms?: number;
  already_finished?: boolean;
  ofensiva_contou?: boolean;
  dias_consecutivos?: number;
  revisao?: boolean;
  /** Moedas da lição (20 na 1ª conclusão). */
  moedas_ganhas?: number;
}

export interface SnowboardLeaderboardEntry {
  posicao: number;
  profile_id: string;
  username: string;
  display_name: string;
  avatar_url: string | null;
  melhor_pontuacao: number;
  melhor_em: string;
  eu: boolean;
}

export interface SnowboardSubmitResult {
  xp_ganho: number;
  moedas_ganhas: number;
  novo_recorde: boolean;
  melhor_pessoal: number;
  posicao_global: number | null;
  posicao_turma: number | null;
}
