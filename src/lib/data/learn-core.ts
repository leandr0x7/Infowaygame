import type { SupabaseClient } from "@supabase/supabase-js";
import {
  INFORMATICA_AVANCADA_SLUG,
  normalizeTrilhaSlug,
} from "@/lib/quiz/fase1-slugs";
import { fetchAvancadaLiberada } from "@/lib/data/fase1-unlock";
import { isIpdRedesModulo } from "@/lib/quiz/redes-competicao";
import {
  isInternalPlaceholderLesson,
  stripTeacherAttribution,
} from "@/lib/learn/title-display";

export interface TrilhaResumo {
  id: string;
  slug: string;
  nome: string;
  descricao: string | null;
  icone: string;
  ilustracao: string | null;
  ordem: number;
  percentual: number;
  total_licoes: number;
  licoes_concluidas: number;
  /** Trilha avançada bloqueada até concluir Fase 1 */
  locked?: boolean;
}

export type LearnPathData = NonNullable<
  Awaited<ReturnType<typeof fetchLearnPathData>>
>;

export type LearnHome = {
  trilhas: TrilhaResumo[];
  ativa: LearnPathData | null;
};

export interface ModuloPath {
  id: string;
  titulo: string;
  subtitulo: string | null;
  ordem: number;
  ilustracao: string | null;
  licoes: {
    id: string;
    modulo_id: string;
    titulo: string;
    tipo: "lesson" | "review" | "boss";
    ordem: number;
    status: "locked" | "available" | "completed";
    quiz_id?: string;
    comingSoon?: boolean;
  }[];
  progressPercent: number;
  licoesConcluidas: number;
  totalLicoes: number;
  status: "locked" | "in_progress" | "completed";
}

/** Curso da conta logada (professor/adm enxerga todas as trilhas pela RLS, então o app filtra). */
export async function meuCurso(supabase: SupabaseClient): Promise<string> {
  const { data } = await supabase.rpc("meu_curso");
  return (data as string | null) ?? "informatica";
}

/** Resumos das trilhas ativas com progresso do aluno. */
export async function fetchTrilhaResumos(
  supabase: SupabaseClient,
  userId: string
): Promise<TrilhaResumo[]> {
  const avancadaLiberada = await fetchAvancadaLiberada(supabase, userId);

  if (avancadaLiberada) {
    await supabase.rpc("garantir_progresso_avancada", {
      p_profile_id: userId,
    });
  }

  const { data: trilhasData, error: trilhasError } = await supabase
    .from("trilhas")
    .select("*")
    .or("ativo.eq.true,slug.eq.informatica_avancada")
    .eq("curso_slug", await meuCurso(supabase))
    .order("ordem");

  if (trilhasError) {
    console.error("[fetchTrilhaResumos] trilhas:", trilhasError.message);
    throw new Error("Erro ao carregar trilhas");
  }

  const trilhas = (trilhasData ?? []) as {
    id: string;
    slug: string;
    nome: string;
    descricao: string | null;
    icone: string;
    ilustracao: string | null;
    ordem: number;
    ativo?: boolean;
  }[];

  if (trilhas.length === 0) return [];

  const { data: progressoTrilhas } = await supabase
    .from("progresso_trilhas")
    .select("*")
    .eq("profile_id", userId);

  const progMap = new Map(
    (progressoTrilhas ?? []).map((p) => [p.trilha_id, p])
  );

  return trilhas.map((t) => {
    const p = progMap.get(t.id);
    const slug = normalizeTrilhaSlug(t.slug);
    const isAvancada = slug === INFORMATICA_AVANCADA_SLUG;
    return {
      id: t.id,
      slug,
      nome: t.nome,
      descricao: t.descricao,
      icone: t.icone,
      ilustracao: t.ilustracao,
      ordem: t.ordem,
      percentual: Number(p?.percentual ?? 0),
      total_licoes: Number(p?.total_licoes ?? 0),
      licoes_concluidas: Number(p?.licoes_concluidas ?? 0),
      locked: isAvancada && !avancadaLiberada,
    };
  });
}

/** Busca trilhas e path ativo — funciona no browser e no server. */
export async function fetchLearnHome(
  supabase: SupabaseClient,
  userId: string,
  trilhaSlug?: string
): Promise<LearnHome | null> {
  const resumos = await fetchTrilhaResumos(supabase, userId);
  if (resumos.length === 0) return null;

  const ativaResumo =
    (trilhaSlug && resumos.find((r) => r.slug === trilhaSlug)) ||
    resumos.find((r) => r.percentual < 100) ||
    resumos[0];

  const ativa = await fetchLearnPathData(supabase, userId, ativaResumo.id);

  return { trilhas: resumos, ativa };
}

export async function fetchLearnPathData(
  supabase: SupabaseClient,
  userId: string,
  trilhaId?: string
) {
  const trilhaResult = trilhaId
    ? await supabase
        .from("trilhas")
        .select("*")
        .eq("id", trilhaId)
        .single()
    : await supabase
        .from("trilhas")
        .select("*")
        .eq("ativo", true)
        .eq("curso_slug", await meuCurso(supabase))
        .order("ordem")
        .limit(1)
        .single();

  const { data: trilha, error: trilhaError } = trilhaResult;

  if (
    trilha &&
    normalizeTrilhaSlug(trilha.slug) === INFORMATICA_AVANCADA_SLUG
  ) {
    const avancadaLiberada = await fetchAvancadaLiberada(supabase, userId);
    if (avancadaLiberada) {
      await supabase.rpc("garantir_progresso_avancada", {
        p_profile_id: userId,
      });
    }
  }

  if (trilhaError || !trilha) {
    if (trilhaError) {
      console.error("[fetchLearnPathData] trilha:", trilhaError.message);
    }
    return null;
  }

  const [{ data: modulosRaw }, { data: progresso }] = await Promise.all([
    supabase
      .from("modulos")
      .select("*")
      .eq("trilha_id", trilha.id)
      .order("ordem"),
    supabase
      .from("progresso_licao")
      .select("licao_id, status")
      .eq("profile_id", userId),
  ]);

  // Redes (IPD M4) fica só na Ranqueada — fora do caminho Aprender
  const modulos = (modulosRaw ?? []).filter((m) => !isIpdRedesModulo(m.id));

  const progressMap = new Map(
    (progresso ?? []).map((p) => [p.licao_id, p.status])
  );

  const moduloIds = modulos.map((m) => m.id);
  const { data: licoes, error: licoesError } =
    moduloIds.length > 0
      ? await supabase
          .from("licoes")
          .select("*, quizzes(id)")
          .in("modulo_id", moduloIds)
          .order("ordem")
      : { data: [], error: null };

  if (licoesError) {
    console.error("[fetchLearnPathData] licoes:", licoesError.message);
    return null;
  }

  const licoesComProgresso = (licoes ?? [])
    .filter((l) => !isInternalPlaceholderLesson(l.titulo ?? ""))
    .map((l) => {
      const quizData = l.quizzes as { id: string } | { id: string }[] | null;
      const quizId = Array.isArray(quizData) ? quizData[0]?.id : quizData?.id;
      const comingSoon = l.ativo === false;
      return {
        id: l.id,
        modulo_id: l.modulo_id,
        titulo: stripTeacherAttribution(l.titulo),
        tipo: l.tipo as "lesson" | "review" | "boss",
        ordem: l.ordem,
        comingSoon,
        status: (comingSoon
          ? "locked"
          : (progressMap.get(l.id) ?? "locked")) as
          | "locked"
          | "available"
          | "completed",
        quiz_id: quizId,
      };
    });

  const modulosPath: ModuloPath[] = modulos.map((m) => {
    const licoesMod = licoesComProgresso
      .filter((l) => l.modulo_id === m.id)
      .sort((a, b) => a.ordem - b.ordem);
    const ativas = licoesMod.filter((l) => !l.comingSoon);
    const concluidas = ativas.filter((l) => l.status === "completed").length;
    const total = ativas.length;
    const pct = total > 0 ? Math.round((concluidas / total) * 100) : 0;
    const allDone = total > 0 && concluidas === total;
    const hasStarted = ativas.some(
      (l) => l.status === "completed" || l.status === "available"
    );

    let status: ModuloPath["status"] = "locked";
    if (allDone) status = "completed";
    else if (hasStarted) status = "in_progress";

    return {
      id: m.id,
      titulo: stripTeacherAttribution(m.titulo),
      subtitulo: m.subtitulo,
      ordem: m.ordem,
      ilustracao: m.ilustracao ?? null,
      licoes: licoesMod,
      progressPercent: pct,
      licoesConcluidas: concluidas,
      totalLicoes: total,
      status,
    };
  });

  const moduloAtual =
    modulosPath.find((m) => m.status === "in_progress") ?? modulosPath[0];

  const licoesModuloAtual = moduloAtual?.licoes ?? [];

  const ativasTrilha = licoesComProgresso.filter((l) => !l.comingSoon);
  const completed = ativasTrilha.filter((l) => l.status === "completed").length;
  const progressPercent =
    ativasTrilha.length > 0
      ? Math.round((completed / ativasTrilha.length) * 100)
      : 0;

  return {
    trilha,
    modulos: modulosPath,
    moduloAtual,
    licoesModuloAtual,
    progressPercent,
  };
}
