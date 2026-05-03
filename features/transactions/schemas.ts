import { z } from "zod";

export const transactionTipoSchema = z.enum(["receita", "despesa"]);
export type TransactionTipo = z.infer<typeof transactionTipoSchema>;

export const transactionCategoriaSchema = z.object({
  id: z.string().uuid(),
  nome: z.string(),
});

export const transactionUsuarioSchema = z.object({
  id: z.string().uuid(),
  nome: z.string(),
});

export const transactionListItemSchema = z.object({
  id: z.string().uuid(),
  tipo: z.string(),
  categoria: transactionCategoriaSchema,
  descricao: z.string().nullable(),
  valor: z.string(),
  data: z.coerce.date(),
  recorrente: z.boolean(),
  dataFim: z.coerce.date().nullable(),
  usuario: transactionUsuarioSchema,
  createdAt: z.coerce.date(),
});
export type TransactionListItem = z.infer<typeof transactionListItemSchema>;

export const transactionDetailSchema = transactionListItemSchema.extend({
  contaId: z.string().uuid(),
});
export type TransactionDetail = z.infer<typeof transactionDetailSchema>;

export const paginationSchema = z.object({
  total: z.number(),
  page: z.number(),
  limit: z.number(),
  totalPages: z.number(),
  hasNext: z.boolean(),
  hasPrev: z.boolean(),
});

export const paginatedTransactionsSchema = z.object({
  data: z.array(transactionListItemSchema),
  pagination: paginationSchema,
});
export type PaginatedTransactions = z.infer<typeof paginatedTransactionsSchema>;

export const transactionFormSchema = z.object({
  tipo: transactionTipoSchema,
  categoriaId: z.string().uuid("Selecione uma categoria"),
  descricao: z.string().optional(),
  valor: z
    .union([z.string(), z.number()])
    .transform((value) => {
      if (value === "" || value === undefined || value === null) return NaN;
      return typeof value === "string" ? Number(value) : value;
    })
    .pipe(z.number({ message: "Valor inválido" }).positive("Valor deve ser positivo")),
  data: z.string().min(1, "Informe a data"),
  recorrente: z.boolean().optional(),
  data_fim: z.string().optional(),
});
export type TransactionFormInput = z.input<typeof transactionFormSchema>;
export type TransactionFormOutput = z.output<typeof transactionFormSchema>;
