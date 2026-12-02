"use client";

import { useEffect, useState } from "react";
import {
  Bell,
  Calendar,
  ChevronRight,
  Loader2,
  FileText,
  RefreshCw,
  X,
} from "lucide-react";
import { toast } from "sonner";

/* =========================================================
   TYPES
========================================================= */

interface Notice {
  _id: string;
  title: string;
  date: string;
  category: string;
  createdAt: string;
  updatedAt?: string;
}

/* =========================================================
   MAIN COMPONENT
========================================================= */

const NoticePage = () => {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedNotice, setSelectedNotice] = useState<Notice | null>(null);

  /* =========================================================
     FETCH NOTICES
  ========================================================= */
  const fetchNotices = async (showLoader = true) => {
    try {
      if (showLoader) setLoading(true);

      const res = await fetch("/api/notices", {
        cache: "no-store",
      });

      const result = await res.json();

      if (result.success) {
        setNotices(result.data || []);
      } else {
        toast.error(result.message || "নোটিশ লোড করা যায়নি।");
      }
    } catch (error) {
      console.error("Fetch Notices Error:", error);
      toast.error("নোটিশ লোড করতে সমস্যা হয়েছে।");
    } finally {
      if (showLoader) setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotices(true);
  }, []);

  /* =========================================================
     RENDER
  ========================================================= */
  return (
    <div className="mx-auto max-w-4xl space-y-4">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-2xl font-bold text-gray-800">
          <Bell className="text-red-500" /> নোটিশ বোর্ড
        </h2>

        <button
          onClick={() => fetchNotices(true)}
          disabled={loading}
          className="flex items-center gap-1.5 rounded-full bg-orange-50 px-3 py-1.5 text-xs font-bold text-orange-600 transition hover:bg-orange-100 disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          রিফ্রেশ
        </button>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-orange-500" />
        </div>
      ) : notices.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-12 text-center">
          <FileText className="mx-auto mb-3 h-10 w-10 text-slate-300" />
          <p className="text-sm font-semibold text-slate-500">
            এখনো কোনো নোটিশ নেই।
          </p>
        </div>
      ) : (
        notices.map((notice) => (
          <NoticeCard
            key={notice._id}
            notice={notice}
            onClick={() => setSelectedNotice(notice)}
          />
        ))
      )}

      {/* Modal */}
      {selectedNotice && (
        <NoticeModal
          notice={selectedNotice}
          onClose={() => setSelectedNotice(null)}
        />
      )}
    </div>
  );
};

export default NoticePage;

/* =========================================================
   NOTICE CARD
========================================================= */

function NoticeCard({
  notice,
  onClick,
}: {
  notice: Notice;
  onClick: () => void;
}) {
  const badgeClass = getCategoryBadgeClass(notice.category);

  return (
    <div
      onClick={onClick}
      className="group cursor-pointer rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition-all hover:border-indigo-300"
    >
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <span
            className={`text-[10px] px-2 py-1 rounded-md font-bold uppercase ${badgeClass}`}
          >
            {notice.category || "General"}
          </span>

          <h3 className="text-lg font-bold text-gray-800 group-hover:text-indigo-600">
            {notice.title}
          </h3>

          <p className="flex items-center gap-1 text-sm text-gray-400">
            <Calendar size={14} /> {formatNoticeDate(notice.date)}
          </p>
        </div>

        <ChevronRight className="text-gray-300 transition-all group-hover:text-indigo-500" />
      </div>
    </div>
  );
}

/* =========================================================
   NOTICE MODAL (view full notice)
========================================================= */

function NoticeModal({
  notice,
  onClose,
}: {
  notice: Notice;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="mb-4 flex items-start justify-between">
          <div className="flex-1">
            <span
              className={`inline-block text-[10px] px-2 py-1 rounded-md font-bold uppercase ${getCategoryBadgeClass(
                notice.category
              )}`}
            >
              {notice.category || "General"}
            </span>
            <h3 className="mt-2 text-xl font-bold text-gray-800">
              {notice.title}
            </h3>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
          >
            <X size={20} />
          </button>
        </div>

        {/* Meta */}
        <div className="mb-4 flex items-center gap-2 text-sm text-gray-500">
          <Calendar size={14} />
          {formatNoticeDate(notice.date)}
        </div>

        {/* Body */}
        <div className="rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-600">
          এই নোটিশটি একটি সাধারণ ঘোষণা। বিস্তারিত জানার জন্য মাদ্রাসা অফিসে
          যোগাযোগ করুন।
        </div>

        {/* Footer */}
        <button
          onClick={onClose}
          className="mt-5 w-full rounded-xl bg-orange-500 py-3 text-sm font-bold text-white transition hover:bg-orange-600"
        >
          বন্ধ করুন
        </button>
      </div>
    </div>
  );
}

/* =========================================================
   HELPERS
========================================================= */

function getCategoryBadgeClass(category?: string) {
  const cat = (category || "").toLowerCase();

  if (cat.includes("ছুটি") || cat.includes("holiday") || cat.includes("leave")) {
    return "bg-orange-100 text-orange-600";
  }
  if (
    cat.includes("পরীক্ষা") ||
    cat.includes("exam") ||
    cat.includes("test")
  ) {
    return "bg-red-100 text-red-600";
  }
  if (
    cat.includes("ইভেন্ট") ||
    cat.includes("event") ||
    cat.includes("অনুষ্ঠান")
  ) {
    return "bg-purple-100 text-purple-600";
  }
  if (
    cat.includes("জরুরি") ||
    cat.includes("urgent") ||
    cat.includes("emergency")
  ) {
    return "bg-rose-100 text-rose-600";
  }
  return "bg-blue-100 text-blue-600";
}

function formatNoticeDate(date?: string) {
  if (!date) return "N/A";

  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return date;

  return parsed.toLocaleDateString("bn-BD", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}