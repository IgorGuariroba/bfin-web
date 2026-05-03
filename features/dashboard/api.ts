"use client";

import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { apiGet } from "@/lib/api-client";
import { toApiError } from "@/lib/errors";
import {
  dailyLimitV2Schema,
  projectionResponseSchema,
  type DailyLimitV2,
  type ProjectionResponse,
  type CategorySummaryItem,
} from "./schemas";

export interface DailyLimitQuery {
  contaId: string;
}

export function useDailyLimit(query: DailyLimitQuery | null) {
  return useQuery<DailyLimitV2>({
    queryKey: ["daily-limit", query],
    enabled: query !== null && Boolean(query?.contaId),
    queryFn: async () => {
      if (!query) throw new Error("query required");
      const { data, error, response } = await apiGet(
        `/contas/${query.contaId}/limite-diario-v2`
      );
      if (error) throw toApiError(error, response?.status);
      return dailyLimitV2Schema.parse(data);
    },
  });
}

export interface ProjectionQuery {
  contaId: string;
  mes: string;
}

export function useProjection(query: ProjectionQuery | null) {
  return useQuery<ProjectionResponse>({
    queryKey: ["projection", query],
    enabled: query !== null && Boolean(query?.contaId) && Boolean(query?.mes),
    queryFn: async () => {
      if (!query) throw new Error("query required");
      const { data, error, response } = await apiGet(
        `/projecao?contaId=${query.contaId}&mes=${query.mes}`
      );
      if (error) throw toApiError(error, response?.status);
      return projectionResponseSchema.parse(data);
    },
  });
}

export interface CategorySummaryQuery {
  contaId: string;
  mes: string;
}

export function useCategorySummary(query: CategorySummaryQuery | null) {
  return useQuery<CategorySummaryItem[]>({
    queryKey: ["category-summary", query],
    enabled: query !== null && Boolean(query?.contaId) && Boolean(query?.mes),
    queryFn: async () => {
      if (!query) throw new Error("query required");
      const { data, error, response } = await apiGet(
        `/movimentacoes?contaId=${query.contaId}&tipo=despesa&data_inicio=${query.mes}-01T00:00:00.000Z&limit=9999`
      );
      if (error) throw toApiError(error, response?.status);
      const parsed = z
        .object({
          data: z.array(
            z.object({
              categoria: z.object({ id: z.string().uuid(), nome: z.string() }),
              valor: z.string(),
            })
          ),
        })
        .parse(data);

      const map = new Map<string, { nome: string; total: number }>();
      for (const item of parsed.data) {
        const key = item.categoria.id;
        const existing = map.get(key);
        const val = Number(item.valor);
        if (existing) {
          existing.total += val;
        } else {
          map.set(key, { nome: item.categoria.nome, total: val });
        }
      }

      const result: CategorySummaryItem[] = Array.from(map.entries()).map(
        ([categoriaId, { nome, total }]) => ({
          categoriaId,
          categoriaNome: nome,
          total,
        })
      );

      return result.sort((a, b) => b.total - a.total);
    },
  });
}
