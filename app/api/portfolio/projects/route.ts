import { NextRequest, NextResponse } from "next/server";
import { getAllProyectosServer } from "../../../../lib/portfolio-db-server";

export async function GET(request: NextRequest) {
  try {
    const proyectos = await getAllProyectosServer();
    return NextResponse.json({ success: true, proyectos });
  } catch (error) {
    console.error("Error obteniendo proyectos:", error);
    return NextResponse.json(
      { success: false, error: "Error obteniendo proyectos" },
      { status: 500 }
    );
  }
}
