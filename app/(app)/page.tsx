import { DailyLimitWidget } from "@/features/dashboard/daily-limit-widget";
import { ProjectionChart } from "@/features/dashboard/projection-chart";
import { CategorySummary } from "@/features/dashboard/category-summary";

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Visão geral da conta ativa.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <DailyLimitWidget />
        <div className="md:col-span-2 lg:col-span-2">
          <ProjectionChart />
        </div>
        <div className="md:col-span-2 lg:col-span-3">
          <CategorySummary />
        </div>
      </div>
    </div>
  );
}
