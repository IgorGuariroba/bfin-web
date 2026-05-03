"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiGet, apiPost } from "@/lib/api-client";
import { toApiError } from "@/lib/errors";
import {
  Category,
  CreateCategoryInput,
  PaginatedCategories,
  categorySchema,
  paginatedCategoriesSchema,
} from "./schemas";

export interface CategoryQuery {
  tipo?: string;
  busca?: string;
  page?: number;
  limit?: number;
}

function buildQuery(query: CategoryQuery): string {
  const params = new URLSearchParams();
  if (query.tipo) params.set("tipo", query.tipo);
  if (query.busca) params.set("busca", query.busca);
  if (query.page) params.set("page", String(query.page));
  if (query.limit) params.set("limit", String(query.limit));
  const s = params.toString();
  return s ? `?${s}` : "";
}

export function useCategories(query: CategoryQuery = {}) {
  return useQuery<PaginatedCategories>({
    queryKey: ["categories", query],
    queryFn: async () => {
      const { data, error, response } = await apiGet(`/categorias${buildQuery(query)}`);
      if (error) throw toApiError(error, response?.status);
      return paginatedCategoriesSchema.parse(data);
    },
  });
}

export function useCreateCategory() {
  const qc = useQueryClient();
  return useMutation<Category, Error, CreateCategoryInput>({
    mutationFn: async (input) => {
      const { data, error, response } = await apiPost("/categorias", input);
      if (error) throw toApiError(error, response?.status);
      return categorySchema.parse(data);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["categories"] });
    },
  });
}
