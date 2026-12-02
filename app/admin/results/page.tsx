"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  GraduationCap,
  Search,
  RefreshCw,
  Plus,
  Pencil,
  Eye,
  Trash2,
  Users,
  CheckCircle2,
  XCircle,
  Award,
  X,
  Download,
  Loader2,
  FileDown,
} from "lucide-react";

import { toast } from "sonner";

import ResultAddModal, {
  ResultData,
} from "@/components/admin/results/ResultAddModal";

import ResultEditModal from "@/components/admin/results/ResultEditModal";
import ResultViewModal from "@/components/admin/results/ResultViewModal";

import {
  downloadBulkMarksheets,
  downloadSingleMarksheet,
  type MarksheetResult,
} from "@/lib/result-pdf";

const inputClass =
  "rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10";

function formatDate(date?: string) {
  if (!date) return "-";
  return new Date(date).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

/**
 * ✅ FIXED: Optional fields → safe access
 * dateOfBirth, department, roll — সবই optional check দিয়ে
 */
function toMarksheetResult(result: ResultData): MarksheetResult {
  // ✅ Type-safe access
  const r = result as ResultData & {
    dateOfBirth?: string;
    department?: string;
    roll?: string;
    gpa?: string;
    position?: number;
    remarks?: string;
  };

  return {
    _id: result._id,
    studentId: result.studentId,
    studentNameEn: result.studentNameEn,
    studentNameBn: result.studentNameBn,
    fatherName: result.fatherName,
    motherName: result.motherName,
    // ✅ Safe access — may not exist
    dateOfBirth: r.dateOfBirth,
    studentPhoto: result.studentPhoto,
    examName: result.examName,
    examYear: result.examYear,
    admissionClass: result.admissionClass,
    department: r.department,
    section: result.section,
    roll: r.roll,
    rollNo: result.rollNo,
    subjects: (result.subjects || []).map((subject: any) => ({
      subjectName: subject.subjectName,
      fullMarks: Number(subject.fullMarks ?? subject.totalMarks ?? 0),
      totalMarks: Number(subject.totalMarks ?? subject.fullMarks ?? 0),
      obtainedMarks: Number(subject.obtainedMarks || 0),
      grade: subject.grade,
      gpa: subject.gpa,
    })),
    totalMarks: Number(result.totalMarks || 0),
    obtainedTotal: Number(result.obtainedTotal || 0),
    percentage: Number(result.percentage || 0),
    grade: result.grade,
    status: result.status,
    position: r.position,
    remarks: r.remarks,
    createdAt: result.createdAt,
  };
}

export default function ResultsPage() {
  const [results, setResults] = useState<ResultData[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [examFilter, setExamFilter] = useState("all");
  const [classFilter, setClassFilter] = useState("all");

  const [showAdd, setShowAdd] = useState(false);
  const [editResult, setEditResult] = useState<ResultData | null>(null);
  const [viewResult, setViewResult] = useState<ResultData | null>(null);

  const [pdfLoading, setPdfLoading] = useState(false);
  const [singlePdfId, setSinglePdfId] = useState<string | null>(null);

  const fetchResults = useCallback(async () => {
    try {
      setLoading(true);

      const res = await fetch("/api/results", { cache: "no-store" });
      const text = await res.text();

      let data: {
        success?: boolean;
        data?: ResultData[];
        error?: string;
      };

      try {
        data = text ? JSON.parse(text) : {};
      } catch {
        throw new Error(`Invalid server response (${res.status})`);
      }

      if (!res.ok || !data?.success) {
        throw new Error(data?.error || "Failed to fetch results");
      }

      setResults(data.data || []);
    } catch (error) {
      console.error(error);
      toast.error(
        error instanceof Error ? error.message : "Failed to fetch results"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchResults();
  }, [fetchResults]);

  /* ✅ Exams list */
  const exams = useMemo(() => {
    return Array.from(
      new Set(
        results.map((r) => `${r.examName} (${r.examYear})`).filter(Boolean)
      )
    ).sort();
  }, [results]);

  /* ✅ Classes list */
  const classes = useMemo(() => {
    return Array.from(
      new Set(results.map((r) => r.admissionClass).filter(Boolean))
    ).sort();
  }, [results]);

  /* ✅ Filtered results */
  const filteredResults = useMemo(() => {
    const q = search.trim().toLowerCase();

    return results.filter((r) => {
      const matchesSearch =
        !q ||
        r.studentId?.toLowerCase().includes(q) ||
        r.studentNameEn?.toLowerCase().includes(q) ||
        r.studentNameBn?.toLowerCase().includes(q) ||
        r.examName?.toLowerCase().includes(q) ||
        r.fatherName?.toLowerCase().includes(q);

      const matchesStatus =
        statusFilter === "all" || r.status === statusFilter;

      const matchesExam =
        examFilter === "all" ||
        `${r.examName} (${r.examYear})` === examFilter;

      const matchesClass =
        classFilter === "all" || r.admissionClass === classFilter;

      return matchesSearch && matchesStatus && matchesExam && matchesClass;
    });
  }, [results, search, statusFilter, examFilter, classFilter]);

  /* ✅ Bulk selected results */
  const selectedExamResults = useMemo(() => {
    if (examFilter === "all") return [];

    return results.filter((r) => {
      const matchesExam =
        `${r.examName} (${r.examYear})` === examFilter;
      const matchesClass =
        classFilter === "all" || r.admissionClass === classFilter;
      return matchesExam && matchesClass;
    });
  }, [results, examFilter, classFilter]);

  const stats = useMemo(() => {
    const passed = results.filter((r) => r.status === "pass").length;
    const failed = results.filter((r) => r.status === "fail").length;
    return { total: results.length, passed, failed };
  }, [results]);

  const handleAdded = (newResult: ResultData) => {
    setResults((prev) => [newResult, ...prev]);
    setShowAdd(false);
  };

  const handleUpdated = (updated: ResultData) => {
    setResults((prev) =>
      prev.map((r) => (r._id === updated._id ? updated : r))
    );
    setEditResult(null);
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete result of ${name}?`)) return;

    try {
      const res = await fetch(`/api/results/${id}`, { method: "DELETE" });
      const data = await res.json();

      if (!res.ok || !data?.success) {
        throw new Error(data?.error || "Delete failed");
      }

      setResults((prev) => prev.filter((r) => r._id !== id));
      toast.success("Result deleted");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Delete failed");
    }
  };

  const handleDownloadSinglePDF = async (result: ResultData) => {
    try {
      setSinglePdfId(result._id);
      await downloadSingleMarksheet(toMarksheetResult(result));
      toast.success(`PDF downloaded for ${result.studentNameEn}`);
    } catch (error) {
      console.error(error);
      toast.error(
        error instanceof Error ? error.message : "Failed to download PDF"
      );
    } finally {
      setSinglePdfId(null);
    }
  };

  const handleDownloadBulkPDF = async () => {
    if (examFilter === "all") {
      toast.error("আগে একটি পরীক্ষা নির্বাচন করো।");
      return;
    }
    if (selectedExamResults.length === 0) {
      toast.error("এই পরীক্ষার কোনো রেজাল্ট পাওয়া যায়নি।");
      return;
    }

    try {
      setPdfLoading(true);
      const pdfResults = selectedExamResults.map(toMarksheetResult);
      const firstResult = selectedExamResults[0];

      await downloadBulkMarksheets(
        pdfResults,
        firstResult.examName,
        firstResult.examYear
      );

      toast.success(
        `${selectedExamResults.length} জন শিক্ষার্থীর মার্কশিট PDF তৈরি হয়েছে।`
      );
    } catch (error) {
      console.error(error);
      toast.error(
        error instanceof Error ? error.message : "Bulk PDF download failed"
      );
    } finally {
      setPdfLoading(false);
    }
  };

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("all");
    setExamFilter("all");
    setClassFilter("all");
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-6">
      <div className="mx-auto max-w-[1600px] space-y-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
              <Award size={25} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Results</h1>
              <p className="text-sm text-slate-500">
                Manage results and download student marksheets
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={() => setShowAdd(true)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              <Plus size={17} />
              Add Result
            </button>
            <button
              type="button"
              onClick={fetchResults}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard
            title="Total Results"
            value={stats.total}
            icon={<Users size={20} />}
            color="emerald"
          />
          <StatCard
            title="Passed"
            value={stats.passed}
            icon={<CheckCircle2 size={20} />}
            color="blue"
          />
          <StatCard
            title="Failed"
            value={stats.failed}
            icon={<XCircle size={20} />}
            color="red"
          />
        </div>

        {/* Filters */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="grid gap-3 lg:grid-cols-[1fr_160px_180px_150px_auto]">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search student, ID or exam..."
                className={`${inputClass} w-full pl-10`}
              />
            </div>

            <select
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
              className={inputClass}
            >
              <option value="all">All Classes</option>
              {classes.map((cls) => (
                <option key={cls} value={cls}>
                  {cls}
                </option>
              ))}
            </select>

            <select
              value={examFilter}
              onChange={(e) => setExamFilter(e.target.value)}
              className={inputClass}
            >
              <option value="all">All Exams</option>
              {exams.map((exam) => (
                <option key={exam} value={exam}>
                  {exam}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className={inputClass}
            >
              <option value="all">All Status</option>
              <option value="pass">Pass</option>
              <option value="fail">Fail</option>
            </select>

            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              <X size={16} />
              Clear
            </button>
          </div>

          {/* Bulk download */}
          <div className="mt-4 flex flex-col justify-between gap-3 rounded-xl border border-emerald-100 bg-emerald-50/70 p-4 sm:flex-row sm:items-center">
            <div>
              <p className="font-semibold text-slate-800">
                Download all marksheets
              </p>
              <p className="mt-1 text-sm text-slate-500">
                {examFilter === "all"
                  ? "Select an exam above to download all its marksheets."
                  : `${selectedExamResults.length} result(s) selected for ${examFilter}${
                      classFilter !== "all" ? ` (${classFilter})` : ""
                    }.`}
              </p>
            </div>
            <button
              type="button"
              onClick={handleDownloadBulkPDF}
              disabled={
                pdfLoading ||
                loading ||
                examFilter === "all" ||
                selectedExamResults.length === 0
              }
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {pdfLoading ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <FileDown size={18} />
              )}
              {pdfLoading ? "Preparing PDF..." : "Download All PDFs"}
            </button>
          </div>
        </div>

        {/* Results Table */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-[1250px] w-full">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  {[
                    "Student",
                    "Exam",
                    "Class",
                    "Marks",
                    "%",
                    "Grade",
                    "Status",
                    "Date",
                    "Actions",
                  ].map((heading) => (
                    <th
                      key={heading}
                      className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td
                      colSpan={9}
                      className="px-5 py-16 text-center text-sm text-slate-500"
                    >
                      Loading results...
                    </td>
                  </tr>
                ) : filteredResults.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-5 py-16 text-center">
                      <Award size={40} className="mx-auto text-slate-300" />
                      <p className="mt-3 font-medium text-slate-700">
                        No results found
                      </p>
                      <p className="mt-1 text-sm text-slate-400">
                        Try changing filters or add a new result.
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredResults.map((r) => (
                    <tr key={r._id} className="transition hover:bg-slate-50">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-emerald-50 text-emerald-600">
                            {r.studentPhoto ? (
                              <img
                                src={r.studentPhoto}
                                alt={r.studentNameEn}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <GraduationCap size={20} />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-slate-900">
                              {r.studentNameEn}
                            </p>
                            <p className="truncate text-xs text-slate-500">
                              {r.studentNameBn}
                            </p>
                            <p className="truncate text-xs text-slate-400">
                              {r.studentId}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-sm font-medium text-slate-800">
                          {r.examName}
                        </p>
                        <p className="text-xs text-slate-500">{r.examYear}</p>
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-600">
                        {r.admissionClass}
                        {r.section ? ` / ${r.section}` : ""}
                      </td>

                      <td className="px-5 py-4 text-center text-sm font-semibold text-slate-700">
                        {r.obtainedTotal} / {r.totalMarks}
                      </td>

                      <td className="px-5 py-4 text-center text-sm font-semibold text-slate-700">
                        {Number(r.percentage || 0).toFixed(2)}%
                      </td>

                      <td className="px-5 py-4 text-center">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                            r.grade === "F"
                              ? "bg-red-100 text-red-700"
                              : r.grade.startsWith("A")
                                ? "bg-emerald-100 text-emerald-700"
                                : "bg-blue-100 text-blue-700"
                          }`}
                        >
                          {r.grade}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-center">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold ${
                            r.status === "pass"
                              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                              : "border-red-200 bg-red-50 text-red-700"
                          }`}
                        >
                          {r.status === "pass" ? (
                            <CheckCircle2 size={12} />
                          ) : (
                            <XCircle size={12} />
                          )}
                          {r.status === "pass" ? "Pass" : "Fail"}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-500">
                        {formatDate(r.createdAt)}
                      </td>

                      <td className="sticky right-0 bg-white px-5 py-4">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setViewResult(r)}
                            title="View marksheet"
                            className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:border-amber-200 hover:bg-amber-50 hover:text-amber-700"
                          >
                            <Eye size={15} />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDownloadSinglePDF(r)}
                            disabled={pdfLoading || singlePdfId === r._id}
                            title="Download individual marksheet PDF"
                            className="rounded-lg border border-emerald-200 bg-white p-2 text-emerald-700 hover:bg-emerald-50 disabled:opacity-50"
                          >
                            {singlePdfId === r._id ? (
                              <Loader2 size={15} className="animate-spin" />
                            ) : (
                              <Download size={15} />
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => setEditResult(r)}
                            title="Edit"
                            className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                          >
                            <Pencil size={15} />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(r._id, r.studentNameEn)}
                            title="Delete"
                            className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {!loading && (
            <div className="border-t border-slate-200 px-5 py-4 text-sm text-slate-500">
              Showing{" "}
              <span className="font-semibold text-slate-700">
                {filteredResults.length}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-slate-700">
                {results.length}
              </span>{" "}
              results
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      {showAdd && (
        <ResultAddModal
          onClose={() => setShowAdd(false)}
          onAdded={handleAdded}
        />
      )}

      {editResult && (
        <ResultEditModal
          result={editResult}
          onClose={() => setEditResult(null)}
          onUpdated={handleUpdated}
        />
      )}

      {viewResult && (
        <ResultViewModal
          result={viewResult}
          onClose={() => setViewResult(null)}
        />
      )}
    </div>
  );
}

/* Stats Card */
function StatCard({
  title,
  value,
  icon,
  color,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  color: "emerald" | "blue" | "red";
}) {
  const colorMap = {
    emerald: "bg-emerald-50 text-emerald-600",
    blue: "bg-blue-50 text-blue-600",
    red: "bg-red-50 text-red-600",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">{title}</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">{value}</p>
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