"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { useAccountStore } from "@/lib/store";
import { useCategorySummary } from "./api";
import { formatCurrency } from "@/lib/format";

function getCurrentMonth(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

export function CategorySummary() {
  const contaId = useAccountStore((s) => s.activeAccountId);
  const mes = getCurrentMonth();
  const { data, isLoading, error } = useCategorySummary(
    contaId ? { contaId, mes } : null
  );

  if (!contaId) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Despesas por categoria</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Selecione uma conta para visualizar o resumo.
          </p>
        </CardContent>
      </Card>
    );
  }

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Despesas por categoria</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-8 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Despesas por categoria</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-destructive">
            Erro ao carregar resumo.
          </p>
        </CardContent>
      </Card>
    );
  }

  const items = data ?? [];
  const total = items.reduce((sum, i) => sum + i.total, 0);

  if (items.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Despesas por categoria — {mes}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Nenhuma despesa registrada neste mês.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="py-4">
        <CardTitle className="text-base md:text-xl font-heading tracking-tight">
          Despesas por categoria — {mes}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 p-4 md:p-6">
        {items.map((item) => {
          const pct = total > 0 ? (item.total / total) * 100 : 0;
          return (
            <div key={item.categoriaId} className="flex items-center justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium truncate">
                    {item.categoriaNome}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {formatCurrency(item.total)}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
              <Badge variant="secondary" className="shrink-0">
                {pct.toFixed(0)}%
              </Badge>
            </div>
          );
        })}
        <div className="pt-2 border-t flex items-center justify-between text-sm font-semibold">
          <span>Total</span>
          <span>{formatCurrency(total)}</span>
        </div>
      </CardContent>
    </Card>
  );
}
