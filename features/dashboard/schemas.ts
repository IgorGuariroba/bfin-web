import { z } from "zod";

export const dailyLimitV2Schema = z.object({
  contaId: z.string().uuid(),
  janela_inicio: z.string(),
  janela_fim: z.string(),
  horizonte_dias: z.number(),
  saldo_atual: z.string(),
  limite_diario: z.string(),
  calculado_em: z.string(),
});
export type DailyLimitV2 = z.infer<typeof dailyLimitV2Schema>;

export const projectionDaySchema = z.object({
  data: z.string(),
  saldo_projetado: z.string(),
  receitas_dia: z.string(),
  despesas_dia: z.string(),
  parcelas_pagas_dia: z.string(),
  total_dividas_pendentes: z.string(),
  saldo_liquido: z.string(),
  indicador_reserva: z.enum(["verde", "amarelo", "vermelho"]).nullable(),
});
export type ProjectionDay = z.infer<typeof projectionDaySchema>;

export const projectionMetaSchema = z.object({
  porcentagem_reserva: z.string(),
});

export const projectionResponseSchema = z.object({
  contaId: z.string().uuid(),
  mes: z.string(),
  status: z.string(),
  recalculado_em: z.string(),
  meta_reserva: projectionMetaSchema.nullable(),
  projecao: z.array(projectionDaySchema),
  resumo: z.any(),
});
export type ProjectionResponse = z.infer<typeof projectionResponseSchema>;

export const categorySummaryItemSchema = z.object({
  categoriaId: z.string().uuid(),
  categoriaNome: z.string(),
  total: z.number(),
});
export type CategorySummaryItem = z.infer<typeof categorySummaryItemSchema>;
