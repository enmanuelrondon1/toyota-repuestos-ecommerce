"use client";

import { memo } from "react";
import { Search, Filter, X } from "lucide-react";

const CATEGORIAS = [
  "Todos",
  "Motor",
  "Frenos",
  "Sistema Eléctrico",
  "Transmisión",
  "Suspensión",
] as const;

interface FilterBarProps {
  busqueda: string;
  categoriaSeleccionada: string;
  mostrarFiltros: boolean;
  onBusquedaChange: (value: string) => void;
  onCategoriaChange: (categoria: string) => void;
  onToggleFiltros: () => void;
}

const FilterBar = memo(function FilterBar({
  busqueda,
  categoriaSeleccionada,
  mostrarFiltros,
  onBusquedaChange,
  onCategoriaChange,
  onToggleFiltros,
}: FilterBarProps) {
  return (
    <div className="mb-8 space-y-4">
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <input
            type="text"
            placeholder="Buscar por nombre o código..."
            value={busqueda}
            onChange={(e) => onBusquedaChange(e.target.value)}
            className="w-full px-4 py-3 bg-white/10 backdrop-blur-md rounded-lg border border-white/20 focus:outline-none focus:border-red-500 transition-colors pl-12"
          />
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        </div>

        <button
          onClick={onToggleFiltros}
          className="md:hidden px-6 py-3 bg-red-600 rounded-lg font-semibold hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
        >
          <Filter className="w-5 h-5" />
          Filtros
        </button>
      </div>

      {/* Categorías - Desktop */}
      <div className="hidden md:flex gap-2 flex-wrap">
        {CATEGORIAS.map((categoria) => (
          <button
            key={categoria}
            onClick={() => onCategoriaChange(categoria)}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              categoriaSeleccionada === categoria
                ? "bg-red-600 text-white"
                : "bg-white/10 text-gray-300 hover:bg-white/20"
            }`}
          >
            {categoria}
          </button>
        ))}
      </div>

      {/* Categorías - Móvil */}
      {mostrarFiltros && (
        <div className="md:hidden bg-gray-900/50 backdrop-blur-md p-4 rounded-lg border border-white/20">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold">Filtrar por categoría</h3>
            <button onClick={onToggleFiltros}>
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="flex flex-col gap-2">
            {CATEGORIAS.map((categoria) => (
              <button
                key={categoria}
                onClick={() => {
                  onCategoriaChange(categoria);
                  onToggleFiltros();
                }}
                className={`px-4 py-2 rounded-lg font-medium transition-all text-left ${
                  categoriaSeleccionada === categoria
                    ? "bg-red-600 text-white"
                    : "bg-white/10 text-gray-300 hover:bg-white/20"
                }`}
              >
                {categoria}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
});

export { FilterBar, CATEGORIAS };
