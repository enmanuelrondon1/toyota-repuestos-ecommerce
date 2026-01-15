import { supabase } from './supabase';

export async function uploadProductImage(file: File): Promise<string | null> {
  try {
    // Validar el archivo
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      throw new Error('La imagen no puede superar los 5MB');
    }

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
    if (!allowedTypes.includes(file.type)) {
      throw new Error('Solo se permiten imágenes JPG, PNG o WEBP');
    }

    // Generar nombre único para el archivo
    const fileExt = file.name.split('.').pop();
    const fileName = `${Math.random().toString(36).substring(2)}-${Date.now()}.${fileExt}`;
    const filePath = `productos/${fileName}`;

    // Subir a Supabase Storage
    const { data, error } = await supabase.storage
      .from('productos-imagenes')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false
      });

    if (error) {
      console.error('Error al subir imagen:', error);
      throw error;
    }

    // Obtener la URL pública
    const { data: { publicUrl } } = supabase.storage
      .from('productos-imagenes')
      .getPublicUrl(filePath);

    return publicUrl;
  } catch (error) {
    console.error('Error en uploadProductImage:', error);
    return null;
  }
}

// Nueva función para subir múltiples imágenes
export async function uploadMultipleProductImages(files: File[]): Promise<string[]> {
  const urls: string[] = [];

  for (const file of files) {
    const url = await uploadProductImage(file);
    if (url) {
      urls.push(url);
    }
  }

  return urls;
}

export async function deleteProductImage(imageUrl: string): Promise<boolean> {
  try {
    // Extraer el path de la URL
    const urlParts = imageUrl.split('/productos-imagenes/');
    if (urlParts.length < 2) return false;
    
    const filePath = urlParts[1];

    const { error } = await supabase.storage
      .from('productos-imagenes')
      .remove([filePath]);

    if (error) {
      console.error('Error al eliminar imagen:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error en deleteProductImage:', error);
    return false;
  }
}

// Nueva función para eliminar múltiples imágenes
export async function deleteMultipleProductImages(imageUrls: string[]): Promise<boolean> {
  try {
    const paths: string[] = [];

    for (const imageUrl of imageUrls) {
      const urlParts = imageUrl.split('/productos-imagenes/');
      if (urlParts.length >= 2) {
        paths.push(urlParts[1]);
      }
    }

    if (paths.length === 0) return true;

    const { error } = await supabase.storage
      .from('productos-imagenes')
      .remove(paths);

    if (error) {
      console.error('Error al eliminar imágenes:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error en deleteMultipleProductImages:', error);
    return false;
  }
}