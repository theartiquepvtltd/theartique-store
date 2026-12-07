"use client";

import { useActionState } from "react";
import { submitInquiryAction, type FormState } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FieldError } from "@/components/field-error";

export function ContactForm({ compact = false }: { compact?: boolean }) {
  const [state, action, pending] = useActionState<FormState, FormData>(
    submitInquiryAction,
    null,
  );

  return (
    <form action={action} className={`form-stack contact-form${compact ? " contact-form-compact" : ""}`}>
      {state?.error ? (
        <p aria-live="polite" className="form-error" role="alert">{state.error}</p>
      ) : null}
      {state?.success ? (
        <p aria-live="polite" className="form-success">{state.success}</p>
      ) : null}
      <div className="contact-field contact-field-name">
        <label className="field-label" htmlFor={compact ? "home-name" : "contact-name"}>
          Your name
        </label>
        <Input
          aria-describedby={state?.errors?.name ? `${compact ? "home" : "contact"}-name-error` : undefined}
          aria-invalid={Boolean(state?.errors?.name)}
          autoComplete="name"
          id={compact ? "home-name" : "contact-name"}
          maxLength={80}
          minLength={2}
          name="name"
          required
        />
        <FieldError
          id={`${compact ? "home" : "contact"}-name-error`}
          message={state?.errors?.name}
        />
      </div>
      <div className="contact-field contact-field-email">
        <label className="field-label" htmlFor={compact ? "home-email" : "contact-email"}>
          Email address
        </label>
        <Input
          aria-describedby={state?.errors?.email ? `${compact ? "home" : "contact"}-email-error` : undefined}
          aria-invalid={Boolean(state?.errors?.email)}
          autoComplete="email"
          id={compact ? "home-email" : "contact-email"}
          maxLength={254}
          name="email"
          required
          type="email"
        />
        <FieldError
          id={`${compact ? "home" : "contact"}-email-error`}
          message={state?.errors?.email}
        />
      </div>
      <div className="contact-field contact-field-phone">
        <label className="field-label" htmlFor={compact ? "home-phone" : "contact-phone"}>
          Phone number <span className="field-optional">(optional)</span>
        </label>
        <Input
          aria-describedby={state?.errors?.phone ? `${compact ? "home" : "contact"}-phone-error` : undefined}
          aria-invalid={Boolean(state?.errors?.phone)}
          autoComplete="tel"
          id={compact ? "home-phone" : "contact-phone"}
          maxLength={30}
          name="phone"
          type="tel"
        />
        <FieldError
          id={`${compact ? "home" : "contact"}-phone-error`}
          message={state?.errors?.phone}
        />
        <p className="field-hint">
          Add a number if you’d like a call back. Leave it blank to reach us by email only.
        </p>
      </div>
      <div className="contact-field contact-field-message">
        <label className="field-label" htmlFor={compact ? "home-message" : "contact-message"}>
          How can we help?
        </label>
        <Textarea
          aria-describedby={state?.errors?.message ? `${compact ? "home" : "contact"}-message-error message-hint` : "message-hint"}
          aria-invalid={Boolean(state?.errors?.message)}
          id={compact ? "home-message" : "contact-message"}
          maxLength={5000}
          minLength={10}
          name="message"
          required
          rows={5}
        />
        <FieldError
          id={`${compact ? "home" : "contact"}-message-error`}
          message={state?.errors?.message}
        />
        <p className="field-hint" id="message-hint">
          Your message is stored so we can follow up. Please don’t include sensitive information.
        </p>
      </div>
      <Button className="button-primary form-submit" disabled={pending} size="lg" type="submit">
        {pending ? "Sending…" : "Send message"}
      </Button>
    </form>
  );
}
