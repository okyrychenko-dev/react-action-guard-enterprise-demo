import { useEffect, useState } from "react";
import { subscribeToAuditEvents } from "../../audit";
import type { AuditEvent } from "../../audit.types";

const MAX_AUDIT_EVENTS = 12;

export interface UseAuditLogReturn {
  events: ReadonlyArray<AuditEvent>;
  clearEvents: VoidFunction;
}

export function useAuditLog(): UseAuditLogReturn {
  const [events, setEvents] = useState<ReadonlyArray<AuditEvent>>([]);

  useEffect(() => {
    return subscribeToAuditEvents((event) => {
      setEvents((currentEvents) => [event, ...currentEvents].slice(0, MAX_AUDIT_EVENTS));
    });
  }, []);

  return {
    events,
    clearEvents: () => {
      setEvents([]);
    },
  };
}
