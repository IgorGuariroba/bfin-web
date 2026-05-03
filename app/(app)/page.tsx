import { DailyLimitWidget } from "@/features/dashboard/daily-limit-widget";
import { ProjectionChart } from "@/features/dashboard/projection-chart";
import { CategorySummary } from "@/features/dashboard/category-summary";

export default function DashboardPage() {
  return (
    <div className="space-y-6 md:space-y-8 pb-20 md:pb-0">
      <div>
        <h1 className="display-sm md:display-lg font-heading tracking-tighter">Dashboard</h1>
        <p className="hidden sm:block text-sm text-muted-foreground">
          Visão geral da conta ativa.
        </p>
      </div>

      <div className="grid gap-4 md:gap-8 md:grid-cols-2 lg:grid-cols-3">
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
