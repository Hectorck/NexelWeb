"use client";

import WhatsappIcon from "./WhatsappIcon";
import { analyticsEvents } from "@/lib/analytics";

interface ProjectWhatsappButtonProps {
  projectName: string;
  className?: string;
}

export default function ProjectWhatsappButton({ projectName, className }: ProjectWhatsappButtonProps) {
  const message = encodeURIComponent(`Hola! Vi el proyecto ${projectName} y me interesa`);
  const whatsappUrl = `https://wa.me/593963328168?text=${message}`;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      onClick={() => analyticsEvents.whatsappClick(`project_${projectName}`)}
      aria-label={`Contactar por WhatsApp sobre el proyecto: ${projectName}`}
    >
      <WhatsappIcon />
      Hablemos
    </a>
  );
}
