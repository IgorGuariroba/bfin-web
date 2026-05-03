"use client";

import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDate } from "@/lib/format";
import type { Account } from "@/lib/api-types";

interface AccountCardProps {
  account: Account;
  isActive: boolean;
  onSetAsActive: (id: string) => void;
}

export function AccountCard({ account, isActive, onSetAsActive }: AccountCardProps) {
  return (
    <div className="flex flex-col p-4 border-b border-hairline-soft bg-canvas last:border-0 gap-2">
      <div className="flex items-start justify-between">
        <div className="flex flex-col min-w-0">
          <span className="font-medium text-sm truncate">{account.nome}</span>
          <Badge variant={account.papel === "owner" ? "default" : "secondary"} className="w-fit text-[10px] px-1.5 py-0 mt-1">
            {account.papel}
          </Badge>
        </div>
        {isActive ? (
          <Badge variant="outline" className="text-[10px] bg-primary/5 text-primary border-primary/20">
            Ativa
          </Badge>
        ) : (
          <button
            type="button"
            className="text-[10px] font-semibold text-primary uppercase tracking-wider"
            onClick={() => onSetAsActive(account.id)}
          >
            Tornar ativa
          </button>
        )}
      </div>
      
      <div className="flex items-end justify-between text-xs text-muted-foreground">
        <div className="flex flex-col">
          <span>Saldo inicial</span>
          <span className="text-sm font-semibold text-foreground">
            {formatCurrency(account.saldoInicial)}
          </span>
        </div>
        <span>Criada em {formatDate(account.createdAt)}</span>
      </div>
    </div>
  );
}
