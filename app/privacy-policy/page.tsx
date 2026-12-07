import type { Metadata } from "next";
import {
  address,
  businessName,
  gstin,
  legalName,
  supportEmail,
} from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `Learn how ${businessName} collects, uses, and protects information when you use this website.`,
  alternates: { canonical: "/privacy-policy" },
};

export default function PrivacyPolicyPage() {
  return (
    <main className="page-shell legal-page">
      <header className="page-intro">
        <p className="eyebrow">Legal</p>
        <h1>Privacy Policy</h1>
        <p>
          This policy explains how {businessName} handles information when you
          use this website, create an account, place an order, or contact us.
        </p>
      </header>

      <div className="legal-content">
        <section className="legal-section">
          <h2>Information we collect</h2>
          <ul>
            <li>
              <strong>Account details:</strong> your name, email address, and a
              securely hashed password when you register.
            </li>
            <li>
              <strong>Cart and order details:</strong> selected services and
              tiers, quantities, billing address, optional company and GSTIN
              details, per-service project timelines, reference links,
              technical requirements, order totals, status, and timestamps.
            </li>
            <li>
              <strong>Contact inquiries:</strong> your name, email address,
              message, and submission time when you use a contact form.
            </li>
            <li>
              <strong>Essential session information:</strong> cookies and
              technical data needed to sign you in and protect the website.
            </li>
          </ul>
        </section>

        <section className="legal-section">
          <h2>How we use information</h2>
          <p>
            We use information to operate accounts, maintain carts and order
            records, respond to inquiries, coordinate services, secure the
            website, and meet applicable legal obligations. We do not sell
            personal information.
          </p>
        </section>

        <section className="legal-section">
          <h2>Orders and payments</h2>
          <p>
            Orders are currently recorded for manual confirmation. No online
            payment is collected at checkout, and this website does not request
            or store card or bank credentials. We will contact you to confirm
            scope and next steps before work begins.
          </p>
          <p className="policy-placeholder">
            <strong>TODO - update before enabling online payments:</strong>{" "}
            identify the payment gateway, explain what payment information it
            collects, and link to its applicable privacy information.
          </p>
        </section>

        <section className="legal-section">
          <h2>Cookies</h2>
          <p>
            We use essential cookies for authentication, session continuity,
            and security. We do not currently use advertising or analytics
            cookies.
          </p>
        </section>

        <section className="legal-section">
          <h2>Service providers and sharing</h2>
          <p>
            We may share information with infrastructure providers only as
            needed to host, secure, and operate the website, or when disclosure
            is required by law. We do not currently use an online payment
            gateway.
          </p>
        </section>

        <section className="legal-section">
          <h2>Retention and your choices</h2>
          <p>
            We retain account, order, and inquiry records for as long as needed
            to provide services, respond to you, maintain business records, and
            meet legal obligations. You may contact us to request access to,
            correction of, or deletion of your information, subject to
            applicable law and record-keeping requirements.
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
