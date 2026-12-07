import Link from "next/link";

export default function NotFound() {
  return (
    <main className="page-shell">
      <section aria-labelledby="not-found-title" className="empty-state">
        <p className="eyebrow">404 · Page not found</p>
        <h2 id="not-found-title">That page isn’t here.</h2>
        <p>The address may be outdated, or the page may have moved.</p>
        <Link className="button-link button-dark" href="/services">
          Explore services
        </Link>
      </section>
    </main>
  );
}
