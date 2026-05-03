"use client";

import { useState } from "react";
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
import { FormField } from "@/components/ui/form-field";
import { useCategories } from "@/features/categories/api";
import { useCreateDebt } from "./api";
import {
  DebtFormInput,
  DebtFormOutput,
  debtFormSchema,
} from "./schemas";
import { describeError } from "@/lib/errors";
import { inputDateToIso, inputDateValue } from "@/lib/format";

interface DebtCreateDialogProps {
  contaId: string;
}

export function DebtCreateDialog({ contaId }: DebtCreateDialogProps) {
  const [open, setOpen] = useState(false);
  const create = useCreateDebt();
  const { data: categoriesData } = useCategories({ tipo: "despesa" });
  const categories = categoriesData?.data ?? [];

  const form = useForm<DebtFormInput, undefined, DebtFormOutput>({
    resolver: zodResolver(debtFormSchema),
    defaultValues: {
      categoriaId: "",
      descricao: "",
      valorTotal: "",
      totalParcelas: "",
      dataInicio: inputDateValue(new Date()),
    },
  });

  async function onSubmit(values: DebtFormOutput) {
    try {
      await create.mutateAsync({
        contaId,
        categoriaId: values.categoriaId,
        descricao: values.descricao,
        valorTotal: values.valorTotal,
        totalParcelas: values.totalParcelas,
        dataInicio: inputDateToIso(values.dataInicio),
      });
      toast.success("Dívida cadastrada");
      form.reset();
      setOpen(false);
    } catch (error) {
      toast.error(describeError(error));
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={(props) => (
          <Button {...props} type="button">
            Nova dívida
          </Button>
        )}
      />
      <DialogContent className="max-w-lg">
        <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
          <DialogHeader>
            <DialogTitle>Nova dívida</DialogTitle>
            <DialogDescription>
              As parcelas são geradas automaticamente a partir do valor total.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              label="Descrição"
              htmlFor="debt-descricao"
              required
              className="sm:col-span-2"
              error={form.formState.errors.descricao?.message}
            >
              <Input
                id="debt-descricao"
                {...form.register("descricao")}
                placeholder="Ex.: Geladeira em 12x"
              />
            </FormField>

            <FormField
              label="Categoria"
              htmlFor="debt-categoria"
              required
              error={form.formState.errors.categoriaId?.message}
            >
              <Select id="debt-categoria" {...form.register("categoriaId")}>
                <option value="">Selecione</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nome}
                  </option>
                ))}
              </Select>
            </FormField>

            <FormField
              label="Data inicial"
              htmlFor="debt-data"
              required
              error={form.formState.errors.dataInicio?.message}
            >
              <Input id="debt-data" type="date" {...form.register("dataInicio")} />
            </FormField>

            <FormField
              label="Valor total"
              htmlFor="debt-valor"
              required
              error={form.formState.errors.valorTotal?.message}
            >
              <Input
                id="debt-valor"
                type="number"
                step="0.01"
                {...form.register("valorTotal")}
                placeholder="0,00"
              />
            </FormField>

            <FormField
              label="Nº parcelas"
              htmlFor="debt-parcelas"
              required
              error={form.formState.errors.totalParcelas?.message}
            >
              <Input
                id="debt-parcelas"
                type="number"
                min={1}
                step={1}
                {...form.register("totalParcelas")}
                placeholder="12"
              />
            </FormField>
          </div>

          <DialogFooter>
            <DialogClose
              render={(props) => (
                <Button {...props} type="button" variant="outline">
                  Cancelar
                </Button>
              )}
            />
            <Button type="submit" disabled={create.isPending}>
              {create.isPending ? "Salvando..." : "Salvar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
