import { STATUS_LABEL } from "@/lib/metrics";
import type { ProductStatus } from "@/lib/types";
import { AlertTriangle, Eye, Minus, Sparkles, TrendingUp, XCircle } from "lucide-react";

const STYLES: Record<ProductStatus, { classes: string; Icon: typeof TrendingUp }> = {
  winning: { classes: "bg-[var(--good-bg)] text-[var(--good)]", Icon: TrendingUp },
  watch: { classes: "bg-amber-50 text-amber-600", Icon: Eye },
  danger: { classes: "bg-[var(--bad-bg)] text-[var(--bad)]", Icon: AlertTriangle },
  stable: { classes: "bg-slate-100 text-slate-600", Icon: Minus },
  new: { classes: "bg-[var(--accent-50)] text-[var(--accent-600)]", Icon: Sparkles },
  lost: { classes: "bg-slate-100 text-slate-400", Icon: XCircle },
};

export default function StatusBadge({ status }: { status: ProductStatus }) {
  const { classes, Icon } = STYLES[status];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${classes}`}>
      <Icon className="h-3.5 w-3.5" strokeWidth={2.4} />
      {STATUS_LABEL[status]}
    </span>
  );
}
