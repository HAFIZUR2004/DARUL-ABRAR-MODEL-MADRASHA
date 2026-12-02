'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';
import {
  LayoutDashboard,
  CalendarCheck,
  Wallet,
  FileText,
  Bell,
  UserCircle,
  LogOut,
  ClipboardList,
} from 'lucide-react';

export default function StudentSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useAuth();

  const navItems = [
    { href: '/student', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/student/attendance', label: 'Attendance', icon: CalendarCheck },
    { href: '/student/results', label: 'Results', icon: FileText },
    { href: '/student/finance', label: 'Finance', icon: Wallet },
    { href: '/student/notices', label: 'Notices', icon: Bell },
    { href: '/student/leave-request', label: 'Leave', icon: ClipboardList },
    { href: '/student/profile', label: 'Profile', icon: UserCircle },
  ];

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out successfully');
    router.push('/login');
  };

  return (
    <>
      {/* ===== DESKTOP SIDEBAR (Large Screens) ===== */}
      <div className="hidden lg:flex min-h-screen w-64 flex-col justify-between bg-indigo-900 p-6 text-white shrink-0">
        <div className="space-y-6">
          <div className="border-b border-indigo-800 pb-6">
            <h1 className="text-center text-xl font-bold">Student Portal</h1>
          </div>

          <nav className="space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                pathname === item.href ||
                (item.href !== '/student' && pathname.startsWith(item.href));

              return (
                <Link key={item.href} href={item.href}>
                  <div
                    className={`flex cursor-pointer items-center gap-3 rounded-xl p-3 transition-all ${
                      isActive
                        ? 'bg-white text-indigo-900 shadow-lg'
                        : 'text-indigo-100 hover:bg-white/10'
                    }`}
                  >
                    <Icon size={20} />
                    <span className="font-medium">{item.label}</span>
                  </div>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-indigo-800 pt-6">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl p-3 text-red-200 transition-colors hover:bg-red-500/20"
          >
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* ===== MOBILE BOTTOM NAVBAR (Small Screens) ===== */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-indigo-900 border-t border-indigo-800 px-2 py-2 text-white shadow-2xl">
        <nav className="flex items-center justify-around overflow-x-auto no-scrollbar">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.href ||
              (item.href !== '/student' && pathname.startsWith(item.href));

            return (
              <Link key={item.href} href={item.href} className="flex-1">
                <div
                  className={`flex flex-col items-center justify-center p-2 rounded-lg transition-all text-xs ${
                    isActive
                      ? 'bg-white text-indigo-900 font-bold'
                      : 'text-indigo-200 hover:text-white'
                  }`}
                >
                  <Icon size={18} />
                  <span className="text-[10px] mt-1 whitespace-nowrap">{item.label}</span>
                </div>
              </Link>
            );
          })}

          {/* Logout Button for Mobile */}
          <button
            onClick={handleLogout}
            className="flex flex-col items-center justify-center p-2 rounded-lg text-red-300 hover:text-red-100 text-xs flex-1"
          >
            <LogOut size={18} />
            <span className="text-[10px] mt-1">Logout</span>
          </button>
        </nav>
      </div>
    </>
  );
}