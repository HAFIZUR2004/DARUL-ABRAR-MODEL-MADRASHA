"use client";

import React, { useEffect, useState, useMemo } from "react";
import {
  CheckCircle,
  XCircle,
  Clock,
  Search,
  Filter,
  Loader2,
  FileText,
  RefreshCw,
  X,
} from "lucide-react";
import { toast } from "sonner";

/* =========================================================
   TYPES
========================================================= */

interface LeaveRequest {
  _id: string;
  studentId: string;
  studentEmail?: string;
  studentNameEn?: string;
  studentNameBn?: string;
  admissionId?: string;
  fromDate: string;
  toDate: string;
  leaveType: string;
  reason: string;
  status: "pending" | "approved" | "rejected";
  adminNote?: string;
  createdAt: string;
  updatedAt?: string;
}

type StatusFilter = "all" | "pending" | "approved" | "rejected";

/* =========================================================
   MAIN COMPONENT
========================================================= */

export default function AdminLeaveRequestsPage() {
  const [requests, setRequests] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [showFilterMenu, setShowFilterMenu] = useState(false);

  /* =========================================================
     FETCH ALL
  ========================================================= */
  const fetchRequests = async () => {
    try {
      setLoading(true);

      const res = await fetch("/api/admin/leave-request", {
        cache: "no-store",
      });

      const result = await res.json();

      if (result.success) {
        setRequests(result.data || []);
      } else {
        toast.error(result.error || "ডাটা লোড করা যায়নি।");
      }
    } catch (error) {
      console.error("Fetch error:", error);
      toast.error("ডাটা লোড করতে সমস্যা হয়েছে।");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  /* =========================================================
     UPDATE STATUS (APPROVE / REJECT)
  ========================================================= */
  const updateStatus = async (
    id: string,
    status: "approved" | "rejected",
    adminNote?: string
  ) => {
    try {
      setProcessingId(id);

      const res = await fetch(`/api/admin/leave-request/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, adminNote }),
      });

      const result = await res.json();

      if (!res.ok || !result.success) {
        throw new Error(result.error || "আপডেট করা যায়নি।");
      }

      toast.success(
        status === "approved"
          ? "আবেদন অনুমোদিত হয়েছে।"
          : "আবেদন বাতিল করা হয়েছে।"
      );

      // ✅ Optimistic update
      setRequests((prev) =>
        prev.map((r) =>
          r._id === id
            ? { ...r, status, adminNote: adminNote || r.adminNote }
            : r
        )
      );
    } catch (error: any) {
      toast.error(error.message || "সমস্যা হয়েছে।");
    } finally {
      setProcessingId(null);
    }
  };

  /* =========================================================
     DELETE
  ========================================================= */
  const deleteRequest = async (id: string) => {
    if (!confirm("আবেদনটি ডিলিট করতে চান?")) return;

    try {
      setProcessingId(id);

      const res = await fetch(`/api/admin/leave-request/${id}`, {
        method: "DELETE",
      });

      const result = await res.json();

      if (!res.ok || !result.success) {
        throw new Error(result.error || "ডিলিট করা যায়নি।");
      }

      toast.success("আবেদন ডিলিট হয়েছে।");
      setRequests((prev) => prev.filter((r) => r._id !== id));
    } catch (error: any) {
      toast.error(error.message || "সমস্যা হয়েছে।");
    } finally {
      setProcessingId(null);
    }
  };

  /* =========================================================
     FILTER LOGIC
  ========================================================= */
  const filtered = useMemo(() => {
    return requests.filter((r) => {
      // Status filter
      if (statusFilter !== "all" && r.status !== statusFilter) return false;

      // Search filter
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          r.studentNameEn?.toLowerCase().includes(q) ||
          r.studentNameBn?.toLowerCase().includes(q) ||
          r.studentEmail?.toLowerCase().includes(q) ||
          r.admissionId?.toLowerCase().includes(q) ||
          r._id.toLowerCase().includes(q)
        );
      }

      return true;
    });
  }, [requests, search, statusFilter]);

  /* =========================================================
     STATS
  ========================================================= */
  const stats = useMemo(
    () => ({
      total: requests.length,
      pending: requests.filter((r) => r.status === "pending").length,
      approved: requests.filter((r) => r.status === "approved").length,
      rejected: requests.filter((r) => r.status === "rejected").length,
    }),
    [requests]
  );

  /* =========================================================
     RENDER
  ========================================================= */
  return (
    <div className="p-6 space-y-6">
      {/* ---------- HEADER ---------- */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">
            ছুটির আবেদনসমূহ
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            শিক্ষার্থীদের সকল ছুটির আবেদন দেখুন ও পরিচালনা করুন
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          {/* Search */}
          <div className="relative">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              size={18}
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="নাম / ইমেইল / রোল..."
              className="w-64 pl-10 pr-4 py-2 border rounded-xl outline-none focus:ring-2 focus:ring-orange-200 focus:border-orange-400 text-sm"
            />
          </div>

          {/* Filter Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowFilterMenu((v) => !v)}
              className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-xl text-gray-600 font-medium transition"
            >
              <Filter size={18} />
              {statusFilter === "all"
                ? "সব"
                : statusFilter === "pending"
                ? "পেন্ডিং"
                : statusFilter === "approved"
                ? "অনুমোদিত"
                : "বাতিল"}
            </button>

            {showFilterMenu && (
              <div className="absolute right-0 top-full mt-2 z-20 w-40 bg-white border rounded-xl shadow-lg overflow-hidden">
                {(
                  [
                    { key: "all", label: "সব" },
                    { key: "pending", label: "পেন্ডিং" },
                    { key: "approved", label: "অনুমোদিত" },
                    { key: "rejected", label: "বাতিল" },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.key}
                    onClick={() => {
                      setStatusFilter(opt.key);
                      setShowFilterMenu(false);
                    }}
                    className={`w-full text-left px-4 py-2 text-sm hover:bg-orange-50 ${
                      statusFilter === opt.key
                        ? "bg-orange-50 text-orange-600 font-bold"
                        : "text-gray-600"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Refresh */}
          <button
            onClick={fetchRequests}
            disabled={loading}
            className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-xl font-medium transition disabled:opacity-60"
          >
            <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
            রিফ্রেশ
          </button>
        </div>
      </div>

      {/* ---------- STATS CARDS ---------- */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="মোট" value={stats.total} color="slate" />
        <StatCard label="পেন্ডিং" value={stats.pending} color="orange" />
        <StatCard label="অনুমোদিত" value={stats.approved} color="green" />
        <StatCard label="বাতিল" value={stats.rejected} color="red" />
      </div>

      {/* ---------- TABLE ---------- */}
      <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-orange-500" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-16 text-center">
            <FileText className="mx-auto mb-3 h-10 w-10 text-slate-300" />
            <p className="text-slate-500 font-medium">
              কোনো আবেদন পাওয়া যায়নি।
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50 border-b">
                <tr className="text-gray-600 text-sm">
                  <th className="p-4">শিক্ষার্থী</th>
                  <th className="p-4">ছুটির ধরণ</th>
                  <th className="p-4">সময়কাল</th>
                  <th className="p-4">কারণ</th>
                  <th className="p-4">স্ট্যাটাস</th>
                  <th className="p-4 text-center">অ্যাকশন</th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {filtered.map((req) => (
                  <tr key={req._id} className="hover:bg-gray-50 transition">
                    {/* Student */}
                    <td className="p-4">
                      <p className="font-bold text-gray-800">
                        {req.studentNameBn ||
                          req.studentNameEn ||
                          "নাম নেই"}
                      </p>
                      <p className="text-xs text-gray-500">
                        {req.admissionId
                          ? `রোল: ${req.admissionId}`
                          : req.studentEmail || "N/A"}
                      </p>
                    </td>

                    {/* Type */}
                    <td className="p-4 text-sm">{req.leaveType}</td>

                    {/* Duration */}
                    <td className="p-4 text-sm font-medium text-indigo-600">
                      {formatLeaveDate(req.fromDate)} —{" "}
                      {formatLeaveDate(req.toDate)}
                    </td>

                    {/* Reason */}
                    <td className="p-4 text-sm text-gray-600 max-w-xs">
                      <p className="line-clamp-2">{req.reason}</p>
                    </td>

                    {/* Status */}
                    <td className="p-4">
                      <StatusBadge status={req.status} />
                    </td>

                    {/* Actions */}
                    <td className="p-4">
                      <div className="flex justify-center gap-2">
                        {processingId === req._id ? (
                          <Loader2 className="h-5 w-5 animate-spin text-orange-500" />
                        ) : (
                          <>
                            {req.status !== "approved" && (
                              <button
                                onClick={() =>
                                  updateStatus(req._id, "approved")
                                }
                                className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition"
                                title="Approve"
                              >
                                <CheckCircle size={20} />
                              </button>
                            )}

                            {req.status !== "rejected" && (
                              <button
                                onClick={() =>
                                  updateStatus(req._id, "rejected")
                                }
                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                                title="Reject"
                              >
                                <XCircle size={20} />
                              </button>
                            )}

                            <button
                              onClick={() => deleteRequest(req._id)}
                              className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition"
                              title="Delete"
                            >
                              <X size={18} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

/* =========================================================
   STATUS BADGE
========================================================= */

function StatusBadge({ status }: { status: LeaveRequest["status"] }) {
  if (status === "pending") {
    return (
      <span className="inline-flex items-center gap-1 text-orange-600 bg-orange-50 px-2 py-1 rounded-lg text-xs font-bold">
        <Clock size={14} /> পেন্ডিং
      </span>
    );
  }

  if (status === "approved") {
    return (
      <span className="inline-flex items-center gap-1 text-green-600 bg-green-50 px-2 py-1 rounded-lg text-xs font-bold">
        <CheckCircle size={14} /> অনুমোদিত
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 text-red-600 bg-red-50 px-2 py-1 rounded-lg text-xs font-bold">
      <XCircle size={14} /> বাতিল
    </span>
  );
}

/* =========================================================
   STAT CARD
========================================================= */

function StatCard({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: "slate" | "orange" | "green" | "red";
}) {
  const colorMap = {
    slate: "bg-slate-50 text-slate-700 border-slate-100",
    orange: "bg-orange-50 text-orange-700 border-orange-100",
    green: "bg-emerald-50 text-emerald-700 border-emerald-100",
    red: "bg-red-50 text-red-700 border-red-100",
  };

  return (
    <div className={`rounded-2xl border p-4 ${colorMap[color]}`}>
      <p className="text-xs font-bold uppercase tracking-wider opacity-70">
        {label}
      </p>
      <p className="mt-1 text-2xl font-black">{value}</p>
    </div>
  );
}

/* =========================================================
   DATE FORMATTER
========================================================= */

function formatLeaveDate(date?: string) {
  if (!date) return "N/A";

  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return date;

  return parsed.toLocaleDateString("bn-BD", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}