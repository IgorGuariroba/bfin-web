"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAccountStore } from "@/lib/store";
import { useDailyLimit } from "./api";
import { formatCurrency } from "@/lib/format";

export function DailyLimitWidget() {
  const contaId = useAccountStore((s) => s.activeAccountId);
  const { data, isLoading, error } = useDailyLimit(
    contaId ? { contaId } : null
  );

  if (!contaId) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Limite diário</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Selecione uma conta para visualizar o limite diário.
          </p>
        </CardContent>
      </Card>
    );
  }

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Limite diário</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <Skeleton className="h-8 w-1/2" />
          <Skeleton className="h-4 w-3/4" />
        </CardContent>
      </Card>
    );
  }

  if (error || !data) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Limite diário</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-destructive">
            Erro ao carregar limite diário.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="py-4">
        <CardTitle className="text-base md:text-xl font-heading tracking-tight">
          Limite diário
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 p-4 md:p-6">
        <div className="text-3xl font-bold">
          {formatCurrency(data.limite_diario)}
        </div>
        <div className="text-sm text-muted-foreground">
          Saldo atual: {formatCurrency(data.saldo_atual)}
        </div>
        <div className="text-sm text-muted-foreground">
          Horizonte: {data.horizonte_dias} dias ({formatDate(data.janela_inicio)}{" "}
          → {formatDate(data.janela_fim)})
        </div>
      </CardContent>
    </Card>
  );
}

function formatDate(value: string): string {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("pt-BR");
}
