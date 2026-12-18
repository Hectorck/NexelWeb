import type { Metadata } from "next";
import CrearDemosClient from "./CrearDemosClient";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Crear Demos Gratis — Visualiza tu tienda virtual con Nexel",
  description:
    "Crea una demo gratuita de tu futura tienda online. Visualiza cómo podría verse tu negocio en internet sin conocimientos técnicos. Gratis y sin compromiso.",
  keywords:
    "crear tienda virtual gratis, demo tienda online, visualizar ecommerce, tienda virtual Ecuador, prueba tienda online gratis, Nexel demos",
  alternates: { canonical: `${SITE_URL}/pages/crear-demos` },
  robots: { index: true, follow: true },
  openGraph: {
    title: "Crear Demos Gratis | Nexel",
    description:
      "Visualiza tu tienda virtual antes de crearla. Crea una demo gratis en minutos sin conocimientos técnicos.",
    url: `${SITE_URL}/pages/crear-demos`,
    type: "website",
    locale: "es_EC",
    siteName: "Nexel",
    images: [{ url: `${SITE_URL}/img/nl.png`, width: 512, height: 512, alt: "Nexel" }],
  },
  twitter: {
    card: "summary",
    title: "Crear Demos Gratis | Nexel",
    description: "Visualiza tu tienda virtual antes de crearla. Gratis y sin compromiso.",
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
      name: "Crear Demos Gratis — Visualiza tu tienda virtual con Nexel",
      description:
        "Crea una demo gratuita de tu futura tienda online. Visualiza cómo podría verse tu negocio en internet sin conocimientos técnicos.",
      inLanguage: "es-EC",
      isPartOf: { "@id": `${SITE_URL}/#website` },
      about: { "@id": `${SITE_URL}/#organization` },
    },
    {
      "@type": "Service",
      "@id": `${SITE_URL}/pages/crear-demos#service`,
      name: "Demo gratuita de tienda virtual",
      serviceType: "Visualización de tienda virtual",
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
          name: "¿Crear una demo tiene algún costo?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "No, crear una demo es completamente gratis. No hay costos ocultos ni compromisos.",
          },
        },
        {
          "@type": "Question",
          name: "¿Necesito conocimientos de programación?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "No, no necesitas conocimientos técnicos. Nuestro sistema te guía paso a paso durante todo el proceso.",
          },
        },
        {
          "@type": "Question",
          name: "¿Puedo crear mi demo desde el teléfono?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Sí, puedes crear tu demo desde cualquier dispositivo: teléfono, tablet o computadora.",
          },
        },
        {
          "@type": "Question",
          name: "¿Puedo personalizar los colores y el diseño?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Sí, puedes personalizar colores, estilos y preferencias visuales para que representen tu marca.",
          },
        },
        {
          "@type": "Question",
          name: "¿Puedo compartir mi demo con otras personas?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Sí, una vez publicada obtendrás un enlace público que puedes compartir con amigos, socios o nuestro equipo.",
          },
        },
        {
          "@type": "Question",
          name: "¿La demo es una tienda virtual definitiva?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "No, la demo es una visualización previa. Para tener una tienda virtual funcional, necesitas el desarrollo profesional de Nexel.",
          },
        },
        {
          "@type": "Question",
          name: "¿Cómo puedo convertir mi demo en una tienda virtual real?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Puedes contactar a nuestro equipo y convertiremos tu demo en una tienda virtual profesional con funcionalidades completas.",
          },
        },
        {
          "@type": "Question",
          name: "¿Estoy obligado a contratar el desarrollo con Nexel?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "No, crear una demo no te obliga a contratar nada. Sin embargo, si te gusta el resultado, Nexel puede desarrollar la versión definitiva.",
          },
        },
      ],
    },
  ],
};

export default function CrearDemosPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <CrearDemosClient />
    </>
  );
}
