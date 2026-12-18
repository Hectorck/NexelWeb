import type { Metadata } from "next";
import CrearDemosClient from "./CrearDemosClient";
import { SITE_URL } from "@/lib/site";
import { getProyectosServer } from "@/lib/portfolio-db-server";
import type { Project } from "@/lib/portfolio-types";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Crea tu tienda virtual en Ecuador | Demo gratis",
  description:
    "Crea una demo gratis de tu tienda virtual en Ecuador. Añade tus productos, personaliza el diseño y visualiza tu negocio online antes de invertir. Sin conocimientos técnicos.",
  alternates: { canonical: `${SITE_URL}/pages/crear-demos` },
  robots: { index: true, follow: true },
  openGraph: {
    title: "Crea tu tienda virtual en Ecuador | Nexel",
    description:
      "Visualiza tu futura tienda online con una demo gratis. Desarrollo de tiendas virtuales para negocios en Ecuador.",
    url: `${SITE_URL}/pages/crear-demos`,
    type: "website",
    locale: "es_EC",
    siteName: "Nexel",
    images: [{ url: `${SITE_URL}/img/nl.png`, width: 512, height: 512, alt: "Nexel" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Crea tu tienda virtual en Ecuador | Nexel",
    description: "Crea una demo gratis de tu tienda virtual. Sin conocimientos técnicos.",
    images: [`${SITE_URL}/img/nl.png`],
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": `${SITE_URL}/pages/crear-demos`,
      url: `${SITE_URL}/pages/crear-demos`,
      name: "Crea tu tienda virtual en Ecuador | Demo gratis",
      description:
        "Crea una demo gratis de tu tienda virtual en Ecuador. Añade tus productos, personaliza el diseño y visualiza tu negocio online antes de invertir.",
      inLanguage: "es-EC",
      isPartOf: { "@id": `${SITE_URL}/#website` },
      about: { "@id": `${SITE_URL}/#organization` },
    },
    {
      "@type": "Service",
      "@id": `${SITE_URL}/pages/crear-demos#service`,
      name: "Creación de demo de tienda virtual",
      serviceType: "Desarrollo de tiendas virtuales y ecommerce",
      provider: { "@id": `${SITE_URL}/#organization` },
      areaServed: { "@type": "Country", name: "Ecuador" },
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
        description: "Demo gratuita de tienda virtual, sin compromiso.",
      },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Inicio",
          item: SITE_URL,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Crear Demos",
          item: `${SITE_URL}/pages/crear-demos`,
        },
      ],
    },
    {
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "¿Cuánto cuesta crear una tienda virtual en Ecuador?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Crear la demo es completamente gratis. El costo del desarrollo de la tienda virtual definitiva depende del alcance del proyecto y se define en una propuesta personalizada según las funcionalidades que necesite tu negocio.",
          },
        },
        {
          "@type": "Question",
          name: "¿Puedo crear una demo antes de contratar el desarrollo?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Sí, ese es justamente el objetivo del sistema de demos: visualizar cómo podría verse tu tienda virtual antes de invertir en el desarrollo. La demo no te obliga a contratar nada.",
          },
        },
        {
          "@type": "Question",
          name: "¿Necesito conocimientos de programación para crear mi demo?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "No. El sistema de demos te guía paso a paso y no requiere ningún conocimiento técnico. Solo necesitas información básica de tu negocio, fotos de tus productos y unos minutos para empezar.",
          },
        },
        {
          "@type": "Question",
          name: "¿La demo sirve para vender productos de verdad?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "No, la demo es una visualización previa de tu futura tienda. Para vender con carrito de compras, pasarela de pagos y gestión de pedidos necesitas el desarrollo profesional de Nexel.",
          },
        },
        {
          "@type": "Question",
          name: "¿Puedo personalizar los colores y el diseño de mi tienda?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Sí, puedes personalizar colores, estilos y preferencias visuales para que la demo represente la identidad de tu marca.",
          },
        },
        {
          "@type": "Question",
          name: "¿Cómo convierto mi demo en una tienda virtual real?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Contáctanos por WhatsApp o con el formulario de contacto. Analizamos tu demo y te presentamos una propuesta para convertirla en una tienda virtual profesional con todas las funcionalidades.",
          },
        },
        {
          "@type": "Question",
          name: "¿En cuánto tiempo puedo tener mi tienda virtual funcionando?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "La demo la tienes en minutos. El tiempo del desarrollo definitivo depende del alcance del proyecto y se acuerda en la propuesta. Conoce nuestros servicios de desarrollo web para más detalles.",
          },
        },
        {
          "@type": "Question",
          name: "¿La tienda virtual estará optimizada para Google?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Sí. Las tiendas que desarrollamos en Nexel se construyen con estructura SEO técnica, contenido optimizado y herramientas de medición para mejorar tu visibilidad en buscadores.",
          },
        },
      ],
    },
  ],
};

export default async function CrearDemosPage() {
  let projects: Project[] = [];
  try {
    projects = await getProyectosServer();
  } catch {
    projects = [];
  }

  const featuredProjects = projects
    .filter((p) => p.coverImage)
    .sort((a, b) => Number(b.featured) - Number(a.featured))
    .slice(0, 4);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <CrearDemosClient projects={featuredProjects} />
    </>
  );
}
