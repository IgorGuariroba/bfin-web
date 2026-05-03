"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAccountStore } from "@/lib/store";
import { useProjection } from "./api";
import { formatCurrency } from "@/lib/format";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

function getCurrentMonth(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

export function ProjectionChart() {
  const contaId = useAccountStore((s) => s.activeAccountId);
  const mes = getCurrentMonth();
  const { data, isLoading, error } = useProjection(
    contaId ? { contaId, mes } : null
  );

  if (!contaId) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Projeção mensal</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Selecione uma conta para visualizar a projeção.
          </p>
        </CardContent>
      </Card>
    );
  }

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Projeção mensal</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <Skeleton className="h-64 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (error || !data) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Projeção mensal</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-destructive">
            Erro ao carregar projeção.
          </p>
        </CardContent>
      </Card>
    );
  }

  const chartData = data.projecao.map((d) => ({
    data: d.data.slice(5),
    saldo: Number(d.saldo_projetado),
    receitas: Number(d.receitas_dia),
    despesas: Number(d.despesas_dia),
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base md:text-xl font-heading tracking-tight">
          Projeção mensal — {mes}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-2 md:p-6">
        <div className="h-64 md:h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorSaldo" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--hairline))" />
              <XAxis 
                dataKey="data" 
                tick={{ fontSize: 10 }} 
                axisLine={false}
                tickLine={false}
                minTickGap={20}
              />
              <YAxis
                tickFormatter={(v: number) =>
                  `R$ ${(v / 1000).toFixed(0)}k`
                }
                tick={{ fontSize: 10 }}
                width={50}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{ 
                  borderRadius: '8px', 
                  border: '1px solid hsl(var(--border))',
                  fontSize: '12px'
                }}
                formatter={(value: unknown) => formatCurrency(Number(value))}
                labelFormatter={(label: unknown) => `Dia ${String(label)}`}
              />
              <Area
                type="monotone"
                dataKey="saldo"
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorSaldo)"
                name="Saldo projetado"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
