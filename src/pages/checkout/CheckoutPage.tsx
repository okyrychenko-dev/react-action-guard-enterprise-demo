import { CheckoutWorkspace } from "@features/checkout";
import { NavigationBlockModal } from "@features/navigation";
import { useDialogState } from "@okyrychenko-dev/react-action-guard-router";
import { useNavigationBlocker } from "@okyrychenko-dev/react-action-guard-router/react-router";
import type { ReactElement } from "react";

export function CheckoutPage(): ReactElement {
  const { dialogState, confirm, onConfirm, onCancel } = useDialogState();

  useNavigationBlocker({
    scope: "navigation",
    blockBrowserUnload: true,
    onConfirm: confirm,
  });

  return (
    <>
      <CheckoutWorkspace />
      <NavigationBlockModal
        isOpen={dialogState?.isOpen ?? false}
        onConfirm={onConfirm}
        onCancel={onCancel}
      />
    </>
  );
}
