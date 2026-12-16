"use client";

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';

export default function MiTiendaFallback() {
  const router = useRouter();
  const { usuario, loading } = useAuth();
  const [redirecting, setRedirecting] = useState(false);

  useEffect(() => {
    if (loading || redirecting) return;

    setRedirecting(true);

    try {
      if (!usuario) {
        router.push('/login');
        return;
      }

      if (usuario.role !== 'pre-cliente') {
        router.push('/');
        return;
      }

      // /mi-tienda/pasos decide: si tiene tienda va al paso actual,
      // si no tiene muestra el formulario de creación
      router.push('/mi-tienda/pasos');
    } catch (error) {
      console.error('Error redirigiendo:', error);
      router.push('/mi-tienda/pasos');
    }
  }, [usuario, loading]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
      <p className="text-gray-600 dark:text-gray-400">
        {redirecting ? 'Redirigiendo...' : 'Cargando...'}
      </p>
    </div>
  );
}
