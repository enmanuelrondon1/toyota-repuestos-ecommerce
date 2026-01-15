'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { 
  LayoutDashboard, 
  Package, 
  ShoppingBag, 
  Users, 
  Settings,
  LogOut,
  Menu,
  X,
  Wrench,
  ChevronRight
} from 'lucide-react';
import { obtenerUsuarioActual, logoutUsuario, supabase } from '@/lib/supabase';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarAbierto, setSidebarAbierto] = useState(true);
  const [loading, setLoading] = useState(true);
  const [usuario, setUsuario] = useState<any>(null);
  const [esAdmin, setEsAdmin] = useState(false);

  const menuItems = [
    { nombre: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
    { nombre: 'Productos', href: '/admin/productos', icon: Package },
    { nombre: 'Órdenes', href: '/admin/ordenes', icon: ShoppingBag },
    { nombre: 'Usuarios', href: '/admin/usuarios', icon: Users },
    { nombre: 'Configuración', href: '/admin/configuracion', icon: Settings },
  ];

  useEffect(() => {
    verificarAdmin();
  }, [router]);

  const verificarAdmin = async () => {
    try {
      const user = await obtenerUsuarioActual();
      
      if (!user) {
        // El middleware ya debería haber redirigido, pero lo hacemos por seguridad
        router.push('/auth/login?redirect=/admin/dashboard');
        return;
      }

      // Verificar si el usuario es admin
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single();

      if (error || profile?.role !== 'admin') {
        // Si no es admin, redirigir al home
        router.push('/');
        return;
      }

      setUsuario(user);
      setEsAdmin(true);
      setLoading(false);
    } catch (error) {
      console.error('Error verificando admin:', error);
      router.push('/auth/login');
    }
  };

  const handleLogout = async () => {
    try {
      await logoutUsuario();
      // Limpiar cookies
      document.cookie = 'sb-access-token=; path=/; max-age=0';
      document.cookie = 'sb-refresh-token=; path=/; max-age=0';
      router.push('/');
    } catch (error) {
      console.error('Error cerrando sesión:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-red-950 to-black flex items-center justify-center">
        <div className="text-white text-xl">Verificando acceso...</div>
      </div>
    );
  }

  // Doble verificación de seguridad (redundancia es buena)
  if (!esAdmin) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-red-950 to-black flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-400 text-xl mb-4">No tienes permiso para acceder a esta área</p>
          <Link href="/" className="text-white hover:text-gray-300">
            ← Volver al inicio
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-red-950 to-black text-white">
      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full bg-gray-900/50 backdrop-blur-lg border-r border-gray-800 transition-all duration-300 z-50 ${
          sidebarAbierto ? 'w-64' : 'w-20'
        }`}
      >
        {/* Logo */}
        <div className="h-20 flex items-center justify-between px-4 border-b border-gray-800">
          {sidebarAbierto ? (
            <>
              <Link href="/" className="flex items-center gap-2">
                <div className="w-10 h-10 bg-gradient-to-br from-red-600 to-red-800 rounded-lg flex items-center justify-center">
                  <Wrench className="w-6 h-6" />
                </div>
                <div>
                  <p className="font-bold text-sm">Toyota Parts</p>
                  <p className="text-xs text-gray-400">Admin Panel</p>
                </div>
              </Link>
              <button
                onClick={() => setSidebarAbierto(false)}
                className="p-2 hover:bg-gray-800 rounded-lg transition-colors lg:hidden"
              >
                <X className="w-5 h-5" />
              </button>
            </>
          ) : (
            <button
              onClick={() => setSidebarAbierto(true)}
              className="p-2 hover:bg-gray-800 rounded-lg transition-colors mx-auto"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Menú */}
        <nav className="p-4 space-y-2">
          {menuItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                  isActive
                    ? 'bg-red-600/20 text-red-400 border border-red-500/50'
                    : 'hover:bg-gray-800/50 text-gray-300'
                }`}
                title={!sidebarAbierto ? item.nombre : ''}
              >
                <item.icon className="w-5 h-5 flex-shrink-0" />
                {sidebarAbierto && (
                  <>
                    <span className="flex-1">{item.nombre}</span>
                    {isActive && <ChevronRight className="w-4 h-4" />}
                  </>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Usuario y Logout */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-800">
          {sidebarAbierto ? (
            <div className="space-y-2">
              <div className="px-4 py-2 bg-gray-800/50 rounded-lg">
                <p className="text-sm font-semibold truncate">{usuario?.email}</p>
                <p className="text-xs text-gray-400">Administrador</p>
              </div>
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-red-600/20 text-red-400 rounded-lg transition-all"
              >
                <LogOut className="w-5 h-5" />
                <span>Cerrar Sesión</span>
              </button>
            </div>
          ) : (
            <button
              onClick={handleLogout}
              className="w-full p-3 hover:bg-red-600/20 text-red-400 rounded-lg transition-all flex justify-center"
              title="Cerrar Sesión"
            >
              <LogOut className="w-5 h-5" />
            </button>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <div
        className={`transition-all duration-300 ${
          sidebarAbierto ? 'lg:ml-64' : 'lg:ml-20'
        }`}
      >
        {/* Header */}
        <header className="h-20 bg-gray-900/30 backdrop-blur-sm border-b border-gray-800 flex items-center justify-between px-6">
          <button
            onClick={() => setSidebarAbierto(!sidebarAbierto)}
            className="lg:hidden p-2 hover:bg-gray-800 rounded-lg transition-colors"
          >
            <Menu className="w-6 h-6" />
          </button>
          
          <div className="flex-1" />

          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors text-sm"
            >
              Ver Tienda
            </Link>
          </div>
        </header>

        {/* Content */}
        <main className="p-6">
          {children}
        </main>
      </div>

      {/* Overlay móvil */}
      {sidebarAbierto && (
        <div
          className="fixed inset-0 bg-black/50 lg:hidden z-40"
          onClick={() => setSidebarAbierto(false)}
        />
      )}
    </div>
  );
}