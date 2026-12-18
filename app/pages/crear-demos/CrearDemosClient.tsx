'use client';

import { useState } from 'react';
import Link from 'next/link';
import styles from '@/app/styles/crear-demos.module.css';
import WhatsappIcon from '@/app/components/WhatsappIcon';
import { analyticsEvents } from '@/lib/analytics';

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

const examples = [
  {
    category: 'Moda y accesorios',
    image: '/img/demo-fashion.jpg',
    description: 'Tienda de ropa con catálogo visual y estilo moderno',
  },
  {
    category: 'Tecnología',
    image: '/img/demo-tech.jpg',
    description: 'Electrónica con fichas técnicas detalladas',
  },
  {
    category: 'Belleza',
    image: '/img/demo-beauty.jpg',
    description: 'Cosméticos con imágenes elegantes y premium',
  },
  {
    category: 'Flores y regalos',
    image: '/img/demo-flowers.jpg',
    description: 'Floristería con diseño colorido y vibrante',
  },
  {
    category: 'Hogar y decoración',
    image: '/img/demo-home.jpg',
    description: 'Decoración con estilo minimalista y acogedor',
  },
];

const faqs = [
  {
    question: '¿Crear una demo tiene algún costo?',
    answer: 'No, crear una demo es completamente gratis. No hay costos ocultos ni compromisos. Puedes crear tu demo, explorar el sistema y decidir si quieres avanzar con el desarrollo de tu tienda virtual.',
  },
  {
    question: '¿Necesito conocimientos de programación?',
    answer: 'No, no necesitas conocimientos técnicos. Nuestro sistema te guía paso a paso durante todo el proceso. Solo necesitas información básica de tu negocio, fotografías de tus productos y unos minutos para comenzar.',
  },
  {
    question: '¿Puedo crear mi demo desde el teléfono?',
    answer: 'Sí, puedes crear tu demo desde cualquier dispositivo: teléfono, tablet o computadora. El sistema es responsive y se adapta perfectamente a pantallas de cualquier tamaño.',
  },
  {
    question: '¿Puedo personalizar los colores y el diseño?',
    answer: 'Sí, puedes personalizar colores, estilos y preferencias visuales para que representen tu marca. El sistema ofrece múltiples opciones de personalización para que tu demo tenga la identidad visual que buscas.',
  },
  {
    question: '¿Puedo compartir mi demo con otras personas?',
    answer: 'Sí, una vez publicada obtendrás un enlace público que puedes compartir con amigos, socios o nuestro equipo. Esto permite recibir opiniones y mostrar cómo podría verse tu negocio en internet.',
  },
  {
    question: '¿La demo es una tienda virtual definitiva?',
    answer: 'No, la demo es una visualización previa de cómo podría verse tu tienda. Para tener una tienda virtual funcional con carrito de compras, pasarela de pagos y gestión de pedidos, necesitas el desarrollo profesional de Nexel.',
  },
  {
    question: '¿Cómo puedo convertir mi demo en una tienda virtual real?',
    answer: 'Puedes contactar a nuestro equipo a través de WhatsApp o el formulario de contacto. Analizaremos tu demo y te ofreceremos una propuesta para convertirla en una tienda virtual profesional con todas las funcionalidades que necesitas.',
  },
  {
    question: '¿Estoy obligado a contratar el desarrollo con Nexel?',
    answer: 'No, crear una demo no te obliga a contratar nada. La demo es una herramienta gratuita para que visualices las posibilidades. Sin embargo, si te gusta el resultado, Nexel puede desarrollar la versión definitiva de tu tienda virtual.',
  },
];

export default function CrearDemosClient() {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  return (
    <main className={styles.main}>
      {/* 1. Hero Section */}
      <section className={styles.hero}>
        <div className={styles['hero-container']}>
          <div className={styles['hero-content']}>
            <span className={styles['hero-eyebrow']}>Imagina tu negocio con su propia tienda virtual</span>
            <h1 className={styles['hero-title']}>
              Tu negocio merece su propia tienda virtual. <span className={styles['highlight']}>Visualízala antes de crearla.</span>
            </h1>
            <p className={styles['hero-description']}>
              Crea una demo de tu futura tienda online, añade tus productos, personaliza su apariencia y descubre cómo podría verse tu negocio en internet. Sin conocimientos técnicos y completamente gratis.
            </p>
            <div className={styles['hero-ctas']}>
              <Link href="/registro" className={styles['btn-primary']}>
                Crear mi demo gratis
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

      {/* 2. Ejemplos de tiendas */}
      <section className={styles.examples}>
        <div className={styles['section-container']}>
          <div className={styles['section-header']}>
            <span className={styles['section-eyebrow']}>Así podría verse tu negocio en internet</span>
            <h2 className={styles['section-title']}>Explora ejemplos por categoría</h2>
            <p className={styles['section-subtitle']}>
              Encuentra un ejemplo de tu sector y piensa: «Así podría verse mi negocio»
            </p>
          </div>
          <div className={styles['examples-grid']}>
            {examples.map((example, index) => (
              <div
                key={index}
                className={`${styles['example-card']} ${activeCategory === example.category ? styles.active : ''}`}
                onClick={() => setActiveCategory(activeCategory === example.category ? null : example.category)}
              >
                <div className={styles['example-image']}>
                  <i className="fa-solid fa-image"></i>
                </div>
                <div className={styles['example-content']}>
                  <h3>{example.category}</h3>
                  <p>{example.description}</p>
                  <span className={styles['example-expand']}>
                    {activeCategory === example.category ? 'Cerrar' : 'Ver ejemplo'}
                    <i className={`fa-solid fa-chevron-${activeCategory === example.category ? 'up' : 'down'}`}></i>
                  </span>
                </div>
              </div>
            ))}
          </div>
          <div className={styles['examples-cta']}>
            <a
              href="https://wa.me/593963328168?text=¡Hola!%20Quiero%20ver%20una%20demo%20de%20ejemplo"
              target="_blank"
              className={styles['btn-demo']}
              onClick={() => analyticsEvents.whatsappClick('crear_demos_example')}
            >
              <WhatsappIcon size={18} /> Explorar una demo interactiva
            </a>
          </div>
        </div>
      </section>

      {/* 3. Cómo funciona en 5 pasos */}
      <section id="como-funciona" className={styles.steps}>
        <div className={styles['section-container']}>
          <div className={styles['section-header']}>
            <span className={styles['section-eyebrow']}>De tu negocio a una demo funcional</span>
            <h2 className={styles['section-title']}>En 5 simples pasos</h2>
            <p className={styles['section-subtitle']}>
              Eliminamos la percepción de que crear una demo será complicado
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

      {/* 4. Sin conocimientos técnicos */}
      <section className={styles['no-tech']}>
        <div className={styles['section-container']}>
          <div className={styles['no-tech-content']}>
            <div className={styles['no-tech-text']}>
              <span className={styles['section-eyebrow']}>Cero barreras técnicas</span>
              <h2 className={styles['section-title']}>No necesitas conocimientos de programación</h2>
              <p className={styles['section-subtitle']}>
                No necesitas saber de tecnología para imaginar tu tienda online. Nuestro sistema te guía durante el proceso. Solo necesitas información básica de tu negocio, fotografías de tus productos y unos minutos para comenzar.
              </p>
              <div className={styles['benefits-list']}>
                <div className={styles.benefit}>
                  <i className="fa-solid fa-paintbrush"></i>
                  <span>No necesitas contratar a un diseñador para visualizar una primera propuesta</span>
                </div>
                <div className={styles.benefit}>
                  <i className="fa-solid fa-code"></i>
                  <span>No necesitas conocimientos técnicos</span>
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
              <h2 className={styles['section-title']}>¿Te gustó cómo se ve? <span className={styles.highlight}>Hagámosla realidad.</span></h2>
              <p className={styles['section-subtitle']}>
                Tu demo es una primera aproximación a cómo podría verse tu negocio en internet. En Nexel podemos convertir esa idea en una tienda virtual profesional, diseñada y desarrollada según las necesidades de tu negocio.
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
              <h2 className={styles['section-title']}>Comparte tu demo y recibe opiniones</h2>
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
                    <p>{faq.answer}</p>
                  </div>
                )}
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
              Dale forma a esa idea. Crea una demo de tu negocio y descubre cómo podría verse en internet.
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
