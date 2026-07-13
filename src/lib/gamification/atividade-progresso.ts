import type { AtividadeComStatus } from "@/types/database";

/** Primeira atividade global + sequencial por ordem_global (aula a aula na apostila). */
export function calcularDisponibilidadeAtividades(
  atividades: AtividadeComStatus[]
): AtividadeComStatus[] {
  const ordenadas = [...atividades].sort(
    (a, b) => a.ordem_global - b.ordem_global
  );

  return ordenadas.map((atividade, index) => {
    if (index === 0) {
      return { ...atividade, disponivel: true };
    }

    const anterior = ordenadas[index - 1];
    const disponivel = anterior.concluida === true;
    return { ...atividade, disponivel };
  });
}

export function atividadeEstaDisponivel(
  atividade: AtividadeComStatus,
  todas: AtividadeComStatus[]
): boolean {
  const comStatus = calcularDisponibilidadeAtividades(todas);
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
