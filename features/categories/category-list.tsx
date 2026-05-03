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
import { Button } from "@/components/ui/button";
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

import { CategoryCard } from "./category-card";
import { ChevronDown, Filter } from "lucide-react";
import { cn } from "@/lib/utils";

export function CategoryList() {
  const [tipo, setTipo] = useState<string>("");
  const [busca, setBusca] = useState<string>("");
  const [showFilters, setShowFilters] = useState(false);
  const query = useMemo(() => ({ tipo: tipo || undefined, busca: busca || undefined }), [tipo, busca]);
  const { data, isLoading, isError, error } = useCategories(query);
  const { data: me } = useMe();

  const categories = data?.data ?? [];
  const isAdmin = me?.isAdmin ?? false;

  return (
    <div className="space-y-6 pb-20 md:pb-0">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-heading tracking-tight">Categorias</h1>
          <p className="hidden sm:block text-sm text-muted-foreground">
            Categorias globais usadas por transações e dívidas.
          </p>
        </div>
        <CategoryCreateDialog disabled={!isAdmin} />
      </div>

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

      <Card className="overflow-hidden">
        <CardHeader className="hidden md:flex">
          <CardTitle>Lista</CardTitle>
          <CardDescription>
            {!isAdmin
              ? "Apenas administradores podem criar ou editar categorias."
              : "Você é administrador e pode gerenciar categorias."}
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0 md:p-6">
          {isLoading ? (
            <div className="p-6 space-y-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : isError ? (
            <p className="p-6 text-sm text-destructive">{describeError(error)}</p>
          ) : categories.length === 0 ? (
            <div className="p-6">
              <EmptyState
                title="Nenhuma categoria encontrada"
                description="Ajuste os filtros ou crie uma nova categoria."
                action={isAdmin ? <CategoryCreateDialog /> : undefined}
              />
            </div>
          ) : (
            <>
              <div className="md:hidden divide-y divide-hairline-soft">
                {categories.map((category) => (
                  <CategoryCard key={category.id} category={category} />
                ))}
              </div>
              
              <div className="hidden md:block">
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
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
