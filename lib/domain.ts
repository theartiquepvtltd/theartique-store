export const serviceCategories = {
  web_dev: "Web development",
  ai_automation: "AI & automation",
  trading_systems: "Trading systems",
  api_integration: "API integration",
  maintenance: "Maintenance",
} as const;

export type ServiceCategory = keyof typeof serviceCategories;

export const deliveryTypes = ["one_time", "recurring"] as const;
export type DeliveryType = (typeof deliveryTypes)[number];

export const billingPeriods = ["one_time", "monthly"] as const;
export type BillingPeriod = (typeof billingPeriods)[number];

export const orderStatuses = [
  "pending_payment",
  "in_progress",
  "completed",
  "cancelled",
] as const;
export type OrderStatus = (typeof orderStatuses)[number];

export function isServiceCategory(value: string): value is ServiceCategory {
  return Object.hasOwn(serviceCategories, value);
}

export function isDeliveryType(value: string): value is DeliveryType {
  return deliveryTypes.some((type) => type === value);
}

export function isBillingPeriod(value: string): value is BillingPeriod {
  return billingPeriods.some((period) => period === value);
}

export function isOrderStatus(value: string): value is OrderStatus {
  return orderStatuses.some((status) => status === value);
}

export function parseStringList(value: string): string[] {
  const parsed: unknown = JSON.parse(value);
  if (!Array.isArray(parsed) || !parsed.every((item) => typeof item === "string")) {
    throw new Error("Stored service list must be a JSON string array.");
  }
  return parsed;
}

// All customer-facing dates are shown in IST so the day does not shift with
// the server's hosting timezone.
const DISPLAY_TIME_ZONE = "Asia/Kolkata";

export function formatDateIST(date: Date): string {
  const formatted = new Intl.DateTimeFormat("en-US", {
    timeZone: DISPLAY_TIME_ZONE,
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
  return `${formatted} (IST)`;
}

export function formatPrice(price: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);
}
