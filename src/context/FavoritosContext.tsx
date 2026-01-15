//src/context/FavoritosContext.tsx
"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import {
  obtenerUsuarioActual,
  obtenerFavoritos,
  agregarAFavoritosDB,
  eliminarDeFavoritosDB,
  verificarEsFavorito,
} from "@/lib/supabase";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { Database } from "@/lib/database.types";

type Producto = Database['public']['Tables']['productos']['Row'];

interface FavoritosContextType {
  favoritos: Producto[];
  agregarAFavoritos: (producto: Producto) => Promise<void>;
  eliminarDeFavoritos: (productoId: number) => Promise<void>;
  esFavorito: (productoId: number) => boolean;
  toggleFavorito: (producto: Producto) => Promise<void>;
  cantidadFavoritos: number;
  loading: boolean;
  usuarioId: string | null;
}

const FavoritosContext = createContext<FavoritosContextType | undefined>(undefined);

export function FavoritosProvider({ children }: { children: React.ReactNode }) {
  const [favoritos, setFavoritos] = useState<Producto[]>([]);
  const [usuarioId, setUsuarioId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    verificarUsuario();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        setUsuarioId(session.user.id);
        await cargarFavoritos(session.user.id);
      } else {
        setUsuarioId(null);
        setFavoritos([]);
      }
    });

    return () => subscription?.unsubscribe();
  }, []);

  const verificarUsuario = async () => {
    try {
      const usuario = await obtenerUsuarioActual();
      if (usuario) {
        setUsuarioId(usuario.id);
        await cargarFavoritos(usuario.id);
      }
    } catch (error) {
      console.error("Error verificando usuario:", error);
    } finally {
      setLoading(false);
    }
  };

  const cargarFavoritos = async (userId: string) => {
    try {
      const favoritosData = await obtenerFavoritos(userId);
      if (favoritosData) {
        const productosFormateados = favoritosData
          .map((item) => item.productos)
          .filter((producto): producto is Producto => !!producto);
        setFavoritos(productosFormateados);
      }
    } catch (error) {
      console.error("Error cargando favoritos:", error);
      setFavoritos([]);
    }
  };

  const agregarAFavoritos = async (producto: Producto) => {
    if (!usuarioId) {
      toast.error("Debes iniciar sesión para agregar favoritos");
      return;
    }

    try {
      await agregarAFavoritosDB(usuarioId, producto.id);
      setFavoritos((prev) => [...prev, producto]);
      toast.success("Agregado a favoritos");
    } catch (error) {
      console.error("Error agregando a favoritos:", error);
      toast.error("Error al agregar a favoritos");
    }
  };

  const eliminarDeFavoritos = async (productoId: number) => {
    if (!usuarioId) {
      return;
    }

    try {
      await eliminarDeFavoritosDB(usuarioId, productoId);
      setFavoritos((prev) => prev.filter((p) => p.id !== productoId));
      toast.success("Eliminado de favoritos");
    } catch (error) {
      console.error("Error eliminando de favoritos:", error);
      toast.error("Error al eliminar de favoritos");
    }
  };

  const esFavorito = (productoId: number): boolean => {
    return favoritos.some((p) => p.id === productoId);
  };

  const toggleFavorito = async (producto: Producto) => {
    if (esFavorito(producto.id)) {
      await eliminarDeFavoritos(producto.id);
    } else {
      await agregarAFavoritos(producto);
    }
  };

  const cantidadFavoritos = favoritos.length;

  return (
    <FavoritosContext.Provider
      value={{
        favoritos,
        agregarAFavoritos,
        eliminarDeFavoritos,
        esFavorito,
        toggleFavorito,
        cantidadFavoritos,
        loading,
        usuarioId,
      }}
    >
      {children}
    </FavoritosContext.Provider>
  );
}

export function useFavoritos() {
  const context = useContext(FavoritosContext);
  if (context === undefined) {
    throw new Error("useFavoritos debe usarse dentro de un FavoritosProvider");
  }
  return context;
}