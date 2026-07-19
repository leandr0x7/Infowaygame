import type { AtividadeComStatus } from "@/types/database";

/** Dias de espera após concluir uma atividade antes de liberar a próxima. */
export const ATIVIDADE_INTERVALO_DIAS = 7;

const MS_POR_DIA = 24 * 60 * 60 * 1000;

function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * MS_POR_DIA);
}

function diasRestantesAte(liberaEm: Date, now: Date): number {
  const ms = liberaEm.getTime() - now.getTime();
  if (ms <= 0) return 0;
  return Math.max(1, Math.ceil(ms / MS_POR_DIA));
}

/** Mensagem curta para UI quando a atividade ainda está no cooldown de 7 dias. */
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

/**
 * Primeira atividade global livre; demais só após a anterior concluída
 * e decorridos {@link ATIVIDADE_INTERVALO_DIAS} dias (ordem_global).
 */
export function calcularDisponibilidadeAtividades(
  atividades: AtividadeComStatus[],
  now: Date = new Date()
): AtividadeComStatus[] {
  const ordenadas = [...atividades].sort(
    (a, b) => a.ordem_global - b.ordem_global
  );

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
    if (!anterior.concluida || !anterior.concluida_em) {
      return {
        ...atividade,
        disponivel: false,
        liberada_em: null,
        dias_restantes: null,
      };
    }

    const concluidaEm = new Date(anterior.concluida_em);
    const liberaEm = addDays(concluidaEm, ATIVIDADE_INTERVALO_DIAS);
    const disponivel = now.getTime() >= liberaEm.getTime();
    const dias = disponivel ? 0 : diasRestantesAte(liberaEm, now);

    return {
      ...atividade,
      disponivel,
      liberada_em: liberaEm.toISOString(),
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
