import { NextRequest, NextResponse } from "next/server";
import { getAllServiciosServer } from "../../../../lib/portfolio-db-server";

export async function GET(request: NextRequest) {
  try {
    const servicios = await getAllServiciosServer();
    return NextResponse.json({ success: true, servicios });
  } catch (error) {
    console.error("Error obteniendo servicios:", error);
    return NextResponse.json(
      { success: false, error: "Error obteniendo servicios" },
      { status: 500 }
    );
  }
}
