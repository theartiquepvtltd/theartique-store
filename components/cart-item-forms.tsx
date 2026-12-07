"use client";

import { useActionState } from "react";
import { Trash2 } from "lucide-react";
import {
  removeCartItemAction,
  updateCartQuantityAction,
  type FormState,
} from "@/app/actions";
import { FieldError } from "@/components/field-error";
import { Button } from "@/components/ui/button";

export function CartQuantityStepper({
  itemId,
  quantity,
  serviceName,
}: {
  itemId: string;
  quantity: number;
  serviceName: string;
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(
    updateCartQuantityAction,
    null,
  );
  const quantityError = state?.errors?.quantity;
  const itemError = state?.errors?.itemId;
  const errorId = `quantity-${itemId}-error`;
  const itemErrorId = `cart-item-${itemId}-error`;

  // Each button submits the quantity it would produce, so one form handles both.
  return (
    <form action={action} className="cart-quantity-form">
      <input name="itemId" type="hidden" value={itemId} />
      <div className="quantity-stepper" role="group" aria-label={`Quantity for ${serviceName}`}>
        <button
          aria-label={`Decrease quantity of ${serviceName}`}
          disabled={pending || quantity <= 1}
          name="quantity"
          type="submit"
          value={quantity - 1}
        >
          −
        </button>
        <output aria-live="polite" className="quantity-stepper-value">
          {quantity}
        </output>
        <button
          aria-label={`Increase quantity of ${serviceName}`}
          disabled={pending || quantity >= 99}
          name="quantity"
          type="submit"
          value={quantity + 1}
        >
          +
        </button>
      </div>
      <FieldError id={errorId} message={quantityError} />
      <FieldError id={itemErrorId} message={itemError} />
    </form>
  );
}

export function RemoveCartItemForm({
  itemId,
  serviceName,
}: {
  itemId: string;
  serviceName: string;
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(
    removeCartItemAction,
    null,
  );
  const errorId = `remove-cart-item-${itemId}-error`;

  return (
    <form action={action} className="remove-cart-item-form">
      <input name="itemId" type="hidden" value={itemId} />
      <Button
        aria-describedby={state?.errors?.itemId ? errorId : undefined}
        aria-label={`Remove ${serviceName} from cart`}
        className="remove-item-button"
        disabled={pending}
        size="icon"
        type="submit"
        variant="ghost"
      >
        <Trash2 aria-hidden="true" size={15} />
      </Button>
      <FieldError id={errorId} message={state?.errors?.itemId} />
    </form>
  );
}
