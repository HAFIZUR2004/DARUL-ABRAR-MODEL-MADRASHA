"use client";

import React, {
  useEffect,
  useState,
} from "react";

import {
  Megaphone,
  Plus,
  Trash2,
  Edit,
  Calendar,
  Loader2,
  X,
  Save,
  Tag,
  Search,
  BellRing,
} from "lucide-react";

import { useLanguage } from "@/context/LanguageContext";

import { toast } from "sonner";

import { motion, AnimatePresence } from "motion/react";

/* =========================================================
   TYPE
========================================================= */

interface Notice {
  _id: string;
  title: string;
  date: string;
  category: string;
  createdAt?: string;
  updatedAt?: string;
}

interface NoticeForm {
  title: string;
  date: string;
  category: string;
}

/* =========================================================
   DEFAULT FORM
========================================================= */

const emptyForm: NoticeForm = {
  title: "",
  date: "",
  category: "General",
};

/* =========================================================
   PAGE
========================================================= */

export default function NoticeBoardPage() {
  const { t } = useLanguage();

  const [notices, setNotices] =
    useState<Notice[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [search, setSearch] =
    useState("");

  const [isModalOpen, setIsModalOpen] =
    useState(false);

  const [editingNotice, setEditingNotice] =
    useState<Notice | null>(null);

  const [form, setForm] =
    useState<NoticeForm>(emptyForm);

  /* =========================================================
     FETCH NOTICES
  ========================================================= */

  const fetchNotices = async () => {
    try {
      setLoading(true);

      const res = await fetch(
        "/api/notices",
        {
          cache: "no-store",
        }
      );

      const result = await res.json();

      if (!res.ok || !result.success) {
        throw new Error(
          result.message ||
            "Failed to fetch notices"
        );
      }

      setNotices(
        result.data || []
      );
    } catch (error) {
      console.error(
        "FETCH NOTICE ERROR:",
        error
      );

      toast.error(
        "নোটিশ লোড করা যায়নি"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotices();
  }, []);

  /* =========================================================
     OPEN CREATE MODAL
  ========================================================= */

  const openCreateModal = () => {
    setEditingNotice(null);

    setForm({
      ...emptyForm,
      date: getTodayDate(),
    });

    setIsModalOpen(true);
  };

  /* =========================================================
     OPEN EDIT MODAL
  ========================================================= */

  const openEditModal = (
    notice: Notice
  ) => {
    setEditingNotice(notice);

    setForm({
      title: notice.title,
      date: formatInputDate(
        notice.date
      ),
      category:
        notice.category ||
        "General",
    });

    setIsModalOpen(true);
  };

  /* =========================================================
     CLOSE MODAL
  ========================================================= */

  const closeModal = () => {
    if (saving) return;

    setIsModalOpen(false);
    setEditingNotice(null);
    setForm(emptyForm);
  };

  /* =========================================================
     FORM CHANGE
  ========================================================= */

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement
    >
  ) => {
    const {
      name,
      value,
    } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  /* =========================================================
     CREATE / UPDATE
  ========================================================= */

  const handleSubmit = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();

    if (!form.title.trim()) {
      toast.error(
        "নোটিশের শিরোনাম দিন"
      );
      return;
    }

    if (!form.date) {
      toast.error(
        "নোটিশের তারিখ নির্বাচন করুন"
      );
      return;
    }

    try {
      setSaving(true);

      const isEditing =
        !!editingNotice;

      const url = isEditing
        ? `/api/notices/${editingNotice._id}`
        : "/api/notices";

      const method = isEditing
        ? "PATCH"
        : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type":
            "application/json",
        },
        body: JSON.stringify({
          title: form.title.trim(),
          date: form.date,
          category:
            form.category.trim() ||
            "General",
        }),
      });

      const result =
        await res.json();

      if (!res.ok || !result.success) {
        throw new Error(
          result.message ||
            "Something went wrong"
        );
      }

      if (isEditing) {
        setNotices((prev) =>
          prev.map((notice) =>
            notice._id ===
            editingNotice._id
              ? result.data
              : notice
          )
        );

        toast.success(
          "নোটিশ সফলভাবে আপডেট হয়েছে"
        );
      } else {
        setNotices((prev) => [
          result.data,
          ...prev,
        ]);

        toast.success(
          "নতুন নোটিশ সফলভাবে যোগ হয়েছে"
        );
      }

      closeModal();
    } catch (error) {
      console.error(
        "SAVE NOTICE ERROR:",
        error
      );

      toast.error(
        error instanceof Error
          ? error.message
          : "নোটিশ সংরক্ষণ করা যায়নি"
      );
    } finally {
      setSaving(false);
    }
  };

  /* =========================================================
     DELETE
  ========================================================= */

  const handleDelete = async (
    id: string
  ) => {
    const confirmed =
      window.confirm(
        "আপনি কি নিশ্চিতভাবে এই নোটিশটি ডিলিট করতে চান?"
      );

    if (!confirmed) return;

    try {
      const res = await fetch(
        `/api/notices/${id}`,
        {
          method: "DELETE",
        }
      );

      const result =
        await res.json();

      if (!res.ok || !result.success) {
        throw new Error(
          result.message ||
            "Delete failed"
        );
      }

      setNotices((prev) =>
        prev.filter(
          (notice) =>
            notice._id !== id
        )
      );

      toast.success(
        "নোটিশ সফলভাবে ডিলিট হয়েছে"
      );
    } catch (error) {
      console.error(
        "DELETE NOTICE ERROR:",
        error
      );

      toast.error(
        "নোটিশ ডিলিট করা যায়নি"
      );
    }
  };

  /* =========================================================
     SEARCH
  ========================================================= */

  const filteredNotices =
    notices.filter((notice) => {
      const query =
        search
          .trim()
          .toLowerCase();

      if (!query) return true;

      return (
        notice.title
          .toLowerCase()
          .includes(query) ||
        notice.category
          .toLowerCase()
          .includes(query)
      );
    });

  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <div className="min-h-screen bg-slate-50/70 p-4 md:p-6 lg:p-8">

      <div className="mx-auto max-w-6xl space-y-6">

        {/* =====================================================
            HEADER
        ===================================================== */}

        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

          <div>

            <div className="mb-2 flex items-center gap-2">

              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-white shadow-lg shadow-primary/20">
                <BellRing
                  size={20}
                />
              </div>

              <span className="rounded-full bg-primary/10 px-3 py-1 text-[10px] font-black tracking-widest text-primary">
                NOTICE MANAGEMENT
              </span>

            </div>

            <h1 className="text-2xl font-black tracking-tight text-slate-800 md:text-3xl">
              {t(
                "noticeBoard.title"
              )}
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              মাদরাসার সকল নোটিশ তৈরি, সম্পাদনা ও পরিচালনা করুন।
            </p>

          </div>

          <button
            onClick={
              openCreateModal
            }
            className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-primary px-5 text-sm font-bold text-white shadow-lg shadow-primary/20 transition-all hover:-translate-y-0.5 hover:opacity-95"
          >
            <Plus size={19} />

            {t(
              "admin.addNotice"
            )}
          </button>

        </div>

        {/* =====================================================
            STATS
        ===================================================== */}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">

            <div className="flex items-center justify-between">

              <div>

                <p className="text-xs font-bold text-slate-400">
                  মোট নোটিশ
                </p>

                <p className="mt-2 text-3xl font-black text-slate-800">
                  {notices.length}
                </p>

              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 text-orange-500">
                <Megaphone
                  size={22}
                />
              </div>

            </div>

          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">

            <div className="flex items-center justify-between">

              <div>

                <p className="text-xs font-bold text-slate-400">
                  এই মাসের নোটিশ
                </p>

                <p className="mt-2 text-3xl font-black text-slate-800">
                  {
                    notices.filter(
                      (notice) =>
                        isCurrentMonth(
                          notice.date
                        )
                    ).length
                  }
                </p>

              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-500">
                <Calendar
                  size={22}
                />
              </div>

            </div>

          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">

            <div className="flex items-center justify-between">

              <div>

                <p className="text-xs font-bold text-slate-400">
                  সর্বশেষ নোটিশ
                </p>

                <p className="mt-2 max-w-[220px] truncate text-sm font-black text-slate-800">
                  {notices[0]
                    ?.title ||
                    "কোনো নোটিশ নেই"}
                </p>

              </div>

              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-500">
                <BellRing
                  size={22}
                />
              </div>

            </div>

          </div>

        </div>

        {/* =====================================================
            SEARCH
        ===================================================== */}

        <div className="relative">

          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            value={search}
            onChange={(e) =>
              setSearch(
                e.target.value
              )
            }
            placeholder="নোটিশের নাম অথবা ক্যাটাগরি দিয়ে খুঁজুন..."
            className="h-12 w-full rounded-2xl border border-slate-200 bg-white pl-11 pr-4 text-sm font-medium text-slate-700 outline-none transition-all placeholder:text-slate-400 focus:border-primary focus:ring-4 focus:ring-primary/10"
          />

        </div>

        {/* =====================================================
            NOTICE LIST
        ===================================================== */}

        <div className="space-y-3">

          {loading ? (

            <div className="flex min-h-[300px] items-center justify-center rounded-3xl border border-slate-200 bg-white">

              <div className="flex flex-col items-center gap-3">

                <Loader2
                  className="animate-spin text-primary"
                  size={30}
                />

                <p className="text-sm text-slate-400">
                  নোটিশ লোড হচ্ছে...
                </p>

              </div>

            </div>

          ) : filteredNotices.length ===
            0 ? (

            <div className="flex min-h-[300px] flex-col items-center justify-center rounded-3xl border border-slate-200 bg-white">

              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-50 text-orange-400">
                <Megaphone
                  size={28}
                />
              </div>

              <h3 className="font-bold text-slate-700">
                কোনো নোটিশ পাওয়া যায়নি
              </h3>

              <p className="mt-1 text-sm text-slate-400">
                নতুন নোটিশ যোগ করতে উপরের Add Notice button ব্যবহার করুন।
              </p>

            </div>

          ) : (

            filteredNotices.map(
              (notice) => (
                <motion.div
                  key={notice._id}
                  initial={{
                    opacity: 0,
                    y: 10,
                  }}
                  animate={{
                    opacity: 1,
                    y: 0,
                  }}
                  className="group rounded-3xl border border-slate-200 bg-white p-4 shadow-sm transition-all hover:border-primary/10 hover:shadow-md md:p-5"
                >

                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                    {/* LEFT */}

                    <div className="flex min-w-0 items-start gap-4">

                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-orange-50 text-orange-500">
                        <Megaphone
                          size={23}
                        />
                      </div>

                      <div className="min-w-0">

                        <div className="mb-2 flex flex-wrap items-center gap-2">

                          <span className="rounded-lg bg-primary/10 px-2.5 py-1 text-[10px] font-black text-primary">
                            {notice.category ||
                              "General"}
                          </span>

                        </div>

                        <h3 className="break-words text-base font-black text-slate-700 md:text-lg">
                          {notice.title}
                        </h3>

                        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-slate-400">

                          <span className="flex items-center gap-1.5">
                            <Calendar
                              size={14}
                            />

                            {formatDate(
                              notice.date
                            )}
                          </span>

                          {notice.createdAt && (
                            <span>
                              Added{" "}
                              {formatDate(
                                notice.createdAt
                              )}
                            </span>
                          )}

                        </div>

                      </div>

                    </div>

                    {/* ACTIONS */}

                    <div className="flex shrink-0 items-center gap-2 sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100">

                      <button
                        onClick={() =>
                          openEditModal(
                            notice
                          )
                        }
                        className="flex h-10 items-center gap-2 rounded-xl border border-slate-200 px-3 text-xs font-bold text-slate-500 transition-all hover:border-blue-100 hover:bg-blue-50 hover:text-blue-600"
                      >
                        <Edit
                          size={16}
                        />

                        <span className="hidden sm:inline">
                          Edit
                        </span>
                      </button>

                      <button
                        onClick={() =>
                          handleDelete(
                            notice._id
                          )
                        }
                        className="flex h-10 items-center gap-2 rounded-xl border border-slate-200 px-3 text-xs font-bold text-slate-500 transition-all hover:border-red-100 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2
                          size={16}
                        />

                        <span className="hidden sm:inline">
                          Delete
                        </span>
                      </button>

                    </div>

                  </div>

                </motion.div>
              )
            )

          )}

        </div>

      </div>

      {/* =======================================================
          CREATE / EDIT MODAL
      ======================================================= */}

      <AnimatePresence>

        {isModalOpen && (

          <motion.div
            initial={{
              opacity: 0,
            }}
            animate={{
              opacity: 1,
            }}
            exit={{
              opacity: 0,
            }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
            onClick={closeModal}
          >

            <motion.div
              initial={{
                opacity: 0,
                scale: 0.96,
                y: 15,
              }}
              animate={{
                opacity: 1,
                scale: 1,
                y: 0,
              }}
              exit={{
                opacity: 0,
                scale: 0.96,
                y: 15,
              }}
              onClick={(e) =>
                e.stopPropagation()
              }
              className="w-full max-w-xl overflow-hidden rounded-[28px] bg-white shadow-2xl"
            >

              {/* MODAL HEADER */}

              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 md:px-6">

                <div className="flex items-center gap-3">

                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-50 text-orange-500">
                    <Megaphone
                      size={21}
                    />
                  </div>

                  <div>

                    <h2 className="font-black text-slate-800">
                      {editingNotice
                        ? "নোটিশ সম্পাদনা করুন"
                        : "নতুন নোটিশ যোগ করুন"}
                    </h2>

                    <p className="mt-0.5 text-xs text-slate-400">
                      নোটিশের তথ্য পূরণ করুন
                    </p>

                  </div>

                </div>

                <button
                  onClick={
                    closeModal
                  }
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-500 transition hover:bg-slate-200"
                >
                  <X
                    size={18}
                  />
                </button>

              </div>

              {/* FORM */}

              <form
                onSubmit={
                  handleSubmit
                }
                className="space-y-5 p-5 md:p-6"
              >

                {/* TITLE */}

                <div>

                  <label className="mb-2 block text-xs font-black text-slate-600">
                    নোটিশের শিরোনাম
                    <span className="ml-1 text-red-500">
                      *
                    </span>
                  </label>

                  <div className="relative">

                    <Megaphone
                      size={17}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      type="text"
                      name="title"
                      value={
                        form.title
                      }
                      onChange={
                        handleChange
                      }
                      placeholder="যেমন: রমজানের পবিত্রতা রক্ষা ও মাদরাসা ছুটি"
                      className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50/50 pl-11 pr-4 text-sm font-medium text-slate-700 outline-none transition-all placeholder:text-slate-400 focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10"
                    />

                  </div>

                </div>

                {/* DATE + CATEGORY */}

                <div className="grid gap-5 sm:grid-cols-2">

                  {/* DATE */}

                  <div>

                    <label className="mb-2 block text-xs font-black text-slate-600">
                      নোটিশের তারিখ
                      <span className="ml-1 text-red-500">
                        *
                      </span>
                    </label>

                    <div className="relative">

                      <Calendar
                        size={17}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                      />

                      <input
                        type="date"
                        name="date"
                        value={
                          form.date
                        }
                        onChange={
                          handleChange
                        }
                        className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50/50 pl-11 pr-4 text-sm font-medium text-slate-700 outline-none transition-all focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10"
                      />

                    </div>

                  </div>

                  {/* CATEGORY */}

                  <div>

                    <label className="mb-2 block text-xs font-black text-slate-600">
                      ক্যাটাগরি
                    </label>

                    <div className="relative">

                      <Tag
                        size={17}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                      />

                      <select
                        name="category"
                        value={
                          form.category
                        }
                        onChange={
                          handleChange
                        }
                        className="h-12 w-full appearance-none rounded-2xl border border-slate-200 bg-slate-50/50 pl-11 pr-4 text-sm font-medium text-slate-700 outline-none transition-all focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10"
                      >
                        <option value="General">
                          General
                        </option>

                        <option value="Academic">
                          Academic
                        </option>

                        <option value="Admission">
                          Admission
                        </option>

                        <option value="Holiday">
                          Holiday
                        </option>

                        <option value="Exam">
                          Exam
                        </option>

                        <option value="Event">
                          Event
                        </option>

                        <option value="Important">
                          Important
                        </option>

                      </select>

                    </div>

                  </div>

                </div>

                {/* PREVIEW */}

                <div className="rounded-2xl border border-orange-100 bg-orange-50/50 p-4">

                  <p className="mb-3 text-[10px] font-black uppercase tracking-wider text-orange-500">
                    Preview
                  </p>

                  <div className="flex items-start gap-3">

                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-orange-500 shadow-sm">
                      <Megaphone
                        size={18}
                      />
                    </div>

                    <div className="min-w-0">

                      <h4 className="break-words text-sm font-black text-slate-700">
                        {form.title ||
                          "নোটিশের শিরোনাম এখানে দেখা যাবে"}
                      </h4>

                      <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-400">

                        <span className="flex items-center gap-1">
                          <Calendar
                            size={13}
                          />

                          {form.date
                            ? formatDate(
                                form.date
                              )
                            : "তারিখ"}
                        </span>

                        <span className="rounded-md bg-white px-2 py-1 font-bold text-primary">
                          {form.category ||
                            "General"}
                        </span>

                      </div>

                    </div>

                  </div>

                </div>

                {/* BUTTONS */}

                <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">

                  <button
                    type="button"
                    onClick={
                      closeModal
                    }
                    disabled={saving}
                    className="h-12 rounded-2xl border border-slate-200 px-5 text-sm font-bold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                  >
                    বাতিল
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-primary px-6 text-sm font-bold text-white shadow-lg shadow-primary/20 transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
                  >

                    {saving ? (
                      <Loader2
                        size={18}
                        className="animate-spin"
                      />
                    ) : (
                      <Save
                        size={18}
                      />
                    )}

                    {editingNotice
                      ? "আপডেট করুন"
                      : "নোটিশ যোগ করুন"}

                  </button>

                </div>

              </form>

            </motion.div>

          </motion.div>

        )}

      </AnimatePresence>
    </div>
  );
}

/* =========================================================
   HELPERS
========================================================= */

function getTodayDate() {
  const now =
    new Date();

  const year =
    now.getFullYear();

  const month =
    String(
      now.getMonth() + 1
    ).padStart(2, "0");

  const day =
    String(
      now.getDate()
    ).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatInputDate(
  date: string
) {
  if (!date) return "";

  const parsed =
    new Date(date);

  if (
    Number.isNaN(
      parsed.getTime()
    )
  ) {
    return "";
  }

  const year =
    parsed.getFullYear();

  const month =
    String(
      parsed.getMonth() + 1
    ).padStart(2, "0");

  const day =
    String(
      parsed.getDate()
    ).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatDate(
  date: string
) {
  if (!date) return "N/A";

  const parsed =
    new Date(date);

  if (
    Number.isNaN(
      parsed.getTime()
    )
  ) {
    return date;
  }

  return parsed.toLocaleDateString(
    "bn-BD",
    {
      day: "numeric",
      month: "long",
      year: "numeric",
    }
  );
}

function isCurrentMonth(
  date: string
) {
  const parsed =
    new Date(date);

  const now =
    new Date();

  return (
    parsed.getMonth() ===
      now.getMonth() &&
    parsed.getFullYear() ===
      now.getFullYear()
  );
}