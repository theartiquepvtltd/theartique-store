import { Suspense } from "react";
import { createHash } from "node:crypto";
import type { Metadata } from "next";
import Link from "next/link";
import { ResetPasswordForm } from "@/components/reset-password-form";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Reset Password",
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

export default function ResetPasswordPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  return (
    <Suspense fallback={<main className="auth-shell" />}>
      <ResetPasswordContent params={params} />
    </Suspense>
  );
}

async function ResetPasswordContent({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  if (!/^[a-f0-9]{64}$/i.test(token)) return <InvalidResetLink />;

  const tokenHash = createHash("sha256").update(token).digest("hex");
  const resetToken = await prisma.passwordResetToken.findUnique({
    where: { tokenHash },
    select: { expiresAt: true },
  });

  if (!resetToken || resetToken.expiresAt <= new Date()) {
    return <InvalidResetLink />;
  }

  return (
    <main className="auth-shell">
      <section aria-labelledby="reset-password-title" className="auth-card">
        <div className="auth-heading">
          <p className="eyebrow">Account recovery</p>
          <h1 id="reset-password-title">Choose a new password.</h1>
          <p>Your reset link expires one hour after it was requested.</p>
        </div>
        <ResetPasswordForm token={token} />
      </section>
    </main>
  );
}

function InvalidResetLink() {
  return (
    <main className="auth-shell">
      <section aria-labelledby="invalid-reset-title" className="auth-card">
        <div className="auth-heading">
          <p className="eyebrow">Account recovery</p>
          <h1 id="invalid-reset-title">This reset link has expired.</h1>
          <p>Request a new link to continue.</p>
        </div>
        <p className="form-footnote">
          <Link href="/forgot-password">Request a new reset link</Link>
        </p>
      </section>
    </main>
  );
}
