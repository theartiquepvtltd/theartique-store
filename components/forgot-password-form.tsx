"use client";

import { useActionState } from "react";
import Link from "next/link";
import { requestPasswordResetAction, type FormState } from "@/app/actions";
import { FieldError } from "@/components/field-error";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(
    requestPasswordResetAction,
    null,
  );

  return (
    <form action={action} className="form-stack">
      {state?.error ? (
        <p aria-live="polite" className="form-error" role="alert">
          {state.error}
        </p>
      ) : null}
      {state?.success ? (
        <p aria-live="polite" className="form-success" role="status">
          {state.success}
        </p>
      ) : null}
      <label className="field-label" htmlFor="reset-email">
        Email address
      </label>
      <Input
        aria-describedby={state?.errors?.email ? "reset-email-error" : undefined}
        aria-invalid={Boolean(state?.errors?.email)}
        autoComplete="email"
        id="reset-email"
        maxLength={254}
        name="email"
        required
        type="email"
      />
      <FieldError id="reset-email-error" message={state?.errors?.email} />
      <Button className="button-primary form-submit" disabled={pending} size="lg" type="submit">
        {pending ? "Preparing link…" : "Request reset link"}
      </Button>
      <p className="form-footnote">
        Remember your password? <Link href="/login">Sign in</Link>
      </p>
    </form>
  );
}
