import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Service, ServiceTier } from "@prisma/client";
import {
  formatPrice,
  isServiceCategory,
  serviceCategories,
} from "@/lib/domain";

type ServiceWithTiers = Service & { tiers: ServiceTier[] };

export function ServiceCard({ service }: { service: ServiceWithTiers }) {
  const category = isServiceCategory(service.category)
    ? serviceCategories[service.category]
    : "IT services";
  const startingPrice = service.hasTiers
    ? Math.min(...service.tiers.map((tier) => tier.price))
    : service.basePrice;

  return (
    <article className="service-card">
      <div className="service-card-top">
        <span className="eyebrow">{category}</span>
        <span className="service-card-arrow" aria-hidden="true">
          <ArrowUpRight size={17} strokeWidth={1.7} />
        </span>
      </div>
      <div className="service-card-copy">
        <h3><Link href={`/services/${service.slug}`}>{service.name}</Link></h3>
        <p>{service.shortDescription}</p>
      </div>
      <div className="service-card-bottom">
        <span className="service-price">
          {startingPrice === null || !Number.isFinite(startingPrice)
            ? "Custom scope"
            : `From ${formatPrice(startingPrice)}`}
          {service.deliveryType === "recurring" ? <span> / month</span> : null}
        </span>
        <Link aria-label={`Explore ${service.name}`} href={`/services/${service.slug}`}>
          Explore <span aria-hidden="true">→</span>
        </Link>
      </div>
    </article>
  );
}
