"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

// On the cart the header button is redundant, so the cart page offers a quieter
// "Continue browsing" link in its place.
export function HeaderExploreLink() {
  return (
    <Suspense fallback={<ExploreButton />}>
      <ExploreLinkForPath />
    </Suspense>
  );
}

function ExploreLinkForPath() {
  const pathname = usePathname();
  if (pathname === "/cart") return null;
  return <ExploreButton />;
}

function ExploreButton() {
  return (
    <Link className="header-cta" href="/services">
      Explore services <span aria-hidden="true">↗</span>
    </Link>
  );
}
