import type { Metadata } from "next";
import Link from "next/link";
import { ForgotPasswordForm } from "@/components/forgot-password-form";

export const metadata: Metadata = {
  title: "Forgot Password",
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

export default function ForgotPasswordPage() {
  return (
    <main className="auth-shell">
      <section aria-labelledby="forgot-password-title" className="auth-card">
        <div className="auth-heading">
          <p className="eyebrow">Account recovery</p>
          <h1 id="forgot-password-title">Reset your password.</h1>
          <p>
            Enter your account email. If it matches an account, a one-hour
            reset link will be generated and written to the server logs.
          </p>
        </div>
        <ForgotPasswordForm />
        <p className="form-footnote">
          <Link href="/login">Back to sign in</Link>
        </p>
      </section>
    </main>
  );
}
