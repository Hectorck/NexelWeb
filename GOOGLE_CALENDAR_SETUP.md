# Configuración de Google Calendar API

Para habilitar la funcionalidad de agendar sesiones de acompañamiento con Google Calendar, sigue estos pasos:

## 1. Crear proyecto en Google Cloud Console

1. Ve a [Google Cloud Console](https://console.cloud.google.com/)
2. Crea un nuevo proyecto o selecciona uno existente
3. Anota el ID del proyecto

## 2. Habilitar Google Calendar API

1. En el menú, ve a "APIs & Services" > "Library"
2. Busca "Google Calendar API"
3. Haz clic en "Enable"

## 3. Configurar pantalla de consentimiento OAuth

1. Ve a "APIs & Services" > "OAuth consent screen"
2. Selecciona "External" y haz clic en "Create"
3. Completa la información requerida:
   - App name: Nexel
   - User support email: tu email
   - Developer contact: tu email     nexelec-9d5c1
4. Agrega los scopes necesarios:
   - `https://www.googleapis.com/auth/calendar.events`
5. Guarda y continúa

## 4. Crear credenciales OAuth 2.0

1. Ve a "APIs & Services" > "Credentials"
2. Haz clic en "Create Credentials" > "OAuth client ID"
3. Selecciona "Web application"
4. Agrega los siguientes URIs autorizados:
   - Para desarrollo: `http://localhost:3000/api/calendar/callback`
   - Para producción: `https://tu-dominio.com/api/calendar/callback`
5. Haz clic en "Create"
6. Copia el Client ID y Client Secret

## 5. Configurar variables de entorno

Agrega las siguientes variables a tu archivo `.env.local`:

```env
GOOGLE_CALENDAR_CLIENT_ID=tu_client_id
GOOGLE_CALENDAR_CLIENT_SECRET=tu_client_secret
GOOGLE_CALENDAR_REDIRECT_URI=http://localhost:3000/api/calendar/callback
```

## 6. Instalar dependencias

```bash
npm install googleapis
```

## 7. Descomentar el código en el API route

En `app/api/calendar/create-event/route.ts`, descomenta el código que está comentado y elimina la simulación.

## 8. Implementar flujo OAuth

El código actual requiere un token de acceso de OAuth. Para obtenerlo, necesitas:

1. Crear una página de autorización que redirija al usuario a Google
2. Manejar el callback con el código de autorización
3. Intercambiar el código por un token de acceso
4. Guardar el token en la base de datos para uso futuro

## Nota

La implementación actual es una simulación. Para una implementación completa, necesitas:
- Manejar el flujo OAuth 2.0 completo
- Almacenar y refrescar tokens de acceso
- Manejar errores y revocaciones de tokens
- Implementar la página de callback para OAuth
