"use client";

import React, { useEffect, useState } from "react";
import {
  FileText,
  Eye,
  Award,
  CheckCircle2,
  XCircle,
  TrendingUp,
  Loader2,
  User,
  IdCard,
} from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";

interface SubjectMark {
  subjectName: string;
  fullMarks: number;
  obtainedMarks: number;
  grade?: string;
}

interface ResultData {
  _id: string;
  studentId: string;
  studentNameEn: string;
  studentNameBn: string;
  fatherName: string;
  motherName: string;
  studentPhoto?: string;
  examName: string;
  examYear: string;
  admissionClass: string;
  section?: string;
  rollNo?: string;
  subjects: SubjectMark[];
  totalMarks: number;
  obtainedTotal: number;
  percentage: number;
  grade: string;
  status: "pass" | "fail";
  createdAt?: string;
}

function formatDate(date?: string) {
  if (!date) return "-";
  return new Date(date).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function StudentResultsPage() {
  const [results, setResults] = useState<ResultData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResults = async () => {
      try {
        setLoading(true);

        const res = await fetch("/api/student/results", {
          cache: "no-store",
        });

        const data = await res.json();

        if (!res.ok || !data.success) {
          throw new Error(data.error || "Failed to fetch");
        }

        setResults(data.data || []);
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Failed to fetch"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, []);

  /* ---------- Stats ---------- */
  const stats = {
    total: results.length,
    passed: results.filter((r) => r.status === "pass").length,
    bestGrade:
      results.length > 0
        ? results.reduce((best, r) => {
            const order = ["F", "D", "C", "B", "A-", "A", "A+"];
            return order.indexOf(r.grade) > order.indexOf(best)
              ? r.grade
              : best;
          }, "F")
        : "-",
  };

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
          <FileText size={28} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Results</h1>
          <p className="text-sm text-slate-500">
            আপনার সব পরীক্ষার ফলাফল
          </p>
        </div>
      </div>

      {/* Stats */}
      {!loading && results.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard
            title="Total Exams"
            value={stats.total}
            icon={<Award size={20} />}
            color="emerald"
          />
          <StatCard
            title="Passed"
            value={stats.passed}
            icon={<CheckCircle2 size={20} />}
            color="blue"
          />
          <StatCard
            title="Best Grade"
            value={stats.bestGrade}
            icon={<TrendingUp size={20} />}
            color="amber"
          />
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white p-12">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
        </div>
      ) : results.length === 0 ? (
        /* Empty */
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <FileText size={40} className="mx-auto text-slate-300" />
          <p className="mt-3 font-medium text-slate-700">
            কোনো result নেই
          </p>
          <p className="mt-1 text-sm text-slate-400">
            এখনো কোনো পরীক্ষার ফলাফল publish করা হয়নি
          </p>
        </div>
      ) : (
        /* Results List */
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {results.map((r) => (
            <div
              key={r._id}
              className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
            >
              {/* ===== STUDENT HEADER ===== */}
              <div className="flex items-center gap-3 border-b border-slate-100 bg-slate-50 p-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white ring-2 ring-emerald-100">
                  {r.studentPhoto ? (
                    <img
                      src={r.studentPhoto}
                      alt={r.studentNameEn}
                      className="h-full w-full object-cover"
                      crossOrigin="anonymous"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <User size={20} className="text-slate-300" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-slate-900">
                    {r.studentNameEn}
                  </p>
                  <p className="truncate text-[11px] text-slate-500">
                    {r.studentNameBn}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1 truncate text-[10px] text-slate-400">
                    <IdCard size={9} />
                    {r.studentId}
                  </p>
                </div>

                <span
                  className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    r.status === "pass"
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {r.status === "pass" ? (
                    <CheckCircle2 size={9} />
                  ) : (
                    <XCircle size={9} />
                  )}
                  {r.status === "pass" ? "Pass" : "Fail"}
                </span>
              </div>

              {/* ===== BODY ===== */}
              <div className="flex flex-1 flex-col p-3">
                {/* Exam */}
                <div className="mb-3">
                  <h3 className="text-sm font-bold text-slate-900">
                    {r.examName}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    {r.examYear} · {r.admissionClass}
                    {r.section ? ` / ${r.section}` : ""}
                  </p>
                </div>

                {/* Parents */}
                <div className="mb-3 grid grid-cols-2 gap-2 rounded-lg bg-slate-50 p-2 text-[10px]">
                  <div>
                    <p className="font-semibold uppercase tracking-wide text-slate-400">
                      Father
                    </p>
                    <p className="mt-0.5 truncate font-semibold text-slate-700">
                      {r.fatherName}
                    </p>
                  </div>
                  <div>
                    <p className="font-semibold uppercase tracking-wide text-slate-400">
                      Mother
                    </p>
                    <p className="mt-0.5 truncate font-semibold text-slate-700">
                      {r.motherName}
                    </p>
                  </div>
                </div>

                {/* Marks */}
                <div className="mb-3 grid grid-cols-3 gap-1.5 text-center">
                  <div className="rounded-lg bg-slate-50 p-1.5">
                    <p className="text-[9px] uppercase text-slate-500">
                      Subjects
                    </p>
                    <p className="text-xs font-bold text-slate-900">
                      {r.subjects?.length || 0}
                    </p>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-1.5">
                    <p className="text-[9px] uppercase text-slate-500">
                      Marks
                    </p>
                    <p className="text-xs font-bold text-slate-900">
                      {r.obtainedTotal}/{r.totalMarks}
                    </p>
                  </div>
                  <div className="rounded-lg bg-amber-50 p-1.5">
                    <p className="text-[9px] uppercase text-amber-700">
                      Grade
                    </p>
                    <p className="text-xs font-bold text-amber-700">
                      {r.grade}
                    </p>
                  </div>
                </div>

                {/* 🔥 VIEW MARKSHEET BUTTON */}
                <div className="mt-auto">
                  <Link href={`/student/results/${r._id}`}>
                    <button className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-2.5 text-sm font-semibold text-black transition hover:bg-emerald-700">
                      <Eye size={15} />
                      View Marksheet
                    </button>
                  </Link>

                  <p className="mt-2 text-center text-[9px] text-slate-400">
                    Published: {formatDate(r.createdAt)}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------- Stat Card ---------- */
function StatCard({
  title,
  value,
  icon,
  color,
}: {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color: "emerald" | "blue" | "amber";
}) {
  const colorMap = {
    emerald: "bg-emerald-100 text-emerald-600",
    blue: "bg-blue-100 text-blue-600",
    amber: "bg-amber-100 text-amber-600",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">{title}</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{value}</p>
        </div>
        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${colorMap[color]}`}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}