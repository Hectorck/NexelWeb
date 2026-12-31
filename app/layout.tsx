import type { Metadata } from "next";
import { Geist, Geist_Mono, Audiowide, Poppins } from "next/font/google";
import ConditionalHeader from "@/app/components/ConditionalHeader";
import Footer from "@/app/components/Footer";
import { AuthProvider } from "@/lib/AuthContext";
import { SITE_URL } from "@/lib/site";
import GoogleAnalytics from "@/app/components/GoogleAnalytics";
import { WebVitals } from "@/app/components/WebVitals";
import "./globals.css";

const geist = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const audiowide = Audiowide({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-audiowide",
  display: "swap",
});

const poppins = Poppins({
  weight: ["400", "600", "700"],
  subsets: ["latin"],
  variable: "--font-poppins",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Nexelworks | Visualiza tu tienda antes de crearla - Tiendas virtuales en Ecuador",
    template: "%s | Nexelworks",
  },
  description:
    "En Nexelworks desarrollamos páginas web, tiendas virtuales y marketplaces en Ecuador. Visualiza tu tienda antes de crearla con nuestro sistema de demos personalizables.",
  keywords: "tienda virtual, e-commerce, marketplace, tienda online, desarrollo web, diseño web Ecuador, demos personalizables",
  authors: [{ name: "Nexel_ec25" }],
  openGraph: {
    siteName: "Nexelworks",
    locale: "es_EC",
    type: "website",
    images: [{ url: "/img/nl.png", width: 512, height: 512, alt: "Nexelworks" }],
  },
  twitter: { card: "summary", images: ["/img/nl.png"] },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="language" content="es" />
        <meta name="revisit-after" content="7 days" />

        {/* Preload critical resources for CLS */}
        <link rel="preload" href="/img/nl.png" as="image" />

        {/* Icon fonts */}
        <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.6.0/css/all.min.css" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/icon?family=Material+Icons" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/icon?family=Material+Icons+Round" rel="stylesheet" />

        {/* Favicon */}
        <link rel="icon" type="image/x-icon" href="/img/nl.png" />

        {/* Tema oscuro inmediato en el configurador de demos (evita flash blanco) */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var p=location.pathname;if(p.startsWith('/mi-tienda/pasos')||p==='/mi-tienda/config'){document.documentElement.classList.add('dark')}}catch(e){}`,
          }}
        />

        {/* Schema.org Structured Data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "Organization",
                  "@id": `${SITE_URL}#organization`,
                  name: "Nexelworks",
                  url: SITE_URL,
                  logo: `${SITE_URL}/img/nl.png`,
                  description: "Agencia de desarrollo web especializada en tiendas virtuales, marketplaces y soluciones digitales en Ecuador.",
                  contactPoint: {
                    "@type": "ContactPoint",
                    telephone: "+593963328168",
                    contactType: "customer service",
                    availableLanguage: ["Spanish", "English"],
                  },
                  sameAs: [
                    "https://www.facebook.com/share/1CvmMT8UeP/",
                    "https://www.instagram.com/nexel_ec25/",
                  ],
                },
                {
                  "@type": "LocalBusiness",
                  "@id": `${SITE_URL}#localbusiness`,
                  name: "Nexelworks",
                  image: `${SITE_URL}/img/nl.png`,
                  description: "Visualiza tu tienda antes de crearla - Desarrollo de tiendas virtuales, marketplaces y soluciones web en Ecuador.",
                  address: {
                    "@type": "PostalAddress",
                    addressCountry: "EC",
                    addressRegion: "Ecuador",
                  },
                  geo: {
                    "@type": "GeoCoordinates",
                    latitude: "-0.1807",
                    longitude: "-78.4678",
                  },
                  openingHours: "Mo-Fr 09:00-18:00",
                  priceRange: "$$",
                  telephone: "+593963328168",
                  email: "hola@nexelworks.com",
                },
                {
                  "@type": "Service",
                  name: "Desarrollo de Tiendas Virtuales",
                  description: "Desarrollo de tiendas virtuales personalizadas con características avanzadas de e-commerce, incluyendo carrito de compras, pasarelas de pago, gestión de inventario y diseño personalizable.",
                  provider: {
                    "@type": "Organization",
                    name: "Nexelworks",
                  },
                  areaServed: {
                    "@type": "Country",
                    name: "Ecuador",
                  },
                  offers: {
                    "@type": "Offer",
                    price: "Contactar para cotización",
                    priceCurrency: "USD",
                    availability: "https://schema.org/InStock",
                  },
                },
                {
                  "@type": "Service",
                  name: "Desarrollo de Marketplaces",
                  description: "Plataformas multi-vendedor para múltiples comerciantes con gestión de comisiones, panel de administración y sistema de pagos.",
                  provider: {
                    "@type": "Organization",
                    name: "Nexelworks",
                  },
                  areaServed: {
                    "@type": "Country",
                    name: "Ecuador",
                  },
                  offers: {
                    "@type": "Offer",
                    price: "Contactar para cotización",
                    priceCurrency: "USD",
                    availability: "https://schema.org/InStock",
                  },
                },
                {
                  "@type": "Service",
                  name: "Desarrollo Web a Medida",
                  description: "Soluciones web personalizadas según las necesidades del negocio, incluyendo sitios corporativos, landing pages, aplicaciones web e integraciones.",
                  provider: {
                    "@type": "Organization",
                    name: "Nexelworks",
                  },
                  areaServed: {
                    "@type": "Country",
                    name: "Ecuador",
                  },
                  offers: {
                    "@type": "Offer",
                    price: "Contactar para cotización",
                    priceCurrency: "USD",
                    availability: "https://schema.org/InStock",
                  },
                },
                {
                  "@type": "WebSite",
                  "@id": `${SITE_URL}#website`,
                  url: SITE_URL,
                  name: "Nexelworks",
                  description: "Tiendas virtuales, marketplaces y desarrollo web en Ecuador",
                  publisher: {
                    "@type": "Organization",
                    name: "Nexelworks",
                  },
                  potentialAction: {
                    "@type": "SearchAction",
                    target: `${SITE_URL}/blogs?search={search_term_string}`,
                    "query-input": "required name=search_term_string",
                  },
                },
              ],
            }),
          }}
        />
      </head>
      <body className={`${geist.variable} ${geistMono.variable} ${audiowide.variable} ${poppins.variable}`} suppressHydrationWarning>
        <AuthProvider>
          <GoogleAnalytics />
          <WebVitals />
          <ConditionalHeader />
          {children}
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
