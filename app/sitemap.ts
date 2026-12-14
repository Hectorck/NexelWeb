import type { MetadataRoute } from "next";
import { getPortfolioSlugsServer } from "../lib/portfolio-db-server";
import { getPublishedBlogSlugsServer } from "../lib/blogs-db-server";
import { SITE_URL } from "../lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: SITE_URL, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/proyectos`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/servicios`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/blogs`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_URL}/pages/aboutus`, changeFrequency: "monthly", priority: 0.5 },
  ];

  let portfolioRoutes: MetadataRoute.Sitemap = [];
  try {
    const { projects, services } = await getPortfolioSlugsServer();
    portfolioRoutes = [
      ...projects.map((slug) => ({
        url: `${SITE_URL}/proyectos/${slug}`,
        changeFrequency: "monthly" as const,
        priority: 0.8,
      })),
      ...services.map((slug) => ({
        url: `${SITE_URL}/servicios/${slug}`,
        changeFrequency: "monthly" as const,
        priority: 0.8,
      })),
    ];
  } catch (error) {
    console.error("Error generando sitemap del portafolio:", error);
  }

  let blogRoutes: MetadataRoute.Sitemap = [];
  try {
    const slugs = await getPublishedBlogSlugsServer();
    blogRoutes = slugs.map((slug) => ({
      url: `${SITE_URL}/blogs/${slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    }));
  } catch (error) {
    console.error("Error generando sitemap de blogs:", error);
  }

  return [...staticRoutes, ...portfolioRoutes, ...blogRoutes];
}
