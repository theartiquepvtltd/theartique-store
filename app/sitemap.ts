import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { getSiteUrl } from "@/lib/site-url";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const services = await prisma.service.findMany({
    where: { active: true },
    select: { slug: true, createdAt: true },
  });

  return [
    {
      url: new URL("/", siteUrl).toString(),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: new URL("/services", siteUrl).toString(),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    ...[
      "/contact",
      "/privacy-policy",
      "/terms-conditions",
      "/refund-cancellation-policy",
    ].map((path) => ({
      url: new URL(path, siteUrl).toString(),
      changeFrequency: "yearly" as const,
      priority: 0.3,
    })),
    ...services.map((service) => ({
      url: new URL(`/services/${service.slug}`, siteUrl).toString(),
      lastModified: service.createdAt,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
