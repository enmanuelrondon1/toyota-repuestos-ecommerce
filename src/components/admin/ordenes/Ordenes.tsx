// src/components/admin/ordenes/Ordenes.tsx
'use client';

import { ShoppingBag, Clock, CheckCircle, XCircle } from 'lucide-react';

export default function Ordenes() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-4xl font-bold mb-2">Gestión de Órdenes</h1>
        <p className="text-gray-400">Administra los pedidos de tus clientes</p>
      </div>

      {/* Placeholder */}
      <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 rounded-2xl border border-gray-700/50 p-12 text-center">
        <ShoppingBag className="w-20 h-20 text-gray-600 mx-auto mb-4" />
        <h2 className="text-2xl font-bold mb-2">Próximamente</h2>
        <p className="text-gray-400 mb-6">
          La gestión de órdenes estará disponible pronto.<br/>
          Aquí podrás ver y gestionar todos los pedidos de tus clientes.
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-3xl mx-auto mt-8">
          <div className="p-4 bg-blue-600/10 border border-blue-500/30 rounded-lg">
            <Clock className="w-8 h-8 text-blue-400 mx-auto mb-2" />
            <p className="text-sm font-semibold">Pendientes</p>
            <p className="text-2xl font-bold text-blue-400">0</p>
          </div>
          <div className="p-4 bg-green-600/10 border border-green-500/30 rounded-lg">
            <CheckCircle className="w-8 h-8 text-green-400 mx-auto mb-2" />
            <p className="text-sm font-semibold">Completadas</p>
            <p className="text-2xl font-bold text-green-400">0</p>
          </div>
          <div className="p-4 bg-red-600/10 border border-red-500/30 rounded-lg">
            <XCircle className="w-8 h-8 text-red-400 mx-auto mb-2" />
            <p className="text-sm font-semibold">Canceladas</p>
            <p className="text-2xl font-bold text-red-400">0</p>
          </div>
        </div>
      </div>
    </div>
  );
}