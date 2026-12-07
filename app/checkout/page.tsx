import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { CheckoutForm } from "@/components/checkout-form";
import { PaymentSplit } from "@/components/payment-split";
import { isRecurringItem, splitCartTotals } from "@/lib/payment";
import { formatPrice } from "@/lib/domain";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/require-user";

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="page-shell" />}>
      <CheckoutContent />
    </Suspense>
  );
}

async function CheckoutContent() {
  const userId = await requireUserId();
  const cart = await prisma.cart.findUnique({
    where: { userId },
    include: {
      items: {
        include: { service: true, tier: true },
      },
    },
  });
  const items = cart?.items ?? [];

  if (items.length === 0) {
    return (
      <main className="page-shell">
        <div className="empty-state">
          <h2>There’s nothing to check out yet.</h2>
          <p>Add a service to your cart first, then your order summary will appear here.</p>
          <Link className="button-link button-dark" href="/services">Browse services <span aria-hidden="true">→</span></Link>
        </div>
      </main>
    );
  }

  const summary = items.map((item) => {
    const price =
      item.service.hasTiers && item.tier?.serviceId === item.serviceId
        ? item.tier.price
        : !item.service.hasTiers && !item.tier
          ? item.service.basePrice
          : null;
    return { ...item, price };
  });
  const totals = splitCartTotals(
    summary.map((item) => ({
      price: item.price,
      quantity: item.quantity,
      recurring: isRecurringItem(item),
    })),
  );
  const hasInvalidItem = summary.some(
    (item) => !item.service.active || item.price === null,
  );
  const hasRecurringItems = summary.some(
    (item) =>
      item.tier?.billingPeriod === "monthly" ||
      (!item.tier && item.service.deliveryType === "recurring"),
  );

  return (
    <main className="page-shell">
      <div className="page-intro">
        <p className="eyebrow">One last look</p>
        <h1>Review your order.</h1>
        <p>Share any project context and we’ll follow up about the next steps.</p>
      </div>
      <div className="checkout-layout">
        <section aria-labelledby="checkout-details-title" className="checkout-panel">
          <h2 id="checkout-details-title">Billing and project details</h2>
          {hasInvalidItem ? (
            <p className="form-error">
              One or more selections need attention. Return to your cart to update or remove them.
            </p>
          ) : (
            <CheckoutForm
              items={summary.map((item) => ({
                id: item.id,
                serviceName: item.service.name,
                tierName: item.tier?.name ?? null,
              }))}
            />
          )}
        </section>
        <aside className="summary-card">
          <h2>Order summary</h2>
          <div className="checkout-item-list">
            {summary.map((item) => (
              <div className="checkout-item" key={item.id}>
                <span>
                  {item.service.name}
                  {item.tier ? ` · ${item.tier.name}` : ""}
                  {item.quantity > 1 ? ` × ${item.quantity}` : ""}
                  {item.tier?.billingPeriod === "monthly" ||
                  (!item.tier && item.service.deliveryType === "recurring")
                    ? " · Monthly recurring"
                    : ""}
                </span>
                <span>
                  {item.price === null
                    ? "Unavailable"
                    : formatPrice(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>
          {totals.hasOneTime ? (
            <div className="summary-line summary-total">
              <span>One-time total</span>
              <strong>{formatPrice(totals.oneTimeTotal)}</strong>
            </div>
          ) : null}
          {totals.hasRecurring ? (
            <div className="summary-line summary-recurring">
              <span>
                Monthly total
                <span className="summary-sub">Separate recurring charge, billed each month</span>
              </span>
              <strong>{formatPrice(totals.monthlyTotal)}/mo</strong>
            </div>
          ) : null}
          {totals.hasOneTime ? <PaymentSplit oneTimeTotal={totals.oneTimeTotal} /> : null}
          <p className="summary-note">
            No online payment is collected yet — our team will reach out within 2 business days to confirm scope and arrange the advance payment.
          </p>
          {hasRecurringItems ? (
            <div className="recurring-notice">
              <strong>Monthly recurring retainer</strong>
              <p>
                This is not a one-time purchase. The retainer begins with its
                first payment, which is arranged after manual confirmation.
                No payment is collected at checkout. The next billing date is
                one month from the order date.
              </p>
            </div>
          ) : null}
          <Link className="text-link" href="/cart" style={{ marginTop: 16 }}>
            ← Back to cart
          </Link>
        </aside>
      </div>
    </main>
  );
}
