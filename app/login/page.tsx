import { Suspense } from "react";
import type { Metadata } from "next";
import { LoginForm } from "@/components/login-form";

export const metadata: Metadata = {
  title: "Sign In",
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

type LoginPageProps = {
  searchParams: Promise<{
    callbackUrl?: string | string[];
    passwordReset?: string | string[];
    registered?: string | string[];
  }>;
};

export default function LoginPage({ searchParams }: LoginPageProps) {
  return (
    <Suspense fallback={<div className="auth-shell" />}>
      <LoginContent searchParams={searchParams} />
    </Suspense>
  );
}

async function LoginContent({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const requestedPath =
    typeof params.callbackUrl === "string" ? params.callbackUrl : "/account";
  let callbackUrl = "/account";
  try {
    const url = new URL(requestedPath, "http://localhost");
    if (
      url.origin === "http://localhost" &&
      requestedPath.startsWith("/") &&
      !requestedPath.startsWith("//")
    ) {
      callbackUrl = `${url.pathname}${url.search}${url.hash}`;
    }
  } catch {
    callbackUrl = "/account";
  }

  return (
    <main className="auth-shell">
      <section aria-labelledby="login-title" className="auth-card">
        <div className="auth-heading">
          <p className="eyebrow">Welcome back</p>
          <h1 id="login-title">Sign in to continue.</h1>
          <p>Your projects and order details are right where you left them.</p>
        </div>
        <LoginForm
          callbackUrl={callbackUrl}
          passwordReset={params.passwordReset === "success"}
          registered={params.registered === "1"}
        />
      </section>
    </main>
  );
}
