"use client";

import { useActionState } from "react";
import Link from "next/link";
import { placeOrderAction, type FormState } from "@/app/actions";
import { FieldError } from "@/components/field-error";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type CheckoutItem = {
  id: string;
  serviceName: string;
  tierName: string | null;
};

export function CheckoutForm({ items }: { items: CheckoutItem[] }) {
  const [state, action, pending] = useActionState<FormState, FormData>(
    placeOrderAction,
    null,
  );

  return (
    <form action={action} className="form-stack">
      {state?.error ? (
        <p aria-live="polite" className="form-error" role="alert">
          {state.error}
        </p>
      ) : null}
      <section aria-labelledby="billing-details-title" className="checkout-form-section">
        <h3 id="billing-details-title">Billing details</h3>
        <label className="field-label" htmlFor="companyName">
          Company name <span>(optional)</span>
        </label>
        <Input
          aria-describedby={state?.errors?.companyName ? "company-name-error" : undefined}
          aria-invalid={Boolean(state?.errors?.companyName)}
          autoComplete="organization"
          id="companyName"
          maxLength={120}
          name="companyName"
        />
        <FieldError id="company-name-error" message={state?.errors?.companyName} />

        <label className="field-label" htmlFor="billingAddress">
          Billing address
        </label>
        <Textarea
          aria-describedby={state?.errors?.billingAddress ? "billing-address-error" : undefined}
          aria-invalid={Boolean(state?.errors?.billingAddress)}
          autoComplete="street-address"
          id="billingAddress"
          maxLength={500}
          minLength={5}
          name="billingAddress"
          placeholder="Street address, city, state, postal code, country"
          required
          rows={3}
        />
        <FieldError
          id="billing-address-error"
          message={state?.errors?.billingAddress}
        />

        <label className="field-label" htmlFor="gstin">
          GSTIN <span>(optional)</span>
        </label>
        <Input
          aria-describedby={state?.errors?.gstin ? "gstin-error" : undefined}
          aria-invalid={Boolean(state?.errors?.gstin)}
          autoCapitalize="characters"
          autoComplete="off"
          id="gstin"
          maxLength={15}
          name="gstin"
          pattern="[0-9]{2}[A-Za-z]{5}[0-9]{4}[A-Za-z][1-9A-Za-z]Z[0-9A-Za-z]"
          spellCheck={false}
        />
        <FieldError id="gstin-error" message={state?.errors?.gstin} />
      </section>

      <section aria-labelledby="project-brief-title" className="checkout-form-section">
        <h3 id="project-brief-title">Project brief</h3>
        {items.map((item) => {
          const timelineName = `brief-${item.id}-targetTimeline` as const;
          const referencesName = `brief-${item.id}-referenceLinks` as const;
          const requirementsName = `brief-${item.id}-techRequirements` as const;
          const timelineErrorId = `${timelineName}-error`;
          const referencesErrorId = `${referencesName}-error`;
          const requirementsErrorId = `${requirementsName}-error`;

          return (
            <fieldset className="checkout-brief-item" key={item.id}>
              <legend>
                {item.serviceName}
                {item.tierName ? ` · ${item.tierName}` : ""}
              </legend>
              <label className="field-label" htmlFor={timelineName}>
                Target timeline
              </label>
              <Input
                aria-describedby={
                  state?.errors?.[timelineName] ? timelineErrorId : undefined
                }
                aria-invalid={Boolean(state?.errors?.[timelineName])}
                id={timelineName}
                maxLength={120}
                minLength={3}
                name={timelineName}
                placeholder="For example, launch by 30 June"
                required
              />
              <FieldError
                id={timelineErrorId}
                message={state?.errors?.[timelineName]}
              />

              <label className="field-label" htmlFor={referencesName}>
                Reference links <span>(optional)</span>
              </label>
              <Textarea
                aria-describedby={
                  state?.errors?.[referencesName] ? referencesErrorId : undefined
                }
                aria-invalid={Boolean(state?.errors?.[referencesName])}
                id={referencesName}
                maxLength={2000}
                name={referencesName}
                placeholder="Add one http or https URL per line"
                rows={3}
              />
              <FieldError
                id={referencesErrorId}
                message={state?.errors?.[referencesName]}
              />

              <label className="field-label" htmlFor={requirementsName}>
                Technical requirements <span>(optional)</span>
              </label>
              <Textarea
                aria-describedby={
                  state?.errors?.[requirementsName] ? requirementsErrorId : undefined
                }
                aria-invalid={Boolean(state?.errors?.[requirementsName])}
                id={requirementsName}
                maxLength={2000}
                name={requirementsName}
                placeholder="Preferred tools, platforms, integrations, or constraints"
                rows={4}
              />
              <FieldError
                id={requirementsErrorId}
                message={state?.errors?.[requirementsName]}
              />
            </fieldset>
          );
        })}
      </section>

      <Button className="button-primary form-submit" disabled={pending} size="lg" type="submit">
        {pending ? "Placing order…" : "Place order"}
        {!pending ? <span aria-hidden="true">→</span> : null}
      </Button>
      <p className="checkout-disclaimer">
        No payment is collected at this stage. By placing an order, you agree
        to our <Link href="/terms-conditions">Terms &amp; Conditions</Link> and{" "}
        <Link href="/privacy-policy">Privacy Policy</Link>. See our{" "}
        <Link href="/refund-cancellation-policy">
          Refund &amp; Cancellation Policy
        </Link>
        .
      </p>
    </form>
  );
}
