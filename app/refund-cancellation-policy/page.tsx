import type { Metadata } from "next";
import {
  address,
  businessName,
  gstin,
  legalName,
  supportEmail,
} from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Refund & Cancellation Policy",
  description: `Review ${businessName}'s current order cancellation and refund process.`,
  alternates: { canonical: "/refund-cancellation-policy" },
};

export default function RefundCancellationPolicyPage() {
  return (
    <main className="page-shell legal-page">
      <header className="page-intro">
        <p className="eyebrow">Legal</p>
        <h1>Refund &amp; Cancellation Policy</h1>
        <p>
          This policy describes how to request a change or cancellation for a
          service order from {businessName}.
        </p>
      </header>

      <div className="legal-content">
        <section className="legal-section">
          <h2>Current order process</h2>
          <p>
            Orders placed on this website are recorded for manual confirmation.
            No online payment is collected at checkout, and no online refunds
            are currently processed through the website.
          </p>
        </section>

        <section className="legal-section">
          <h2>Request a cancellation or change</h2>
          <p>
            Email{" "}
            <a href={`mailto:${supportEmail}`}>{supportEmail}</a>{" "}
            as soon as possible and before work begins. Include your name,
            order details, and the change or cancellation you are requesting.
            The request is not complete until we confirm it in writing.
          </p>
          <p>
            If work has already started, any available changes or adjustments
            will be handled under the project terms confirmed with you and
            applicable law.
          </p>
        </section>

        <section className="legal-section">
          <h2>Payments and refunds</h2>
          <p>
            Because checkout does not collect online payment, there is no
            website payment to refund. If a payment is arranged separately,
            any cancellation or refund will be handled according to the
            written project terms and applicable law.
          </p>
          <p className="policy-placeholder">
            <strong>TODO - update before enabling online payments:</strong>{" "}
            add refund eligibility, cancellation cutoffs, processing timelines,
            refund method, and payment-gateway-specific steps.
          </p>
        </section>

        <section className="legal-section">
          <h2>Contact and business details</h2>
          <address className="legal-contact">
            <strong>{legalName}</strong>
            <span>{address}</span>
            {gstin ? <span>GSTIN: {gstin}</span> : null}
            <a href={`mailto:${supportEmail}`}>{supportEmail}</a>
          </address>
        </section>
      </div>
    </main>
  );
}
