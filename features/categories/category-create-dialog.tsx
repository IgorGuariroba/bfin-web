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
import { useCreateCategory } from "./api";
import {
  CreateCategoryInput,
  categoryTipos,
  createCategorySchema,
} from "./schemas";
import { describeError } from "@/lib/errors";

interface CategoryCreateDialogProps {
  disabled?: boolean;
}

export function CategoryCreateDialog({ disabled }: CategoryCreateDialogProps) {
  const [open, setOpen] = useState(false);
  const create = useCreateCategory();
  const form = useForm<CreateCategoryInput>({
    resolver: zodResolver(createCategorySchema),
    defaultValues: { nome: "", tipo: "despesa" },
  });

  async function onSubmit(values: CreateCategoryInput) {
    try {
      await create.mutateAsync(values);
      toast.success("Categoria criada");
      form.reset({ nome: "", tipo: values.tipo });
      setOpen(false);
    } catch (error) {
      toast.error(describeError(error));
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={(props) => (
          <Button {...props} type="button" disabled={disabled}>
            Nova categoria
          </Button>
        )}
      />
      <DialogContent>
        <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
          <DialogHeader>
            <DialogTitle>Nova categoria</DialogTitle>
            <DialogDescription>
              Categorias são compartilhadas entre todas as contas. Apenas administradores
              podem criá-las.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-4">
            <FormField
              label="Nome"
              htmlFor="category-nome"
              required
              error={form.formState.errors.nome?.message}
            >
              <Input
                id="category-nome"
                {...form.register("nome")}
                placeholder="Ex.: Alimentação"
              />
            </FormField>

            <FormField
              label="Tipo"
              htmlFor="category-tipo"
              required
              error={form.formState.errors.tipo?.message}
            >
              <Select id="category-tipo" {...form.register("tipo")}>
                {categoryTipos.map((tipo) => (
                  <option key={tipo} value={tipo}>
                    {tipo}
                  </option>
                ))}
              </Select>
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
