import type { Metadata } from "next";
import { RegisterForm } from "@/components/register-form";

export const metadata: Metadata = {
  title: "Create Account",
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

export default function RegisterPage() {
  return (
    <main className="auth-shell">
      <section aria-labelledby="register-title" className="auth-card">
        <div className="auth-heading">
          <p className="eyebrow">Get started</p>
          <h1 id="register-title">Make room for what’s next.</h1>
          <p>Create an account to save services and manage your orders.</p>
        </div>
        <RegisterForm />
      </section>
    </main>
  );
}
