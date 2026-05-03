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
import { FormField } from "@/components/ui/form-field";
import { useCreateGoal } from "./api";
import { Goal, GoalFormInput, GoalFormOutput, goalFormSchema } from "./schemas";
import { describeError } from "@/lib/errors";

interface GoalFormDialogProps {
  contaId: string;
  existing?: Goal | null;
  trigger: React.ReactNode;
}

export function GoalFormDialog({ contaId, existing, trigger }: GoalFormDialogProps) {
  const [open, setOpen] = useState(false);
  const create = useCreateGoal();

  const form = useForm<GoalFormInput, undefined, GoalFormOutput>({
    resolver: zodResolver(goalFormSchema),
    defaultValues: {
      porcentagem_reserva: existing ? Number(existing.porcentagem_reserva) : "",
    },
  });

  async function onSubmit(values: GoalFormOutput) {
    try {
      await create.mutateAsync({
        contaId,
        porcentagem_reserva: values.porcentagem_reserva,
      });
      toast.success(existing ? "Meta atualizada" : "Meta definida");
      form.reset();
      setOpen(false);
    } catch (error) {
      toast.error(describeError(error));
    }
  }

  const title = existing ? "Editar meta" : "Definir meta";
  const description = existing
    ? "Ajuste a porcentagem de reserva desejada."
    : "Defina uma porcentagem de reserva para controlar seu limite diário.";

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger nativeButton={false} render={(props) => <span {...props}>{trigger}</span>} />
      <DialogContent className="max-w-md">
        <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>{description}</DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <FormField
              label="Porcentagem de reserva"
              htmlFor="goal-porcentagem"
              required
              error={form.formState.errors.porcentagem_reserva?.message}
              description="Valor entre 0% e 100%. Ex: 20% reserva 20% do saldo."
            >
              <Input
                id="goal-porcentagem"
                type="number"
                step="0.01"
                min={0}
                max={100}
                {...form.register("porcentagem_reserva")}
                placeholder="20"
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
              {create.isPending ? "Salvando..." : existing ? "Atualizar" : "Salvar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
