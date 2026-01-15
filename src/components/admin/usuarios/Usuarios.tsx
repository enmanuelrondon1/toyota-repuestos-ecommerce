// src/components/admin/usuarios/Usuarios.tsx
'use client';

import { Shield, User as UserIcon, Lock } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Database } from '@/lib/database.types';
import { useState, useEffect } from 'react';
import { toast } from 'sonner';

type Profile = Database['public']['Tables']['profiles']['Row'];

type UsuariosProps = {
  initialProfiles: Profile[];
};

export default function Usuarios({ initialProfiles }: UsuariosProps) {
  const [profiles, setProfiles] = useState<Profile[]>(initialProfiles);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [pendingChange, setPendingChange] = useState<{ userId: string; newRole: string } | null>(null);
  const [passwordInput, setPasswordInput] = useState('');

  // Obtener la contraseña desde variables de entorno
  const ADMIN_PASSWORD = process.env.NEXT_PUBLIC_ADMIN_PASSWORD || 'toyota2024';

  useEffect(() => {
    const getCurrentUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setCurrentUserId(user.id);
      }
    };
    getCurrentUser();
  }, []);

  const admins = profiles.filter(p => p.role === 'admin');
  const clients = profiles.filter(p => p.role !== 'admin');

  const handleRoleChange = async (userId: string, newRole: string) => {
    // Prevenir que el admin se quite su propio rol
    if (userId === currentUserId && newRole !== 'admin') {
      toast.error('No puedes quitarte tu propio rol de administrador');
      return;
    }

    // Guardar el cambio pendiente y mostrar modal
    setPendingChange({ userId, newRole });
    setShowPasswordModal(true);
  };

  const confirmRoleChange = async () => {
    if (!pendingChange) return;

    // Verificar contraseña
    if (passwordInput !== ADMIN_PASSWORD) {
      toast.error('Contraseña incorrecta');
      setPasswordInput('');
      return;
    }

    const { userId, newRole } = pendingChange;
    const originalProfiles = [...profiles];
    
    // Actualización optimista de la UI
    setProfiles(profiles.map(p => p.id === userId ? { ...p, role: newRole } : p));

    try {
      const { error } = await supabase
        .from('profiles')
        .update({ role: newRole })
        .eq('id', userId);

      if (error) {
        console.error('Error al actualizar rol:', error);
        toast.error('Error al actualizar el rol del usuario');
        setProfiles(originalProfiles);
      } else {
        toast.success('Rol de usuario actualizado correctamente');
        
        const { data: updatedProfiles } = await supabase
          .from('profiles')
          .select('*')
          .order('created_at', { ascending: false });
        
        if (updatedProfiles) {
          setProfiles(updatedProfiles);
        }
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error('Error al actualizar el rol');
      setProfiles(originalProfiles);
    } finally {
      // Limpiar y cerrar modal
      setShowPasswordModal(false);
      setPendingChange(null);
      setPasswordInput('');
    }
  };

  const cancelRoleChange = () => {
    setShowPasswordModal(false);
    setPendingChange(null);
    setPasswordInput('');
  };

  return (
    <div className="space-y-8">
      {/* Modal de confirmación con contraseña */}
      {showPasswordModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="bg-gray-800 border border-gray-700 rounded-xl p-6 max-w-md w-full mx-4">
            <div className="flex items-center gap-3 mb-4">
              <Lock className="w-6 h-6 text-red-400" />
              <h3 className="text-xl font-bold">Confirmar cambio de rol</h3>
            </div>
            
            <p className="text-gray-300 mb-4">
              Por seguridad, ingresa la contraseña de administrador para confirmar este cambio.
            </p>
            
            <input
              type="password"
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && confirmRoleChange()}
              placeholder="Contraseña de administrador"
              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500 mb-4"
              autoFocus
            />
            
            <div className="flex gap-3">
              <button
                onClick={cancelRoleChange}
                className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg font-semibold transition"
              >
                Cancelar
              </button>
              <button
                onClick={confirmRoleChange}
                className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg font-semibold transition"
              >
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}

      <div>
        <h1 className="text-4xl font-bold mb-2">Gestión de Usuarios</h1>
        <p className="text-gray-400">Administra los usuarios y permisos de tu tienda.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 bg-blue-600/10 border border-blue-500/30 rounded-lg">
          <UserIcon className="w-8 h-8 text-blue-400 mb-2" />
          <p className="text-sm font-semibold">Total Usuarios</p>
          <p className="text-3xl font-bold text-blue-400">{profiles.length}</p>
        </div>
        <div className="p-6 bg-purple-600/10 border border-purple-500/30 rounded-lg">
          <Shield className="w-8 h-8 text-purple-400 mb-2" />
          <p className="text-sm font-semibold">Administradores</p>
          <p className="text-3xl font-bold text-purple-400">{admins.length}</p>
        </div>
        <div className="p-6 bg-green-600/10 border border-green-500/30 rounded-lg">
          <UserIcon className="w-8 h-8 text-green-400 mb-2" />
          <p className="text-sm font-semibold">Clientes</p>
          <p className="text-3xl font-bold text-green-400">{clients.length}</p>
        </div>
      </div>

      <div className="bg-gray-800/50 border border-gray-700/50 rounded-2xl">
        <div className="p-4 border-b border-gray-700/50">
          <h2 className="text-xl font-bold">Lista de Usuarios</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-900/50">
              <tr>
                <th className="p-4 font-semibold">Usuario</th>
                <th className="p-4 font-semibold">Rol</th>
                <th className="p-4 font-semibold">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {profiles.map((profile) => (
                <tr key={profile.id} className="border-b border-gray-800 hover:bg-gray-700/20">
                  <td className="p-4 flex items-center gap-3">
                    <img 
                      src={`https://api.dicebear.com/8.x/initials/svg?seed=${profile.email}`} 
                      alt="Avatar" 
                      className="w-8 h-8 rounded-full"
                    />
                    <div>
                      <p className="font-semibold">{profile.email?.split('@')[0] || 'Usuario'}</p>
                      <p className="text-sm text-gray-400">{profile.email}</p>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                      profile.role === 'admin'
                        ? 'bg-purple-500/20 text-purple-300'
                        : 'bg-green-500/20 text-green-300'
                    }`}>
                      {profile.role === 'admin' ? 'Admin' : 'Cliente'}
                    </span>
                  </td>
                  <td className="p-4">
                    <select
                      value={profile.role || 'user'}
                      onChange={(e) => handleRoleChange(profile.id, e.target.value)}
                      disabled={profile.id === currentUserId}
                      className={`bg-gray-700 border border-gray-600 rounded-md px-2 py-1 text-white focus:outline-none focus:ring-2 focus:ring-red-500 ${
                        profile.id === currentUserId ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
                      }`}
                      title={profile.id === currentUserId ? 'No puedes cambiar tu propio rol' : 'Cambiar rol'}
                    >
                      <option value="user">Cliente</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}