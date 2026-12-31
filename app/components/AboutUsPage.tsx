'use client';

import Image from 'next/image';
import styles from '@/app/styles/aboutus.module.css';

interface TeamMember {
  name: string;
  role: string;
  bio: string;
  image: string;
}

export default function AboutUsPage() {
  const teamMembers: TeamMember[] = [
  {
    name: 'Héctor Cobeña',
    role: 'Founder, Tech Lead & Client Relations',
    bio: 'Lidera la arquitectura técnica y la atención directa con cada cliente, transformando sus ideas en tiendas virtuales modernas y optimizadas para resultados reales.',
    image: '/img/int_01.webp'
  },
  {
    name: 'Alexander Nieves',
    role: 'UI/UX Designer & Mobile Developer',
    bio: 'Encargado de la experiencia visual y del desarrollo de aplicaciones móviles, llevando tiendas virtuales al ecosistema móvil con interfaces estéticas e intuitivas.',
    image: '/img/iint3.webp'
  },
  {
    name: 'Noemí García',
    role: 'Content & Operations Specialist',
    bio: 'Encargada de la estrategia de contenidos digitales, la gestión operativa y la comunicación de nuestros servicios para conectar con nuevos clientes.',
    image: '/img/int_02.webp'
  }
]

  return (
    <main className={styles.aboutus} style={{backgroundColor: "black"}}>
      {/* Intro Section */}
      <section className={styles['aboutus-intro']}>
        <h1>¿Quiénes Somos?</h1>
        <p>
          Somos un equipo apasionado por el desarrollo web, el diseño moderno y las soluciones tecnológicas
          que ayudan a los emprendedores a visualizar su tienda antes de crearla.
        </p>
        <p>
          Nuestro objetivo es brindarte una tienda virtual atractiva, funcional y fácil de gestionar,
          para que vendas más y tengas más clientes.
        </p>
      </section>

      {/* Team Section */}
      <section className={styles.team}>
        <h2>Conoce a Nuestro Equipo</h2>
        <div className={styles['team-container']}>
          {teamMembers.map((member, index) => (
            <div key={index} className={styles['team-member']}>
              <img src={member.image} alt={member.name} />
              <h3>{member.name}</h3>
              <p className={styles.role}>{member.role}</p>
              <p className={styles.bio}>{member.bio}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
