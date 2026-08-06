import type { Alternativa, QuestaoTipo } from "@/types/database";

export interface QuestaoRespostaInput {
  tipo: QuestaoTipo;
  alternativas?: Alternativa[];
  configuracao_variante?: Record<string, unknown> | null;
}

export interface RespostaAlunoInput {
  alternativaId?: string | null;
  texto?: string;
  ordemIds?: string[];
  /** IDs marcados em multipla_selecao (checkbox). */
  alternativaIds?: string[];
}

function normalizeTexto(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "");
}

function sameIdSet(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  const sa = [...a].sort();
  const sb = [...b].sort();
  return sa.every((id, i) => id === sb[i]);
}

/** Valida resposta no cliente (quiz, treino arena). */
export function validateQuestaoResposta(
  questao: QuestaoRespostaInput,
  resposta: RespostaAlunoInput
): boolean {
  const alts = questao.alternativas ?? [];

  switch (questao.tipo) {
    case "multipla_escolha":
    case "verdadeiro_falso": {
      if (!resposta.alternativaId) return false;
      const alt = alts.find((a) => a.id === resposta.alternativaId);
      return alt?.correta ?? false;
    }

    case "complete_lacuna":
    case "resposta_digitada": {
      const texto =
        resposta.texto ??
        alts.find((a) => a.id === resposta.alternativaId)?.texto ??
        "";
      const norm = normalizeTexto(texto);
      if (!norm) return false;

      const gabarito = questao.configuracao_variante?.gabarito;
      if (typeof gabarito === "string" && normalizeTexto(gabarito) === norm) {
        return true;
      }

      return alts.some(
        (a) => a.correta && normalizeTexto(a.texto) === norm
      );
    }

    case "ordenacao_blocos": {
      const ids = resposta.ordemIds;
      if (!ids?.length || ids.length !== alts.length) return false;

      const expected = [...alts].sort((a, b) => a.ordem - b.ordem);
      return expected.every((alt, i) => alt.id === ids[i]);
    }

    case "multipla_selecao": {
      const ids = resposta.alternativaIds ?? [];
      if (ids.length === 0) return false;
      const gabarito = alts.filter((a) => a.correta).map((a) => a.id);
      if (gabarito.length < 2) return false;
      return sameIdSet(ids, gabarito);
    }

    case "pratica_windows":
      return false;

    default:
      return false;
  }
}

export function buildRespostaJson(
  questao: QuestaoRespostaInput,
  resposta: RespostaAlunoInput
): Record<string, unknown> | null {
  if (
    questao.tipo === "complete_lacuna" ||
    questao.tipo === "resposta_digitada"
  ) {
    const texto =
      resposta.texto ??
      questao.alternativas?.find((a) => a.id === resposta.alternativaId)?.texto;
    return texto ? { texto } : null;
  }
  if (questao.tipo === "ordenacao_blocos" && resposta.ordemIds?.length) {
    return { ordem_ids: resposta.ordemIds };
  }
  if (questao.tipo === "multipla_selecao" && resposta.alternativaIds?.length) {
    return { alternativa_ids: [...resposta.alternativaIds].sort() };
  }
  return null;
}
