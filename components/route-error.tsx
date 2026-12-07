"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export function RouteError({
  error,
  reset,
  title = "Something went wrong.",
}: {
  error: Error & { digest?: string };
  reset: () => void;
  title?: string;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="page-shell">
      <section aria-labelledby="route-error-title" className="empty-state">
        <p className="eyebrow">Unexpected error</p>
        <h2 id="route-error-title">{title}</h2>
        <p>We couldn’t load this page. You can try again or return to services.</p>
        <div className="error-actions">
          <Button className="button-dark" onClick={reset} type="button">
            Try again
          </Button>
          <Link className="button-link button-dark" href="/services">
            Explore services
          </Link>
        </div>
      </section>
    </main>
  );
}
