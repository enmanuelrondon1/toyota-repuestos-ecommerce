// src/components/admin/Dashboard.tsx
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Package, 
  DollarSign, 
  ShoppingBag, 
  TrendingUp,
  AlertTriangle,
  Eye,
  Edit
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Database } from '@/lib/database.types';

type Producto = Database['public']['Tables']['productos']['Row'];

export default function AdminDashboard() {
  const [estadisticas, setEstadisticas] = useState({
    totalProductos: 0,
    productosStock: 0,
    productosStockBajo: 0,
    productosAgotados: 0,
    valorInventario: 0,
  });
  const [productosStockBajo, setProductosStockBajo] = useState<Producto[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cargarEstadisticas();
  }, []);

  const cargarEstadisticas = async () => {
    try {
      setLoading(true);

      // Obtener todos los productos
      const { data: productos, error } = await supabase
        .from('productos')
        .select('*');

      if (error) {
        console.error('Error cargando productos:', error);
        return;
      }

      if (!productos) return;

      // Calcular estadísticas
      const stats = {
        totalProductos: productos.length,
        productosStock: productos.filter(p => p.stock > 5).length,
        productosStockBajo: productos.filter(p => p.stock > 0 && p.stock <= 5).length,
        productosAgotados: productos.filter(p => p.stock === 0).length,
        valorInventario: productos.reduce((sum, p) => sum + (p.precio * p.stock), 0),
      };

      setEstadisticas(stats);

      // Productos con stock bajo para alertas
      const stockBajo = productos
        .filter(p => p.stock > 0 && p.stock <= 5)
        .sort((a, b) => a.stock - b.stock)
        .slice(0, 5);
      
      setProductosStockBajo(stockBajo);

    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-white text-xl">Cargando estadísticas...</div>
      </div>
    );
  }

  const tarjetas = [
    {
      titulo: 'Total Productos',
      valor: estadisticas.totalProductos,
      icon: Package,
      color: 'from-blue-600 to-blue-700',
      descripcion: 'Productos en catálogo'
    },
    {
      titulo: 'Valor Inventario',
      valor: `$${estadisticas.valorInventario.toFixed(2)}`,
      icon: DollarSign,
      color: 'from-green-600 to-green-700',
      descripcion: 'Valor total del stock'
    },
    {
      titulo: 'Stock Bajo',
      valor: estadisticas.productosStockBajo,
      icon: AlertTriangle,
      color: 'from-yellow-600 to-yellow-700',
      descripcion: '5 o menos unidades',
      alerta: estadisticas.productosStockBajo > 0
    },
    {
      titulo: 'Agotados',
      valor: estadisticas.productosAgotados,
      icon: ShoppingBag,
      color: 'from-red-600 to-red-700',
      descripcion: 'Sin stock disponible',
      alerta: estadisticas.productosAgotados > 0
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold mb-2">Dashboard</h1>
        <p className="text-gray-400">Resumen general de tu tienda</p>
      </div>

      {/* Tarjetas de Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {tarjetas.map((tarjeta, index) => (
          <div
            key={index}
            className={`bg-gradient-to-br ${tarjeta.color} p-6 rounded-2xl shadow-xl relative overflow-hidden`}
          >
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <tarjeta.icon className="w-10 h-10 text-white/80" />
                {tarjeta.alerta && (
                  <div className="w-3 h-3 bg-white rounded-full animate-pulse" />
                )}
              </div>
              <h3 className="text-white/80 text-sm font-medium mb-1">
                {tarjeta.titulo}
              </h3>
              <p className="text-3xl font-bold text-white mb-1">
                {tarjeta.valor}
              </p>
              <p className="text-white/60 text-xs">
                {tarjeta.descripcion}
              </p>
            </div>
            <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-white/10 rounded-full" />
          </div>
        ))}
      </div>

      {/* Alertas de Stock Bajo */}
      {productosStockBajo.length > 0 && (
        <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 rounded-2xl border border-yellow-500/30 p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-yellow-600/20 rounded-lg">
              <AlertTriangle className="w-6 h-6 text-yellow-500" />
            </div>
            <div>
              <h2 className="text-xl font-bold">Alertas de Stock Bajo</h2>
              <p className="text-gray-400 text-sm">Productos que necesitan reabastecimiento</p>
            </div>
          </div>

          <div className="space-y-3">
            {productosStockBajo.map((producto) => (
              <div
                key={producto.id}
                className="flex items-center justify-between p-4 bg-gray-900/50 rounded-lg border border-gray-700/50 hover:border-yellow-500/50 transition-all"
              >
                <div className="flex items-center gap-4">
                  <img
                    src={producto.imagen || 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=100'}
                    alt={producto.nombre}
                    className="w-12 h-12 object-cover rounded-lg"
                  />
                  <div>
                    <h3 className="font-semibold">{producto.nombre}</h3>
                    <p className="text-sm text-gray-400">{producto.codigo}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-yellow-500 font-bold">
                      {producto.stock} {producto.stock === 1 ? 'unidad' : 'unidades'}
                    </p>
                    <p className="text-sm text-gray-400">${producto.precio}</p>
                  </div>
                  <Link
                    href={`/admin/productos?edit=${producto.id}`}
                    className="p-2 bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
                  >
                    <Edit className="w-5 h-5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <Link
            href="/admin/productos"
            className="block mt-4 text-center py-3 bg-yellow-600/20 hover:bg-yellow-600/30 border border-yellow-500/50 rounded-lg transition-colors"
          >
            Ver todos los productos con stock bajo
          </Link>
        </div>
      )}

      {/* Acciones Rápidas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link
          href="/admin/productos?action=new"
          className="p-6 bg-gradient-to-br from-gray-800/50 to-gray-900/50 rounded-2xl border border-gray-700/50 hover:border-red-500/50 transition-all group"
        >
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-red-600/20 rounded-lg group-hover:bg-red-600/30 transition-colors">
              <Package className="w-6 h-6 text-red-500" />
            </div>
            <div>
              <h3 className="font-bold">Agregar Producto</h3>
              <p className="text-sm text-gray-400">Nuevo producto al catálogo</p>
            </div>
          </div>
        </Link>

        <Link
          href="/admin/productos"
          className="p-6 bg-gradient-to-br from-gray-800/50 to-gray-900/50 rounded-2xl border border-gray-700/50 hover:border-red-500/50 transition-all group"
        >
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-blue-600/20 rounded-lg group-hover:bg-blue-600/30 transition-colors">
              <Eye className="w-6 h-6 text-blue-500" />
            </div>
            <div>
              <h3 className="font-bold">Ver Productos</h3>
              <p className="text-sm text-gray-400">Gestionar inventario</p>
            </div>
          </div>
        </Link>

        <Link
          href="/admin/ordenes"
          className="p-6 bg-gradient-to-br from-gray-800/50 to-gray-900/50 rounded-2xl border border-gray-700/50 hover:border-red-500/50 transition-all group"
        >
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-green-600/20 rounded-lg group-hover:bg-green-600/30 transition-colors">
              <ShoppingBag className="w-6 h-6 text-green-500" />
            </div>
            <div>
              <h3 className="font-bold">Ver Órdenes</h3>
              <p className="text-sm text-gray-400">Gestionar pedidos</p>
            </div>
          </div>
        </Link>
      </div>
    </div>
  );
}