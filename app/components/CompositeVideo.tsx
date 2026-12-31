"use client";

import { useEffect, useState } from "react";

type Version = "desktop" | "mobile";

interface CompositeVideoProps {
  url: string; // versión laptop/desktop
  mobileUrl?: string; // versión teléfono
  borderRadius?: string;
}

function LaptopIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M2 20h20" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="7" y="2" width="10" height="20" rx="2" />
      <path d="M11 18h2" />
    </svg>
  );
}

/**
 * Video con versiones laptop/teléfono.
 * - Si no hay mobileUrl → video simple.
 * - Si hay mobileUrl → botones de cambio arriba; por defecto muestra la
 *   versión según el dispositivo (pantallas <768px = teléfono).
 */
export default function CompositeVideo({ url, mobileUrl, borderRadius = "16px" }: CompositeVideoProps) {
  const isComposite = !!mobileUrl;
  const [version, setVersion] = useState<Version>("desktop");

  useEffect(() => {
    if (!isComposite) return;
    const mq = window.matchMedia("(max-width: 768px)");
    setVersion(mq.matches ? "mobile" : "desktop");
    const onChange = (e: MediaQueryListEvent) =>
      setVersion(e.matches ? "mobile" : "desktop");
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [isComposite]);

  const activeUrl = version === "mobile" && mobileUrl ? mobileUrl : url;

  if (!isComposite) {
    return (
      <video
        src={url}
        controls
        preload="metadata"
        playsInline
        style={{ width: "100%", display: "block", borderRadius, backgroundColor: "#000" }}
      >
        Tu navegador no soporta videos HTML5.
      </video>
    );
  }

  const btnBase: React.CSSProperties = {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    padding: "6px 14px",
    borderRadius: "999px",
    border: "1px solid #e5e7eb",
    backgroundColor: "transparent",
    color: "#6b7280",
    fontSize: "0.8rem",
    fontWeight: 600,
    cursor: "pointer",
    transition: "all 0.15s ease",
  };

  return (
    <div style={{ width: "100%" }}>
      <div
        role="tablist"
        aria-label="Versión del video"
        style={{ display: "flex", justifyContent: "center", gap: "8px", marginBottom: "12px" }}
      >
        {(["desktop", "mobile"] as const).map((v) => {
          const active = version === v;
          return (
            <button
              key={v}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setVersion(v)}
              style={{
                ...btnBase,
                backgroundColor: active ? "#00bfff" : "transparent",
                borderColor: active ? "#00bfff" : "#e5e7eb",
                color: active ? "#04141a" : "#6b7280",
              }}
            >
              {v === "desktop" ? <LaptopIcon /> : <PhoneIcon />}
              {v === "desktop" ? "Laptop" : "Teléfono"}
            </button>
          );
        })}
      </div>
      <video
        key={version}
        src={activeUrl}
        controls
        preload="metadata"
        playsInline
        style={{ width: "100%", display: "block", borderRadius, backgroundColor: "#000" }}
      >
        Tu navegador no soporta videos HTML5.
      </video>
    </div>
  );
}
