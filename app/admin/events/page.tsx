"use client";

import React, { useEffect, useState } from "react";

import {
  Calendar,
  Plus,
  Trash2,
  Edit3,
  Clock,
  Save,
  X,
  Loader2,
  Search,
  CalendarDays,
  Sparkles,
} from "lucide-react";

import { toast } from "sonner";

import { motion, AnimatePresence } from "motion/react";

/* =========================================================
   TYPE
========================================================= */

interface EventItem {
  _id: string;
  tag: string;
  dateBn: string;
  dateEn: string;
  titleBn: string;
  titleEn: string;
  timeBn: string;
  timeEn: string;
  createdAt?: string;
  updatedAt?: string;
}

interface EventForm {
  tag: string;
  dateBn: string;
  dateEn: string;
  titleBn: string;
  titleEn: string;
  timeBn: string;
  timeEn: string;
}

/* =========================================================
   EMPTY FORM
========================================================= */

const emptyForm: EventForm = {
  tag: "📅",
  dateBn: "",
  dateEn: "",
  titleBn: "",
  titleEn: "",
  timeBn: "",
  timeEn: "",
};

/* =========================================================
   PAGE
========================================================= */

const AdminEventsPage = () => {
  const [events, setEvents] = useState<EventItem[]>([]);

  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);

  const [showAddForm, setShowAddForm] = useState(false);

  const [editingEvent, setEditingEvent] =
    useState<EventItem | null>(null);

  const [form, setForm] =
    useState<EventForm>(emptyForm);

  const [search, setSearch] = useState("");

  /* =========================================================
     FETCH EVENTS
  ========================================================= */

  const fetchEvents = async () => {
    try {
      setLoading(true);

      const res = await fetch("/api/events", {
        cache: "no-store",
      });

      const result = await res.json();

      if (!res.ok || !result.success) {
        throw new Error(
          result.message || "Failed to fetch events"
        );
      }

      setEvents(result.data || []);
    } catch (error) {
      console.error("FETCH EVENTS ERROR:", error);

      toast.error("ইভেন্ট লোড করা যায়নি");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  /* =========================================================
     OPEN ADD MODAL
  ========================================================= */

  const openAddModal = () => {
    setEditingEvent(null);

    setForm(emptyForm);

    setShowAddForm(true);
  };

  /* =========================================================
     OPEN EDIT MODAL
  ========================================================= */

  const openEditModal = (event: EventItem) => {
    setEditingEvent(event);

    setForm({
      tag: event.tag || "📅",
      dateBn: event.dateBn || "",
      dateEn: event.dateEn || "",
      titleBn: event.titleBn || "",
      titleEn: event.titleEn || "",
      timeBn: event.timeBn || "",
      timeEn: event.timeEn || "",
    });

    setShowAddForm(true);
  };

  /* =========================================================
     CLOSE MODAL
  ========================================================= */

  const closeModal = () => {
    if (saving) return;

    setShowAddForm(false);

    setEditingEvent(null);

    setForm(emptyForm);
  };

  /* =========================================================
     FORM CHANGE
  ========================================================= */

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  /* =========================================================
     SUBMIT
  ========================================================= */

  const handleSubmit = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();

    if (!form.dateBn.trim()) {
      toast.error("বাংলা তারিখ দিন");
      return;
    }

    if (!form.dateEn.trim()) {
      toast.error("English date দিন");
      return;
    }

    if (!form.titleBn.trim()) {
      toast.error("বাংলা শিরোনাম দিন");
      return;
    }

    if (!form.titleEn.trim()) {
      toast.error("English title দিন");
      return;
    }

    if (!form.timeBn.trim()) {
      toast.error("বাংলা সময় দিন");
      return;
    }

    if (!form.timeEn.trim()) {
      toast.error("English time দিন");
      return;
    }

    try {
      setSaving(true);

      const isEditing = !!editingEvent;

      const url = isEditing
        ? `/api/events/${editingEvent._id}`
        : "/api/events";

      const method = isEditing ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          tag: form.tag.trim() || "📅",
          dateBn: form.dateBn.trim(),
          dateEn: form.dateEn.trim(),
          titleBn: form.titleBn.trim(),
          titleEn: form.titleEn.trim(),
          timeBn: form.timeBn.trim(),
          timeEn: form.timeEn.trim(),
        }),
      });

      const result = await res.json();

      if (!res.ok || !result.success) {
        throw new Error(
          result.message || "Something went wrong"
        );
      }

      if (isEditing) {
        setEvents((prev) =>
          prev.map((event) =>
            event._id === editingEvent._id
              ? result.data
              : event
          )
        );

        toast.success(
          "ইভেন্ট সফলভাবে আপডেট হয়েছে"
        );
      } else {
        setEvents((prev) => [
          result.data,
          ...prev,
        ]);

        toast.success(
          "নতুন ইভেন্ট সফলভাবে যোগ হয়েছে"
        );
      }

      closeModal();
    } catch (error) {
      console.error(
        "SAVE EVENT ERROR:",
        error
      );

      toast.error(
        error instanceof Error
          ? error.message
          : "ইভেন্ট সংরক্ষণ করা যায়নি"
      );
    } finally {
      setSaving(false);
    }
  };

  /* =========================================================
     DELETE EVENT
  ========================================================= */

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm(
      "আপনি কি নিশ্চিতভাবে এই ইভেন্টটি ডিলিট করতে চান?"
    );

    if (!confirmed) return;

    try {
      const res = await fetch(
        `/api/events/${id}`,
        {
          method: "DELETE",
        }
      );

      const result = await res.json();

      if (!res.ok || !result.success) {
        throw new Error(
          result.message ||
            "Failed to delete event"
        );
      }

      setEvents((prev) =>
        prev.filter(
          (event) => event._id !== id
        )
      );

      toast.success(
        "ইভেন্ট সফলভাবে ডিলিট হয়েছে"
      );
    } catch (error) {
      console.error(
        "DELETE EVENT ERROR:",
        error
      );

      toast.error(
        "ইভেন্ট ডিলিট করা যায়নি"
      );
    }
  };

  /* =========================================================
     SEARCH
  ========================================================= */

  const filteredEvents = events.filter(
    (event) => {
      const query = search
        .trim()
        .toLowerCase();

      if (!query) return true;

      return (
        event.titleBn
          .toLowerCase()
          .includes(query) ||
        event.titleEn
          .toLowerCase()
          .includes(query) ||
        event.dateBn
          .toLowerCase()
          .includes(query) ||
        event.dateEn
          .toLowerCase()
          .includes(query)
      );
    }
  );

  /* =========================================================
     UI
  ========================================================= */

  return (
    <div className="min-h-screen bg-slate-50/70 p-4 md:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* =====================================================
            HEADER
        ===================================================== */}

        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

          <div>
            <div className="mb-2 flex items-center gap-2">

              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-secondary text-white shadow-lg shadow-secondary/20">
                <CalendarDays size={21} />
              </div>

              <span className="rounded-full bg-secondary/10 px-3 py-1 text-[10px] font-black tracking-widest text-secondary">
                EVENT MANAGEMENT
              </span>

            </div>

            <h1 className="text-2xl font-black tracking-tight text-slate-800 md:text-3xl">
              ইভেন্ট ম্যানেজমেন্ট
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              হোম পেজের Upcoming Events এখান থেকে পরিচালনা করুন।
            </p>
          </div>

          <button
            onClick={openAddModal}
            className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-secondary px-5 text-sm font-bold text-white shadow-lg shadow-secondary/20 transition-all hover:-translate-y-0.5 hover:opacity-95"
          >
            <Plus size={19} />
            নতুন ইভেন্ট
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
                  মোট ইভেন্ট
                </p>

                <p className="mt-2 text-3xl font-black text-slate-800">
                  {events.length}
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary/10 text-secondary">
                <Calendar size={22} />
              </div>

            </div>

          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">

            <div className="flex items-center justify-between">

              <div>
                <p className="text-xs font-bold text-slate-400">
                  সর্বশেষ যোগ করা
                </p>

                <p className="mt-2 max-w-[220px] truncate text-sm font-black text-slate-800">
                  {events[0]?.titleBn ||
                    "কোনো ইভেন্ট নেই"}
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-500">
                <Sparkles size={22} />
              </div>

            </div>

          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">

            <div className="flex items-center justify-between">

              <div>
                <p className="text-xs font-bold text-slate-400">
                  Search Result
                </p>

                <p className="mt-2 text-3xl font-black text-slate-800">
                  {filteredEvents.length}
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-500">
                <Search size={22} />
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
            type="text"
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
            placeholder="বাংলা বা English event name দিয়ে খুঁজুন..."
            className="h-12 w-full rounded-2xl border border-slate-200 bg-white pl-11 pr-4 text-sm font-medium text-slate-700 outline-none transition-all placeholder:text-slate-400 focus:border-secondary focus:ring-4 focus:ring-secondary/10"
          />

        </div>

        {/* =====================================================
            EVENT LIST
        ===================================================== */}

        {loading ? (

          <div className="flex min-h-[350px] items-center justify-center rounded-3xl border border-slate-200 bg-white">

            <div className="flex flex-col items-center gap-3">

              <Loader2
                size={30}
                className="animate-spin text-secondary"
              />

              <p className="text-sm text-slate-400">
                ইভেন্ট লোড হচ্ছে...
              </p>

            </div>

          </div>

        ) : filteredEvents.length === 0 ? (

          <div className="flex min-h-[350px] flex-col items-center justify-center rounded-3xl border border-slate-200 bg-white">

            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-secondary/10 text-secondary">
              <Calendar size={30} />
            </div>

            <h3 className="font-bold text-slate-700">
              কোনো ইভেন্ট পাওয়া যায়নি
            </h3>

            <p className="mt-1 text-center text-sm text-slate-400">
              নতুন ইভেন্ট যোগ করতে উপরের button ব্যবহার করুন।
            </p>

          </div>

        ) : (

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">

            {filteredEvents.map(
              (event) => (
                <motion.div
                  key={event._id}
                  initial={{
                    opacity: 0,
                    y: 10,
                  }}
                  animate={{
                    opacity: 1,
                    y: 0,
                  }}
                  className="group overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition-all hover:border-secondary/20 hover:shadow-lg"
                >

                  {/* TOP */}

                  <div className="flex items-center justify-between border-b border-slate-100 bg-secondary/5 p-4">

                    <div className="flex items-center gap-3">

                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-2xl shadow-sm">
                        {event.tag}
                      </div>

                      <div>
                        <p className="text-[10px] font-black uppercase tracking-wider text-secondary">
                          Event
                        </p>

                        <p className="text-xs font-bold text-slate-400">
                          {event.dateEn}
                        </p>
                      </div>

                    </div>

                    <div className="flex gap-2 sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100">

                      <button
                        onClick={() =>
                          openEditModal(
                            event
                          )
                        }
                        className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-blue-600 shadow-sm transition hover:bg-blue-50"
                        title="Edit"
                      >
                        <Edit3
                          size={16}
                        />
                      </button>

                      <button
                        onClick={() =>
                          handleDelete(
                            event._id
                          )
                        }
                        className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-red-600 shadow-sm transition hover:bg-red-50"
                        title="Delete"
                      >
                        <Trash2
                          size={16}
                        />
                      </button>

                    </div>

                  </div>

                  {/* CONTENT */}

                  <div className="space-y-4 p-5">

                    <div>

                      <h3 className="text-lg font-black text-slate-800">
                        {event.titleBn}
                      </h3>

                      <p className="mt-1 text-sm font-medium text-slate-400">
                        {event.titleEn}
                      </p>

                    </div>

                    <div className="flex flex-wrap gap-2">

                      <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs font-bold text-slate-500">
                        <Calendar
                          size={14}
                          className="text-secondary"
                        />

                        <span>
                          {event.dateBn}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs font-bold text-slate-500">
                        <Clock
                          size={14}
                          className="text-secondary"
                        />

                        <span>
                          {event.timeBn}
                        </span>
                      </div>

                    </div>

                    <div className="border-t border-slate-100 pt-3">

                      <div className="flex items-center justify-between text-xs text-slate-400">

                        <span>
                          {event.dateEn}
                        </span>

                        <span>
                          {event.timeEn}
                        </span>

                      </div>

                    </div>

                  </div>

                </motion.div>
              )
            )}

          </div>

        )}

      </div>

      {/* =====================================================
          ADD / EDIT MODAL
      ===================================================== */}

      <AnimatePresence>

        {showAddForm && (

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
            onClick={closeModal}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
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
              className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[28px] bg-white shadow-2xl"
            >

              {/* MODAL HEADER */}

              <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-5 py-4 md:px-6">

                <div className="flex items-center gap-3">

                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-secondary/10 text-secondary">
                    <Calendar size={21} />
                  </div>

                  <div>

                    <h2 className="font-black text-slate-800">
                      {editingEvent
                        ? "ইভেন্ট সম্পাদনা করুন"
                        : "নতুন ইভেন্ট যোগ করুন"}
                    </h2>

                    <p className="mt-0.5 text-xs text-slate-400">
                      Event-এর সকল তথ্য পূরণ করুন
                    </p>

                  </div>

                </div>

                <button
                  onClick={closeModal}
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-500 transition hover:bg-slate-200"
                >
                  <X size={18} />
                </button>

              </div>

              {/* FORM */}

              <form
                onSubmit={handleSubmit}
                className="space-y-5 p-5 md:p-6"
              >

                {/* TAG */}

                <div>

                  <label className="mb-2 block text-xs font-black text-slate-600">
                    ইমোজি / ট্যাগ
                  </label>

                  <input
                    type="text"
                    name="tag"
                    value={form.tag}
                    onChange={handleChange}
                    placeholder="📅"
                    className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50/50 px-4 text-lg outline-none transition focus:border-secondary focus:bg-white focus:ring-4 focus:ring-secondary/10"
                  />

                </div>

                {/* DATE */}

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                  <div>

                    <label className="mb-2 block text-xs font-black text-slate-600">
                      তারিখ — বাংলা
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
                        type="text"
                        name="dateBn"
                        value={form.dateBn}
                        onChange={handleChange}
                        placeholder="১০ এপ্রিল"
                        className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50/50 pl-11 pr-4 text-sm font-medium outline-none transition focus:border-secondary focus:bg-white focus:ring-4 focus:ring-secondary/10"
                      />

                    </div>

                  </div>

                  <div>

                    <label className="mb-2 block text-xs font-black text-slate-600">
                      Date — English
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
                        type="text"
                        name="dateEn"
                        value={form.dateEn}
                        onChange={handleChange}
                        placeholder="10 April"
                        className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50/50 pl-11 pr-4 text-sm font-medium outline-none transition focus:border-secondary focus:bg-white focus:ring-4 focus:ring-secondary/10"
                      />

                    </div>

                  </div>

                </div>

                {/* TITLE */}

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                  <div>

                    <label className="mb-2 block text-xs font-black text-slate-600">
                      শিরোনাম — বাংলা
                      <span className="ml-1 text-red-500">
                        *
                      </span>
                    </label>

                    <input
                      type="text"
                      name="titleBn"
                      value={form.titleBn}
                      onChange={handleChange}
                      placeholder="বার্ষিক ক্রীড়া প্রতিযোগিতা"
                      className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50/50 px-4 text-sm font-medium outline-none transition focus:border-secondary focus:bg-white focus:ring-4 focus:ring-secondary/10"
                    />

                  </div>

                  <div>

                    <label className="mb-2 block text-xs font-black text-slate-600">
                      Title — English
                      <span className="ml-1 text-red-500">
                        *
                      </span>
                    </label>

                    <input
                      type="text"
                      name="titleEn"
                      value={form.titleEn}
                      onChange={handleChange}
                      placeholder="Annual Sports Day"
                      className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50/50 px-4 text-sm font-medium outline-none transition focus:border-secondary focus:bg-white focus:ring-4 focus:ring-secondary/10"
                    />

                  </div>

                </div>

                {/* TIME */}

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                  <div>

                    <label className="mb-2 block text-xs font-black text-slate-600">
                      সময় — বাংলা
                      <span className="ml-1 text-red-500">
                        *
                      </span>
                    </label>

                    <div className="relative">

                      <Clock
                        size={17}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                      />

                      <input
                        type="text"
                        name="timeBn"
                        value={form.timeBn}
                        onChange={handleChange}
                        placeholder="সকাল ৯:০০"
                        className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50/50 pl-11 pr-4 text-sm font-medium outline-none transition focus:border-secondary focus:bg-white focus:ring-4 focus:ring-secondary/10"
                      />

                    </div>

                  </div>

                  <div>

                    <label className="mb-2 block text-xs font-black text-slate-600">
                      Time — English
                      <span className="ml-1 text-red-500">
                        *
                      </span>
                    </label>

                    <div className="relative">

                      <Clock
                        size={17}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                      />

                      <input
                        type="text"
                        name="timeEn"
                        value={form.timeEn}
                        onChange={handleChange}
                        placeholder="9:00 AM"
                        className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50/50 pl-11 pr-4 text-sm font-medium outline-none transition focus:border-secondary focus:bg-white focus:ring-4 focus:ring-secondary/10"
                      />

                    </div>

                  </div>

                </div>

                {/* PREVIEW */}

                <div className="rounded-2xl border border-secondary/10 bg-secondary/5 p-4">

                  <p className="mb-3 text-[10px] font-black uppercase tracking-wider text-secondary">
                    Event Preview
                  </p>

                  <div className="flex items-start gap-4">

                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-2xl shadow-sm">
                      {form.tag || "📅"}
                    </div>

                    <div className="min-w-0">

                      <h3 className="break-words font-black text-slate-800">
                        {form.titleBn ||
                          "ইভেন্টের নাম এখানে দেখা যাবে"}
                      </h3>

                      <p className="mt-1 break-words text-sm text-slate-400">
                        {form.titleEn ||
                          "Event title will appear here"}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-2">

                        <span className="flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1.5 text-xs font-bold text-slate-500">
                          <Calendar
                            size={13}
                            className="text-secondary"
                          />

                          {form.dateBn ||
                            "তারিখ"}
                        </span>

                        <span className="flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1.5 text-xs font-bold text-slate-500">
                          <Clock
                            size={13}
                            className="text-secondary"
                          />

                          {form.timeBn ||
                            "সময়"}
                        </span>

                      </div>

                    </div>

                  </div>

                </div>

                {/* BUTTONS */}

                <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">

                  <button
                    type="button"
                    onClick={closeModal}
                    disabled={saving}
                    className="h-12 rounded-2xl border border-slate-200 px-5 text-sm font-bold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                  >
                    বাতিল
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-secondary px-6 text-sm font-bold text-white shadow-lg shadow-secondary/20 transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
                  >

                    {saving ? (
                      <Loader2
                        size={18}
                        className="animate-spin"
                      />
                    ) : (
                      <Save size={18} />
                    )}

                    {editingEvent
                      ? "ইভেন্ট আপডেট করুন"
                      : "ইভেন্ট পাবলিশ করুন"}

                  </button>

                </div>

              </form>

            </motion.div>

          </motion.div>

        )}

      </AnimatePresence>
    </div>
  );
};

export default AdminEventsPage;