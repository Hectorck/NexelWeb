import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { eliminarProyectoServer } from "../../../../../lib/portfolio-db-server-actions";

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await eliminarProyectoServer(id);

    // Invalidar caché en un bloque separado para no afectar la respuesta
    try {
      revalidatePath("/proyectos");
      revalidatePath("/proyectos/[slug]");
    } catch (revalidateError) {
      console.error("Error invalidando caché (no crítico):", revalidateError);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error eliminando proyecto:", error);
    return NextResponse.json(
      { success: false, error: "Error eliminando proyecto" },
      { status: 500 }
    );
  }
}
