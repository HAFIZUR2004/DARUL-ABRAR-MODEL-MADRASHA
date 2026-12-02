'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { Bell, LogOut, User, Globe, ShieldCheck, GraduationCap, Home } from 'lucide-react';

export default function DashboardNavbar() {
  const { user, logout } = useAuth();
  const { language, setLanguage } = useLanguage();
  const router = useRouter();

  const toggleLanguage = () => setLanguage(language === 'bn' ? 'en' : 'bn');

  // Async Logout Handler with Direct Fallback
  const handleLogout = async () => {
    try {
      if (logout) {
        await logout();
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // LocalStorage / Cookies Clear (Fallback)
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      
      // Force redirect to login page
      router.push('/login');
      router.refresh();
    }
  };

  // রোল অনুযায়ী টাইটেল
  const getRoleTitle = () => {
    if (user?.role === 'admin') return language === 'bn' ? 'অ্যাডমিনিস্ট্রেটর' : 'Administrator';
    if (user?.role === 'student') return language === 'bn' ? 'শিক্ষার্থী' : 'Student';
    return user?.role || (language === 'bn' ? 'ইউজার' : 'User');
  };

  // Safe avatar check for TypeScript
  const userAvatar = (user as any)?.avatar;

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200 shadow-sm px-4 lg:px-8 py-3">
      <div className="flex items-center justify-between max-w-7xl mx-auto">
        
        {/* Left Side: Dynamic Page Context / Welcome Note */}
        <div className="flex items-center gap-2">
          <h2 className="text-sm sm:text-base font-bold text-slate-700">
            {language === 'bn' ? 'স্বাগতম,' : 'Welcome,'}{' '}
            <span className="text-primary">{user?.name || (user?.role === 'admin' ? 'Admin' : 'Student')}</span> 👋
          </h2>
        </div>

        {/* Right Side: Actions & Profile */}
        <div className="flex items-center gap-2 sm:gap-3">
          
          {/* Main Website Home Link Button */}
          <Link
            href="/"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-primary hover:text-white text-slate-700 text-xs font-semibold transition-all border border-slate-200"
            title={language === 'bn' ? 'প্রধান ওয়েবসাইটে যান' : 'Go to Main Website'}
          >
            <Home className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">{language === 'bn' ? 'ওয়েবসাইট' : 'Website'}</span>
          </Link>

          {/* Language Switcher */}
          <button 
            onClick={toggleLanguage} 
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold border border-slate-200 transition-colors"
            title="Change Language"
          >
            <Globe className="w-3.5 h-3.5 text-slate-500" />
            <span>{language === 'bn' ? 'EN' : 'বাংলা'}</span>
          </button>

          {/* Notification Button */}
          <button 
            className="relative p-2 text-slate-600 hover:text-primary hover:bg-slate-100 rounded-lg transition-colors"
            title="Notifications"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white" />
          </button>

          <div className="h-6 w-[1px] bg-slate-200 hidden sm:block" />

          {/* Dynamic User Profile Badge */}
          <div className="flex items-center gap-2.5 bg-slate-50 border border-slate-200/80 px-2.5 py-1 rounded-xl">
            <div className="w-8 h-8 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary font-bold overflow-hidden shrink-0">
              {userAvatar ? (
                <img src={userAvatar} alt={user?.name || 'User'} className="w-full h-full object-cover" />
              ) : (
                <User className="w-4 h-4" />
              )}
            </div>

            <div className="hidden md:flex flex-col">
              <span className="text-xs font-bold text-slate-800 leading-tight truncate max-w-[130px]">
                {user?.name || (user?.role === 'admin' ? 'Admin User' : 'Student User')}
              </span>
              <span className="text-[10px] text-slate-500 flex items-center gap-1 capitalize font-medium">
                {user?.role === 'admin' ? (
                  <ShieldCheck className="w-3 h-3 text-emerald-600 shrink-0" />
                ) : (
                  <GraduationCap className="w-3 h-3 text-primary shrink-0" />
                )}
                <span>{getRoleTitle()}</span>
              </span>
            </div>
          </div>

          {/* Logout Button */}
          <button 
            type="button"
            onClick={handleLogout} 
            className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            title={language === 'bn' ? 'লগআউট' : 'Logout'}
          >
            <LogOut className="w-5 h-5" />
          </button>

        </div>
      </div>
    </header>
  );
}