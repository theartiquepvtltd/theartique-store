"use server";

import { Prisma } from "@prisma/client";
import { hash } from "bcryptjs";
import { createHash, randomBytes } from "node:crypto";
import { AuthError } from "next-auth";
import { refresh, revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z, type ZodError } from "zod";
import { signIn, signOut } from "@/auth";
import {
  computeAdvanceSplit,
  isRecurringItem,
  splitCartTotals,
  type AdvanceSplit,
  type PricedLine,
} from "@/lib/payment";
import { getSiteUrl } from "@/lib/site-url";
import {
  sendInquiryNotification,
  sendOrderNotification,
} from "@/lib/email-notifications";
import { prisma } from "@/lib/prisma";
import { checkRequestRateLimit, rateLimitMessage } from "@/lib/rate-limit";
import { requireUserId } from "@/lib/require-user";

export type FormField =
  | "name"
  | "email"
  | "password"
  | "message"
  | "phone"
  | "serviceId"
  | "tierId"
  | "quantity"
  | "itemId"
  | "companyName"
  | "billingAddress"
  | "gstin"
  | "confirmPassword";

type ProjectBriefField = "targetTimeline" | "referenceLinks" | "techRequirements";
const projectBriefFields: readonly ProjectBriefField[] = [
  "targetTimeline",
  "referenceLinks",
  "techRequirements",
];
export type FormErrors = Partial<Record<FormField, string>> &
  Partial<Record<`brief-${string}-${ProjectBriefField}`, string>>;
export type FormState = {
  errors?: FormErrors;
  error?: string;
  success?: string;
} | null;

function getFormText(formData: FormData, field: string): string {
  const value = formData.get(field);
  return typeof value === "string" ? value : "";
}

function hasFormErrors(errors: FormErrors): boolean {
  return Object.keys(errors).length > 0;
}

function isProjectBriefField(value: unknown): value is ProjectBriefField {
  return (
    typeof value === "string" &&
    projectBriefFields.includes(value as ProjectBriefField)
  );
}

function getZodFormErrors(
  error: ZodError,
  allowedFields: readonly FormField[],
): FormErrors {
  const allowed = new Set<string>(allowedFields);
  const errors: FormErrors = {};

  for (const issue of error.issues) {
    const field = issue.path[0];
    if (typeof field === "string" && allowed.has(field)) {
      errors[field as FormField] ??= issue.message;
    }
  }

  return errors;
}

const emailSchema = z
  .string()
  .trim()
  .max(254, "Email address must be 254 characters or fewer.")
  .email("Enter a valid email address.")
  .transform((email) => email.toLowerCase());

const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Enter a name between 2 and 80 characters.")
    .max(80, "Enter a name between 2 and 80 characters."),
  email: emailSchema,
  password: z
    .string()
    .min(10, "Use a password between 10 and 128 characters.")
    .max(128, "Use a password between 10 and 128 characters."),
});

const inquirySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Enter a name between 2 and 80 characters.")
    .max(80, "Enter a name between 2 and 80 characters."),
  email: emailSchema,
  phone: z
    .string()
    .trim()
    .max(30, "Enter a phone number of 30 characters or fewer.")
    .refine(
      (phone) => !phone || /^\+?[0-9\s()-]{7,20}$/.test(phone),
      "Enter a valid phone number or leave this blank.",
    ),
  message: z
    .string()
    .trim()
    .min(10, "Your message must be between 10 and 5,000 characters.")
    .max(5000, "Your message must be between 10 and 5,000 characters."),
});

const loginSchema = z.object({
  email: emailSchema,
  password: z
    .string()
    .min(1, "Enter your password.")
    .max(128, "Password must be 128 characters or fewer."),
  callbackUrl: z.string().max(2048).optional(),
});

const billingSchema = z.object({
  companyName: z.string().trim().max(120, "Company name must be 120 characters or fewer."),
  billingAddress: z
    .string()
    .trim()
    .min(5, "Enter a billing address between 5 and 500 characters.")
    .max(500, "Enter a billing address between 5 and 500 characters."),
  gstin: z
    .string()
    .trim()
    .toUpperCase()
    .refine(
      (gstin) =>
        !gstin || /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(gstin),
      "Enter a valid 15-character GSTIN or leave this blank.",
    ),
});

const projectBriefSchema = z.object({
  targetTimeline: z
    .string()
    .trim()
    .min(3, "Enter a target timeline between 3 and 120 characters.")
    .max(120, "Enter a target timeline between 3 and 120 characters."),
  referenceLinks: z
    .string()
    .trim()
    .max(2000, "Reference links must be 2,000 characters or fewer.")
    .refine((value) => {
      if (!value) return true;
      return value
        .split(/\r?\n/)
        .map((link) => link.trim())
        .filter(Boolean)
        .every((link) => {
          try {
            const url = new URL(link);
            return (
              (url.protocol === "https:" || url.protocol === "http:") &&
              url.hostname.length > 0
            );
          } catch {
            return false;
          }
        });
    }, "Enter one valid http or https link per line."),
  techRequirements: z
    .string()
    .trim()
    .max(2000, "Technical requirements must be 2,000 characters or fewer."),
});

function addOneCalendarMonth(date: Date): Date {
  const nextDate = new Date(date);
  const originalDay = nextDate.getUTCDate();
  nextDate.setUTCDate(1);
  nextDate.setUTCMonth(nextDate.getUTCMonth() + 1);
  const finalDayOfMonth = new Date(
    Date.UTC(
      nextDate.getUTCFullYear(),
      nextDate.getUTCMonth() + 1,
      0,
    ),
  ).getUTCDate();
  nextDate.setUTCDate(Math.min(originalDay, finalDayOfMonth));
  return nextDate;
}

export async function registerAction(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const rateLimit = await checkRequestRateLimit(
    "register",
    5,
    60 * 60 * 1000,
  );
  if (!rateLimit.allowed) return { error: rateLimitMessage(rateLimit.retryAfterMs) };

  const parsed = registerSchema.safeParse({
    name: getFormText(formData, "name"),
    email: getFormText(formData, "email"),
    password: getFormText(formData, "password"),
  });
  if (!parsed.success) {
    return {
      errors: getZodFormErrors(parsed.error, ["name", "email", "password"]),
    };
  }
  const { name, email, password } = parsed.data;

  try {
    await prisma.user.create({
      data: {
        name,
        email,
        passwordHash: await hash(password, 12),
        cart: { create: {} },
      },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return { errors: { email: "An account with that email already exists." } };
    }
    throw error;
  }

  redirect("/login?registered=1");
}

export async function submitInquiryAction(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const rateLimit = await checkRequestRateLimit(
    "contact",
    5,
    60 * 60 * 1000,
  );
  if (!rateLimit.allowed) return { error: rateLimitMessage(rateLimit.retryAfterMs) };

  const parsed = inquirySchema.safeParse({
    name: getFormText(formData, "name"),
    email: getFormText(formData, "email"),
    phone: getFormText(formData, "phone"),
    message: getFormText(formData, "message"),
  });
  if (!parsed.success) {
    return {
      errors: getZodFormErrors(parsed.error, ["name", "email", "phone", "message"]),
    };
  }
  const { name, email, phone, message } = parsed.data;

  await prisma.inquiry.create({
    data: { name, email, phone: phone || null, message },
  });
  await sendInquiryNotification({ name, email, phone: phone || null, message });
  return { success: "Thanks for reaching out. Your message has been received." };
}

function safeRedirectPath(value: string): string {
  if (!value.startsWith("/") || value.startsWith("//")) return "/account";
  try {
    const url = new URL(value, "http://localhost");
    return url.origin === "http://localhost"
      ? `${url.pathname}${url.search}${url.hash}`
      : "/account";
  } catch {
    return "/account";
  }
}

export async function loginAction(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const rateLimit = await checkRequestRateLimit(
    "login-form",
    10,
    15 * 60 * 1000,
  );
  if (!rateLimit.allowed) return { error: rateLimitMessage(rateLimit.retryAfterMs) };

  const parsed = loginSchema.safeParse({
    email: getFormText(formData, "email"),
    password: getFormText(formData, "password"),
    callbackUrl: getFormText(formData, "callbackUrl"),
  });
  if (!parsed.success) {
    const errors = getZodFormErrors(parsed.error, ["email", "password"]);
    return {
      ...(hasFormErrors(errors)
        ? { errors }
        : { error: "Invalid sign-in request." }),
    };
  }
  const { email, password } = parsed.data;

  const redirectTo = safeRedirectPath(
    parsed.data.callbackUrl || "/account",
  );

  try {
    await signIn("credentials", { email, password, redirectTo });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "That email and password combination was not found." };
    }
    throw error;
  }
  return null;
}

export async function requestPasswordResetAction(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const rateLimit = await checkRequestRateLimit(
    "password-reset-request",
    5,
    60 * 60 * 1000,
  );
  if (!rateLimit.allowed) return { error: rateLimitMessage(rateLimit.retryAfterMs) };

  const parsed = z.object({ email: emailSchema }).safeParse({
    email: getFormText(formData, "email"),
  });
  if (!parsed.success) {
    return { errors: getZodFormErrors(parsed.error, ["email"]) };
  }

  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email },
    select: { id: true },
  });

  if (user) {
    const token = randomBytes(32).toString("hex");
    const tokenHash = createHash("sha256").update(token).digest("hex");
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

    await prisma.passwordResetToken.deleteMany({ where: { userId: user.id } });
    await prisma.passwordResetToken.create({
      data: { userId: user.id, tokenHash, expiresAt },
    });

    const requestOrigin = (await headers()).get("origin");
    const resetUrl = new URL(
      `/reset-password/${token}`,
      getSiteUrl(requestOrigin),
    );
    // TODO: send this link by email once password-reset email delivery is enabled.
    console.info(`[password-reset] Temporary reset link: ${resetUrl.toString()}`);
  }

  return {
    success:
      "If an account exists for that email, a password reset link has been generated.",
  };
}

export async function resetPasswordAction(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const rateLimit = await checkRequestRateLimit(
    "password-reset",
    10,
    15 * 60 * 1000,
  );
  if (!rateLimit.allowed) return { error: rateLimitMessage(rateLimit.retryAfterMs) };

  const resetSchema = z
    .object({
      token: z.string().regex(/^[a-f0-9]{64}$/i, "This reset link is invalid or expired."),
      password: z
        .string()
        .min(10, "Use a password between 10 and 128 characters.")
        .max(128, "Use a password between 10 and 128 characters."),
      confirmPassword: z.string(),
    })
    .refine((data) => data.password === data.confirmPassword, {
      path: ["confirmPassword"],
      message: "Passwords do not match.",
    });
  const parsed = resetSchema.safeParse({
    token: getFormText(formData, "token"),
    password: getFormText(formData, "password"),
    confirmPassword: getFormText(formData, "confirmPassword"),
  });
  if (!parsed.success) {
    return {
      errors: getZodFormErrors(parsed.error, ["password", "confirmPassword"]),
      ...(parsed.error.issues.some((issue) => issue.path[0] === "token")
        ? { error: "This reset link is invalid or expired." }
        : {}),
    };
  }

  const tokenHash = createHash("sha256").update(parsed.data.token).digest("hex");
  const resetToken = await prisma.passwordResetToken.findUnique({
    where: { tokenHash },
  });
  if (!resetToken || resetToken.expiresAt <= new Date()) {
    return { error: "This reset link is invalid or expired." };
  }

  const passwordHash = await hash(parsed.data.password, 12);
  const used = await prisma.$transaction(async (transaction) => {
    const deleted = await transaction.passwordResetToken.deleteMany({
      where: {
        id: resetToken.id,
        tokenHash,
        expiresAt: { gt: new Date() },
      },
    });
    if (deleted.count !== 1) return false;

    await transaction.user.update({
      where: { id: resetToken.userId },
      data: { passwordHash },
    });
    return true;
  });
  if (!used) return { error: "This reset link is invalid or expired." };

  revalidatePath("/login");
  redirect("/login?passwordReset=success");
}

export async function logoutAction(): Promise<void> {
  await signOut({ redirectTo: "/" });
}

export async function addToCartAction(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const userId = await requireUserId();
  const parsed = z
    .object({
      serviceId: z.string().min(1, "Choose a valid service.").max(64, "Choose a valid service."),
      tierId: z.string().max(64, "Choose a valid service tier.").optional(),
    })
    .safeParse({
      serviceId: getFormText(formData, "serviceId"),
      tierId: getFormText(formData, "tierId") || undefined,
    });
  if (!parsed.success) {
    return {
      errors: getZodFormErrors(parsed.error, ["serviceId", "tierId"]),
    };
  }
  const { serviceId, tierId: submittedTierId } = parsed.data;
  const tierId = submittedTierId || null;

  const service = await prisma.service.findFirst({
    where: { id: serviceId, active: true },
    include: { tiers: true },
  });

  if (!service) {
    return { errors: { serviceId: "This service is no longer available." } };
  }
  if (service.hasTiers) {
    if (!tierId || !service.tiers.some((tier) => tier.id === tierId)) {
      return { errors: { tierId: "Choose an available service tier." } };
    }
  } else if (tierId) {
    return { errors: { tierId: "This service does not use a tier." } };
  } else if (service.basePrice === null) {
    return { errors: { serviceId: "This service does not have a valid price." } };
  }

  const added = await prisma.$transaction(async (transaction) => {
    const cart = await transaction.cart.upsert({
      where: { userId },
      update: {},
      create: { userId },
    });
    const existing = await transaction.cartItem.findFirst({
      where: { cartId: cart.id, serviceId, tierId },
    });

    if (existing) {
      // Project builds have no quantity in the UI, so a second add is refused
      // rather than silently increasing a hidden count.
      if (service.deliveryType === "one_time") return "already_added" as const;
      if (existing.quantity >= 99) return "limit_reached" as const;
      await transaction.cartItem.update({
        where: { id: existing.id },
        data: { quantity: { increment: 1 } },
      });
    } else {
      await transaction.cartItem.create({
        data: { cartId: cart.id, serviceId, tierId },
      });
    }
    return "added" as const;
  });

  if (added === "already_added") {
    return { errors: { serviceId: "This project is already in your cart." } };
  }
  if (added === "limit_reached") {
    return { errors: { quantity: "Cart quantity cannot exceed 99." } };
  }
  revalidatePath("/cart");
  refresh();
  return { success: "Added to your cart." };
}

export async function updateCartQuantityAction(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const userId = await requireUserId();
  const parsed = z
    .object({
      itemId: z.string().min(1, "This cart item is no longer available.").max(64, "This cart item is no longer available."),
      quantity: z
        .string()
        .regex(/^[0-9]+$/, "Enter a whole quantity between 1 and 99.")
        .transform(Number)
        .pipe(
          z
            .number()
            .int("Enter a whole quantity between 1 and 99.")
            .min(1, "Enter a whole quantity between 1 and 99.")
            .max(99, "Enter a whole quantity between 1 and 99."),
        ),
    })
    .safeParse({
      itemId: getFormText(formData, "itemId"),
      quantity: getFormText(formData, "quantity"),
    });
  if (!parsed.success) {
      return {
        errors: getZodFormErrors(parsed.error, ["itemId", "quantity"]),
      };
  }
  const { itemId, quantity } = parsed.data;

  const item = await prisma.cartItem.findFirst({
    where: { id: itemId, cart: { userId } },
    select: { service: { select: { deliveryType: true } } },
  });
  if (!item) {
    return { errors: { itemId: "This cart item is no longer available." } };
  }
  if (item.service.deliveryType === "one_time" && quantity !== 1) {
    return { errors: { quantity: "Project builds are scoped as a single engagement." } };
  }

  const result = await prisma.cartItem.updateMany({
    where: { id: itemId, cart: { userId } },
    data: { quantity },
  });
  if (result.count === 0) {
    return { errors: { itemId: "This cart item is no longer available." } };
  }
  revalidatePath("/cart");
  revalidatePath("/checkout");
  return { success: "Quantity updated." };
}

export async function removeCartItemAction(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const userId = await requireUserId();
  const parsed = z
    .object({
      itemId: z.string().min(1, "This cart item is no longer available.").max(64, "This cart item is no longer available."),
    })
    .safeParse({ itemId: getFormText(formData, "itemId") });
  if (!parsed.success) {
    return { errors: getZodFormErrors(parsed.error, ["itemId"]) };
  }
  const { itemId } = parsed.data;

  const result = await prisma.cartItem.deleteMany({
    where: { id: itemId, cart: { userId } },
  });
  if (result.count === 0) {
    return { errors: { itemId: "This cart item is no longer available." } };
  }
  revalidatePath("/cart");
  revalidatePath("/checkout");
  return { success: "Item removed." };
}

export async function placeOrderAction(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const userId = await requireUserId();
  const parsedBilling = billingSchema.safeParse({
    companyName: getFormText(formData, "companyName"),
    billingAddress: getFormText(formData, "billingAddress"),
    gstin: getFormText(formData, "gstin"),
  });
  if (!parsedBilling.success) {
    return {
      errors: getZodFormErrors(parsedBilling.error, [
        "companyName",
        "billingAddress",
        "gstin",
      ]),
    };
  }
  const { companyName, billingAddress, gstin } = parsedBilling.data;

  const result = await prisma.$transaction(async (transaction) => {
    const cart = await transaction.cart.findUnique({
      where: { userId },
      include: {
        user: { select: { email: true } },
        items: {
          include: { service: true, tier: true },
        },
      },
    });

    if (!cart?.items.length) return { error: "Your cart is empty." as const };

    const pricedLines: PricedLine[] = [];
    const orderItems: {
      serviceName: string;
      tierName: string | null;
      price: number;
      quantity: number;
      targetTimeline: string;
      referenceLinks: string | null;
      techRequirements: string | null;
    }[] = [];
    const briefErrors: FormErrors = {};

    for (const item of cart.items) {
      if (!item.service.active) {
        return {
          error: `${item.service.name} is no longer available. Remove it from your cart to continue.` as const,
        };
      }

      if (
        item.service.hasTiers &&
        (!item.tier || item.tier.serviceId !== item.serviceId)
      ) {
        return {
          error: `Choose a valid tier for ${item.service.name} before checking out.` as const,
        };
      }

      if (!item.service.hasTiers && item.tier) {
        return {
          error: `The selection for ${item.service.name} is no longer valid.` as const,
        };
      }

      const price = item.tier?.price ?? item.service.basePrice;
      if (price === null || !Number.isFinite(price) || price < 0) {
        return {
          error: `A valid price is not available for ${item.service.name}.` as const,
        };
      }

      const targetTimeline = getFormText(
        formData,
        `brief-${item.id}-targetTimeline`,
      ).trim();
      const referenceLinks = getFormText(
        formData,
        `brief-${item.id}-referenceLinks`,
      ).trim();
      const techRequirements = getFormText(
        formData,
        `brief-${item.id}-techRequirements`,
      );
      const parsedBrief = projectBriefSchema.safeParse({
        targetTimeline,
        referenceLinks,
        techRequirements,
      });
      if (!parsedBrief.success) {
        for (const issue of parsedBrief.error.issues) {
          const field = issue.path[0];
          if (isProjectBriefField(field)) {
            const errorField = `brief-${item.id}-${field}` as const;
            briefErrors[errorField] ??= issue.message;
          }
        }
        continue;
      }

      pricedLines.push({
        price,
        quantity: item.quantity,
        recurring: isRecurringItem(item),
      });
      orderItems.push({
        serviceName: item.service.name,
        tierName: item.tier?.name ?? null,
        price,
        quantity: item.quantity,
        ...parsedBrief.data,
        referenceLinks: parsedBrief.data.referenceLinks || null,
        techRequirements: parsedBrief.data.techRequirements || null,
      });
    }

    if (hasFormErrors(briefErrors)) return { errors: briefErrors };

    const totals = splitCartTotals(pricedLines);
    // Stored order total is the sum of every charge, kept for the existing account view.
    const total = Math.round((totals.oneTimeTotal + totals.monthlyTotal) * 100) / 100;
    const createdAt = new Date();
    // The advance and balance cover the one-time subtotal only, and are snapshotted so
    // later changes to ADVANCE_PAYMENT_PERCENT never alter what the customer agreed to.
    const split: AdvanceSplit | null = totals.hasOneTime
      ? computeAdvanceSplit(totals.oneTimeTotal)
      : null;
    const hasRecurringItems = totals.hasRecurring;

    const order = await transaction.order.create({
      data: {
        userId,
        status: "pending_payment",
        total,
        advancePercent: split?.percent ?? null,
        advanceAmount: split?.advanceAmount ?? null,
        balanceAmount: split?.balanceAmount ?? null,
        oneTimeTotal: totals.oneTimeTotal,
        monthlyTotal: totals.monthlyTotal,
        companyName: companyName || null,
        billingAddress,
        gstin: gstin || null,
        createdAt,
        nextBillingDate: hasRecurringItems
          ? addOneCalendarMonth(createdAt)
          : null,
        items: { create: orderItems },
      },
      select: { id: true },
    });
    await transaction.cartItem.deleteMany({ where: { cartId: cart.id } });

    return {
      orderId: order.id,
      customerEmail: cart.user.email,
      total,
      oneTimeTotal: totals.oneTimeTotal,
      monthlyTotal: totals.monthlyTotal,
      split,
      items: orderItems,
    };
  });

  if ("error" in result) return result;
  if ("errors" in result) return result;

  await sendOrderNotification({
    orderId: result.orderId,
    customerEmail: result.customerEmail,
    oneTimeTotal: result.oneTimeTotal,
    monthlyTotal: result.monthlyTotal,
    split: result.split,
    companyName,
    billingAddress,
    gstin: gstin || null,
    items: result.items,
  });

  revalidatePath("/account");
  revalidatePath("/cart");
  redirect("/account?ordered=1");
}
