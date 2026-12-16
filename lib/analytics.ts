// Utilidad para rastrear eventos en Google Analytics 4

declare global {
  interface Window {
    gtag: (
      command: string,
      targetId: string,
      config?: Record<string, unknown>
    ) => void;
    dataLayer: unknown[];
  }
}

export const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

// Rastrear evento personalizado
export const trackEvent = (
  eventName: string,
  parameters?: Record<string, string | number | boolean>
) => {
  if (typeof window !== "undefined" && window.gtag && GA_ID) {
    window.gtag("event", eventName, parameters);
  }
};

// Eventos específicos para el sitio
export const analyticsEvents = {
  // Click en botón de WhatsApp
  whatsappClick: (source: string) => {
    trackEvent("whatsapp_click", {
      source, // página o sección donde se hizo click
      timestamp: Date.now(),
    });
  },

  // Vista de página específica
  pageView: (pageName: string) => {
    trackEvent("page_view", {
      page_name: pageName,
    });
  },

  // Click en enlace de contacto
  contactClick: (method: string) => {
    trackEvent("contact_click", {
      method, // email, phone, etc.
    });
  },

  // Click en CTA (Call to Action)
  ctaClick: (ctaName: string, location: string) => {
    trackEvent("cta_click", {
      cta_name: ctaName,
      location,
    });
  },
};
