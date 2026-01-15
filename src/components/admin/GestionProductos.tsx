'use client';

import { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2,
  Package
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { uploadProductImage, deleteMultipleProductImages } from '@/lib/upload';
import { toast } from 'sonner';
import { Database } from '@/lib/database.types';
import ModalProducto from './ModalProducto';

type Producto = Database['public']['Tables']['productos']['Row'];

interface ImagenProducto {
  id: string;
  url: string;
  archivo?: File;
  preview?: string;
  orden: number;
}

interface FormData {
  nombre: string;
  codigo: string;
  categoria: string;
  precio: string;
  stock: string;
  descripcion: string;
}

export default function GestionProductos() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [loading, setLoading] = useState(true);
  const [busqueda, setBusqueda] = useState('');
  const [categoriaFiltro, setCategoriaFiltro] = useState('Todos');
  const [modalAbierto, setModalAbierto] = useState(false);
  const [productoEditando, setProductoEditando] = useState<Producto | null>(null);
  const [eliminando, setEliminando] = useState<number | null>(null);
  
  const [imagenes, setImagenes] = useState<ImagenProducto[]>([]);
  const [uploading, setUploading] = useState(false);

  const [formData, setFormData] = useState<FormData>({
    nombre: '',
    codigo: '',
    categoria: 'Motor',
    precio: '',
    stock: '',
    descripcion: ''
  });

  const categorias = ['Motor', 'Frenos', 'Sistema Eléctrico', 'Transmisión', 'Suspensión'];

  useEffect(() => {
    cargarProductos();
  }, []);

  // ==================== CARGAR PRODUCTOS ====================
  const cargarProductos = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('productos')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setProductos(data || []);
    } catch (error) {
      console.error('Error cargando productos:', error);
      toast.error('Error al cargar productos');
    } finally {
      setLoading(false);
    }
  };

  // ==================== GUARDAR PRODUCTO ====================
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (imagenes.length === 0) {
      toast.error('Agrega al menos una imagen');
      return;
    }

    setLoading(true);
    setUploading(true);

    try {
      const imagenesSubidas: string[] = [];
      toast.loading('Subiendo imágenes...');

      // Subir todas las imágenes nuevas
      for (const imagen of imagenes) {
        if (imagen.archivo) {
          const url = await uploadProductImage(imagen.archivo);
          if (url) {
            imagenesSubidas.push(url);
          } else {
            throw new Error(`Error al subir ${imagen.archivo.name}`);
          }
        } else if (imagen.url) {
          imagenesSubidas.push(imagen.url);
        }
      }

      toast.dismiss();

      if (imagenesSubidas.length === 0) {
        throw new Error('No se pudieron subir las imágenes');
      }

      const imagenPrincipal = imagenesSubidas[0];
      const imagenesAdicionales = imagenesSubidas.slice(1);

      const datos = {
        nombre: formData.nombre,
        codigo: formData.codigo,
        categoria: formData.categoria,
        precio: parseFloat(formData.precio),
        stock: parseInt(formData.stock),
        imagen: imagenPrincipal,
        imagenes_adicionales: imagenesAdicionales,
        descripcion: formData.descripcion
      };

      if (productoEditando) {
        // Eliminar imágenes antiguas que no estén en la nueva lista
        const imagenesAntiguasAEliminar = [];
        
        if (productoEditando.imagen && !imagenesSubidas.includes(productoEditando.imagen)) {
          imagenesAntiguasAEliminar.push(productoEditando.imagen);
        }
        
        if (productoEditando.imagenes_adicionales) {
          const imagenesAdicAntiguos = Array.isArray(productoEditando.imagenes_adicionales)
            ? productoEditando.imagenes_adicionales
            : [];
          
          imagenesAdicAntiguos.forEach(url => {
            if (typeof url === 'string' && !imagenesSubidas.includes(url)) {
              imagenesAntiguasAEliminar.push(url);
            }
          });
        }

        if (imagenesAntiguasAEliminar.length > 0) {
          await deleteMultipleProductImages(imagenesAntiguasAEliminar);
        }

        const { error } = await supabase
          .from('productos')
          .update(datos)
          .eq('id', productoEditando.id);

        if (error) throw error;
        toast.success('Producto actualizado correctamente');
      } else {
        const { error } = await supabase
          .from('productos')
          .insert([datos]);

        if (error) throw error;
        toast.success('Producto creado correctamente');
      }

      cerrarModal();
      cargarProductos();
    } catch (error: any) {
      console.error('Error guardando producto:', error);
      toast.error('Error: ' + error.message);
    } finally {
      setLoading(false);
      setUploading(false);
    }
  };

  // ==================== EDITAR PRODUCTO ====================
  const handleEditar = (producto: Producto) => {
    setProductoEditando(producto);
    setFormData({
      nombre: producto.nombre,
      codigo: producto.codigo,
      categoria: producto.categoria,
      precio: producto.precio.toString(),
      stock: producto.stock.toString(),
      descripcion: producto.descripcion || ''
    });

    const imagenesExistentes: ImagenProducto[] = [];
    
    if (producto.imagen) {
      imagenesExistentes.push({
        id: `existing-main`,
        url: producto.imagen,
        orden: 0
      });
    }

    if (producto.imagenes_adicionales && Array.isArray(producto.imagenes_adicionales)) {
      producto.imagenes_adicionales.forEach((url, index) => {
        if (typeof url === 'string') {
          imagenesExistentes.push({
            id: `existing-${index}`,
            url: url,
            orden: index + 1
          });
        }
      });
    }

    setImagenes(imagenesExistentes);
    setModalAbierto(true);
  };

  // ==================== ELIMINAR PRODUCTO ====================
  const handleEliminar = async (id: number) => {
    if (!confirm('¿Estás seguro de eliminar este producto?')) return;

    try {
      setEliminando(id);
      const producto = productos.find(p => p.id === id);
      
      const imagenesAEliminar: string[] = [];
      
      if (producto?.imagen) {
        imagenesAEliminar.push(producto.imagen);
      }

      if (producto?.imagenes_adicionales && Array.isArray(producto.imagenes_adicionales)) {
        producto.imagenes_adicionales.forEach(url => {
          if (typeof url === 'string') {
            imagenesAEliminar.push(url);
          }
        });
      }

      if (imagenesAEliminar.length > 0) {
        await deleteMultipleProductImages(imagenesAEliminar);
      }

      const { error } = await supabase
        .from('productos')
        .delete()
        .eq('id', id);

      if (error) throw error;
      toast.success('Producto eliminado correctamente');
      cargarProductos();
    } catch (error: any) {
      console.error('Error eliminando producto:', error);
      toast.error('Error al eliminar producto');
    } finally {
      setEliminando(null);
    }
  };

  // ==================== CERRAR MODAL ====================
  const cerrarModal = () => {
    setModalAbierto(false);
    setProductoEditando(null);
    setFormData({
      nombre: '',
      codigo: '',
      categoria: 'Motor',
      precio: '',
      stock: '',
      descripcion: ''
    });
    setImagenes([]);
  };

  const productosFiltrados = productos.filter(producto => {
    const coincideBusqueda = producto.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
                            producto.codigo.toLowerCase().includes(busqueda.toLowerCase());
    const coincideCategoria = categoriaFiltro === 'Todos' || producto.categoria === categoriaFiltro;
    return coincideBusqueda && coincideCategoria;
  });

  if (loading && productos.length === 0) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-white text-xl">Cargando productos...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ==================== HEADER ==================== */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold mb-2">Gestión de Productos</h1>
          <p className="text-gray-400">{productos.length} productos en total</p>
        </div>
        <button
          onClick={() => setModalAbierto(true)}
          className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-red-600 to-red-700 rounded-lg font-semibold hover:from-red-700 hover:to-red-800 transition-all"
        >
          <Plus className="w-5 h-5" />
          Nuevo Producto
        </button>
      </div>

      {/* ==================== FILTROS ==================== */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <input
            type="text"
            placeholder="Buscar por nombre o código..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="w-full px-4 py-3 bg-white/10 backdrop-blur-md rounded-lg border border-white/20 focus:outline-none focus:border-red-500 transition-colors pl-12"
          />
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        </div>
        <select
          value={categoriaFiltro}
          onChange={(e) => setCategoriaFiltro(e.target.value)}
          className="px-4 py-3 bg-white/10 backdrop-blur-md rounded-lg border border-white/20 focus:outline-none focus:border-red-500 transition-colors"
        >
          <option value="Todos" className="bg-gray-900">Todas las categorías</option>
          {categorias.map(cat => (
            <option key={cat} value={cat} className="bg-gray-900">{cat}</option>
          ))}
        </select>
      </div>

      {/* ==================== TABLA DE PRODUCTOS ==================== */}
      <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 rounded-2xl border border-gray-700/50 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-900/50 border-b border-gray-700">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-semibold">Producto</th>
                <th className="px-6 py-4 text-left text-sm font-semibold">Código</th>
                <th className="px-6 py-4 text-left text-sm font-semibold">Categoría</th>
                <th className="px-6 py-4 text-left text-sm font-semibold">Precio</th>
                <th className="px-6 py-4 text-left text-sm font-semibold">Stock</th>
                <th className="px-6 py-4 text-right text-sm font-semibold">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {productosFiltrados.map((producto) => (
                <tr key={producto.id} className="hover:bg-gray-800/30 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={producto.imagen || 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=100'}
                        alt={producto.nombre}
                        className="w-12 h-12 object-cover rounded-lg"
                      />
                      <div>
                        <p className="font-semibold">{producto.nombre}</p>
                        <p className="text-sm text-gray-400 line-clamp-1">{producto.descripcion}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-300">{producto.codigo}</td>
                  <td className="px-6 py-4">
                    <span className="px-3 py-1 bg-red-600/20 border border-red-500/50 rounded-full text-sm">
                      {producto.categoria}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-bold text-red-500">${producto.precio}</td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                      producto.stock === 0 ? 'bg-red-600/20 text-red-400' :
                      producto.stock <= 5 ? 'bg-yellow-600/20 text-yellow-400' :
                      'bg-green-600/20 text-green-400'
                    }`}>
                      {producto.stock}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleEditar(producto)}
                        className="p-2 bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/50 rounded-lg transition-colors"
                        title="Editar"
                      >
                        <Edit className="w-4 h-4 text-blue-400" />
                      </button>
                      <button
                        onClick={() => handleEliminar(producto.id)}
                        disabled={eliminando === producto.id}
                        className="p-2 bg-red-600/20 hover:bg-red-600/30 border border-red-500/50 rounded-lg transition-colors disabled:opacity-50"
                        title="Eliminar"
                      >
                        <Trash2 className="w-4 h-4 text-red-400" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {productosFiltrados.length === 0 && (
            <div className="text-center py-12">
              <Package className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <p className="text-xl text-gray-400">No se encontraron productos</p>
            </div>
          )}
        </div>
      </div>

      {/* ==================== MODAL ==================== */}
      <ModalProducto
        abierto={modalAbierto}
        productoEditando={productoEditando}
        formData={formData}
        imagenes={imagenes}
        uploading={uploading}
        categorias={categorias}
        onFormDataChange={setFormData}
        onImagenesChange={setImagenes}
        onSubmit={handleSubmit}
        onClose={cerrarModal}
      />
    </div>
  );
}