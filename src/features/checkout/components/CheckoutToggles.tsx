import { Fieldset, Switch } from "@heroui/react";
import type { ReactElement } from "react";

interface CheckoutTogglesProps {
  riskHold: boolean;
  inventoryMissing: boolean;
  isOperationalLockActive: boolean;
  isGatewaySlow: boolean;
  shouldFailNextPayment: boolean;
  onRiskHoldChange: (value: boolean) => void;
  onInventoryMissingChange: (value: boolean) => void;
  onOpsLockChange: (value: boolean) => void;
  onGatewaySlowChange: (value: boolean) => void;
  onFailNextPaymentChange: (value: boolean) => void;
}

export function CheckoutToggles(props: CheckoutTogglesProps): ReactElement {
  const {
    riskHold,
    inventoryMissing,
    isOperationalLockActive,
    isGatewaySlow,
    shouldFailNextPayment,
    onRiskHoldChange,
    onInventoryMissingChange,
    onOpsLockChange,
    onGatewaySlowChange,
    onFailNextPaymentChange,
  } = props;

  return (
    <Fieldset className="rounded-lg border border-slate-900/8 bg-slate-50 p-3">
      <Fieldset.Legend className="sr-only">Checkout scenario toggles</Fieldset.Legend>
      <Fieldset.Group className="flex flex-wrap gap-4">
        <Switch isSelected={riskHold} onChange={onRiskHoldChange}>
          Risk hold
        </Switch>
        <Switch isSelected={inventoryMissing} onChange={onInventoryMissingChange}>
          Inventory missing
        </Switch>
        <Switch isSelected={isOperationalLockActive} onChange={onOpsLockChange}>
          Operations lock
        </Switch>
        <Switch isSelected={isGatewaySlow} onChange={onGatewaySlowChange}>
          Slow gateway
        </Switch>
        <Switch isSelected={shouldFailNextPayment} onChange={onFailNextPaymentChange}>
          Fail next payment
        </Switch>
      </Fieldset.Group>
    </Fieldset>
  );
}
