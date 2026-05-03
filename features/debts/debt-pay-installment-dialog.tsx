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
import { useDebtDetailCache, usePayInstallment } from "./api";
import {
  PayInstallmentFormInput,
  payInstallmentFormSchema,
} from "./schemas";
import { describeError } from "@/lib/errors";
import { formatCurrency, formatDate, inputDateToIso, inputDateValue } from "@/lib/format";

interface DebtPayInstallmentDialogProps {
  dividaId: string;
  descricao: string;
  disabled?: boolean;
}

export function DebtPayInstallmentDialog({
  dividaId,
  descricao,
  disabled,
}: DebtPayInstallmentDialogProps) {
  const [open, setOpen] = useState(false);
  const { data: debtDetail } = useDebtDetailCache(dividaId);
  const pay = usePayInstallment();
  const form = useForm<PayInstallmentFormInput>({
    resolver: zodResolver(payInstallmentFormSchema),
    defaultValues: {
      parcelaId: "",
      dataPagamento: inputDateValue(new Date()),
    },
  });

  const parcelas = debtDetail?.parcelas ?? [];
  const pendentes = parcelas.filter((p) => !p.data_pagamento);

  async function onSubmit(values: PayInstallmentFormInput) {
    try {
      await pay.mutateAsync({
        dividaId,
        parcelaId: values.parcelaId,
        dataPagamento: inputDateToIso(values.dataPagamento),
      });
      toast.success("Parcela registrada");
      form.reset({ parcelaId: "", dataPagamento: values.dataPagamento });
      setOpen(false);
    } catch (error) {
      toast.error(describeError(error));
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={(props) => (
          <Button
            {...props}
            type="button"
            size="sm"
            variant="outline"
            disabled={disabled || pendentes.length === 0}
          >
            Pagar parcela
          </Button>
        )}
      />
      <DialogContent>
        <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
          <DialogHeader>
            <DialogTitle>Pagar parcela</DialogTitle>
            <DialogDescription>
              Confirma o pagamento de uma parcela de <strong>{descricao}</strong>. Uma despesa
              será gerada automaticamente.
            </DialogDescription>
          </DialogHeader>

          {parcelas.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Parcelas não disponíveis nesta sessão. A API ainda não expõe um endpoint para ler
              parcelas de uma dívida existente; só conseguimos pagar parcelas de dívidas criadas
              nesta sessão. Reabra a tela após criar a dívida para registrar pagamentos.
            </p>
          ) : (
            <div className="flex flex-col gap-4">
              <FormField
                label="Parcela"
                htmlFor="parcela-id"
                required
                error={form.formState.errors.parcelaId?.message}
              >
                <Select id="parcela-id" {...form.register("parcelaId")}>
                  <option value="">Selecione uma parcela pendente</option>
                  {pendentes.map((p) => (
                    <option key={p.id} value={p.id}>
                      Parcela {p.numero_parcela} · {formatCurrency(p.valor)} · venc.{" "}
                      {formatDate(p.data_vencimento)}
                    </option>
                  ))}
                </Select>
              </FormField>

              <FormField
                label="Data do pagamento"
                htmlFor="parcela-data"
                required
                error={form.formState.errors.dataPagamento?.message}
              >
                <Input
                  id="parcela-data"
                  type="date"
                  {...form.register("dataPagamento")}
                />
              </FormField>
            </div>
          )}

          <DialogFooter>
            <DialogClose
              render={(props) => (
                <Button {...props} type="button" variant="outline">
                  Cancelar
                </Button>
              )}
            />
            <Button type="submit" disabled={pay.isPending || pendentes.length === 0}>
              {pay.isPending ? "Confirmando..." : "Confirmar pagamento"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
