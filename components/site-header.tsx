import Image from "next/image";
import Link from "next/link";
import { io } from "next/cache";
import { Menu, ShoppingBag, UserRound } from "lucide-react";
import { auth, signOut } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { HeaderExploreLink } from "@/components/header-explore-link";
import { displayFirstName } from "@/lib/display-name";
import { brandLogoPath, businessName } from "@/lib/site-config";

export async function SiteHeader() {
  await io();
  const session = await auth();
  const cart = session?.user?.id
    ? await prisma.cart.findUnique({
        where: { userId: session.user.id },
        select: { items: { select: { quantity: true } } },
      })
    : null;
  const cartCount =
    cart?.items.reduce((count, item) => count + item.quantity, 0) ?? 0;

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link aria-label={`${businessName} home`} className="brand" href="/">
          <Image
            alt={businessName}
            className="brand-logo"
            height={354}
            priority
            src={brandLogoPath}
            width={692}
          />
        </Link>
        <nav aria-label="Main navigation" className="main-nav">
          <Link href="/services">Services</Link>
          <Link href="/#approach">Our approach</Link>
          <Link href="/contact">Get in touch</Link>
        </nav>
        <div className="header-actions">
          {session?.user ? (
            <>
              <Link aria-label="Your account" className="header-account" href="/account">
                <UserRound aria-hidden="true" size={17} />
                <span className="header-account-label">
                  {displayFirstName(session.user.name, session.user.email)}
                </span>
              </Link>
              <form action={async () => {
                "use server";
                await signOut({ redirectTo: "/" });
              }}>
                <Button className="header-logout desktop-signout" type="submit" variant="ghost">
                  Sign out
                </Button>
              </form>
            </>
          ) : (
            <>
              <Link aria-label="Log in to your account" className="header-account" href="/login">
                <UserRound aria-hidden="true" size={17} />
                <span className="header-account-label">Log in</span>
              </Link>
            </>
          )}
          <HeaderExploreLink />
          <Link
            aria-label={`Cart, ${cartCount} items`}
            className="cart-link"
            href={session?.user ? "/cart" : "/login?callbackUrl=%2Fcart"}
          >
            <ShoppingBag aria-hidden="true" size={20} />
            <span className="cart-label">Cart</span>
            <span aria-hidden="true" className="cart-count">{cartCount}</span>
          </Link>
        </div>
        <details className="mobile-menu">
          <summary aria-label="Toggle navigation menu">
            <Menu aria-hidden="true" size={20} />
          </summary>
          <nav aria-label="Mobile navigation" className="mobile-menu-panel">
            <Link href="/services">Services</Link>
            <Link href="/#approach">Our approach</Link>
            <Link href="/contact">Get in touch</Link>
            {session?.user ? (
              <>
                <Link href="/account">Orders & account</Link>
                <form action={async () => {
                  "use server";
                  await signOut({ redirectTo: "/" });
                }}>
                  <button type="submit">Sign out</button>
                </form>
              </>
            ) : (
              <Link href="/register">Create an account</Link>
            )}
          </nav>
        </details>
      </div>
    </header>
  );
}

export function SiteHeaderFallback() {
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link aria-label={`${businessName} home`} className="brand" href="/">
          <Image
            alt={businessName}
            className="brand-logo"
            height={354}
            src={brandLogoPath}
            width={692}
          />
        </Link>
        <nav aria-label="Main navigation" className="main-nav">
          <Link href="/services">Services</Link>
          <Link href="/#approach">Our approach</Link>
          <Link href="/contact">Get in touch</Link>
        </nav>
        <div className="header-actions">
          <Link aria-label="Log in to your account" className="header-account" href="/login">
            <UserRound aria-hidden="true" size={17} />
            <span className="header-account-label">Log in</span>
          </Link>
          <HeaderExploreLink />
          <Link aria-label="Cart, 0 items" className="cart-link" href="/login?callbackUrl=%2Fcart">
            <ShoppingBag aria-hidden="true" size={20} />
            <span className="cart-label">Cart</span>
            <span aria-hidden="true" className="cart-count">0</span>
          </Link>
        </div>
        <details className="mobile-menu">
          <summary aria-label="Toggle navigation menu">
            <Menu aria-hidden="true" size={20} />
          </summary>
          <nav aria-label="Mobile navigation" className="mobile-menu-panel">
            <Link href="/services">Services</Link>
            <Link href="/#approach">Our approach</Link>
            <Link href="/contact">Get in touch</Link>
            <Link href="/register">Create an account</Link>
          </nav>
        </details>
      </div>
    </header>
  );
}
