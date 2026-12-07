import { formatPrice } from "@/lib/domain";
import { computeAdvanceSplit, type AdvanceSplit } from "@/lib/payment";

// Renders a split as given. Orders pass their stored snapshot, so a later config change never alters them.
export function AdvanceSplitLines({ split }: { split: AdvanceSplit }) {
  return (
    <div className="payment-split">
      <div className="summary-line">
        <span>Advance to begin ({split.percent}%):</span>
        <strong>{formatPrice(split.advanceAmount)}</strong>
      </div>
      <div className="summary-line">
        <span>Balance before final delivery:</span>
        <strong>{formatPrice(split.balanceAmount)}</strong>
      </div>
    </div>
  );
}

// For the cart and checkout, where the split is computed from the current one-time subtotal.
// Callers render nothing when the cart has no one-time items.
export function PaymentSplit({ oneTimeTotal }: { oneTimeTotal: number }) {
  return <AdvanceSplitLines split={computeAdvanceSplit(oneTimeTotal)} />;
}
