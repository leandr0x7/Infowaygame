import type { AtividadeComStatus } from "@/types/database";

/** Dias de espera após concluir uma atividade antes de liberar a próxima. */
export const ATIVIDADE_INTERVALO_DIAS = 3;

/** Se levou isso ou mais desde que a aula ficou disponível, a próxima libera na hora. */
export const ATIVIDADE_ATRASO_CATCHUP_DIAS = 7;

const MS_POR_DIA = 24 * 60 * 60 * 1000;

function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * MS_POR_DIA);
}

function diasRestantesAte(liberaEm: Date, now: Date): number {
  const ms = liberaEm.getTime() - now.getTime();
  if (ms <= 0) return 0;
  return Math.max(1, Math.ceil(ms / MS_POR_DIA));
}

/** Mensagem curta para UI quando a atividade ainda está no cooldown. */
export function labelLiberacaoAtividade(
  diasRestantes: number | null | undefined
): string {
  if (diasRestantes == null || diasRestantes <= 0) {
    return "Conclua a aula anterior";
  }
  if (diasRestantes === 1) {
    return "Liberada em 1 dia";
  }
  return `Liberada em ${diasRestantes} dias`;
}

function toDate(value: string | Date | null | undefined): Date | null {
  if (!value) return null;
  const d = value instanceof Date ? value : new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

function entregueComAtraso(concluidaEm: Date, disponivelEm: Date): boolean {
  return (
    concluidaEm.getTime() - disponivelEm.getTime() >=
    ATIVIDADE_ATRASO_CATCHUP_DIAS * MS_POR_DIA
  );
}

export type DisponibilidadeAtividadesOpts = {
  /** Conta do aluno; a 1ª aula conta atraso a partir daqui. */
  alunoDesde?: string | Date | null;
};

/**
 * Primeira atividade global livre; demais só após a anterior concluída
 * e decorridos {@link ATIVIDADE_INTERVALO_DIAS} dias (ordem_global).
 * Se a anterior levou {@link ATIVIDADE_ATRASO_CATCHUP_DIAS} dias ou mais
 * desde que estava disponível, a próxima libera na hora.
 */
export function calcularDisponibilidadeAtividades(
  atividades: AtividadeComStatus[],
  now: Date = new Date(),
  opts?: DisponibilidadeAtividadesOpts
): AtividadeComStatus[] {
  const ordenadas = [...atividades].sort(
    (a, b) => a.ordem_global - b.ordem_global || a.id.localeCompare(b.id)
  );
  const alunoDesde = toDate(opts?.alunoDesde ?? null);
  const atraso = ordenadas.map(() => false);

  for (let i = 0; i < ordenadas.length; i++) {
    const atual = ordenadas[i];
    const conc = toDate(atual.concluida ? atual.concluida_em : null);
    if (!conc) continue;

    let disponivelEm: Date | null = null;
    if (i === 0) {
      disponivelEm = alunoDesde;
    } else {
      const anterior = ordenadas[i - 1];
      const prevConc = toDate(
        anterior.concluida ? anterior.concluida_em : null
      );
      if (prevConc) {
        disponivelEm = atraso[i - 1]
          ? prevConc
          : addDays(prevConc, ATIVIDADE_INTERVALO_DIAS);
      }
    }
    if (disponivelEm) {
      atraso[i] = entregueComAtraso(conc, disponivelEm);
    }
  }

  return ordenadas.map((atividade, index) => {
    if (atividade.concluida) {
      return {
        ...atividade,
        disponivel: true,
        liberada_em: null,
        dias_restantes: 0,
      };
    }

    if (index === 0) {
      return {
        ...atividade,
        disponivel: true,
        liberada_em: null,
        dias_restantes: 0,
      };
    }

    const anterior = ordenadas[index - 1];
    const concluidaEm = toDate(
      anterior.concluida ? anterior.concluida_em : null
    );
    if (!concluidaEm) {
      return {
        ...atividade,
        disponivel: false,
        liberada_em: null,
        dias_restantes: null,
      };
    }

    const liberaEm = atraso[index - 1]
      ? concluidaEm
      : addDays(concluidaEm, ATIVIDADE_INTERVALO_DIAS);
    const disponivel = now.getTime() >= liberaEm.getTime();
    const dias = disponivel ? 0 : diasRestantesAte(liberaEm, now);

    return {
      ...atividade,
      disponivel,
      liberada_em: disponivel ? null : liberaEm.toISOString(),
      dias_restantes: dias,
    };
  });
}

export function atividadeEstaDisponivel(
  atividade: AtividadeComStatus,
  todas: AtividadeComStatus[],
  now: Date = new Date()
): boolean {
  const comStatus = calcularDisponibilidadeAtividades(todas, now);
  return comStatus.find((a) => a.id === atividade.id)?.disponivel ?? false;
}

export function labelModuloAtividade(
  trilhaNome: string | undefined,
  moduloTitulo: string | undefined
): string {
  if (trilhaNome && moduloTitulo) {
    return `${trilhaNome} · ${moduloTitulo}`;
  }
  return trilhaNome ?? moduloTitulo ?? "Apostila 2026";
}

export type TrilhaAtividadesGroup = {
  key: string;
  ordem: number;
  trilhaNome: string;
  ilustracao?: string | null;
  aulas: AulaAtividadesGroup[];
  concluidas: number;
  total: number;
};

export type AulaAtividadesGroup = {
  aulaNumero: number;
  titulo: string;
  atividades: AtividadeComStatus[];
};

/** Agrupa atividades por trilha (módulo PDF) e por aula. */
export function agruparAtividadesPorTrilha(
  atividades: AtividadeComStatus[]
): TrilhaAtividadesGroup[] {
  const trilhaMap = new Map<string, TrilhaAtividadesGroup>();

  const sorted = [...atividades].sort((a, b) => a.ordem_global - b.ordem_global);

  for (const atividade of sorted) {
    const trilha = atividade.modulo?.trilha;
    const trilhaId = trilha?.id ?? "sem-trilha";
    const trilhaNome = trilha?.nome ?? "Apostila 2026";
    const ordem = trilha?.ordem ?? 0;

    if (!trilhaMap.has(trilhaId)) {
      trilhaMap.set(trilhaId, {
        key: trilhaId,
        ordem,
        trilhaNome,
        ilustracao: null,
        aulas: [],
        concluidas: 0,
        total: 0,
      });
    }

    const grupo = trilhaMap.get(trilhaId)!;
    const aulaNum = atividade.aula_numero ?? 1;
    let aula = grupo.aulas.find((a) => a.aulaNumero === aulaNum);
    if (!aula) {
      aula = { aulaNumero: aulaNum, titulo: atividade.titulo, atividades: [] };
      grupo.aulas.push(aula);
    }
    aula.atividades.push(atividade);
    grupo.total += 1;
    if (atividade.concluida) grupo.concluidas += 1;
  }

  return [...trilhaMap.values()]
    .sort((a, b) => a.ordem - b.ordem)
    .map((g) => ({
      ...g,
      aulas: g.aulas.sort((a, b) => a.aulaNumero - b.aulaNumero),
    }));
}

export function labelTrilhaModulo(ordem: number, nome: string): string {
  // `trilhas.ordem` já é 1–7 (IPD = 1); não somar +1.
  const num = String(Math.max(1, ordem)).padStart(2, "0");
  return `Módulo ${num} · ${nome}`;
}
