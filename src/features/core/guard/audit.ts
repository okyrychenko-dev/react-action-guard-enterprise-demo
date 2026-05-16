import type { Middleware, MiddlewareContext } from "@okyrychenko-dev/react-action-guard";
import type { AuditEvent, AuditEventListener } from "./audit.types";

const listeners = new Set<AuditEventListener>();

function formatScope(context: MiddlewareContext): string {
  const scope = context.config?.scope ?? context.scope ?? "global";
  return Array.isArray(scope) ? scope.join(", ") : String(scope);
}

export function subscribeToAuditEvents(listener: AuditEventListener): VoidFunction {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

export const auditMiddleware: Middleware = (context) => {
  const event: AuditEvent = {
    id: `${context.timestamp.toString()}-${context.action}-${context.blockerId}`,
    action: context.action,
    blockerId: context.blockerId,
    scope: formatScope(context),
    reason: context.config?.reason ?? `${context.action} ${context.blockerId}`,
    timestamp: context.timestamp,
  };

  listeners.forEach((listener) => {
    listener(event);
  });
};
