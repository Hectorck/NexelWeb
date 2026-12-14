import type { MetadataRoute } from "next";
import { SITE_URL } from "../lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/admin/", "/api/", "/login", "/registro", "/mi-tienda", "/cliente"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
