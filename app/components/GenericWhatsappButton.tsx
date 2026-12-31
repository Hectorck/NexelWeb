"use client";

import WhatsappIcon from "./WhatsappIcon";
import { analyticsEvents } from "@/lib/analytics";

interface GenericWhatsappButtonProps {
  message: string;
  buttonText: string;
  className?: string;
  style?: React.CSSProperties;
  location: string;
}

export default function GenericWhatsappButton({
  message,
  buttonText,
  className,
  style,
  location,
}: GenericWhatsappButtonProps) {
  const whatsappUrl = `https://wa.me/593963328168?text=${encodeURIComponent(message)}`;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      style={style}
      onClick={() => analyticsEvents.whatsappClick(location)}
      aria-label={`Contactar por WhatsApp: ${buttonText}`}
    >
      <WhatsappIcon />
      {buttonText}
    </a>
  );
}
