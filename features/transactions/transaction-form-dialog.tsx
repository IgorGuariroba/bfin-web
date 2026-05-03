"use client";

import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { FormField } from "@/components/ui/form-field";
import {
  CreateTransactionPayload,
  useCreateTransaction,
  useUpdateTransaction,
} from "./api";
import {
  TransactionFormInput,
  TransactionFormOutput,
  TransactionListItem,
  transactionFormSchema,
  transactionTipoSchema,
} from "./schemas";
import { useCategories } from "@/features/categories/api";
import { describeError } from "@/lib/errors";
import { inputDateToIso, inputDateValue } from "@/lib/format";

type Mode =
  | { kind: "create" }
  | { kind: "edit"; transaction: TransactionListItem };

interface TransactionFormDialogProps {
  contaId: string;
  trigger: React.ReactNode;
  mode: Mode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function TransactionFormDialog({
  contaId,
  trigger,
  mode,
  open: controlledOpen,
  onOpenChange,
}: TransactionFormDialogProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = controlledOpen ?? internalOpen;
  const setOpen = onOpenChange ?? setInternalOpen;

  const create = useCreateTransaction();
  const update = useUpdateTransaction();

  const defaultTipo = mode.kind === "edit" ? mode.transaction.tipo : "despesa";
  const initialTipo =
    transactionTipoSchema.safeParse(defaultTipo).success
      ? (defaultTipo as "receita" | "despesa")
      : "despesa";

  const form = useForm<TransactionFormInput, undefined, TransactionFormOutput>({
    resolver: zodResolver(transactionFormSchema),
    defaultValues:
      mode.kind === "edit"
        ? {
            tipo: initialTipo,
            categoriaId: mode.transaction.categoria.id,
            descricao: mode.transaction.descricao ?? "",
            valor: mode.transaction.valor,
            data: inputDateValue(mode.transaction.data),
            recorrente: mode.transaction.recorrente,
            data_fim: inputDateValue(mode.transaction.dataFim),
          }
        : {
            tipo: "despesa",
            categoriaId: "",
            descricao: "",
            valor: "",
            data: inputDateValue(new Date()),
            recorrente: false,
            data_fim: "",
          },
  });

  const tipo = form.watch("tipo");
  const recorrente = form.watch("recorrente");
  const { data: categoriesData, isLoading: loadingCategories } = useCategories({ tipo });
  const categories = useMemo(() => categoriesData?.data ?? [], [categoriesData]);

  const currentCategoriaId = form.watch("categoriaId");
  useEffect(() => {
    if (!currentCategoriaId) return;
    if (loadingCategories) return;
    const stillThere = categories.some((c) => c.id === currentCategoriaId);
    if (!stillThere) {
      form.setValue("categoriaId", "", { shouldValidate: true });
    }
  }, [categories, currentCategoriaId, loadingCategories, form]);

  const isPending = create.isPending || update.isPending;
  const titleText = mode.kind === "create" ? "Nova transação" : "Editar transação";

  async function onSubmit(values: TransactionFormOutput) {
    const payload: CreateTransactionPayload = {
      contaId,
      tipo: values.tipo,
      categoriaId: values.categoriaId,
      descricao: values.descricao && values.descricao.length > 0 ? values.descricao : undefined,
      valor: values.valor,
      data: inputDateToIso(values.data),
      recorrente: values.recorrente ?? false,
      data_fim:
        values.recorrente && values.data_fim ? inputDateToIso(values.data_fim) : null,
    };

    try {
      if (mode.kind === "create") {
        await create.mutateAsync(payload);
        toast.success("Transação criada");
      } else {
        await update.mutateAsync({ id: mode.transaction.id, ...payload });
        toast.success("Transação atualizada");
      }
      form.reset();
      setOpen(false);
    } catch (error) {
      toast.error(describeError(error));
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger nativeButton={false} render={(props) => <span {...props}>{trigger}</span>} />
      <DialogContent className="max-w-lg">
        <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
          <DialogHeader>
            <DialogTitle>{titleText}</DialogTitle>
            <DialogDescription>
              Registre receitas ou despesas e mantenha o saldo atualizado.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              label="Tipo"
              htmlFor="tx-tipo"
              required
              error={form.formState.errors.tipo?.message}
            >
              <Select id="tx-tipo" {...form.register("tipo")}>
                <option value="despesa">Despesa</option>
                <option value="receita">Receita</option>
              </Select>
            </FormField>

            <FormField
              label="Categoria"
              htmlFor="tx-categoria"
              required
              error={form.formState.errors.categoriaId?.message}
              description={loadingCategories ? "Carregando..." : undefined}
            >
              <Select id="tx-categoria" {...form.register("categoriaId")}>
                <option value="">Selecione</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nome}
                  </option>
                ))}
              </Select>
            </FormField>

            <FormField
              label="Valor"
              htmlFor="tx-valor"
              required
              error={form.formState.errors.valor?.message}
            >
              <Input
                id="tx-valor"
                type="number"
                step="0.01"
                {...form.register("valor")}
                placeholder="0,00"
              />
            </FormField>

            <FormField
              label="Data"
              htmlFor="tx-data"
              required
              error={form.formState.errors.data?.message}
            >
              <Input id="tx-data" type="date" {...form.register("data")} />
            </FormField>

            <FormField
              label="Descrição"
              htmlFor="tx-descricao"
              className="sm:col-span-2"
              error={form.formState.errors.descricao?.message}
            >
              <Textarea
                id="tx-descricao"
                rows={2}
                {...form.register("descricao")}
                placeholder="Opcional"
              />
            </FormField>

            <label className="flex items-center gap-2 text-sm sm:col-span-2">
              <input
                type="checkbox"
                className="size-4 rounded border-input"
                {...form.register("recorrente")}
              />
              Recorrente
            </label>

            {recorrente ? (
              <FormField
                label="Data fim (recorrência)"
                htmlFor="tx-data-fim"
                description="Deixe em branco para sem fim definido"
                error={form.formState.errors.data_fim?.message}
                className="sm:col-span-2"
              >
                <Input id="tx-data-fim" type="date" {...form.register("data_fim")} />
              </FormField>
            ) : null}
          </div>

          <DialogFooter>
            <DialogClose
              render={(props) => (
                <Button {...props} type="button" variant="outline">
                  Cancelar
                </Button>
              )}
            />
            <Button type="submit" disabled={isPending}>
              {isPending ? "Salvando..." : mode.kind === "create" ? "Salvar" : "Atualizar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
