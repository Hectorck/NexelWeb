import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { guardarProyectoServer, generarSlugUnicoServer } from "../../../../lib/portfolio-db-server-actions";
import type { ProjectFormData } from "../../../../lib/portfolio-types";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as ProjectFormData & { id?: string };
    const { id, ...data } = body;

    // Generar slug automáticamente si no está presente
    if (!data.slug || data.slug.trim() === "") {
      if (data.name) {
        data.slug = await generarSlugUnicoServer(data.name, "project");
      } else {
        return NextResponse.json(
          { success: false, error: "El proyecto debe tener un nombre para generar el slug" },
          { status: 400 }
        );
      }
    }

    await guardarProyectoServer(data, id);

    // Invalidar caché en un bloque separado para no afectar la respuesta
    try {
      revalidatePath("/proyectos");
      revalidatePath("/proyectos/[slug]");
    } catch (revalidateError) {
      console.error("Error invalidando caché (no crítico):", revalidateError);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error guardando proyecto:", error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Error guardando proyecto" },
      { status: 500 }
    );
  }
}
