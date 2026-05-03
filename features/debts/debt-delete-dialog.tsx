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
import { useDeleteDebt } from "./api";
import { describeError } from "@/lib/errors";

interface DebtDeleteDialogProps {
  dividaId: string;
  descricao: string;
}

export function DebtDeleteDialog({ dividaId, descricao }: DebtDeleteDialogProps) {
  const [open, setOpen] = useState(false);
  const remove = useDeleteDebt();

  async function handleDelete() {
    try {
      await remove.mutateAsync(dividaId);
      toast.success("Dívida removida");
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
          <DialogTitle>Excluir dívida</DialogTitle>
          <DialogDescription>
            Tem certeza que deseja remover <strong>{descricao}</strong>? Parcelas vinculadas
            também serão removidas.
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
            onClick={handleDelete}
            disabled={remove.isPending}
          >
            {remove.isPending ? "Removendo..." : "Excluir"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
