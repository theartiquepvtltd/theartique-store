import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { businessName, siteTagline, siteTitle } from "@/lib/site-config";

export const alt = siteTitle;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const logo = await readFile(join(process.cwd(), "public", "brand", "logo.png"));
  const logoSrc = `data:image/png;base64,${logo.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 72px",
          background:
            "radial-gradient(ellipse at 80% 8%, #334765 0%, #202f48 44%, #182237 100%)",
          color: "#f7f8f5",
          fontFamily: "Arial, sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            width: 520,
            height: 180,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 18,
            background: "#fff",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            alt={businessName}
            height={180}
            src={logoSrc}
            style={{ width: 520, height: 266, objectFit: "contain" }}
            width={520}
          />
        </div>
        <div style={{ display: "flex", maxWidth: 970, flexDirection: "column" }}>
          <span
            style={{
              marginBottom: 22,
              color: "#f0a36d",
              fontSize: 18,
              letterSpacing: 4,
              textTransform: "uppercase",
            }}
          >
            {siteTagline}
          </span>
          <span
            style={{
              fontSize: 76,
              fontWeight: 600,
              letterSpacing: -5,
              lineHeight: 1.05,
            }}
          >
            Good ideas deserve good engineering.
          </span>
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            borderTop: "1px solid #ffffff3a",
            paddingTop: 22,
            color: "#c8d1df",
            fontSize: 16,
            letterSpacing: 2,
          }}
        >
          <span>WEB · AI · SYSTEMS · SUPPORT</span>
          <span>{businessName.toUpperCase()}</span>
        </div>
      </div>
    ),
    size,
  );
}
