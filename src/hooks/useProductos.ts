//src/hooks/useProductos.ts - HOOK CON CACHÉ
import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { Database } from '@/lib/database.types';

type Producto = Database['public']['Tables']['productos']['Row'];

interface UseProductosOptions {
  categoria?: string;
  limite?: number;
}

// Caché simple en memoria
const cache = new Map<string, { data: Producto[]; timestamp: number }>();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutos

export function useProductos(options: UseProductosOptions = {}) {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const cacheKey = JSON.stringify(options);

  const cargarProductos = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Verificar caché
      const cached = cache.get(cacheKey);
      if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
        setProductos(cached.data);
        setLoading(false);
        return;
      }

      // Query optimizada
            let query = supabase
              .from('productos')
              .select('*')
              .order('created_at', { ascending: false });
      
            if (options.categoria && options.categoria !== 'Todos') {
              query = query.eq('categoria', options.categoria);
            }

      if (options.limite) {
        query = query.limit(options.limite);
      }

      const { data, error: queryError } = await query;

      if (queryError) throw queryError;

      // Guardar en caché
      cache.set(cacheKey, { data: data || [], timestamp: Date.now() });
      setProductos(data || []);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Error desconocido'));
    } finally {
      setLoading(false);
    }
  }, [cacheKey, options.categoria, options.limite]);

  useEffect(() => {
    cargarProductos();
  }, [cargarProductos]);

  const invalidarCache = useCallback(() => {
    cache.delete(cacheKey);
    cargarProductos();
  }, [cacheKey, cargarProductos]);

  return { productos, loading, error, refetch: cargarProductos, invalidarCache };
}

// Hook para producto individual con caché
export function useProducto(id: number) {
  const [producto, setProducto] = useState<Producto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const cacheKey = `producto_${id}`;

  const cargarProducto = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const cached = cache.get(cacheKey);
      if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
        setProducto(cached.data[0] || null);
        setLoading(false);
        return;
      }

      const { data, error: queryError } = await supabase
        .from('productos')
        .select('*')
        .eq('id', id)
        .single();

      if (queryError) throw queryError;

      cache.set(cacheKey, { data: [data], timestamp: Date.now() });
      setProducto(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Error desconocido'));
      setProducto(null);
    } finally {
      setLoading(false);
    }
  }, [id, cacheKey]);

  useEffect(() => {
    cargarProducto();
  }, [cargarProducto]);

  return { producto, loading, error, refetch: cargarProducto };
}