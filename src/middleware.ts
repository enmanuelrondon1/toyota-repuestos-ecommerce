import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Rutas que requieren autenticación
  const protectedRoutes = ['/admin', '/carrito'];
  const authRoutes = ['/auth/login', '/auth/registro'];
  
  const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route));
  const isAuthRoute = authRoutes.some(route => pathname.startsWith(route));

  // Verificar si hay token de sesión
  const authToken = request.cookies.get('sb-access-token')?.value;

  // Si intenta acceder a ruta protegida sin token
  if (isProtectedRoute && !authToken) {
    const url = new URL('/auth/login', request.url);
    url.searchParams.set('redirect', pathname);
    return NextResponse.redirect(url);
  }

  // Si está logueado e intenta acceder a login/registro, redirigir al inicio
  if (isAuthRoute && authToken) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  return NextResponse.next();
}

// Configurar qué rutas debe verificar el middleware
export const config = {
  matcher: ['/admin/:path*', '/carrito/:path*', '/auth/:path*']
};