//src/components/Navbar.tsx
'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, ShoppingCart, User, Wrench, LogOut } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useCarrito } from '@/context/CarritoContext';
import { supabase, obtenerUsuarioActual, logoutUsuario } from '@/lib/supabase';

interface Usuario {
  id: string;
  email: string;
}

export default function Navbar() {
  const router = useRouter();
  const { cantidadTotal } = useCarrito();
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [loading, setLoading] = useState(true);
  const [abrirMenu, setAbrirMenu] = useState(false);

  // Verificar usuario actual
  useEffect(() => {
    verificarUsuario();

    // Suscribirse a cambios de autenticación
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        setUsuario({
          id: session.user.id,
          email: session.user.email || ''
        });
      } else {
        setUsuario(null);
      }
      setLoading(false);
    });

    return () => subscription?.unsubscribe();
  }, []);

  const verificarUsuario = async () => {
    try {
      const usuarioActual = await obtenerUsuarioActual();
      if (usuarioActual) {
        setUsuario({
          id: usuarioActual.id,
          email: usuarioActual.email || ''
        });
      }
    } catch (error) {
      console.error('Error verificando usuario:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logoutUsuario();
      
      // Eliminar cookies
      document.cookie = 'sb-access-token=; path=/; max-age=0';
      document.cookie = 'sb-refresh-token=; path=/; max-age=0';
      
      setUsuario(null);
      router.push('/');
      setAbrirMenu(false);
    } catch (error) {
      console.error('Error cerrando sesión:', error);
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
            <Link href="/productos" className="text-white hover:text-red-400 transition-colors">
              Productos
            </Link>
            <Link href="/#categorias" className="text-white hover:text-red-400 transition-colors">
              Categorías
            </Link>
            <Link href="/#nosotros" className="text-white hover:text-red-400 transition-colors">
              Nosotros
            </Link>
          </div>

          {/* Acciones */}
          <div className="flex items-center space-x-4">
            <button className="p-2 text-white hover:bg-red-900/20 rounded-lg transition-colors hidden sm:block">
              <Search className="w-5 h-5" />
            </button>

            {/* Carrito */}
            <Link href="/carrito" className="p-2 text-white hover:bg-red-900/20 rounded-lg transition-colors relative">
              <ShoppingCart className="w-5 h-5" />
              {cantidadTotal > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-600 text-xs w-5 h-5 rounded-full flex items-center justify-center">
                  {cantidadTotal}
                </span>
              )}
            </Link>

            {/* Usuario / Menu */}
            {!loading && (
              <div className="relative">
                <button
                  onClick={() => setAbrirMenu(!abrirMenu)}
                  className="p-2 text-white hover:bg-red-900/20 rounded-lg transition-colors"
                >
                  <User className="w-5 h-5" />
                </button>

                {/* Menu desplegable */}
                {abrirMenu && (
                  <div className="absolute right-0 mt-2 w-48 bg-gray-900 border border-gray-700 rounded-lg shadow-xl overflow-hidden z-50">
                    {usuario ? (
                      <>
                        <div className="px-4 py-3 border-b border-gray-700">
                          <p className="text-sm text-gray-400">Conectado como:</p>
                          <p className="text-white font-semibold truncate">{usuario.email}</p>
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
          </div>
        </div>
      </div>
    </nav>
  );
}