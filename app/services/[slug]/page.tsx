import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Check, ChevronRight } from "lucide-react";
import Link from "next/link";
import { AddToCartForm } from "@/components/add-to-cart-form";
import { getActiveServiceBySlug } from "@/lib/service-data";
import {
  formatPrice,
  isServiceCategory,
  parseStringList,
  serviceCategories,
} from "@/lib/domain";
import { prisma } from "@/lib/prisma";
import { getSiteUrl } from "@/lib/site-url";
import { businessName } from "@/lib/site-config";

type ServicePageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const services = await prisma.service.findMany({
    where: { active: true },
    select: { slug: true },
  });
  return services.map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({
  params,
}: ServicePageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = await getActiveServiceBySlug(slug);
  if (!service) {
    return {
      title: "Service not found",
      robots: { index: false, follow: true },
    };
  }

  const canonicalUrl = new URL(`/services/${slug}`, getSiteUrl()).toString();
  const imageUrl = new URL("/opengraph-image", getSiteUrl()).toString();
  return {
    title: service.name,
    description: service.shortDescription,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      type: "website",
      siteName: businessName,
      title: `${service.name} | ${businessName}`,
      description: service.shortDescription,
      url: canonicalUrl,
      images: [{ url: imageUrl, width: 1200, height: 630, alt: service.name }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${service.name} | ${businessName}`,
      description: service.shortDescription,
      images: [imageUrl],
    },
  };
}

export default async function ServiceDetailPage({ params }: ServicePageProps) {
  const { slug } = await params;
  const service = await getActiveServiceBySlug(slug);
  if (!service) notFound();
  return <ServiceDetail service={service} />;
}

function ServiceDetail({
  service,
}: {
  service: NonNullable<Awaited<ReturnType<typeof getActiveServiceBySlug>>>;
}) {

  const category = isServiceCategory(service.category)
    ? serviceCategories[service.category]
    : "IT services";
  const deliverables = parseStringList(service.deliverables);

  return (
    <main className="page-shell">
      <nav aria-label="Breadcrumb" className="breadcrumbs">
        <Link href="/">Home</Link><ChevronRight aria-hidden="true" size={13} />
        <Link href="/services">Services</Link><ChevronRight aria-hidden="true" size={13} />
        <span aria-current="page">{service.name}</span>
      </nav>
      <div className="detail-layout">
        <div>
          <div className="detail-title">
            <p className="eyebrow">{category}</p>
            <h1>{service.name}</h1>
            <p>{service.longDescription}</p>
            {!service.hasTiers && service.basePrice !== null ? (
              <p className="detail-price">
                {formatPrice(service.basePrice)}
                {service.deliveryType === "recurring" ? <span> / month</span> : null}
              </p>
            ) : null}
          </div>
          <section aria-labelledby="deliverables-title" className="deliverables-panel">
            <h2 id="deliverables-title">What’s included</h2>
            <ul className="deliverables-list">
              {deliverables.map((item) => (
                <li key={item}><Check aria-hidden="true" size={15} />{item}</li>
              ))}
            </ul>
          </section>
        </div>
        <aside className="detail-sidebar">
          <h2>A clear path to delivery</h2>
          <ul>
            <li><Check aria-hidden="true" size={14} /> A focused scope before work begins</li>
            <li><Check aria-hidden="true" size={14} /> Regular progress and decision points</li>
            <li><Check aria-hidden="true" size={14} /> Documentation and a guided handoff</li>
          </ul>
          {!service.hasTiers ? (
            <div className="single-service-action">
              <AddToCartForm serviceId={service.id} />
            </div>
          ) : null}
        </aside>
      </div>

      {service.hasTiers ? (
        <section aria-labelledby="tiers-title" className="tier-section">
          <div className="tier-section-heading">
            <h2 id="tiers-title">Choose your scope</h2>
            <p>Every option includes a direct project partner and a thoughtful handoff.</p>
          </div>
          <div className="tier-grid">
            {service.tiers.map((tier) => (
              <article className="tier-card" key={tier.id}>
                <h3>{tier.name}</h3>
                <p className="tier-price">{formatPrice(tier.price)}</p>
                <p className="tier-turnaround">
                  {tier.turnaroundTime ?? "Timeline agreed during discovery"}
                </p>
                <ul>
                  {parseStringList(tier.features).map((feature) => (
                    <li key={feature}><Check aria-hidden="true" size={14} />{feature}</li>
                  ))}
                </ul>
                <AddToCartForm serviceId={service.id} tierId={tier.id} />
              </article>
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}
