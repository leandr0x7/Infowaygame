import { z } from "zod";

export const suporteIdeiaSchema = z.object({
  type: z.literal("ideia"),
  titulo: z.string().trim().max(80).optional(),
  mensagem: z
    .string()
    .trim()
    .min(10, "Descreva sua ideia com pelo menos 10 caracteres.")
    .max(1000),
});

export const suporteFeedbackSchema = z.object({
  type: z.literal("feedback"),
  categoria: z.enum(["bug", "melhoria"]),
  mensagem: z
    .string()
    .trim()
    .min(10, "Descreva o problema ou melhoria com pelo menos 10 caracteres.")
    .max(1000),
});

export const suporteSchema = z.discriminatedUnion("type", [
  suporteIdeiaSchema,
  suporteFeedbackSchema,
]);

export type SuportePayload = z.infer<typeof suporteSchema>;
