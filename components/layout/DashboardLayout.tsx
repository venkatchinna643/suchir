import { Navbar } from './Navbar';
import { Sidebar } from './Sidebar';
import { ProtectedRoute } from './ProtectedRoute';

interface DashboardLayoutProps {
  children: React.ReactNode;
  adminOnly?: boolean;
}

export function DashboardLayout({ children, adminOnly = false }: DashboardLayoutProps) {
  return (
    <ProtectedRoute adminOnly={adminOnly}>
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <div className="flex">
          <Sidebar />
          <main className="flex-1 p-6">{children}</main>
        </div>
      </div>
    </ProtectedRoute>
  );
}