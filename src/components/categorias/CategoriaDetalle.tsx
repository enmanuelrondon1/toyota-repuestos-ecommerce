// src/components/categorias/CategoriaDetalle.tsx
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, Plus, Minus, ArrowLeft } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Database } from '@/lib/database.types';
import { useCarrito } from '@/context/CarritoContext';

interface CategoriaDetalleProps {
  slug: string;
}

type Producto = Database['public']['Tables']['productos']['Row'];

// Mapeo EXACTO de slugs a nombres de categorías en la BD
const categoriaMap: Record<string, string> = {
  'motor': 'Motor',
  'frenos': 'Frenos',
  'sistema-electrico': 'Sistema Eléctrico',
  'transmision': 'Transmisión',
  'suspension': 'Suspensión'
};

export default function CategoriaDetalle({ slug }: CategoriaDetalleProps) {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [loading, setLoading] = useState(true);
  const [busqueda, setBusqueda] = useState('');
  const [ordenar, setOrdenar] = useState<'precio-asc' | 'precio-desc' | 'nombre'>('nombre');

  const { items, agregarAlCarrito, actualizarCantidad, cantidadTotal, subtotal } = useCarrito();

  const categoriaNombre = categoriaMap[slug];

  useEffect(() => {
    cargarProductos();
  }, [slug]);

  const cargarProductos = async () => {
    try {
      setLoading(true);
      
      console.log('Buscando productos para categoría:', categoriaNombre);

      // Primero, vamos a obtener TODAS las categorías disponibles en la BD
      const { data: todasCategorias } = await supabase
        .from('productos')
        .select('categoria');
      
      console.log('Categorías disponibles en BD:', [...new Set(todasCategorias?.map(p => p.categoria))]);

      // Ahora buscar productos con la categoría exacta
      const { data, error } = await supabase
        .from('productos')
        .select('*')
        .ilike('categoria', categoriaNombre) // ilike es case-insensitive
        .order('nombre', { ascending: true });

      if (error) {
        console.error('Error al cargar productos:', error);
        return;
      }

      console.log('Productos encontrados:', data?.length);
      setProductos(data || []);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  // Filtrar y ordenar productos
  const productosFiltrados = productos
    .filter(producto =>
      producto.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      producto.codigo.toLowerCase().includes(busqueda.toLowerCase())
    )
    .sort((a, b) => {
      switch (ordenar) {
        case 'precio-asc':
          return a.precio - b.precio;
        case 'precio-desc':
          return b.precio - a.precio;
        case 'nombre':
        default:
          return a.nombre.localeCompare(b.nombre);
      }
    });

  const getCantidadEnCarrito = (productoId: number) => {
    const item = items.find(i => i.producto.id === productoId);
    return item ? item.cantidad : 0;
  };

  const handleAgregar = (producto: Producto) => {
    agregarAlCarrito(producto, 1);
  };

  const handleQuitar = (productoId: number) => {
    const cantidadActual = getCantidadEnCarrito(productoId);
    if (cantidadActual > 1) {
      actualizarCantidad(productoId, cantidadActual - 1);
    } else {
      actualizarCantidad(productoId, 0);
    }
  };

  const handleIncrement = (producto: Producto) => {
    agregarAlCarrito(producto, 1);
  };

  if (!categoriaNombre) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-red-950 to-black flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-white mb-4">Categoría no encontrada</h1>
          <p className="text-gray-400 mb-6">La categoría "{slug}" no existe</p>
          <Link href="/productos" className="text-red-400 hover:text-red-300 inline-flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" />
            Volver a productos
          </Link>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-red-950 to-black flex items-center justify-center">
        <div className="text-white text-xl">Cargando productos de {categoriaNombre}...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-red-950 to-black text-white">
      <div className="pt-24 pb-12 px-4 max-w-7xl mx-auto">
        {/* Breadcrumb */}
        <div className="mb-6 flex items-center gap-2 text-sm">
          <Link href="/" className="text-gray-400 hover:text-red-400 transition-colors">
            Inicio
          </Link>
          <span className="text-gray-600">/</span>
          <Link href="/productos" className="text-gray-400 hover:text-red-400 transition-colors">
            Productos
          </Link>
          <span className="text-gray-600">/</span>
          <span className="text-white">{categoriaNombre}</span>
        </div>

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Repuestos de <span className="bg-gradient-to-r from-red-500 to-orange-400 bg-clip-text text-transparent">{categoriaNombre}</span>
          </h1>
          <p className="text-gray-400">
            {productosFiltrados.length} {productosFiltrados.length === 1 ? 'producto disponible' : 'productos disponibles'}
          </p>
        </div>

        {/* Barra de búsqueda y filtros */}
        <div className="mb-8 flex flex-col md:flex-row gap-4">
          {/* Búsqueda */}
          <div className="flex-1 relative">
            <input
              type="text"
              placeholder="Buscar en esta categoría..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="w-full px-4 py-3 bg-white/10 backdrop-blur-md rounded-lg border border-white/20 focus:outline-none focus:border-red-500 transition-colors pl-12"
            />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          </div>

          {/* Ordenar */}
          <select
            value={ordenar}
            onChange={(e) => setOrdenar(e.target.value as any)}
            className="px-4 py-3 bg-white/10 backdrop-blur-md rounded-lg border border-white/20 focus:outline-none focus:border-red-500 transition-colors"
          >
            <option value="nombre" className="bg-gray-900">Ordenar por nombre</option>
            <option value="precio-asc" className="bg-gray-900">Precio: Menor a mayor</option>
            <option value="precio-desc" className="bg-gray-900">Precio: Mayor a menor</option>
          </select>
        </div>

        {/* Grid de productos */}
        {productosFiltrados.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {productosFiltrados.map(producto => (
              <div
                key={producto.id}
                className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 rounded-xl border border-gray-700/50 hover:border-red-500/50 transition-all overflow-hidden group cursor-pointer"
                onClick={() => window.location.href = `/productos/${producto.id}`}
              >
                {/* Imagen */}
                <div className="relative h-48 overflow-hidden bg-gray-800">
                  <img
                    src={producto.imagen || 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=400'}
                    alt={producto.nombre}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  <div className="absolute top-2 right-2 bg-red-600 px-2 py-1 rounded text-xs font-bold">
                    Stock: {producto.stock}
                  </div>
                </div>

                {/* Contenido */}
                <div className="p-4 space-y-3">
                  <div>
                    <h3 className="font-bold text-lg mb-1 line-clamp-2">{producto.nombre}</h3>
                    <p className="text-sm text-gray-400">{producto.codigo}</p>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-400">{producto.categoria}</span>
                    <span className="text-2xl font-bold text-red-500">${producto.precio}</span>
                  </div>

                  {/* Botones de carrito */}
                  {getCantidadEnCarrito(producto.id) > 0 ? (
                    <div className="flex items-center justify-between bg-red-600/20 border border-red-500 rounded-lg p-2">
                      <button
                        onClick={() => handleQuitar(producto.id)}
                        className="p-1 hover:bg-red-600 rounded transition-colors"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="font-bold">{getCantidadEnCarrito(producto.id)}</span>
                      <button
                        onClick={() => handleIncrement(producto)}
                        className="p-1 hover:bg-red-600 rounded transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => handleAgregar(producto)}
                      className="w-full py-3 bg-gradient-to-r from-red-600 to-red-700 rounded-lg font-semibold hover:from-red-700 hover:to-red-800 transition-all transform hover:scale-105"
                    >
                      Agregar al Carrito
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <p className="text-2xl text-gray-400 mb-2">No se encontraron productos en esta categoría</p>
            <p className="text-gray-500 mb-6">Intenta buscar en otra categoría o limpia los filtros</p>
            <Link
              href="/productos"
              className="inline-block px-6 py-3 bg-red-600 rounded-lg font-semibold hover:bg-red-700 transition-colors"
            >
              Ver todos los productos
            </Link>
          </div>
        )}
      </div>

      {/* Carrito flotante */}
      {cantidadTotal > 0 && (
        <Link
          href="/carrito"
          className="fixed bottom-6 right-6 bg-gradient-to-r from-red-600 to-red-700 text-white px-6 py-4 rounded-xl shadow-2xl shadow-red-900/50 hover:from-red-700 hover:to-red-800 transition-all cursor-pointer z-40"
        >
          <div className="flex items-center gap-4">
            <div>
              <p className="text-sm opacity-90">Total del carrito</p>
              <p className="text-2xl font-bold">${subtotal.toFixed(2)}</p>
            </div>
            <div className="px-6 py-3 bg-white text-red-600 rounded-lg font-bold">
              Ver Carrito ({cantidadTotal})
            </div>
          </div>
        </Link>
      )}
    </div>
  );
}