
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Globe,
  Share2,
  Video,
  Mail,
  Phone,
  MapPin,
  ArrowUpRight,
  Heart,
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export default function Footer() {
  const pathname = usePathname();
  const { t, language } = useLanguage();

  const [settings, setSettings] = useState<any>(null);

  // Fetch Madrasa Settings
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await fetch('/api/settings');

        if (res.ok) {
          const data = await res.json();
          setSettings(data);
        }
      } catch (error) {
        console.error('Failed to load settings:', error);
      }
    };

    fetchSettings();
  }, []);

  // Hide Footer on Admin, Student & Login Pages
  if (
    pathname?.startsWith('/admin') ||
    pathname?.startsWith('/student') ||
    pathname === '/login'
  ) {
    return null;
  }

  // Dynamic Madrasa Information
  const madrasaName = settings?._id
    ? language === 'bn'
      ? settings.madrasaNameBn
      : settings.madrasaNameEn
    : ' দারুল আবরার মডেল মাদরাসা';

  const address = settings?._id
    ? language === 'bn'
      ? settings.addressBn
      : settings.addressEn
    : 'ঢাকা, বাংলাদেশ';

  const phone = settings?.phone || '+৮৮০ ১২৩৪ ৫৬৭৮৯০';
  const email = settings?.email || 'info@madrasa.com';

  // Quick Navigation Links
  const quickLinks = [
    { name: t('nav.home'), href: '/' },
    { name: t('nav.about'), href: '/about' },
    { name: t('nav.departments'), href: '/departments' },
    { name: t('nav.admission'), href: '/admission' },
    { name: t('nav.results'), href: '/results' },
  ];

  // Important Links
  const importantLinks = [
    { name: t('nav.gallery'), href: '/gallery' },
    { name: t('nav.downloads'), href: '/downloads' },
    { name: t('nav.contact'), href: '/contact' },
    {
      name: language === 'bn' ? 'নোটিশ বোর্ড' : 'Notice Board',
      href: '/',
    },
  ];

  return (
    <footer className="hidden md:block relative overflow-hidden bg-[#092D25] text-white">

      {/* Background Decorations */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="absolute bottom-0 left-0 w-80 h-80 bg-amber-400/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Main Footer */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 py-16">

          {/* Brand Section */}
          <div className="space-y-6">

            {/* Logo & Madrasa Name */}
            <Link
              href="/"
              className="inline-flex items-center gap-3 group"
            >
              <div className="w-14 h-14 rounded-2xl bg-white p-1.5 shadow-lg shadow-black/20 group-hover:scale-105 transition-transform duration-300 shrink-0">
                <img
                  src="https://i.ibb.co.com/1J4wtPZT/Whats-App-Image-2026-12-02-at-7-53-50-PM.png"
                  alt="Darul Abrar Model Madrasa Logo"
                  className="w-full h-full object-contain"
                />
              </div>

              <div className="flex flex-col">
                <span className="text-lg font-extrabold text-white leading-tight">
                  {madrasaName}
                </span>

                <span className="text-[10px] text-amber-400 font-bold tracking-[2px] uppercase mt-1">
                  Darul Abrar Model Madrasa
                </span>
              </div>
            </Link>

            {/* About Description */}
            <p className="text-sm text-slate-300/80 leading-7">
              {t('footer.aboutDesc')}
            </p>

            {/* Social Links */}
            <div className="flex items-center gap-3">

              <a
                href="#"
                aria-label="Social Media"
                className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/5 border border-white/10 hover:bg-emerald-500 hover:border-emerald-500 hover:-translate-y-1 transition-all duration-300"
              >
                <Share2 size={18} />
              </a>

              <a
                href="#"
                aria-label="Website"
                className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/5 border border-white/10 hover:bg-emerald-500 hover:border-emerald-500 hover:-translate-y-1 transition-all duration-300"
              >
                <Globe size={18} />
              </a>

              <a
                href="#"
                aria-label="Video"
                className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/5 border border-white/10 hover:bg-red-500 hover:border-red-500 hover:-translate-y-1 transition-all duration-300"
              >
                <Video size={18} />
              </a>

            </div>
          </div>

          {/* Quick Links */}
          <div>

            <h3 className="text-base font-bold text-white mb-6">
              {t('footer.quickLinks')}
            </h3>

            <div className="w-10 h-1 bg-amber-400 rounded-full mb-6" />

            <ul className="space-y-4">
              {quickLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="group flex items-center gap-2 text-sm text-slate-300/80 hover:text-amber-400 transition-colors duration-300"
                  >
                    <ArrowUpRight
                      size={15}
                      className="text-amber-400 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform"
                    />

                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Important Links */}
          <div>

            <h3 className="text-base font-bold text-white mb-6">
              {t('footer.importantLinks')}
            </h3>

            <div className="w-10 h-1 bg-amber-400 rounded-full mb-6" />

            <ul className="space-y-4">
              {importantLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="group flex items-center gap-2 text-sm text-slate-300/80 hover:text-amber-400 transition-colors duration-300"
                  >
                    <ArrowUpRight
                      size={15}
                      className="text-amber-400 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform"
                    />

                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Information */}
          <div>

            <h3 className="text-base font-bold text-white mb-6">
              {t('footer.contact')}
            </h3>

            <div className="w-10 h-1 bg-amber-400 rounded-full mb-6" />

            <ul className="space-y-5">

              {/* Address */}
              <li className="flex items-start gap-4">

                <div className="w-10 h-10 shrink-0 rounded-xl bg-emerald-500/10 border border-emerald-400/20 flex items-center justify-center text-amber-400">
                  <MapPin size={19} />
                </div>

                <div>
                  <p className="text-xs text-slate-400 mb-1">
                    {language === 'bn' ? 'ঠিকানা' : 'Our Address'}
                  </p>

                  <p className="text-sm text-slate-200 leading-6">
                    {address}
                  </p>
                </div>

              </li>

              {/* Phone */}
              <li className="flex items-center gap-4">

                <div className="w-10 h-10 shrink-0 rounded-xl bg-emerald-500/10 border border-emerald-400/20 flex items-center justify-center text-amber-400">
                  <Phone size={19} />
                </div>

                <div>
                  <p className="text-xs text-slate-400 mb-1">
                    {language === 'bn' ? 'ফোন নম্বর' : 'Phone Number'}
                  </p>

                  <a
                    href={`tel:${phone}`}
                    className="text-sm text-slate-200 hover:text-amber-400 transition-colors"
                  >
                    {phone}
                  </a>
                </div>

              </li>

              {/* Email */}
              <li className="flex items-center gap-4">

                <div className="w-10 h-10 shrink-0 rounded-xl bg-emerald-500/10 border border-emerald-400/20 flex items-center justify-center text-amber-400">
                  <Mail size={19} />
                </div>

                <div>
                  <p className="text-xs text-slate-400 mb-1">
                    {language === 'bn' ? 'ইমেইল' : 'Email Address'}
                  </p>

                  <a
                    href={`mailto:${email}`}
                    className="text-sm text-slate-200 hover:text-amber-400 transition-colors break-all"
                  >
                    {email}
                  </a>
                </div>

              </li>

            </ul>
          </div>

        </div>

        {/* Bottom Footer */}
        <div className="border-t border-white/10 py-6 flex flex-col md:flex-row items-center justify-between gap-4">

          {/* Copyright */}
          <p className="text-xs text-slate-400 text-center">
            © {new Date().getFullYear()} {madrasaName}.{' '}
            {t('footer.rights')}
          </p>

          {/* Made With Love */}
          <div className="flex items-center gap-1.5 text-xs text-slate-400">

            <span>
              {language === 'bn' ? 'ভালোবাসা দিয়ে তৈরি' : 'Made with'}
            </span>

            <Heart
              size={13}
              className="text-red-400 fill-red-400"
            />

            <span>
              {language === 'bn'
                ? 'শিক্ষার অগ্রযাত্রায়'
                : 'For Education'}
            </span>

          </div>

          {/* Agency Credit */}
          <div className="flex items-center gap-1.5 text-xs text-slate-400">

            <span>
              {language === 'bn' ? 'ডেভেলপ করেছে' : 'Developed by'}
            </span>

            <a
              href="https://growbusinessbd.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-amber-400 hover:text-white transition-colors duration-300"
            >
              Grow Business Solutions BD
            </a>

            <ArrowUpRight
              size={13}
              className="text-amber-400"
            />

          </div>

        </div>

      </div>
    </footer>
  );
}
