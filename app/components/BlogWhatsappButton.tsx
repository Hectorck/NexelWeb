"use client";

import WhatsappIcon from "./WhatsappIcon";
import { analyticsEvents } from "@/lib/analytics";

interface BlogWhatsappButtonProps {
  phone: string;
  message: string;
  label: string;
  className?: string;
  style?: React.CSSProperties;
  blogTitle: string;
}

export default function BlogWhatsappButton({
  phone,
  message,
  label,
  className,
  style,
  blogTitle,
}: BlogWhatsappButtonProps) {
  const whatsappUrl = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      style={style}
      onClick={() => analyticsEvents.whatsappClick(`blog_${blogTitle}`)}
    >
      <WhatsappIcon size={20} />
      {label}
    </a>
  );
}
