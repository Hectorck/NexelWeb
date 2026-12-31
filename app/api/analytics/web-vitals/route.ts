import { NextResponse } from 'next/server';
import { headers } from 'next/headers';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const headersList = headers();

    // En producción, aquí podrías guardar en:
    // - Firebase/Firestore
    // - Google BigQuery
    // - Vercel Analytics
    // - O cualquier servicio de análisis

    const metricData = {
      ...body,
      userAgent: headersList.get('user-agent'),
      ip: headersList.get('x-forwarded-for') || headersList.get('x-real-ip'),
      timestamp: new Date().toISOString(),
    };

    // Log para desarrollo - en producción usar un servicio real
    console.log('[Web Vitals Analytics]', metricData);

    // Aquí podrías enviar a Firebase Analytics, Google Analytics, etc.
    // Ejemplo:
    // await firestore.collection('web_vitals').add(metricData);

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error('Error processing web vitals:', error);
    return NextResponse.json(
      { success: false, error: 'Error processing web vitals' },
      { status: 400 }
    );
  }
}
