// Envío de emails transaccionales vía Resend (API REST, sin dependencias).
// Variables de entorno:
//   RESEND_API_KEY       → API key de resend.com
//   EMAIL_NOTIFY_TO      → destinatario de notificaciones (default: hectorcobea03@gmail.com)
//   EMAIL_FROM           → remitente (default: onboarding@resend.dev — solo envía al email de tu cuenta Resend)

const RESEND_API_URL = "https://api.resend.com/emails";

export interface SesionAgendadaEmail {
  nombre: string;
  email: string;
  fecha: string; // yyyy-mm-dd
  hora: string; // HH:mm
  meetLink: string | null;
  htmlLink: string | null;
}

function formatFecha(fecha: string): string {
  try {
    const [y, m, d] = fecha.split("-").map(Number);
    return new Date(y, m - 1, d).toLocaleDateString("es-EC", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  } catch {
    return fecha;
  }
}

export async function enviarNotificacionSesion(sesion: SesionAgendadaEmail): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.warn("RESEND_API_KEY no configurada — notificación por email omitida");
    return false;
  }

  const to = process.env.EMAIL_NOTIFY_TO || "hectorcobea03@gmail.com";
  const from = process.env.EMAIL_FROM || "Nexel <onboarding@resend.dev>";

  const fechaLegible = formatFecha(sesion.fecha);
  const meetHtml = sesion.meetLink
    ? `<p><strong>Google Meet:</strong> <a href="${sesion.meetLink}">${sesion.meetLink}</a></p>`
    : `<p><em>Sin link de Meet automático — genera uno manualmente al confirmar.</em></p>`;

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto">
      <h2 style="color:#0f172a">Nueva sesión de acompañamiento agendada</h2>
      <table style="border-collapse:collapse;width:100%">
        <tr><td style="padding:8px 0;color:#64748b">Nombre</td><td style="padding:8px 0"><strong>${sesion.nombre || "No proporcionado"}</strong></td></tr>
        <tr><td style="padding:8px 0;color:#64748b">Email de contacto</td><td style="padding:8px 0">${sesion.email || "No proporcionado"}</td></tr>
        <tr><td style="padding:8px 0;color:#64748b">Fecha</td><td style="padding:8px 0"><strong>${fechaLegible}</strong></td></tr>
        <tr><td style="padding:8px 0;color:#64748b">Hora</td><td style="padding:8px 0"><strong>${sesion.hora} (Ecuador)</strong></td></tr>
      </table>
      ${meetHtml}
      ${sesion.htmlLink ? `<p><a href="${sesion.htmlLink}">Ver evento en Google Calendar</a></p>` : ""}
      <hr style="border:none;border-top:1px solid #e2e8f0;margin:24px 0">
      <p style="color:#94a3b8;font-size:12px">Notificación automática de nexelworks.com</p>
    </div>`;

  try {
    const res = await fetch(RESEND_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject: `Sesión agendada — ${sesion.nombre || sesion.email || "Nuevo lead"} (${fechaLegible} ${sesion.hora})`,
        html,
      }),
    });

    if (!res.ok) {
      console.error("Resend error:", res.status, await res.text());
      return false;
    }
    return true;
  } catch (error) {
    console.error("Error enviando email de notificación:", error);
    return false;
  }
}
