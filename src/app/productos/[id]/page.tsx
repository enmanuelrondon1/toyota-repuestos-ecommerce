// src/app/productos/[id]/page.tsx
import ProductoDetalle from '@/components/productos/ProductoDetalle';
import { supabase } from '@/lib/supabase';
import { notFound } from 'next/navigation';

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function ProductoPage({ params }: PageProps) {
  const { id } = await params;
  return <ProductoDetalle id={id} />;
}

// Generar metadata dinámica para SEO
export async function generateMetadata({ params }: PageProps) {
  const { id } = await params;
  
  try {
    const numericId = parseInt(id, 10);

    if (isNaN(numericId)) {
      return {
        title: 'ID de producto no válido - Toyota Parts Pro',
      };
    }

    const { data: producto } = await supabase
      .from('productos')
      .select('nombre, descripcion, precio')
      .eq('id', numericId)
      .single();

    if (!producto) {
      return {
        title: 'Producto no encontrado - Toyota Parts Pro',
      };
    }

    return {
      title: `${producto.nombre} - $${producto.precio} | Toyota Parts Pro`,
      description: producto.descripcion || `Compra ${producto.nombre} al mejor precio. Repuestos originales Toyota.`,
    };
  } catch (error) {
    return {
      title: 'Producto - Toyota Parts Pro',
    };
  }
}