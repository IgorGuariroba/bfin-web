import { z } from "zod";

export const categoryTipos = ["receita", "despesa"] as const;
export const categoryTipoSchema = z.enum(categoryTipos);
export type CategoryTipo = z.infer<typeof categoryTipoSchema>;

export const categorySchema = z.object({
  id: z.string().uuid(),
  nome: z.string(),
  tipo: z.string(),
  createdAt: z.coerce.date(),
});
export type Category = z.infer<typeof categorySchema>;

export const paginationSchema = z.object({
  total: z.number(),
  page: z.number(),
  limit: z.number(),
  totalPages: z.number(),
  hasNext: z.boolean(),
  hasPrev: z.boolean(),
});
export type Pagination = z.infer<typeof paginationSchema>;

export const paginatedCategoriesSchema = z.object({
  data: z.array(categorySchema),
  pagination: paginationSchema,
});
export type PaginatedCategories = z.infer<typeof paginatedCategoriesSchema>;

export const createCategorySchema = z.object({
  nome: z.string().min(1, "Informe um nome"),
  tipo: categoryTipoSchema,
});
export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
