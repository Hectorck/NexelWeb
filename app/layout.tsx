import type { Metadata } from "next";
import { Geist, Geist_Mono, Audiowide, Poppins } from "next/font/google";
import ConditionalHeader from "@/app/components/ConditionalHeader";
import Footer from "@/app/components/Footer";
import { AuthProvider } from "@/lib/AuthContext";
import { SITE_URL } from "@/lib/site";
import GoogleAnalytics from "@/app/components/GoogleAnalytics";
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
    default: "Nexelworks | Tiendas virtuales, marketplaces y desarrollo web en Ecuador",
    template: "%s | Nexelworks",
  },
  description:
    "En Nexelworks desarrollamos páginas web, tiendas virtuales y marketplaces en Ecuador. Creamos soluciones digitales para impulsar tu negocio y aumentar tus ventas.",
  keywords: "tienda virtual, e-commerce, marketplace, tienda online, desarrollo web, diseño web Ecuador",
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
      </head>
      <body className={`${geist.variable} ${geistMono.variable} ${audiowide.variable} ${poppins.variable}`} suppressHydrationWarning>
        <AuthProvider>
          <GoogleAnalytics />
          <ConditionalHeader />
          {children}
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
