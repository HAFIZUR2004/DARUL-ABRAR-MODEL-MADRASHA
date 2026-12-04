
"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { useLanguage } from "@/context/LanguageContext";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import {
  Users,
  Megaphone,
  TrendingUp,
  Wallet,
  CheckCircle,
  GraduationCap,
  Download,
  RefreshCw,
  Loader2,
  AlertCircle,
  Clock,
  CreditCard,
} from "lucide-react";

import { toast } from "sonner";
import Link from "next/link";

/* ========================= TYPES ========================= */

interface DashboardStats {
  totalStudents: number;
  newStudents: number;
  todayPresent: number;
  todayAbsent: number;
  attendancePercentage: number;
  totalCollection: number;
  collectionGrowth: number;
  newApplications: number;
  pendingApplications: number;
  approvedApplications: number;
  unpaidApplications: number;
}

interface PerformancePoint {
  name: string;
  marks: number;
}

interface DepartmentItem {
  name: string;
  value: number;
  color: string;
}

interface ActivityItem {
  id: string;
  type:
  | "admission"
  | "notice"
  | "message"
  | "payment"
  | "attendance";
  title: string;
  desc: string;
  time: string;
  href?: string;
}

interface DashboardData {
  stats: DashboardStats;
  performance: PerformancePoint[];
  departments: DepartmentItem[];
  activities: ActivityItem[];
}

interface Payment {
  totalAmount: number;
}

/* ========================= CONSTANTS ========================= */

const API_ENDPOINT = "/api/dashboard/stats";

const REFRESH_INTERVAL_MS = 60_000;
const ATTENDANCE_REFRESH_INTERVAL_MS = 30_000;

const DEPT_COLORS = [
  "#10b981",
  "#3b82f6",
  "#f59e0b",
  "#8b5cf6",
  "#ef4444",
];

const ACTIVITY_ICONS: Record<string, string> = {
  admission: "📩",
  notice: "📢",
  message: "💬",
  payment: "💰",
  attendance: "✅",
};

const emptyData: DashboardData = {
  stats: {
    totalStudents: 0,
    newStudents: 0,
    todayPresent: 0,
    todayAbsent: 0,
    attendancePercentage: 0,
    totalCollection: 0,
    collectionGrowth: 0,
    newApplications: 0,
    pendingApplications: 0,
    approvedApplications: 0,
    unpaidApplications: 0,
  },
  performance: [],
  departments: [],
  activities: [],
};

/* ========================= HELPERS ========================= */

const bnNum = (v: number) =>
  Number(v || 0).toLocaleString("bn-BD", {
    useGrouping: false,
  });

const bnMoney = (v: number) =>
  `৳${Number(v || 0).toLocaleString("bn-BD", {
    maximumFractionDigits: 0,
  })}`;

function getTodayDhakaDate() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function timeAgo(dateInput: string): string {
  const date = new Date(dateInput);

  if (Number.isNaN(date.getTime())) return "—";

  const diff = Math.floor(
    (Date.now() - date.getTime()) / 1000
  );

  if (diff < 60) return "এইমাত্র";

  if (diff < 3600) {
    return `${bnNum(Math.floor(diff / 60))} মিনিট আগে`;
  }

  if (diff < 86400) {
    return `${bnNum(Math.floor(diff / 3600))} ঘণ্টা আগে`;
  }

  if (diff < 604800) {
    return `${bnNum(Math.floor(diff / 86400))} দিন আগে`;
  }

  return date.toLocaleDateString("bn-BD", {
    day: "numeric",
    month: "short",
  });
}

/* ========================= MAIN COMPONENT ========================= */

export default function DashboardPage() {
  const { t } = useLanguage();

  const [data, setData] = useState<DashboardData>(emptyData);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [academicYear, setAcademicYear] = useState<string>(
    String(new Date().getFullYear())
  );

  // Total Students
  const [totalStudents, setTotalStudents] = useState(0);
  const [studentsLoading, setStudentsLoading] = useState(true);

  // Finance Collection
  const [totalCollection, setTotalCollection] = useState(0);
  const [financeLoading, setFinanceLoading] = useState(true);

  // Today's biometric attendance
  const [todayPresent, setTodayPresent] = useState(0);
  const [attendanceLoading, setAttendanceLoading] = useState(true);

  const abortRef = useRef<AbortController | null>(null);
  const attendanceAbortRef = useRef<AbortController | null>(null);
  const financeAbortRef = useRef<AbortController | null>(null);
  const studentsAbortRef = useRef<AbortController | null>(null);

  const mountedRef = useRef(true);

  /* ---------- Cleanup ---------- */

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;

      abortRef.current?.abort();
      attendanceAbortRef.current?.abort();
      financeAbortRef.current?.abort();
      studentsAbortRef.current?.abort();
    };
  }, []);

  /* ---------- Dashboard Loader ---------- */

  const loadDashboard = useCallback(
    async (year: string, options?: { silent?: boolean }) => {
      abortRef.current?.abort();

      const controller = new AbortController();
      abortRef.current = controller;

      if (!options?.silent && mountedRef.current) {
        setRefreshing(true);
      }

      setError(null);

      try {
        const res = await fetch(
          `${API_ENDPOINT}?year=${encodeURIComponent(year)}`,
          {
            cache: "no-store",
            signal: controller.signal,
          }
        );

        const json = await res.json();

        if (!res.ok || !json.success) {
          throw new Error(
            json.message || `API Error: ${res.status}`
          );
        }

        if (!mountedRef.current) return;

        const payload = json.data ?? json;

        setData({
          stats: {
            totalStudents: Number(
              payload.stats?.totalStudents || 0
            ),
            newStudents: Number(
              payload.stats?.newStudents || 0
            ),
            todayPresent: Number(
              payload.stats?.todayPresent || 0
            ),
            todayAbsent: Number(
              payload.stats?.todayAbsent || 0
            ),
            attendancePercentage: Number(
              payload.stats?.attendancePercentage || 0
            ),
            totalCollection: Number(
              payload.stats?.totalCollection || 0
            ),
            collectionGrowth: Number(
              payload.stats?.collectionGrowth || 0
            ),
            newApplications: Number(
              payload.stats?.newApplications || 0
            ),
            pendingApplications: Number(
              payload.stats?.pendingApplications || 0
            ),
            approvedApplications: Number(
              payload.stats?.approvedApplications || 0
            ),
            unpaidApplications: Number(
              payload.stats?.unpaidApplications || 0
            ),
          },

          performance: Array.isArray(payload.performance)
            ? payload.performance.map(
              (p: { name?: string; marks?: number }) => ({
                name: String(p.name || ""),
                marks: Number(p.marks || 0),
              })
            )
            : [],

          departments: Array.isArray(payload.departments)
            ? payload.departments.map(
              (
                d: {
                  name?: string;
                  value?: number;
                  color?: string;
                },
                i: number
              ) => ({
                name: String(d.name || "—"),
                value: Number(d.value || 0),
                color:
                  d.color ||
                  DEPT_COLORS[i % DEPT_COLORS.length],
              })
            )
            : [],

          activities: Array.isArray(payload.activities)
            ? payload.activities.map(
              (a: {
                id?: string;
                type?: string;
                title?: string;
                desc?: string;
                time?: string;
                href?: string;
              }) => ({
                id: String(a.id || Math.random()),
                type: (a.type || "notice") as ActivityItem["type"],
                title: String(a.title || ""),
                desc: String(a.desc || ""),
                time: a.time ? timeAgo(a.time) : "—",
                href: a.href,
              })
            )
            : [],
        });
      } catch (err) {
        if (
          err instanceof Error &&
          err.name === "AbortError"
        ) {
          return;
        }

        if (!mountedRef.current) return;

        setError(
          err instanceof Error
            ? err.message
            : "ডেটা লোড করা যায়নি"
        );
      } finally {
        if (
          mountedRef.current &&
          abortRef.current === controller
        ) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    []
  );

  /* ---------- Total Students Loader ---------- */

  const loadTotalStudents = useCallback(async () => {
    studentsAbortRef.current?.abort();

    const controller = new AbortController();
    studentsAbortRef.current = controller;

    try {
      const res = await fetch("/api/students", {
        cache: "no-store",
        signal: controller.signal,
      });

      const json = await res.json();

      if (!res.ok || !json.success) {
        throw new Error(
          json.message || "Students data load failed"
        );
      }

      if (!mountedRef.current) return;

      const students = Array.isArray(json.data)
        ? json.data
        : [];

      // Total Students = students array length
      setTotalStudents(students.length);
    } catch (err) {
      if (
        err instanceof Error &&
        err.name === "AbortError"
      ) {
        return;
      }

      console.error("TOTAL STUDENTS ERROR:", err);
    } finally {
      if (
        mountedRef.current &&
        studentsAbortRef.current === controller
      ) {
        setStudentsLoading(false);
      }
    }
  }, []);

  /* ---------- Finance Collection Loader ---------- */

  const loadFinanceCollection = useCallback(async () => {
    financeAbortRef.current?.abort();

    const controller = new AbortController();
    financeAbortRef.current = controller;

    try {
      const res = await fetch("/api/payments", {
        cache: "no-store",
        signal: controller.signal,
      });

      const json = await res.json();

      if (!res.ok || !json.success) {
        throw new Error(
          json.message || "Finance data load failed"
        );
      }

      if (!mountedRef.current) return;

      const payments: Payment[] = Array.isArray(json.data)
        ? json.data
        : [];

      const total = payments.reduce(
        (sum, payment) =>
          sum + Number(payment.totalAmount || 0),
        0
      );

      setTotalCollection(total);
    } catch (err) {
      if (
        err instanceof Error &&
        err.name === "AbortError"
      ) {
        return;
      }

      console.error("FINANCE COLLECTION ERROR:", err);
    } finally {
      if (
        mountedRef.current &&
        financeAbortRef.current === controller
      ) {
        setFinanceLoading(false);
      }
    }
  }, []);

  /* ---------- Today's Attendance Loader ---------- */

  const loadTodayAttendance = useCallback(async () => {
    attendanceAbortRef.current?.abort();

    const controller = new AbortController();
    attendanceAbortRef.current = controller;

    try {
      const today = getTodayDhakaDate();

      const res = await fetch(
        `/api/attendance/today?date=${encodeURIComponent(today)}`,
        {
          cache: "no-store",
          signal: controller.signal,
        }
      );

      const json = await res.json();

      if (!res.ok || !json.success) {
        throw new Error(
          json.message || `Attendance API Error: ${res.status}`
        );
      }

      if (!mountedRef.current) return;

      setTodayPresent(Number(json.stats?.present || 0));
    } catch (err) {
      if (
        err instanceof Error &&
        err.name === "AbortError"
      ) {
        return;
      }

      if (mountedRef.current) {
        console.error("Today's attendance error:", err);
      }
    } finally {
      if (
        mountedRef.current &&
        attendanceAbortRef.current === controller
      ) {
        setAttendanceLoading(false);
      }
    }
  }, []);

  /* ---------- Dashboard Auto Refresh ---------- */

  useEffect(() => {
    setLoading(true);

    void loadDashboard(academicYear);
    void loadFinanceCollection();
    void loadTotalStudents();

    const interval = setInterval(() => {
      void loadDashboard(academicYear, {
        silent: true,
      });

      void loadFinanceCollection();
      void loadTotalStudents();
    }, REFRESH_INTERVAL_MS);

    return () => {
      clearInterval(interval);

      abortRef.current?.abort();
      financeAbortRef.current?.abort();
      studentsAbortRef.current?.abort();
    };
  }, [
    academicYear,
    loadDashboard,
    loadFinanceCollection,
    loadTotalStudents,
  ]);

  /* ---------- Attendance Auto Refresh ---------- */

  useEffect(() => {
    void loadTodayAttendance();

    const interval = setInterval(() => {
      void loadTodayAttendance();
    }, ATTENDANCE_REFRESH_INTERVAL_MS);

    return () => {
      clearInterval(interval);
      attendanceAbortRef.current?.abort();
    };
  }, [loadTodayAttendance]);

  /* ---------- Manual Refresh ---------- */

  const handleRefresh = useCallback(() => {
    void loadDashboard(academicYear);
    void loadTodayAttendance();
    void loadFinanceCollection();
    void loadTotalStudents();
  }, [
    academicYear,
    loadDashboard,
    loadTodayAttendance,
    loadFinanceCollection,
    loadTotalStudents,
  ]);

  /* ---------- Derived Data ---------- */

  const performanceData = useMemo(
    () => data.performance.filter((p) => p.name),
    [data.performance]
  );

  const deptData = useMemo(
    () => data.departments.filter((d) => d.value > 0),
    [data.departments]
  );

  const totalDeptStudents = useMemo(
    () => deptData.reduce((s, d) => s + d.value, 0),
    [deptData]
  );

  const yearOptions = useMemo(() => {
    const now = new Date().getFullYear();

    return [now + 1, now, now - 1, now - 2].map(String);
  }, []);

  /* ---------- Export ---------- */

  const handleDownloadReport = useCallback(async () => {
    try {
      toast.loading("রিপোর্ট তৈরি হচ্ছে...", {
        id: "dashboard-export",
      });

      const res = await fetch(
        `/api/dashboard/export?year=${encodeURIComponent(
          academicYear
        )}`,
        {
          cache: "no-store",
        }
      );

      if (!res.ok) {
        throw new Error(`Export failed: ${res.status}`);
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = `dashboard-report-${academicYear}.pdf`;

      document.body.appendChild(a);
      a.click();
      a.remove();

      URL.revokeObjectURL(url);

      toast.success("রিপোর্ট ডাউনলোড হয়েছে", {
        id: "dashboard-export",
      });
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "রিপোর্ট ডাউনলোড ব্যর্থ হয়েছে",
        {
          id: "dashboard-export",
        }
      );
    }
  }, [academicYear]);

  /* ========================= RENDER ========================= */

  return (
    <div className="space-y-8 pb-10 animate-in fade-in duration-500">
      {/* Header */}

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 tracking-tight">
            {t("nav.dashboard")}
          </h1>

          <p className="text-slate-500 mt-1 flex items-center gap-2">
            মাদ্রাসার আজকের সার্বিক পরিস্থিতি একনজরে দেখুন

            {refreshing && (
              <span className="inline-flex items-center gap-1 text-xs text-emerald-600">
                <Loader2
                  size={12}
                  className="animate-spin"
                />
                আপডেট হচ্ছে
              </span>
            )}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-2 bg-white border border-slate-200 px-4 py-2.5 rounded-2xl text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "animate-spin" : ""}
            />
          </button>

          <button
            type="button"
            onClick={handleDownloadReport}
            className="flex items-center gap-2 bg-white border border-slate-200 px-5 py-2.5 rounded-2xl text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Download
              size={18}
              className="text-primary"
            />
            রিপোর্ট ডাউনলোড
          </button>
        </div>
      </div>

      {/* Error */}

      {error && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-5 py-3 text-sm text-red-700">
          <span className="flex items-center gap-2">
            <AlertCircle size={16} />
            {error}
          </span>

          <button
            type="button"
            onClick={() => void loadDashboard(academicYear)}
            className="font-bold underline whitespace-nowrap"
          >
            আবার চেষ্টা করুন
          </button>
        </div>
      )}

      {/* Stats Grid */}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Students */}

        <StatCard
          title={t("home.stats.students")}
          value={bnNum(totalStudents)}
          icon={
            <Users
              size={24}
              className="text-blue-500"
            />
          }
          trend="মাদ্রাসার মোট শিক্ষার্থী"
          trendType="positive"
          loading={studentsLoading}
          href="/admin/students"
        />

        {/* Today's Attendance */}

        <StatCard
          title="আজকের উপস্থিত শিক্ষার্থী"
          value={`${bnNum(todayPresent)} জন`}
          icon={
            <CheckCircle
              size={24}
              className="text-emerald-500"
            />
          }
          trend="আজকের বায়োমেট্রিক উপস্থিতি"
          trendType="positive"
          loading={attendanceLoading}
          href="/admin/attendance"
        />

        {/* Total Collection */}

        <StatCard
          title="মোট সংগ্রহ"
          value={bnMoney(totalCollection)}
          icon={
            <Wallet
              size={24}
              className="text-orange-500"
            />
          }
          trend="সকল পেমেন্টের মোট আদায়"
          trendType="positive"
          loading={financeLoading}
          href="/admin/finance"
        />

        {/* New Applications */}

        <StatCard
          title="নতুন আবেদন"
          value={bnNum(data.stats.newApplications)}
          icon={
            <GraduationCap
              size={24}
              className="text-purple-500"
            />
          }
          trend={`${bnNum(
            data.stats.pendingApplications
          )} পেন্ডিং`}
          trendType={
            data.stats.pendingApplications > 0
              ? "negative"
              : "positive"
          }
          loading={loading}
          href="/admin/admissions"
        />
      </div>

      {/* Admissions Summary */}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <MiniCard
          label="মোট আবেদন"
          value={bnNum(data.stats.newApplications)}
          icon={GraduationCap}
          tone="bg-indigo-50 text-indigo-600"
          loading={loading}
        />

        <MiniCard
          label="পেন্ডিং"
          value={bnNum(data.stats.pendingApplications)}
          icon={Clock}
          tone="bg-amber-50 text-amber-600"
          loading={loading}
        />

        <MiniCard
          label="অনুমোদিত"
          value={bnNum(data.stats.approvedApplications)}
          icon={CheckCircle}
          tone="bg-emerald-50 text-emerald-600"
          loading={loading}
        />

        <MiniCard
          label="Unpaid"
          value={bnNum(data.stats.unpaidApplications)}
          icon={CreditCard}
          tone="bg-red-50 text-red-600"
          loading={loading}
        />
      </div>

      {/* Charts */}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Academic Performance */}

        <div className="lg:col-span-2 bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <TrendingUp
                size={20}
                className="text-emerald-500"
              />
              একাডেমিক ইমপ্রুভমেন্ট
            </h2>

            <select
              value={academicYear}
              onChange={(e) =>
                setAcademicYear(e.target.value)
              }
              className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 outline-none font-medium text-slate-600"
            >
              {yearOptions.map((y) => (
                <option key={y} value={y}>
                  {bnNum(Number(y))} শিক্ষাবর্ষ
                </option>
              ))}
            </select>
          </div>

          <div className="h-[320px] w-full">
            {loading ? (
              <div className="flex h-full items-center justify-center">
                <Loader2
                  size={28}
                  className="animate-spin text-slate-300"
                />
              </div>
            ) : performanceData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">
                কোনো ডেটা পাওয়া যায়নি
              </div>
            ) : (
              <ResponsiveContainer
                width="100%"
                height="100%"
              >
                <AreaChart data={performanceData}>
                  <defs>
                    <linearGradient
                      id="colorMarks"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="5%"
                        stopColor="#10b981"
                        stopOpacity={0.15}
                      />
                      <stop
                        offset="95%"
                        stopColor="#10b981"
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#f1f5f9"
                  />

                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{
                      fill: "#94a3b8",
                      fontSize: 12,
                    }}
                    dy={10}
                  />

                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{
                      fill: "#94a3b8",
                      fontSize: 12,
                    }}
                    domain={[0, 100]}
                  />
                  <Tooltip
                    formatter={(value) => [
                      `${bnNum(Number(value ?? 0))} জন`,
                      "",
                    ]}
                  />
                  <Area
                    type="monotone"
                    dataKey="marks"
                    stroke="#10b981"
                    strokeWidth={3}
                    fill="url(#colorMarks)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Department Distribution */}

        <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100">
          <h2 className="text-lg font-bold text-slate-800 mb-6">
            বিভাগীয় বণ্টন
          </h2>

          <div className="h-[250px]">
            {loading ? (
              <div className="flex h-full items-center justify-center">
                <Loader2
                  size={28}
                  className="animate-spin text-slate-300"
                />
              </div>
            ) : deptData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">
                কোনো বিভাগ পাওয়া যায়নি
              </div>
            ) : (
              <ResponsiveContainer
                width="100%"
                height="100%"
              >
                <PieChart>
                  <Pie
                    data={deptData}
                    innerRadius={70}
                    outerRadius={90}
                    paddingAngle={8}
                    dataKey="value"
                    nameKey="name"
                  >
                    {deptData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={entry.color}
                        stroke="none"
                      />
                    ))}
                  </Pie>

                  <Tooltip
                    formatter={(value) => [
                      `${bnNum(Number(value ?? 0))} জন`,
                      "",
                    ]}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="mt-6 space-y-3">
            {deptData.map((dept) => (
              <div
                key={dept.name}
                className="flex justify-between items-center p-2 rounded-xl hover:bg-slate-50 transition-colors"
              >
                <span className="flex items-center gap-3 text-sm font-medium text-slate-600">
                  <span
                    className="w-3 h-3 rounded-full"
                    style={{
                      backgroundColor: dept.color,
                    }}
                  />
                  {dept.name}
                </span>

                <span className="font-bold text-slate-800">
                  {bnNum(dept.value)} জন

                  {totalDeptStudents > 0 && (
                    <span className="ml-1 text-xs text-slate-400 font-normal">
                      (
                      {Math.round(
                        (dept.value / totalDeptStudents) * 100
                      )}
                      %)
                    </span>
                  )}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Activity + Quick Actions */}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Activities */}

        <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100">
          <h2 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
            <Megaphone
              size={20}
              className="text-primary"
            />
            সাম্প্রতিক কার্যক্রম
          </h2>

          <div className="space-y-2">
            {loading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className="flex items-center gap-4 p-4 animate-pulse"
                >
                  <div className="h-12 w-12 rounded-xl bg-slate-100" />

                  <div className="flex-1 space-y-2">
                    <div className="h-3 w-1/2 rounded bg-slate-100" />
                    <div className="h-3 w-3/4 rounded bg-slate-100" />
                  </div>
                </div>
              ))
            ) : data.activities.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-400">
                কোনো সাম্প্রতিক কার্যক্রম নেই
              </p>
            ) : (
              data.activities.map((item) => (
                <ActivityRow
                  key={item.id}
                  item={item}
                />
              ))
            )}
          </div>
        </div>

        {/* Quick Actions */}

        <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100">
          <h2 className="text-lg font-bold text-slate-800 mb-6">
            কুইক অ্যাকশন
          </h2>

          <div className="grid grid-cols-2 gap-4">
            <QuickActionBtn
              icon={<Users className="text-blue-500" />}
              label="উপস্থিতি নিন"
              href="/admin/attendance"
            />

            <QuickActionBtn
              icon={<Wallet className="text-orange-500" />}
              label="ফি সংগ্রহ"
              href="/admin/finance"
            />

            <QuickActionBtn
              icon={
                <GraduationCap className="text-purple-500" />
              }
              label="ভর্তি আবেদন"
              href="/admin/admissions"
            />

            <QuickActionBtn
              icon={
                <Megaphone className="text-emerald-500" />
              }
              label="নোটিশ"
              href="/admin/notices"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ========================= SUB COMPONENTS ========================= */

function StatCard({
  title,
  value,
  icon,
  trend,
  trendType = "positive",
  loading,
  href,
}: {
  title: string;
  value: string;
  icon: React.ReactNode;
  trend: string;
  trendType?: "positive" | "negative" | "neutral";
  loading?: boolean;
  href?: string;
}) {
  const trendColor =
    trendType === "positive"
      ? "text-emerald-500"
      : trendType === "negative"
        ? "text-rose-500"
        : "text-slate-400";

  const content = (
    <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100 hover:shadow-md transition-all group overflow-hidden cursor-pointer">
      <div className="p-3 bg-slate-50 w-fit rounded-2xl group-hover:scale-110 transition-transform">
        {icon}
      </div>

      <div className="mt-5">
        <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
          {title}
        </h2>

        {loading ? (
          <div className="mt-2 h-9 w-24 animate-pulse rounded bg-slate-100" />
        ) : (
          <p className="text-3xl font-black text-slate-800 mt-1">
            {value}
          </p>
        )}

        <p
          className={`text-[11px] font-bold mt-2 flex items-center gap-1 ${trendColor}`}
        >
          {trend}
        </p>
      </div>
    </div>
  );

  return href ? (
    <Link href={href}>{content}</Link>
  ) : (
    content
  );
}

function MiniCard({
  label,
  value,
  icon: Icon,
  tone,
  loading,
}: {
  label: string;
  value: string;
  icon: React.ElementType;
  tone: string;
  loading?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[11px] font-medium text-slate-500">
            {label}
          </p>

          {loading ? (
            <div className="mt-2 h-6 w-14 animate-pulse rounded bg-slate-100" />
          ) : (
            <p className="mt-1 truncate text-lg font-bold text-slate-900">
              {value}
            </p>
          )}
        </div>

        <div className={`rounded-xl p-2 ${tone}`}>
          <Icon size={16} />
        </div>
      </div>
    </div>
  );
}

function ActivityRow({ item }: { item: ActivityItem }) {
  const content = (
    <div className="flex items-center gap-4 p-4 hover:bg-slate-50 rounded-2xl transition-all cursor-pointer border border-transparent hover:border-slate-100">
      <div className="text-2xl bg-white shadow-sm w-12 h-12 flex items-center justify-center rounded-xl">
        {ACTIVITY_ICONS[item.type] || "•"}
      </div>

      <div className="flex-1 min-w-0">
        <h4 className="font-bold text-slate-800 text-sm leading-none truncate">
          {item.title}
        </h4>

        <p className="text-xs text-slate-500 mt-1 truncate">
          {item.desc}
        </p>
      </div>

      <span className="text-[10px] text-slate-400 font-medium whitespace-nowrap">
        {item.time}
      </span>
    </div>
  );

  return item.href ? (
    <Link href={item.href}>{content}</Link>
  ) : (
    content
  );
}

function QuickActionBtn({
  icon,
  label,
  href,
}: {
  icon: React.ReactNode;
  label: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="block p-5 bg-slate-50 hover:bg-primary hover:text-white rounded-[1.5rem] transition-all text-left group border border-slate-100"
    >
      <div className="bg-white w-10 h-10 rounded-xl flex items-center justify-center shadow-sm mb-4 group-hover:scale-110 transition-transform">
        {icon}
      </div>

      <span className="font-bold text-sm block">
        {label}
      </span>
    </Link>
  );
}
