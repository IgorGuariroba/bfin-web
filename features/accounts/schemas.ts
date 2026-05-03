import { z } from "zod";

export const accountSchema = z.object({
  id: z.string().uuid(),
  nome: z.string(),
  saldoInicial: z.string(),
  papel: z.enum(["owner", "viewer"]),
  createdAt: z.coerce.date(),
});
export type Account = z.infer<typeof accountSchema>;

export const paginationSchema = z.object({
  total: z.number(),
  page: z.number(),
  limit: z.number(),
  totalPages: z.number(),
  hasNext: z.boolean(),
  hasPrev: z.boolean(),
});
export type Pagination = z.infer<typeof paginationSchema>;

export const paginatedAccountsSchema = z.object({
  data: z.array(accountSchema),
  pagination: paginationSchema,
});
export type PaginatedAccounts = z.infer<typeof paginatedAccountsSchema>;

export const createAccountSchema = z.object({
  nome: z.string().min(1, "Informe um nome"),
  saldo_inicial: z
    .union([z.string(), z.number()])
    .optional()
    .transform((value) => {
      if (value === undefined || value === "") return undefined;
      const n = typeof value === "string" ? Number(value) : value;
      return Number.isFinite(n) ? n : undefined;
    }),
});
export type CreateAccountInput = z.infer<typeof createAccountSchema>;

export const memberRoleSchema = z.enum(["owner", "viewer"]);
export type MemberRole = z.infer<typeof memberRoleSchema>;

export const addMemberSchema = z.object({
  email: z.string().email("E-mail inválido"),
  papel: memberRoleSchema,
});
export type AddMemberInput = z.infer<typeof addMemberSchema>;

export const memberAddedSchema = z.object({
  usuarioId: z.string().uuid(),
  email: z.string().email(),
  papel: memberRoleSchema,
});
export type MemberAdded = z.infer<typeof memberAddedSchema>;
