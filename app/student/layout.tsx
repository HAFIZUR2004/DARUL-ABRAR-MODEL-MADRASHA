'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import StudentSidebar from '@/components/student/StudentSidebar';
import DashboardNavbar from '@/components/dashboard/DashboardNavbar';

export default function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    } else if (!loading && user && user.role !== 'student') {
      router.push('/admin/dashboard');
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent" />
      </div>
    );
  }

  if (!user || user.role !== 'student') return null;

  return (
    <div className="relative flex min-h-screen bg-slate-50 overflow-x-hidden z-0">
      {/* Student Sidebar / Mobile Navigation */}
      <StudentSidebar />

      {/* Main Content Area with Header Navbar */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        <DashboardNavbar />
        <main className="flex-1 p-4 lg:p-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}