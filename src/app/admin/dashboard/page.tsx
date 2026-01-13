'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  Users, 
  Settings, 
  LogOut,
  TrendingUp,
  DollarSign,
  PackageSearch,
  AlertCircle,
  Menu,
  X
} from 'lucide-react';

export default function AdminDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Verificar autenticación
    const userData = localStorage.getItem('user');
    if (!userData) {
      router.push('/auth/login');
      return;
    }

    const parsedUser = JSON.parse(userData);
    if (parsedUser.role !== 'admin') {
      router.push('/');
      return;
    }

    setUser(parsedUser);
    setLoading(false);
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem('user');
    // Eliminar la cookie
    document.cookie = 'auth-token=; path=/; max-age=0';
    window.location.href = '/auth/login';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-red-950 to-black flex items-center justify-center">
        <div className="text-white text-xl">Cargando...</div>
      </div>
    );
  }

  const stats = [
    { 
      label: 'Productos Total', 
      value: '560', 
      change: '+12%', 
      icon: Package,
      color: 'bg-blue-500'
    },
    { 
      label: 'Ventas del Mes', 
      value: '$45,280', 
      change: '+23%', 
      icon: DollarSign,
      color: 'bg-green-500'
    },
    { 
      label: 'Órdenes Pendientes', 
      value: '24', 
      change: '-5%', 
      icon: ShoppingCart,
      color: 'bg-orange-500'
    },
    { 
      label: 'Stock Bajo', 
      value: '8', 
      change: '+2', 
      icon: AlertCircle,
      color: 'bg-red-500'
    },
  ];

  const recentOrders = [
    { id: '#1234', cliente: 'Juan Pérez', producto: 'Filtro de Aceite', total: '$15.99', estado: 'Enviado' },
    { id: '#1235', cliente: 'María García', producto: 'Pastillas de Freno', total: '$45.50', estado: 'Pendiente' },
    { id: '#1236', cliente: 'Carlos López', producto: 'Bujías NGK', total: '$8.99', estado: 'Entregado' },
    { id: '#1237', cliente: 'Ana Martínez', producto: 'Kit de Embrague', total: '$285.00', estado: 'Procesando' },
  ];

  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', href: '/admin/dashboard', active: true },
    { icon: Package, label: 'Productos', href: '/admin/productos', active: false },
    { icon: ShoppingCart, label: 'Órdenes', href: '/admin/ordenes', active: false },
    { icon: Users, label: 'Clientes', href: '/admin/clientes', active: false },
    { icon: PackageSearch, label: 'Inventario', href: '/admin/inventario', active: false },
    { icon: Settings, label: 'Configuración', href: '/admin/configuracion', active: false },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-red-950 to-black text-white">
      {/* Sidebar Desktop */}
      <aside className="hidden md:fixed md:inset-y-0 md:flex md:w-64 md:flex-col">
        <div className="flex flex-col flex-grow pt-5 overflow-y-auto bg-black/50 backdrop-blur-lg border-r border-gray-800">
          {/* Logo */}
          <div className="flex items-center flex-shrink-0 px-4 mb-8">
            <div className="w-10 h-10 bg-gradient-to-br from-red-600 to-red-800 rounded-lg flex items-center justify-center">
              <span className="text-xl font-bold">T</span>
            </div>
            <span className="ml-2 text-xl font-bold">Admin Panel</span>
          </div>

          {/* Menu Items */}
          <nav className="flex-1 px-3 space-y-1">
            {menuItems.map((item, index) => (
              <Link
                key={index}
                href={item.href}
                className={`flex items-center px-3 py-3 text-sm font-medium rounded-lg transition-colors ${
                  item.active 
                    ? 'bg-red-600 text-white' 
                    : 'text-gray-300 hover:bg-gray-800/50 hover:text-white'
                }`}
              >
                <item.icon className="mr-3 w-5 h-5" />
                {item.label}
              </Link>
            ))}
          </nav>

          {/* User Info & Logout */}
          <div className="flex-shrink-0 p-4 border-t border-gray-800">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-sm font-medium">Admin</p>
                <p className="text-xs text-gray-400">{user?.email}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center w-full px-3 py-2 text-sm font-medium text-gray-300 rounded-lg hover:bg-red-600/20 hover:text-red-400 transition-colors"
            >
              <LogOut className="mr-3 w-5 h-5" />
              Cerrar Sesión
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <aside className="relative flex-1 flex flex-col max-w-xs w-full bg-black/90 backdrop-blur-lg">
            <div className="absolute top-0 right-0 -mr-12 pt-2">
              <button
                onClick={() => setSidebarOpen(false)}
                className="ml-1 flex items-center justify-center h-10 w-10 rounded-full focus:outline-none"
              >
                <X className="h-6 w-6 text-white" />
              </button>
            </div>
            
            {/* Mobile Menu Content (same as desktop) */}
            <div className="flex-1 h-0 pt-5 pb-4 overflow-y-auto">
              <div className="flex items-center flex-shrink-0 px-4 mb-8">
                <div className="w-10 h-10 bg-gradient-to-br from-red-600 to-red-800 rounded-lg flex items-center justify-center">
                  <span className="text-xl font-bold">T</span>
                </div>
                <span className="ml-2 text-xl font-bold">Admin Panel</span>
              </div>
              <nav className="px-3 space-y-1">
                {menuItems.map((item, index) => (
                  <Link
                    key={index}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center px-3 py-3 text-sm font-medium rounded-lg transition-colors ${
                      item.active 
                        ? 'bg-red-600 text-white' 
                        : 'text-gray-300 hover:bg-gray-800/50 hover:text-white'
                    }`}
                  >
                    <item.icon className="mr-3 w-5 h-5" />
                    {item.label}
                  </Link>
                ))}
              </nav>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="md:pl-64 flex flex-col flex-1">
        {/* Top Bar */}
        <div className="sticky top-0 z-10 flex-shrink-0 flex h-16 bg-black/50 backdrop-blur-lg border-b border-gray-800">
          <button
            onClick={() => setSidebarOpen(true)}
            className="px-4 border-r border-gray-800 text-gray-400 focus:outline-none md:hidden"
          >
            <Menu className="h-6 w-6" />
          </button>
          <div className="flex-1 px-4 flex justify-between items-center">
            <h1 className="text-2xl font-bold">Dashboard</h1>
            <Link
              href="/"
              className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors text-sm"
            >
              Ver Tienda
            </Link>
          </div>
        </div>

        {/* Dashboard Content */}
        <main className="flex-1 p-6">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {stats.map((stat, index) => (
              <div
                key={index}
                className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-lg rounded-xl border border-gray-700/50 p-6 hover:border-red-500/50 transition-all"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className={`${stat.color} w-12 h-12 rounded-lg flex items-center justify-center`}>
                    <stat.icon className="w-6 h-6 text-white" />
                  </div>
                  <span className={`text-sm font-semibold ${
                    stat.change.startsWith('+') ? 'text-green-500' : 'text-red-500'
                  }`}>
                    {stat.change}
                  </span>
                </div>
                <h3 className="text-2xl font-bold mb-1">{stat.value}</h3>
                <p className="text-sm text-gray-400">{stat.label}</p>
              </div>
            ))}
          </div>

          {/* Recent Orders */}
          <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-lg rounded-xl border border-gray-700/50 p-6">
            <h2 className="text-xl font-bold mb-6">Órdenes Recientes</h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-700">
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-300">ID</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-300">Cliente</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-300">Producto</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-300">Total</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-300">Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order, index) => (
                    <tr key={index} className="border-b border-gray-800/50 hover:bg-gray-800/30 transition-colors">
                      <td className="py-4 px-4 text-sm">{order.id}</td>
                      <td className="py-4 px-4 text-sm">{order.cliente}</td>
                      <td className="py-4 px-4 text-sm">{order.producto}</td>
                      <td className="py-4 px-4 text-sm font-semibold">{order.total}</td>
                      <td className="py-4 px-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          order.estado === 'Entregado' ? 'bg-green-500/20 text-green-400' :
                          order.estado === 'Enviado' ? 'bg-blue-500/20 text-blue-400' :
                          order.estado === 'Procesando' ? 'bg-orange-500/20 text-orange-400' :
                          'bg-yellow-500/20 text-yellow-400'
                        }`}>
                          {order.estado}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}