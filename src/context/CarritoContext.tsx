//src/context/CarritoContext.tsx
"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import {
  obtenerUsuarioActual,
  obtenerCarrito,
  agregarAlCarritoDB,
  actualizarCantidadCarrito,
  eliminarDelCarritoDB,
  limpiarCarritoDB,
} from "@/lib/supabase";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { Database } from "@/lib/database.types";

type Producto = Database['public']['Tables']['productos']['Row'];

interface ItemCarrito {
  producto: Producto;
  cantidad: number;
}

interface CarritoContextType {
  items: ItemCarrito[];
  agregarAlCarrito: (producto: Producto, cantidad?: number) => Promise<void>;
  quitarDelCarrito: (productoId: number) => Promise<void>;
  actualizarCantidad: (productoId: number, cantidad: number) => Promise<void>;
  limpiarCarrito: () => Promise<void>;
  cantidadTotal: number;
  subtotal: number;
  loading: boolean;
  usuarioId: string | null;
}

const CarritoContext = createContext<CarritoContextType | undefined>(undefined);

export function CarritoProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ItemCarrito[]>([]);
  const [usuarioId, setUsuarioId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Verificar usuario al montar
  useEffect(() => {
    verificarUsuario();

    // Suscribirse a cambios de autenticación
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        setUsuarioId(session.user.id);
        await cargarCarrito(session.user.id);
      } else {
        setUsuarioId(null);
        setItems([]);
      }
    });

    return () => subscription?.unsubscribe();
  }, []);

  const verificarUsuario = async () => {
    try {
      const usuario = await obtenerUsuarioActual();
      if (usuario) {
        setUsuarioId(usuario.id);
        await cargarCarrito(usuario.id);
      }
    } catch (error) {
      console.error("Error verificando usuario:", error);
    } finally {
      setLoading(false);
    }
  };

  const cargarCarrito = async (userId: string) => {
    try {
      const carritoData = await obtenerCarrito(userId);
      if (carritoData) {
        const itemsFormateados = carritoData
          .map((item) => ({
            producto: item.productos, // Corregido: usar item.productos
            cantidad: item.cantidad,
          }))
          // Filtra items cuyo producto ya no existe
          .filter((item): item is ItemCarrito => !!item.producto);
        setItems(itemsFormateados);
      }
    } catch (error) {
      console.error("Error cargando carrito:", error);
      setItems([]);
    }
  };

  const agregarAlCarrito = async (producto: Producto, cantidad: number = 1) => {
    if (!usuarioId) {
      // Si no hay usuario, guardar en localStorage localmente
      setItems((prevItems) => {
        const itemExistente = prevItems.find(
          (item) => item.producto.id === producto.id
        );

        if (itemExistente) {
          return prevItems.map((item) =>
            item.producto.id === producto.id
              ? { ...item, cantidad: item.cantidad + cantidad }
              : item
          );
        } else {
          return [...prevItems, { producto, cantidad }];
        }
      });
      return;
    }

    try {
      const cantidadActual =
        items.find((i) => i.producto.id === producto.id)?.cantidad || 0;
      await agregarAlCarritoDB(
        usuarioId,
        producto.id,
        cantidadActual + cantidad
      );
      await cargarCarrito(usuarioId);
    } catch (error) {
      console.error("Error agregando al carrito:", error);
    }
  };

  const quitarDelCarrito = async (productoId: number) => {
    if (!usuarioId) {
      setItems((prevItems) =>
        prevItems.filter((item) => item.producto.id !== productoId)
      );
      toast.success("Producto eliminado del carrito");
      return;
    }

    try {
      await eliminarDelCarritoDB(usuarioId, productoId);
      await cargarCarrito(usuarioId);
      toast.success("Producto eliminado del carrito");
    } catch (error) {
      console.error("Error eliminando del carrito:", error);
      toast.error("Error al eliminar el producto del carrito");
    }
  };

  const actualizarCantidad = async (productoId: number, cantidad: number) => {
    if (cantidad <= 0) {
      await quitarDelCarrito(productoId);
      return;
    }

    if (!usuarioId) {
      setItems((prevItems) =>
        prevItems
          .map((item) =>
            item.producto.id === productoId ? { ...item, cantidad } : item
          )
          .filter((item) => item.cantidad > 0)
      );
      return;
    }

    try {
      await actualizarCantidadCarrito(usuarioId, productoId, cantidad);
      await cargarCarrito(usuarioId);
    } catch (error) {
      console.error("Error actualizando cantidad:", error);
    }
  };

  const limpiarCarrito = async () => {
    if (!usuarioId) {
      setItems([]);
      return;
    }

    try {
      await limpiarCarritoDB(usuarioId);
      setItems([]);
    } catch (error) {
      console.error("Error limpiando carrito:", error);
    }
  };

  const cantidadTotal = items.reduce((total, item) => total + item.cantidad, 0);
  const subtotal = items.reduce(
    (total, item) => total + item.producto.precio * item.cantidad,
    0
  );

  return (
    <CarritoContext.Provider
      value={{
        items,
        agregarAlCarrito,
        quitarDelCarrito,
        actualizarCantidad,
        limpiarCarrito,
        cantidadTotal,
        subtotal,
        loading,
        usuarioId,
      }}
    >
      {children}
    </CarritoContext.Provider>
  );
}

export function useCarrito() {
  const context = useContext(CarritoContext);
  if (context === undefined) {
    throw new Error("useCarrito debe usarse dentro de un CarritoProvider");
  }
  return context;
}