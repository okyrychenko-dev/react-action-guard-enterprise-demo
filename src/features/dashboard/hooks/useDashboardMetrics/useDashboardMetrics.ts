import { subscribeToAuditEvents } from "@features/core/guard/audit";
import { useUIBlockingStore } from "@okyrychenko-dev/react-action-guard";
import { useEffect, useState } from "react";
import type { UseDashboardMetricsReturn } from "./useDashboardMetrics.types";

export function useDashboardMetrics(): UseDashboardMetricsReturn {
  const [ordersPlaced, setOrdersPlaced] = useState(0);
  const [totalGuardEvents, setTotalGuardEvents] = useState(0);

  const { activeBlockerCount } = useUIBlockingStore((s) => ({
    activeBlockerCount: s.activeBlockers.size,
  }));

  useEffect(() => {
    return subscribeToAuditEvents((event) => {
      setTotalGuardEvents((n) => n + 1);
      if (event.blockerId === "place-order" && event.action === "remove") {
        setOrdersPlaced((n) => n + 1);
      }
    });
  }, []);

  return { ordersPlaced, totalGuardEvents, activeBlockerCount };
}
