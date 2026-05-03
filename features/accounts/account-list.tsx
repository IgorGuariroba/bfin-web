"use client";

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
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { useAccounts } from "./api";
import { AccountCreateDialog } from "./account-create-dialog";
import { MemberAddDialog } from "./member-add-dialog";
import { useAccountStore } from "@/lib/store";
import { formatCurrency, formatDate } from "@/lib/format";
import { describeError } from "@/lib/errors";

import { AccountCard } from "./account-card";

export function AccountList() {
  const { data, isLoading, isError, error } = useAccounts();
  const activeAccountId = useAccountStore((s) => s.activeAccountId);
  const setActiveAccountId = useAccountStore((s) => s.setActiveAccountId);

  const accounts = data?.data ?? [];
  const activeAccount = accounts.find((a) => a.id === activeAccountId) ?? accounts[0];

  return (
    <div className="space-y-6 pb-20 md:pb-0">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-heading tracking-tight">Contas</h1>
          <p className="hidden sm:block text-sm text-muted-foreground">
            Gerencie contas financeiras e membros.
          </p>
        </div>
        <AccountCreateDialog />
      </div>

      <Card className="overflow-hidden">
        <CardHeader className="hidden md:flex">
          <CardTitle>Suas contas</CardTitle>
          <CardDescription>
            Selecione uma conta para definí-la como ativa para o restante da aplicação.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0 md:p-6">
          {isLoading ? (
            <div className="p-6 space-y-2">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : isError ? (
            <p className="p-6 text-sm text-destructive">{describeError(error)}</p>
          ) : accounts.length === 0 ? (
            <div className="p-6">
              <EmptyState
                title="Nenhuma conta encontrada"
                description="Crie a primeira conta para começar a registrar transações."
                action={<AccountCreateDialog />}
              />
            </div>
          ) : (
            <>
              <div className="md:hidden divide-y divide-hairline-soft">
                {accounts.map((account) => (
                  <AccountCard 
                    key={account.id} 
                    account={account} 
                    isActive={activeAccount?.id === account.id}
                    onSetAsActive={setActiveAccountId}
                  />
                ))}
              </div>

              <div className="hidden md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nome</TableHead>
                      <TableHead>Saldo inicial</TableHead>
                      <TableHead>Papel</TableHead>
                      <TableHead>Criada em</TableHead>
                      <TableHead className="text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {accounts.map((account) => {
                      const isActive = activeAccount?.id === account.id;
                      return (
                        <TableRow
                          key={account.id}
                          data-state={isActive ? "selected" : undefined}
                        >
                          <TableCell className="font-medium">
                            <div className="flex flex-col">
                              <span>{account.nome}</span>
                              {isActive ? (
                                <span className="text-xs text-muted-foreground">Conta ativa</span>
                              ) : null}
                            </div>
                          </TableCell>
                          <TableCell>{formatCurrency(account.saldoInicial)}</TableCell>
                          <TableCell>
                            <Badge variant={account.papel === "owner" ? "default" : "secondary"}>
                              {account.papel}
                            </Badge>
                          </TableCell>
                          <TableCell>{formatDate(account.createdAt)}</TableCell>
                          <TableCell className="text-right">
                            {!isActive ? (
                              <button
                                type="button"
                                className="text-xs font-medium text-primary hover:underline"
                                onClick={() => setActiveAccountId(account.id)}
                              >
                                Tornar ativa
                              </button>
                            ) : (
                              <span className="text-xs text-muted-foreground">—</span>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <CardTitle className="text-base md:text-xl font-heading tracking-tight">Membros da conta ativa</CardTitle>
            <CardDescription>
              {activeAccount
                ? `Adicione membros à conta "${activeAccount.nome}".`
                : "Selecione uma conta para gerenciar membros."}
            </CardDescription>
          </div>
          <MemberAddDialog
            contaId={activeAccount?.id ?? null}
            contaNome={activeAccount?.nome}
            disabled={!activeAccount || activeAccount.papel !== "owner"}
          />
        </CardHeader>
        <CardContent>
          {!activeAccount ? (
            <EmptyState
              title="Sem conta ativa"
              description="Selecione ou crie uma conta para gerenciar membros."
            />
          ) : (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm flex-wrap">
                <Badge variant={activeAccount.papel === "owner" ? "default" : "secondary"}>
                  Você · {activeAccount.papel}
                </Badge>
                <span className="text-muted-foreground">
                  Apenas owners conseguem adicionar novos membros.
                </span>
              </div>
              <p className="text-xs text-muted-foreground">
                A listagem de todos os membros ainda não está disponível na API. Após adicionar
                um membro, ele consegue acessar a conta imediatamente.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
