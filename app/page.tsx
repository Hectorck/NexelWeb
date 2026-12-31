import type { Metadata } from "next";
import HomePage from "@/app/components/HomePage";
import { SITE_URL } from "@/lib/site";
import { getProyectosServer } from "@/lib/portfolio-db-server";
import { getPublishedBlogsServer } from "@/lib/blogs-db-server";
import type { Project } from "@/lib/portfolio-types";
import type { Blog } from "@/lib/blog-types";

// Re-genera la home cada hora para reflejar proyectos destacados nuevos
export const revalidate = 3600;

export const metadata: Metadata = {
  title: {
    absolute: "Nexel | Visualiza tu tienda antes de crearla - Tiendas virtuales en Ecuador",
  },
  description:
    "Desarrollamos tiendas virtuales personalizadas para negocios que quieren crecer en internet. Diseño profesional, tecnología moderna y funcionalidades adaptadas a cada negocio.",
  keywords:
    "tienda virtual Ecuador, desarrollo ecommerce, tienda online personalizada, Nexel, desarrollo web Ecuador",
  alternates: { canonical: SITE_URL },
  openGraph: {
    title: "Nexel | Visualiza tu tienda antes de crearla",
    description:
      "Desarrollamos tiendas virtuales personalizadas para negocios que quieren crecer en internet.",
    url: SITE_URL,
    type: "website",
    locale: "es_EC",
    siteName: "Nexel",
    images: [{ url: `${SITE_URL}/img/nl.png`, width: 512, height: 512, alt: "Nexel" }],
  },
  twitter: {
    card: "summary",
    title: "Nexel | Visualiza tu tienda antes de crearla",
    description:
      "Tiendas virtuales personalizadas para negocios de Ecuador.",
    images: [`${SITE_URL}/img/nl.png`],
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "Nexel",
      url: SITE_URL,
      logo: `${SITE_URL}/img/nl.png`,
      description:
        "Agencia de desarrollo web enfocada en tiendas virtuales personalizadas para negocios de Ecuador.",
      address: {
        "@type": "PostalAddress",
        addressCountry: "EC",
      },
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "Nexel",
      publisher: { "@id": `${SITE_URL}/#organization` },
      inLanguage: "es-EC",
    },
    {
      "@type": "Service",
      "@id": `${SITE_URL}/#service`,
      name: "Desarrollo de tiendas virtuales personalizadas",
      serviceType: "Desarrollo de ecommerce",
      provider: { "@id": `${SITE_URL}/#organization` },
      areaServed: { "@type": "Country", name: "Ecuador" },
      description:
        "Desarrollamos tiendas virtuales personalizadas para negocios que quieren crecer en internet: diseño profesional, panel administrativo, SEO y tecnología moderna.",
    },
    {
      "@type": "FAQPage",
      "@id": `${SITE_URL}/#faq`,
      mainEntity: [
        {
          "@type": "Question",
          name: "¿Cuánto cuesta desarrollar una tienda virtual?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "El costo depende de la complejidad del proyecto, las funcionalidades requeridas y el nivel de personalización. Cada tienda es única, por lo que ofrecemos propuestas personalizadas según las necesidades de tu negocio.",
          },
        },
        {
          "@type": "Question",
          name: "¿Cuánto tiempo tarda el desarrollo?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "El tiempo de desarrollo varía según el alcance del proyecto. En promedio, una tienda virtual se entrega en 5-7 días hábiles, con comunicación constante durante todo el proceso.",
          },
        },
        {
          "@type": "Question",
          name: "¿Puedo administrar mi tienda después de publicarla?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Sí. Una vez entregada, la tienda queda totalmente bajo tu control. Te enseñamos cómo subir productos, cambiar precios, revisar pedidos y gestionar el contenido desde tu panel administrativo.",
          },
        },
        {
          "@type": "Question",
          name: "¿Puedo integrar pagos y WhatsApp?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Sí. Podemos integrar pasarelas de pagos como PayPal, y también incorporar WhatsApp como canal de comunicación y ventas directa según las necesidades de tu negocio.",
          },
        },
        {
          "@type": "Question",
          name: "¿Las tiendas están optimizadas para Google?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Sí. Desarrollamos las tiendas con una estructura técnica optimizada para SEO, incluyendo metadatos, estructura semántica, rendimiento y herramientas de medición para mejorar la visibilidad orgánica.",
          },
        },
        {
          "@type": "Question",
          name: "¿Puedo crear una demo antes de contratar?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Sí. Ofrecemos un sistema de demos gratuitas donde puedes configurar una primera versión visual de tu futura tienda, añadir productos y personalizar el diseño antes de comenzar el desarrollo.",
          },
        },
      ],
    },
  ],
};

export default async function Home() {
  let projects: Project[] = [];
  let blogs: Blog[] = [];
  try {
    projects = await getProyectosServer();
  } catch (error) {
    console.error("Error cargando proyectos para home:", error);
  }
  try {
    blogs = await getPublishedBlogsServer();
  } catch (error) {
    console.error("Error cargando blogs para home:", error);
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <HomePage projects={projects} blogs={blogs} />
    </>
  );
}
