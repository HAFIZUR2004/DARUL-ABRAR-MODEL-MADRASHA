import AdminSidebar from '@/components/admin/AdminSidebar';
import DashboardNavbar from '@/components/dashboard/DashboardNavbar';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Desktop Sidebar & Mobile Bottom Nav Component */}
      <AdminSidebar />
      
      {/* Main Area with Header Navbar */}
      <div className="flex-1 flex flex-col min-w-0">
        <DashboardNavbar />
        <main className="flex-1 p-4 lg:p-8 overflow-y-auto pb-24 lg:pb-8">
          {children}
        </main>
      </div>
    </div>
  );
}