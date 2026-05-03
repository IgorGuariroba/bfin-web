"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiGet, apiPost } from "@/lib/api-client";
import { toApiError } from "@/lib/errors";
import {
  Account,
  AddMemberInput,
  CreateAccountInput,
  MemberAdded,
  PaginatedAccounts,
  paginatedAccountsSchema,
  memberAddedSchema,
  accountSchema,
} from "./schemas";

const ACCOUNTS_KEY = ["accounts"] as const;

export function useAccounts() {
  return useQuery<PaginatedAccounts>({
    queryKey: ACCOUNTS_KEY,
    queryFn: async () => {
      const { data, error, response } = await apiGet("/contas");
      if (error) throw toApiError(error, response?.status);
      return paginatedAccountsSchema.parse(data);
    },
  });
}

export function useCreateAccount() {
  const qc = useQueryClient();
  return useMutation<Account, Error, CreateAccountInput>({
    mutationFn: async (input) => {
      const { data, error, response } = await apiPost("/contas", input);
      if (error) throw toApiError(error, response?.status);
      return accountSchema.parse(data);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ACCOUNTS_KEY });
    },
  });
}

export function useAddMember(contaId: string | null) {
  const qc = useQueryClient();
  return useMutation<MemberAdded, Error, AddMemberInput>({
    mutationFn: async (input) => {
      if (!contaId) {
        throw new Error("Selecione uma conta antes de adicionar membros.");
      }
      const { data, error, response } = await apiPost(
        `/contas/${contaId}/usuarios`,
        input
      );
      if (error) throw toApiError(error, response?.status);
      return memberAddedSchema.parse(data);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["account-members", contaId] });
    },
  });
}
