import type { MetadataRoute } from "next";
import { getPortfolioSlugsServer } from "../lib/portfolio-db-server";
import { getPublishedBlogSlugsServer } from "../lib/blogs-db-server";
import { SITE_URL } from "../lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = SITE_URL.endsWith('/') ? SITE_URL : `${SITE_URL}/`;
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: baseUrl, changeFrequency: "weekly", priority: 1 },
    { url: `${baseUrl}proyectos/`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}servicios/`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}blogs/`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${baseUrl}pages/aboutus/`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${baseUrl}pages/crear-demos/`, changeFrequency: "monthly", priority: 0.8 },
  ];

  let portfolioRoutes: MetadataRoute.Sitemap = [];
  try {
    const { projects, services } = await getPortfolioSlugsServer();
    portfolioRoutes = [
      ...projects.map((slug) => ({
        url: `${baseUrl}proyectos/${slug}/`,
        changeFrequency: "monthly" as const,
        priority: 0.8,
      })),
      ...services.map((slug) => ({
        url: `${baseUrl}servicios/${slug}/`,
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
      url: `${baseUrl}blogs/${slug}/`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    }));
  } catch (error) {
    console.error("Error generando sitemap de blogs:", error);
  }

  return [...staticRoutes, ...portfolioRoutes, ...blogRoutes];
}
