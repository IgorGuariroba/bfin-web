"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { useAccountStore } from "@/lib/store";
import { describeError } from "@/lib/errors";
import { useGoal } from "./api";
import { GoalFormDialog } from "./goal-form-dialog";

export function GoalList() {
  const contaId = useAccountStore((s) => s.activeAccountId);
  const { data: goal, isLoading, isError, error } = useGoal(contaId ? { contaId } : null);

  if (!contaId) {
    return (
      <EmptyState
        title="Selecione uma conta"
        description="Escolha uma conta no topo para visualizar a meta de reserva."
      />
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <CardTitle className="text-base md:text-xl font-heading tracking-tight">Meta de reserva</CardTitle>
          <CardDescription>
            Porcentagem reservada do saldo para o cálculo do limite diário.
          </CardDescription>
        </div>
        {goal && !isLoading && !isError ? (
          <GoalFormDialog
            contaId={contaId}
            existing={goal}
            trigger={
              <Button type="button" variant="outline">
                Editar
              </Button>
            }
          />
        ) : null}
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-10 w-1/3" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        ) : isError ? (
          <p className="text-sm text-destructive">{describeError(error)}</p>
        ) : !goal ? (
          <EmptyState
            title="Sem meta definida"
            description="Defina uma porcentagem de reserva para esta conta."
            action={
              <GoalFormDialog
                contaId={contaId}
                trigger={<Button type="button">Definir meta</Button>}
              />
            }
          />
        ) : (
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold">{goal.porcentagem_reserva}%</span>
            <span className="text-sm text-muted-foreground">do saldo reservado</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
