import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Check } from "lucide-react";
import { AddToCartForm } from "@/components/add-to-cart-form";
import { PaymentSplit } from "@/components/payment-split";
import { isRecurringItem, splitCartTotals } from "@/lib/payment";
import {
  CartQuantityStepper,
  RemoveCartItemForm,
} from "@/components/cart-item-forms";
import {
  formatPrice,
  isServiceCategory,
  parseStringList,
  serviceCategories,
} from "@/lib/domain";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/require-user";

export const metadata: Metadata = {
  title: "Your Cart",
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

const RETAINER_SLUG = "maintenance-support-retainer";

export default function CartPage() {
  return (
    <Suspense fallback={<div className="page-shell" />}>
      <CartContent />
    </Suspense>
  );
}

async function CartContent() {
  const userId = await requireUserId();
  const [cart, retainer] = await Promise.all([
    prisma.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: { service: true, tier: true },
          orderBy: { id: "asc" },
        },
      },
    }),
    prisma.service.findFirst({
      where: { slug: RETAINER_SLUG, active: true },
      select: { id: true, basePrice: true },
    }),
  ]);
  const items = cart?.items ?? [];

  const itemPrices = items.map((item) => {
    if (item.service.hasTiers) {
      return item.tier?.serviceId === item.serviceId ? item.tier.price : null;
    }
    return item.tier ? null : item.service.basePrice;
  });
  const totals = splitCartTotals(
    items.map((item, index) => ({
      price: itemPrices[index],
      quantity: item.quantity,
      recurring: isRecurringItem(item),
    })),
  );
  const allPriced = items.every(
    (item, index) => item.service.active && itemPrices[index] !== null,
  );

  const retainerInCart = items.some((item) => item.serviceId === retainer?.id);
  const showRetainerOffer =
    items.length > 0 && !!retainer && !retainerInCart && retainer.basePrice !== null;

  return (
    <main className="page-shell">
      <div className="page-intro">
        <p className="eyebrow">Your selections</p>
        <h1>Your cart.</h1>
        <p>Review your services and choose the next step when you’re ready.</p>
      </div>

      {items.length === 0 ? (
        <div className="empty-state">
          <h2>Your cart is ready for an idea.</h2>
          <p>Explore the services and choose a scope that fits your next project.</p>
          <Link className="button-link button-dark" href="/services">Browse services <span aria-hidden="true">→</span></Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-items">
            <div aria-label="Cart items" className="cart-items-list">
              {items.map((item, index) => {
                const price = itemPrices[index];
                const isProject = item.service.deliveryType === "one_time";
                const category = isServiceCategory(item.service.category)
                  ? serviceCategories[item.service.category]
                  : null;
                const hasMatchingTier =
                  !!item.tier && item.tier.serviceId === item.serviceId;
                const timeline = hasMatchingTier ? item.tier?.turnaroundTime : null;
                // Tier features are the concrete deliverables; services without tiers use their own list.
                const features = (
                  hasMatchingTier && item.tier
                    ? parseStringList(item.tier.features)
                    : parseStringList(item.service.deliverables)
                ).slice(0, 3);

                return (
                  <article
                    className={`cart-row ${isProject ? "cart-row-project" : "cart-row-recurring"}`}
                    key={item.id}
                  >
                    <div className="cart-item-main">
                      {category || timeline ? (
                        <div className="cart-badges">
                          {category ? <span className="cart-badge cart-badge-category">{category}</span> : null}
                          {timeline ? <span className="cart-badge cart-badge-timeline">Est. {timeline}</span> : null}
                        </div>
                      ) : null}
                      <h2 className="cart-item-title">{item.service.name}</h2>
                      <p className="cart-item-subtitle">
                        {item.tier?.name ?? (isProject ? "One-time project" : "Monthly retainer")}
                        {!item.service.active ? " · No longer available" : ""}
                        {price === null ? " · Please reselect this option" : ""}
                      </p>
                      {features.length > 0 ? (
                        <ul className="cart-features">
                          {features.map((feature) => (
                            <li key={feature}>
                              <Check aria-hidden="true" size={12} />
                              <span>{feature}</span>
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </div>
                    {isProject ? null : (
                      <CartQuantityStepper
                        itemId={item.id}
                        quantity={item.quantity}
                        serviceName={item.service.name}
                      />
                    )}
                    <span className="cart-line-total">
                      {price === null ? "Price unavailable" : formatPrice(price * item.quantity)}
                    </span>
                    <RemoveCartItemForm itemId={item.id} serviceName={item.service.name} />
                  </article>
                );
              })}
            </div>

            {showRetainerOffer && retainer ? (
              <aside aria-labelledby="cart-cross-sell-title" className="cart-cross-sell">
                <div>
                  <p className="cart-cross-sell-eyebrow">Post-launch care</p>
                  <h2 className="cart-cross-sell-title" id="cart-cross-sell-title">
                    Keep your new build updated, monitored, and bug-free post-launch —{" "}
                    <strong>{formatPrice(retainer.basePrice ?? 0)}/mo</strong>
                  </h2>
                </div>
                <AddToCartForm serviceId={retainer.id} label="+ Add to scope" />
              </aside>
            ) : null}

            <Link className="cart-continue-link" href="/services">
              <span aria-hidden="true">←</span> Continue browsing services
            </Link>
          </div>

          <aside className="summary-card">
            <h2>Order summary</h2>
            <div className="cart-talk-first">
              <p>
                <strong>Not sure yet?</strong> Talk to us before committing to anything.
              </p>
              <Link href="/contact">Talk to us first <span aria-hidden="true">→</span></Link>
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
            {allPriced ? (
              <Link className="button-link button-dark" href="/checkout">
                Continue to checkout <span aria-hidden="true">→</span>
              </Link>
            ) : (
              <p className="summary-note">Update or remove unavailable selections before checkout.</p>
            )}
            <p className="summary-note">
              No online payment is collected yet — our team will reach out within 2 business days to confirm scope and arrange the advance payment.
            </p>
            <section aria-labelledby="next-steps-title" className="next-steps">
              <h3 id="next-steps-title">What happens next</h3>
              <ol>
                <li>
                  <span className="next-steps-step">Submit scope</span>
                  <span className="next-steps-detail">No payment due now</span>
                </li>
                <li>
                  <span className="next-steps-step">Scope review</span>
                  <span className="next-steps-detail">Response within 2 business days</span>
                </li>
                <li>
                  <span className="next-steps-step">Kickoff confirmed</span>
                  <span className="next-steps-detail">Advance invoice sent once scope is confirmed.</span>
                </li>
              </ol>
            </section>
          </aside>
        </div>
      )}
    </main>
  );
}
