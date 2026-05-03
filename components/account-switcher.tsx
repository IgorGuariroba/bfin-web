"use client";

import { useEffect, useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { apiGet } from "@/lib/api-client";
import { useAccountStore } from "@/lib/store";
import { paginatedAccountsSchema } from "@/features/accounts/schemas";
import { toApiError } from "@/lib/errors";

interface Me {
  id: string;
  nome: string;
  email: string;
  isAdmin: boolean;
}

function useAccounts() {
  return useQuery({
    queryKey: ["accounts"],
    queryFn: async () => {
      const { data, error, response } = await apiGet("/contas");
      if (error) throw toApiError(error, response?.status);
      return paginatedAccountsSchema.parse(data);
    },
  });
}

function useMe() {
  return useQuery<Me>({
    queryKey: ["me"],
    queryFn: async () => {
      const { data, error, response } = await apiGet("/me");
      if (error) throw toApiError(error, response?.status);
      return data as Me;
    },
  });
}

export function AccountSwitcher() {
  const { data, isLoading: loadingAccounts } = useAccounts();
  const { data: me } = useMe();
  const activeAccountId = useAccountStore((s) => s.activeAccountId);
  const setActiveAccountId = useAccountStore((s) => s.setActiveAccountId);
  const queryClient = useQueryClient();

  const accounts = useMemo(() => data?.data ?? [], [data]);
  const activeAccount = accounts.find((a) => a.id === activeAccountId);

  useEffect(() => {
    if (!activeAccountId && accounts.length > 0) {
      setActiveAccountId(accounts[0].id);
    }
  }, [accounts, activeAccountId, setActiveAccountId]);

  const handleChange = (id: string) => {
    setActiveAccountId(id);
    queryClient.invalidateQueries({ queryKey: ["transactions"] });
    queryClient.invalidateQueries({ queryKey: ["debts"] });
    queryClient.invalidateQueries({ queryKey: ["goals"] });
    queryClient.invalidateQueries({ queryKey: ["categories"] });
    queryClient.invalidateQueries({ queryKey: ["daily-limit"] });
    queryClient.invalidateQueries({ queryKey: ["projections"] });
  };

  if (loadingAccounts) {
    return (
      <div className="h-8 w-32 animate-pulse rounded-md bg-zinc-200 dark:bg-zinc-800" />
    );
  }

  return (
    <div className="flex items-center gap-3">
      <div className="text-right hidden sm:block">
        <div className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
          {me?.nome ?? me?.email ?? "Usuário"}
        </div>
        <div className="text-xs text-zinc-500 dark:text-zinc-400">
          {activeAccount?.nome ?? "Selecione uma conta"}
        </div>
      </div>
      <select
        value={activeAccountId ?? ""}
        onChange={(e) => handleChange(e.target.value)}
        className="h-8 rounded-md border bg-white px-2 text-sm dark:bg-black dark:border-zinc-700"
        aria-label="Conta ativa"
      >
        <option value="" disabled>
          Conta
        </option>
        {accounts.map((account) => (
          <option key={account.id} value={account.id}>
            {account.nome}
          </option>
        ))}
      </select>
    </div>
  );
}
