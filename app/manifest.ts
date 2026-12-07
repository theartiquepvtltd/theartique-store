import type { MetadataRoute } from "next";
import {
  androidChrome192Path,
  androidChrome512Path,
  brandThemeColor,
  businessName,
  siteDescription,
} from "@/lib/site-config";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: businessName,
    short_name: businessName,
    description: siteDescription,
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: brandThemeColor,
    icons: [
      {
        src: androidChrome192Path,
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: androidChrome512Path,
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
