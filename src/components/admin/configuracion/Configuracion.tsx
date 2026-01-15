// src/components/admin/configuracion/Configuracion.tsx
'use client';

import { Settings, Bell, Palette, Database, Mail } from 'lucide-react';

export default function Configuracion() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-4xl font-bold mb-2">Configuración</h1>
        <p className="text-gray-400">Ajustes generales del sistema</p>
      </div>

      {/* Placeholder */}
      <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 rounded-2xl border border-gray-700/50 p-12 text-center">
        <Settings className="w-20 h-20 text-gray-600 mx-auto mb-4" />
        <h2 className="text-2xl font-bold mb-2">Próximamente</h2>
        <p className="text-gray-400 mb-6">
          La configuración del sistema estará disponible pronto.<br/>
          Aquí podrás personalizar tu tienda.
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 max-w-4xl mx-auto mt-8">
          <div className="p-6 bg-gray-800/50 border border-gray-700 rounded-lg">
            <Bell className="w-8 h-8 text-blue-400 mx-auto mb-3" />
            <p className="text-sm font-semibold">Notificaciones</p>
            <p className="text-xs text-gray-400 mt-1">Alertas y avisos</p>
          </div>
          <div className="p-6 bg-gray-800/50 border border-gray-700 rounded-lg">
            <Palette className="w-8 h-8 text-purple-400 mx-auto mb-3" />
            <p className="text-sm font-semibold">Apariencia</p>
            <p className="text-xs text-gray-400 mt-1">Tema y colores</p>
          </div>
          <div className="p-6 bg-gray-800/50 border border-gray-700 rounded-lg">
            <Database className="w-8 h-8 text-green-400 mx-auto mb-3" />
            <p className="text-sm font-semibold">Base de Datos</p>
            <p className="text-xs text-gray-400 mt-1">Backups y más</p>
          </div>
          <div className="p-6 bg-gray-800/50 border border-gray-700 rounded-lg">
            <Mail className="w-8 h-8 text-red-400 mx-auto mb-3" />
            <p className="text-sm font-semibold">Email</p>
            <p className="text-xs text-gray-400 mt-1">Configuración SMTP</p>
          </div>
        </div>
      </div>
    </div>
  );
}