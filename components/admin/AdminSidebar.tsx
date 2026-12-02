'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';

import {
  LayoutDashboard,
  Users,
  Wallet,
  CalendarCheck,
  GraduationCap,
  CalendarDays,
  Bell,
  FileText,
  UserPlus,
  MailQuestion,
  MessageSquare,
  Settings,
  Image as ImageIcon,
  IdCard,
  CalendarCog,
} from 'lucide-react';

export default function AdminSidebar() {
  const pathname = usePathname();
  const { t } = useLanguage();

  const navItems = [
    {
      href: '/admin/dashboard',
      label: t('admin.navDashboard') || 'ড্যাশবোর্ড',
      icon: LayoutDashboard,
    },

    {
      href: '/admin/users',
      label: t('admin.navUsers') || 'ইউজারসমূহ',
      icon: Users,
    },

    {
      href: '/admin/finance',
      label: t('admin.navFinance') || 'আর্থিক হিসাব',
      icon: Wallet,
    },

    {
      href: '/admin/attendance',
      label: t('admin.navAttendance') || 'উপস্থিতি',
      icon: CalendarCheck,
    },

    {
      href: '/admin/students',
      label: t('admin.navStudents') || 'শিক্ষার্থী',
      icon: GraduationCap,
    },

    // =====================================================
    // EXAMINATIONS
    // =====================================================
    {
      href: '/admin/examinations',
      label: 'Examinations',
      icon: CalendarCog,
    },

    // =====================================================
    // ADMIT CARDS
    // =====================================================
    {
      href: '/admin/admit-cards',
      label: 'Admit Cards',
      icon: IdCard,
    },

    {
      href: '/admin/events',
      label: t('admin.navEvents') || 'ইভেন্টস',
      icon: CalendarDays,
    },

    {
      href: '/admin/notices',
      label: t('admin.navNotices') || 'নোটিশ',
      icon: Bell,
    },

    {
      href: '/admin/results',
      label: t('admin.navResults') || 'ফলাফল',
      icon: FileText,
    },

    {
      href: '/admin/admissions',
      label: t('admin.navAdmissions') || 'ভর্তি আবেদন',
      icon: UserPlus,
    },

    {
      href: '/admin/leave-requests',
      label: t('admin.navLeaveRequests') || 'ছুটির আবেদন',
      icon: MailQuestion,
    },

    {
      href: '/admin/messages',
      label: t('admin.navMessages') || 'মেসেজ',
      icon: MessageSquare,
    },

    {
      href: '/admin/gallery',
      label: t('admin.navGallery') || 'গ্যালারি',
      icon: ImageIcon,
    },

    {
      href: '/admin/settings',
      label: t('admin.navSettings') || 'সেটিংস',
      icon: Settings,
    },
  ];

  return (
    <>
      {/* =====================================================
          DESKTOP SIDEBAR
      ====================================================== */}

      <aside className="hidden lg:flex flex-col w-64 bg-primary text-white min-h-screen h-screen sticky top-0 shrink-0 z-40 border-r border-primary/20 p-4">

        {/* Sidebar Header */}
        <div className="p-3 mb-4 font-bold text-lg border-b border-white/20 flex items-center gap-2">
          <LayoutDashboard className="w-6 h-6 shrink-0" />

          <span>
            Admin Panel
          </span>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1.5 overflow-y-auto pr-1">
          {navItems.map((item) => {
            const Icon = item.icon;

            const isActive =
              pathname === item.href ||
              pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                className="block"
              >
                <div
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl cursor-pointer transition-all duration-200 ${
                    isActive
                      ? 'bg-white text-primary font-bold shadow-md'
                      : 'hover:bg-white/10 text-white/90'
                  }`}
                >
                  <Icon className="w-5 h-5 shrink-0" />

                  <span className="text-sm truncate">
                    {item.label}
                  </span>
                </div>
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* =====================================================
          MOBILE BOTTOM NAVBAR
      ====================================================== */}

      <div className="lg:hidden fixed bottom-0 left-0 right-0 w-full z-[999] p-3 pointer-events-none">

        <div className="max-w-md mx-auto bg-primary text-white rounded-2xl shadow-2xl border border-primary/20 px-3 py-2 pointer-events-auto">

          <div className="flex items-center space-x-2 overflow-x-auto no-scrollbar scroll-smooth py-1">

            {navItems.map((item) => {
              const Icon = item.icon;

              const isActive =
                pathname === item.href ||
                pathname.startsWith(`${item.href}/`);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex flex-col items-center justify-center min-w-[68px] px-2 py-1.5 rounded-xl transition-all duration-200 shrink-0 ${
                    isActive
                      ? 'bg-white text-primary font-bold shadow-md scale-105'
                      : 'text-white/80 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <Icon className="w-5 h-5 mb-1 shrink-0" />

                  <span className="text-[10px] whitespace-nowrap leading-none">
                    {item.label}
                  </span>
                </Link>
              );
            })}

          </div>
        </div>
      </div>
    </>
  );
}