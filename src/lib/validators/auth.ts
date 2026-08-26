import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("E-mail inválido"),
  password: z.string().min(6, "Mínimo 6 caracteres"),
});

export const cadastroSchema = z.object({
  email: z.string().email("E-mail inválido"),
  password: z.string().min(6, "Mínimo 6 caracteres"),
  displayName: z
    .string()
    .min(3, "Nome muito curto")
    .max(80, "Nome muito longo")
    .refine((s) => s.trim().split(/\s+/).filter(Boolean).length >= 2, {
      message: "Informe nome e sobrenome (nome completo)",
    }),
  username: z
    .string()
    .min(3, "Mínimo 3 caracteres")
    .max(20)
    .regex(
      /^(?:[a-z0-9_]{3,20}|[a-z0-9_]{2,18}\.[a-z0-9_]{1,17})$/,
      "Use letras minúsculas, números, _ ou um ponto (ex.: joaopedro.s)"
    ),
  inviteCode: z.string().min(4, "Código inválido"),
  turmaId: z.string().uuid().optional().nullable().or(z.literal("")),
});

export const teacherCadastroSchema = z.object({
  email: z.string().email("E-mail inválido"),
  password: z.string().min(6, "Mínimo 6 caracteres"),
  displayName: z.string().min(2, "Nome muito curto").max(50),
  inviteCode: z.string().min(4, "Código inválido"),
});

const questaoTipoEnum = z.enum([
  "multipla_escolha",
  "verdadeiro_falso",
  "complete_lacuna",
  "ordenacao_blocos",
  "resposta_digitada",
  "multipla_selecao",
  "pratica_windows",
]);

export const questaoSchema = z.object({
  enunciado: z.string().min(5),
  tipo: questaoTipoEnum,
  explicacao: z.string().optional(),
  quiz_id: z.string().uuid(),
  alternativas: z
    .array(
      z.object({
        texto: z.string().min(1),
        correta: z.boolean(),
        ordem: z.number().int().optional(),
      })
    )
    .min(1),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type CadastroInput = z.infer<typeof cadastroSchema>;
export type QuestaoInput = z.infer<typeof questaoSchema>;
