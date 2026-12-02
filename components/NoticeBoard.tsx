"use client";

import React, { useEffect, useState } from "react";
import { Bell, Calendar, ArrowRight, Loader2 } from "lucide-react";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";

interface Notice {
  _id: string;
  title: string;
  date: string;
  category: string;
}

export default function NoticeBoard() {
  const { t, language } = useLanguage();
  const [notices, setNotices] = useState<Notice[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNotices = async () => {
      try {
        const res = await fetch("/api/notices", { cache: "no-store" });
        const result = await res.json();
        
        if (res.ok && result.success) {
          // সর্বোচ্চ ৫টি লেটেস্ট নোটিশ দেখানোর জন্য স্লাইস করা হলো
          setNotices(result.data.slice(0, 5));
        }
      } catch (error) {
        console.error("Failed to load notices", error);
      } finally {
        setLoading(false);
      }
    };

    fetchNotices();
  }, []);

  const formatDate = (dateString: string) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString(language === "bn" ? "bn-BD" : "en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-full">
      {/* HEADER */}
      <div className="bg-primary p-5 flex items-center justify-between">
        <div className="flex items-center gap-2 text-white">
          <Bell size={20} />
          <h2 className="text-lg font-bold">
            {language === "bn" ? "নোটিশ বোর্ড" : "Notice Board"}
          </h2>
        </div>
        
      </div>

      {/* BODY */}
      <div className="p-5 flex-1 overflow-y-auto max-h-[400px]">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-full py-10 space-y-3">
            <Loader2 className="animate-spin text-primary" size={24} />
            <p className="text-sm text-slate-400">Loading...</p>
          </div>
        ) : notices.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full py-10 text-center">
            <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mb-3">
              <Bell className="text-slate-400" size={20} />
            </div>
            <p className="text-sm text-slate-500 font-medium">
              {language === "bn" ? "কোনো নোটিশ নেই" : "No notices available"}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {notices.map((notice) => (
              <div
                key={notice._id}
                className="group border-b border-slate-100 pb-4 last:border-0 last:pb-0"
              >
                <div className="flex items-start gap-3">
                  <div className="mt-1 w-2 h-2 rounded-full bg-secondary shrink-0 group-hover:scale-125 transition-transform" />
                  <div>
                    <p className="text-sm font-semibold text-slate-700 group-hover:text-primary transition-colors line-clamp-2">
                      {notice.title}
                    </p>
                    <div className="flex items-center gap-3 mt-1.5 text-xs text-slate-400 font-medium">
                      <span className="flex items-center gap-1">
                        <Calendar size={12} />
                        {formatDate(notice.date)}
                      </span>
                      {notice.category && (
                        <span className="px-2 py-0.5 bg-slate-100 rounded-md text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                          {notice.category}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}