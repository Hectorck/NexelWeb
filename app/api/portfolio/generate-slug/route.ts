import { NextRequest, NextResponse } from "next/server";
import { generarSlugUnicoServer } from "../../../../lib/portfolio-db-server-actions";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as { title: string, type: "project" | "service" };
    const slug = await generarSlugUnicoServer(body.title, body.type);
    return NextResponse.json({ success: true, slug });
  } catch (error) {
    console.error("Error generando slug:", error);
    return NextResponse.json(
      { success: false, error: "Error generando slug" },
      { status: 500 }
    );
  }
}
