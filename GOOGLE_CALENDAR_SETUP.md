# Configuración de Google Calendar (agendar sesiones)

El agendamiento de sesiones usa una **service account** de Google Cloud — sin flujo OAuth
de usuario. Funciona igual en local y en producción.

## Estado actual

- `googleapis` ya está instalado (`package.json`)
- La ruta `app/api/calendar/create-event/route.ts` usa service account auth
- Las credenciales por defecto son las de **Firebase Admin** (`FIREBASE_ADMIN_CLIENT_EMAIL`
  / `FIREBASE_ADMIN_PRIVATE_KEY`), que ya están en `.env.local` — no hace falta crear otra
  service account

## Pasos en Google Cloud Console (una sola vez)

### 1. Habilitar Google Calendar API

1. Ve a [Google Cloud Console](https://console.cloud.google.com/) → proyecto `nexelec-9d5c1`
   (el mismo de Firebase — proyecto número `462703362279`)
2. **APIs & Services → Library** → busca **"Google Calendar API"** → **Enable**

### 2. Compartir tu calendario con la service account

La service account de Firebase Admin es:
`firebase-adminsdk-fbsvc@nexelec-9d5c1.iam.gserviceaccount.com`

1. Abre [Google Calendar](https://calendar.google.com) con la cuenta donde quieres recibir
   las sesiones (ej. tu Gmail)
2. **Settings (⚙️) → Settings → tu calendario → "Share with specific people"**
3. **Add people and groups** → pega el email de la service account
4. Permiso: **"Make changes to events"** → **Send**

> Sin este paso, la API responderá 403/404 al crear el evento.

### 3. Configurar `GOOGLE_CALENDAR_ID`

Es el identificador del calendario donde se crearán los eventos:

- Si es tu calendario personal de Gmail → usa **tu dirección de Gmail**
  (ej. `hector@tucorreo.com`)
- Si es un calendario dedicado → su ID (en Calendar → Settings del calendario → "Integrate calendar" → Calendar ID)

En `.env.local` (local) y en las **env vars del hosting** (Vercel/producción):

```env
GOOGLE_CALENDAR_ID=tu-correo@gmail.com
```

Si además quieres usar una service account distinta a la de Firebase Admin, crea otra en
**IAM → Service Accounts → Create**, descarga la key JSON y define:

```env
GOOGLE_CALENDAR_CLIENT_EMAIL=xxx@proyecto.iam.gserviceaccount.com
GOOGLE_CALENDAR_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
```

## Variables de entorno requeridas

| Variable | Dónde | Descripción |
|---|---|---|
| `GOOGLE_CALENDAR_ID` | local + producción | ID/email del calendario destino |
| `FIREBASE_ADMIN_CLIENT_EMAIL` | ya existe | Se usa como credencial de la service account |
| `FIREBASE_ADMIN_PRIVATE_KEY` | ya existe | Ídem |
| `GOOGLE_CALENDAR_CLIENT_EMAIL` / `PRIVATE_KEY` | opcional | Solo si usas otra service account |
| `RESEND_API_KEY` | local + producción | API key de resend.com para el email de notificación |
| `EMAIL_NOTIFY_TO` | opcional | Destinatario del aviso (default: hectorcobea03@gmail.com) |
| `EMAIL_FROM` | opcional | Remitente (default: `Nexel <onboarding@resend.dev>`) |

## Configurar el email de notificación (Resend)

1. Crea cuenta gratis en [resend.com](https://resend.com)
2. **API Keys → Create API Key** → copiala a `RESEND_API_KEY`
3. Con el remitente `onboarding@resend.dev` puedes enviar **solo al email de tu cuenta
   Resend** sin verificar dominio — suficiente porque la notificación es solo para ti.
   Si quieres usar `noreply@nexelworks.com`, verifica el dominio en Resend (registros DNS).
4. Agrega `RESEND_API_KEY` en `.env.local` y en las env vars de Vercel → redeploy

## Flujo resultante

1. Usuario elige "Con acompañamiento" en el registro → modal pide nombre, email, fecha y hora
2. `POST /api/calendar/create-event` crea el evento (1 hora, zona `America/Guayaquil`)
   en el calendario configurado
3. La ruta **intenta** crear un link de Google Meet; si el calendario no lo permite
   (service accounts con Gmail personal no pueden crear Meet ni invitar asistentes sin
   Domain-Wide Delegation de Google Workspace), crea el evento sin videollamada y
   `meetLink` vuelve `null`
4. El nombre y email del usuario quedan en la descripción del evento para que el equipo
   lo contacte manualmente
5. **Notificación por email**: si `RESEND_API_KEY` está configurada, se envía un correo
   a `EMAIL_NOTIFY_TO` con los datos de la sesión y el link del evento de Calendar
   (vía Resend — https://resend.com, tier gratis)
6. Recordatorios: email 60 min antes + popup 15 min antes

> **Limitación conocida**: con cuentas de Gmail personales (sin Google Workspace) las
> service accounts no pueden enviar invitaciones de calendario ni generar links de Meet
> automáticos. Si en el futuro contratas Google Workspace, se puede habilitar
> Domain-Wide Delegation para recuperar ambas funciones.

## Verificación

```bash
curl -X POST http://localhost:3000/api/calendar/create-event \
  -H "Content-Type: application/json" \
  -d '{"fecha":"2026-01-10","hora":"10:00","email":"test@example.com","nombre":"Test"}'
```

Debe responder `{"success":true,"eventId":"...","meetLink":"https://meet.google.com/..."}`
y el evento aparecer en tu Google Calendar.
