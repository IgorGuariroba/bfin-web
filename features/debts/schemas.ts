import { z } from "zod";

export const parcelaSchema = z.object({
  id: z.string().uuid(),
  numero_parcela: z.number(),
  valor: z.string(),
  data_vencimento: z.coerce.date(),
  data_pagamento: z.coerce.date().nullable(),
  created_at: z.coerce.date(),
});
export type Parcela = z.infer<typeof parcelaSchema>;

export const debtCategoriaSchema = z.object({
  id: z.string().uuid(),
  nome: z.string(),
});

export const debtListItemSchema = z.object({
  id: z.string().uuid(),
  conta_id: z.string().uuid(),
  categoria: debtCategoriaSchema,
  descricao: z.string(),
  valor_total: z.string(),
  total_parcelas: z.number(),
  valor_parcela: z.string(),
  data_inicio: z.coerce.date(),
  total_parcelas_count: z.number(),
  parcelas_pagas: z.number(),
  parcelas_pendentes: z.number(),
  created_at: z.coerce.date(),
});
export type DebtListItem = z.infer<typeof debtListItemSchema>;

export const debtDetailSchema = z.object({
  id: z.string().uuid(),
  conta_id: z.string().uuid(),
  categoria: debtCategoriaSchema,
  descricao: z.string(),
  valor_total: z.string(),
  total_parcelas: z.number(),
  valor_parcela: z.string(),
  data_inicio: z.coerce.date(),
  parcelas: z.array(parcelaSchema),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date(),
});
export type DebtDetail = z.infer<typeof debtDetailSchema>;

export const paginationSchema = z.object({
  total: z.number(),
  page: z.number(),
  limit: z.number(),
  totalPages: z.number(),
  hasNext: z.boolean(),
  hasPrev: z.boolean(),
});

export const paginatedDebtsSchema = z.object({
  data: z.array(debtListItemSchema),
  pagination: paginationSchema,
});
export type PaginatedDebts = z.infer<typeof paginatedDebtsSchema>;

export const payInstallmentResponseSchema = z.object({
  id: z.string().uuid(),
  numero_parcela: z.number(),
  valor: z.string(),
  data_vencimento: z.coerce.date(),
  data_pagamento: z.coerce.date().nullable(),
  movimentacao_gerada: z.object({
    id: z.string().uuid(),
    tipo: z.literal("despesa"),
    valor: z.string(),
    data: z.coerce.date(),
    parcela_divida_id: z.string().uuid().nullable(),
  }),
});
export type PayInstallmentResponse = z.infer<typeof payInstallmentResponseSchema>;

export const debtFormSchema = z.object({
  categoriaId: z.string().uuid("Selecione uma categoria"),
  descricao: z.string().min(1, "Descrição obrigatória"),
  valorTotal: z
    .union([z.string(), z.number()])
    .transform((v) => (typeof v === "string" ? Number(v) : v))
    .pipe(z.number({ message: "Valor inválido" }).positive("Valor deve ser positivo")),
  totalParcelas: z
    .union([z.string(), z.number()])
    .transform((v) => (typeof v === "string" ? Number(v) : v))
    .pipe(
      z
        .number({ message: "Número de parcelas inválido" })
        .int("Deve ser inteiro")
        .min(1, "Mínimo 1 parcela")
    ),
  dataInicio: z.string().min(1, "Informe a data de início"),
});
export type DebtFormInput = z.input<typeof debtFormSchema>;
export type DebtFormOutput = z.output<typeof debtFormSchema>;

export const payInstallmentFormSchema = z.object({
  parcelaId: z.string().uuid("Selecione uma parcela"),
  dataPagamento: z.string().min(1, "Informe a data de pagamento"),
});
export type PayInstallmentFormInput = z.infer<typeof payInstallmentFormSchema>;
