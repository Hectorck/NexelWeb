// URL pública del sitio — usada para metadata, sitemap y JSON-LD.
// Configura NEXT_PUBLIC_SITE_URL con tu dominio en producción
// (ej. https://nexel.com.ec). En Vercel también se usa VERCEL_URL.
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");
