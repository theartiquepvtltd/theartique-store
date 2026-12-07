import { Resend } from "resend";
import { formatPrice } from "@/lib/domain";
import type { AdvanceSplit } from "@/lib/payment";
import { businessName, supportEmail } from "@/lib/site-config";

type InquiryNotification = {
  name: string;
  email: string;
  phone: string | null;
  message: string;
};

type OrderNotification = {
  orderId: string;
  customerEmail: string;
  oneTimeTotal: number;
  monthlyTotal: number;
  split: AdvanceSplit | null;
  companyName: string | null;
  billingAddress: string;
  gstin: string | null;
  items: {
    serviceName: string;
    tierName: string | null;
    price: number;
    quantity: number;
    targetTimeline: string;
    referenceLinks: string | null;
    techRequirements: string | null;
  }[];
};

function getNotifyEmail(): string {
  return process.env.NOTIFY_EMAIL?.trim() || supportEmail;
}

async function sendNotification({
  kind,
  subject,
  replyTo,
  text,
}: {
  kind: "inquiry" | "order";
  subject: string;
  replyTo?: string;
  text: string;
}): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey || /placeholder|your_resend_api_key/i.test(apiKey)) {
    console.warn(
      `[email] Resend is not configured; skipping ${kind} notification. Set RESEND_API_KEY to enable email.`,
    );
    return;
  }

  const from = process.env.RESEND_FROM_EMAIL?.trim();
  if (!from) {
    console.warn(
      `[email] Resend is not configured; skipping ${kind} notification. Set RESEND_FROM_EMAIL to a verified sender.`,
    );
    return;
  }

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from,
      to: getNotifyEmail(),
      subject,
      text,
      ...(replyTo ? { replyTo } : {}),
    });

    if (error) {
      console.error(`[email] Failed to send ${kind} notification through Resend.`, error);
    }
  } catch (error) {
    console.error(`[email] Failed to send ${kind} notification through Resend.`, error);
  }
}

export async function sendInquiryNotification(
  inquiry: InquiryNotification,
): Promise<void> {
  await sendNotification({
    kind: "inquiry",
    subject: `New website inquiry — ${businessName}`,
    replyTo: inquiry.email,
    text: [
      `New inquiry received by ${businessName}`,
      "",
      `Name: ${inquiry.name}`,
      `Email: ${inquiry.email}`,
      `Phone: ${inquiry.phone || "Not provided"}`,
      "",
      "Message:",
      inquiry.message,
    ].join("\n"),
  });
}

export async function sendOrderNotification(
  order: OrderNotification,
): Promise<void> {
  const itemSummaries = order.items.flatMap((item, index) => [
    `Item ${index + 1}: ${item.serviceName}${item.tierName ? ` — ${item.tierName}` : ""}`,
    `Unit price: ${formatPrice(item.price)}`,
    `Quantity: ${item.quantity}`,
    `Line total: ${formatPrice(item.price * item.quantity)}`,
    `Target timeline: ${item.targetTimeline}`,
    `Reference links: ${item.referenceLinks || "Not provided"}`,
    `Technical requirements: ${item.techRequirements || "Not provided"}`,
  ]);

  await sendNotification({
    kind: "order",
    subject: `New order ${order.orderId} — ${businessName}`,
    replyTo: order.customerEmail,
    text: [
      `New order received by ${businessName}`,
      "",
      `Order ID: ${order.orderId}`,
      `Customer email: ${order.customerEmail}`,
      `One-time total: ${formatPrice(order.oneTimeTotal)}`,
      `Monthly recurring total (billed each month): ${formatPrice(order.monthlyTotal)}`,
      ...(order.split
        ? [
            `Advance to begin (${order.split.percent}%): ${formatPrice(order.split.advanceAmount)}`,
            `Balance before final delivery: ${formatPrice(order.split.balanceAmount)}`,
          ]
        : []),
      "",
      "Billing details:",
      `Company: ${order.companyName || "Not provided"}`,
      `Billing address: ${order.billingAddress}`,
      `GSTIN: ${order.gstin || "Not provided"}`,
      "",
      "Services and project brief:",
      ...itemSummaries,
    ].join("\n"),
  });
}
