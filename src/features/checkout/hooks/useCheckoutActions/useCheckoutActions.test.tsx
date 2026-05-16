import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { TestProviders } from "@test/renderWithProviders";
import type { CheckoutOperationTimelineEntry } from "../../checkout.types";
import { useCheckoutActions } from "./useCheckoutActions";

describe("useCheckoutActions", () => {
  it("should record payment failure and consume fail-next scenario", async () => {
    const onPaymentFailureConsumed = vi.fn();
    const onTimelineEntry = vi.fn<(entry: CheckoutOperationTimelineEntry) => void>();

    const { result } = renderHook(
      () =>
        useCheckoutActions({
          couponCode: "",
          isGatewaySlow: false,
          shouldFailNextPayment: true,
          onSaved: vi.fn(),
          onCouponApplied: vi.fn(),
          onOrderPlaced: vi.fn(),
          onPaymentFailureConsumed,
          onTimelineEntry,
        }),
      { wrapper: TestProviders }
    );

    act(() => {
      result.current.handlePlaceOrder();
    });

    await waitFor(() => {
      expect(result.current.lastErrorMessage).toBe(
        "Payment gateway returned a transient authorization error."
      );
    });

    expect(onPaymentFailureConsumed).toHaveBeenCalledTimes(1);
    expect(onTimelineEntry).toHaveBeenCalledWith(
      expect.objectContaining({ label: "Payment failed", status: "error" })
    );
  });

  it("should cancel a pending slow payment operation", async () => {
    const onTimelineEntry = vi.fn<(entry: CheckoutOperationTimelineEntry) => void>();

    const { result } = renderHook(
      () =>
        useCheckoutActions({
          couponCode: "",
          isGatewaySlow: true,
          shouldFailNextPayment: false,
          onSaved: vi.fn(),
          onCouponApplied: vi.fn(),
          onOrderPlaced: vi.fn(),
          onPaymentFailureConsumed: vi.fn(),
          onTimelineEntry,
        }),
      { wrapper: TestProviders }
    );

    act(() => {
      result.current.handlePlaceOrder();
    });

    await waitFor(() => {
      expect(result.current.isOperationPending).toBe(true);
    });

    act(() => {
      result.current.handleCancelOperation();
    });

    await waitFor(() => {
      expect(result.current.isOperationPending).toBe(false);
    });

    expect(onTimelineEntry).toHaveBeenCalledWith(
      expect.objectContaining({ label: "Payment cancelled", status: "cancelled" })
    );
  });
});
