//src/lib/supabase.ts
import { createClient } from '@supabase/supabase-js';
import { Database } from './database.types';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey);

// ==================== FUNCIONES DE AUTENTICACIÓN ====================

export async function registrarUsuario(
  email: string,
  password: string,
  nombre: string
) {
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        nombre
      }
    }
  });

  if (authError) throw authError;

  if (authData.user) {
    const { error: profileError } = await supabase.from('profiles').insert({
      id: authData.user.id,
      nombre,
      email,
    });

    if (profileError) throw profileError;
  }

  return authData;
}

export async function loginUsuario(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password
  });

  if (error) throw error;
  
  if (typeof window !== 'undefined') {
    window.location.href = '/admin/dashboard';
  }
  
  return data;
}

export async function logoutUsuario() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function obtenerUsuarioActual() {
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

export async function obtenerSesion() {
  const { data: { session } } = await supabase.auth.getSession();
  return session;
}

export async function obtenerPerfilUsuario() {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (error) {
    console.error('Error obteniendo perfil:', error);
    return null;
  }

  return data;
}

// ==================== FUNCIONES DEL CARRITO ====================

export async function agregarAlCarritoDB(
  userId: string,
  productoId: number,
  cantidad: number = 1
) {
  const { data, error } = await supabase
    .from('carrito_items')
    .upsert(
      {
        user_id: userId,
        producto_id: productoId,
        cantidad
      },
      {
        onConflict: 'user_id,producto_id'
      }
    )
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function obtenerCarrito(userId: string) {
  const { data, error } = await supabase
    .from('carrito_items')
    .select(
      `
      *,
      productos(*)
      `
    )
    .eq('user_id', userId);

  if (error) throw error;
  return data;
}

export async function actualizarCantidadCarrito(
  userId: string,
  productoId: number,
  cantidad: number
) {
  if (cantidad <= 0) {
    return eliminarDelCarritoDB(userId, productoId);
  }

  const { data, error } = await supabase
    .from('carrito_items')
    .update({ cantidad })
    .eq('user_id', userId)
    .eq('producto_id', productoId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function eliminarDelCarritoDB(userId: string, productoId: number) {
  const { error } = await supabase
    .from('carrito_items')
    .delete()
    .eq('user_id', userId)
    .eq('producto_id', productoId);

  if (error) throw error;
}

export async function limpiarCarritoDB(userId: string) {
  const { error } = await supabase
    .from('carrito_items')
    .delete()
    .eq('user_id', userId);

  if (error) throw error;
}

// ==================== FUNCIONES DE FAVORITOS ====================

export async function agregarAFavoritosDB(
  userId: string,
  productoId: number
) {
  const { data, error } = await supabase
    .from('favoritos')
    .insert({
      user_id: userId,
      producto_id: productoId
    })
    .select()
    .single();

  if (error) {
    // Si ya existe, no es un error
    if (error.code === '23505') {
      return null;
    }
    throw error;
  }
  return data;
}

export async function eliminarDeFavoritosDB(userId: string, productoId: number) {
  const { error } = await supabase
    .from('favoritos')
    .delete()
    .eq('user_id', userId)
    .eq('producto_id', productoId);

  if (error) throw error;
}

export async function obtenerFavoritos(userId: string) {
  const { data, error } = await supabase
    .from('favoritos')
    .select(
      `
      *,
      productos(*)
      `
    )
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data;
}

export async function verificarEsFavorito(userId: string, productoId: number) {
  const { data, error } = await supabase
    .from('favoritos')
    .select('id')
    .eq('user_id', userId)
    .eq('producto_id', productoId)
    .maybeSingle();

  if (error) throw error;
  return !!data;
}