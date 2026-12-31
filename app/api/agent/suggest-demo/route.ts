import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { description, industry, products } = body;

    // Analizar la descripción para sugerir configuración
    const suggestions = {
      recommendedFeatures: [],
      colorScheme: null,
      suggestedLayout: null,
      tips: [],
    };

    // Sugerir características basadas en la industria
    if (industry?.toLowerCase().includes('moda') || industry?.toLowerCase().includes('ropa')) {
      suggestions.recommendedFeatures.push(
        'Galería de imágenes detallada',
        'Tallas y colores',
        'Filtros por categoría',
        'Zoom en productos'
      );
      suggestions.colorScheme = 'Moderno y minimalista con colores neutros';
      suggestions.suggestedLayout = 'Grid de productos con imágenes grandes';
    } else if (industry?.toLowerCase().includes('comida') || industry?.toLowerCase().includes('restaurante')) {
      suggestions.recommendedFeatures.push(
        'Menú digital',
        'Reservas online',
        'Fotos de alta calidad',
        'Delivery/Pickup'
      );
      suggestions.colorScheme = 'Cálidos y apetitosos (naranjas, rojos)';
      suggestions.suggestedLayout = 'Categorías destacadas con menú visual';
    } else if (industry?.toLowerCase().includes('tecnologia') || industry?.toLowerCase().includes('electronica')) {
      suggestions.recommendedFeatures.push(
        'Especificaciones técnicas',
        'Comparación de productos',
        'Fichas técnicas',
        'Garantías'
      );
      suggestions.colorScheme = 'Tecnológico (azules, grises, negros)';
      suggestions.suggestedLayout = 'Grid con fichas técnicas detalladas';
    } else {
      suggestions.recommendedFeatures.push(
        'Catálogo de productos',
        'Carrito de compras',
        'Pasarela de pago',
        'Información de contacto'
      );
      suggestions.colorScheme = 'Profesional y limpio';
      suggestions.suggestedLayout = 'Layout estándar de e-commerce';
    }

    // Tips basados en productos
    if (products && products.length > 0) {
      if (products.length > 50) {
        suggestions.tips.push('Considera implementar filtros avanzados y búsqueda');
      }
      if (products.some((p: any) => p?.images?.length > 1)) {
        suggestions.tips.push('Galería de imágenes mejorará la conversión');
      }
    }

    suggestions.tips.push(
      'Usa imágenes de alta calidad (mínimo 800x800px)',
      'Optimiza las descripciones para SEO',
      'Incluye políticas de envío y devolución'
    );

    return NextResponse.json({
      success: true,
      suggestions,
      nextSteps: [
        'Visita /pages/crear-demos para crear tu demo',
        'Configura los colores según tu marca',
        'Sube tus productos para ver el resultado',
      ],
      contact: {
        whatsapp: '+593963328168',
        email: 'hola@nexelworks.com',
        message: 'Si necesitas ayuda personalizada, contáctanos',
      },
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Error processing request' },
      { status: 400 }
    );
  }
}
