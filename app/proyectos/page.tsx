import type { Metadata } from "next";
import ProjectsClient from "./ProjectsClient";
import { getProyectosServer } from "../../lib/portfolio-db-server";
import { SITE_URL } from "../../lib/site";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Proyectos — Tiendas online y desarrollo web en Ecuador",
  description:
    "Portafolio de proyectos desarrollados por Nexel: tiendas virtuales, marketplaces, landing pages y sitios web para negocios de Ecuador.",
  alternates: { canonical: `${SITE_URL}/proyectos` },
  openGraph: {
    title: "Proyectos | Nexel",
    description:
      "Tiendas virtuales, marketplaces y sitios web desarrollados por Nexel para negocios de Ecuador.",
    url: `${SITE_URL}/proyectos`,
    type: "website",
  },
};

export default async function ProjectsPage() {
  let projects = null;
  try {
    projects = await getProyectosServer();
  } catch (error) {
    console.error("Error cargando proyectos (SSR):", error);
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Proyectos | Nexel",
    url: `${SITE_URL}/proyectos`,
    inLanguage: "es-EC",
    mainEntity: {
      "@type": "ItemList",
      itemListElement: (projects ?? [])
        .filter((p) => p.slug)
        .map((p, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: p.name,
          url: `${SITE_URL}/proyectos/${p.slug}`,
        })),
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProjectsClient initialProjects={projects} />
    </>
  );
}
