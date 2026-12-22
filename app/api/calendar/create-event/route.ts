import { NextRequest, NextResponse } from "next/server";
import { google } from "googleapis";
import { enviarNotificacionSesion } from "@/lib/email.server";

// Crea un evento en Google Calendar con link de Google Meet.
// Usa una cuenta de servicio (service account) con Domain-Wide Delegation de Google Workspace.
//
// Variables de entorno:
//   GOOGLE_CALENDAR_CLIENT_EMAIL  → email de la service account
//                                   (si no existe, usa FIREBASE_ADMIN_CLIENT_EMAIL)
//   GOOGLE_CALENDAR_PRIVATE_KEY   → private key de la service account
//                                   (si no existe, usa FIREBASE_ADMIN_PRIVATE_KEY)
//   GOOGLE_CALENDAR_ID            → ID del calendario donde crear eventos
//                                   (ej. tu Gmail, o el email del calendario compartido)
//   GOOGLE_CALENDAR_IMPERSONATE   → email del usuario de Workspace a impersonar
//                                   (tu correo corporativo para crear eventos en tu nombre)

export async function POST(request: NextRequest) {
  try {
    const { fecha, hora, email, nombre } = await request.json();

    if (!fecha || !hora) {
      return NextResponse.json(
        { error: "Fecha y hora son requeridas" },
        { status: 400 }
      );
    }

    const clientEmail =
      process.env.GOOGLE_CALENDAR_CLIENT_EMAIL || process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
    const privateKey = (
      process.env.GOOGLE_CALENDAR_PRIVATE_KEY || process.env.FIREBASE_ADMIN_PRIVATE_KEY
    )?.replace(/\\n/g, "\n");
    const calendarId = process.env.GOOGLE_CALENDAR_ID;
    const impersonateEmail = process.env.GOOGLE_CALENDAR_IMPERSONATE;

    if (!clientEmail || !privateKey || !calendarId) {
      console.error("Google Calendar no configurado: faltan variables de entorno");
      return NextResponse.json(
        { error: "El agendamiento no está disponible en este momento" },
        { status: 503 }
      );
    }

    if (!impersonateEmail) {
      console.error("Google Calendar: falta GOOGLE_CALENDAR_IMPERSONATE (email de Workspace)");
      return NextResponse.json(
        { error: "El agendamiento no está disponible en este momento" },
        { status: 503 }
      );
    }

    // Fecha/hora en Ecuador (UTC-5, sin horario de verano)
    const fechaHora = new Date(`${fecha}T${hora}:00-05:00`);
    if (isNaN(fechaHora.getTime())) {
      return NextResponse.json({ error: "Fecha u hora inválida" }, { status: 400 });
    }
    const fin = new Date(fechaHora.getTime() + 60 * 60 * 1000); // 1 hora

    const auth = new google.auth.JWT({
      email: clientEmail,
      key: privateKey,
      scopes: ["https://www.googleapis.com/auth/calendar.events"],
      subject: impersonateEmail, // Impersonar al usuario de Workspace
    });

    const calendar = google.calendar({ version: "v3", auth });

    const emailLimpio = typeof email === "string" ? email.trim() : "";
    const nombreLimpio = typeof nombre === "string" ? nombre.trim() : "";

    // Con Domain-Wide Delegation, podemos agregar asistentes y crear Meet
    const attendees: { email: string }[] = [];
    if (emailLimpio) {
      attendees.push({ email: emailLimpio });
    }

    const event: Record<string, any> = {
      summary: `Sesión de acompañamiento Nexel${nombreLimpio ? ` — ${nombreLimpio}` : ""}`,
      description:
        "Sesión de acompañamiento para crear la demo de Nexel.\n\n" +
        (nombreLimpio ? `Nombre: ${nombreLimpio}\n` : "") +
        (emailLimpio ? `Contacto: ${emailLimpio}` : ""),
      start: {
        dateTime: fechaHora.toISOString(),
        timeZone: "America/Guayaquil",
      },
      end: {
        dateTime: fin.toISOString(),
        timeZone: "America/Guayaquil",
      },
      conferenceData: {
        createRequest: {
          requestId: `nexel-${Date.now()}`,
          conferenceSolutionKey: { type: "hangoutsMeet" },
        },
      },
      attendees: attendees.length > 0 ? attendees : undefined,
      reminders: {
        useDefault: false,
        overrides: [
          { method: "email", minutes: 60 },
          { method: "popup", minutes: 15 },
        ],
      },
    };

    const response = await calendar.events.insert({
      calendarId,
      requestBody: event,
      conferenceDataVersion: 1,
      sendUpdates: "all", // Enviar notificaciones a todos los asistentes
    });

    const meetLink =
      response.data.hangoutLink ||
      response.data.conferenceData?.entryPoints?.find((e) => e.entryPointType === "video")?.uri ||
      null;

    // Notificación por email al equipo (no bloquea el resultado si falla)
    const emailEnviado = await enviarNotificacionSesion({
      nombre: nombreLimpio,
      email: emailLimpio,
      fecha,
      hora,
      meetLink,
      htmlLink: response.data.htmlLink || null,
    });

    return NextResponse.json({
      success: true,
      eventId: response.data.id,
      meetLink,
      htmlLink: response.data.htmlLink,
      emailEnviado,
    });
  } catch (error: any) {
    console.error("Error creando evento de calendario:", error?.message || error);
    return NextResponse.json(
      { error: "No se pudo agendar la sesión. Intenta de nuevo." },
      { status: 500 }
    );
  }
}
