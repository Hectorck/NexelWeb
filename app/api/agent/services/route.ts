import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get('category');

  const services = [
    {
      id: 'tiendas-virtuales',
      name: 'Tiendas Virtuales',
      category: 'e-commerce',
      description: 'Desarrollo de tiendas virtuales personalizadas con características avanzadas de e-commerce.',
      features: [
        'Carrito de compras',
        'Pasarelas de pago integradas',
        'Gestión de inventario',
        'Diseño personalizable',
        'Soporte multi-moneda',
        'Blogs integrados',
        'SEO optimizado',
        'Responsive design',
      ],
      idealFor: [
        'Negocios retail',
        'Tiendas de ropa',
        'Electrónicos',
        'Comercio local',
      ],
      timeline: '2-4 semanas',
      startingPrice: 'Contactar',
      includes: [
        'Diseño personalizado',
        'Integración de pasarela de pago',
        'Panel administrativo',
        'Capacitación',
        'Soporte 30 días',
      ],
    },
    {
      id: 'marketplaces',
      name: 'Marketplaces',
      category: 'e-commerce',
      description: 'Plataformas multi-vendedor para múltiples comerciantes con gestión completa.',
      features: [
        'Multi-vendedor',
        'Gestión de comisiones',
        'Panel para cada vendedor',
        'Sistema de pagos',
        'Reportes y analytics',
        'Sistema de calificaciones',
      ],
      idealFor: [
        'Centros comerciales',
        'Asociaciones de comerciantes',
        'Plataformas B2B',
      ],
      timeline: '4-8 semanas',
      startingPrice: 'Contactar',
      includes: [
        'Arquitectura multi-tenant',
        'Sistema de pagos',
        'Panel de administración',
        'Gestión de usuarios',
        'Soporte 60 días',
      ],
    },
    {
      id: 'desarrollo-web',
      name: 'Desarrollo Web a Medida',
      category: 'web-development',
      description: 'Soluciones web personalizadas según las necesidades específicas del negocio.',
      features: [
        'Sitios corporativos',
        'Landing pages',
        'Aplicaciones web',
        'Integraciones con APIs',
        'Sistemas de gestión',
      ],
      idealFor: [
        'Empresas',
        'Startups',
        'Profesionales',
        'Instituciones',
      ],
      timeline: '1-6 semanas (según complejidad)',
      startingPrice: 'Contactar',
      includes: [
        'Análisis de requerimientos',
        'Diseño UX/UI',
        'Desarrollo',
        'Testing',
        'Despliegue',
        'Documentación',
      ],
    },
    {
      id: 'demos',
      name: 'Demos Personalizables',
      category: 'tools',
      description: 'Herramienta para crear demos interactivas de tiendas virtuales antes del desarrollo.',
      features: [
        'Configuración de colores',
        'Vista previa en móvil y desktop',
        'Filtros y búsqueda',
        'Integración de productos',
        'Exportación de configuración',
      ],
      idealFor: [
        'Todos los clientes',
        'Presentaciones',
        'Presupuestos',
      ],
      timeline: 'Inmediato',
      startingPrice: 'Incluido en servicios',
      includes: [
        'Acceso a la herramienta',
        'Soporte básico',
        'Exportación de diseño',
      ],
    },
  ];

  // Filtrar por categoría si se especifica
  const filteredServices = category
    ? services.filter((s) => s.category === category)
    : services;

  return NextResponse.json({
    success: true,
    services: filteredServices,
    categories: ['e-commerce', 'web-development', 'tools'],
    contact: {
      whatsapp: '+593963328168',
      email: 'hola@nexelworks.com',
      url: 'https://wa.me/593963328168',
    },
  });
}
