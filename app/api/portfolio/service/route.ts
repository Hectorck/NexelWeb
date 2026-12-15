import { NextRequest, NextResponse } from "next/server";
import { guardarServicio } from "../../../../lib/portfolio-db";
import type { PortfolioServiceFormData } from "../../../../lib/portfolio-types";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as PortfolioServiceFormData & { id?: string };
    const { id, ...data } = body;

    await guardarServicio(data, id);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error guardando servicio:", error);
    return NextResponse.json(
      { success: false, error: "Error guardando servicio" },
      { status: 500 }
    );
  }
}
