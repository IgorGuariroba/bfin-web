"use client";

import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDate } from "@/lib/format";
import { DebtPayInstallmentDialog } from "./debt-pay-installment-dialog";
import { DebtDeleteDialog } from "./debt-delete-dialog";
import type { Debt } from "@/lib/api-types";

interface DebtCardProps {
  debt: Debt;
}

export function DebtCard({ debt }: DebtCardProps) {
  const quitada = debt.parcelas_pendentes === 0;

  return (
    <div className="flex flex-col p-3 sm:p-4 border-b border-hairline-soft bg-canvas last:border-0 gap-3 hover:bg-surface-soft transition-colors cursor-pointer group">
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-col min-w-0">
          <span className="font-medium text-sm truncate group-hover:text-primary transition-colors">{debt.descricao}</span>
          <span className="text-xs text-muted-foreground truncate">{debt.categoria.nome}</span>
        </div>
        <Badge variant={quitada ? "success" : "warning"} className="text-[10px] px-1.5 py-0 shrink-0">
          {quitada ? "quitada" : "pendente"}
        </Badge>
      </div>
      
      <div className="flex items-end justify-between">
        <div className="flex flex-col gap-1">
          <span className="text-xs text-muted-foreground">
            Início: {formatDate(debt.data_inicio)}
          </span>
          <span className="text-sm font-semibold">
            {formatCurrency(debt.valor_total)}
          </span>
          <span className="text-[10px] text-muted-foreground">
            Parcelas: {debt.parcelas_pagas}/{debt.total_parcelas_count}
          </span>
        </div>
        
        <div className="flex gap-1">
          <DebtPayInstallmentDialog
            dividaId={debt.id}
            descricao={debt.descricao}
            disabled={quitada}
          />
          <DebtDeleteDialog dividaId={debt.id} descricao={debt.descricao} />
        </div>
      </div>
    </div>
  );
}
