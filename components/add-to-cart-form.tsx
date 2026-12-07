"use client";

import { useOptimistic, useState, useTransition, type FormEvent } from "react";
import Link from "next/link";
import { addToCartAction, type FormState } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/field-error";

export function AddToCartForm({
  serviceId,
  tierId,
  label = "Add to cart",
}: {
  serviceId: string;
  tierId?: string;
  label?: string;
}) {
  const [state, setState] = useState<FormState>(null);
  const [pending, startTransition] = useTransition();
  const [optimisticAdded, setOptimisticAdded] = useOptimistic(false);
  const fieldError =
    state?.errors?.serviceId ??
    state?.errors?.tierId ??
    state?.errors?.quantity;
  const errorId = `add-to-cart-${serviceId}-${tierId ?? "base"}-error`;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(async () => {
      setOptimisticAdded(true);
      setState(null);
      const result = await addToCartAction(state, formData);
      setState(result);
    });
  }

  return (
    <form className="add-to-cart-form" onSubmit={handleSubmit}>
      <input name="serviceId" type="hidden" value={serviceId} />
      {tierId ? <input name="tierId" type="hidden" value={tierId} /> : null}
      <Button
        aria-describedby={fieldError ? errorId : undefined}
        className="button-primary"
        disabled={pending}
        size="lg"
        type="submit"
      >
        {pending ? "Adding…" : label}
        {!pending ? <span aria-hidden="true">→</span> : null}
      </Button>
      <FieldError id={errorId} message={fieldError} />
      {state?.error ? <p aria-live="polite" className="form-error" role="alert">{state.error}</p> : null}
      {optimisticAdded || state?.success ? (
        <p aria-live="polite" className="form-success add-cart-feedback" role="status">
          <span>{state?.success ?? "Added to cart."}</span>
          <Link href="/cart">View cart</Link>
        </p>
      ) : null}
    </form>
  );
}
