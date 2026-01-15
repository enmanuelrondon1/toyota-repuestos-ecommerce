// src/app/admin/dashboard/page.tsx
import AdminDashboard from '@/components/admin/Dashboard';

export const metadata = {
  title: 'Dashboard - Admin | Toyota Parts Pro',
  description: 'Panel de administración',
};

export default function DashboardPage() {
  return <AdminDashboard />;
}