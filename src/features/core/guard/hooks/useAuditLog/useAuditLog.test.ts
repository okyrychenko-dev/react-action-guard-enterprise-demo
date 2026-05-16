import { auditMiddleware } from "../../audit";
import { act, renderHook } from "@testing-library/react";
import type { MiddlewareContext } from "@okyrychenko-dev/react-action-guard";
import { describe, expect, it } from "vitest";
import { useAuditLog } from "./useAuditLog";

function createAuditContext(index: number): MiddlewareContext {
  return {
    action: "add",
    blockerId: `blocker-${index.toString()}`,
    config: {
      scope: index % 2 === 0 ? ["checkout", "payment"] : "admin",
      reason: `Reason ${index.toString()}`,
      priority: 70 + index,
    },
    timestamp: 1_700_000_000_000 + index,
  };
}

describe("useAuditLog", () => {
  it("should collect middleware events newest first", () => {
    const { result } = renderHook(() => useAuditLog());

    act(() => {
      void auditMiddleware(createAuditContext(1));
      void auditMiddleware(createAuditContext(2));
    });

    expect(result.current.events).toHaveLength(2);
    expect(result.current.events[0]?.blockerId).toBe("blocker-2");
    expect(result.current.events[0]?.scope).toBe("checkout, payment");
    expect(result.current.events[1]?.blockerId).toBe("blocker-1");
  });

  it("should keep only the latest audit events", () => {
    const { result } = renderHook(() => useAuditLog());

    act(() => {
      Array.from({ length: 14 }, (_, index) => index + 1).forEach((index) => {
        void auditMiddleware(createAuditContext(index));
      });
    });

    expect(result.current.events).toHaveLength(12);
    expect(result.current.events[0]?.blockerId).toBe("blocker-14");
    expect(result.current.events[11]?.blockerId).toBe("blocker-3");
  });

  it("should clear collected events", () => {
    const { result } = renderHook(() => useAuditLog());

    act(() => {
      void auditMiddleware(createAuditContext(1));
    });

    expect(result.current.events).toHaveLength(1);

    act(() => {
      result.current.clearEvents();
    });

    expect(result.current.events).toHaveLength(0);
  });
});
