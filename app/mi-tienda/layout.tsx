"use client";
import React from "react";
import { usePathname } from "next/navigation";
import { ThemeProvider } from "@/lib/ThemeContext";
import { AuthProvider } from "@/lib/AuthContext";
import { UserProvider } from "../context/UserContext";
import { Navbar } from "@/app/components/Navbar";
import Sidebar from "@/app/components/mi-tienda/Sidebar";
import BottomBar from "@/app/components/mi-tienda/BottomBar";
import PasosSidebar from "@/app/components/mi-tienda/PasosSidebar";
import PasosTopBar from "@/app/components/mi-tienda/PasosTopBar";
import PasosBottomBar from "@/app/components/mi-tienda/PasosBottomBar";
import { PasosProvider } from "@/lib/PasosContext";
import { useAuth } from "@/lib/AuthContext";
import { obtenerTiendasUsuario } from "@/lib/firebaseService";
import { useState, useEffect } from "react";

function PasosLayoutContent({ children }: { children: React.ReactNode }) {
  const { usuario } = useAuth();
  const pathname = usePathname();
  const [tiendaId, setTiendaId] = useState<string | undefined>();

  const isPasosRoute = pathname?.startsWith("/mi-tienda/pasos") || false;
  const esPreCliente = usuario?.role === "pre-cliente";
  // Usar layout de pasos si es pre-cliente O está en una ruta de pasos
  const usarLayoutPasos = esPreCliente || isPasosRoute;

  useEffect(() => {
    if (usuario?.uid && usarLayoutPasos) {
      obtenerTiendasUsuario(usuario.uid)
        .then((tiendas) => {
          if (tiendas && tiendas.length > 0) {
            setTiendaId(tiendas[0].id);
          }
        })
        .catch((err) => console.error("Error cargando tienda para pasos:", err));
    }
  }, [usuario?.uid, usarLayoutPasos]);

  // Si no usa layout de pasos, usar el layout original
  if (!usarLayoutPasos) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <Navbar />
        <div className="flex">
          <Sidebar />
          <main className="flex-1">
            {children}
          </main>
        </div>
        <BottomBar />
      </div>
    );
  }

  // Layout de pasos: sidebar de pasos, sin sidebar normal
  return (
    <PasosProvider tiendaId={tiendaId}>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 overflow-x-clip">
        <Navbar />
        <div className="flex">
          <PasosSidebar />
          <main className="flex-1 min-w-0 pb-24 lg:pb-0">
            <PasosTopBar />
            {children}
          </main>
        </div>
        <PasosBottomBar />
      </div>
    </PasosProvider>
  );
}

export default function PreClienteLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <ThemeProvider>
        <UserProvider>
          <PasosLayoutContent>{children}</PasosLayoutContent>
        </UserProvider>
      </ThemeProvider>
    </AuthProvider>
  );
}
