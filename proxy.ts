import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

// Only /services/<one-segment> is a service detail page.
function getServiceSlug(pathname: string): string | null {
  const match = /^\/services\/([^/]+)\/?$/.exec(pathname);
  if (!match) return null;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return "";
  }
}

const PROTECTED_PATH = /^\/(cart|checkout|account)(\/|$)/;

// With Cache Components, a service page cannot return a real 404 for an unknown
// slug: the prerendered 200 shell is sent before the page runs notFound(). Checking
// the slug here lets an unknown service return a true 404 status.
export default auth(async (request) => {
  const slug = getServiceSlug(request.nextUrl.pathname);
  if (slug !== null) {
    const service = slug
      ? await prisma.service.findFirst({
          where: { slug, active: true },
          select: { id: true },
        })
      : null;
    if (!service) {
      return NextResponse.rewrite(new URL("/_not-found", request.url), {
        status: 404,
      });
    }
  }

  if (PROTECTED_PATH.test(request.nextUrl.pathname) && !request.auth) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set(
      "callbackUrl",
      `${request.nextUrl.pathname}${request.nextUrl.search}`,
    );
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
});

export const config = {
  matcher: ["/services/:slug", "/cart/:path*", "/checkout/:path*", "/account/:path*"],
};
