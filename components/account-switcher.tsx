"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { apiGet } from "@/lib/api-client";
import { useAccountStore } from "@/lib/store";

interface Account {
  id: string;
  nome: string;
}

interface Me {
  nome?: string;
  email?: string;
}

function useAccounts() {
  return useQuery<Account[]>({
    queryKey: ["accounts"],
    queryFn: async () => {
      const { data, error } = await apiGet("/accounts");
      if (error) throw error;
      return (data ?? []) as Account[];
    },
  });
}

function useMe() {
  return useQuery<Me>({
    queryKey: ["me"],
    queryFn: async () => {
      const { data, error } = await apiGet("/me");
      if (error) throw error;
      return (data ?? {}) as Me;
    },
  });
}

export function AccountSwitcher() {
  const { data: accounts, isLoading: loadingAccounts } = useAccounts();
  const { data: me } = useMe();
  const activeAccountId = useAccountStore((s) => s.activeAccountId);
  const setActiveAccountId = useAccountStore((s) => s.setActiveAccountId);
  const queryClient = useQueryClient();

  const activeAccount = accounts?.find((a) => a.id === activeAccountId);

  const handleChange = (id: string) => {
    setActiveAccountId(id);
    queryClient.invalidateQueries({ queryKey: ["accounts"] });
    queryClient.invalidateQueries({ queryKey: ["me"] });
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
        {accounts?.map((account) => (
          <option key={account.id} value={account.id}>
            {account.nome}
          </option>
        ))}
      </select>
    </div>
  );
}
