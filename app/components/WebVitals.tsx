'use client';

import { useEffect } from 'react';

type Metric = {
  id: string;
  name: string;
  value: number;
  rating: 'good' | 'needs-improvement' | 'poor';
  delta: number;
  entries: PerformanceEntry[];
  navigationType: string;
};

declare global {
  interface Window {
    webVitals?: {
      onCLS: (callback: (metric: Metric) => void) => void;
      onFID: (callback: (metric: Metric) => void) => void;
      onLCP: (callback: (metric: Metric) => void) => void;
      onINP: (callback: (metric: Metric) => void) => void;
      onTTFB: (callback: (metric: Metric) => void) => void;
      onFCP: (callback: (metric: Metric) => void) => void;
    };
  }
}

export function WebVitals() {
  useEffect(() => {
    // Solo ejecutar en producción
    if (process.env.NODE_ENV !== 'production') return;

    // Cargar web-vitals dinámicamente
    import('web-vitals').then(({ onCLS, onFID, onLCP, onINP, onTTFB, onFCP }) => {
      const sendToAnalytics = (metric: Metric) => {
        // Enviar a Google Analytics si está disponible
        if (typeof window !== 'undefined' && (window as any).gtag) {
          (window as any).gtag('event', metric.name, {
            event_category: 'Web Vitals',
            event_label: metric.id,
            value: Math.round(metric.delta),
            non_interaction: true,
            custom_map: {
              [metric.name]: metric.value,
            },
          });
        }

        // Enviar a endpoint personalizado para análisis
        if (typeof window !== 'undefined' && navigator.sendBeacon) {
          const data = JSON.stringify({
            metric: metric.name,
            value: metric.value,
            rating: metric.rating,
            id: metric.id,
            delta: metric.delta,
            url: window.location.href,
            userAgent: navigator.userAgent,
            timestamp: Date.now(),
          });

          navigator.sendBeacon('/api/analytics/web-vitals', data);
        }

        // Log en consola para desarrollo
        console.log('[Web Vitals]', metric);
      };

      // Registrar las métricas principales
      onCLS(sendToAnalytics);
      onFID(sendToAnalytics);
      onLCP(sendToAnalytics);
      onINP(sendToAnalytics);
      onTTFB(sendToAnalytics);
      onFCP(sendToAnalytics);
    }).catch((error) => {
      console.error('Error loading web-vitals:', error);
    });
  }, []);

  return null;
}
