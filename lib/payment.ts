import { advancePaymentPercent } from "@/lib/site-config";

export type AdvanceSplit = {
  percent: number;
  advanceAmount: number;
  balanceAmount: number;
};

export type PricedLine = {
  price: number | null;
  quantity: number;
  recurring: boolean;
};

export type CartTotals = {
  oneTimeTotal: number;
  monthlyTotal: number;
  hasOneTime: boolean;
  hasRecurring: boolean;
};

// Same rule the order records use: a monthly tier, or a recurring service without tiers.
export function isRecurringItem(item: {
  service: { deliveryType: string };
  tier: { billingPeriod: string } | null;
}): boolean {
  return (
    item.tier?.billingPeriod === "monthly" ||
    (!item.tier && item.service.deliveryType === "recurring")
  );
}

// One-time and monthly amounts are summed separately and never blended. Unpriced lines are skipped.
export function splitCartTotals(lines: PricedLine[]): CartTotals {
  let oneTimeMinor = 0;
  let monthlyMinor = 0;
  let hasOneTime = false;
  let hasRecurring = false;
  for (const line of lines) {
    if (line.price === null) continue;
    const lineMinor = Math.round(line.price * 100) * line.quantity;
    if (line.recurring) {
      hasRecurring = true;
      monthlyMinor += lineMinor;
    } else {
      hasOneTime = true;
      oneTimeMinor += lineMinor;
    }
  }
  return {
    oneTimeTotal: oneTimeMinor / 100,
    monthlyTotal: monthlyMinor / 100,
    hasOneTime,
    hasRecurring,
  };
}

// The advance/balance split applies to the one-time subtotal only. Recurring charges
// never enter it. Works in whole paise so advance + balance equals the subtotal exactly.
export function computeAdvanceSplit(oneTimeTotal: number): AdvanceSplit {
  const totalMinor = Math.round(oneTimeTotal * 100);
  const advanceMinor = Math.round((totalMinor * advancePaymentPercent) / 100);
  return {
    percent: advancePaymentPercent,
    advanceAmount: advanceMinor / 100,
    balanceAmount: (totalMinor - advanceMinor) / 100,
  };
}
