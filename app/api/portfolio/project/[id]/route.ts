import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { eliminarProyectoServer } from "../../../../../lib/portfolio-db-server-actions";

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await eliminarProyectoServer(params.id);

    // Invalidar caché de la página de proyectos
    revalidatePath("/proyectos");
    revalidatePath("/proyectos/[slug]");

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error eliminando proyecto:", error);
    return NextResponse.json(
      { success: false, error: "Error eliminando proyecto" },
      { status: 500 }
    );
  }
}
