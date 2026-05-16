import { useGuardedAction } from "@features/core/guard/scopes";
import { useGuardedButton, useGuardedField } from "@okyrychenko-dev/react-action-guard-ui";
import { delay } from "@shared/utils";
import { useRef, useState } from "react";
import {
  CHECKOUT_OPERATION_DELAY_MS,
  SLOW_PAYMENT_GATEWAY_DELAY_MS,
} from "../../checkout.constants";
import {
  createCheckoutOperationId,
  createPaymentGatewayError,
  isCheckoutOperationCancelled,
  waitForCheckoutOperation,
} from "./useCheckoutActions.utils";
import type { UseCheckoutActionsInput, UseCheckoutActionsReturn } from "./useCheckoutActions.types";

export function useCheckoutActions({
  couponCode,
  isGatewaySlow,
  shouldFailNextPayment,
  onSaved,
  onCouponApplied,
  onOrderPlaced,
  onPaymentFailureConsumed,
  onTimelineEntry,
}: UseCheckoutActionsInput): UseCheckoutActionsReturn {
  const [isOperationPending, setOperationPending] = useState(false);
  const [lastErrorMessage, setLastErrorMessage] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const { buttonState: saveCartState } = useGuardedButton({ scope: ["checkout", "navigation"] });
  const { buttonState: applyCouponState } = useGuardedButton({ scope: ["checkout", "payment"] });
  const { buttonState: placeOrderState } = useGuardedButton({
    scope: ["checkout", "payment", "inventory"],
  });

  const { fieldState: addressFieldState } = useGuardedField({ scope: "checkout" });
  const { fieldState: paymentRefFieldState } = useGuardedField({ scope: "payment" });
  const { fieldState: couponFieldState } = useGuardedField({ scope: "checkout" });

  const saveCart = useGuardedAction("save-cart", ["checkout", "navigation"]);
  const applyCoupon = useGuardedAction("apply-coupon", ["checkout", "payment"]);
  const placeOrder = useGuardedAction("place-order", ["checkout", "payment", "inventory"], {
    timeout: 5000,
  });

  const handleSaveCart = (): void => {
    void saveCart(async () => {
      await delay(CHECKOUT_OPERATION_DELAY_MS);
      onSaved();
    });
  };

  const handleApplyCoupon = (): void => {
    void applyCoupon(async () => {
      await delay(CHECKOUT_OPERATION_DELAY_MS);
      onCouponApplied(couponCode.trim().toUpperCase() || "ENTERPRISE10");
    });
  };

  const handlePlaceOrder = (): void => {
    const operationId = createCheckoutOperationId("payment");
    const controller = new AbortController();
    abortControllerRef.current = controller;
    setOperationPending(true);
    setLastErrorMessage(null);
    onTimelineEntry({
      id: operationId,
      label: "Payment authorization",
      detail: isGatewaySlow
        ? "Payment gateway is responding slowly."
        : "Payment gateway request started.",
      status: "pending",
      timestamp: Date.now(),
    });

    void placeOrder(async () => {
      try {
        await waitForCheckoutOperation(
          isGatewaySlow ? SLOW_PAYMENT_GATEWAY_DELAY_MS : CHECKOUT_OPERATION_DELAY_MS,
          controller.signal
        );

        if (shouldFailNextPayment) {
          onPaymentFailureConsumed();
          throw createPaymentGatewayError();
        }

        const orderId = `ENT-${Math.floor(10000 + Math.random() * 89999).toString()}`;
        onOrderPlaced(orderId);
        onTimelineEntry({
          id: `${operationId}-success`,
          label: "Order placed",
          detail: `Created order ${orderId}.`,
          status: "success",
          timestamp: Date.now(),
        });
      } catch (error) {
        if (isCheckoutOperationCancelled(error)) {
          onTimelineEntry({
            id: `${operationId}-cancelled`,
            label: "Payment cancelled",
            detail: "Pending payment authorization was cancelled by the operator.",
            status: "cancelled",
            timestamp: Date.now(),
          });
          return;
        }

        const message =
          error instanceof Error ? error.message : "Payment gateway failed unexpectedly.";
        setLastErrorMessage(message);
        onTimelineEntry({
          id: `${operationId}-error`,
          label: "Payment failed",
          detail: `${message} Retry is now available.`,
          status: "error",
          timestamp: Date.now(),
        });
      } finally {
        abortControllerRef.current = null;
        setOperationPending(false);
      }
    });
  };

  const handleCancelOperation = (): void => {
    abortControllerRef.current?.abort();
  };

  return {
    saveCartState,
    applyCouponState,
    placeOrderState,
    addressFieldState,
    paymentRefFieldState,
    couponFieldState,
    isOperationPending,
    lastErrorMessage,
    handleSaveCart,
    handleApplyCoupon,
    handlePlaceOrder,
    handleCancelOperation,
  };
}
