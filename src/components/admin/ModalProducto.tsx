// src/components/admin/ModalProducto.tsx
'use client';

import { X, Save } from 'lucide-react';
import SectionImagenes from './SectionImagenes';
import { Database } from '@/lib/database.types';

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

interface ModalProductoProps {
  abierto: boolean;
  productoEditando: Producto | null;
  formData: FormData;
  imagenes: ImagenProducto[];
  uploading: boolean;
  categorias: string[];
  onFormDataChange: (data: FormData) => void;
  onImagenesChange: (imagenes: ImagenProducto[]) => void;
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
}

export default function ModalProducto({
  abierto,
  productoEditando,
  formData,
  imagenes,
  uploading,
  categorias,
  onFormDataChange,
  onImagenesChange,
  onSubmit,
  onClose
}: ModalProductoProps) {
  
  if (!abierto) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl border border-gray-700 w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        
        {/* Header Modal */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700 sticky top-0 bg-gray-900/95">
          <h2 className="text-2xl font-bold">
            {productoEditando ? 'Editar Producto' : 'Nuevo Producto'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Formulario */}
        <form onSubmit={onSubmit} className="p-6 space-y-6">
          
          {/* ========== SECCIÓN: IMÁGENES ========== */}
          <SectionImagenes 
            imagenes={imagenes}
            onImagenesChange={onImagenesChange}
          />

          {/* ========== DATOS DEL PRODUCTO ========== */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Nombre *</label>
              <input
                type="text"
                value={formData.nombre}
                onChange={(e) => onFormDataChange({ ...formData, nombre: e.target.value })}
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg focus:outline-none focus:border-red-500 transition-colors"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Código *</label>
              <input
                type="text"
                value={formData.codigo}
                onChange={(e) => onFormDataChange({ ...formData, codigo: e.target.value })}
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg focus:outline-none focus:border-red-500 transition-colors"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Categoría *</label>
              <select
                value={formData.categoria}
                onChange={(e) => onFormDataChange({ ...formData, categoria: e.target.value })}
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg focus:outline-none focus:border-red-500 transition-colors"
                required
              >
                {categorias.map(cat => (
                  <option key={cat} value={cat} className="bg-gray-900">{cat}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Precio (USD) *</label>
              <input
                type="number"
                step="0.01"
                value={formData.precio}
                onChange={(e) => onFormDataChange({ ...formData, precio: e.target.value })}
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg focus:outline-none focus:border-red-500 transition-colors"
                required
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-2">Stock *</label>
              <input
                type="number"
                value={formData.stock}
                onChange={(e) => onFormDataChange({ ...formData, stock: e.target.value })}
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg focus:outline-none focus:border-red-500 transition-colors"
                required
              />
            </div>
          </div>

          {/* Descripción */}
          <div>
            <label className="block text-sm font-medium mb-2">Descripción</label>
            <textarea
              value={formData.descripcion}
              onChange={(e) => onFormDataChange({ ...formData, descripcion: e.target.value })}
              rows={4}
              className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg focus:outline-none focus:border-red-500 transition-colors resize-none"
              placeholder="Descripción detallada del producto..."
            />
          </div>

          {/* Botones */}
          <div className="flex gap-4 pt-4 border-t border-gray-700">
            <button
              type="button"
              onClick={onClose}
              disabled={uploading}
              className="flex-1 px-6 py-3 bg-gray-700 hover:bg-gray-600 rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={uploading || imagenes.length === 0}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-red-600 to-red-700 rounded-lg font-semibold hover:from-red-700 hover:to-red-800 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {uploading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  Subiendo...
                </>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  {productoEditando ? 'Actualizar' : 'Crear'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}