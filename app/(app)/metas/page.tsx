import { GoalList } from "@/features/goals/goal-list";

export const dynamic = "force-dynamic";

export default function MetasPage() {
  return (
    <div className="space-y-6 pb-20 md:pb-0">
      <div>
        <h1 className="text-2xl font-heading tracking-tight">Metas</h1>
        <p className="hidden sm:block text-sm text-muted-foreground">
          Configure a meta de reserva da conta ativa.
        </p>
      </div>
      <GoalList />
    </div>
  );
}
