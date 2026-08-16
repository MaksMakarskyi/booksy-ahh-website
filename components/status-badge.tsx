import { Badge } from "@/components/ui/badge";
import { statusLabels } from "@/lib/format";
import type { HardwareStatus } from "@/lib/types";

const variants = {
  available: "default",
  in_use: "secondary",
  repair: "destructive",
} as const;

export function StatusBadge({ status }: { status: HardwareStatus }) {
  return <Badge variant={variants[status]}>{statusLabels[status]}</Badge>;
}
