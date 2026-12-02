
'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Fingerprint,
  Users,
  UserCheck,
  UserX,
  MessageSquare,
  Search,
  Download,
  RefreshCw,
  CalendarDays,
  Clock,
  LogIn,
  LogOut,
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

type AttendanceStatus = 'Present' | 'Late';
type EventType = 'Entry' | 'Leave';

interface AttendanceStats {
  total: number;
  present: number;
  absent: number;
  smsSent: number;
}

interface AttendanceLog {
  id: string;
  name: string;
  studentId?: string;
  deviceUid?: string;
  department?: string;
  time: string;
  status: AttendanceStatus;
  eventType: EventType;
  verifyType?: string;
  sms?: string;
}

interface AbsentStudent {
  id: string;
  name: string;
  roll?: string | number | null;
  parentPhone?: string | null;
}

interface ApiResponse {
  success: boolean;
  date: string;
  stats: AttendanceStats;
  logs: AttendanceLog[];
  absent: AbsentStudent[];
  message?: string;
}

const POLL_INTERVAL_MS = 30_000;

function getTodayDhakaDate() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Dhaka',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

function formatTime(value: string) {
  if (!value) return '—';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return '—';

  return date.toLocaleTimeString('en-BD', {
    timeZone: 'Asia/Dhaka',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

function formatDate(value: string) {
  if (!value) return '';

  const [year, month, day] = value.split('-').map(Number);

  return new Date(year, month - 1, day).toLocaleDateString('bn-BD', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export default function AttendancePage() {
  useLanguage();

  const [date, setDate] = useState(getTodayDhakaDate);

  const [stats, setStats] = useState<AttendanceStats>({
    total: 0,
    present: 0,
    absent: 0,
    smsSent: 0,
  });

  const [logs, setLogs] = useState<AttendanceLog[]>([]);
  const [absent, setAbsent] = useState<AbsentStudent[]>([]);

  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  const abortRef = useRef<AbortController | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
      abortRef.current?.abort();
    };
  }, []);

  const load = useCallback(
    async (selectedDate: string, options?: { silent?: boolean }) => {
      abortRef.current?.abort();

      const controller = new AbortController();
      abortRef.current = controller;

      if (!options?.silent && mountedRef.current) {
        setSyncing(true);
      }

      setError(null);

      try {
        const res = await fetch(
          `/api/attendance/today?date=${encodeURIComponent(selectedDate)}`,
          {
            cache: 'no-store',
            signal: controller.signal,
          }
        );

        const json = await res.json();

        if (!res.ok || !json.success) {
          throw new Error(json.message || `API Error: ${res.status}`);
        }

        if (!mountedRef.current) return;

        setStats({
          total: Number(json.stats?.total || 0),
          present: Number(json.stats?.present || 0),
          absent: Number(json.stats?.absent || 0),
          smsSent: Number(json.stats?.smsSent || 0),
        });

        setLogs(Array.isArray(json.logs) ? json.logs : []);
        setAbsent(Array.isArray(json.absent) ? json.absent : []);
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') return;

        if (!mountedRef.current) return;

        setError(
          err instanceof Error ? err.message : 'ডেটা লোড করা যায়নি'
        );
      } finally {
        if (mountedRef.current && abortRef.current === controller) {
          setLoading(false);
          setSyncing(false);
        }
      }
    },
    []
  );

  useEffect(() => {
    setLoading(true);
    void load(date);

    const interval = setInterval(() => {
      void load(date, { silent: true });
    }, POLL_INTERVAL_MS);

    return () => {
      clearInterval(interval);
      abortRef.current?.abort();
    };
  }, [date, load]);

  const filteredLogs = useMemo(() => {
    const search = query.trim().toLowerCase();

    if (!search) return logs;

    return logs.filter((log) => {
      return (
        log.name?.toLowerCase().includes(search) ||
        log.deviceUid?.toLowerCase().includes(search) ||
        log.studentId?.toLowerCase().includes(search) ||
        log.department?.toLowerCase().includes(search)
      );
    });
  }, [logs, query]);

  const bnNumber = (value: number) =>
    Number(value || 0).toLocaleString('bn-BD', {
      useGrouping: false,
    });

  const handleExport = () => {
    window.open(
      `/api/attendance/export?date=${encodeURIComponent(date)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  return (
    <div className="min-h-screen space-y-8 bg-accent/10 p-4 md:p-8">
      {/* Header */}
      <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <h2 className="flex items-center gap-3 text-2xl font-bold text-primary md:text-3xl">
            <Fingerprint className="h-9 w-9 md:h-10 md:w-10" />
            বায়োমেট্রিক ও অটো-অ্যাটেনডেন্স
          </h2>

          <p className="mt-2 text-sm text-ink/50">
            তারিখ অনুযায়ী শিক্ষার্থীদের Entry ও Leave Attendance
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="flex items-center gap-2 rounded-xl border border-accent bg-white px-4 py-2.5 text-sm shadow-sm transition hover:bg-accent/5"
          >
            <Download className="h-4 w-4" />
            রিপোর্ট ডাউনলোড
          </button>

          <button
            type="button"
            onClick={() => void load(date)}
            disabled={syncing}
            className="flex items-center gap-2 rounded-xl bg-secondary px-5 py-2.5 text-sm text-white shadow-lg transition hover:opacity-90 disabled:opacity-60"
          >
            <RefreshCw
              className={`h-4 w-4 ${syncing ? 'animate-spin' : ''}`}
            />
            {syncing ? 'সিঙ্ক হচ্ছে...' : 'রিফ্রেশ করুন'}
          </button>
        </div>
      </div>

      {/* Date Filter */}
      <div className="flex flex-col gap-4 rounded-2xl border border-accent/50 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="flex items-center gap-2 font-bold text-primary">
            <CalendarDays className="h-5 w-5" />
            তারিখ নির্বাচন করুন
          </h3>

          <p className="mt-1 text-xs text-ink/50">
            যে তারিখের Attendance দেখতে চান সেটি নির্বাচন করুন।
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <input
            type="date"
            value={date}
            max={getTodayDhakaDate()}
            onChange={(e) => {
              if (e.target.value) {
                setDate(e.target.value);
              }
            }}
            className="rounded-xl border border-accent px-4 py-2.5 text-sm outline-none focus:border-primary"
          />

          <button
            type="button"
            onClick={() => setDate(getTodayDhakaDate())}
            className="rounded-xl bg-primary px-4 py-2.5 text-sm text-white transition hover:opacity-90"
          >
            আজকের তারিখ
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
          <button
            type="button"
            onClick={() => void load(date)}
            className="ml-2 font-bold underline"
          >
            আবার চেষ্টা করুন
          </button>
        </div>
      )}

      {/* Selected Date */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-bold text-primary">
          {formatDate(date)} এর Attendance
        </h3>

        <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
          প্রতি ৩০ সেকেন্ডে অটো-রিফ্রেশ
        </span>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={<Users className="h-8 w-8 rounded-lg bg-blue-50 p-1.5 text-blue-500" />}
          label="মোট শিক্ষার্থী"
          value={bnNumber(stats.total)}
          valueClass="text-primary"
          loading={loading}
        />

        <StatCard
          icon={<UserCheck className="h-8 w-8 rounded-lg bg-green-50 p-1.5 text-green-500" />}
          label="উপস্থিত"
          value={bnNumber(stats.present)}
          valueClass="text-green-600"
          loading={loading}
        />

        <StatCard
          icon={<UserX className="h-8 w-8 rounded-lg bg-red-50 p-1.5 text-red-500" />}
          label="অনুপস্থিত"
          value={bnNumber(stats.absent)}
          valueClass="text-red-600"
          loading={loading}
        />

        <StatCard
          icon={<MessageSquare className="h-8 w-8 rounded-lg bg-secondary/5 p-1.5 text-secondary" />}
          label="SMS পাঠানো হয়েছে"
          value={bnNumber(stats.smsSent)}
          valueClass="text-secondary"
          loading={loading}
        />
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Attendance Table */}
        <div className="overflow-hidden rounded-3xl border border-accent/50 bg-white shadow-sm lg:col-span-2">
          <div className="flex flex-col gap-4 border-b bg-primary/[0.02] p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="flex items-center gap-2 text-lg font-bold">
                <Fingerprint className="h-5 w-5 text-primary" />
                Attendance Details
              </h3>

              <p className="mt-1 text-xs text-ink/50">
                একজন শিক্ষার্থীর সর্বোচ্চ ১টি Entry ও ১টি Leave দেখানো হবে।
              </p>
            </div>

            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-ink/30" />

              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                type="search"
                placeholder="নাম, ID বা বিভাগ খুঁজুন..."
                className="w-full rounded-xl border py-2 pl-10 pr-4 text-sm outline-none focus:border-primary sm:w-64"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left">
              <thead className="bg-accent/10 text-sm text-primary">
                <tr>
                  <th className="px-5 py-4">শিক্ষার্থী</th>
                  <th className="px-5 py-4">বিভাগ</th>
                  <th className="px-5 py-4">সময়</th>
                  <th className="px-5 py-4">ধরন</th>
                  <th className="px-5 py-4">স্ট্যাটাস</th>
                  <th className="px-5 py-4">মাধ্যম</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-accent">
                {loading &&
                  Array.from({ length: 5 }).map((_, index) => (
                    <tr key={index} className="animate-pulse">
                      {Array.from({ length: 6 }).map((__, i) => (
                        <td key={i} className="px-5 py-5">
                          <div className="h-4 w-20 rounded bg-accent/40" />
                        </td>
                      ))}
                    </tr>
                  ))}

                {!loading && filteredLogs.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-14 text-center text-sm text-ink/40"
                    >
                      এই তারিখে কোনো Attendance রেকর্ড পাওয়া যায়নি।
                    </td>
                  </tr>
                )}

                {!loading &&
                  filteredLogs.map((log) => (
                    <tr
                      key={log.id}
                      className="transition-colors hover:bg-accent/5"
                    >
                      <td className="px-5 py-4">
                        <p className="font-bold text-ink">{log.name}</p>
                        <p className="mt-1 text-xs text-ink/40">
                          Device ID: {log.deviceUid || '—'}
                          {log.studentId ? ` • ${log.studentId}` : ''}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-sm">
                        {log.department || '—'}
                      </td>

                      <td className="px-5 py-4">
                        <span className="flex items-center gap-2 whitespace-nowrap font-mono text-sm text-ink/70">
                          <Clock className="h-4 w-4 text-ink/40" />
                          {formatTime(log.time)}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        {log.eventType === 'Entry' ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
                            <LogIn className="h-3.5 w-3.5" />
                            Entry
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-50 px-3 py-1.5 text-xs font-semibold text-purple-700">
                            <LogOut className="h-3.5 w-3.5" />
                            Leave
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge status={log.status} />
                      </td>

                      <td className="px-5 py-4 text-xs text-ink/60">
                        {log.verifyType || '—'}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t p-4 text-xs text-ink/40">
            <span>মোট রেকর্ড: {bnNumber(filteredLogs.length)}</span>
            <span>প্রতিটি শিক্ষার্থীর সর্বোচ্চ ২টি রেকর্ড</span>
          </div>
        </div>

        {/* Absent Panel */}
        <div className="space-y-6">
          <div className="rounded-3xl border border-accent/50 bg-white p-6 shadow-sm">
            <h3 className="mb-4 flex items-center gap-2 font-bold text-red-600">
              <UserX className="h-5 w-5" />
              অনুপস্থিত শিক্ষার্থী ({bnNumber(stats.absent)})
            </h3>

            <div className="max-h-[450px] space-y-3 overflow-y-auto pr-1">
              {loading &&
                Array.from({ length: 4 }).map((_, index) => (
                  <div
                    key={index}
                    className="animate-pulse rounded-2xl bg-red-50 p-4"
                  >
                    <div className="mb-2 h-3 w-28 rounded bg-red-100" />
                    <div className="h-2 w-16 rounded bg-red-100" />
                  </div>
                ))}

              {!loading && absent.length === 0 && (
                <p className="py-8 text-center text-sm text-ink/40">
                  🎉 কেউ অনুপস্থিত নেই!
                </p>
              )}

              {!loading &&
                absent.map((student) => {
                  const phone = student.parentPhone?.replace(/[^\d+]/g, '');

                  return (
                    <div
                      key={student.id}
                      className="flex items-center justify-between gap-2 rounded-2xl border border-red-100 bg-red-50 p-3"
                    >
                      <div>
                        <p className="text-sm font-bold text-ink">
                          {student.name}
                        </p>

                        <p className="mt-1 text-xs text-ink/50">
                          রোল: {student.roll ?? '—'}
                        </p>
                      </div>

                      {phone ? (
                        <a
                          href={`tel:${phone}`}
                          className="rounded-lg border border-red-200 bg-white px-2 py-1.5 text-xs text-red-500 transition hover:bg-red-500 hover:text-white"
                        >
                          Call
                        </a>
                      ) : (
                        <span className="text-xs text-ink/30">
                          নম্বর নেই
                        </span>
                      )}
                    </div>
                  );
                })}
            </div>
          </div>

          {/* Attendance Rules */}
          <div className="rounded-3xl bg-primary p-6 text-white shadow-lg">
            <h3 className="mb-4 flex items-center gap-2 font-bold">
              <Fingerprint className="h-5 w-5" />
              Attendance Rules
            </h3>

            <div className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <LogIn className="mt-0.5 h-5 w-5 shrink-0 text-blue-300" />
                <div>
                  <p className="font-semibold">First Punch — Entry</p>
                  <p className="mt-1 text-xs text-white/60">
                    দিনের প্রথম পাঞ্চ Entry হিসেবে গণনা হবে।
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <LogOut className="mt-0.5 h-5 w-5 shrink-0 text-purple-300" />
                <div>
                  <p className="font-semibold">Second Punch — Leave</p>
                  <p className="mt-1 text-xs text-white/60">
                    প্রথম পাঞ্চের কমপক্ষে ২ ঘণ্টা পরের পাঞ্চ Leave হিসেবে গণনা হবে।
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-green-300" />
                <div>
                  <p className="font-semibold">Maximum 2 Records</p>
                  <p className="mt-1 text-xs text-white/60">
                    একই দিনে অতিরিক্ত পাঞ্চগুলো রিপোর্টে দেখানো হবে না।
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Components ---------------- */

function StatCard({
  icon,
  label,
  value,
  valueClass,
  loading,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  valueClass: string;
  loading: boolean;
}) {
  return (
    <div className="rounded-3xl border border-accent/50 bg-white p-6 shadow-sm">
      {icon}

      <p className="mt-4 text-sm text-ink/50">{label}</p>

      {loading ? (
        <div className="mt-2 h-9 w-20 animate-pulse rounded bg-accent/40" />
      ) : (
        <p className={`mt-1 text-3xl font-bold ${valueClass}`}>{value}</p>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: AttendanceStatus }) {
  return (
    <span
      className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium ${
        status === 'Late'
          ? 'bg-amber-100 text-amber-700'
          : 'bg-green-100 text-green-700'
      }`}
    >
      {status === 'Late' ? 'Late' : 'Present'}
    </span>
  );
}
