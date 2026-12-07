import Link from "next/link";

export default function ServiceNotFound() {
  return (
    <main className="page-shell">
      <section aria-labelledby="service-not-found-title" className="empty-state">
        <p className="eyebrow">Service unavailable</p>
        <h2 id="service-not-found-title">We couldn’t find that service.</h2>
        <p>It may have moved or is no longer available.</p>
        <Link className="button-link button-dark" href="/services">
          Browse available services
        </Link>
      </section>
    </main>
  );
}
