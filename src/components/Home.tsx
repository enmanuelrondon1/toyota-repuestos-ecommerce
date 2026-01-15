//src/components/Home.tsx
import Link from 'next/link';
import { Clock, Truck, Shield, Wrench, Zap, Package } from 'lucide-react';
import { Search } from 'lucide-react';

export default function Home() {
  const categorias = [
    { 
      icon: Zap, 
      name: 'Sistema Eléctrico', 
      count: '150+ productos',
      slug: 'sistema-electrico'
    },
    { 
      icon: Package, 
      name: 'Motor', 
      count: '200+ productos',
      slug: 'motor'
    },
    { 
      icon: Wrench, 
      name: 'Transmisión', 
      count: '120+ productos',
      slug: 'transmision'
    },
    { 
      icon: Shield, 
      name: 'Frenos', 
      count: '90+ productos',
      slug: 'frenos'
    },
  ];

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-900 via-red-950 to-black text-white">
      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center space-y-8">
            <div className="inline-block">
              <div className="bg-red-600/20 border border-red-500/30 rounded-full px-6 py-2 backdrop-blur-sm">
                <span className="text-red-400 text-sm font-semibold">🔥 Repuestos Originales Toyota</span>
              </div>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-bold leading-tight">
              Calidad y Confianza
              <br />
              <span className="bg-gradient-to-r from-red-500 via-red-400 to-orange-400 bg-clip-text text-transparent">
                Para Tu Toyota
              </span>
            </h1>
            
            <p className="text-xl text-gray-300 max-w-2xl mx-auto">
              Encuentra los repuestos originales y compatibles que necesitas. 
              Entrega rápida, garantía incluida y precios competitivos.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link 
                href="/productos" 
                className="px-8 py-4 bg-gradient-to-r from-red-600 to-red-700 rounded-lg font-semibold hover:from-red-700 hover:to-red-800 transition-all transform hover:scale-105 shadow-lg shadow-red-900/50"
              >
                Ver Catálogo Completo
              </Link>
              <button className="px-8 py-4 bg-white/10 backdrop-blur-sm rounded-lg font-semibold hover:bg-white/20 transition-all border border-white/20">
                Buscar por Modelo
              </button>
            </div>

            {/* Search Bar */}
            <div className="max-w-2xl mx-auto mt-12">
              <div className="relative">
                <input 
                  type="text" 
                  placeholder="Buscar repuestos por código, nombre o modelo..."
                  className="w-full px-6 py-4 bg-white/10 backdrop-blur-md rounded-xl border border-white/20 focus:outline-none focus:border-red-500 transition-colors pl-12"
                />
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4 bg-black/30">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-gradient-to-br from-red-900/20 to-transparent p-8 rounded-2xl border border-red-800/30 backdrop-blur-sm hover:border-red-600/50 transition-all">
              <div className="w-14 h-14 bg-red-600/20 rounded-xl flex items-center justify-center mb-4">
                <Truck className="w-7 h-7 text-red-400" />
              </div>
              <h3 className="text-xl font-bold mb-2">Envío Rápido</h3>
              <p className="text-gray-400">Entregas en 24-48 horas a todo el país. Seguimiento en tiempo real.</p>
            </div>

            <div className="bg-gradient-to-br from-red-900/20 to-transparent p-8 rounded-2xl border border-red-800/30 backdrop-blur-sm hover:border-red-600/50 transition-all">
              <div className="w-14 h-14 bg-red-600/20 rounded-xl flex items-center justify-center mb-4">
                <Shield className="w-7 h-7 text-red-400" />
              </div>
              <h3 className="text-xl font-bold mb-2">Garantía Incluida</h3>
              <p className="text-gray-400">Todos nuestros repuestos cuentan con garantía de calidad certificada.</p>
            </div>

            <div className="bg-gradient-to-br from-red-900/20 to-transparent p-8 rounded-2xl border border-red-800/30 backdrop-blur-sm hover:border-red-600/50 transition-all">
              <div className="w-14 h-14 bg-red-600/20 rounded-xl flex items-center justify-center mb-4">
                <Clock className="w-7 h-7 text-red-400" />
              </div>
              <h3 className="text-xl font-bold mb-2">Soporte 24/7</h3>
              <p className="text-gray-400">Asesoría técnica disponible todos los días para ayudarte.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section id="categorias" className="py-20 px-4 scroll-mt-24">
        <span id="productos" className="block"></span>
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Categorías de <span className="text-red-500">Repuestos</span>
            </h2>
            <p className="text-gray-400 text-lg">Encuentra exactamente lo que necesitas para tu Toyota</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {categorias.map((category, index) => (
              <Link
                key={index}
                href={`/categorias/${category.slug}`}
                className="group relative bg-gradient-to-br from-gray-800/50 to-gray-900/50 p-8 rounded-2xl border border-gray-700/50 hover:border-red-500/50 transition-all cursor-pointer overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-red-600/0 to-red-600/0 group-hover:from-red-600/10 group-hover:to-transparent transition-all duration-300"></div>
                <div className="relative z-10">
                  <category.icon className="w-12 h-12 text-red-500 mb-4 group-hover:scale-110 transition-transform" />
                  <h3 className="text-xl font-bold mb-2">{category.name}</h3>
                  <p className="text-gray-400 text-sm">{category.count}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Nosotros */}
      <section id="nosotros" className="py-20 px-4 bg-black/40 scroll-mt-24">
        <div className="max-w-7xl mx-auto text-center space-y-6">
          <h2 className="text-4xl md:text-5xl font-bold">Sobre Nosotros</h2>
          <p className="text-gray-300 text-lg">
            Somos especialistas en repuestos Toyota. Calidad certificada, asesoría experta y entregas rápidas.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
              <Wrench className="w-8 h-8 text-red-500 mb-3 mx-auto" />
              <h3 className="font-semibold mb-1">Experiencia</h3>
              <p className="text-gray-400 text-sm">Más de 10 años atendiendo el mercado de repuestos.</p>
            </div>
            <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
              <Shield className="w-8 h-8 text-red-500 mb-3 mx-auto" />
              <h3 className="font-semibold mb-1">Calidad</h3>
              <p className="text-gray-400 text-sm">Productos originales y compatibles certificados.</p>
            </div>
            <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
              <Truck className="w-8 h-8 text-red-500 mb-3 mx-auto" />
              <h3 className="font-semibold mb-1">Cobertura</h3>
              <p className="text-gray-400 text-sm">Entregas en 24–48h a todo el país.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-gradient-to-r from-red-900/30 to-orange-900/30">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <h2 className="text-4xl md:text-5xl font-bold">
            ¿Necesitas Ayuda para Encontrar tu Repuesto?
          </h2>
          <p className="text-xl text-gray-300">
            Nuestro equipo de expertos está listo para asesorarte
          </p>
          <button className="px-8 py-4 bg-white text-red-900 rounded-lg font-bold hover:bg-gray-100 transition-all transform hover:scale-105 shadow-xl">
            Contactar Asesor
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-black/50 border-t border-gray-800 py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-10 h-10 bg-gradient-to-br from-red-600 to-red-800 rounded-lg flex items-center justify-center">
                  <Wrench className="w-6 h-6" />
                </div>
                <span className="text-xl font-bold">Toyota Parts Pro</span>
              </div>
              <p className="text-gray-400 text-sm">
                Tu distribuidor confiable de repuestos Toyota originales.
              </p>
            </div>

            <div>
              <h4 className="font-bold mb-4">Productos</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li><Link href="/categorias/motor" className="hover:text-red-400 transition-colors">Motor</Link></li>
                <li><Link href="/categorias/transmision" className="hover:text-red-400 transition-colors">Transmisión</Link></li>
                <li><Link href="/categorias/frenos" className="hover:text-red-400 transition-colors">Frenos</Link></li>
                <li><Link href="/categorias/suspension" className="hover:text-red-400 transition-colors">Suspensión</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold mb-4">Compañía</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li><Link href="/#nosotros" className="hover:text-red-400 transition-colors">Sobre Nosotros</Link></li>
                <li><Link href="/" className="hover:text-red-400 transition-colors">Contacto</Link></li>
                <li><Link href="/" className="hover:text-red-400 transition-colors">Blog</Link></li>
                <li><Link href="/" className="hover:text-red-400 transition-colors">Carreras</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold mb-4">Soporte</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li><Link href="/" className="hover:text-red-400 transition-colors">Centro de Ayuda</Link></li>
                <li><Link href="/" className="hover:text-red-400 transition-colors">Términos</Link></li>
                <li><Link href="/" className="hover:text-red-400 transition-colors">Privacidad</Link></li>
                <li><Link href="/" className="hover:text-red-400 transition-colors">Garantías</Link></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-8 text-center text-gray-400 text-sm">
            <p>&copy; 2024 Toyota Parts Pro. Todos los derechos reservados.</p>
          </div>
        </div>
      </footer>
    </main>
  );
}