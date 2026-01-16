"use client";

import { memo, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { Plus, Minus } from "lucide-react";
import { useCarrito } from "@/context/CarritoContext";
import { toast } from "sonner";

type Product = {
  id: number;
  nombre: string;
  codigo: string;
  precio: number;
  stock: number;
  imagen: string | null;
  categoria: string;
};

interface ProductCardProps {
  producto: Product;
  cantidadEnCarrito: number;
}

const ProductCard = memo(function ProductCard({
  producto,
  cantidadEnCarrito,
}: ProductCardProps) {
  const { agregarAlCarrito, actualizarCantidad } = useCarrito();

  const handleAgregar = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      agregarAlCarrito(producto, 1);
      toast.success("Producto agregado al carrito");
    },
    [producto, agregarAlCarrito]
  );

  const handleQuitar = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      if (cantidadEnCarrito > 1) {
        actualizarCantidad(producto.id, cantidadEnCarrito - 1);
      } else {
        actualizarCantidad(producto.id, 0);
      }
    },
    [producto.id, cantidadEnCarrito, actualizarCantidad]
  );

  const handleIncrement = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      agregarAlCarrito(producto, 1);
    },
    [producto, agregarAlCarrito]
  );

  return (
    <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 rounded-xl border border-gray-700/50 hover:border-red-500/50 transition-all overflow-hidden group h-full flex flex-col">
      <Link
        href={`/productos/${producto.id}`}
        className="relative h-48 overflow-hidden bg-gray-800"
      >
        <Image
          src={
            producto.imagen ||
            "https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=400"
          }
          alt={producto.nombre}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover group-hover:scale-110 transition-transform duration-300"
          loading="lazy"
        />
        <div className="absolute top-2 right-2 bg-red-600 px-2 py-1 rounded text-xs font-bold z-10">
          Stock: {producto.stock}
        </div>
      </Link>

      <div className="p-4 space-y-3 flex flex-col flex-grow">
        <div className="flex-grow">
          <Link href={`/productos/${producto.id}`}>
            <h3 className="font-bold text-lg mb-1 line-clamp-2 hover:text-red-400 transition-colors">
              {producto.nombre}
            </h3>
          </Link>
          <p className="text-sm text-gray-400">{producto.codigo}</p>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-400">{producto.categoria}</span>
          <span className="text-2xl font-bold text-red-500">
            ${producto.precio.toFixed(2)}
          </span>
        </div>

        {cantidadEnCarrito > 0 ? (
          <div className="flex items-center justify-between bg-red-600/20 border border-red-500 rounded-lg p-2 mt-auto">
            <button
              onClick={handleQuitar}
              className="p-1 hover:bg-red-600 rounded transition-colors"
              aria-label="Quitar producto"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="font-bold">{cantidadEnCarrito}</span>
            <button
              onClick={handleIncrement}
              className="p-1 hover:bg-red-600 rounded transition-colors"
              aria-label="Añadir producto"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button
            onClick={handleAgregar}
            disabled={producto.stock <= 0}
            className="w-full py-3 bg-gradient-to-r from-red-600 to-red-700 rounded-lg font-semibold hover:from-red-700 hover:to-red-800 transition-all transform hover:scale-105 mt-auto disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
          >
            {producto.stock > 0 ? "Agregar al Carrito" : "Sin Stock"}
          </button>
        )}
      </div>
    </div>
  );
});

export default ProductCard;
