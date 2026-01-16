//src/components/productos/Pagination.tsx 
"use client";

import { memo, useMemo } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  paginaActual: number;
  totalPaginas: number;
  onPaginaChange: (pagina: number) => void;
}

const Pagination = memo(function Pagination({
  paginaActual,
  totalPaginas,
  onPaginaChange,
}: PaginationProps) {
  // Calcular qué páginas mostrar (máximo 7 páginas visibles)
  const paginasVisibles = useMemo(() => {
    const MAX_VISIBLE = 7;
    if (totalPaginas <= MAX_VISIBLE) {
      return Array.from({ length: totalPaginas }, (_, i) => i + 1);
    }

    const paginas: (number | string)[] = [];
    const half = Math.floor(MAX_VISIBLE / 2);

    if (paginaActual <= half + 1) {
      // Mostrar primeras páginas
      for (let i = 1; i <= MAX_VISIBLE - 2; i++) {
        paginas.push(i);
      }
      paginas.push("...");
      paginas.push(totalPaginas);
    } else if (paginaActual >= totalPaginas - half) {
      // Mostrar últimas páginas
      paginas.push(1);
      paginas.push("...");
      for (let i = totalPaginas - (MAX_VISIBLE - 3); i <= totalPaginas; i++) {
        paginas.push(i);
      }
    } else {
      // Mostrar páginas alrededor de la actual
      paginas.push(1);
      paginas.push("...");
      for (let i = paginaActual - 1; i <= paginaActual + 1; i++) {
        paginas.push(i);
      }
      paginas.push("...");
      paginas.push(totalPaginas);
    }

    return paginas;
  }, [paginaActual, totalPaginas]);

  if (totalPaginas <= 1) return null;

  return (
    <div className="flex items-center justify-center gap-2 mt-8">
      <button
        onClick={() => onPaginaChange(Math.max(1, paginaActual - 1))}
        disabled={paginaActual === 1}
        className="p-2 bg-white/10 rounded-lg hover:bg-white/20 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        aria-label="Página anterior"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      <div className="flex gap-2">
        {paginasVisibles.map((pagina, index) =>
          typeof pagina === "string" ? (
            <span
              key={`ellipsis-${index}`}
              className="px-4 py-2 text-gray-400"
            >
              {pagina}
            </span>
          ) : (
            <button
              key={pagina}
              onClick={() => onPaginaChange(pagina)}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                paginaActual === pagina
                  ? "bg-red-600 text-white"
                  : "bg-white/10 text-gray-300 hover:bg-white/20"
              }`}
            >
              {pagina}
            </button>
          )
        )}
      </div>

      <button
        onClick={() => onPaginaChange(Math.min(totalPaginas, paginaActual + 1))}
        disabled={paginaActual === totalPaginas}
        className="p-2 bg-white/10 rounded-lg hover:bg-white/20 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        aria-label="Página siguiente"
      >
        <ChevronRight className="w-5 h-5" />
      </button>
    </div>
  );
});

export default Pagination;
