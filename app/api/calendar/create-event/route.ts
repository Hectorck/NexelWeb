import { NextRequest, NextResponse } from "next/server";

// Nota: Para usar esta API, necesitas configurar Google Calendar API
// Sigue estos pasos:
// 1. Ve a https://console.cloud.google.com/
// 2. Crea un nuevo proyecto o selecciona uno existente
// 3. Habilita Google Calendar API
// 4. Crea credenciales OAuth 2.0 (Client ID y Client Secret)
// 5. Agrega las siguientes variables de entorno a tu .env.local:
//    GOOGLE_CALENDAR_CLIENT_ID=your_client_id
//    GOOGLE_CALENDAR_CLIENT_SECRET=your_client_secret
//    GOOGLE_CALENDAR_REDIRECT_URI=http://localhost:3000/api/calendar/callback
// 6. Instala las dependencias: npm install googleapis

export async function POST(request: NextRequest) {
  try {
    const { fecha, hora, email, nombre } = await request.json();

    if (!fecha || !hora || !email) {
      return NextResponse.json(
        { error: "Fecha, hora y email son requeridos" },
        { status: 400 }
      );
    }

    // Por ahora, simulamos la creación del evento
    // Cuando las credenciales estén configuradas, descomenta el código abajo

    
    const { google } = require('googleapis');
    const OAuth2 = google.auth.OAuth2;

    const oauth2Client = new OAuth2(
      process.env.GOOGLE_CALENDAR_CLIENT_ID,
      process.env.GOOGLE_CALENDAR_CLIENT_SECRET,
      process.env.GOOGLE_CALENDAR_REDIRECT_URI
    );

    // Aquí necesitarías el token de acceso del usuario
    // oauth2Client.setCredentials({ access_token: userAccessToken });

    const calendar = google.calendar({ version: 'v3', auth: oauth2Client });

    // Combinar fecha y hora
    const fechaHora = new Date(`${fecha}T${hora}:00`);

    const event = {
      summary: `Sesión de acompañamiento Nexel - ${nombre}`,
      description: 'Sesión de acompañamiento para crear la demo de Nexel',
      start: {
        dateTime: fechaHora.toISOString(),
        timeZone: 'America/Guayaquil',
      },
      end: {
        dateTime: new Date(fechaHora.getTime() + 60 * 60 * 1000).toISOString(), // 1 hora
        timeZone: 'America/Guayaquil',
      },
      attendees: [{ email }],
      conferenceData: {
        createRequest: {
          requestId: Date.now().toString(),
        },
      },
    };

    const response = await calendar.events.insert({
      calendarId: 'primary',
      resource: event,
      conferenceDataVersion: 1,
    });

    return NextResponse.json({
      success: true,
      eventId: response.data.id,
      meetLink: response.data.hangoutLink,
    });

  } catch (error: any) {
    console.error("Error creando evento de calendario:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
