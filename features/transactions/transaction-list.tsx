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
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { useTransactions } from "./api";
import { TransactionFormDialog } from "./transaction-form-dialog";
import { TransactionDeleteDialog } from "./transaction-delete-dialog";
import { useAccountStore } from "@/lib/store";
import { useCategories } from "@/features/categories/api";
import { describeError } from "@/lib/errors";
import { formatCurrency, formatDate, inputDateToIso } from "@/lib/format";
import type { TransactionTipo } from "./schemas";

const PAGE_SIZE = 20;

export function TransactionList() {
  const activeAccountId = useAccountStore((s) => s.activeAccountId);
  const [tipo, setTipo] = useState<"" | TransactionTipo>("");
  const [categoriaId, setCategoriaId] = useState<string>("");
  const [dataInicio, setDataInicio] = useState<string>("");
  const [dataFim, setDataFim] = useState<string>("");
  const [busca, setBusca] = useState<string>("");
  const [page, setPage] = useState<number>(1);

  const { data: categoriesData } = useCategories();
  const categories = categoriesData?.data ?? [];

  const query = useMemo(() => {
    if (!activeAccountId) return null;
    return {
      contaId: activeAccountId,
      tipo: tipo || undefined,
      categoriaId: categoriaId || undefined,
      data_inicio: dataInicio ? inputDateToIso(dataInicio) : undefined,
      data_fim: dataFim ? inputDateToIso(dataFim) : undefined,
      busca: busca || undefined,
      page,
      limit: PAGE_SIZE,
    };
  }, [activeAccountId, tipo, categoriaId, dataInicio, dataFim, busca, page]);

  const { data, isLoading, isError, error } = useTransactions(query);
  const transactions = data?.data ?? [];
  const pagination = data?.pagination;

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold">Transações</h1>
          <p className="text-sm text-muted-foreground">
            Lance receitas e despesas da conta ativa.
          </p>
        </div>
        {activeAccountId ? (
          <TransactionFormDialog
            contaId={activeAccountId}
            mode={{ kind: "create" }}
            trigger={<Button type="button">Nova transação</Button>}
          />
        ) : null}
      </div>

      {!activeAccountId ? (
        <EmptyState
          title="Selecione uma conta"
          description="Escolha uma conta no topo direito para visualizar as transações."
        />
      ) : (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Filtros</CardTitle>
              <CardDescription>Busque por descrição, tipo, categoria ou intervalo.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                <Input
                  placeholder="Buscar"
                  value={busca}
                  onChange={(e) => {
                    setBusca(e.target.value);
                    setPage(1);
                  }}
                  aria-label="Buscar transações"
                />
                <Select
                  value={tipo}
                  onChange={(e) => {
                    setTipo(e.target.value as TransactionTipo | "");
                    setPage(1);
                  }}
                  aria-label="Filtrar por tipo"
                >
                  <option value="">Todos os tipos</option>
                  <option value="receita">Receita</option>
                  <option value="despesa">Despesa</option>
                </Select>
                <Select
                  value={categoriaId}
                  onChange={(e) => {
                    setCategoriaId(e.target.value);
                    setPage(1);
                  }}
                  aria-label="Filtrar por categoria"
                >
                  <option value="">Todas as categorias</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nome}
                    </option>
                  ))}
                </Select>
                <Input
                  type="date"
                  value={dataInicio}
                  onChange={(e) => {
                    setDataInicio(e.target.value);
                    setPage(1);
                  }}
                  aria-label="Data início"
                />
                <Input
                  type="date"
                  value={dataFim}
                  onChange={(e) => {
                    setDataFim(e.target.value);
                    setPage(1);
                  }}
                  aria-label="Data fim"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Lista</CardTitle>
              <CardDescription>
                {pagination
                  ? `${pagination.total} transações encontradas`
                  : "Carregando..."}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-2">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <Skeleton key={i} className="h-10 w-full" />
                  ))}
                </div>
              ) : isError ? (
                <p className="text-sm text-destructive">{describeError(error)}</p>
              ) : transactions.length === 0 ? (
                <EmptyState
                  title="Nenhuma transação"
                  description="Ajuste os filtros ou crie uma nova transação."
                  action={
                    activeAccountId ? (
                      <TransactionFormDialog
                        contaId={activeAccountId}
                        mode={{ kind: "create" }}
                        trigger={<Button type="button">Nova transação</Button>}
                      />
                    ) : undefined
                  }
                />
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Data</TableHead>
                      <TableHead>Tipo</TableHead>
                      <TableHead>Categoria</TableHead>
                      <TableHead>Descrição</TableHead>
                      <TableHead className="text-right">Valor</TableHead>
                      <TableHead className="text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {transactions.map((tx) => (
                      <TableRow key={tx.id}>
                        <TableCell>{formatDate(tx.data)}</TableCell>
                        <TableCell>
                          <Badge variant={tx.tipo === "receita" ? "success" : "secondary"}>
                            {tx.tipo}
                          </Badge>
                        </TableCell>
                        <TableCell>{tx.categoria.nome}</TableCell>
                        <TableCell className="max-w-[260px] truncate">
                          {tx.descricao ?? "—"}
                          {tx.recorrente ? (
                            <span className="ml-2 text-xs text-muted-foreground">
                              (recorrente)
                            </span>
                          ) : null}
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          <span
                            className={
                              tx.tipo === "receita"
                                ? "text-emerald-600 dark:text-emerald-400"
                                : "text-red-600 dark:text-red-400"
                            }
                          >
                            {formatCurrency(tx.valor)}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <TransactionFormDialog
                              contaId={activeAccountId!}
                              mode={{ kind: "edit", transaction: tx }}
                              trigger={
                                <Button type="button" size="sm" variant="ghost">
                                  Editar
                                </Button>
                              }
                            />
                            <TransactionDeleteDialog transaction={tx} />
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}

              {pagination && pagination.totalPages > 1 ? (
                <div className="flex items-center justify-between mt-4">
                  <span className="text-sm text-muted-foreground">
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
