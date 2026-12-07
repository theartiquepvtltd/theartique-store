import { cacheLife } from "next/cache";
import { prisma } from "@/lib/prisma";

export async function getActiveServices() {
  "use cache";
  cacheLife("hours");

  return prisma.service.findMany({
    where: { active: true },
    include: { tiers: { orderBy: { sortOrder: "asc" } } },
    orderBy: { createdAt: "asc" },
  });
}

export async function getActiveServiceBySlug(slug: string) {
  "use cache";
  cacheLife("hours");

  return prisma.service.findFirst({
    where: { slug, active: true },
    include: { tiers: { orderBy: { sortOrder: "asc" } } },
  });
}
