import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Order } from "@prisma/client";
import { AdvanceSplitLines } from "@/components/payment-split";
import { formatDateIST, formatPrice, isOrderStatus } from "@/lib/domain";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/require-user";

export const metadata: Metadata = {
  title: "Your Account",
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

type AccountPageProps = {
  searchParams: Promise<{ ordered?: string | string[] }>;
};

export default function AccountPage({ searchParams }: AccountPageProps) {
  return (
    <Suspense fallback={<div className="page-shell" />}>
      <OrderHistory searchParams={searchParams} />
    </Suspense>
  );
}

async function OrderHistory({ searchParams }: AccountPageProps) {
  const [{ ordered }, userId] = await Promise.all([
    searchParams,
    requireUserId(),
  ]);
  const orders = await prisma.order.findMany({
    where: { userId },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <main className="page-shell">
      <div className="page-intro">
        <p className="eyebrow">Your account</p>
        <h1>Your orders.</h1>
        <p>Every request and its current status, all in one place.</p>
      </div>
      {ordered === "1" ? (
        <p aria-live="polite" className="form-success" style={{ marginBottom: 20 }}>
          Your order has been placed. We’ll be in touch about the next steps.
        </p>
      ) : null}
      {orders.length === 0 ? (
        <div className="empty-state">
          <h2>No orders yet.</h2>
          <p>When you find the right service, your order details will show up here.</p>
          <Link className="button-link button-dark" href="/services">Explore services <span aria-hidden="true">→</span></Link>
        </div>
      ) : (
        <div className="order-list">
          {orders.map((order) => (
            <article className="order-card" key={order.id}>
              <div className="order-card-head">
                <div>
                  <h2 className="order-number">Order {order.id.slice(-8).toUpperCase()}</h2>
                  <p className="order-date">
                    Placed{" "}
                    <time dateTime={order.createdAt.toISOString()}>
                      {formatDateIST(order.createdAt)}
                    </time>
                  </p>
                </div>
                <div>
                  <span className="status-badge">{statusLabel(order.status)}</span>
                </div>
              </div>
              {order.status === "cancelled" ? (
                <p className="order-cancelled-state">
                  This order was cancelled.
                </p>
              ) : (
                <ol aria-label="Order progress" className="status-timeline">
                  {[
                    ["pending_payment", "Order received"],
                    ["in_progress", "In progress"],
                    ["completed", "Completed"],
                  ].map(([status, label], index) => {
                    const activeIndex = [
                      "pending_payment",
                      "in_progress",
                      "completed",
                    ].indexOf(order.status);
                    const stepState =
                      index < activeIndex
                        ? "complete"
                        : index === activeIndex
                          ? "current"
                          : "upcoming";

                    return (
                      <li
                        aria-current={stepState === "current" ? "step" : undefined}
                        className={`status-timeline-step status-${stepState}`}
                        key={status}
                      >
                        <span aria-hidden="true" className="status-timeline-marker" />
                        <span>{label}</span>
                      </li>
                    );
                  })}
                </ol>
              )}
              <ul className="order-items">
                {order.items.map((item) => (
                  <li key={item.id}>
                    <div className="order-item-details">
                      <p className="order-item-name">
                        {item.serviceName}
                        {item.tierName ? ` · ${item.tierName}` : ""}
                        {item.quantity > 1 ? ` × ${item.quantity}` : ""}
                      </p>
                      {item.targetTimeline ||
                      item.referenceLinks ||
                      item.techRequirements ? (
                        <dl className="order-brief-list">
                          {item.targetTimeline ? (
                            <div>
                              <dt>Target timeline</dt>
                              <dd>{item.targetTimeline}</dd>
                            </div>
                          ) : null}
                          {item.referenceLinks ? (
                            <div>
                              <dt>Reference links</dt>
                              <dd>{item.referenceLinks}</dd>
                            </div>
                          ) : null}
                          {item.techRequirements ? (
                            <div>
                              <dt>Technical requirements</dt>
                              <dd>{item.techRequirements}</dd>
                            </div>
                          ) : null}
                        </dl>
                      ) : null}
                    </div>
                    <span>{formatPrice(item.price * item.quantity)}</span>
                  </li>
                ))}
              </ul>
              <OrderTotals order={order} />
              {order.nextBillingDate ? (
                <div className="recurring-notice order-recurring-notice">
                  <strong>
                    Monthly recurring retainer — not a one-time purchase
                  </strong>
                  <p>
                    The retainer begins with its first payment; no payment was
                    collected at checkout. Next billing date:{" "}
                    <time dateTime={order.nextBillingDate.toISOString()}>
                      {formatDateIST(order.nextBillingDate)}
                    </time>
                    .
                  </p>
                </div>
              ) : null}
              {order.billingAddress || order.companyName || order.gstin ? (
                <section className="order-billing-details">
                  <h3>Billing details</h3>
                  <address>
                    {order.companyName ? <span>{order.companyName}</span> : null}
                    {order.billingAddress ? (
                      <span>{order.billingAddress}</span>
                    ) : null}
                    {order.gstin ? <span>GSTIN: {order.gstin}</span> : null}
                  </address>
                </section>
              ) : null}
              {order.notes ? <p className="order-notes">{order.notes}</p> : null}
            </article>
          ))}
        </div>
      )}
    </main>
  );
}

function statusLabel(status: Order["status"]): string {
  if (status === "pending_payment") return "Order received";
  if (status === "in_progress") return "In progress";
  if (status === "completed") return "Completed";
  if (status === "cancelled") return "Cancelled";
  return isOrderStatus(status) ? status : "Status unavailable";
}

// Totals are shown separately, never blended. Orders from before the itemised totals
// existed keep their recorded total, labelled as such, and show no split.
function OrderTotals({ order }: { order: Order }) {
  const { oneTimeTotal, monthlyTotal, advancePercent, advanceAmount, balanceAmount } = order;
  const hasItemised = oneTimeTotal !== null && monthlyTotal !== null;
  const split =
    advancePercent !== null && advanceAmount !== null && balanceAmount !== null
      ? { percent: advancePercent, advanceAmount, balanceAmount }
      : null;

  return (
    <section aria-label="Order totals" className="order-totals">
      {hasItemised ? (
        <>
          {oneTimeTotal > 0 ? (
            <div className="summary-line summary-total">
              <span>One-time total</span>
              <strong>{formatPrice(oneTimeTotal)}</strong>
            </div>
          ) : null}
          {monthlyTotal > 0 ? (
            <div className="summary-line summary-recurring">
              <span>
                Monthly total
                <span className="summary-sub">Separate recurring charge, billed each month</span>
              </span>
              <strong>{formatPrice(monthlyTotal)}/mo</strong>
            </div>
          ) : null}
        </>
      ) : (
        <div className="summary-line summary-total">
          <span>Order total (recorded before itemised totals)</span>
          <strong>{formatPrice(order.total)}</strong>
        </div>
      )}
      {split && oneTimeTotal ? <AdvanceSplitLines split={split} /> : null}
    </section>
  );
}
