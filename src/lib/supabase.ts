import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// ==================== TIPOS DE DATOS ====================

export interface Producto {
  id: number;
  nombre: string;
  codigo: string;
  categoria: string;
  precio: number;
  stock: number;
  imagen: string | null;
  descripcion: string | null;
  created_at: string;
  updated_at: string;
}

export interface Categoria {
  id: number;
  nombre: string;
  descripcion: string | null;
  created_at: string;
}

export interface Orden {
  id: number;
  user_id: string;
  total: number;
  estado: string;
  cliente_nombre: string | null;
  cliente_email: string | null;
  cliente_telefono: string | null;
  direccion_envio: string | null;
  created_at: string;
  updated_at: string;
}

export interface OrdenItem {
  id: number;
  orden_id: number;
  producto_id: number;
  cantidad: number;
  precio_unitario: number;
  subtotal: number;
  created_at: string;
}

export interface Profile {
  id: string;
  nombre: string;
  email: string;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface CarritoItem {
  id: number;
  user_id: string;
  producto_id: number;
  cantidad: number;
  created_at: string;
  updated_at: string;
  producto?: Producto;
}

// ==================== FUNCIONES DE AUTENTICACIÓN ====================

export async function registrarUsuario(email: string, password: string, nombre: string) {
  // Registrar en Auth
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

  // Crear perfil
  if (authData.user) {
    const { error: profileError } = await supabase
      .from('profiles')
      .insert({
        id: authData.user.id,
        nombre,
        email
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
    .select();

  if (error) throw error;
  return data;
}

export async function obtenerCarrito(userId: string) {
  const { data, error } = await supabase
    .from('carrito_items')
    .select(
      `
      *,
      producto:productos(*)
      `
    )
    .eq('user_id', userId);

  if (error) throw error;
  return data as (CarritoItem & { producto: Producto })[];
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
    .select();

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