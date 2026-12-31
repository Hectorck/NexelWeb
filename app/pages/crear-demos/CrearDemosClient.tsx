'use client';

import { useState } from 'react';
import Link from 'next/link';
import styles from '@/app/styles/crear-demos.module.css';
import WhatsappIcon from '@/app/components/WhatsappIcon';
import { analyticsEvents } from '@/lib/analytics';
import type { Project } from '@/lib/portfolio-types';

const ArrowIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M12 5l7 7-7 7" />
  </svg>
);

const steps = [
  {
    number: '01',
    title: 'Registra tu negocio',
    description: 'Crea tu cuenta y proporciona la información básica de tu negocio.',
    icon: 'fa-user-plus',
  },
  {
    number: '02',
    title: 'Añade tus productos',
    description: 'Incorpora fotografías, nombres, precios y descripciones de tus productos.',
    icon: 'fa-box',
  },
  {
    number: '03',
    title: 'Personaliza tu diseño',
    description: 'Elige colores, estilos y preferencias visuales para representar tu marca.',
    icon: 'fa-palette',
  },
  {
    number: '04',
    title: 'Genera tu demo',
    description: 'Visualiza cómo se verá tu futura tienda virtual en cuestión de minutos.',
    icon: 'fa-eye',
  },
  {
    number: '05',
    title: 'Comparte tu resultado',
    description: 'Obtén un enlace público y comparte tu demo con amigos, socios o nuestro equipo.',
    icon: 'fa-share-nodes',
  },
];

const faqs = [
  {
    question: '¿Cuánto cuesta crear una tienda virtual en Ecuador?',
    answer: 'Crear la demo es completamente gratis. El costo del desarrollo de la tienda virtual definitiva depende del alcance del proyecto y se define en una propuesta personalizada según las funcionalidades que necesite tu negocio.',
  },
  {
    question: '¿Puedo crear una demo antes de contratar el desarrollo?',
    answer: 'Sí, ese es justamente el objetivo del sistema de demos: visualizar cómo podría verse tu tienda virtual antes de invertir en el desarrollo. La demo no te obliga a contratar nada.',
  },
  {
    question: '¿Necesito conocimientos de programación para crear mi demo?',
    answer: 'No. El sistema de demos te guía paso a paso y no requiere ningún conocimiento técnico. Solo necesitas información básica de tu negocio, fotos de tus productos y unos minutos para empezar.',
  },
  {
    question: '¿La demo sirve para vender productos de verdad?',
    answer: 'No, la demo es una visualización previa de tu futura tienda. Para vender con carrito de compras, pasarela de pagos y gestión de pedidos necesitas el desarrollo profesional de Nexel.',
  },
  {
    question: '¿Puedo personalizar los colores y el diseño de mi tienda?',
    answer: 'Sí, puedes personalizar colores, estilos y preferencias visuales para que la demo represente la identidad de tu marca.',
  },
  {
    question: '¿Cómo convierto mi demo en una tienda virtual real?',
    answer: 'Contáctanos por WhatsApp o con el formulario de contacto. Analizamos tu demo y te presentamos una propuesta para convertirla en una tienda virtual profesional con todas las funcionalidades.',
  },
  {
    question: '¿En cuánto tiempo puedo tener mi tienda virtual funcionando?',
    answer: 'La demo la tienes en minutos. El tiempo del desarrollo definitivo depende del alcance del proyecto y se acuerda en la propuesta. Conoce nuestros servicios de desarrollo web para más detalles.',
  },
  {
    question: '¿La tienda virtual estará optimizada para Google?',
    answer: 'Sí. Las tiendas que desarrollamos en Nexel se construyen con estructura SEO técnica, contenido optimizado y herramientas de medición para mejorar tu visibilidad en buscadores.',
  },
];

export default function CrearDemosClient({ projects = [] }: { projects?: Project[] }) {
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  return (
    <main className={styles.main}>
      {/* 1. Hero Section */}
      <section className={styles.hero}>
        <div className={styles['hero-container']}>
          <div className={styles['hero-content']}>
            <span className={styles['hero-eyebrow']}>Desarrollo de tiendas virtuales para negocios en Ecuador</span>
            <h1 className={styles['hero-title']}>
              Crea tu tienda virtual en Ecuador. <span className={styles['highlight']}>Visualiza tu demo gratis.</span>
            </h1>
            <p className={styles['hero-description']}>
              Imagina tu negocio con su propia tienda online: añade tus productos, personaliza el diseño y descubre cómo podría verse en internet. Crea una demo gratis, sin conocimientos técnicos y sin compromiso.
            </p>
            <div className={styles['hero-ctas']}>
              <Link href="/registro" className={styles['btn-primary']}>
                Regístrate y crea tu demo gratis
              </Link>
              <Link href="#como-funciona" className={styles['btn-secondary']}>
                Ver cómo funciona
              </Link>
            </div>
            <div className={styles['hero-indicators']}>
              <div className={styles.indicator}>
                <i className="fa-solid fa-check-circle"></i>
                <span>Gratis y sin compromiso</span>
              </div>
              <div className={styles.indicator}>
                <i className="fa-solid fa-check-circle"></i>
                <span>Configuración sencilla</span>
              </div>
              <div className={styles.indicator}>
                <i className="fa-solid fa-check-circle"></i>
                <span>Desde tu teléfono o computadora</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Cómo funciona en 5 pasos */}
      <section id="como-funciona" className={styles.steps}>
        <div className={styles['section-container']}>
          <div className={styles['section-header']}>
            <span className={styles['section-eyebrow']}>De tu negocio a una tienda online</span>
            <h2 className={styles['section-title']}>Cómo crear tu tienda virtual en 5 pasos</h2>
            <p className={styles['section-subtitle']}>
              El proceso para crear tu demo es sencillo y no requiere conocimientos técnicos
            </p>
          </div>
          <div className={styles['steps-grid']}>
            {steps.map((step, index) => (
              <div key={index} className={styles['step-card']}>
                <div className={styles['step-number']}>{step.number}</div>
                <div className={styles['step-icon']}>
                  <i className={`fa-solid ${step.icon}`}></i>
                </div>
                <h3 className={styles['step-title']}>{step.title}</h3>
                <p className={styles['step-description']}>{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Tiendas virtuales reales */}
      {projects.length > 0 && (
        <section className={styles.projects}>
          <div className={styles['section-container']}>
            <div className={styles['section-header']}>
              <span className={styles['section-eyebrow']}>Trabajo real, no mockups</span>
              <h2 className={styles['section-title']}>Tiendas virtuales creadas por Nexel en Ecuador</h2>
              <p className={styles['section-subtitle']}>
                Estos son algunos de los negocios que ya tienen su tienda online desarrollada por nuestro equipo
              </p>
            </div>
            <div className={styles['projects-grid']}>
              {projects.map((project) => (
                <Link key={project.id} href={`/proyectos/${project.slug}`} className={styles['project-card']}>
                  <div className={styles['project-card-img']}>
                    <picture>
                      {project.coverImageMobile && (
                        <source media="(max-width: 768px)" srcSet={project.coverImageMobile} />
                      )}
                      <img src={project.coverImage} alt={project.name} loading="lazy" />
                    </picture>
                  </div>
                  <div className={styles['project-card-body']}>
                    <h3 className={styles['project-card-name']}>{project.name}</h3>
                    <p className={styles['project-card-meta']}>
                      {[project.category, project.tags?.slice(0, 2).join(' · ')].filter(Boolean).join(' · ')}
                    </p>
                    <span className={styles['project-card-link']}>
                      Ver proyecto <ArrowIcon />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
            <div className={styles['projects-cta']}>
              <Link href="/proyectos" className={styles['btn-secondary']}>
                Ver todos los proyectos
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* 4. Sin conocimientos técnicos */}
      <section className={styles['no-tech']}>
        <div className={styles['section-container']}>
          <div className={styles['no-tech-content']}>
            <div className={styles['no-tech-text']}>
              <span className={styles['section-eyebrow']}>Cero barreras técnicas</span>
              <h2 className={styles['section-title']}>No necesitas saber programar para crear tu demo</h2>
              <p className={styles['section-subtitle']}>
                La demo es solo una prueba visual de cómo podría verse tu negocio: no necesitas conocimientos técnicos ni contratar a un diseñador. Solo necesitas información básica de tu negocio, fotografías de tus productos y unos minutos para comenzar.
              </p>
              <div className={styles['benefits-list']}>
                <div className={styles.benefit}>
                  <i className="fa-solid fa-paintbrush"></i>
                  <span>No necesitas contratar a un diseñador para visualizar una primera propuesta</span>
                </div>
                <div className={styles.benefit}>
                  <i className="fa-solid fa-code"></i>
                  <span>No necesitas conocimientos técnicos ni de programación</span>
                </div>
                <div className={styles.benefit}>
                  <i className="fa-solid fa-mobile-screen"></i>
                  <span>Puedes hacerlo desde tu teléfono</span>
                </div>
              </div>
            </div>
            <div className={styles['no-tech-icon']}>
              <i className="fa-solid fa-laptop-code"></i>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Tu demo es el comienzo */}
      <section className={styles['next-step']}>
        <div className={styles['section-container']}>
          <div className={styles['next-step-content']}>
            <div className={styles['next-step-text']}>
              <span className={styles['section-eyebrow']}>Convierte tu idea en realidad</span>
              <h2 className={styles['section-title']}>De tu demo a tu <span className={styles.highlight}>tienda virtual profesional</span></h2>
              <p className={styles['section-subtitle']}>
                Tu demo es una primera aproximación a cómo podría verse tu negocio en internet. En Nexel, agencia de desarrollo web en Ecuador, convertimos esa idea en una tienda virtual profesional, diseñada y desarrollada según las necesidades de tu negocio.
              </p>
              <div className={styles['next-steps-list']}>
                <div className={styles['next-step-item']}>
                  <div className={styles['next-step-icon']}>
                    <i className="fa-solid fa-wand-magic-sparkles"></i>
                  </div>
                  <div>
                    <h4>Diseño personalizado</h4>
                    <p>Adaptamos la experiencia visual a tu marca</p>
                  </div>
                </div>
                <div className={styles['next-step-item']}>
                  <div className={styles['next-step-icon']}>
                    <i className="fa-solid fa-cogs"></i>
                  </div>
                  <div>
                    <h4>Desarrollo a medida</h4>
                    <p>Implementamos funcionalidades utilizando tecnologías modernas</p>
                  </div>
                </div>
                <div className={styles['next-step-item']}>
                  <div className={styles['next-step-icon']}>
                    <i className="fa-solid fa-handshake"></i>
                  </div>
                  <div>
                    <h4>Acompañamiento profesional</h4>
                    <p>Nuestro equipo trabaja contigo para llevar tu ecommerce a producción</p>
                  </div>
                </div>
              </div>
              <a
                href="https://wa.me/593963328168?text=¡Hola!%20Quiero%20desarrollar%20mi%20tienda%20virtual%20🚀"
                target="_blank"
                className={styles['btn-primary']}
                onClick={() => analyticsEvents.whatsappClick('crear_demos_develop')}
              >
                <WhatsappIcon size={18} /> Quiero desarrollar mi tienda virtual
              </a>
              <p className={styles['next-step-note']}>
                ¿Quieres conocer todo lo que incluye?{' '}
                <Link href="/servicios">Explora nuestros servicios de desarrollo web</Link>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Comparte tu demo */}
      <section className={styles.share}>
        <div className={styles['section-container']}>
          <div className={styles['share-content']}>
            <div className={styles['share-icon']}>
              <i className="fa-solid fa-share-from-square"></i>
            </div>
            <div className={styles['share-text']}>
              <span className={styles['section-eyebrow']}>Difusión orgánica</span>
              <h2 className={styles['section-title']}>Comparte la demo de tu tienda online</h2>
              <p className={styles['section-subtitle']}>
                Tu tienda no tiene que quedarse solo contigo. Una vez publicada tu demo, podrás compartir el enlace para que otras personas visualicen tu propuesta.
              </p>
              <div className={styles['share-benefits']}>
                <div className={styles['share-benefit']}>
                  <i className="fa-solid fa-comments"></i>
                  <span>Recibir opiniones de familiares o socios</span>
                </div>
                <div className={styles['share-benefit']}>
                  <i className="fa-solid fa-eye"></i>
                  <span>Mostrar cómo podría verse tu negocio</span>
                </div>
                <div className={styles['share-benefit']}>
                  <i className="fa-solid fa-users"></i>
                  <span>Compartir tu idea con el equipo de Nexel</span>
                </div>
                <div className={styles['share-benefit']}>
                  <i className="fa-solid fa-chart-line"></i>
                  <span>Empezar a conversar sobre el desarrollo definitivo</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Preguntas frecuentes */}
      <section className={styles.faq}>
        <div className={styles['section-container']}>
          <div className={styles['section-header']}>
            <span className={styles['section-eyebrow']}>Resolvemos tus dudas</span>
            <h2 className={styles['section-title']}>Preguntas sobre crear una tienda virtual</h2>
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
                <div className={styles['faq-answer']}>
                  <p>{faq.answer}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. CTA Final */}
      <section className={styles['final-cta']}>
        <div className={styles['section-container']}>
          <div className={styles['final-cta-content']}>
            <div className={styles['final-cta-icon']}>
              <i className="fa-solid fa-rocket"></i>
            </div>
            <h2 className={styles['final-cta-title']}>
              Tu próxima tienda virtual comienza con una idea
            </h2>
            <p className={styles['final-cta-subtitle']}>
              Dale forma a esa idea. Crea una demo de tu negocio y descubre cómo podría verse tu tienda virtual en internet. Desarrollo de ecommerce para negocios en Ecuador.
            </p>
            <Link href="/registro" className={styles['btn-primary']}>
              Crear mi demo gratis
            </Link>
            <p className={styles['final-cta-note']}>
              Sin compromiso. Sin conocimientos técnicos.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
