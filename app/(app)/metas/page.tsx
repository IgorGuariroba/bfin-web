import { GoalList } from "@/features/goals/goal-list";

export const dynamic = "force-dynamic";

export default function MetasPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Metas</h1>
        <p className="text-sm text-muted-foreground">
          Configure a meta de reserva da conta ativa.
        </p>
      </div>
      <GoalList />
    </div>
  );
}
