"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/AuthContext";
import { cerrarSesion } from "@/lib/firebaseService";
import { useRouter } from "next/navigation";

const menuItems = [
  { name: "Dashboard", path: "/admin/dashboard", icon: "dashboard" },
  { name: "Inventario", path: "/admin/inventario", icon: "inventory_2" },
  { name: "Editar Blogs", path: "/admin/edit-blogs", icon: "article" },
  { name: "Pre-clientes", path: "/admin/dashboard", icon: "person_add" },
  { name: "Clientes", path: "/admin/dashboard", icon: "people" },
  { name: "Config Paises", path: "/admin/config-paises", icon: "public" },
  { name: "Configuración", path: "/admin/config", icon: "settings" },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const { usuario } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await cerrarSesion();
    router.push("/");
  };

  return (
    <aside className="hidden lg:flex flex-col w-64 min-h-screen bg-slate-900 border-r border-slate-700 shadow-xl">
      {/* Logo */}
      <div className="px-6 py-6 border-b border-slate-700">
        <Link href="/admin/dashboard" className="flex items-center gap-3">
          <img src="/img/nl.png" alt="Nexel" className="w-10 h-10" />
          <div>
            <h1 className="text-xl font-bold text-white">Nexel</h1>
            <p className="text-xs text-slate-400">Panel de Admin</p>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6">
        <ul className="space-y-2">
          {menuItems.map((item) => {
            const isActive = pathname === item.path || 
              (item.name === "Pre-clientes" && pathname === "/admin/dashboard" && pathname.includes("pre-clientes")) ||
              (item.name === "Clientes" && pathname === "/admin/dashboard" && pathname.includes("clientes"));
            
            return (
              <li key={item.path}>
                <Link
                  href={item.path}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-all duration-200 ${
                    isActive
                      ? "bg-blue-600/20 text-blue-300 border border-blue-500/30"
                      : "text-slate-300 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <span className="material-icons-round text-xl">{item.icon}</span>
                  <span>{item.name}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* User Info & Logout */}
      <div className="px-6 py-4 border-t border-slate-700 space-y-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold">
            {usuario?.nombre?.charAt(0) || "A"}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">
              {usuario?.nombre || "Admin"}
            </p>
            <p className="text-xs text-slate-400 truncate">
              {usuario?.email || "admin@nexel.com"}
            </p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-red-600/20 text-red-400 border border-red-500/30 hover:bg-red-600/30 transition-all duration-200 font-medium"
        >
          <span className="material-icons-round text-lg">logout</span>
          <span>Cerrar sesión</span>
        </button>
      </div>
    </aside>
  );
}
