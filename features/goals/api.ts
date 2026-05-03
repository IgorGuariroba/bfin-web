"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiGet, apiPost } from "@/lib/api-client";
import { toApiError } from "@/lib/errors";
import { Goal, goalSchema } from "./schemas";

export interface GoalQuery {
  contaId: string;
}

export function useGoal(query: GoalQuery | null) {
  return useQuery<Goal>({
    queryKey: ["goal", query],
    enabled: query !== null && Boolean(query?.contaId),
    queryFn: async () => {
      if (!query) throw new Error("query required");
      const { data, error, response } = await apiGet(
        `/metas?contaId=${query.contaId}`
      );
      if (error) throw toApiError(error, response?.status);
      return goalSchema.parse(data);
    },
  });
}

export interface CreateGoalPayload {
  contaId: string;
  porcentagem_reserva: number;
}

export function useCreateGoal() {
  const qc = useQueryClient();
  return useMutation<Goal, Error, CreateGoalPayload>({
    mutationFn: async (input) => {
      const { data, error, response } = await apiPost("/metas", input);
      if (error) throw toApiError(error, response?.status);
      return goalSchema.parse(data);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["goal"] });
      qc.invalidateQueries({ queryKey: ["daily-limit"] });
      qc.invalidateQueries({ queryKey: ["projections"] });
    },
  });
}
