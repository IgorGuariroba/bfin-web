"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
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
import { FormField } from "@/components/ui/form-field";
import type { z } from "zod";
import { useCreateAccount } from "./api";
import {
  CreateAccountInput,
  createAccountSchema,
} from "./schemas";
import { describeError } from "@/lib/errors";

type CreateAccountFormInput = z.input<typeof createAccountSchema>;

export function AccountCreateDialog() {
  const [open, setOpen] = useState(false);
  const create = useCreateAccount();
  const form = useForm<CreateAccountFormInput, unknown, CreateAccountInput>({
    resolver: zodResolver(createAccountSchema),
    defaultValues: { nome: "", saldo_inicial: undefined },
  });

  async function onSubmit(values: CreateAccountInput) {
    try {
      await create.mutateAsync(values);
      toast.success("Conta criada");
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
            Nova conta
          </Button>
        )}
      />
      <DialogContent>
        <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
          <DialogHeader>
            <DialogTitle>Nova conta</DialogTitle>
            <DialogDescription>
              Cria uma nova conta financeira controlada por você.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-4">
            <FormField
              label="Nome"
              htmlFor="account-nome"
              required
              error={form.formState.errors.nome?.message}
            >
              <Input
                id="account-nome"
                {...form.register("nome")}
                placeholder="Ex.: Conta principal"
              />
            </FormField>

            <FormField
              label="Saldo inicial"
              htmlFor="account-saldo"
              description="Opcional. Em reais (BRL)."
              error={form.formState.errors.saldo_inicial?.message}
            >
              <Input
                id="account-saldo"
                type="number"
                step="0.01"
                {...form.register("saldo_inicial")}
                placeholder="0,00"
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
