"use client";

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
import { useDeleteTransaction } from "./api";
import { describeError } from "@/lib/errors";
import type { TransactionListItem } from "./schemas";

interface TransactionDeleteDialogProps {
  transaction: TransactionListItem;
}

export function TransactionDeleteDialog({ transaction }: TransactionDeleteDialogProps) {
  const [open, setOpen] = useState(false);
  const remove = useDeleteTransaction();

  async function handleDelete() {
    try {
      await remove.mutateAsync(transaction.id);
      toast.success("Transação removida");
      setOpen(false);
    } catch (error) {
      toast.error(describeError(error));
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={(props) => (
          <Button {...props} type="button" size="sm" variant="ghost">
            Excluir
          </Button>
        )}
      />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Excluir transação</DialogTitle>
          <DialogDescription>
            Tem certeza que deseja remover{" "}
            <span className="font-medium">
              {transaction.descricao ?? `${transaction.tipo} sem descrição`}
            </span>
            ? Esta ação não pode ser desfeita.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose
            render={(props) => (
              <Button {...props} type="button" variant="outline">
                Cancelar
              </Button>
            )}
          />
          <Button
            type="button"
            variant="destructive"
            disabled={remove.isPending}
            onClick={handleDelete}
          >
            {remove.isPending ? "Removendo..." : "Excluir"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
