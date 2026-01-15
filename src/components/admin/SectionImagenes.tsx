// src/components/admin/SectionImagenes.tsx
'use client';

import React from 'react';
import { Upload, Image as ImageIcon, ChevronUp, ChevronDown, X } from 'lucide-react';
import { toast } from 'sonner';

export interface ImagenProducto {
  id: string;
  url: string;
  archivo?: File;
  preview?: string;
  orden: number;
}

interface SectionImagenesProps {
  imagenes: ImagenProducto[];
  onImagenesChange: (imagenes: ImagenProducto[]) => void;
}

export default function SectionImagenes({ imagenes, onImagenesChange }: SectionImagenesProps) {
  
  // Manejar selección de múltiples archivos
  const handleImagenesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const nuevasImagenes = [...imagenes];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];

      // Validar tamaño
      if (file.size > 5 * 1024 * 1024) {
        toast.error(`${file.name} supera los 5MB`);
        continue;
      }

      // Validar tipo
      const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
      if (!allowedTypes.includes(file.type)) {
        toast.error(`${file.name} no es un formato válido (JPG, PNG, WEBP)`);
        continue;
      }

      // Crear preview
      const reader = new FileReader();
      reader.onloadend = () => {
        nuevasImagenes.push({
          id: `new-${Date.now()}-${i}`,
          url: '',
          archivo: file,
          preview: reader.result as string,
          orden: nuevasImagenes.length
        });
        onImagenesChange(nuevasImagenes);
      };
      reader.readAsDataURL(file);
    }
  };

  // Agregar imagen por URL
  const agregarImagenURL = (url: string) => {
    if (!url.trim()) {
      toast.error('Ingresa una URL válida');
      return;
    }

    const nuevaImagen: ImagenProducto = {
      id: `url-${Date.now()}`,
      url: url.trim(),
      orden: imagenes.length
    };

    onImagenesChange([...imagenes, nuevaImagen]);
    toast.success('Imagen agregada');
  };

  // Eliminar imagen
  const eliminarImagen = (id: string) => {
    onImagenesChange(imagenes.filter(img => img.id !== id));
  };

  // Reordenar imágenes
  const moverImagen = (id: string, direccion: 'arriba' | 'abajo') => {
    const index = imagenes.findIndex(img => img.id === id);
    if (index === -1) return;

    const nuevasImagenes = [...imagenes];
    if (direccion === 'arriba' && index > 0) {
      [nuevasImagenes[index], nuevasImagenes[index - 1]] = [nuevasImagenes[index - 1], nuevasImagenes[index]];
    } else if (direccion === 'abajo' && index < imagenes.length - 1) {
      [nuevasImagenes[index], nuevasImagenes[index + 1]] = [nuevasImagenes[index + 1], nuevasImagenes[index]];
    }
    onImagenesChange(nuevasImagenes);
  };

  return (
    <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4 space-y-4">
      <h3 className="text-sm font-semibold flex items-center gap-2">
        <ImageIcon className="w-5 h-5" />
        Imágenes del Producto (Mínimo 1)
      </h3>

      {/* Lista de imágenes */}
      {imagenes.length > 0 && (
        <div className="space-y-2 max-h-64 overflow-y-auto border border-gray-700 rounded-lg p-3 bg-gray-900/30">
          {imagenes.map((img, index) => (
            <div key={img.id} className="flex items-center gap-3 p-3 bg-gray-700/30 rounded-lg hover:bg-gray-700/50 transition-colors">
              <img
                src={img.preview || img.url}
                alt={`Imagen ${index + 1}`}
                className="w-14 h-14 object-cover rounded border border-gray-600"
              />
              
              <div className="flex-1">
                <p className="text-sm text-gray-300 font-medium">Imagen {index + 1}</p>
                {index === 0 && (
                  <span className="text-xs bg-blue-600/40 text-blue-300 px-2 py-1 rounded inline-block mt-1">
                    Imagen Principal
                  </span>
                )}
              </div>

              <div className="flex gap-1">
                {index > 0 && (
                  <button
                    type="button"
                    onClick={() => moverImagen(img.id, 'arriba')}
                    className="p-1.5 hover:bg-gray-600 rounded transition-colors"
                    title="Mover arriba"
                  >
                    <ChevronUp className="w-4 h-4" />
                  </button>
                )}
                {index < imagenes.length - 1 && (
                  <button
                    type="button"
                    onClick={() => moverImagen(img.id, 'abajo')}
                    className="p-1.5 hover:bg-gray-600 rounded transition-colors"
                    title="Mover abajo"
                  >
                    <ChevronDown className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => eliminarImagen(img.id)}
                  className="p-1.5 bg-red-600/30 hover:bg-red-600/50 rounded transition-colors"
                  title="Eliminar"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Cargar archivos */}
      <label className="flex items-center justify-center gap-2 px-4 py-4 bg-gradient-to-r from-blue-600/20 to-blue-700/20 hover:from-blue-600/30 hover:to-blue-700/30 border border-blue-500/50 rounded-lg cursor-pointer transition-all">
        <Upload className="w-5 h-5 text-blue-400" />
        <span className="text-blue-400 font-medium">Seleccionar imágenes</span>
        <input
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,image/jpg"
          onChange={handleImagenesChange}
          className="hidden"
        />
      </label>

      {/* Separador */}
      <div className="flex items-center gap-3">
        <div className="flex-1 h-px bg-gray-700"></div>
        <span className="text-xs text-gray-400">o ingresa URLs</span>
        <div className="flex-1 h-px bg-gray-700"></div>
      </div>

      {/* Agregar URL */}
      <div className="flex gap-2">
        <input
          type="url"
          id="urlInput"
          placeholder="https://ejemplo.com/imagen.jpg"
          className="flex-1 px-4 py-3 bg-white/10 border border-white/20 rounded-lg focus:outline-none focus:border-blue-500 transition-colors text-sm"
        />
        <button
          type="button"
          onClick={() => {
            const input = document.getElementById('urlInput') as HTMLInputElement;
            if (input.value) {
              agregarImagenURL(input.value);
              input.value = '';
            }
          }}
          className="px-4 py-3 bg-green-600/30 hover:bg-green-600/50 border border-green-500/50 rounded-lg font-medium transition-colors text-sm"
        >
          Agregar
        </button>
      </div>

      <p className="text-xs text-gray-400">
        JPG, PNG, WEBP (máx. 5MB por imagen)
      </p>
    </div>
  );
}