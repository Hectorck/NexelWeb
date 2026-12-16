"use client";

import React, { useEffect, useRef, useState } from "react";

/* Leaflet cargado por CDN (sin dependencia npm).
   Mapa interactivo: clic para mover el pin o arrastrar el pin directamente. */

declare global {
  interface Window {
    L?: any;
  }
}

let leafletCargado: Promise<void> | null = null;

function cargarLeaflet(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (window.L) return Promise.resolve();
  if (leafletCargado) return leafletCargado;

  leafletCargado = new Promise((resolve, reject) => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
    document.head.appendChild(link);

    const script = document.createElement("script");
    script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("No se pudo cargar el mapa"));
    document.head.appendChild(script);
  });

  return leafletCargado;
}

interface Props {
  lat: number;
  lng: number;
  onChange: (lat: number, lng: number) => void;
}

// Guayaquil, Ecuador por defecto
const LAT_INICIAL = -2.1708;
const LNG_INICIAL = -79.9224;

export default function MapaUbicacion({ lat, lng, onChange }: Props) {
  const contenedorRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const [listo, setListo] = useState(false);
  const [error, setError] = useState("");
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    let cancelado = false;
    cargarLeaflet()
      .then(() => {
        if (cancelado || !contenedorRef.current || !window.L) return;
        const L = window.L;

        // Pin SVG en línea (divIcon): no depende de imágenes externas,
        // funciona igual en móvil, desktop y cualquier navegador
        const iconoPin = L.divIcon({
          className: "nexel-map-pin",
          html: `<svg width="34" height="44" viewBox="0 0 34 44" xmlns="http://www.w3.org/2000/svg" style="filter: drop-shadow(0 2px 3px rgba(0,0,0,0.35));">
            <path d="M17 0C7.6 0 0 7.6 0 17c0 12.7 17 27 17 27s17-14.3 17-27C34 7.6 26.4 0 17 0z" fill="#ef4444" stroke="#ffffff" stroke-width="2"/>
            <circle cx="17" cy="17" r="6.5" fill="#ffffff"/>
          </svg>`,
          iconSize: [34, 44],
          iconAnchor: [17, 44],
        });

        const mapa = L.map(contenedorRef.current, { scrollWheelZoom: false }).setView(
          [lat || LAT_INICIAL, lng || LNG_INICIAL],
          13
        );
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: "© OpenStreetMap",
          maxZoom: 19,
        }).addTo(mapa);

        const marker = L.marker([lat || LAT_INICIAL, lng || LNG_INICIAL], {
          icon: iconoPin,
          draggable: true,
        }).addTo(mapa);

        marker.on("dragend", () => {
          const pos = marker.getLatLng();
          onChangeRef.current(pos.lat, pos.lng);
        });

        mapa.on("click", (e: any) => {
          marker.setLatLng(e.latlng);
          onChangeRef.current(e.latlng.lat, e.latlng.lng);
        });

        mapRef.current = mapa;
        markerRef.current = marker;
        setListo(true);

        // En móvil el contenedor puede medir 0 al crear el mapa;
        // recalcular el tamaño una vez renderizado
        setTimeout(() => mapa.invalidateSize(), 150);
      })
      .catch(() => setError("No se pudo cargar el mapa. Puedes escribir la dirección manualmente."));

    return () => {
      cancelado = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        markerRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Si cambia lat/lng desde fuera, mover el pin
  useEffect(() => {
    if (!listo || !markerRef.current || !mapRef.current) return;
    const pos = markerRef.current.getLatLng();
    if (Math.abs(pos.lat - (lat || LAT_INICIAL)) > 1e-6 || Math.abs(pos.lng - (lng || LNG_INICIAL)) > 1e-6) {
      markerRef.current.setLatLng([lat, lng]);
      mapRef.current.setView([lat, lng]);
    }
  }, [lat, lng, listo]);

  if (error) return <p className="text-sm text-red-600">{error}</p>;

  return (
    <div className="space-y-2">
      <div
        ref={contenedorRef}
        className="w-full h-64 rounded-xl border overflow-hidden z-0"
        style={{ borderColor: "rgba(0,0,0,0.15)" }}
      />
      <p className="text-xs opacity-60">
        📍 Arrastra el pin o haz clic en el mapa para marcar la ubicación de tu negocio
      </p>
      {(lat || lng) && (
        <p className="text-xs opacity-60">
          Coordenadas: {lat?.toFixed(5)}, {lng?.toFixed(5)}
        </p>
      )}
    </div>
  );
}
