// src/app/categorias/[slug]/page.tsx
import CategoriaDetalle from "@/components/categorias/CategoriaDetalle";

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default async function CategoriaPage({ params }: PageProps) {
  const { slug } = await params;
  return <CategoriaDetalle slug={slug} />;
}

// Generar metadata dinámica para SEO
export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;

  const categoriaMap: Record<string, string> = {
    motor: "Motor",
    frenos: "Frenos",
    "sistema-electrico": "Sistema Eléctrico",
    transmision: "Transmisión",
    suspension: "Suspensión",
  };

  const nombre = categoriaMap[slug] || "Categoría";

  return {
    title: `${nombre} - Toyota Parts Pro`,
    description: `Repuestos de ${nombre} para Toyota. Calidad original y compatibles.`,
  };
}
