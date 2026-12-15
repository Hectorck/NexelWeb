import { NextRequest, NextResponse } from "next/server";
import { guardarServicioServer, generarSlugUnicoServer } from "../../../../lib/portfolio-db-server-actions";
import type { PortfolioServiceFormData } from "../../../../lib/portfolio-types";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as PortfolioServiceFormData & { id?: string };
    const { id, ...data } = body;

    // Generar slug automáticamente si no está presente
    if (!data.slug || data.slug.trim() === "") {
      if (data.title) {
        data.slug = await generarSlugUnicoServer(data.title, "service");
      } else {
        return NextResponse.json(
          { success: false, error: "El servicio debe tener un título para generar el slug" },
          { status: 400 }
        );
      }
    }

    await guardarServicioServer(data, id);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error guardando servicio:", error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Error guardando servicio" },
      { status: 500 }
    );
  }
}
