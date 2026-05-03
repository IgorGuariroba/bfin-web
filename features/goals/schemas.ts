import { z } from "zod";

export const goalSchema = z.object({
  id: z.string().uuid(),
  contaId: z.string().uuid(),
  porcentagem_reserva: z.string(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date(),
});
export type Goal = z.infer<typeof goalSchema>;

export const goalFormSchema = z.object({
  porcentagem_reserva: z
    .union([z.string(), z.number()])
    .transform((v) => (typeof v === "string" ? Number(v) : v))
    .pipe(
      z
        .number({ message: "Valor inválido" })
        .min(0, "Mínimo 0%")
        .max(100, "Máximo 100%")
        .refine((v) => Number.isFinite(v), { message: "Deve ser um número finito" })
        .refine((v) => {
          const parts = v.toString().split(".");
          return parts.length === 1 || parts[1].length <= 2;
        }, { message: "No máximo 2 casas decimais" })
    ),
});
export type GoalFormInput = z.input<typeof goalFormSchema>;
export type GoalFormOutput = z.output<typeof goalFormSchema>;
