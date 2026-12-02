'use client';

import { useAuth } from '@/context/AuthContext';
import {
  GraduationCap,
  IdCard,
  Mail,
  User,
  CalendarCheck,
  FileText,
  Wallet,
} from 'lucide-react';
import Link from 'next/link';

export default function StudentDashboard() {
  const { user } = useAuth();

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
          <GraduationCap size={28} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Welcome, {user?.name}
          </h1>
          <p className="text-sm text-slate-500">
            আপনার student dashboard-এ স্বাগতম
          </p>
        </div>
      </div>

      {/* Info Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <InfoCard
          icon={<IdCard size={18} />}
          label="Student ID"
          value={user?.userId || '-'}
        />
        <InfoCard
          icon={<User size={18} />}
          label="Name"
          value={user?.name || '-'}
        />
        <InfoCard
          icon={<Mail size={18} />}
          label="Email"
          value={user?.email || '-'}
        />
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="mb-3 text-lg font-bold text-slate-900">
          Quick Access
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <QuickCard
            href="/student/results"
            icon={<FileText size={22} />}
            title="My Results"
            description="পরীক্ষার ফলাফল দেখুন"
            color="emerald"
          />
          <QuickCard
            href="/student/attendance"
            icon={<CalendarCheck size={22} />}
            title="Attendance"
            description="উপস্থিতির রেকর্ড"
            color="blue"
          />
          <QuickCard
            href="/student/finance"
            icon={<Wallet size={22} />}
            title="Finance"
            description="ফি ও পেমেন্ট"
            color="amber"
          />
        </div>
      </div>
    </div>
  );
}

/* ---------- Components ---------- */
function InfoCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-2 flex items-center gap-2 text-slate-500">
        {icon}
        <p className="text-xs font-semibold uppercase tracking-wide">
          {label}
        </p>
      </div>
      <p className="font-semibold text-slate-900">{value}</p>
    </div>
  );
}

function QuickCard({
  href,
  icon,
  title,
  description,
  color,
}: {
  href: string;
  icon: React.ReactNode;
  title: string;
  description: string;
  color: 'emerald' | 'blue' | 'amber';
}) {
  const colorMap = {
    emerald: 'bg-emerald-100 text-emerald-600',
    blue: 'bg-blue-100 text-blue-600',
    amber: 'bg-amber-100 text-amber-600',
  };

  return (
    <Link href={href}>
      <div className="group cursor-pointer rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
        <div
          className={`mb-3 flex h-11 w-11 items-center justify-center rounded-xl ${colorMap[color]}`}
        >
          {icon}
        </div>
        <h3 className="font-semibold text-slate-900">{title}</h3>
        <p className="mt-1 text-sm text-slate-500">{description}</p>
      </div>
    </Link>
  );
}