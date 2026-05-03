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
import { useAddMember } from "./api";
import { AddMemberInput, addMemberSchema } from "./schemas";
import { describeError } from "@/lib/errors";

interface MemberAddDialogProps {
  contaId: string | null;
  contaNome?: string;
  disabled?: boolean;
}

export function MemberAddDialog({ contaId, contaNome, disabled }: MemberAddDialogProps) {
  const [open, setOpen] = useState(false);
  const addMember = useAddMember(contaId);
  const form = useForm<AddMemberInput>({
    resolver: zodResolver(addMemberSchema),
    defaultValues: { email: "", papel: "viewer" },
  });

  async function onSubmit(values: AddMemberInput) {
    try {
      const result = await addMember.mutateAsync(values);
      toast.success(`Membro ${result.email} adicionado como ${result.papel}.`);
      form.reset({ email: "", papel: "viewer" });
      setOpen(false);
    } catch (error) {
      toast.error(describeError(error));
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={(props) => (
          <Button {...props} type="button" variant="outline" disabled={disabled || !contaId}>
            Adicionar membro
          </Button>
        )}
      />
      <DialogContent>
        <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
          <DialogHeader>
            <DialogTitle>Adicionar membro</DialogTitle>
            <DialogDescription>
              {contaNome
                ? `Conceder acesso a "${contaNome}".`
                : "Conceder acesso à conta selecionada."}
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-4">
            <FormField
              label="E-mail"
              htmlFor="member-email"
              required
              error={form.formState.errors.email?.message}
              description="Usuário precisa ter conta no bfin com e-mail verificado."
            >
              <Input
                id="member-email"
                type="email"
                autoComplete="off"
                {...form.register("email")}
              />
            </FormField>

            <FormField
              label="Papel"
              htmlFor="member-papel"
              required
              error={form.formState.errors.papel?.message}
            >
              <Select id="member-papel" {...form.register("papel")}>
                <option value="viewer">Viewer (somente leitura)</option>
                <option value="owner">Owner (acesso total)</option>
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
            <Button type="submit" disabled={addMember.isPending || !contaId}>
              {addMember.isPending ? "Adicionando..." : "Adicionar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
