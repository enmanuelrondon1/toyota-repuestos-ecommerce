// src/app/admin/productos/page.tsx
import GestionProductos from '@/components/admin/GestionProductos';

export const metadata = {
  title: 'Productos - Admin | Toyota Parts Pro',
  description: 'Gestión de productos',
};

export default function ProductosAdminPage() {
  return <GestionProductos />;
}