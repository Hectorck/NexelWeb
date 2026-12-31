'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import styles from '@/app/styles/home.module.css';
import type { Project } from '@/lib/portfolio-types';
import type { Blog } from '@/lib/blog-types';
import WhatsappIcon from './WhatsappIcon';
import { analyticsEvents } from '@/lib/analytics';

const ArrowIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M12 5l7 7-7 7" />
  </svg>
);

const clients = [
  { name: 'TecnoThings', icon: 'fa-microchip' },
  { name: 'MarcaEstilo', icon: 'fa-shirt' },
  { name: 'Juliana Basics', icon: 'fa-star' },
  { name: 'MillyStore', icon: 'fa-bag-shopping' },
  { name: 'IMWEC', icon: 'fa-gear' },
];

const solutions = [
  {
    icon: 'fa-store',
    title: 'Tiendas virtuales personalizadas',
    description: 'Ecommerce adaptados a la identidad visual, productos y necesidades comerciales de cada negocio.',
  },
  {
    icon: 'fa-gauge-high',
    title: 'Panel administrativo',
    description: 'Administra productos, inventario, banners, categorías, pedidos y contenido desde un solo lugar.',
  },
  {
    icon: 'fa-cart-shopping',
    title: 'Experiencias de compra',
    description: 'Catálogos, variantes, opciones de compra, integración con WhatsApp y métodos de pago.',
  },
  {
    icon: 'fa-magnifying-glass-chart',
    title: 'SEO y posicionamiento',
    description: 'Estructura optimizada para buscadores, contenido, blogs y herramientas de medición.',
  },
  {
    icon: 'fa-mobile-screen',
    title: 'Diseño responsive',
    description: 'Experiencias adaptadas a computadoras, tablets y teléfonos, cuidando la navegación.',
  },
];

const technologies = [
  {
    name: 'Next.js y TypeScript',
    icon: 'fa-code',
    benefit: 'Rendimiento y código mantenible',
  },
  {
    name: 'Arquitecturas modernas',
    icon: 'fa-layer-group',
    benefit: 'Estructura escalable y segura',
  },
  {
    name: 'Bases de datos Firebase',
    icon: 'fa-database',
    benefit: 'Datos en tiempo real',
  },
  {
    name: 'Integraciones comerciales',
    icon: 'fa-plug',
    benefit: 'Pagos, WhatsApp y más',
  },
  {
    name: 'Paneles administrativos',
    icon: 'fa-sliders',
    benefit: 'Gestión completa de tu tienda',
  },
  {
    name: 'Optimización SEO',
    icon: 'fa-chart-line',
    benefit: 'Mejor visibilidad en Google',
  },
];

const processSteps = [
  {
    number: '01',
    title: 'Conocemos tu negocio',
    description: 'Analizamos tus productos, marca, necesidades y objetivos comerciales.',
  },
  {
    number: '02',
    title: 'Diseñamos la propuesta',
    description: 'Definimos la estructura, identidad visual y experiencia de compra.',
  },
  {
    number: '03',
    title: 'Desarrollamos tu ecommerce',
    description: 'Construimos la tienda y sus funcionalidades personalizadas.',
  },
  {
    number: '04',
    title: 'Probamos y optimizamos',
    description: 'Revisamos navegación, dispositivos, funcionalidades y rendimiento.',
  },
  {
    number: '05',
    title: 'Publicamos tu tienda',
    description: 'Tu negocio comienza a tener presencia comercial propia en internet.',
  },
];

const whyChoose = [
  {
    icon: 'fa-wand-magic-sparkles',
    title: 'Desarrollo personalizado',
    description: 'Soluciones construidas según las necesidades del negocio.',
  },
  {
    icon: 'fa-gears',
    title: 'Control administrativo',
    description: 'Herramientas para gestionar el contenido de la tienda.',
  },
  {
    icon: 'fa-search',
    title: 'Enfoque SEO',
    description: 'Estructura técnica pensada para la visibilidad orgánica.',
  },
  {
    icon: 'fa-handshake',
    title: 'Acompañamiento',
    description: 'Un equipo que acompaña el desarrollo de tu proyecto.',
  },
];

const sectors = [
  { name: 'Moda y accesorios', icon: 'fa-shirt' },
  { name: 'Tecnología', icon: 'fa-microchip' },
  { name: 'Flores y regalos', icon: 'fa-fan' },
  { name: 'Belleza y cuidado personal', icon: 'fa-spa' },
  { name: 'Hogar y decoración', icon: 'fa-couch' },
  { name: 'Comercio minorista', icon: 'fa-store' },
];

const faqs = [
  {
    question: '¿Cuánto cuesta desarrollar una tienda virtual?',
    answer: 'El costo depende de la complejidad del proyecto, las funcionalidades requeridas y el nivel de personalización. Cada tienda es única, por lo que ofrecemos propuestas personalizadas según las necesidades de tu negocio.',
  },
  {
    question: '¿Cuánto tiempo tarda el desarrollo?',
    answer: 'El tiempo de desarrollo varía según el alcance del proyecto. En promedio, una tienda virtual se entrega en 5-7 días hábiles, con comunicación constante durante todo el proceso.',
  },
  {
    question: '¿Puedo administrar mi tienda después de publicarla?',
    answer: 'Sí. Una vez entregada, la tienda queda totalmente bajo tu control. Te enseñamos cómo subir productos, cambiar precios, revisar pedidos y gestionar el contenido desde tu panel administrativo.',
  },
  {
    question: '¿Puedo integrar pagos y WhatsApp?',
    answer: 'Sí. Podemos integrar pasarelas de pagos como PayPal, y también incorporar WhatsApp como canal de comunicación y ventas directa según las necesidades de tu negocio.',
  },
  {
    question: '¿Las tiendas están optimizadas para Google?',
    answer: 'Sí. Desarrollamos las tiendas con una estructura técnica optimizada para SEO, incluyendo metadatos, estructura semántica, rendimiento y herramientas de medición para mejorar la visibilidad orgánica.',
  },
  {
    question: '¿Puedo crear una demo antes de contratar?',
    answer: 'Sí. Ofrecemos un sistema de demos gratuitas donde puedes configurar una primera versión visual de tu futura tienda, añadir productos y personalizar el diseño antes de comenzar el desarrollo. <Link href="/pages/crear-demos" className="text-cyan-400 hover:underline">Crear mi demo gratis</Link>.',
  },
];

function getBlogCover(blog: Blog): string | null {
  const img = blog.blocks?.find((b) => b.type === 'image');
  return img && img.type === 'image' ? img.url : null;
}

export default function Home({ projects = [], blogs = [] }: { projects?: Project[]; blogs?: Blog[] }) {
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [heroIndex, setHeroIndex] = useState(0);

  const featured = projects.filter((p) => p.featured);
  const shownProjects = (featured.length > 0 ? featured : projects).slice(0, 4);
  const shownBlogs = blogs.slice(0, 3);

  // Portadas de proyectos como fondo animado del hero
  const heroImages = useMemo(
    () =>
      projects
        .filter((p) => p.coverImage)
        .map((p) => ({ src: p.coverImage, mobile: p.coverImageMobile }))
        .slice(0, 6),
    [projects]
  );

  useEffect(() => {
    if (heroImages.length < 2) return;
    const timer = setInterval(() => {
      setHeroIndex((i) => (i + 1) % heroImages.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [heroImages.length]);

  return (
    <main className={styles.main}>
      {/* 1. Hero Section - Desarrollo de tiendas virtuales */}
      <section className={styles.hero}>
        {heroImages.length > 0 && (
          <div className={styles['hero-bg']} aria-hidden="true">
            {heroImages.map((img, i) => (
              <picture key={img.src}>
                {img.mobile && (
                  <source media="(max-width: 768px)" srcSet={img.mobile} />
                )}
                <img
                  src={img.src}
                  alt=""
                  width="1920"
                  height="1080"
                  loading={i === 0 ? 'eager' : 'lazy'}
                  decoding="async"
                  className={i === heroIndex % heroImages.length ? styles['hero-img-on'] : ''}
                />
              </picture>
            ))}
          </div>
        )}
        <div className={styles['hero-container']}>
          <div className={styles['hero-content']}>
            <span className={styles['hero-eyebrow']}>Visualiza tu tienda antes de crearla</span>
            <h1 className={styles['hero-title']}>
              Crea tu tienda virtual con demos personalizables antes de invertir.
            </h1>
            <p className={styles['hero-description']}>
              Desarrollamos tiendas virtuales personalizadas para negocios que quieren crecer en internet.
              Diseñamos experiencias de compra profesionales, con tecnología moderna y funcionalidades
              adaptadas a cada negocio.
            </p>
            <div className={styles['hero-ctas']}>
              <a
                href="https://wa.me/593963328168?text=¡Hola!%20Quiero%20solicitar%20mi%20tienda%20virtual%20🚀"
                target="_blank"
                className={styles['btn-primary']}
                onClick={() => analyticsEvents.whatsappClick('home_hero')}
              >
                <WhatsappIcon size={18} /> Solicitar mi tienda virtual
              </a>
              <Link href="/proyectos" className={styles['btn-secondary']}>
                Explorar proyectos
              </Link>
            </div>
            <div className={styles['hero-secondary']}>
              <p className={styles['hero-secondary-text']}>
                ¿Quieres visualizar cómo podría verse tu negocio?{' '}
                <Link href="/pages/crear-demos" className={styles['hero-secondary-link']}>
                  Crea una demo gratis
                </Link>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Marcas y negocios que han confiado en Nexel */}
      <section className={styles.clients}>
        <div className={styles['section-container']}>
          <div className={styles['clients-header']}>
            <span className={styles['section-eyebrow']}>Confianza</span>
            <h2 className={styles['section-title']}>Marcas y negocios que han confiado en Nexel</h2>
          </div>
          <div className={styles['clients-grid']}>
            {clients.map((client, index) => (
              <div key={index} className={styles['client-card']}>
                <i className={`fa-solid ${client.icon}`}></i>
                <span>{client.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Proyectos - Resultados reales */}
      {shownProjects.length > 0 && (
        <section className={styles['featured-section']}>
          <div className={styles['featured-inner']}>
            <div className={styles['featured-head']}>
              <div>
                <span className={styles['featured-eyebrow']}>Portafolio</span>
                <h2 className={styles['featured-title']}>
                  Proyectos <span>destacados</span>
                </h2>
                <p className={styles['featured-sub']}>
                  Resultados reales, no solo diseños. Una selección de lo mejor que hemos construido.
                </p>
              </div>
              <Link href="/proyectos" className={styles['featured-all']}>
                Ver todos <ArrowIcon />
              </Link>
            </div>

            <div className={styles['fgrid']}>
              {shownProjects.map((proj) => {
                const tags = (proj.tags ?? []).slice(0, 4);
                const hasDetail = Boolean(proj.hasContent && proj.slug);
                const inProduction = proj.status === "production";
                const card = (
                  <>
                    <div className={styles['fmedia']}>
                      {proj.coverImage && (
                        <picture>
                          {proj.coverImageMobile && (
                            <source media="(max-width: 768px)" srcSet={proj.coverImageMobile} />
                          )}
                          <img src={proj.coverImage} alt={proj.name} loading="lazy" decoding="async" />
                        </picture>
                      )}
                      <span className={styles['fchip']}>{proj.category}</span>
                      <span className={styles['fyear']}>{proj.year}</span>
                    </div>
                    <div className={styles['fbody']}>
                      <h3 className={styles['fname']}>{proj.name}</h3>
                      <p className={styles['fdesc']}>{proj.description}</p>
                      {tags.length > 0 && (
                        <div className={styles['fstack']}>
                          {tags.map((tech) => (
                            <span key={tech} className={styles['ftech']}>{tech}</span>
                          ))}
                        </div>
                      )}
                      <div className={styles['ffoot']}>
                        <span className={styles['fstatus']}>
                          <span className={`${styles['fdot']} ${inProduction ? styles.prod : styles.dev}`} />
                          {inProduction ? "En producción" : "En desarrollo"}
                        </span>
                        {hasDetail ? (
                          <span className={styles['flink']}>
                            Ver detalle <ArrowIcon />
                          </span>
                        ) : proj.url ? (
                          <a
                            href={proj.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={styles['flink']}
                            onClick={(e) => e.stopPropagation()}
                          >
                            Visitar <ArrowIcon />
                          </a>
                        ) : null}
                      </div>
                    </div>
                  </>
                );

                return hasDetail ? (
                  <Link key={proj.id} href={`/proyectos/${proj.slug}`} className={styles['fcard']}>
                    {card}
                  </Link>
                ) : (
                  <article key={proj.id} className={styles['fcard']}>
                    {card}
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 4. Soluciones para impulsar tu negocio */}
      <section className={styles.solutions}>
        <div className={styles['section-container']}>
          <div className={styles['section-header']}>
            <span className={styles['section-eyebrow']}>Servicios</span>
            <h2 className={styles['section-title']}>Soluciones para impulsar tu negocio</h2>
            <p className={styles['section-subtitle']}>
              Desarrollamos herramientas comerciales, no solo páginas bonitas.
            </p>
          </div>
          <div className={styles['solutions-grid']}>
            {solutions.map((solution, index) => (
              <div key={index} className={styles['solution-card']}>
                <div className={styles['solution-icon']}>
                  <i className={`fa-solid ${solution.icon}`}></i>
                </div>
                <h3 className={styles['solution-title']}>{solution.title}</h3>
                <p className={styles['solution-description']}>{solution.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Tecnología y desarrollo a medida */}
      <section className={styles.technology}>
        <div className={styles['section-container']}>
          <div className={styles['section-header']}>
            <span className={styles['section-eyebrow']}>Diferenciador</span>
            <h2 className={styles['section-title']}>
              No trabajamos con soluciones genéricas. Desarrollamos para las necesidades de tu negocio.
            </h2>
            <p className={styles['section-subtitle']}>
              Cada negocio tiene procesos, productos y objetivos diferentes. Por eso desarrollamos
              soluciones ecommerce personalizadas, utilizando tecnologías modernas y funcionalidades
              construidas de acuerdo con cada proyecto.
            </p>
          </div>
          <div className={styles['tech-grid']}>
            {technologies.map((tech, index) => (
              <div key={index} className={styles['tech-item']}>
                <div className={styles['tech-icon']}>
                  <i className={`fa-solid ${tech.icon}`}></i>
                </div>
                <div className={styles['tech-info']}>
                  <h3 className={styles['tech-name']}>{tech.name}</h3>
                  <p className={styles['tech-benefit']}>{tech.benefit}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Tu tienda comienza con una demo */}
      <section className={styles['demo-cta']}>
        <div className={styles['section-container']}>
          <div className={styles['demo-cta-content']}>
            <div className={styles['demo-cta-text']}>
              <span className={styles['section-eyebrow']}>Diferenciador</span>
              <h2 className={styles['section-title']}>
                Antes de desarrollar tu tienda, descubre cómo podría verse.
              </h2>
              <p className={styles['section-subtitle']}>
                Con nuestro sistema de demos automáticas puedes configurar una primera versión visual
                de tu futura tienda virtual. Añade tus productos, personaliza sus colores y explora
                el resultado antes de comenzar el desarrollo con nuestro equipo.
              </p>
              <div className={styles['demo-steps']}>
                <div className={styles['demo-step']}>
                  <i className="fa-solid fa-sliders"></i>
                  <span>Configura tu negocio y añade productos</span>
                </div>
                <div className={styles['demo-step']}>
                  <i className="fa-solid fa-palette"></i>
                  <span>Personaliza el diseño de tu futura tienda</span>
                </div>
                <div className={styles['demo-step']}>
                  <i className="fa-solid fa-share-nodes"></i>
                  <span>Publica y comparte tu demo</span>
                </div>
              </div>
              <div className={styles['demo-ctas']}>
                <Link href="/registro" className={styles['btn-primary']}>
                  Regístrate y crea tu demo gratis
                </Link>
                <Link href="/pages/crear-demos#como-funciona" className={styles['btn-secondary']}>
                  Cómo funciona
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Cómo trabajamos */}
      <section className={styles.process}>
        <div className={styles['section-container']}>
          <div className={styles['section-header']}>
            <span className={styles['section-eyebrow']}>Proceso</span>
            <h2 className={styles['section-title']}>Cómo trabajamos</h2>
            <p className={styles['section-subtitle']}>
              Un proceso profesional y organizado para llevar tu proyecto adelante.
            </p>
          </div>
          <div className={styles['process-grid']}>
            {processSteps.map((step, index) => (
              <div key={index} className={styles['process-card']}>
                <div className={styles['process-number']}>{step.number}</div>
                <h3 className={styles['process-title']}>{step.title}</h3>
                <p className={styles['process-description']}>{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. ¿Por qué elegir Nexel? */}
      <section className={styles['why-choose']}>
        <div className={styles['section-container']}>
          <div className={styles['section-header']}>
            <span className={styles['section-eyebrow']}>Ventajas</span>
            <h2 className={styles['section-title']}>¿Por qué elegir Nexel?</h2>
          </div>
          <div className={styles['why-grid']}>
            {whyChoose.map((item, index) => (
              <div key={index} className={styles['why-card']}>
                <div className={styles['why-icon']}>
                  <i className={`fa-solid ${item.icon}`}></i>
                </div>
                <h3 className={styles['why-title']}>{item.title}</h3>
                <p className={styles['why-description']}>{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Sectores en los que trabajamos */}
      <section className={styles.sectors}>
        <div className={styles['section-container']}>
          <div className={styles['section-header']}>
            <span className={styles['section-eyebrow']}>Industrias</span>
            <h2 className={styles['section-title']}>Sectores en los que trabajamos</h2>
            <p className={styles['section-subtitle']}>
              Versatilidad para adaptarnos a diferentes tipos de negocios.
            </p>
          </div>
          <div className={styles['sectors-grid']}>
            {sectors.map((sector, index) => (
              <div key={index} className={styles['sector-card']}>
                <i className={`fa-solid ${sector.icon}`}></i>
                <span>{sector.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 10. Blog y recursos */}
      <section className={styles.blog}>
        <div className={styles['section-container']}>
          <div className={styles['blog-header']}>
            <div className={styles['section-header']}>
              <span className={styles['section-eyebrow']}>Recursos</span>
              <h2 className={styles['section-title']}>Blog y recursos</h2>
              <p className={styles['section-subtitle']}>
                Artículos sobre ecommerce, desarrollo web y estrategias para tu negocio.
              </p>
            </div>
            <Link href="/blogs" className={styles['btn-secondary']}>
              Explorar el blog
            </Link>
          </div>
          {shownBlogs.length > 0 ? (
            <div className={styles['blog-grid']}>
              {shownBlogs.map((blog) => {
                const cover = getBlogCover(blog);
                return (
                  <Link
                    key={blog.id}
                    href={`/blogs/${blog.slug || blog.id}`}
                    className={styles['blog-card']}
                  >
                    <div className={styles['blog-image']}>
                      {cover ? (
                        <img src={cover} alt={blog.title} loading="lazy" decoding="async" />
                      ) : (
                        <i className="fa-solid fa-newspaper"></i>
                      )}
                    </div>
                    <div className={styles['blog-content']}>
                      {blog.featured && (
                        <span className={styles['blog-featured']}>Destacado</span>
                      )}
                      <h3 className={styles['blog-title']}>{blog.title}</h3>
                      <p className={styles['blog-excerpt']}>{blog.description}</p>
                      <span className={styles['blog-read']}>
                        Leer artículo <ArrowIcon />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className={styles['blog-empty']}>
              <i className="fa-solid fa-newspaper"></i>
              <h3>Próximamente</h3>
              <p>Estamos escribiendo nuestros primeros artículos. Vuelve pronto.</p>
            </div>
          )}
        </div>
      </section>

      {/* 11. Preguntas frecuentes */}
      <section className={styles['faq-section']}>
        <div className={styles['faq-container']}>
          <div className={styles['section-header']}>
            <span className={styles['section-eyebrow']}>Dudas</span>
            <h2 className={styles['section-title']}>Preguntas frecuentes</h2>
          </div>
          <div className={styles['faq-list']}>
            {faqs.map((faq, index) => (
              <div
                key={index}
                className={`${styles['faq-item']} ${activeFaq === index ? styles.active : ''}`}
                onClick={() => setActiveFaq(activeFaq === index ? null : index)}
              >
                <div className={styles['faq-question']}>
                  <h3>{faq.question}</h3>
                  <i className={`fa-solid fa-chevron-${activeFaq === index ? 'up' : 'down'}`}></i>
                </div>
                {activeFaq === index && (
                  <div className={styles['faq-answer']}>
                    <p dangerouslySetInnerHTML={{ __html: faq.answer }}></p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 12. CTA final y contacto */}
      <section className={styles['final-cta']}>
        <div className={styles['section-container']}>
          <div className={styles['final-cta-content']}>
            <div className={styles['final-cta-icon']}>
              <i className="fa-solid fa-rocket"></i>
            </div>
            <h2 className={styles['final-cta-title']}>
              Es momento de llevar TU NEGOCIO AL SIGUIENTE NIVEL
            </h2>
            <p className={styles['final-cta-subtitle']}>
              Cuéntanos qué necesitas y trabajemos juntos para construir una tienda virtual que
              represente tu marca y acompañe el crecimiento de tu negocio.
            </p>
            <div className={styles['final-cta-buttons']}>
              <a
                href="https://wa.me/593963328168?text=¡Hola!%20Quiero%20solicitar%20una%20propuesta%20🚀"
                target="_blank"
                className={styles['btn-primary']}
                onClick={() => analyticsEvents.whatsappClick('home_final_cta')}
              >
                <WhatsappIcon size={18} /> Solicitar una propuesta
              </a>
              <Link href="/registro" className={styles['btn-secondary']}>
                Crear una demo gratis
              </Link>
            </div>
            <div className={styles['contact-info']}>
              <p>
                También puedes contactarnos por:{' '}
                <a href="https://wa.me/593963328168" className={styles['contact-link']}>
                  WhatsApp
                </a>
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
