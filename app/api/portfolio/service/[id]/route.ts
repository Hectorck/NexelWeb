import { NextRequest, NextResponse } from "next/server";
import { eliminarServicioServer } from "../../../../../lib/portfolio-db-server-actions";

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await eliminarServicioServer(params.id);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error eliminando servicio:", error);
    return NextResponse.json(
      { success: false, error: "Error eliminando servicio" },
      { status: 500 }
    );
  }
}
