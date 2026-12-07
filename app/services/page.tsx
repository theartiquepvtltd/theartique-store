import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { ServiceCard } from "@/components/service-card";
import { getActiveServices } from "@/lib/service-data";
import { isServiceCategory, serviceCategories } from "@/lib/domain";
import {
  businessName,
  servicesDescription,
  siteTitle,
} from "@/lib/site-config";

export const metadata: Metadata = {
  title: "IT Services",
  description: servicesDescription,
  alternates: { canonical: "/services" },
  openGraph: {
    title: `IT Services | ${businessName}`,
    description: servicesDescription,
    url: "/services",
    type: "website",
    siteName: businessName,
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: siteTitle,
      },
    ],
  },
};

type ServicesPageProps = {
  searchParams: Promise<{ category?: string | string[] }>;
};

export default function ServicesPage({ searchParams }: ServicesPageProps) {
  return (
    <Suspense fallback={<div className="page-shell" />}>
      <ServiceListing searchParams={searchParams} />
    </Suspense>
  );
}

async function ServiceListing({ searchParams }: ServicesPageProps) {
  const [{ category }, services] = await Promise.all([
    searchParams,
    getActiveServices(),
  ]);
  const selectedCategory =
    typeof category === "string" && isServiceCategory(category)
      ? category
      : null;
  const visibleServices = selectedCategory
    ? services.filter((service) => service.category === selectedCategory)
    : services;

  return (
    <main className="page-shell">
      <div className="page-intro">
        <p className="eyebrow">{selectedCategory ? serviceCategories[selectedCategory] : "Our services"}</p>
        <h1>{selectedCategory ? `Expertise in ${serviceCategories[selectedCategory].toLowerCase()}.` : "A capable team for what comes next."}</h1>
        <p>
          Focused engagements, clear deliverables, and engineering that fits
          your business — without the overhead of a traditional agency.
        </p>
      </div>
      <div className="service-listing-grid">
        {visibleServices.map((service) => (
          <ServiceCard key={service.id} service={service} />
        ))}
      </div>
      {visibleServices.length === 0 ? (
        <div className="empty-state">
          <h2>No services in this category yet.</h2>
          <p>Browse all available services to find the right fit.</p>
          <Link className="button-link button-dark" href="/services">View all services <span aria-hidden="true">→</span></Link>
        </div>
      ) : null}
    </main>
  );
}
