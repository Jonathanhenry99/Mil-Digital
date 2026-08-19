import { Suspense } from "react";
import ReportsDashboard from "@/components/reports/ReportsDashboard";

export default function ReportsPage() {
  return (
    <Suspense fallback={<div className="py-24 text-center text-sm text-[var(--muted)]">Memuat data...</div>}>
      <ReportsDashboard />
    </Suspense>
  );
}
