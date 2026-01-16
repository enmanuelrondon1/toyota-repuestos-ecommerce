//next.config.ts - OPTIMIZADO
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // OPTIMIZACIÓN: Habilitar optimización de imágenes
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: '**.supabase.co',
      },
      {
        protocol: 'https',
        hostname: '**.supabase.in',
      },
    ],
    // Formatos modernos para mejor compresión
    formats: ['image/avif', 'image/webp'],
    // Calidad de imágenes optimizada
    minimumCacheTTL: 60 * 60 * 24 * 30, // 30 días de caché
  },

  // OPTIMIZACIÓN: Compilación más rápida
  reactStrictMode: true,
  
  // OPTIMIZACIÓN: Comprimir salida
  compress: true,

  // OPTIMIZACIÓN: Páginas estáticas cuando sea posible
  output: 'standalone',

  // OPTIMIZACIÓN: Experimental - mejoras de rendimiento
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },
};

export default nextConfig;