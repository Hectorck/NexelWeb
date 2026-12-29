"use client";

import { useAuth } from "@/lib/AuthContext";
import { usePathname } from "next/navigation";
import Header from "./Header";

export default function ConditionalHeader() {
  const { usuario, loading } = useAuth();
  const pathname = usePathname();

  // Ocultar Header en demos y rutas relacionadas
  if (pathname?.startsWith("/demo")) return null;

  // Solo muestra el Header si el usuario NO está autenticado
  if (loading) return null;
  if (usuario) return null;

  return <Header />;
}
