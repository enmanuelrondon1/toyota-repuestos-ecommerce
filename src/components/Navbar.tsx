//src/components/Navbar.tsx
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  ShoppingCart,
  User,
  Wrench,
  LogOut,
  ChevronDown,
  Menu,
  X,
  Shield,
  Heart,
} from "lucide-react";
import { useState, useEffect } from "react";
import { useCarrito } from "@/context/CarritoContext";
import { useFavoritos } from "@/context/FavoritosContext";
import { supabase, obtenerPerfilUsuario, logoutUsuario } from "@/lib/supabase";

interface Usuario {
  id: string;
  email: string;
  role?: string;
}

export default function Navbar() {
  const router = useRouter();
  const { cantidadTotal } = useCarrito();
  const { cantidadFavoritos } = useFavoritos();
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [loading, setLoading] = useState(true);
  const [abrirMenu, setAbrirMenu] = useState(false);
  const [menuMovil, setMenuMovil] = useState(false);

  const categorias = [
    { nombre: "Motor", slug: "motor" },
    { nombre: "Frenos", slug: "frenos" },
    { nombre: "Sistema Eléctrico", slug: "sistema-electrico" },
    { nombre: "Transmisión", slug: "transmision" },
    { nombre: "Suspensión", slug: "suspension" },
  ];

  useEffect(() => {
    verificarUsuario();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      verificarUsuario();
    });

    return () => subscription?.unsubscribe();
  }, []);

  const verificarUsuario = async () => {
    try {
      const perfil = await obtenerPerfilUsuario();
      setUsuario(perfil as Usuario | null);
    } catch (error) {
      console.error("Error verificando usuario:", error);
      setUsuario(null);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logoutUsuario();

      document.cookie = "sb-access-token=; path=/; max-age=0";
      document.cookie = "sb-refresh-token=; path=/; max-age=0";

      setUsuario(null);
      router.push("/");
      setAbrirMenu(false);
    } catch (error) {
      console.error("Error cerrando sesión:", error);
    }
  };

  return (
    <nav className="fixed top-0 w-full bg-black/50 backdrop-blur-md z-50 border-b border-red-900/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-gradient-to-br from-red-600 to-red-800 rounded-lg flex items-center justify-center">
              <Wrench className="w-6 h-6" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-red-500 to-red-300 bg-clip-text text-transparent">
              Toyota Parts Pro
            </span>
          </Link>

          {/* Links Desktop */}
          <div className="hidden md:flex items-center space-x-8">
            <Link
              href="/productos"
              className="text-white hover:text-red-400 transition-colors"
            >
              Productos
            </Link>

            <div className="relative group">
              <button className="text-white hover:text-red-400 transition-colors flex items-center gap-1">
                Categorías
                <ChevronDown className="w-4 h-4" />
              </button>

              <div className="absolute top-full left-0 mt-0 w-56 bg-gray-900/95 backdrop-blur-lg border border-gray-700 rounded-lg shadow-xl overflow-hidden opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 pointer-events-none group-hover:pointer-events-auto">
                {categorias.map((categoria) => (
                  <Link
                    key={categoria.slug}
                    href={`/categorias/${categoria.slug}`}
                    className="block px-4 py-3 text-white hover:bg-red-600/20 hover:text-red-400 transition-colors border-b border-gray-800 last:border-0"
                  >
                    {categoria.nombre}
                  </Link>
                ))}
              </div>
            </div>

            <Link
              href="/#nosotros"
              className="text-white hover:text-red-400 transition-colors"
            >
              Nosotros
            </Link>
          </div>

          {/* Acciones */}
          <div className="flex items-center space-x-4">
            <button className="p-2 text-white hover:bg-red-900/20 rounded-lg transition-colors hidden sm:block">
              <Search className="w-5 h-5" />
            </button>

            <Link
              href="/favoritos"
              className="p-2 text-white hover:bg-red-900/20 rounded-lg transition-colors relative"
            >
              <Heart className="w-5 h-5" />
              {cantidadFavoritos > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-600 text-xs w-5 h-5 rounded-full flex items-center justify-center">
                  {cantidadFavoritos}
                </span>
              )}
            </Link>

            <Link
              href="/carrito"
              className="p-2 text-white hover:bg-red-900/20 rounded-lg transition-colors relative"
            >
              <ShoppingCart className="w-5 h-5" />
              {cantidadTotal > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-600 text-xs w-5 h-5 rounded-full flex items-center justify-center">
                  {cantidadTotal}
                </span>
              )}
            </Link>

            {!loading && (
              <div className="relative hidden md:block">
                <button
                  onClick={() => setAbrirMenu(!abrirMenu)}
                  className="p-2 text-white hover:bg-red-900/20 rounded-lg transition-colors"
                >
                  <User className="w-5 h-5" />
                </button>

                {abrirMenu && (
                  <div className="absolute right-0 mt-2 w-48 bg-gray-900 border border-gray-700 rounded-lg shadow-xl overflow-hidden z-50">
                    {usuario ? (
                      <>
                        <div className="px-4 py-3 border-b border-gray-700">
                          <p className="text-sm text-gray-400">
                            Conectado como:
                          </p>
                          <p className="text-white font-semibold truncate">
                            {usuario.email}
                          </p>
                        </div>
                        <Link
                          href="/perfil"
                          className="block px-4 py-3 hover:bg-red-600/20 transition-colors text-white"
                          onClick={() => setAbrirMenu(false)}
                        >
                          Mi Perfil
                        </Link>
                        <Link
                          href="/ordenes"
                          className="block px-4 py-3 hover:bg-red-600/20 transition-colors text-white"
                          onClick={() => setAbrirMenu(false)}
                        >
                          Mis Órdenes
                        </Link>
                        <Link
                          href="/favoritos"
                          className="flex items-center gap-2 px-4 py-3 hover:bg-red-600/20 transition-colors text-white"
                          onClick={() => setAbrirMenu(false)}
                        >
                          <Heart className="w-4 h-4" />
                          Mis Favoritos
                        </Link>
                        {usuario.role === "admin" && (
                          <Link
                            href="/admin/dashboard"
                            className="flex items-center gap-2 px-4 py-3 hover:bg-red-600/20 transition-colors text-white"
                            onClick={() => setAbrirMenu(false)}
                          >
                            <Shield className="w-4 h-4" />
                            Administración
                          </Link>
                        )}
                        <button
                          onClick={handleLogout}
                          className="w-full text-left px-4 py-3 hover:bg-red-600/20 transition-colors text-red-400 flex items-center gap-2 border-t border-gray-700"
                        >
                          <LogOut className="w-4 h-4" />
                          Cerrar Sesión
                        </button>
                      </>
                    ) : (
                      <>
                        <Link
                          href="/auth/login"
                          className="block px-4 py-3 hover:bg-red-600/20 transition-colors text-white"
                          onClick={() => setAbrirMenu(false)}
                        >
                          Iniciar Sesión
                        </Link>
                        <Link
                          href="/auth/registro"
                          className="block px-4 py-3 hover:bg-red-600/20 transition-colors text-white border-t border-gray-700"
                          onClick={() => setAbrirMenu(false)}
                        >
                          Registrarse
                        </Link>
                      </>
                    )}
                  </div>
                )}
              </div>
            )}

            <button
              onClick={() => setMenuMovil(!menuMovil)}
              className="md:hidden p-2 text-white hover:bg-red-900/20 rounded-lg transition-colors"
            >
              {menuMovil ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>

        {menuMovil && (
          <div className="md:hidden py-4 border-t border-gray-700">
            <div className="flex flex-col space-y-2">
              <Link
                href="/productos"
                className="px-4 py-2 text-white hover:bg-red-900/20 rounded-lg transition-colors"
                onClick={() => setMenuMovil(false)}
              >
                Productos
              </Link>

              <div className="px-4 py-2">
                <p className="text-sm font-semibold text-gray-400 mb-2">
                  Categorías
                </p>
                <div className="flex flex-col space-y-1 pl-2">
                  {categorias.map((categoria) => (
                    <Link
                      key={categoria.slug}
                      href={`/categorias/${categoria.slug}`}
                      className="py-2 text-white hover:text-red-400 transition-colors"
                      onClick={() => setMenuMovil(false)}
                    >
                      {categoria.nombre}
                    </Link>
                  ))}
                </div>
              </div>

              <Link
                href="/#nosotros"
                className="px-4 py-2 text-white hover:bg-red-900/20 rounded-lg transition-colors"
                onClick={() => setMenuMovil(false)}
              >
                Nosotros
              </Link>

              {!loading && (
                <>
                  {usuario ? (
                    <>
                      <div className="px-4 py-3 border-t border-gray-700">
                        <p className="text-sm text-gray-400">Conectado como:</p>
                        <p className="text-white font-semibold truncate">
                          {usuario.email}
                        </p>
                      </div>
                      <Link
                        href="/perfil"
                        className="px-4 py-2 text-white hover:bg-red-900/20 rounded-lg transition-colors"
                        onClick={() => setMenuMovil(false)}
                      >
                        Mi Perfil
                      </Link>
                      <Link
                        href="/ordenes"
                        className="px-4 py-2 text-white hover:bg-red-900/20 rounded-lg transition-colors"
                        onClick={() => setMenuMovil(false)}
                      >
                        Mis Órdenes
                      </Link>
                      <Link
                        href="/favoritos"
                        className="flex items-center gap-2 px-4 py-2 text-white hover:bg-red-900/20 rounded-lg transition-colors"
                        onClick={() => setMenuMovil(false)}
                      >
                        <Heart className="w-4 h-4" />
                        Mis Favoritos
                        {cantidadFavoritos > 0 && (
                          <span className="ml-auto bg-red-600 text-xs px-2 py-1 rounded-full">
                            {cantidadFavoritos}
                          </span>
                        )}
                      </Link>
                      {usuario.role === "admin" && (
                        <Link
                          href="/admin/dashboard"
                          className="flex items-center gap-2 px-4 py-2 text-white hover:bg-red-900/20 rounded-lg transition-colors"
                          onClick={() => setMenuMovil(false)}
                        >
                          <Shield className="w-4 h-4" />
                          Administración
                        </Link>
                      )}
                      <button
                        onClick={() => {
                          handleLogout();
                          setMenuMovil(false);
                        }}
                        className="w-full text-left px-4 py-2 text-red-400 hover:bg-red-900/20 rounded-lg transition-colors flex items-center gap-2"
                      >
                        <LogOut className="w-4 h-4" />
                        Cerrar Sesión
                      </button>
                    </>
                  ) : (
                    <>
                      <Link
                        href="/auth/login"
                        className="px-4 py-2 text-white hover:bg-red-900/20 rounded-lg transition-colors border-t border-gray-700"
                        onClick={() => setMenuMovil(false)}
                      >
                        Iniciar Sesión
                      </Link>
                      <Link
                        href="/auth/registro"
                        className="px-4 py-2 text-white hover:bg-red-900/20 rounded-lg transition-colors"
                        onClick={() => setMenuMovil(false)}
                      >
                        Registrarse
                      </Link>
                    </>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
