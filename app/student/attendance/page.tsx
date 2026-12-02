
"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  CalendarCheck, CalendarDays, CheckCircle2, Clock, Fingerprint,
  Loader2, RefreshCw, UserRound, ScanFace, CreditCard, Activity,
  ChevronLeft, ChevronRight, TrendingUp, XCircle,
  ClipboardList, CalendarOff, GraduationCap, Eye,
} from "lucide-react";

/* ================= TYPES ================= */

interface Student {
  studentId: string;
  studentNameEn: string;
  studentNameBn?: string;
  studentPhoto?: string;
  admissionClass?: string;
  department?: string;
  rollNo?: string;
  section?: string;
  joinedDate?: string;
}

type AttendanceStatus = "Present" | "Late" | "Absent" | "Holiday";

interface AttendanceDay {
  date: string;
  firstPunch?: string;
  lastPunch?: string;
  status: AttendanceStatus;
  holidayTitle?: string;
  verifyTypes: string[];
  punches: number;
}

interface Summary {
  totalPunches: number;
  totalDays: number;
  presentDays: number;
  lateDays: number;
  absentDays: number;
  workingDays: number;
  attendanceRate: number;
}

interface MonthlySummary {
  month: number;
  monthName: string;
  presentDays: number;
  lateDays: number;
  absentDays: number;
  workingDays: number;
  attendanceRate: number;
}

interface YearlySummary {
  year: number;
  presentDays: number;
  lateDays: number;
  absentDays: number;
  workingDays: number;
  attendanceRate: number;
}

const EMPTY_SUMMARY: Summary = {
  totalPunches: 0,
  totalDays: 0,
  presentDays: 0,
  lateDays: 0,
  absentDays: 0,
  workingDays: 0,
  attendanceRate: 0,
};

const EMPTY_YEARLY: YearlySummary = {
  year: new Date().getFullYear(),
  presentDays: 0,
  lateDays: 0,
  absentDays: 0,
  workingDays: 0,
  attendanceRate: 0,
};

const COLORS: Record<string, string> = {
  Present: "border-emerald-200 bg-emerald-50 text-emerald-800",
  Late: "border-amber-200 bg-amber-50 text-amber-800",
  Absent: "border-red-200 bg-red-50 text-red-800",
  Holiday: "border-slate-200 bg-slate-100 text-slate-600",
  "Not Enrolled": "border-slate-100 bg-slate-50 text-slate-300",
  Upcoming: "border-slate-100 bg-white text-slate-400",
};

const STATUS_STYLES: Record<string, string> = {
  Present: "border-emerald-200 bg-emerald-50 text-emerald-700",
  Late: "border-amber-200 bg-amber-50 text-amber-700",
  Absent: "border-red-200 bg-red-50 text-red-700",
  Holiday: "border-slate-200 bg-slate-100 text-slate-600",
};

const MONTHS = Array.from({ length: 12 }, (_, i) =>
  new Date(Date.UTC(2026, i, 1)).toLocaleString("en-US", {
    month: "long",
    timeZone: "UTC",
  })
);

/* ================= DATE HELPERS ================= */

const bdDate = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
    ...options,
  }).format(new Date());

const getBDParts = () => ({
  year: Number(bdDate({ year: "numeric" })),
  month: Number(bdDate({ month: "2-digit" })),
});

const getDaysInMonth = (year: number, month: number) =>
  new Date(Date.UTC(year, month, 0)).getUTCDate();

const formatDate = (date: string) => {
  if (!date) return "—";

  const [y, m, d] = date.split("-").map(Number);

  return new Date(Date.UTC(y, m - 1, d, 12)).toLocaleDateString(
    "en-GB",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    }
  );
};

const formatTime = (value?: string) => {
  if (!value) return "—";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
        timeZone: "Asia/Dhaka",
      });
};

const getWeekday = (date: string) =>
  new Date(`${date}T12:00:00+06:00`).getDay();

const getMonthName = (month: number) => MONTHS[month - 1];

/* ================= REUSABLE COMPONENTS ================= */

function VerifyIcon({ type }: { type: string }) {
  const value = type?.toLowerCase();

  if (["fingerprint", "fp"].includes(value))
    return <Fingerprint size={14} />;

  if (value === "face") return <ScanFace size={14} />;

  if (value === "card") return <CreditCard size={14} />;

  return <Activity size={14} />;
}

function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex rounded-full border px-3 py-1 text-xs font-bold ${
        STATUS_STYLES[status] ||
        "border-slate-200 bg-white text-slate-500"
      }`}
    >
      {status}
    </span>
  );
}

function StatCard({
  icon,
  title,
  value,
  color,
}: {
  icon: React.ReactNode;
  title: string;
  value: number | string;
  color: string;
}) {
  const styles: Record<string, string[]> = {
    emerald: ["bg-emerald-50 text-emerald-600", "text-emerald-700"],
    amber: ["bg-amber-50 text-amber-600", "text-amber-700"],
    red: ["bg-red-50 text-red-600", "text-red-700"],
    blue: ["bg-blue-50 text-blue-600", "text-blue-700"],
  };

  const style = styles[color] || styles.blue;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div
        className={`flex h-11 w-11 items-center justify-center rounded-xl ${style[0]}`}
      >
        {icon}
      </div>

      <p className="mt-4 text-xs font-semibold text-slate-500 sm:text-sm">
        {title}
      </p>

      <h3 className={`mt-1 text-2xl font-black sm:text-3xl ${style[1]}`}>
        {value}
      </h3>
    </div>
  );
}

function SmallStat({
  title,
  value,
  color,
}: {
  title: string;
  value: number;
  color: string;
}) {
  const styles: Record<string, string> = {
    emerald: "bg-emerald-50 text-emerald-700",
    amber: "bg-amber-50 text-amber-700",
    red: "bg-red-50 text-red-700",
    blue: "bg-blue-50 text-blue-700",
    purple: "bg-purple-50 text-purple-700",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <p className="text-xs font-medium text-slate-500">{title}</p>

      <h3 className={`mt-2 text-2xl font-black ${styles[color] || styles.blue}`}>
        {value}
      </h3>
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className={`h-2.5 w-2.5 rounded-full ${color}`} />
      <span className="text-xs font-medium text-slate-500">{label}</span>
    </div>
  );
}

function DetailBox({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
      <div className="flex items-center gap-2 text-emerald-600">
        {icon}
        <span className="text-xs font-semibold text-slate-500">{label}</span>
      </div>

      <p className="mt-2 text-lg font-black text-slate-800">{value}</p>
    </div>
  );
}

/* ================= MAIN PAGE ================= */

export default function AttendancePage() {
  const current = useMemo(() => getBDParts(), []);

  const [student, setStudent] = useState<Student | null>(null);
  const [summary, setSummary] = useState<Summary>(EMPTY_SUMMARY);
  const [yearly, setYearly] = useState<YearlySummary>(EMPTY_YEARLY);
  const [monthlySummary, setMonthlySummary] = useState<MonthlySummary[]>([]);
  const [records, setRecords] = useState<AttendanceDay[]>([]);

  const [month, setMonth] = useState(current.month);
  const [year, setYear] = useState(current.year);

  const [selectedDate, setSelectedDate] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  /* ================= FETCH ================= */

  const fetchAttendance = useCallback(async (refresh = false) => {
    try {
      if (refresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await fetch(
        `/api/attendance/my?year=${year}&month=${month}`,
        { cache: "no-store" }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message ||
            (response.status === 400 || response.status === 401
              ? "Your account is not linked to a student profile. Please contact the administrator."
              : "Attendance load failed")
        );
      }

      setStudent(result.student || null);
      setSummary({ ...EMPTY_SUMMARY, ...result.summary });
      setYearly({ ...EMPTY_YEARLY, ...result.yearly });
      setMonthlySummary(result.monthlySummary || []);
      setRecords(result.calendar || result.data || []);
      setSelectedDate("");
    } catch (err) {
      console.error("Attendance error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Attendance load failed"
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [year, month]);

  useEffect(() => {
    fetchAttendance();
  }, [fetchAttendance]);

  /* ================= CALENDAR ================= */

  const calendarData = useMemo(() => {
    const total = getDaysInMonth(year, month);

    const firstDate =
      `${year}-${String(month).padStart(2, "0")}-01`;

    const recordMap = new Map(records.map(r => [r.date, r]));

    const today = bdDate({
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
const cells = Array.from(
  { length: getWeekday(firstDate) },
  () => ({
    day: 0,
    date: "",
    record: undefined as AttendanceDay | undefined,
    status: "Empty",
  })
);

for (let day = 1; day <= total; day++) {
  const date =
    `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

  const record = recordMap.get(date);

  let status = record?.status || "Upcoming";

  if (student?.joinedDate && date < student.joinedDate) {
    status = "Not Enrolled";
  } else if (date > today) {
    status = "Upcoming";
  }

  cells.push({ day, date, record, status });
}

return cells;
  }, [records, year, month, student]);

  const selectedRecord = useMemo(
    () => records.find(r => r.date === selectedDate),
    [records, selectedDate]
  );

  const selectedMonthSummary = monthlySummary.find(
    item => item.month === month
  );

  /* ================= MONTH NAVIGATION ================= */

  const changeMonth = (direction: number) => {
    const date = new Date(year, month - 1 + direction, 1);

    setYear(date.getFullYear());
    setMonth(date.getMonth() + 1);
  };

  /* ================= LOADING ================= */

  if (loading) {
    return (
      <div className="flex min-h-[450px] flex-col items-center justify-center gap-3">
        <Loader2 size={38} className="animate-spin text-emerald-600" />

        <p className="text-sm font-medium text-slate-500">
          Loading attendance records...
        </p>
      </div>
    );
  }

  /* ================= ERROR ================= */

  if (error && !student) {
    return (
      <div className="mx-auto max-w-xl p-6">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
          <XCircle size={40} className="mx-auto text-red-500" />

          <h2 className="mt-3 font-bold text-red-800">
            Attendance Unavailable
          </h2>

          <p className="mt-2 text-sm text-red-600">{error}</p>

          <button
            onClick={() => fetchAttendance()}
            className="mt-5 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-red-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  /* ================= PAGE ================= */

  return (
    <div className="min-h-screen space-y-6 bg-slate-50/70 p-4 sm:p-6 lg:p-8">

      {/* HEADER */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
            <CalendarCheck size={28} />
          </div>

          <div>
            <h1 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
              My Attendance
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              আপনার সম্পূর্ণ উপস্থিতির বিবরণ
            </p>
          </div>
        </div>

        <button
          onClick={() => fetchAttendance(true)}
          disabled={refreshing}
          className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {error && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}

          <button
            onClick={() => fetchAttendance(true)}
            className="shrink-0 font-bold underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* STUDENT PROFILE */}

      {student && (
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-800 via-emerald-700 to-teal-600 p-5 text-white shadow-lg sm:p-7">
          <div className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-white/10" />

          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl border-2 border-white/30 bg-white/10">
              {student.studentPhoto ? (
                <img
                  src={student.studentPhoto}
                  alt={student.studentNameEn}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center">
                  <UserRound size={42} />
                </div>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <h2 className="text-xl font-black sm:text-2xl">
                {student.studentNameEn}
              </h2>

              {student.studentNameBn && (
                <p className="mt-1 text-sm text-white/80">
                  {student.studentNameBn}
                </p>
              )}

              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-white/90">
                <span>
                  ID: <strong>{student.studentId}</strong>
                </span>

                <span>
                  Class: <strong>{student.admissionClass || "—"}</strong>
                </span>

                <span>
                  Roll: <strong>{student.rollNo || "—"}</strong>
                </span>

                <span>
                  Department: <strong>{student.department || "—"}</strong>
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-white/20 bg-white/10 p-4 sm:min-w-[150px]">
              <p className="text-xs font-medium text-white/70">
                Attendance Rate
              </p>

              <h3 className="mt-1 text-3xl font-black">
                {yearly.attendanceRate}%
              </h3>

              <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/20">
                <div
                  className="h-full rounded-full bg-white"
                  style={{
                    width: `${Math.min(yearly.attendanceRate, 100)}%`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* YEAR / MONTH FILTER */}

      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <CalendarDays size={21} />
          </div>

          <div>
            <h3 className="font-bold text-slate-900">
              Attendance Report
            </h3>

            <p className="text-xs text-slate-500">
              Select a year and month to view records
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={year}
            onChange={e => setYear(Number(e.target.value))}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 outline-none focus:border-emerald-500"
          >
            {Array.from(
              { length: 31 },
              (_, i) => current.year - 15 + i
            ).map(y => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>

          <select
            value={month}
            onChange={e => setMonth(Number(e.target.value))}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 outline-none focus:border-emerald-500"
          >
            {MONTHS.map((m, i) => (
              <option key={i} value={i + 1}>
                {m}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* MONTHLY SUMMARY - MOVED TO TOP */}

      <section className="space-y-4">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-black text-slate-900">
              {getMonthName(month)} {year} - Monthly Summary
            </h2>

            <p className="text-sm text-slate-500">
              এই মাসের উপস্থিতির সংক্ষিপ্ত বিবরণ
            </p>
          </div>

          <div className="rounded-xl bg-emerald-50 px-4 py-2 text-sm font-bold text-emerald-700">
            Attendance Rate: {selectedMonthSummary?.attendanceRate ?? 0}%
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
          <SmallStat
            title="Present Days"
            value={selectedMonthSummary?.presentDays ?? 0}
            color="emerald"
          />

          <SmallStat
            title="Late Days"
            value={selectedMonthSummary?.lateDays ?? 0}
            color="amber"
          />

          <SmallStat
            title="Absent Days"
            value={selectedMonthSummary?.absentDays ?? 0}
            color="red"
          />

          <SmallStat
            title="Working Days"
            value={selectedMonthSummary?.workingDays ?? 0}
            color="blue"
          />

          <SmallStat
            title="First Punches"
            value={records.reduce((sum, r) => sum + (r.punches > 0 ? 1 : 0), 0)}
            color="purple"
          />
        </div>
      </section>

      {/* MONTHLY REPORT */}

      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 p-5 sm:p-6">
          <div>
            <h2 className="text-lg font-black text-slate-900">
              Monthly Report
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {year} সালের মাসভিত্তিক উপস্থিতি
            </p>
          </div>

          <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
            <ClipboardList size={22} />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                {["Month", "Present", "Late", "Absent", "Working Days", "Rate"].map(x => (
                  <th key={x} className="px-5 py-4">{x}</th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {monthlySummary.map(item => (
                <tr
                  key={item.month}
                  onClick={() => setMonth(item.month)}
                  className={`cursor-pointer transition hover:bg-emerald-50/50 ${
                    item.month === month ? "bg-emerald-50/60" : ""
                  }`}
                >
                  <td className="px-5 py-4 font-bold text-slate-800">
                    {item.monthName}
                  </td>

                  <td className="px-5 py-4 font-semibold text-emerald-700">
                    {item.presentDays}
                  </td>

                  <td className="px-5 py-4 font-semibold text-amber-700">
                    {item.lateDays}
                  </td>

                  <td className="px-5 py-4 font-semibold text-red-600">
                    {item.absentDays}
                  </td>

                  <td className="px-5 py-4 text-slate-600">
                    {item.workingDays}
                  </td>

                  <td className="px-5 py-4 font-bold text-slate-800">
                    {item.attendanceRate}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* YEARLY SUMMARY */}

      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-black text-slate-900">
            Yearly Summary
          </h2>

          <p className="text-sm text-slate-500">
            {year} সালের সম্পূর্ণ উপস্থিতির হিসাব
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard
            icon={<CheckCircle2 size={22} />}
            title="Present Days"
            value={yearly.presentDays}
            color="emerald"
          />

          <StatCard
            icon={<Clock size={22} />}
            title="Late Days"
            value={yearly.lateDays}
            color="amber"
          />

          <StatCard
            icon={<XCircle size={22} />}
            title="Absent Days"
            value={yearly.absentDays}
            color="red"
          />

          <StatCard
            icon={<TrendingUp size={22} />}
            title="Attendance Rate"
            value={`${yearly.attendanceRate}%`}
            color="blue"
          />
        </div>
      </section>

      {/* CALENDAR */}

      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <CalendarDays size={23} />
            </div>

            <div>
              <h2 className="text-lg font-black text-slate-900">
                Attendance Calendar
              </h2>

              <p className="text-sm text-slate-500">
                Click a date to see attendance details
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => changeMonth(-1)}
              className="rounded-lg border border-slate-200 p-2 hover:bg-slate-100"
            >
              <ChevronLeft size={19} />
            </button>

            <span className="min-w-[130px] text-center text-sm font-bold text-slate-800">
              {getMonthName(month)} {year}
            </span>

            <button
              onClick={() => changeMonth(1)}
              disabled={
                year > current.year ||
                (year === current.year && month >= current.month)
              }
              className="rounded-lg border border-slate-200 p-2 hover:bg-slate-100 disabled:opacity-30"
            >
              <ChevronRight size={19} />
            </button>
          </div>
        </div>

        <div className="p-3 sm:p-6">
          <div className="mb-5 flex flex-wrap gap-x-4 gap-y-2">
            <Legend color="bg-emerald-500" label="Present" />
            <Legend color="bg-amber-400" label="Late" />
            <Legend color="bg-red-500" label="Absent" />
            <Legend color="bg-slate-400" label="Holiday" />
            <Legend color="bg-slate-200" label="Upcoming" />
          </div>

          <div className="mb-2 grid grid-cols-7 gap-1 sm:gap-2">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(day => (
              <div
                key={day}
                className={`py-2 text-center text-xs font-bold ${
                  day === "Fri" ? "text-slate-400" : "text-slate-500"
                }`}
              >
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1 sm:gap-2">
            {calendarData.map((cell, index) => {
              if (!cell.day) {
                return (
                  <div
                    key={`empty-${index}`}
                    className="aspect-square"
                  />
                );
              }

              const canSelect = [
                "Present",
                "Late",
                "Absent",
                "Holiday",
              ].includes(cell.status);

              const selected = selectedDate === cell.date;

              return (
                <button
                  key={cell.date}
                  disabled={!canSelect}
                  onClick={() =>
                    setSelectedDate(selected ? "" : cell.date)
                  }
                  className={`relative flex aspect-square flex-col items-center justify-center rounded-xl border text-center transition sm:rounded-2xl ${
                    COLORS[cell.status] || COLORS.Upcoming
                  } ${
                    selected
                      ? "ring-2 ring-emerald-600 ring-offset-2"
                      : ""
                  } ${
                    canSelect
                      ? "cursor-pointer hover:-translate-y-0.5 hover:shadow-sm"
                      : "cursor-default"
                  }`}
                >
                  <span className="text-sm font-black sm:text-base">
                    {cell.day}
                  </span>

                  <span className="mt-1 hidden text-[9px] font-bold sm:block">
                    {cell.status === "Not Enrolled" ||
                    cell.status === "Upcoming"
                      ? "—"
                      : cell.status.toUpperCase()}
                  </span>

                  {canSelect && (
                    <span
                      className={`absolute right-1 top-1 h-1.5 w-1.5 rounded-full sm:h-2 sm:w-2 ${
                        cell.status === "Present"
                          ? "bg-emerald-500"
                          : cell.status === "Late"
                          ? "bg-amber-500"
                          : cell.status === "Absent"
                          ? "bg-red-500"
                          : "bg-slate-400"
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="mt-5 flex items-center gap-2 rounded-xl bg-slate-50 p-3 text-xs text-slate-500">
            <CalendarOff size={15} />
            Friday is treated as the weekly holiday.
          </div>
        </div>
      </section>

      {/* SELECTED DATE DETAILS */}

      {selectedDate && (
        <section className="overflow-hidden rounded-2xl border border-emerald-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 p-5">
            <div>
              <h3 className="font-black text-slate-900">
                Daily Attendance Details
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                {formatDate(selectedDate)}
              </p>
            </div>

            <button
              onClick={() => setSelectedDate("")}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            >
              <XCircle size={20} />
            </button>
          </div>

          {selectedRecord && (
            <div className="space-y-4 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-sm font-medium text-slate-500">
                  Attendance Status
                </span>

                <StatusBadge status={selectedRecord.status} />
              </div>

              {selectedRecord.status === "Holiday" ? (
                <p className="rounded-xl bg-slate-50 p-3 text-sm text-slate-600">
                  {selectedRecord.holidayTitle || "Holiday"}
                </p>
              ) : selectedRecord.status === "Absent" ? (
                <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
                  এই কার্যদিবসে কোনো biometric punch পাওয়া যায়নি।
                </p>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    <DetailBox
                      label="First Punch"
                      value={formatTime(selectedRecord.firstPunch)}
                      icon={<Clock size={18} />}
                    />

                    <DetailBox
                      label="Attendance Status"
                      value={selectedRecord.status}
                      icon={<CheckCircle2 size={18} />}
                    />

                    <DetailBox
                      label="Counted Punches"
                      value="1"
                      icon={<Fingerprint size={18} />}
                    />
                  </div>

                  <div>
                    <p className="mb-2 text-sm font-bold text-slate-700">
                      Verification Method
                    </p>

                    <div className="flex flex-wrap gap-2">
                      {selectedRecord.verifyTypes.map(type => (
                        <span
                          key={type}
                          className="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700"
                        >
                          <VerifyIcon type={type} />
                          {type}
                        </span>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </section>
      )}

      {/* HISTORY TABLE */}

      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:p-6">
          <div>
            <h2 className="text-lg font-black text-slate-900">
              Daily Attendance History
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {getMonthName(month)} {year} এর প্রতিদিনের রেকর্ড
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600">
            <Activity size={15} />
            {records.length} Days
          </div>
        </div>

        {records.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <CalendarCheck
              size={45}
              className="mx-auto text-slate-300"
            />

            <h3 className="mt-4 font-bold text-slate-700">
              No Attendance Records
            </h3>

            <p className="mt-1 text-sm text-slate-400">
              এই মাসে কোনো Attendance Record পাওয়া যায়নি।
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  {[
                    "Date",
                    "First Punch",
                    "Method",
                    "Counted Punches",
                    "Status",
                    "Details",
                  ].map(x => (
                    <th key={x} className="px-5 py-4">
                      {x}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {records.map(record => (
                  <tr
                    key={record.date}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-800">
                        {formatDate(record.date)}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        {new Date(
                          `${record.date}T12:00:00+06:00`
                        ).toLocaleDateString("en-US", {
                          weekday: "long",
                          timeZone: "Asia/Dhaka",
                        })}
                      </p>
                    </td>

                    <td className="px-5 py-4 font-mono text-sm text-slate-600">
                      {formatTime(record.firstPunch)}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex flex-wrap gap-1">
                        {record.verifyTypes.map(type => (
                          <span
                            key={type}
                            title={type}
                            className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600"
                          >
                            <VerifyIcon type={type} />
                            <span className="hidden sm:inline">
                              {type}
                            </span>
                          </span>
                        ))}
                      </div>
                    </td>

                    <td className="px-5 py-4 text-sm font-bold text-slate-700">
                      {record.punches > 0 ? 1 : 0}
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge status={record.status} />
                    </td>

                    <td className="px-5 py-4">
                      <button
                        onClick={() => setSelectedDate(record.date)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700"
                      >
                        <Eye size={14} />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex flex-col justify-between gap-2 border-t border-slate-100 bg-slate-50/50 px-5 py-4 sm:flex-row sm:items-center">
          <p className="text-xs text-slate-500">
            Showing {records.length} days
          </p>

          <p className="flex items-center gap-2 text-xs text-slate-500">
            <Fingerprint size={14} />
            Powered by ZKTeco Biometric Device
          </p>
        </div>
      </section>

      {/* FOOTER */}

      <div className="flex items-start gap-3 rounded-2xl border border-blue-100 bg-blue-50 p-4">
        <GraduationCap
          size={21}
          className="mt-0.5 shrink-0 text-blue-600"
        />

        <div>
          <h3 className="text-sm font-bold text-blue-900">
            Attendance Information
          </h3>

          <p className="mt-1 text-xs leading-6 text-blue-800">
            Friday is considered the weekly holiday. Special holidays are
            excluded when they are added by the administration. Only the
            first biometric punch of each day is counted as attendance.
          </p>
        </div>
      </div>
    </div>
  );
}
