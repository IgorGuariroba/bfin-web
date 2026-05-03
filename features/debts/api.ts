"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiDelete, apiGet, apiPatch, apiPost } from "@/lib/api-client";
import { toApiError } from "@/lib/errors";
import {
  DebtDetail,
  PaginatedDebts,
  PayInstallmentResponse,
  debtDetailSchema,
  paginatedDebtsSchema,
  payInstallmentResponseSchema,
} from "./schemas";

export interface DebtQuery {
  contaId: string;
  status?: "pendente" | "quitada";
  page?: number;
  limit?: number;
}

function buildQuery(query: DebtQuery): string {
  const params = new URLSearchParams();
  params.set("contaId", query.contaId);
  if (query.status) params.set("status", query.status);
  if (query.page) params.set("page", String(query.page));
  if (query.limit) params.set("limit", String(query.limit));
  return params.toString();
}

export function useDebts(query: DebtQuery | null) {
  return useQuery<PaginatedDebts>({
    queryKey: ["debts", query],
    enabled: query !== null && Boolean(query?.contaId),
    queryFn: async () => {
      if (!query) throw new Error("query required");
      const { data, error, response } = await apiGet(`/dividas?${buildQuery(query)}`);
      if (error) throw toApiError(error, response?.status);
      return paginatedDebtsSchema.parse(data);
    },
  });
}

export interface CreateDebtPayload {
  contaId: string;
  categoriaId: string;
  descricao: string;
  valorTotal: number;
  totalParcelas: number;
  dataInicio: string;
}

export function useCreateDebt() {
  const qc = useQueryClient();
  return useMutation<DebtDetail, Error, CreateDebtPayload>({
    mutationFn: async (input) => {
      const { data, error, response } = await apiPost("/dividas", input);
      if (error) throw toApiError(error, response?.status);
      return debtDetailSchema.parse(data);
    },
    onSuccess: (debt) => {
      qc.setQueryData(["debt-detail", debt.id], debt);
      qc.invalidateQueries({ queryKey: ["debts"] });
    },
  });
}

export function useDeleteDebt() {
  const qc = useQueryClient();
  return useMutation<{ ok: boolean }, Error, string>({
    mutationFn: async (id) => {
      const { data, error, response } = await apiDelete(`/dividas/${id}`);
      if (error) throw toApiError(error, response?.status);
      return data as { ok: boolean };
    },
    onSuccess: (_, id) => {
      qc.removeQueries({ queryKey: ["debt-detail", id] });
      qc.invalidateQueries({ queryKey: ["debts"] });
    },
  });
}

export function useDebtDetailCache(debtId: string | null) {
  return useQuery<DebtDetail | null>({
    queryKey: ["debt-detail", debtId],
    enabled: Boolean(debtId),
    queryFn: () => null,
    staleTime: Infinity,
  });
}

export interface PayInstallmentPayload {
  dividaId: string;
  parcelaId: string;
  dataPagamento: string;
}

export function usePayInstallment() {
  const qc = useQueryClient();
  return useMutation<PayInstallmentResponse, Error, PayInstallmentPayload>({
    mutationFn: async ({ dividaId, parcelaId, dataPagamento }) => {
      const { data, error, response } = await apiPatch(
        `/dividas/${dividaId}/parcelas/${parcelaId}/pagamento`,
        { dataPagamento }
      );
      if (error) throw toApiError(error, response?.status);
      return payInstallmentResponseSchema.parse(data);
    },
    onSuccess: (paid, vars) => {
      qc.setQueryData<DebtDetail | null>(
        ["debt-detail", vars.dividaId],
        (current) => {
          if (!current) return current;
          return {
            ...current,
            parcelas: current.parcelas.map((p) =>
              p.id === paid.id
                ? {
                    ...p,
                    data_pagamento: paid.data_pagamento,
                  }
                : p
            ),
          };
        }
      );
      qc.invalidateQueries({ queryKey: ["debts"] });
      qc.invalidateQueries({ queryKey: ["transactions"] });
      qc.invalidateQueries({ queryKey: ["daily-limit"] });
      qc.invalidateQueries({ queryKey: ["projections"] });
    },
  });
}
