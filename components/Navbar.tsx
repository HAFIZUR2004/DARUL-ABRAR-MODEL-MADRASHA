'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  Menu, X, BookOpen, Home, Info, GraduationCap, 
  ClipboardList, Image as ImageIcon, Phone, 
  Download, Lock, Globe, LayoutDashboard, LogOut, Grid
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext'; 

export default function Navbar() {
  const [isOpen, setIsOpen] = React.useState(false);
  const [isMoreOpen, setIsMoreOpen] = React.useState(false);
  const pathname = usePathname();
  const { language, setLanguage, t } = useLanguage();
  const { user, logout } = useAuth();

  // Login & Dashboard routes (Admin/Student) hide logic
  const isHiddenRoute = 
    pathname === '/login' || 
    pathname.startsWith('/admin') || 
    pathname.startsWith('/student');

  if (isHiddenRoute) {
    return null;
  }

  // Desktop Navigation Items
  const navItems = [
    { name: t('nav.home'), path: '/', icon: Home },
    { name: t('nav.about'), path: '/about', icon: Info },
    { name: t('nav.departments'), path: '/departments', icon: BookOpen },
    { name: t('nav.admission'), path: '/admission', icon: GraduationCap },
    // { name: t('nav.results'), path: '/results', icon: ClipboardList },
    { name: t('nav.gallery'), path: '/gallery', icon: ImageIcon },
    { name: t('nav.downloads'), path: '/downloads', icon: Download },
    { name: t('nav.contact'), path: '/contact', icon: Phone },
  ];

  const toggleLanguage = () => setLanguage(language === 'bn' ? 'en' : 'bn');

  const dashboardLink = !user ? '/login' : (user.role === 'admin' ? '/admin/dashboard' : '/student');
  const dashboardLabel = !user ? (language === 'bn' ? 'লগইন' : 'Login') : (user.role === 'admin' ? 'Admin' : 'Panel');

  // Bottom Navigation Bar Items (Only Icons)
  const bottomNavItems = [
    { name: t('nav.admission') || 'Admission', path: '/admission', icon: GraduationCap },
    { name: t('nav.results') || 'Results', path: '/results', icon: ClipboardList },
    { name: t('nav.gallery') || 'Gallery', path: '/gallery', icon: ImageIcon },
    { name: t('nav.home') || 'Home', path: '/', icon: Home, isCenter: true },
    { name: t('nav.contact') || 'Contact', path: '/contact', icon: Phone },
    { name: dashboardLabel, path: dashboardLink, icon: user ? LayoutDashboard : Lock },
    { name: 'More', path: '#more', icon: Grid, isMore: true },
  ];

  return (
    <>
      {/* ===== TOP NAVBAR (Desktop & Mobile Top Header) ===== */}
      <nav className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 lg:h-20">
            
            {/* Logo */}
            <div className="flex items-center">
              <Link href="/" className="flex items-center space-x-3">
                <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-full flex items-center justify-center shrink-0 overflow-hidden bg-white">
  <img
    src="https://i.ibb.co.com/1J4wtPZT/Whats-App-Image-2026-12-02-at-7-53-50-PM.png"
    alt="Al Hera Logo"
    className="w-full h-full object-contain"
  />
</div>
                <div className="flex flex-col">
                  <span className="text-lg lg:text-xl font-bold text-primary leading-tight">
                    {language === 'bn' ? 'দারুল আবরার মডেল মাদরাসা' : 'Darul Abrar Model Madrasa'}
                  </span>
                  <span className="text-[9px] lg:text-[10px] text-secondary font-bold uppercase tracking-widest">
                    Darul Abrar Model Madrasa
                  </span>
                </div>
              </Link>
            </div>

            {/* Desktop Navigation Links */}
            <div className="hidden lg:flex items-center space-x-1">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  href={item.path}
                  className={cn(
                    "px-3 py-2 rounded-lg text-[13px] font-semibold flex items-center space-x-1.5 transition-colors",
                    pathname === item.path ? "text-primary bg-primary/10" : "text-slate-600 hover:text-primary hover:bg-primary/5"
                  )}
                >
                  <item.icon className="w-4 h-4" />
                  <span>{item.name}</span>
                </Link>
              ))}

              <div className="flex items-center space-x-2 ml-4 border-l border-slate-200 pl-4">
                <button onClick={toggleLanguage} className="flex items-center space-x-1 px-3 py-2 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 text-xs font-bold border border-slate-200">
                  <Globe className="w-3.5 h-3.5" />
                  <span>{language === 'bn' ? 'EN' : 'বাংলা'}</span>
                </button>

                <Link
                  href={dashboardLink}
                  className={cn(
                    "px-4 py-2 rounded-lg text-xs font-bold flex items-center space-x-2 border",
                    user 
                    ? "bg-secondary border-secondary text-white shadow-md hover:opacity-90" 
                    : "bg-primary/5 border-primary/20 text-primary hover:bg-primary/10"
                  )}
                >
                  {user ? <LayoutDashboard className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                  <span>{dashboardLabel}</span>
                </Link>

                {user && (
                  <button onClick={logout} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                    <LogOut className="w-5 h-5" />
                  </button>
                )}
              </div>
            </div>

            {/* Mobile Top Header Actions */}
            <div className="lg:hidden flex items-center space-x-2">
              <button 
                onClick={toggleLanguage} 
                className="text-xs font-bold bg-slate-100 hover:bg-slate-200 px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-700"
              >
                {language === 'bn' ? 'EN' : 'বাংলা'}
              </button>
              
              <button 
                onClick={() => setIsOpen(!isOpen)} 
                className="p-2 text-slate-700 bg-slate-50 hover:bg-slate-100 rounded-lg"
              >
                {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Top Mobile Menu Drawer */}
      {isOpen && (
        <div className="lg:hidden fixed top-16 inset-x-0 z-40 bg-white border-b border-slate-200 shadow-xl max-h-[calc(100vh-8rem)] overflow-y-auto">
          <div className="px-4 py-6 space-y-2 pb-24">
            {navItems.map((item) => (
              <Link
                key={item.path}
                href={item.path}
                onClick={() => setIsOpen(false)}
                className={cn(
                  "flex px-4 py-3 rounded-xl text-base font-semibold items-center space-x-4",
                  pathname === item.path ? "text-primary bg-primary/10" : "text-slate-600 hover:bg-slate-50"
                )}
              >
                <item.icon className="w-5 h-5" />
                <span>{item.name}</span>
              </Link>
            ))}
            
            {user && (
              <div className="pt-4 border-t border-slate-100">
                <button 
                  onClick={() => { logout(); setIsOpen(false); }} 
                  className="w-full flex px-4 py-3 rounded-xl text-base font-bold text-red-500 bg-red-50 items-center justify-center space-x-2"
                >
                  <LogOut className="w-5 h-5" />
                  <span>Logout</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Bottom Sheet Drawer ("More" Icon Click Modal) */}
      {isMoreOpen && (
        <>
          <div 
            onClick={() => setIsMoreOpen(false)}
            className="lg:hidden fixed inset-0 bg-black/40 z-50"
          />
          <div className="lg:hidden fixed bottom-0 inset-x-0 z-50 bg-white rounded-t-3xl p-5 shadow-2xl pb-24 border-t border-slate-200">
            <div className="w-12 h-1 bg-slate-300 rounded-full mx-auto mb-4" />
            <div className="flex justify-between items-center mb-4 px-1">
              <h3 className="font-bold text-slate-800 text-base">
                {language === 'bn' ? 'সকল পেজসমূহ' : 'All Navigation Pages'}
              </h3>
              <button onClick={() => setIsMoreOpen(false)} className="p-1 rounded-full bg-slate-100">
                <X className="w-5 h-5 text-slate-600" />
              </button>
            </div>

            <div className="grid grid-cols-4 gap-2.5">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  href={item.path}
                  onClick={() => setIsMoreOpen(false)}
                  className={cn(
                    "flex flex-col items-center justify-center p-3 rounded-xl border text-center",
                    pathname === item.path 
                      ? "bg-primary/10 border-primary/30 text-primary font-bold" 
                      : "bg-slate-50 border-slate-100 text-slate-700 hover:bg-slate-100"
                  )}
                >
                  <item.icon className="w-5 h-5 mb-1" />
                  <span className="text-[10px] font-medium leading-tight">{item.name}</span>
                </Link>
              ))}
            </div>
          </div>
        </>
      )}

  {/* ===== FIXED MOBILE BOTTOM NAVBAR (Only Icons) ===== */}
<div className="lg:hidden fixed bottom-0 left-0 right-0 w-full z-[999] p-3 pointer-events-none">
  <div className="w-full max-w-md mx-auto bg-white/95 backdrop-blur-md text-slate-700 rounded-2xl shadow-2xl border border-slate-200/80 px-2 py-2.5 pointer-events-auto">
    <div className="flex flex-row items-center justify-between w-full">
      {bottomNavItems.map((item, index) => {
        const isActive = pathname === item.path;

        // Center Floating Home Icon
        if (item.isCenter) {
          return (
            <div key={index} className="flex-1 flex items-center justify-center relative">
              <Link
                href={item.path}
                onClick={() => { setIsMoreOpen(false); setIsOpen(false); }}
                className="w-11 h-11 -mt-7 rounded-full flex items-center justify-center shadow-lg bg-primary text-white border-2 border-white active:scale-95 shrink-0"
              >
                <item.icon className="w-5 h-5" />
              </Link>
            </div>
          );
        }

        // "More" Grid Icon
        if (item.isMore) {
          return (
            <button
              key={index}
              onClick={() => setIsMoreOpen(!isMoreOpen)}
              className={cn(
                "flex-1 flex items-center justify-center py-1",
                isMoreOpen ? "text-primary scale-110" : "text-slate-500 hover:text-slate-800"
              )}
            >
              <item.icon className="w-5 h-5 shrink-0" />
            </button>
          );
        }

        // Normal Icons
        return (
          <Link
            key={index}
            href={item.path}
            onClick={() => { setIsMoreOpen(false); setIsOpen(false); }}
            className={cn(
              "flex-1 flex items-center justify-center py-1",
              isActive ? "text-primary scale-110 font-bold" : "text-slate-500 hover:text-slate-800"
            )}
          >
            <item.icon className="w-5 h-5 shrink-0" />
          </Link>
        );
      })}
    </div>
  </div>
</div>
    </>
  );
}