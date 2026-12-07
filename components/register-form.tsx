"use client";

import { useActionState } from "react";
import Link from "next/link";
import { registerAction, type FormState } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FieldError } from "@/components/field-error";

export function RegisterForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(
    registerAction,
    null,
  );

  return (
    <form action={action} className="form-stack">
      {state?.error ? <p aria-live="polite" className="form-error" role="alert">{state.error}</p> : null}
      <label className="field-label" htmlFor="name">Your name</label>
      <Input
        aria-describedby={state?.errors?.name ? "name-error" : undefined}
        aria-invalid={Boolean(state?.errors?.name)}
        autoComplete="name"
        id="name"
        maxLength={80}
        minLength={2}
        name="name"
        required
      />
      <FieldError id="name-error" message={state?.errors?.name} />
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
        aria-describedby={state?.errors?.password ? "password-error password-hint" : "password-hint"}
        aria-invalid={Boolean(state?.errors?.password)}
        autoComplete="new-password"
        id="password"
        maxLength={128}
        minLength={10}
        name="password"
        required
        type="password"
      />
      <FieldError id="password-error" message={state?.errors?.password} />
      <p className="field-hint" id="password-hint">Use at least 10 characters.</p>
      <Button className="button-primary form-submit" disabled={pending} size="lg" type="submit">
        {pending ? "Creating account…" : "Create account"}
      </Button>
      <p className="form-footnote form-legal-note">
        By creating an account, you agree to our{" "}
        <Link href="/terms-conditions">Terms &amp; Conditions</Link> and{" "}
        <Link href="/privacy-policy">Privacy Policy</Link>.
      </p>
      <p className="form-footnote">
        Already have an account? <Link href="/login">Sign in</Link>
      </p>
    </form>
  );
}
