// src/components/carrito/Carrito.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Trash2,
  Plus,
  Minus,
  ShoppingCart,
  ArrowLeft,
  CreditCard,
} from "lucide-react";
import { useCarrito } from "@/context/CarritoContext";
import { supabase } from "@/lib/supabase";

export default function Carrito() {
  const router = useRouter();
  const {
    items,
    quitarDelCarrito,
    actualizarCantidad,
    limpiarCarrito,
    cantidadTotal,
    subtotal,
  } = useCarrito();
  const [procesando, setProcesando] = useState(false);

  // Datos del cliente para checkout
  const [datosCliente, setDatosCliente] = useState({
    nombre: "",
    email: "",
    telefono: "",
    direccion: "",
  });

  const envio = subtotal > 100 ? 0 : 10; // Envío gratis por compras mayores a $100
  const total = subtotal + envio;

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();

    if (items.length === 0) {
      alert("Tu carrito está vacío");
      return;
    }

    setProcesando(true);

    try {
      // 1. Crear la orden
      const { data: orden, error: errorOrden } = await supabase
        .from("ordenes")
        .insert([
          {
            total: total,
            estado: "pendiente",
            cliente_nombre: datosCliente.nombre,
            cliente_email: datosCliente.email,
            cliente_telefono: datosCliente.telefono,
            direccion_envio: datosCliente.direccion,
          },
        ])
        .select()
        .single();

      if (errorOrden) throw errorOrden;

      // 2. Crear los items de la orden
      const ordenItems = items.map((item) => ({
        orden_id: orden.id,
        producto_id: item.producto.id,
        cantidad: item.cantidad,
        precio_unitario: item.producto.precio,
        subtotal: item.producto.precio * item.cantidad,
      }));

      const { error: errorItems } = await supabase
        .from("orden_items")
        .insert(ordenItems);

      if (errorItems) throw errorItems;

      // 3. Actualizar stock de productos
      for (const item of items) {
        const { error: errorStock } = await supabase
          .from("productos")
          .update({
            stock: item.producto.stock - item.cantidad,
          })
          .eq("id", item.producto.id);

        if (errorStock) throw errorStock;
      }

      // 4. Limpiar carrito y redirigir
      limpiarCarrito();
      alert(
        `¡Orden creada exitosamente! #${orden.id}\nRecibirás un email de confirmación.`
      );
      router.push("/");
    } catch (error: any) {
      console.error("Error al procesar orden:", error);
      alert("Error al procesar la orden: " + error.message);
    } finally {
      setProcesando(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-red-950 to-black text-white">
        {/* Carrito Vacío */}
        <div className="pt-32 pb-20 px-4 flex flex-col items-center justify-center min-h-screen">
          <ShoppingCart className="w-24 h-24 text-gray-600 mb-6" />
          <h1 className="text-3xl font-bold mb-4">Tu carrito está vacío</h1>
          <p className="text-gray-400 mb-8">
            Agrega productos para comenzar tu compra
          </p>
          <Link
            href="/productos"
            className="px-8 py-4 bg-gradient-to-r from-red-600 to-red-700 rounded-lg font-semibold hover:from-red-700 hover:to-red-800 transition-all transform hover:scale-105"
          >
            Ver Productos
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-red-950 to-black text-white">
      <div className="pt-24 pb-12 px-4 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link
            href="/productos"
            className="p-2 hover:bg-red-900/20 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-6 h-6" />
          </Link>
          <div>
            <h1 className="text-4xl font-bold">Carrito de Compras</h1>
            <p className="text-gray-400">{cantidadTotal} producto(s)</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Lista de productos */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => (
              <div
                key={item.producto.id}
                className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 rounded-xl border border-gray-700/50 p-6"
              >
                <div className="flex flex-col sm:flex-row gap-4">
                  {/* Imagen */}
                  <img
                    src={
                      item.producto.imagen ||
                      "https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=400"
                    }
                    alt={item.producto.nombre}
                    className="w-full sm:w-32 h-32 object-cover rounded-lg"
                  />

                  {/* Info */}
                  <div className="flex-1">
                    <h3 className="text-xl font-bold mb-1">
                      {item.producto.nombre}
                    </h3>
                    <p className="text-sm text-gray-400 mb-2">
                      {item.producto.codigo}
                    </p>
                    <p className="text-sm text-gray-400 mb-4">
                      {item.producto.categoria}
                    </p>

                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                      {/* Controles de cantidad */}
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => {
                            if (item.cantidad > 1) {
                              actualizarCantidad(
                                item.producto.id,
                                item.cantidad - 1
                              );
                            }
                          }}
                          className="p-2 bg-red-600/20 hover:bg-red-600 rounded-lg transition-colors"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="font-bold text-lg w-12 text-center">
                          {item.cantidad}
                        </span>
                        <button
                          onClick={() =>
                            actualizarCantidad(
                              item.producto.id,
                              item.cantidad + 1
                            )
                          }
                          className="p-2 bg-red-600/20 hover:bg-red-600 rounded-lg transition-colors"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Precio y eliminar */}
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="text-sm text-gray-400">
                            Precio unitario
                          </p>
                          <p className="text-xl font-bold text-red-500">
                            ${item.producto.precio.toFixed(2)}
                          </p>
                        </div>
                        <button
                          onClick={() => quitarDelCarrito(item.producto.id)}
                          className="p-2 hover:bg-red-500/20 text-red-400 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Resumen y Checkout */}
          <div className="lg:col-span-1">
            <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 rounded-xl border border-gray-700/50 p-6 sticky top-24">
              <h2 className="text-2xl font-bold mb-6">Resumen del Pedido</h2>

              {/* Totales */}
              <div className="space-y-3 mb-6 pb-6 border-b border-gray-700">
                <div className="flex justify-between text-gray-400">
                  <span>Subtotal</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-400">
                  <span>Envío</span>
                  <span>{envio === 0 ? "GRATIS" : `$${envio.toFixed(2)}`}</span>
                </div>
                <div className="flex justify-between text-2xl font-bold">
                  <span>Total</span>
                  <span className="text-red-500">${total.toFixed(2)}</span>
                </div>
              </div>

              {/* Formulario de datos */}
              <form onSubmit={handleCheckout} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Nombre Completo
                  </label>
                  <input
                    type="text"
                    required
                    value={datosCliente.nombre}
                    onChange={(e) =>
                      setDatosCliente({
                        ...datosCliente,
                        nombre: e.target.value,
                      })
                    }
                    className="w-full px-4 py-3 bg-white/10 rounded-lg border border-white/20 focus:outline-none focus:border-red-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={datosCliente.email}
                    onChange={(e) =>
                      setDatosCliente({
                        ...datosCliente,
                        email: e.target.value,
                      })
                    }
                    className="w-full px-4 py-3 bg-white/10 rounded-lg border border-white/20 focus:outline-none focus:border-red-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Teléfono
                  </label>
                  <input
                    type="tel"
                    required
                    value={datosCliente.telefono}
                    onChange={(e) =>
                      setDatosCliente({
                        ...datosCliente,
                        telefono: e.target.value,
                      })
                    }
                    className="w-full px-4 py-3 bg-white/10 rounded-lg border border-white/20 focus:outline-none focus:border-red-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Dirección de Envío
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={datosCliente.direccion}
                    onChange={(e) =>
                      setDatosCliente({
                        ...datosCliente,
                        direccion: e.target.value,
                      })
                    }
                    className="w-full px-4 py-3 bg-white/10 rounded-lg border border-white/20 focus:outline-none focus:border-red-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={procesando}
                  className="w-full py-4 bg-gradient-to-r from-red-600 to-red-700 rounded-lg font-bold hover:from-red-700 hover:to-red-800 transition-all transform hover:scale-105 shadow-lg shadow-red-900/50 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2"
                >
                  <CreditCard className="w-5 h-5" />
                  {procesando ? "Procesando..." : "Procesar Orden"}
                </button>
              </form>

              {subtotal < 100 && (
                <p className="text-sm text-center text-gray-400 mt-4">
                  💡 Agrega ${(100 - subtotal).toFixed(2)} más para envío gratis
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}