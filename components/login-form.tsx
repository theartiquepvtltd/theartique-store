"use client";

import { useActionState } from "react";
import Link from "next/link";
import { loginAction, type FormState } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FieldError } from "@/components/field-error";

export function LoginForm({
  callbackUrl,
  passwordReset,
  registered,
}: {
  callbackUrl: string;
  passwordReset: boolean;
  registered: boolean;
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(
    loginAction,
    null,
  );

  return (
    <form action={action} className="form-stack">
      <input name="callbackUrl" type="hidden" value={callbackUrl} />
      {registered ? (
        <p aria-live="polite" className="form-success" role="status">
          Your account is ready. Sign in to continue.
        </p>
      ) : null}
      {passwordReset ? (
        <p aria-live="polite" className="form-success" role="status">
          Your password has been updated. You can now sign in.
        </p>
      ) : null}
      {state?.error ? <p aria-live="polite" className="form-error" role="alert">{state.error}</p> : null}
      <label className="field-label" htmlFor="email">Email address</label>
      <Input
        aria-describedby={state?.errors?.email ? "email-error" : undefined}
        aria-invalid={Boolean(state?.errors?.email)}
        autoComplete="email"
        id="email"
        maxLength={254}
        name="email"
        required
        type="email"
      />
      <FieldError id="email-error" message={state?.errors?.email} />
      <label className="field-label" htmlFor="password">Password</label>
      <Input
        aria-describedby={state?.errors?.password ? "password-error" : undefined}
        aria-invalid={Boolean(state?.errors?.password)}
        autoComplete="current-password"
        id="password"
        maxLength={128}
        name="password"
        required
        type="password"
      />
      <FieldError id="password-error" message={state?.errors?.password} />
      <p className="form-footnote">
        <Link href="/forgot-password">Forgot your password?</Link>
      </p>
      <Button className="button-primary form-submit" disabled={pending} size="lg" type="submit">
        {pending ? "Signing in…" : "Sign in"}
      </Button>
      <p className="form-footnote">
        New here? <Link href="/register">Create an account</Link>
      </p>
    </form>
  );
}
