"use client";

import React, { useEffect, useState, useCallback } from "react";
import {
  Send,
  FileText,
  Loader2,
  CalendarDays,
  Clock,
  CheckCircle2,
  XCircle,
  RefreshCw,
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

/* =========================================================
   MAIN COMPONENT
========================================================= */

const LeaveRequestPage = () => {
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [leaveType, setLeaveType] = useState("অসুস্থতা জনিত ছুটি");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);

  const [requests, setRequests] = useState<LeaveRequest[]>([]);
  const [loadingRequests, setLoadingRequests] = useState(true);

  /* =========================================================
     FETCH MY LEAVE REQUESTS
     showLoader = true → spinner দেখাবে
     showLoader = false → silent refresh (background)
  ========================================================= */
  const fetchRequests = useCallback(async (showLoader = true) => {
    try {
      if (showLoader) setLoadingRequests(true);

      const res = await fetch("/api/leave-request", {
        cache: "no-store",
      });

      const result = await res.json();

      if (result.success) {
        setRequests(result.data || []);
      } else {
        if (showLoader) {
          toast.error(result.error || "আবেদনগুলো লোড করা যায়নি।");
        }
      }
    } catch (error) {
      console.error("Fetch Leave Requests Error:", error);
      if (showLoader) {
        toast.error("আবেদনগুলো লোড করতে সমস্যা হয়েছে।");
      }
    } finally {
      if (showLoader) setLoadingRequests(false);
    }
  }, []);

  /* =========================================================
     AUTO REFRESH
     - প্রথম load
     - প্রতি ৩০ সেকেন্ডে silent refresh
     - Tab এ ফিরে এলে instant refresh
  ========================================================= */
  useEffect(() => {
    fetchRequests(true);

    const interval = setInterval(() => {
      fetchRequests(false);
    }, 30000);

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        fetchRequests(false);
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [fetchRequests]);

  /* =========================================================
     SUBMIT
  ========================================================= */
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!fromDate) {
      toast.error("ছুটি শুরুর তারিখ নির্বাচন করুন।");
      return;
    }
    if (!toDate) {
      toast.error("ছুটি শেষের তারিখ নির্বাচন করুন।");
      return;
    }
    if (fromDate > toDate) {
      toast.error("ছুটি শুরুর তারিখ শেষের তারিখের পরে হতে পারবে না।");
      return;
    }
    if (!leaveType) {
      toast.error("ছুটির ধরণ নির্বাচন করুন।");
      return;
    }
    if (!reason.trim()) {
      toast.error("ছুটির বিস্তারিত কারণ লিখুন।");
      return;
    }

    try {
      setLoading(true);

      const res = await fetch("/api/leave-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fromDate,
          toDate,
          leaveType,
          reason: reason.trim(),
        }),
      });

      const result = await res.json();

      if (!res.ok || !result.success) {
        throw new Error(result.error || "আবেদন জমা দেওয়া যায়নি।");
      }

      toast.success("ছুটির আবেদন সফলভাবে জমা হয়েছে।");

      /* Reset form */
      setFromDate("");
      setToDate("");
      setLeaveType("অসুস্থতা জনিত ছুটি");
      setReason("");

      /* নতুন আবেদন list-এর শুরুতে */
      if (result.data) {
        setRequests((prev) => [result.data, ...prev]);
      }
    } catch (error) {
      console.error("Leave Submit Error:", error);
      toast.error(
        error instanceof Error ? error.message : "আবেদন জমা দিতে সমস্যা হয়েছে।"
      );
    } finally {
      setLoading(false);
    }
  };

  /* =========================================================
     RENDER
  ========================================================= */
  return (
    <div className="mx-auto w-full max-w-4xl space-y-6">
      {/* =====================================================
          APPLICATION FORM
      ===================================================== */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
        <div className="mb-7">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-100 text-orange-500">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-800 sm:text-2xl">
                ছুটির আবেদন
              </h2>
              <p className="mt-1 text-xs text-slate-400 sm:text-sm">
                ছুটির জন্য আবেদন জমা দিন
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Dates */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-600">
                কবে থেকে
              </label>
              <div className="relative">
                <CalendarDays className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="date"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 text-sm text-slate-700 outline-none transition focus:border-orange-400 focus:ring-4 focus:ring-orange-100"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-600">
                কবে পর্যন্ত
              </label>
              <div className="relative">
                <CalendarDays className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="date"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 text-sm text-slate-700 outline-none transition focus:border-orange-400 focus:ring-4 focus:ring-orange-100"
                />
              </div>
            </div>
          </div>

          {/* Leave Type */}
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-600">
              ছুটির ধরণ
            </label>
            <select
              value={leaveType}
              onChange={(e) => setLeaveType(e.target.value)}
              className="h-12 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-orange-400 focus:ring-4 focus:ring-orange-100"
            >
              <option>অসুস্থতা জনিত ছুটি</option>
              <option>ব্যক্তিগত জরুরি কারণ</option>
              <option>পারিবারিক কারণ</option>
              <option>শিক্ষা সংক্রান্ত</option>
              <option>অন্যান্য</option>
            </select>
          </div>

          {/* Reason */}
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-600">
              বিস্তারিত কারণ
            </label>
            <textarea
              rows={5}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="আপনার ছুটির কারণ বিস্তারিত লিখুন..."
              className="w-full resize-none rounded-xl border border-slate-200 bg-white p-3 text-sm leading-6 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-orange-400 focus:ring-4 focus:ring-orange-100"
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 text-sm font-bold text-white shadow-lg shadow-orange-500/20 transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                আবেদন জমা হচ্ছে...
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                আবেদন জমা দিন
              </>
            )}
          </button>
        </form>
      </div>

      {/* =====================================================
          MY APPLICATIONS
      ===================================================== */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        {/* Header with Refresh */}
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-slate-800">
              আমার ছুটির আবেদন
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              প্রতি ৩০ সেকেন্ডে অটো আপডেট হয়
            </p>
          </div>

          <div className="flex items-center gap-2">
            {/* Refresh Button */}
            <button
              onClick={() => fetchRequests(true)}
              disabled={loadingRequests}
              className="flex items-center gap-1.5 rounded-full bg-orange-50 px-3 py-1.5 text-xs font-bold text-orange-600 transition hover:bg-orange-100 disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${
                  loadingRequests ? "animate-spin" : ""
                }`}
              />
              রিফ্রেশ
            </button>

            {/* Count Badge */}
            <div className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-500">
              {requests.length} টি
            </div>
          </div>
        </div>

        {/* Content */}
        {loadingRequests && requests.length === 0 ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-orange-500" />
          </div>
        ) : requests.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center">
            <FileText className="mx-auto mb-3 h-8 w-8 text-slate-300" />
            <p className="text-sm font-semibold text-slate-500">
              এখনো কোনো ছুটির আবেদন করেননি।
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {requests.map((request) => (
              <LeaveRequestCard key={request._id} request={request} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default LeaveRequestPage;

/* =========================================================
   LEAVE REQUEST CARD
========================================================= */

function LeaveRequestCard({ request }: { request: LeaveRequest }) {
  const statusConfig = {
    pending: {
      label: "অপেক্ষমাণ",
      className: "bg-amber-50 text-amber-700 border-amber-100",
      icon: Clock,
    },
    approved: {
      label: "অনুমোদিত",
      className: "bg-emerald-50 text-emerald-700 border-emerald-100",
      icon: CheckCircle2,
    },
    rejected: {
      label: "বাতিল",
      className: "bg-red-50 text-red-700 border-red-100",
      icon: XCircle,
    },
  };

  const config = statusConfig[request.status];
  const StatusIcon = config.icon;

  return (
    <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4 transition hover:border-orange-100 hover:bg-white">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          {/* Badges */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg bg-orange-50 px-2.5 py-1 text-xs font-bold text-orange-600">
              {request.leaveType}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-black ${config.className}`}
            >
              <StatusIcon className="h-3 w-3" />
              {config.label}
            </span>
          </div>

          {/* Duration */}
          <p className="mt-3 text-sm font-semibold text-slate-700">
            {formatLeaveDate(request.fromDate)} —{" "}
            {formatLeaveDate(request.toDate)}
          </p>

          {/* Reason */}
          <p className="mt-2 text-sm leading-6 text-slate-500">
            {request.reason}
          </p>

          {/* Admin Note — highlighted by status */}
          {request.adminNote && (
            <div
              className={`mt-3 rounded-xl border p-3 ${
                request.status === "approved"
                  ? "bg-emerald-50 border-emerald-100"
                  : request.status === "rejected"
                  ? "bg-red-50 border-red-100"
                  : "bg-white border-slate-100"
              }`}
            >
              <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                অ্যাডমিনের মন্তব্য
              </p>
              <p className="mt-1 text-sm text-slate-600">
                {request.adminNote}
              </p>
            </div>
          )}
        </div>

        {/* Created Date */}
        <p className="shrink-0 text-xs text-slate-400">
          {formatLeaveDate(request.createdAt)}
        </p>
      </div>
    </div>
  );
}

/* =========================================================
   DATE FORMAT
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