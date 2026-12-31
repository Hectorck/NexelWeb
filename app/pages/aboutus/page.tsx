import { SITE_URL } from "@/lib/site";
import AboutUsPage from "@/app/components/AboutUsPage";

export const metadata = {
  title: "Sobre Nosotros | Nexel",
  description: "Conoce al equipo de Nexel - expertos en desarrollo web, diseño UX/UI y estrategias digitales que transforman negocios.",
};

export default function AboutUs() {
  const organizationData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: "Nexel",
        url: SITE_URL,
        logo: {
          "@type": "ImageObject",
          url: `${SITE_URL}/img/nl.png`,
        },
        description: "Agencia de desarrollo web y soluciones digitales que ayuda a emprendedores a visualizar su tienda antes de crearla.",
        address: {
          "@type": "PostalAddress",
          addressCountry: "EC",
        },
        sameAs: [],
      },
      {
        "@type": "Person",
        "@id": `${SITE_URL}/#hector-cobena`,
        name: "Héctor Cobeña",
        jobTitle: "Founder, Tech Lead & Client Relations",
        description: "Lidera la arquitectura técnica y la atención directa con cada cliente, transformando sus ideas en tiendas virtuales modernas y optimizadas para resultados reales.",
        image: `${SITE_URL}/img/int_01.webp`,
        worksFor: {
          "@type": "Organization",
          "@id": `${SITE_URL}/#organization`,
          name: "Nexel",
        },
        url: `${SITE_URL}/aboutus`,
      },
      {
        "@type": "Person",
        "@id": `${SITE_URL}/#alexander-nieves`,
        name: "Alexander Nieves",
        jobTitle: "UI/UX Designer & Mobile Developer",
        description: "Encargado de la experiencia visual y del desarrollo de aplicaciones móviles, llevando tiendas virtuales al ecosistema móvil con interfaces estéticas e intuitivas.",
        image: `${SITE_URL}/img/iint3.webp`,
        worksFor: {
          "@type": "Organization",
          "@id": `${SITE_URL}/#organization`,
          name: "Nexel",
        },
        url: `${SITE_URL}/aboutus`,
      },
      {
        "@type": "Person",
        "@id": `${SITE_URL}/#noemi-garcia`,
        name: "Noemí García",
        jobTitle: "Content & Operations Specialist",
        description: "Encargada de la estrategia de contenidos digitales, la gestión operativa y la comunicación de nuestros servicios para conectar con nuevos clientes.",
        image: `${SITE_URL}/img/int_02.webp`,
        worksFor: {
          "@type": "Organization",
          "@id": `${SITE_URL}/#organization`,
          name: "Nexel",
        },
        url: `${SITE_URL}/aboutus`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationData) }}
      />
      <AboutUsPage />
    </>
  );
}
