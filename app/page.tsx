import type { Metadata } from "next";
import HomePage from "@/app/components/HomePage";
import { SITE_URL } from "@/lib/site";
import { getProyectosServer } from "@/lib/portfolio-db-server";
import type { Project } from "@/lib/portfolio-types";

// Re-genera la home cada hora para reflejar proyectos destacados nuevos
export const revalidate = 3600;

export const metadata: Metadata = {
  title: {
    absolute: "Nexel | Tiendas virtuales, marketplaces y desarrollo web en Ecuador",
  },
  description:
    "Nexel crea tiendas online, marketplaces, landing pages y sistemas web personalizados para emprendedores y empresas en Ecuador. Diseño moderno, administración fácil y soporte cercano.",
  keywords:
    "tienda virtual Ecuador, crear tienda online, marketplace, landing page, desarrollo web Ecuador, diseño web, Nexel",
  alternates: { canonical: SITE_URL },
  openGraph: {
    title: "Nexel | Tu negocio al siguiente nivel",
    description:
      "Creamos tiendas virtuales, marketplaces y sitios web personalizados para negocios de Ecuador.",
    url: SITE_URL,
    type: "website",
    locale: "es_EC",
    siteName: "Nexel",
    images: [{ url: `${SITE_URL}/img/nl.png`, width: 512, height: 512, alt: "Nexel" }],
  },
  twitter: {
    card: "summary",
    title: "Nexel | Tu negocio al siguiente nivel",
    description:
      "Tiendas virtuales, marketplaces y desarrollo web personalizado para Ecuador.",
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
        "Agencia de desarrollo web enfocada en tiendas virtuales, marketplaces y landing pages para negocios de Ecuador.",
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
      "@type": "FAQPage",
      "@id": `${SITE_URL}/#faq`,
      mainEntity: [
        {
          "@type": "Question",
          name: "¿Lo que desarrollan tiene algún límite?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "No, lo que creamos no tiene límite. Desarrollamos la tienda virtual que usted desea, completamente personalizada a sus ideas, estilo y objetivos de venta.",
          },
        },
        {
          "@type": "Question",
          name: "¿Cuánto tiempo tarda en entregarse una tienda virtual?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "El tiempo depende de la complejidad del proyecto. En promedio, una tienda virtual se entrega en 5-7 días hábiles, con comunicación constante durante el proceso.",
          },
        },
        {
          "@type": "Question",
          name: "¿Puedo administrar mi tienda yo mismo después?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Sí. Una vez entregada, la tienda queda totalmente bajo su control. Además, le enseñamos cómo subir productos, cambiar precios, revisar pedidos fácilmente e incluso crear blogs desde su panel de administración.",
          },
        },
        {
          "@type": "Question",
          name: "¿Ofrecen soporte técnico luego de la entrega?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Claro. Incluimos un período de soporte gratuito de una semana posterior a la entrega para asegurarnos de que todo funcione correctamente y resolver cualquier duda que tenga.",
          },
        },
        {
          "@type": "Question",
          name: "¿Puedo pedir funciones extra más adelante?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Por supuesto. Podemos añadir nuevas funciones en cualquier momento: integración con pagos, chat en vivo, análisis de ventas y mucho más.",
          },
        },
      ],
    },
  ],
};

export default async function Home() {
  let projects: Project[] = [];
  try {
    projects = await getProyectosServer();
  } catch (error) {
    console.error("Error cargando proyectos para home:", error);
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <HomePage projects={projects} />
    </>
  );
}
