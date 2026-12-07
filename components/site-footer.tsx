import Image from "next/image";
import Link from "next/link";
import {
  brandLogoPath,
  businessName,
  siteTagline,
} from "@/lib/site-config";

const currentYear = new Date().getFullYear();

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div>
          <Link
            aria-label={`${businessName} home`}
            className="brand footer-brand"
            href="/"
          >
            <Image
              alt={businessName}
              className="brand-logo"
              height={354}
              src={brandLogoPath}
              width={692}
            />
          </Link>
          <p>{siteTagline}</p>
        </div>
        <div className="footer-links">
          <div>
            <span className="footer-label">Explore</span>
            <Link href="/services">Services</Link>
            <Link href="/#approach">Our approach</Link>
            <Link href="/contact">Get in touch</Link>
          </div>
          <div>
            <span className="footer-label">Your account</span>
            <Link href="/account">Orders</Link>
            <Link href="/cart">Cart</Link>
          </div>
          <div>
            <span className="footer-label">Policies</span>
            <Link href="/privacy-policy">Privacy Policy</Link>
            <Link href="/terms-conditions">Terms &amp; Conditions</Link>
            <Link href="/refund-cancellation-policy">
              Refund &amp; Cancellation
            </Link>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {currentYear} {businessName}</span>
        <span>{siteTagline}</span>
      </div>
    </footer>
  );
}
