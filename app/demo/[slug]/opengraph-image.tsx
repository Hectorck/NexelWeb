import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { adminDb } from "@/lib/firebaseAdmin";
import { obtenerTiendaPorSlugAdmin } from "@/lib/demo.server";

export const alt = "Demo de tienda creada con Nexel";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const revalidate = 3600;

// Descarga una imagen remota y la devuelve como data URI.
// Devuelve null si falla o es demasiado pesada — la imagen OG nunca debe romperse por una foto.
async function imagenADataUri(url: string, maxBytes = 400_000): Promise<string | null> {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(6000) });
    if (!res.ok) return null;
    const tipo = res.headers.get("content-type") || "";
    if (!tipo.startsWith("image/")) return null;
    const buf = await res.arrayBuffer();
    if (buf.byteLength === 0 || buf.byteLength > maxBytes) return null;
    const base64 = Buffer.from(buf).toString("base64");
    return `data:${tipo};base64,${base64}`;
  } catch {
    return null;
  }
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let tienda: any = null;
  let productoImgs: string[] = [];

  try {
    tienda = await obtenerTiendaPorSlugAdmin(slug);

    if (tienda?.ownerId) {
      const snap = await adminDb
        .collection("productos")
        .where("usuarioId", "==", tienda.ownerId)
        .limit(8)
        .get();
      productoImgs = snap.docs
        .map((d) => {
          const p = d.data();
          return p.imagenes?.[0] || p.imagen || null;
        })
        .filter((u): u is string => typeof u === "string" && u.startsWith("http"))
        .slice(0, 4);
    }
  } catch (error) {
    console.error("Error generando OG image:", error);
  }

  const diseno = tienda?.diseño || {};
  const fondo = diseno.colorFondo || "#0f172a";
  const texto = diseno.colorTexto || "#f8fafc";
  // Color de acento: el de las tarjetas de producto si existe, si no uno derivado
  const acento = diseno.colorProductoCard || "#22d3ee";

  const nombre = (tienda?.nombre || "Mi Tienda").slice(0, 42);
  const descripcion = (
    tienda?.descripcion ||
    "Demo interactiva de tienda creada con Nexel"
  ).slice(0, 130);

  // Logo y fotos de productos como data URIs (robusto ante fallos de red)
  const [logoData, ...imgsData] = await Promise.all([
    tienda?.logo ? imagenADataUri(tienda.logo) : Promise.resolve(null),
    ...productoImgs.map((u) => imagenADataUri(u)),
  ]);
  const thumbs = imgsData.filter((u): u is string => !!u).slice(0, 4);

  const [fontRegular, fontBold] = await Promise.all([
    readFile(join(process.cwd(), "assets/fonts/Inter-Regular.woff")),
    readFile(join(process.cwd(), "assets/fonts/Inter-Bold.woff")),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          backgroundColor: fondo,
          color: texto,
          fontFamily: "Inter",
          padding: "56px 64px",
        }}
      >
        {/* Columna izquierda: marca */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            minWidth: 0,
            paddingRight: thumbs.length ? 48 : 0,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            {logoData ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logoData} height={88} style={{ objectFit: "contain" }} />
            ) : (
              <div
                style={{
                  fontSize: 30,
                  fontWeight: 700,
                  color: acento,
                  letterSpacing: 1,
                }}
              >
                {nombre}
              </div>
            )}
            <div
              style={{
                marginLeft: "auto",
                fontSize: 22,
                fontWeight: 700,
                letterSpacing: 3,
                color: acento,
                border: `2px solid ${acento}`,
                borderRadius: 999,
                padding: "8px 22px",
              }}
            >
              DEMO
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div
              style={{
                fontSize: nombre.length > 26 ? 52 : 64,
                fontWeight: 700,
                lineHeight: 1.1,
                display: "flex",
              }}
            >
              {nombre}
            </div>
            <div
              style={{
                fontSize: 28,
                lineHeight: 1.35,
                color: texto,
                opacity: 0.75,
                display: "flex",
              }}
            >
              {descripcion}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              fontSize: 24,
              opacity: 0.85,
            }}
          >
            <div
              style={{
                width: 14,
                height: 14,
                borderRadius: 999,
                backgroundColor: acento,
                display: "flex",
              }}
            />
            Demo interactiva creada con Nexel
          </div>
        </div>

        {/* Columna derecha: fotos de productos */}
        {thumbs.length > 0 && (
          <div
            style={{
              width: 340,
              display: "flex",
              flexWrap: "wrap",
              gap: 16,
              alignContent: "flex-start",
            }}
          >
            {thumbs.map((src, i) => (
              <div
                key={i}
                style={{
                  width: 162,
                  height: 162,
                  borderRadius: 20,
                  overflow: "hidden",
                  backgroundColor: "rgba(255,255,255,0.08)",
                  display: "flex",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={src}
                  width={162}
                  height={162}
                  style={{ objectFit: "cover", width: "100%", height: "100%" }}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    ),
    {
      ...size,
      fonts: [
        {
          name: "Inter",
          data: fontRegular,
          style: "normal",
          weight: 400,
        },
        {
          name: "Inter",
          data: fontBold,
          style: "normal",
          weight: 700,
        },
      ],
    }
  );
}
