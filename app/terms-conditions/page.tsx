import type { Metadata } from "next";
import Link from "next/link";
import {
  address,
  businessName,
  gstin,
  legalName,
  supportEmail,
} from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: `Read the terms for using the ${businessName} website and requesting IT services.`,
  alternates: { canonical: "/terms-conditions" },
};

export default function TermsConditionsPage() {
  return (
    <main className="page-shell legal-page">
      <header className="page-intro">
        <p className="eyebrow">Legal</p>
        <h1>Terms &amp; Conditions</h1>
        <p>
          These terms apply when you use this website or request services from{" "}
          {businessName}. Project-specific written terms may also apply.
        </p>
      </header>

      <div className="legal-content">
        <section className="legal-section">
          <h2>Services</h2>
          <p>
            {businessName} offers digital and technology services described on
            this website, including software development, automation,
            integrations, and ongoing support. Website descriptions are
            summaries; deliverables, scope, timelines, and fees are confirmed
            individually before work begins.
          </p>
        </section>

        <section className="legal-section">
          <h2>Accounts and acceptable use</h2>
          <p>
            Provide accurate account information and keep your sign-in
            credentials confidential. You are responsible for activity under
            your account. Do not misuse the website, interfere with its
            security, or use it for unlawful purposes.
          </p>
        </section>

        <section className="legal-section">
          <h2>Orders and acceptance</h2>
          <p>
            Placing an order creates a request and order record; it is not
            confirmation that the work has been accepted or paid for. Orders
            are confirmed manually. We will contact you to agree on scope,
            availability, fees, and timing before work begins. No online
            payment is collected at checkout.
          </p>
          <p>
            Changes or cancellation requests should be sent to{" "}
            <a href={`mailto:${supportEmail}`}>{supportEmail}</a>. See our{" "}
            <Link href="/refund-cancellation-policy">
              Refund &amp; Cancellation Policy
            </Link>{" "}
            for the current process.
          </p>
        </section>

        <section className="legal-section">
          <h2>Intellectual property</h2>
          <p>
            You retain rights to materials you provide. Rights to project
            deliverables, licenses, and any pre-existing tools or materials
            will be set out in the written scope or other agreement for that
            project.
          </p>
        </section>

        <section className="legal-section">
          <h2>Limitation of liability</h2>
          <p>
            To the extent permitted by applicable law, neither party will be
            liable to the other for indirect or consequential loss arising
            from use of this website or a service. Nothing in these terms
            excludes liability that cannot legally be excluded. Any
            project-specific limits or remedies will be set out in the
            applicable written agreement.
          </p>
        </section>

        <section className="legal-section">
          <h2>Governing law</h2>
          <p>
            These terms are governed by the laws of India, subject to
            applicable mandatory legal requirements.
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
