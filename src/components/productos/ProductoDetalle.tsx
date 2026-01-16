//src/components/productos/ProductoDetalle.tsx - OPTIMIZADO
"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  Plus,
  Minus,
  ShoppingCart,
  Heart,
  Share2,
  Package,
  Shield,
  Truck,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { Database } from "@/lib/database.types";
import { useCarrito } from "@/context/CarritoContext";
import { useFavoritos } from "@/context/FavoritosContext";
import { toast } from "sonner";

type Producto = Database["public"]["Tables"]["productos"]["Row"];

interface ProductoDetalleProps {
  id: string;
}

export default function ProductoDetalle({ id }: ProductoDetalleProps) {
  const [producto, setProducto] = useState<Producto | null>(null);
  const [productosRelacionados, setProductosRelacionados] = useState<Producto[]>([]);
  const [loading, setLoading] = useState(true);
  const [cantidad, setCantidad] = useState(1);
  const [indiceImagen, setIndiceImagen] = useState(0);
  const [mostrarZoom, setMostrarZoom] = useState(false);

  const { agregarAlCarrito } = useCarrito();
  const { esFavorito, toggleFavorito } = useFavoritos();

  useEffect(() => {
    cargarProducto();
  }, [id]);

  // OPTIMIZACIÓN 1: Cargar producto y relacionados en paralelo con campos específicos
  const cargarProducto = async () => {
    try {
      setLoading(true);
      const numericId = parseInt(id, 10);

      if (isNaN(numericId)) {
        console.error("ID de producto no válido:", id);
        setLoading(false);
        return;
      }

      // Cargar producto y relacionados en paralelo
      const [productoResponse, relacionadosResponse] = await Promise.all([
        supabase
          .from("productos")
          .select("*")
          .eq("id", numericId)
          .single(),
        
        // Cargar relacionados con todos los campos para mantener el tipo Producto
        supabase
          .from("productos")
          .select("*")
          .neq("id", numericId)
          .limit(4)
      ]);

      if (productoResponse.error || !productoResponse.data) {
        console.error("Error cargando producto:", productoResponse.error);
        toast.error("Producto no encontrado");
        return;
      }

      setProducto(productoResponse.data);

      // Filtrar relacionados por categoría después de cargarlos
      if (relacionadosResponse.data) {
        const relacionadosFiltrados = relacionadosResponse.data
          .filter(p => p.categoria === productoResponse.data.categoria)
          .slice(0, 4);
        setProductosRelacionados(relacionadosFiltrados);
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("Error al cargar el producto");
    } finally {
      setLoading(false);
    }
  };

  // OPTIMIZACIÓN 2: Memoizar array de imágenes
  const imagenes = useMemo(() => {
    if (!producto) return [];
    
    const todasLasImagenes = [
      producto.imagen || "https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=800",
    ];

    if (producto.imagenes_adicionales && Array.isArray(producto.imagenes_adicionales)) {
      const imagenesAdicionales = producto.imagenes_adicionales.filter(
        (img): img is string => typeof img === "string" && img.length > 0
      );
      todasLasImagenes.push(...imagenesAdicionales);
    }

    return todasLasImagenes;
  }, [producto]);

  const imagenPrincipal = imagenes[indiceImagen] || imagenes[0];

  // OPTIMIZACIÓN 3: useCallback para handlers
  const handleAgregarCarrito = useCallback(() => {
    if (producto) {
      agregarAlCarrito(producto, cantidad);
      toast.success(
        `${cantidad} ${cantidad === 1 ? "producto agregado" : "productos agregados"} al carrito`
      );
    }
  }, [producto, cantidad, agregarAlCarrito]);

  const handleToggleFavorito = useCallback(() => {
    if (producto) {
      toggleFavorito(producto);
    }
  }, [producto, toggleFavorito]);

  const incrementarCantidad = useCallback(() => {
    if (producto && cantidad < producto.stock) {
      setCantidad(prev => prev + 1);
    }
  }, [producto, cantidad]);

  const decrementarCantidad = useCallback(() => {
    setCantidad(prev => Math.max(1, prev - 1));
  }, []);

  const cambiarImagen = useCallback((nuevoIndice: number) => {
    if (nuevoIndice >= 0 && nuevoIndice < imagenes.length) {
      setIndiceImagen(nuevoIndice);
    }
  }, [imagenes.length]);

  const siguienteImagen = useCallback(() => {
    setIndiceImagen(prev => (prev + 1) % imagenes.length);
  }, [imagenes.length]);

  const imagenAnterior = useCallback(() => {
    setIndiceImagen(prev => (prev - 1 + imagenes.length) % imagenes.length);
  }, [imagenes.length]);

  const handleCompartir = useCallback(() => {
    if (navigator.share) {
      navigator.share({
        title: producto?.nombre,
        text: producto?.descripcion ?? undefined,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success("Enlace copiado al portapapeles");
    }
  }, [producto]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-red-950 to-black flex items-center justify-center">
        <div className="animate-pulse">
          <div className="text-white text-xl">Cargando producto...</div>
        </div>
      </div>
    );
  }

  if (!producto) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-red-950 to-black flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-white mb-4">
            Producto no encontrado
          </h1>
          <Link
            href="/productos"
            className="text-red-400 hover:text-red-300 inline-flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Volver a productos
          </Link>
        </div>
      </div>
    );
  }

  const stockDisponible = producto.stock > 0;
  const stockBajo = producto.stock > 0 && producto.stock <= 5;
  const esFavoritoActual = esFavorito(producto.id);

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
          <Link 
            href={`/categorias/${producto.categoria.toLowerCase().replace(/\s/g, "-").normalize("NFD").replace(/[\u0300-\u036f]/g, "")}`}
            className="text-gray-400 hover:text-red-400 transition-colors"
          >
            {producto.categoria}
          </Link>
          <span className="text-gray-600">/</span>
          <span className="text-white">{producto.nombre}</span>
        </div>

        {/* Contenido Principal */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
          {/* Galería de Imágenes */}
          <div className="space-y-4">
            <div className="relative aspect-square bg-gray-800 rounded-2xl overflow-hidden group">
              {/* OPTIMIZACIÓN 4: Next/Image con priority para imagen principal */}
              <Image
                src={imagenPrincipal}
                alt={producto.nombre}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover cursor-zoom-in"
                priority={indiceImagen === 0}
                quality={85}
              />

              <button
                onClick={() => setMostrarZoom(!mostrarZoom)}
                className="absolute bottom-4 right-4 p-3 bg-black/50 hover:bg-black/70 rounded-lg transition-colors backdrop-blur-sm z-10"
              >
                <ZoomIn className="w-5 h-5" />
              </button>

              <div className="absolute top-4 right-4 z-10">
                {stockDisponible ? (
                  <div className={`px-4 py-2 rounded-lg font-bold backdrop-blur-sm ${stockBajo ? "bg-yellow-600/80" : "bg-green-600/80"}`}>
                    {stockBajo ? `Solo ${producto.stock} disponibles` : "En Stock"}
                  </div>
                ) : (
                  <div className="px-4 py-2 bg-red-600/80 rounded-lg font-bold backdrop-blur-sm">
                    Agotado
                  </div>
                )}
              </div>

              {imagenes.length > 1 && (
                <>
                  <button
                    onClick={imagenAnterior}
                    className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-black/50 hover:bg-black/70 rounded-full transition-colors backdrop-blur-sm z-10"
                  >
                    <ChevronLeft className="w-6 h-6" />
                  </button>
                  <button
                    onClick={siguienteImagen}
                    className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-black/50 hover:bg-black/70 rounded-full transition-colors backdrop-blur-sm z-10"
                  >
                    <ChevronRight className="w-6 h-6" />
                  </button>

                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-black/50 px-3 py-2 rounded-full backdrop-blur-sm z-10">
                    <span className="text-sm font-medium">
                      {indiceImagen + 1} / {imagenes.length}
                    </span>
                  </div>
                </>
              )}
            </div>

            {/* Miniaturas */}
            {imagenes.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {imagenes.map((imagen, idx) => (
                  <button
                    key={idx}
                    onClick={() => cambiarImagen(idx)}
                    className={`relative aspect-square rounded-lg overflow-hidden border-2 transition-all ${
                      idx === indiceImagen
                        ? "border-red-500 ring-2 ring-red-500/50"
                        : "border-gray-700 hover:border-gray-600"
                    }`}
                  >
                    <Image
                      src={imagen}
                      alt={`${producto.nombre} ${idx + 1}`}
                      fill
                      sizes="(max-width: 1024px) 25vw, 12.5vw"
                      className="object-cover"
                      loading="lazy"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Información del Producto */}
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <span className="px-3 py-1 bg-red-600/20 border border-red-500/50 rounded-full text-sm">
                {producto.codigo}
              </span>
              <Link
                href={`/categorias/${producto.categoria.toLowerCase().replace(/\s/g, "-").normalize("NFD").replace(/[\u0300-\u036f]/g, "")}`}
                className="px-3 py-1 bg-white/10 border border-white/20 rounded-full text-sm hover:bg-white/20 transition-colors"
              >
                {producto.categoria}
              </Link>
            </div>

            <h1 className="text-4xl md:text-5xl font-bold leading-tight">
              {producto.nombre}
            </h1>

            <div className="flex items-baseline gap-4">
              <span className="text-5xl font-bold text-red-500">
                ${producto.precio.toFixed(2)}
              </span>
              <span className="text-gray-400">USD</span>
            </div>

            <div className="border-t border-gray-700 pt-6">
              <h3 className="text-xl font-bold mb-3">Descripción</h3>
              <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">
                {producto.descripcion || "Repuesto original Toyota de alta calidad."}
              </p>
            </div>

            <div className="border-t border-gray-700 pt-6">
              <h3 className="text-lg font-semibold mb-3">Cantidad</h3>
              <div className="flex items-center gap-4">
                <div className="flex items-center bg-white/10 border border-white/20 rounded-lg">
                  <button
                    onClick={decrementarCantidad}
                    className="p-3 hover:bg-white/10 transition-colors disabled:opacity-50"
                    disabled={cantidad <= 1}
                  >
                    <Minus className="w-5 h-5" />
                  </button>
                  <span className="px-6 font-bold text-xl">{cantidad}</span>
                  <button
                    onClick={incrementarCantidad}
                    className="p-3 hover:bg-white/10 transition-colors disabled:opacity-50"
                    disabled={!stockDisponible || cantidad >= producto.stock}
                  >
                    <Plus className="w-5 h-5" />
                  </button>
                </div>
                <span className="text-gray-400">{producto.stock} disponibles</span>
              </div>
            </div>

            <div className="flex gap-4 pt-6">
              <button
                onClick={handleAgregarCarrito}
                disabled={!stockDisponible}
                className="flex-1 py-4 bg-gradient-to-r from-red-600 to-red-700 rounded-lg font-bold hover:from-red-700 hover:to-red-800 transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2"
              >
                <ShoppingCart className="w-5 h-5" />
                {stockDisponible ? "Agregar al Carrito" : "Sin Stock"}
              </button>
              <button
                onClick={handleToggleFavorito}
                className={`p-4 rounded-lg transition-all ${
                  esFavoritoActual
                    ? "bg-red-600/20 border border-red-500/50"
                    : "bg-white/10 border border-white/20 hover:bg-white/20"
                }`}
              >
                <Heart className={`w-5 h-5 ${esFavoritoActual ? "fill-red-500 text-red-500" : ""}`} />
              </button>
              <button
                onClick={handleCompartir}
                className="p-4 bg-white/10 border border-white/20 rounded-lg hover:bg-white/20 transition-colors"
              >
                <Share2 className="w-5 h-5" />
              </button>
            </div>

            <div className="border-t border-gray-700 pt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center gap-3 p-4 bg-white/5 rounded-lg hover:bg-white/10 transition-colors">
                <Shield className="w-6 h-6 text-red-500 flex-shrink-0" />
                <div>
                  <p className="font-semibold">Garantía Incluida</p>
                  <p className="text-sm text-gray-400">Calidad certificada</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 bg-white/5 rounded-lg hover:bg-white/10 transition-colors">
                <Truck className="w-6 h-6 text-red-500 flex-shrink-0" />
                <div>
                  <p className="font-semibold">Envío Rápido</p>
                  <p className="text-sm text-gray-400">24-48 horas</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 bg-white/5 rounded-lg hover:bg-white/10 transition-colors">
                <Package className="w-6 h-6 text-red-500 flex-shrink-0" />
                <div>
                  <p className="font-semibold">Original Toyota</p>
                  <p className="text-sm text-gray-400">100% auténtico</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 bg-white/5 rounded-lg hover:bg-white/10 transition-colors">
                <CheckCircle className="w-6 h-6 text-red-500 flex-shrink-0" />
                <div>
                  <p className="font-semibold">Devoluciones</p>
                  <p className="text-sm text-gray-400">30 días</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Productos Relacionados */}
        {productosRelacionados.length > 0 && (
          <div className="border-t border-gray-700 pt-12">
            <h2 className="text-3xl font-bold mb-8">
              Productos Relacionados de <span className="text-red-500">{producto.categoria}</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {productosRelacionados.map((relacionado) => (
                <Link
                  key={relacionado.id}
                  href={`/productos/${relacionado.id}`}
                  className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 rounded-xl border border-gray-700/50 hover:border-red-500/50 transition-all overflow-hidden group"
                >
                  <div className="relative h-48 overflow-hidden bg-gray-800">
                    <Image
                      src={relacionado.imagen || "https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=400"}
                      alt={relacionado.nombre}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover group-hover:scale-110 transition-transform duration-300"
                      loading="lazy"
                    />
                  </div>
                  <div className="p-4 space-y-2">
                    <h3 className="font-bold line-clamp-2">{relacionado.nombre}</h3>
                    <p className="text-sm text-gray-400">{relacionado.codigo}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-2xl font-bold text-red-500">
                        ${relacionado.precio.toFixed(2)}
                      </span>
                      <span className="text-sm text-gray-400">Stock: {relacionado.stock}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}