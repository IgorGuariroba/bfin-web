"use client";

import { useMemo, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { cn } from "@/lib/utils";
import { useDebts } from "./api";
import { DebtCreateDialog } from "./debt-create-dialog";
import { DebtDeleteDialog } from "./debt-delete-dialog";
import { DebtPayInstallmentDialog } from "./debt-pay-installment-dialog";
import { useAccountStore } from "@/lib/store";
import { describeError } from "@/lib/errors";
import { formatCurrency, formatDate } from "@/lib/format";

const PAGE_SIZE = 20;

import { DebtCard } from "./debt-card";
import { ChevronDown, Filter } from "lucide-react";

export function DebtList() {
  const activeAccountId = useAccountStore((s) => s.activeAccountId);
  const [status, setStatus] = useState<"" | "pendente" | "quitada">("");
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  const query = useMemo(() => {
    if (!activeAccountId) return null;
    return {
      contaId: activeAccountId,
      status: status || undefined,
      page,
      limit: PAGE_SIZE,
    };
  }, [activeAccountId, status, page]);

  const { data, isLoading, isError, error } = useDebts(query);
  const debts = data?.data ?? [];
  const pagination = data?.pagination;

  return (
    <div className="space-y-6 pb-20 md:pb-0">
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col">
          <h1 className="text-2xl md:display-sm font-heading tracking-tight">Dívidas</h1>
          <p className="hidden sm:block text-sm text-muted-foreground">
            Cadastre dívidas parceladas e registre pagamentos.
          </p>
        </div>
        {activeAccountId ? <DebtCreateDialog contaId={activeAccountId} /> : null}
      </div>

      {!activeAccountId ? (
        <EmptyState
          title="Selecione uma conta"
          description="Escolha uma conta no topo para visualizar as dívidas."
        />
      ) : (
        <>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 py-4">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-muted-foreground" />
                <CardTitle className="text-base font-medium">Filtros</CardTitle>
              </div>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setShowFilters(!showFilters)}
                className="md:hidden"
              >
                {showFilters ? "Recolher" : "Expandir"}
                <ChevronDown className={cn("ml-2 h-4 w-4 transition-transform", showFilters && "rotate-180")} />
              </Button>
            </CardHeader>
            <CardContent className={cn("hidden md:block", showFilters && "block")}>
              <div className="grid gap-3 sm:grid-cols-3">
                <Select
                  value={status}
                  onChange={(e) => {
                    setStatus(e.target.value as "pendente" | "quitada" | "");
                    setPage(1);
                  }}
                  aria-label="Filtrar status"
                >
                  <option value="">Todos os status</option>
                  <option value="pendente">Pendentes</option>
                  <option value="quitada">Quitadas</option>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Card className="overflow-hidden">
            <CardHeader className="hidden md:flex">
              <CardTitle>Lista</CardTitle>
              <CardDescription>
                {pagination ? `${pagination.total} dívidas` : "Carregando..."}
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0 md:p-6">
              {isLoading ? (
                <div className="p-6 space-y-4">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Skeleton key={i} className="h-12 w-full" />
                  ))}
                </div>
              ) : isError ? (
                <p className="p-6 text-sm text-destructive">{describeError(error)}</p>
              ) : debts.length === 0 ? (
                <div className="p-6">
                  <EmptyState
                    title="Sem dívidas"
                    description="Cadastre uma dívida parcelada para começar."
                    action={activeAccountId ? <DebtCreateDialog contaId={activeAccountId} /> : undefined}
                  />
                </div>
              ) : (
                <>
                  <div className="md:hidden divide-y divide-hairline-soft">
                    {debts.map((debt) => (
                      <DebtCard key={debt.id} debt={debt} />
                    ))}
                  </div>

                  <div className="hidden md:block">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Descrição</TableHead>
                          <TableHead>Categoria</TableHead>
                          <TableHead>Início</TableHead>
                          <TableHead className="text-right">Total</TableHead>
                          <TableHead>Parcelas</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className="text-right">Ações</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {debts.map((debt) => {
                          const quitada = debt.parcelas_pendentes === 0;
                          return (
                            <TableRow key={debt.id}>
                              <TableCell className="font-medium">{debt.descricao}</TableCell>
                              <TableCell>{debt.categoria.nome}</TableCell>
                              <TableCell>{formatDate(debt.data_inicio)}</TableCell>
                              <TableCell className="text-right">
                                {formatCurrency(debt.valor_total)}
                              </TableCell>
                              <TableCell>
                                {debt.parcelas_pagas}/{debt.total_parcelas_count}
                              </TableCell>
                              <TableCell>
                                <Badge variant={quitada ? "success" : "warning"}>
                                  {quitada ? "quitada" : "pendente"}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-right">
                                <div className="flex justify-end gap-1">
                                  <DebtPayInstallmentDialog
                                    dividaId={debt.id}
                                    descricao={debt.descricao}
                                    disabled={quitada}
                                  />
                                  <DebtDeleteDialog dividaId={debt.id} descricao={debt.descricao} />
                                </div>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </div>
                </>
              )}

              {pagination && pagination.totalPages > 1 ? (
                <div className="flex items-center justify-between p-4 md:p-0 md:mt-4">
                  <span className="text-xs md:text-sm text-muted-foreground">
                    Página {pagination.page} de {pagination.totalPages}
                  </span>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={!pagination.hasPrev}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                    >
                      Anterior
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={!pagination.hasNext}
                      onClick={() => setPage((p) => p + 1)}
                    >
                      Próxima
                    </Button>
                  </div>
                </div>
              ) : null}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
