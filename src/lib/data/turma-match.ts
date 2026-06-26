import type { Profile, Turma } from "@/types/database";
import { normalizeTurmaField } from "@/lib/data/turma";

/** Turma = mesmo dia + horário (turno) + professor — espelha o cadastro e as RPCs SQL. */
export interface TurmaIdentity {
  professor: string;
  dia: string;
  turno: string;
}

type TurmaFields = Pick<
  Profile,
  "dia_semana" | "turno" | "professor_nome"
>;

type TurmaRecordFields = Pick<
  Turma,
  "dia_semana" | "turno" | "professor_nome"
>;

/** Resolve dia + turno + professor a partir do perfil e, se houver, da turma vinculada. */
export function resolveTurmaIdentity(
  profile: TurmaFields,
  turma?: TurmaRecordFields | null
): TurmaIdentity | null {
  const professor = profile.professor_nome ?? turma?.professor_nome ?? "";
  const dia = profile.dia_semana ?? turma?.dia_semana ?? "";
  const turno = profile.turno ?? turma?.turno ?? "";
  if (!professor || !dia || !turno) return null;
  return { professor, dia, turno };
}

export function hasTurmaIdentity(
  profile: TurmaFields,
  turma?: TurmaRecordFields | null
): boolean {
  return resolveTurmaIdentity(profile, turma) !== null;
}

export function turmaIdentitiesMatch(
  a: TurmaIdentity,
  b: TurmaIdentity
): boolean {
  return (
    normalizeTurmaField(a.professor) === normalizeTurmaField(b.professor) &&
    normalizeTurmaField(a.dia) === normalizeTurmaField(b.dia) &&
    normalizeTurmaField(a.turno) === normalizeTurmaField(b.turno)
  );
}
