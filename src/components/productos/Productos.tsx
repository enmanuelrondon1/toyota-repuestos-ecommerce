//src/components/productos/Productos.tsx
"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { useCarrito } from "@/context/CarritoContext";
import { toast } from "sonner";
import { useDebounce } from "@/hooks/useDebounce";
import ProductCard from "./ProductCard";
import { FilterBar } from "./FilterBar";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

type Product = {
  id: number;
  nombre: string;
  codigo: string;
  precio: number;
  stock: number;
  imagen: string | null;
  categoria: string;
  created_at: string;
  updated_at: string;
  descripcion: string | null;
  imagenes_adicionales: string[] | null;
};

const PRODUCTOS_POR_PAGINA = 12;
const SEARCH_DEBOUNCE_DELAY = 300;

export default function Productos() {
  const [busqueda, setBusqueda] = useState("");
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState("Todos");
  const [mostrarFiltros, setMostrarFiltros] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [paginaActual, setPaginaActual] = useState(1);

  const { items, cantidadTotal, subtotal } = useCarrito();
  
  // Debounce de búsqueda para mejorar rendimiento
  const busquedaDebounced = useDebounce(busqueda, SEARCH_DEBOUNCE_DELAY);

  const cargarProductos = useCallback(async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("productos")
        .select(
          "id, nombre, codigo, precio, stock, imagen, categoria, descripcion, imagenes_adicionales, created_at, updated_at"
        )
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error al cargar productos:", error);
        toast.error("Error al cargar productos");
        return;
      }

      setProducts(data || []);
    } catch (error) {
      console.error("Error:", error);
      toast.error("Error inesperado");
    } finally {
      setLoading(false);
    }
  }, []);

  // Cargar productos al montar
  useEffect(() => {
    cargarProductos();
  }, [cargarProductos]);

  // Filtrar productos usando búsqueda debounced
  const productosFiltrados = useMemo(() => {
    return products.filter((producto) => {
      const coincideBusqueda =
        producto.nombre.toLowerCase().includes(busquedaDebounced.toLowerCase()) ||
        producto.codigo.toLowerCase().includes(busquedaDebounced.toLowerCase());
      const coincideCategoria =
        categoriaSeleccionada === "Todos" ||
        producto.categoria === categoriaSeleccionada;
      return coincideBusqueda && coincideCategoria;
    });
  }, [products, busquedaDebounced, categoriaSeleccionada]);

  // Paginación
  const productosPaginados = useMemo(() => {
    const inicio = (paginaActual - 1) * PRODUCTOS_POR_PAGINA;
    const fin = inicio + PRODUCTOS_POR_PAGINA;
    return productosFiltrados.slice(inicio, fin);
  }, [productosFiltrados, paginaActual]);

  const totalPaginas = useMemo(
    () => Math.ceil(productosFiltrados.length / PRODUCTOS_POR_PAGINA),
    [productosFiltrados.length]
  );

  // Reset a página 1 cuando cambian los filtros
  useEffect(() => {
    setPaginaActual(1);
  }, [busquedaDebounced, categoriaSeleccionada]);

  // Mapa de cantidades en carrito para acceso O(1)
  const cantidadEnCarritoMap = useMemo(() => {
    const map = new Map<number, number>();
    items.forEach((item) => {
      map.set(item.producto.id, item.cantidad);
    });
    return map;
  }, [items]);

  // Handlers
  const handleCategoriaChange = useCallback((categoria: string) => {
    setCategoriaSeleccionada(categoria);
  }, []);

  const handlePaginaChange = useCallback((pagina: number) => {
    setPaginaActual(pagina);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleLimpiarFiltros = useCallback(() => {
    setBusqueda("");
    setCategoriaSeleccionada("Todos");
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-red-950 to-black flex items-center justify-center">
        <div className="animate-pulse">
          <div className="text-white text-xl">Cargando productos...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-red-950 to-black text-white">
      <div className="pt-24 pb-12 px-4 max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Catálogo de{" "}
            <span className="bg-gradient-to-r from-red-500 to-orange-400 bg-clip-text text-transparent">
              Repuestos
            </span>
          </h1>
          <p className="text-gray-400">
            {productosFiltrados.length}{" "}
            {productosFiltrados.length === 1
              ? "producto encontrado"
              : "productos encontrados"}
          </p>
        </div>

        {/* Barra de búsqueda y filtros */}
        <FilterBar
          busqueda={busqueda}
          categoriaSeleccionada={categoriaSeleccionada}
          mostrarFiltros={mostrarFiltros}
          onBusquedaChange={setBusqueda}
          onCategoriaChange={handleCategoriaChange}
          onToggleFiltros={() => setMostrarFiltros(!mostrarFiltros)}
        />

        {/* Grid de productos */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
          {productosPaginados.map((producto) => (
            <ProductCard
              key={producto.id}
              producto={producto}
              cantidadEnCarrito={cantidadEnCarritoMap.get(producto.id) || 0}
            />
          ))}
        </div>

        {/* Paginación */}
        {totalPaginas > 1 && (
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    handlePaginaChange(Math.max(1, paginaActual - 1));
                  }}
                  className={paginaActual === 1 ? "pointer-events-none opacity-50" : ""}
                />
              </PaginationItem>

              {Array.from({ length: totalPaginas }, (_, i) => i + 1).map(
                (page) => (
                  <PaginationItem key={page}>
                    <PaginationLink
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        handlePaginaChange(page);
                      }}
                      isActive={paginaActual === page}
                    >
                      {page}
                    </PaginationLink>
                  </PaginationItem>
                )
              )}

              <PaginationItem>
                <PaginationNext
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    handlePaginaChange(Math.min(totalPaginas, paginaActual + 1));
                  }}
                  className={paginaActual === totalPaginas ? "pointer-events-none opacity-50" : ""}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        )}

        {/* Mensaje si no hay productos */}
        {productosFiltrados.length === 0 && !loading && (
          <div className="text-center py-20">
            <p className="text-2xl text-gray-400 mb-4">
              No se encontraron productos
            </p>
            <button
              onClick={handleLimpiarFiltros}
              className="px-6 py-3 bg-red-600 rounded-lg font-semibold hover:bg-red-700 transition-colors"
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