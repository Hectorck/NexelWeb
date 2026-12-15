import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { guardarProyecto } from "../../../../lib/portfolio-db";
import type { ProjectFormData } from "../../../../lib/portfolio-types";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as ProjectFormData & { id?: string };
    const { id, ...data } = body;

    await guardarProyecto(data, id);

    // Invalidar caché de la página de proyectos
    revalidatePath("/proyectos");
    revalidatePath("/proyectos/[slug]");

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error guardando proyecto:", error);
    return NextResponse.json(
      { success: false, error: "Error guardando proyecto" },
      { status: 500 }
    );
  }
}
