"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiGet } from "@/lib/api-client";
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
import { EmptyState } from "@/components/ui/empty-state";
import { useCategories } from "./api";
import { CategoryCreateDialog } from "./category-create-dialog";
import { categoryTipos } from "./schemas";
import { formatDate } from "@/lib/format";
import { describeError } from "@/lib/errors";
import { toApiError } from "@/lib/errors";

interface Me {
  id: string;
  nome: string;
  email: string;
  isAdmin: boolean;
}

function useMe() {
  return useQuery<Me>({
    queryKey: ["me"],
    queryFn: async () => {
      const { data, error, response } = await apiGet("/me");
      if (error) throw toApiError(error, response?.status);
      return data as Me;
    },
  });
}

export function CategoryList() {
  const [tipo, setTipo] = useState<string>("");
  const [busca, setBusca] = useState<string>("");
  const query = useMemo(() => ({ tipo: tipo || undefined, busca: busca || undefined }), [tipo, busca]);
  const { data, isLoading, isError, error } = useCategories(query);
  const { data: me } = useMe();

  const categories = data?.data ?? [];
  const isAdmin = me?.isAdmin ?? false;

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold">Categorias</h1>
          <p className="text-sm text-muted-foreground">
            Categorias globais usadas por transações e dívidas.
          </p>
        </div>
        <CategoryCreateDialog disabled={!isAdmin} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Filtros</CardTitle>
          <CardDescription>Busque por nome ou filtre por tipo.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-3">
            <Input
              placeholder="Buscar por nome"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              aria-label="Buscar categoria"
            />
            <Select
              value={tipo}
              onChange={(e) => setTipo(e.target.value)}
              aria-label="Filtrar por tipo"
            >
              <option value="">Todos os tipos</option>
              {categoryTipos.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Lista</CardTitle>
          <CardDescription>
            {!isAdmin
              ? "Apenas administradores podem criar ou editar categorias."
              : "Você é administrador e pode gerenciar categorias."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-9 w-full" />
              ))}
            </div>
          ) : isError ? (
            <p className="text-sm text-destructive">{describeError(error)}</p>
          ) : categories.length === 0 ? (
            <EmptyState
              title="Nenhuma categoria encontrada"
              description="Ajuste os filtros ou crie uma nova categoria."
              action={isAdmin ? <CategoryCreateDialog /> : undefined}
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Criada em</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {categories.map((category) => (
                  <TableRow key={category.id}>
                    <TableCell className="font-medium">{category.nome}</TableCell>
                    <TableCell>
                      <Badge
                        variant={category.tipo === "receita" ? "success" : "secondary"}
                      >
                        {category.tipo}
                      </Badge>
                    </TableCell>
                    <TableCell>{formatDate(category.createdAt)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
