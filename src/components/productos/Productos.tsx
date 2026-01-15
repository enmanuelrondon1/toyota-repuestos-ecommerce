//src/components/productos/Productos.tsx
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, ShoppingCart, User, Filter, X, Plus, Minus } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useCarrito } from '@/context/CarritoContext';
import { Database } from '@/lib/database.types';

type Producto = Database['public']['Tables']['productos']['Row'];

const categorias = ['Todos', 'Motor', 'Frenos', 'Sistema Eléctrico', 'Transmisión', 'Suspensión'];

export default function Productos() {
  const [busqueda, setBusqueda] = useState('');
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState('Todos');
  const [mostrarFiltros, setMostrarFiltros] = useState(false);
  const [productos, setProductos] = useState<Producto[]>([]);
  const [loading, setLoading] = useState(true);

  // Usar el contexto del carrito
  const { items, agregarAlCarrito, actualizarCantidad, cantidadTotal, subtotal } = useCarrito();

  // Cargar productos desde Supabase
  useEffect(() => {
    cargarProductos();
  }, []);

  const cargarProductos = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('productos')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error al cargar productos:', error);
        return;
      }

      setProductos(data || []);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  // Filtrar productos
  const productosFiltrados = productos.filter(producto => {
    const coincideBusqueda = producto.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
                            producto.codigo.toLowerCase().includes(busqueda.toLowerCase());
    const coincideCategoria = categoriaSeleccionada === 'Todos' || producto.categoria === categoriaSeleccionada;
    return coincideBusqueda && coincideCategoria;
  });

  // Obtener cantidad de un producto en el carrito
  const getCantidadEnCarrito = (productoId: number) => {
    const item = items.find(i => i.producto.id === productoId);
    return item ? item.cantidad : 0;
  };

  // Manejar agregar al carrito
  const handleAgregar = (producto: Producto) => {
    agregarAlCarrito(producto, 1);
  };

  // Manejar quitar del carrito
  const handleQuitar = (productoId: number) => {
    const cantidadActual = getCantidadEnCarrito(productoId);
    if (cantidadActual > 1) {
      actualizarCantidad(productoId, cantidadActual - 1);
    } else {
      actualizarCantidad(productoId, 0);
    }
  };

  // Manejar incrementar cantidad
  const handleIncrement = (producto: Producto) => {
    const cantidadActual = getCantidadEnCarrito(producto.id);
    agregarAlCarrito(producto, 1);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-red-950 to-black flex items-center justify-center">
        <div className="text-white text-xl">Cargando productos...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-red-950 to-black text-white">
      <div className="pt-24 pb-12 px-4 max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Catálogo de <span className="bg-gradient-to-r from-red-500 to-orange-400 bg-clip-text text-transparent">Repuestos</span>
          </h1>
          <p className="text-gray-400">Encuentra los repuestos originales Toyota que necesitas</p>
        </div>

        {/* Barra de búsqueda y filtros */}
        <div className="mb-8 space-y-4">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Búsqueda */}
            <div className="flex-1 relative">
              <input
                type="text"
                placeholder="Buscar por nombre o código..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                className="w-full px-4 py-3 bg-white/10 backdrop-blur-md rounded-lg border border-white/20 focus:outline-none focus:border-red-500 transition-colors pl-12"
              />
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            </div>

            {/* Botón filtros móvil */}
            <button
              onClick={() => setMostrarFiltros(!mostrarFiltros)}
              className="md:hidden px-6 py-3 bg-red-600 rounded-lg font-semibold hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
            >
              <Filter className="w-5 h-5" />
              Filtros
            </button>
          </div>

          {/* Categorías - Desktop */}
          <div className="hidden md:flex gap-2 flex-wrap">
            {categorias.map(categoria => (
              <button
                key={categoria}
                onClick={() => setCategoriaSeleccionada(categoria)}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${
                  categoriaSeleccionada === categoria
                    ? 'bg-red-600 text-white'
                    : 'bg-white/10 text-gray-300 hover:bg-white/20'
                }`}
              >
                {categoria}
              </button>
            ))}
          </div>

          {/* Categorías - Móvil */}
          {mostrarFiltros && (
            <div className="md:hidden bg-gray-900/50 backdrop-blur-md p-4 rounded-lg border border-white/20">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold">Filtrar por categoría</h3>
                <button onClick={() => setMostrarFiltros(false)}>
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex flex-col gap-2">
                {categorias.map(categoria => (
                  <button
                    key={categoria}
                    onClick={() => {
                      setCategoriaSeleccionada(categoria);
                      setMostrarFiltros(false);
                    }}
                    className={`px-4 py-2 rounded-lg font-medium transition-all text-left ${
                      categoriaSeleccionada === categoria
                        ? 'bg-red-600 text-white'
                        : 'bg-white/10 text-gray-300 hover:bg-white/20'
                    }`}
                  >
                    {categoria}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Grid de productos */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {productosFiltrados.map(producto => (
            <Link href={`/productos/${producto.id}`} key={producto.id}>
              <div
                className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 rounded-xl border border-gray-700/50 hover:border-red-500/50 transition-all overflow-hidden group h-full flex flex-col"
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
                <div className="p-4 space-y-3 flex flex-col flex-grow">
                  <div className="flex-grow">
                    <h3 className="font-bold text-lg mb-1 line-clamp-2">{producto.nombre}</h3>
                    <p className="text-sm text-gray-400">{producto.codigo}</p>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-400">{producto.categoria}</span>
                    <span className="text-2xl font-bold text-red-500">${producto.precio}</span>
                  </div>

                  {/* Botones de carrito */}
                  {getCantidadEnCarrito(producto.id) > 0 ? (
                    <div className="flex items-center justify-between bg-red-600/20 border border-red-500 rounded-lg p-2 mt-auto">
                      <button
                        onClick={(e) => { e.preventDefault(); handleQuitar(producto.id); }}
                        className="p-1 hover:bg-red-600 rounded transition-colors"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="font-bold">{getCantidadEnCarrito(producto.id)}</span>
                      <button
                        onClick={(e) => { e.preventDefault(); handleIncrement(producto); }}
                        className="p-1 hover:bg-red-600 rounded transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={(e) => { e.preventDefault(); handleAgregar(producto); }}
                      className="w-full py-3 bg-gradient-to-r from-red-600 to-red-700 rounded-lg font-semibold hover:from-red-700 hover:to-red-800 transition-all transform hover:scale-105 mt-auto"
                    >
                      Agregar al Carrito
                    </button>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Mensaje si no hay productos */}
        {productosFiltrados.length === 0 && (
          <div className="text-center py-20">
            <p className="text-2xl text-gray-400">No se encontraron productos</p>
            <button
              onClick={() => {
                setBusqueda('');
                setCategoriaSeleccionada('Todos');
              }}
              className="mt-4 px-6 py-3 bg-red-600 rounded-lg font-semibold hover:bg-red-700 transition-colors"
            >
              Limpiar filtros
            </button>
          </div>
        )}
      </div>

      {/* Carrito flotante */}
      {cantidadTotal > 0 && (
        <Link
          href="/carrito"
          className="fixed bottom-6 right-6 bg-gradient-to-r from-red-600 to-red-700 text-white px-6 py-4 rounded-xl shadow-2xl shadow-red-900/50 hover:from-red-700 hover:to-red-800 transition-all cursor-pointer"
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