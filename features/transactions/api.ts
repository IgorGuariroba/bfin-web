"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiDelete, apiGet, apiPost, apiPut } from "@/lib/api-client";
import { toApiError } from "@/lib/errors";
import {
  PaginatedTransactions,
  TransactionDetail,
  paginatedTransactionsSchema,
  transactionDetailSchema,
} from "./schemas";

export interface TransactionQuery {
  contaId: string;
  categoriaId?: string;
  data_inicio?: string;
  data_fim?: string;
  tipo?: "receita" | "despesa";
  busca?: string;
  page?: number;
  limit?: number;
}

function buildQuery(query: TransactionQuery): string {
  const params = new URLSearchParams();
  params.set("contaId", query.contaId);
  if (query.categoriaId) params.set("categoriaId", query.categoriaId);
  if (query.data_inicio) params.set("data_inicio", query.data_inicio);
  if (query.data_fim) params.set("data_fim", query.data_fim);
  if (query.tipo) params.set("tipo", query.tipo);
  if (query.busca) params.set("busca", query.busca);
  if (query.page) params.set("page", String(query.page));
  if (query.limit) params.set("limit", String(query.limit));
  return params.toString();
}

export function useTransactions(query: TransactionQuery | null) {
  return useQuery<PaginatedTransactions>({
    queryKey: ["transactions", query],
    enabled: query !== null && Boolean(query?.contaId),
    queryFn: async () => {
      if (!query) throw new Error("query required");
      const { data, error, response } = await apiGet(
        `/movimentacoes?${buildQuery(query)}`
      );
      if (error) throw toApiError(error, response?.status);
      return paginatedTransactionsSchema.parse(data);
    },
  });
}

export interface CreateTransactionPayload {
  contaId: string;
  tipo: "receita" | "despesa";
  categoriaId: string;
  descricao?: string;
  valor: number;
  data: string;
  recorrente?: boolean;
  data_fim?: string | null;
}

export function useCreateTransaction() {
  const qc = useQueryClient();
  return useMutation<TransactionDetail, Error, CreateTransactionPayload>({
    mutationFn: async (input) => {
      const { data, error, response } = await apiPost("/movimentacoes", input);
      if (error) throw toApiError(error, response?.status);
      return transactionDetailSchema.parse(data);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["transactions"] });
      qc.invalidateQueries({ queryKey: ["daily-limit"] });
      qc.invalidateQueries({ queryKey: ["projections"] });
    },
  });
}

export interface UpdateTransactionPayload extends Partial<CreateTransactionPayload> {
  id: string;
}

export function useUpdateTransaction() {
  const qc = useQueryClient();
  return useMutation<TransactionDetail, Error, UpdateTransactionPayload>({
    mutationFn: async ({ id, ...input }) => {
      const { data, error, response } = await apiPut(`/movimentacoes/${id}`, input);
      if (error) throw toApiError(error, response?.status);
      return transactionDetailSchema.parse(data);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["transactions"] });
      qc.invalidateQueries({ queryKey: ["daily-limit"] });
      qc.invalidateQueries({ queryKey: ["projections"] });
    },
  });
}

export function useDeleteTransaction() {
  const qc = useQueryClient();
  return useMutation<{ ok: boolean }, Error, string>({
    mutationFn: async (id) => {
      const { data, error, response } = await apiDelete(`/movimentacoes/${id}`);
      if (error) throw toApiError(error, response?.status);
      return data as { ok: boolean };
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["transactions"] });
      qc.invalidateQueries({ queryKey: ["daily-limit"] });
      qc.invalidateQueries({ queryKey: ["projections"] });
    },
  });
}
