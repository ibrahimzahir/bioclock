import { EmptyState } from "@/components/ui/empty-state";
import { BarChart3 } from "lucide-react";

export default function AnalyticsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
      <EmptyState
        icon={BarChart3}
        title="No analytics available"
        description="Analytics data will appear here once you start generating traffic."
      />
    </div>
  )
}
