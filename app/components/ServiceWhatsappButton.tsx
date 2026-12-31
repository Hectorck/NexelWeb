"use client";

import WhatsappIcon from "./WhatsappIcon";
import { analyticsEvents } from "@/lib/analytics";

interface ServiceWhatsappButtonProps {
  serviceTitle: string;
  className?: string;
}

export default function ServiceWhatsappButton({ serviceTitle, className }: ServiceWhatsappButtonProps) {
  const message = encodeURIComponent(`Hola! Estoy interesado en el servicio de ${serviceTitle}`);
  const whatsappUrl = `https://wa.me/593963328168?text=${message}`;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      onClick={() => analyticsEvents.whatsappClick(`service_${serviceTitle}`)}
      aria-label={`Solicitar cotización por WhatsApp para el servicio: ${serviceTitle}`}
    >
      <WhatsappIcon />
      Solicitar cotización
    </a>
  );
}
