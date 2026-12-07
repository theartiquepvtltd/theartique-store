"use client";

import { useActionState } from "react";
import Link from "next/link";
import { resetPasswordAction, type FormState } from "@/app/actions";
import { FieldError } from "@/components/field-error";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(
    resetPasswordAction,
    null,
  );

  return (
    <form action={action} className="form-stack">
      <input name="token" type="hidden" value={token} />
      {state?.error ? (
        <p aria-live="polite" className="form-error" role="alert">
          {state.error}
        </p>
      ) : null}
      {state?.success ? (
        <p aria-live="polite" className="form-success" role="status">
          {state.success} <Link href="/login">Sign in</Link>
        </p>
      ) : null}
      {!state?.success ? (
        <>
          <label className="field-label" htmlFor="new-password">
            New password
          </label>
          <Input
            aria-describedby={state?.errors?.password ? "new-password-error password-hint" : "password-hint"}
            aria-invalid={Boolean(state?.errors?.password)}
            autoComplete="new-password"
            id="new-password"
            maxLength={128}
            minLength={10}
            name="password"
            required
            type="password"
          />
          <FieldError id="new-password-error" message={state?.errors?.password} />

          <label className="field-label" htmlFor="confirm-password">
            Confirm new password
          </label>
          <Input
            aria-describedby={state?.errors?.confirmPassword ? "confirm-password-error" : undefined}
            aria-invalid={Boolean(state?.errors?.confirmPassword)}
            autoComplete="new-password"
            id="confirm-password"
            maxLength={128}
            minLength={10}
            name="confirmPassword"
            required
            type="password"
          />
          <FieldError
            id="confirm-password-error"
            message={state?.errors?.confirmPassword}
          />
          <p className="field-hint" id="password-hint">
            Use at least 10 characters.
          </p>
          <Button className="button-primary form-submit" disabled={pending} size="lg" type="submit">
            {pending ? "Updating password…" : "Set new password"}
          </Button>
        </>
      ) : null}
      <p className="form-footnote">
        Need a fresh link? <Link href="/forgot-password">Request another</Link>
      </p>
    </form>
  );
}
