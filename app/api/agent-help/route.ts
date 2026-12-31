import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

export async function GET() {
  const agentHelp = {
    version: '1.0',
    name: 'Nexelworks',
    type: 'Web Development Agency',
    description: 'Visualiza tu tienda antes de crearla - Agencia de desarrollo web especializada en tiendas virtuales, marketplaces y soluciones digitales en Ecuador.',
    url: 'https://nexelworks.com',
    languages: ['es', 'en'],
    contact: {
      whatsapp: '+593963328168',
      email: 'hola@nexelworks.com',
      location: 'Ecuador',
    },
    services: [
      {
        id: 'tiendas-virtuales',
        name: 'Tiendas Virtuales',
        description: 'Desarrollo de tiendas virtuales personalizadas con características avanzadas de e-commerce.',
        features: [
          'Carrito de compras',
          'Pasarelas de pago',
          'Gestión de inventario',
          'Diseño personalizable',
          'Multi-moneda',
          'Blogs integrados',
        ],
        pricing: 'Contactar para cotización',
      },
      {
        id: 'marketplaces',
        name: 'Marketplaces',
        description: 'Plataformas multi-vendedor para múltiples comerciantes.',
        features: [
          'Multi-vendedor',
          'Gestión de comisiones',
          'Panel de administración',
          'Sistema de pagos',
        ],
        pricing: 'Contactar para cotización',
      },
      {
        id: 'desarrollo-web',
        name: 'Desarrollo Web a Medida',
        description: 'Soluciones web personalizadas según las necesidades del negocio.',
        features: [
          'Sitios corporativos',
          'Landing pages',
          'Aplicaciones web',
          'Integraciones',
        ],
        pricing: 'Contactar para cotización',
      },
      {
        id: 'demos',
        name: 'Demos Personalizables',
        description: 'Creación de demos interactivas para visualizar tiendas antes de desarrollar.',
        features: [
          'Configuración de colores',
          'Vista previa en móvil y desktop',
          'Filtros y búsqueda',
          'Integración de productos',
        ],
        pricing: 'Incluido en servicio de tienda virtual',
      },
    ],
    capabilities: [
      {
        name: 'Creación de Demos',
        description: 'Los usuarios pueden crear demos personalizables de sus tiendas virtuales.',
        endpoint: '/pages/crear-demos',
      },
      {
        name: 'Gestión de Tiendas',
        description: 'Panel administrativo completo para gestionar tiendas virtuales.',
        endpoint: '/mi-tienda',
      },
      {
        name: 'Gestión de Productos',
        description: 'Sistema de inventario con múltiples categorías y características.',
        endpoint: '/mi-tienda/inventario',
      },
      {
        name: 'Blogs',
        description: 'Sistema de blogs integrado para marketing de contenido.',
        endpoint: '/mi-tienda/blogs',
      },
    ],
    apis: [
      {
        name: 'Tiendas API',
        baseUrl: '/api/tiendas',
        methods: ['GET', 'POST', 'PUT', 'DELETE'],
        description: 'Gestión de tiendas virtuales',
      },
      {
        name: 'Productos API',
        baseUrl: '/api/productos',
        methods: ['GET', 'POST', 'PUT', 'DELETE'],
        description: 'Gestión de productos e inventario',
      },
      {
        name: 'Categorías API',
        baseUrl: '/api/categorias',
        methods: ['GET', 'POST', 'PUT', 'DELETE'],
        description: 'Gestión de categorías de productos',
      },
      {
        name: 'Blogs API',
        baseUrl: '/api/blogs',
        methods: ['GET', 'POST', 'PUT', 'DELETE'],
        description: 'Gestión de blogs y contenido',
      },
      {
        name: 'Autenticación API',
        baseUrl: '/api/auth',
        methods: ['POST'],
        description: 'Registro, login y autenticación de usuarios',
      },
    ],
    pages: [
      {
        name: 'Inicio',
        url: '/',
        description: 'Página principal con información de servicios',
      },
      {
        name: 'Servicios',
        url: '/servicios',
        description: 'Detalle de servicios ofrecidos',
      },
      {
        name: 'Proyectos',
        url: '/proyectos',
        description: 'Portafolio de proyectos realizados',
      },
      {
        name: 'Blogs',
        url: '/blogs',
        description: 'Blog con artículos sobre desarrollo web y e-commerce',
      },
      {
        name: 'Crear Demos',
        url: '/pages/crear-demos',
        description: 'Herramienta para crear demos de tiendas',
      },
      {
        name: 'Login',
        url: '/login',
        description: 'Inicio de sesión para clientes',
      },
      {
        name: 'Registro',
        url: '/registro',
        description: 'Registro de nuevos clientes',
      },
    ],
    targetAudience: [
      'Dueños de negocios que necesitan tienda virtual',
      'Empresas que requieren marketplace',
      'Negocios que buscan presencia digital',
      'Startups que necesitan desarrollo web',
    ],
    differentiators: [
      'Desarrollo personalizado en Ecuador',
      'Soporte local y en español',
      'Tecnología moderna (Next.js, Firebase)',
      'Diseños responsive y optimizados',
      'Integración con pasarelas de pago locales',
    ],
    callToAction: {
      primary: 'Contactar por WhatsApp para cotización',
      url: 'https://wa.me/593963328168?text=Hola!%20Estoy%20interesado%20en%20sus%20servicios%20de%20desarrollo%20web',
    },
    documentation: {
      llms: '/llms.txt',
      ard: '/.well-known/ard.json',
    },
    lastUpdated: new Date().toISOString(),
  };

  return NextResponse.json(agentHelp, {
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
