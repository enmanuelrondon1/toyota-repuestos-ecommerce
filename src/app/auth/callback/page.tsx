//srcapp/auth/callback/page.tsx
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

export default function CallbackPage() {
  const router = useRouter();

  useEffect(() => {
    const handleCallback = async () => {
      try {
        // Supabase maneja automáticamente el callback
        const { data: { session }, error } = await supabase.auth.getSession();

        if (error) throw error;

        if (session) {
          // Guardar tokens en cookies
          document.cookie = `sb-access-token=${session.access_token}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`;
          document.cookie = `sb-refresh-token=${session.refresh_token}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`;

          // Si es primer login, crear perfil
          const { data: profileData } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .single();

          if (!profileData) {
            if (!session.user.email) {
              throw new Error("El email del usuario no está disponible en la sesión.");
            }
            // Crear perfil si no existe
            await supabase.from('profiles').insert({
              id: session.user.id,
              nombre: session.user.user_metadata?.full_name || session.user.email.split('@')[0] || 'Usuario',
              email: session.user.email
            });
          }

          // Redirigir al inicio
          router.push('/');
        }
      } catch (error) {
        console.error('Error en callback:', error);
        router.push('/auth/login?error=callback_failed');
      }
    };

    handleCallback();
  }, [router]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-red-950 to-black flex items-center justify-center">
      <div className="text-white text-center">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mb-4"></div>
        <p className="text-xl">Completando autenticación...</p>
      </div>
    </div>
  );
}