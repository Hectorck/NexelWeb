'use client';

import { useState } from 'react';
import Link from 'next/link';
import styles from '@/app/styles/home.module.css';
import type { Project } from '@/lib/portfolio-types';
import WhatsappIcon from './WhatsappIcon';
import { analyticsEvents } from '@/lib/analytics';

const ArrowIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M12 5l7 7-7 7" />
  </svg>
);

export default function Home({ projects = [] }: { projects?: Project[] }) {
  const [activeAdminView, setActiveAdminView] = useState('productos');
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const featured = projects.filter((p) => p.featured);
  const shownProjects = (featured.length > 0 ? featured : projects).slice(0, 6);

  const adminViews = {
    productos: { id: 'img-productos', img: '/img/vistaProducto1.webp', alt: 'Vista de Productos' },
    inventario: { id: 'img-inventario', img: '/img/vistaInventarios.webp', alt: 'Vista de Inventario' },
    pedidos: { id: 'img-pedidos', img: '/img/vistaPedido.webp', alt: 'Vista de Pedidos' },
  };



  const faqs = [
    {
      question: '¿Lo que desarrollan tiene algún límite?',
      answer: 'No, lo que creamos no tiene límite. Desarrollamos la tienda virtual que usted desea, completamente personalizada a sus ideas, estilo y objetivos de venta. Para esto le sugiero revisar la sección "Servicio" que se encuentra en la misma página'
    },
    {
      question: '¿Cuánto tiempo tarda en entregarse una tienda virtual?',
      answer: 'El tiempo depende de la complejidad del proyecto. En promedio, una tienda virtual se entrega en 5-7 días hábiles, con comunicación constante durante el proceso.'
    },
    {
      question: '¿Puedo administrar mi tienda yo mismo después?',
      answer: 'Sí. Una vez entregada, la tienda queda totalmente bajo su control. Además, le enseñamos cómo subir productos, cambiar precios, revisar pedidos fácilmente e incluso crear blogs desde su panel de administración.'
    },
    {
      question: '¿Ofrecen soporte técnico luego de la entrega?',
      answer: 'Claro. Incluimos un período de soporte gratuito de una semana posterior a la entrega para asegurarnos de que todo funcione correctamente y resolver cualquier duda que tenga. Pasado ese tiempo si se cobra un monto adicional al mes.'
    },
    {
      question: '¿Puedo pedir funciones extra más adelante?',
      answer: 'Por supuesto. Podemos añadir nuevas funciones en cualquier momento: integración con pagos, chat en vivo, análisis de ventas y mucho más. Eso sí, esas funciones requieren un pago extra.'
    }
  ];

  return (
    <main className={styles.main}>
      {/* Hero Section */}
      <section className={`${styles.section} ${styles['main-section']}`}>
        <div className={styles['text-main']}>
          <h1>TU NEGOCIO AL SIGUIENTE NIVEL</h1>
          <p>
            Creamos tiendas virtuales personalizadas, donde podrás crear productos,
            gestionar pedidos, transacciones de compras, etc. Y todo eso desde cualquier lugar.
          </p>
          <Link href="/servicios" className={styles['main-btn']}>
            Conoce más aquí
          </Link>
        </div>

        <div className={styles['role-content']}>
          {/* Customer Role */}
          <div className={styles['role']}>
            <h2>Rol del cliente</h2>
            <div className={styles['role1-content']}>
              <div className={styles['role-item']}>
                <a href="#"><i className="fa-solid fa-magnifying-glass"></i><h2>Buscar</h2></a>
              </div>
              <div className={styles['role-item']}>
                <a href="#"><i className="fa-solid fa-cart-shopping"></i><h2>Comprar</h2></a>
              </div>
              <div className={styles['role-item']}>
                <a href="#"><i className="fa-solid fa-credit-card"></i><h2>Pagar</h2></a>
              </div>
              <div className={styles['role-item']}>
                <a href="#"><i className="fa-solid fa-bookmark"></i><h2>Guardar</h2></a>
              </div>
              <div className={styles['role-item']}>
                <a href="#"><i className="fa-solid fa-comment"></i><h2>Comentar</h2></a>
              </div>
            </div>
          </div>

          {/* Admin Role */}
          <div className={styles['role']}>
            <h2>Rol del administrador</h2>
            <div className={styles['role2-content']}>
              <div className={styles['role-item']}>
                <a href="#"><i className="fa-solid fa-user"></i><h2>Clientes</h2></a>
              </div>
              <div className={styles['role-item']}>
                <a href="#"><i className="fa-solid fa-box"></i><h2>Pedidos</h2></a>
              </div>
              <div className={styles['role-item']}>
                <a href="#"><i className="fa-solid fa-cubes"></i><h2>Productos</h2></a>
              </div>
              <div className={styles['role-item']}>
                <a href="#"><i className="fa-solid fa-money-bill"></i><h2>Transacciones</h2></a>
              </div>
              <div className={styles['role-item']}>
                <a href="#"><i className="fa-solid fa-blog"></i><h2>Blogs</h2></a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Admin View Section */}
      <section className={styles['admin-view-section']}>
        <div className={styles['admin-view-container']}>
          <div className={styles['admin-view-buttons']}>
            {Object.entries(adminViews).map(([key]) => (
              <button
                key={key}
                className={`${styles['view-btn']} ${activeAdminView === key ? styles.active : ''}`}
                onClick={() => setActiveAdminView(key)}
              >
                Vista {key.charAt(0).toUpperCase() + key.slice(1)}
              </button>
            ))}
          </div>

          <div className={styles['admin-view-images']}>
            {Object.entries(adminViews).map(([key, view]) =>
              activeAdminView === key ? (
                <img
                  key={key}
                  id={view.id}
                  src={view.img}
                  alt={view.alt}
                  className={`${styles['view-image']} ${styles.active}`}
                  loading="lazy"
                  decoding="async"
                />
              ) : null
            )}
          </div>

          <div className={styles['admin-view-text']}>
            <h2>Con tu tienda virtual, tendrás el control total de tu negocio.</h2>
            <p>
              Crea, gestiona y haz crecer tus ventas sin depender de nadie.
              Todo desde una plataforma intuitiva, moderna y adaptada a ti.
            </p>
            <a
              href="https://wa.me/593963328168?text=¡Hola!%20Estoy%20interesado%20en%20una%20tienda%20virtual%20🚀"
              target="_blank"
              className={styles['cta-whatsapp']}
              onClick={() => analyticsEvents.whatsappClick('home_admin_view')}
            >
              <WhatsappIcon size={17} /> Habla con nosotros
            </a>
          </div>
        </div>
      </section>

      {/* Featured Projects Section */}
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
                  Una selección de lo mejor que hemos construido para nuestros clientes.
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
                        <img src={proj.coverImage} alt={proj.name} loading="lazy" decoding="async" />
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

      {/* About Section */}
      <section className={styles['about-section']}>
        <div className={styles['about-container']}>
          <div className={styles['about-text']}>
            <h2>¿Quiénes somos?</h2>
            <p>
              Somos un grupo de <strong>3 desarrolladores</strong> con amplia experiencia creando
              <strong> tiendas virtuales</strong> para emprendedores que buscan vender más,
              atraer nuevos clientes y llevar su marca al siguiente nivel.
            </p>
          </div>
          <div className={styles['about-icon']}>
            <i className="fa-solid fa-users"></i>
          </div>
          <Link href="/pages/aboutus" className={styles['about-btn']}>
            Conoce más sobre nosotros
          </Link>
        </div>
      </section>

      {/* FAQ Section */}
      <section className={styles['faq-section']}>
        <div className={styles['faq-container']}>
          <h2>Preguntas Frecuentes</h2>
          <div className={styles['faq-list']}>
            {faqs.map((faq, index) => (
              <div key={index} className={styles['faq-item']}>
                <h3
                  className={styles['faq-question']}
                  onClick={() => setActiveFaq(activeFaq === index ? null : index)}
                >
                  {faq.question}
                  <i className={`fa-solid fa-chevron-${activeFaq === index ? 'up' : 'down'}`}></i>
                </h3>
                {activeFaq === index && (
                  <p className={styles['faq-answer']}>{faq.answer}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
