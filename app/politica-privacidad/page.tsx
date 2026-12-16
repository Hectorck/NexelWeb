import Link from "next/link";

export const metadata = {
  title: "Política de Privacidad | Nexel",
  description: "Política de privacidad y términos de uso de Nexel, incluyendo el funcionamiento de las demos automáticas.",
};

const SECCIONES = [
  { id: "introduccion", titulo: "1. Introducción" },
  { id: "datos", titulo: "2. Datos que recopilamos" },
  { id: "demos", titulo: "3. Creación de demos automáticas" },
  { id: "uso", titulo: "4. Cómo usamos tus datos" },
  { id: "almacenamiento", titulo: "5. Almacenamiento y seguridad" },
  { id: "compartir", titulo: "6. Con quién compartimos datos" },
  { id: "cookies", titulo: "7. Cookies" },
  { id: "derechos", titulo: "8. Tus derechos" },
  { id: "menores", titulo: "9. Menores de edad" },
  { id: "propiedad", titulo: "10. Propiedad intelectual y contenido" },
  { id: "responsabilidad", titulo: "11. Limitación de responsabilidad" },
  { id: "terminacion", titulo: "12. Terminación" },
  { id: "cambios", titulo: "13. Cambios a esta política" },
  { id: "contacto", titulo: "14. Contacto" },
];

export default function PoliticaPrivacidadPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-200">
      {/* Header */}
      <header className="border-b border-white/10">
        <div className="max-w-4xl mx-auto px-4 py-6 flex items-center justify-between">
          <Link href="/" className="text-xl font-black text-white">
            Nexel
          </Link>
          <Link
            href="/"
            className="text-sm text-slate-400 hover:text-white transition"
          >
            ← Volver al inicio
          </Link>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-12">
        <h1 className="text-3xl md:text-4xl font-black text-white mb-2">
          Política de Privacidad
        </h1>
        <p className="text-slate-400 mb-8">
          Última actualización: diciembre de 2026
        </p>

        {/* Índice */}
        <nav className="bg-white/5 border border-white/10 rounded-2xl p-5 mb-10">
          <p className="text-sm font-bold text-white mb-3">Contenido</p>
          <div className="grid sm:grid-cols-2 gap-x-6 gap-y-1.5">
            {SECCIONES.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className="text-sm text-slate-400 hover:text-cyan-300 transition"
              >
                {s.titulo}
              </a>
            ))}
          </div>
        </nav>

        <div className="space-y-10 text-[15px] leading-relaxed">
          {/* 1 */}
          <section id="introduccion" className="scroll-mt-24">
            <h2 className="text-xl font-bold text-white mb-3">1. Introducción</h2>
            <p>
              Nexel (&quot;nosotros&quot;, &quot;la plataforma&quot;) es un servicio de creación de
              páginas web y demos de tiendas virtuales. Esta política explica qué datos
              recopilamos, cómo los usamos y cuáles son tus derechos. Al registrarte o usar
              la plataforma, aceptas esta política.
            </p>
          </section>

          {/* 2 */}
          <section id="datos" className="scroll-mt-24">
            <h2 className="text-xl font-bold text-white mb-3">2. Datos que recopilamos</h2>
            <ul className="list-disc pl-6 space-y-2 text-slate-300">
              <li>
                <strong className="text-white">Datos de cuenta:</strong> correo electrónico y
                contraseña (esta última almacenada de forma segura por Firebase Authentication,
                nunca en texto plano por nuestra parte).
              </li>
              <li>
                <strong className="text-white">Datos del negocio o demo:</strong> nombre del
                negocio, descripción, logo, productos (nombres, precios, descuentos, stock,
                imágenes, descripciones, características), categorías, marcas, datos de
                contacto del negocio (teléfono, WhatsApp, dirección, coordenadas, horario),
                redes sociales y configuración de diseño (colores, orden de elementos).
              </li>
              <li>
                <strong className="text-white">Datos de uso:</strong> páginas visitadas,
                interacciones con la plataforma y eventos de analítica interna que nos ayudan
                a mejorar el servicio.
              </li>
            </ul>
          </section>

          {/* 3 — Demos automáticas */}
          <section id="demos" className="scroll-mt-24">
            <h2 className="text-xl font-bold text-white mb-3">
              3. Creación de demos automáticas
            </h2>
            <div className="bg-cyan-500/10 border border-cyan-500/30 rounded-2xl p-5 space-y-3">
              <p>
                Nexel permite crear <strong className="text-white">demos automáticas</strong>:
                páginas de muestra generadas automáticamente a partir de la información que
                ingresas en el asistente paso a paso (productos, categorías, diseño y
                configuración).
              </p>
              <ul className="list-disc pl-6 space-y-2 text-slate-300">
                <li>
                  Las demos se publican en una URL pública con formato{" "}
                  <code className="text-cyan-300">/demo/tu-negocio</code> y son visibles para
                  cualquier persona que tenga el enlace.
                </li>
                <li>
                  El contenido de tu demo (textos, precios, imágenes, datos de contacto) es de
                  tu exclusiva responsabilidad. Nexel no verifica ni garantiza la exactitud,
                  legalidad o disponibilidad de la información publicada.
                </li>
                <li>
                  Nexel puede contactarte a través del correo o teléfono registrados para
                  ofrecerte la conversión de tu demo en una página web profesional o servicios
                  relacionados. Estos mensajes son opcionales y puedes solicitar que no te
                  contactemos nuevamente.
                </li>
                <li>
                  Las demos son ejemplos de demostración y no constituyen una tienda en
                  operación ni un servicio de ventas en línea. No procesan pagos reales.
                </li>
                <li>
                  Nexel se reserva el derecho de despublicar o eliminar demos que contengan
                  contenido ilegal, fraudulento, difamatorio, que infrinja derechos de terceros
                  o que violen los términos de esta política.
                </li>
                <li>
                  Los datos de contacto que publiques en tu demo (teléfono, WhatsApp, correo)
                  serán visibles públicamente para los visitantes de la demo.
                </li>
              </ul>
            </div>
          </section>

          {/* 4 */}
          <section id="uso" className="scroll-mt-24">
            <h2 className="text-xl font-bold text-white mb-3">4. Cómo usamos tus datos</h2>
            <ul className="list-disc pl-6 space-y-2 text-slate-300">
              <li>Operar y mantener tu cuenta y tus demos.</li>
              <li>Mostrar tu demo públicamente en la URL asignada.</li>
              <li>Comunicarnos contigo sobre tu cuenta, soporte o servicios de Nexel.</li>
              <li>Mejorar la plataforma mediante analítica de uso agregada.</li>
              <li>Cumplir obligaciones legales aplicables.</li>
            </ul>
            <p className="mt-3">
              <strong className="text-white">No vendemos ni alquilamos tus datos personales</strong>{" "}
              a terceros con fines publicitarios.
            </p>
          </section>

          {/* 5 */}
          <section id="almacenamiento" className="scroll-mt-24">
            <h2 className="text-xl font-bold text-white mb-3">5. Almacenamiento y seguridad</h2>
            <p>
              Tus datos se almacenan en Firebase / Google Cloud Platform, que aplica
              cifrado en tránsito (HTTPS) y en reposo. Implementamos medidas técnicas y
              organizativas razonables para proteger tu información, aunque ningún sistema
              es 100% seguro.
            </p>
          </section>

          {/* 6 */}
          <section id="compartir" className="scroll-mt-24">
            <h2 className="text-xl font-bold text-white mb-3">6. Con quién compartimos datos</h2>
            <p>
              Solo compartimos datos con proveedores estrictamente necesarios para operar el
              servicio: Firebase/Google (base de datos y autenticación), OpenStreetMap (tiles
              del mapa de ubicación) y Google Calendar (si agendas una sesión de
              acompañamiento). Estos proveedores actúan como encargados del tratamiento bajo
              sus propias políticas de privacidad.
            </p>
          </section>

          {/* 7 */}
          <section id="cookies" className="scroll-mt-24">
            <h2 className="text-xl font-bold text-white mb-3">7. Cookies</h2>
            <p>
              Usamos cookies y almacenamiento local del navegador para mantener tu sesión
              iniciada y recordar preferencias (como el carrito de tu demo). No usamos cookies
              publicitarias de terceros.
            </p>
          </section>

          {/* 8 */}
          <section id="derechos" className="scroll-mt-24">
            <h2 className="text-xl font-bold text-white mb-3">8. Tus derechos</h2>
            <p>Puedes solicitar en cualquier momento:</p>
            <ul className="list-disc pl-6 space-y-2 text-slate-300 mt-2">
              <li>Acceso a los datos que tenemos sobre ti.</li>
              <li>Rectificación de datos incorrectos o incompletos.</li>
              <li>Eliminación de tu cuenta y todos tus datos (incluyendo demos publicadas).</li>
              <li>Oposición al contacto comercial por parte de Nexel.</li>
            </ul>
            <p className="mt-3">
              Para ejercer estos derechos escríbenos por WhatsApp al número indicado en la
              sección de contacto.
            </p>
          </section>

          {/* 9 */}
          <section id="menores" className="scroll-mt-24">
            <h2 className="text-xl font-bold text-white mb-3">9. Menores de edad</h2>
            <p>
              La plataforma no está dirigida a menores de 18 años. No recopilamos
              intencionalmente datos de menores. Si detectamos una cuenta de un menor, será
              eliminada.
            </p>
          </section>

          {/* 10 */}
          <section id="propiedad" className="scroll-mt-24">
            <h2 className="text-xl font-bold text-white mb-3">
              10. Propiedad intelectual y contenido
            </h2>
            <ul className="list-disc pl-6 space-y-2 text-slate-300">
              <li>
                La plataforma, su código, diseño, plantillas y funcionalidades son propiedad
                de Nexel y están protegidas por derechos de autor.
              </li>
              <li>
                El contenido que tú publicas en tu demo (textos, imágenes de productos,
                marcas, logos) sigue siendo de tu propiedad. Nos otorgas una licencia limitada
                para mostrarlo únicamente como parte de tu demo en la plataforma.
              </li>
              <li>
                No puedes usar la plataforma para publicar contenido que infrinja derechos de
                autor, marcas registradas o cualquier derecho de terceros.
              </li>
              <li>
                Al crear una demo, aceptas que Nexel pueda mostrarla como ejemplo del
                servicio y utilizar capturas o referencias de ella con fines comerciales, sin
                que ello implique cesión de tus derechos sobre el contenido.
              </li>
            </ul>
          </section>

          {/* 11 */}
          <section id="responsabilidad" className="scroll-mt-24">
            <h2 className="text-xl font-bold text-white mb-3">
              11. Limitación de responsabilidad
            </h2>
            <p>
              Las demos se proporcionan &quot;tal cual&quot; con fines demostrativos. Nexel no
              garantiza que la demo funcione de forma ininterrumpida, libre de errores, o que
              genere ventas. No somos responsables por decisiones comerciales tomadas con base
              en la información publicada en una demo, ni por daños indirectos derivados del
              uso de la plataforma. Nuestra responsabilidad total se limita al monto que hayas
              pagado por el servicio en los últimos 12 meses (si aplica).
            </p>
          </section>

          {/* 12 */}
          <section id="terminacion" className="scroll-mt-24">
            <h2 className="text-xl font-bold text-white mb-3">12. Terminación</h2>
            <p>
              Puedes eliminar tu cuenta y demos en cualquier momento desde la configuración.
              Nexel puede suspender o terminar cuentas que violen esta política, la ley o los
              derechos de terceros, con o sin previo aviso según la gravedad de la infracción.
            </p>
          </section>

          {/* 13 */}
          <section id="cambios" className="scroll-mt-24">
            <h2 className="text-xl font-bold text-white mb-3">13. Cambios a esta política</h2>
            <p>
              Podemos actualizar esta política ocasionalmente. Los cambios sustanciales se
              notificarán por correo electrónico o mediante un aviso visible en la plataforma.
              El uso continuado del servicio tras los cambios implica aceptación de la nueva
              versión.
            </p>
          </section>

          {/* 14 */}
          <section id="contacto" className="scroll-mt-24">
            <h2 className="text-xl font-bold text-white mb-3">14. Contacto</h2>
            <p>
              Para consultas sobre esta política o para ejercer tus derechos, contáctanos por
              WhatsApp:
            </p>
            <a
              href="https://wa.me/593963328168?text=Hola!%20Tengo%20una%20consulta%20sobre%20la%20pol%C3%ADtica%20de%20privacidad"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 mt-3 px-5 py-3 rounded-xl bg-green-600 hover:bg-green-700 text-white font-semibold transition"
            >
              💬 WhatsApp: +593 96 332 8168
            </a>
          </section>
        </div>
      </div>

      {/* Footer mini */}
      <footer className="border-t border-white/10 mt-16">
        <div className="max-w-4xl mx-auto px-4 py-6 text-center text-sm text-slate-500">
          <p>© 2026 Nexel. Todos los derechos reservados.</p>
        </div>
      </footer>
    </div>
  );
}
