import { useEnterpriseBlocker, useEnterpriseIsBlocked } from "@features/core/guard/scopes";
import { useConfirmableBlocker, useUIBlockingStore } from "@okyrychenko-dev/react-action-guard";
import { useGuardedButton } from "@okyrychenko-dev/react-action-guard-ui";
import { delay } from "@shared/utils";
import { useState } from "react";
import type { UseAdminActionsReturn } from "./useAdminActions.types";

const TEAM_MEMBER_NAMES: ReadonlyArray<string> = ["Alex M.", "Sarah K.", "Jordan R.", "Taylor W."];

function pickRandomName(): string {
  return TEAM_MEMBER_NAMES[Math.floor(Math.random() * TEAM_MEMBER_NAMES.length)];
}

export function useAdminActions(): UseAdminActionsReturn {
  const [isMaintenanceArmed, setMaintenanceArmed] = useState(false);
  const [actionResult, setActionResult] = useState("No admin action executed");
  const [isTeamLockActive, setTeamLockActive] = useState(false);
  const [teamMemberName, setTeamMemberName] = useState("");

  const isAdminBlocked = useEnterpriseIsBlocked("admin");
  const isGlobalBlocked = useEnterpriseIsBlocked("global");
  const isRestricted = isAdminBlocked || isGlobalBlocked;

  const { buttonState: refundButtonState } = useGuardedButton({
    scope: ["admin", "payment"],
  });

  const { clearAllBlockers, clearBlockersForScope } = useUIBlockingStore((state) => ({
    clearAllBlockers: state.clearAllBlockers,
    clearBlockersForScope: state.clearBlockersForScope,
  }));

  useEnterpriseBlocker(
    "concurrent-team-review",
    {
      scope: ["checkout", "payment"],
      reason: `${teamMemberName} is reviewing this order — auto-releases in 8s`,
      priority: 78,
    },
    isTeamLockActive
  );

  const refundAction = useConfirmableBlocker("refund-enterprise-order", {
    scope: ["admin", "payment"],
    reason: "Refund approval is pending",
    priority: 94,
    confirmTitle: "Approve enterprise refund",
    confirmMessage: "Refunding this order will create a finance audit event.",
    confirmButtonText: "Approve refund",
    cancelButtonText: "Keep order",
    onConfirm: async () => {
      await delay(350);
      setActionResult("Refund approved and audit event recorded");
    },
    onCancel: () => {
      setActionResult("Refund cancelled");
    },
  });

  const handleSimulateTeamMember = (): void => {
    if (isTeamLockActive) {
      return;
    }

    const name = pickRandomName();

    setTeamMemberName(name);
    setTeamLockActive(true);
    setActionResult(`${name} lock added — auto-releases in 8s`);

    setTimeout(() => {
      setTeamLockActive(false);
      setActionResult(`${name} lock released`);
    }, 8000);
  };

  const handleClearCheckout = (): void => {
    clearBlockersForScope("checkout");
  };

  const handleClearAll = (): void => {
    clearAllBlockers();
  };

  return {
    refundAction,
    refundButtonDisabled: refundButtonState.disabled,
    isMaintenanceArmed,
    isRestricted,
    isTeamLockActive,
    teamMemberName,
    actionResult,
    handleClearCheckout,
    handleClearAll,
    handleMaintenanceToggle: setMaintenanceArmed,
    handleSimulateTeamMember,
  };
}
