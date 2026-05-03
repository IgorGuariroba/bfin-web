"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDate } from "@/lib/format";
import { TransactionFormDialog } from "./transaction-form-dialog";
import { TransactionDeleteDialog } from "./transaction-delete-dialog";
import type { Transaction } from "@/lib/api-types";
import { cn } from "@/lib/utils";

interface TransactionCardProps {
  transaction: Transaction;
  contaId: string;
}

export function TransactionCard({ transaction, contaId }: TransactionCardProps) {
  const isReceita = transaction.tipo === "receita";

  return (
    <div className="flex items-center justify-between p-4 border-b border-hairline-soft bg-canvas last:border-0">
      <div className="flex flex-col gap-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">
            {formatDate(transaction.data)}
          </span>
          <Badge variant={isReceita ? "success" : "secondary"} className="text-[10px] px-1.5 py-0">
            {transaction.tipo}
          </Badge>
        </div>
        <span className="font-medium text-sm truncate">
          {transaction.descricao ?? "Sem descrição"}
        </span>
        <span className="text-xs text-muted-foreground truncate">
          {transaction.categoria.nome}
        </span>
      </div>
      
      <div className="flex flex-col items-end gap-2 shrink-0">
        <span className={cn(
          "font-semibold text-sm",
          isReceita ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"
        )}>
          {isReceita ? "+" : "-"}{formatCurrency(transaction.valor)}
        </span>
        
        <div className="flex gap-1">
          <TransactionFormDialog
            contaId={contaId}
            mode={{ kind: "edit", transaction }}
            trigger={
              <Button type="button" size="sm" variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Editar</span>
                <span aria-hidden="true">✎</span>
              </Button>
            }
          />
          <TransactionDeleteDialog transaction={transaction} />
        </div>
      </div>
    </div>
  );
}
