//src/app/favoritos/page.tsx
'use client';

import { useFavoritos } from '@/context/FavoritosContext';
import { useCarrito } from '@/context/CarritoContext';
import Link from 'next/link';
import { Heart, ShoppingCart, Trash2, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';

export default function FavoritosPage() {
  const { favoritos, eliminarDeFavoritos, loading } = useFavoritos();
  const { agregarAlCarrito } = useCarrito();

  const handleAgregarCarrito = async (producto: any) => {
    await agregarAlCarrito(producto, 1);
    toast.success('Producto agregado al carrito');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-red-950 to-black flex items-center justify-center">
        <div className="text-white text-xl">Cargando favoritos...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-red-950 to-black text-white">
      <div className="pt-24 pb-12 px-4 max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Link 
            href="/productos" 
            className="inline-flex items-center gap-2 text-gray-400 hover:text-red-400 transition-colors mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            Volver a productos
          </Link>
          <div className="flex items-center gap-3">
            <div className="p-3 bg-red-600/20 border border-red-500/50 rounded-lg">
              <Heart className="w-6 h-6 text-red-500 fill-red-500" />
            </div>
            <div>
              <h1 className="text-4xl font-bold">Mis Favoritos</h1>
              <p className="text-gray-400 mt-1">
                {favoritos.length} {favoritos.length === 1 ? 'producto guardado' : 'productos guardados'}
              </p>
            </div>
          </div>
        </div>

        {/* Lista de Favoritos */}
        {favoritos.length === 0 ? (
          <div className="text-center py-16">
            <div className="inline-block p-6 bg-white/5 rounded-full mb-6">
              <Heart className="w-16 h-16 text-gray-600" />
            </div>
            <h2 className="text-2xl font-bold mb-2">No tienes favoritos aún</h2>
            <p className="text-gray-400 mb-6">
              Explora nuestros productos y guarda tus favoritos
            </p>
            <Link 
              href="/productos"
              className="inline-block px-6 py-3 bg-gradient-to-r from-red-600 to-red-700 rounded-lg font-bold hover:from-red-700 hover:to-red-800 transition-all"
            >
              Ver Productos
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {favoritos.map((producto) => (
              <div
                key={producto.id}
                className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 rounded-xl border border-gray-700/50 hover:border-red-500/50 transition-all overflow-hidden group"
              >
                <Link href={`/productos/${producto.id}`}>
                  <div className="relative h-48 overflow-hidden bg-gray-800">
                    <img
                      src={producto.imagen || 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=400'}
                      alt={producto.nombre}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                    {producto.stock <= 0 && (
                      <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                        <span className="text-white font-bold text-lg">Agotado</span>
                      </div>
                    )}
                    {producto.stock > 0 && producto.stock <= 5 && (
                      <div className="absolute top-2 right-2 px-3 py-1 bg-yellow-600/90 rounded-lg text-xs font-bold">
                        ¡Últimas unidades!
                      </div>
                    )}
                  </div>
                </Link>

                <div className="p-4 space-y-3">
                  <Link href={`/productos/${producto.id}`}>
                    <h3 className="font-bold line-clamp-2 hover:text-red-400 transition-colors">
                      {producto.nombre}
                    </h3>
                  </Link>
                  <p className="text-sm text-gray-400">{producto.codigo}</p>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-bold text-red-500">
                      ${producto.precio.toFixed(2)}
                    </span>
                    <span className="text-sm text-gray-400">
                      Stock: {producto.stock}
                    </span>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={() => handleAgregarCarrito(producto)}
                      disabled={producto.stock <= 0}
                      className="flex-1 py-2 bg-gradient-to-r from-red-600 to-red-700 rounded-lg font-bold hover:from-red-700 hover:to-red-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm"
                    >
                      <ShoppingCart className="w-4 h-4" />
                      Agregar
                    </button>
                    <button
                      onClick={() => eliminarDeFavoritos(producto.id)}
                      className="p-2 bg-white/10 border border-white/20 rounded-lg hover:bg-red-600/20 hover:border-red-500/50 transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}