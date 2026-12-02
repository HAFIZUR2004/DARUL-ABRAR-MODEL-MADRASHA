
"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  CalendarDays,
  CalendarPlus,
  CheckCircle2,
  Clock3,
  Edit3,
  Loader2,
  Plus,
  RefreshCw,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";

interface Student {
  _id: string;
  studentId?: string;
  studentNameEn?: string;
  admissionClass?: string;
  status?: string;
}

interface RoutineItem {
  _id?: string;
  admissionClass: string;
  subject: string;
  subjectBn: string;
  examDate: string;
  startTime: string;
  endTime: string;
  room: string;
  note: string;
}

interface Exam {
  _id: string;
  examName: string;
  examNameBn?: string;
  session: string;
  startDate?: string;
  endDate?: string;
  status: "active" | "inactive";
  instructions?: string[];
  routine: RoutineItem[];
  createdAt?: string;
  updatedAt?: string;
}

interface ExamForm {
  examName: string;
  examNameBn: string;
  session: string;
  startDate: string;
  endDate: string;
  status: "active" | "inactive";
}

const emptyExamForm = (): ExamForm => ({
  examName: "",
  examNameBn: "",
  session: String(new Date().getFullYear()),
  startDate: "",
  endDate: "",
  status: "active",
});

const emptyRoutine = (): RoutineItem => ({
  admissionClass: "",
  subject: "",
  subjectBn: "",
  examDate: "",
  startTime: "",
  endTime: "",
  room: "",
  note: "",
});

function getInputDate(value?: string) {
  if (!value) return "";

  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value;
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatDate(value?: string) {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function normalizeClass(value: unknown) {
  return String(value ?? "").trim();
}

function sortClasses(values: string[]) {
  const unique = new Map<string, string>();

  values.forEach((value) => {
    const cleaned = normalizeClass(value);
    if (!cleaned) return;

    const key = cleaned.toLowerCase();
    if (!unique.has(key)) unique.set(key, cleaned);
  });

  return [...unique.values()].sort((a, b) =>
    a.localeCompare(b, undefined, {
      numeric: true,
      sensitivity: "base",
    })
  );
}

function normalizeRoutine(item: RoutineItem): RoutineItem {
  return {
    ...(item._id ? { _id: item._id } : {}),
    admissionClass: item.admissionClass || "",
    subject: item.subject || "",
    subjectBn: item.subjectBn || "",
    examDate: getInputDate(item.examDate),
    startTime: String(item.startTime || "").slice(0, 5),
    endTime: String(item.endTime || "").slice(0, 5),
    room: item.room || "",
    note: item.note || "",
  };
}

export default function ExaminationsPage() {
  const [exams, setExams] = useState<Exam[]>([]);
  const [studentClasses, setStudentClasses] = useState<string[]>([]);
  const [classesLoading, setClassesLoading] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [examForm, setExamForm] = useState<ExamForm>(emptyExamForm());
  const [routineForm, setRoutineForm] =
    useState<RoutineItem>(emptyRoutine());
  const [routineList, setRoutineList] = useState<RoutineItem[]>([]);

  const fetchStudentClasses = useCallback(async () => {
    setClassesLoading(true);

    try {
      const response = await fetch("/api/students", {
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error("Could not load classes from Student page.");
      }

      const data = await response.json();

      const students: Student[] = Array.isArray(data)
        ? data
        : Array.isArray(data?.students)
          ? data.students
          : Array.isArray(data?.data)
            ? data.data
            : Array.isArray(data?.students?.data)
              ? data.students.data
              : [];

      const classes = sortClasses(
        students
          .filter(
            (student) =>
              String(student.status || "active").toLowerCase() !==
              "inactive"
          )
          .map((student) => student.admissionClass || "")
      );

      setStudentClasses(classes);
    } catch (error) {
      console.error("Student classes error:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to load student classes."
      );
      setStudentClasses([]);
    } finally {
      setClassesLoading(false);
    }
  }, []);

  const fetchExams = useCallback(async () => {
    setLoading(true);

    try {
      const response = await fetch("/api/exams", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.message || "Failed to load examinations.");
      }

      const list: Exam[] = Array.isArray(data)
        ? data
        : Array.isArray(data?.exams)
          ? data.exams
          : Array.isArray(data?.data)
            ? data.data
            : [];

      setExams(list);
    } catch (error) {
      console.error("Examinations error:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to load examinations."
      );
      setExams([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchStudentClasses();
    void fetchExams();
  }, [fetchStudentClasses, fetchExams]);

  const existingClasses = useMemo(
    () =>
      sortClasses([
        ...studentClasses,
        ...routineList.map((item) => item.admissionClass),
      ]),
    [studentClasses, routineList]
  );

  const closeForm = () => {
    if (saving) return;

    setShowForm(false);
    setEditingId(null);
    setExamForm(emptyExamForm());
    setRoutineForm(emptyRoutine());
    setRoutineList([]);
  };

  const openNewExam = () => {
    setEditingId(null);
    setExamForm(emptyExamForm());
    setRoutineForm(emptyRoutine());
    setRoutineList([]);
    setShowForm(true);
  };

  const openEditExam = (exam: Exam) => {
    setEditingId(exam._id);

    setExamForm({
      examName: exam.examName || "",
      examNameBn: exam.examNameBn || "",
      session: exam.session || "",
      startDate: getInputDate(exam.startDate),
      endDate: getInputDate(exam.endDate),
      status: exam.status === "inactive" ? "inactive" : "active",
    });

    const existingRoutine = Array.isArray(exam.routine)
      ? exam.routine.map(normalizeRoutine)
      : [];

    setRoutineList(existingRoutine);
    setRoutineForm(emptyRoutine());
    setShowForm(true);
  };

  const addRoutine = () => {
    const item = {
      ...routineForm,
      admissionClass: routineForm.admissionClass.trim(),
      subject: routineForm.subject.trim(),
      subjectBn: routineForm.subjectBn.trim(),
      room: routineForm.room.trim(),
      note: routineForm.note.trim(),
    };

    if (!item.admissionClass) {
      toast.error("Please select a class.");
      return;
    }

    if (!item.subject) {
      toast.error("Please enter a subject.");
      return;
    }

    if (!item.examDate) {
      toast.error("Please select the examination date.");
      return;
    }

    if (!item.startTime || !item.endTime) {
      toast.error("Please select both start and end times.");
      return;
    }

    // HTML time inputs use 24-hour HH:mm values.
    if (item.startTime >= item.endTime) {
      toast.error("End time must be after start time.");
      return;
    }

    const sameSubject = routineList.some(
      (routine) =>
        routine.admissionClass.toLowerCase() ===
          item.admissionClass.toLowerCase() &&
        routine.examDate === item.examDate &&
        routine.subject.toLowerCase() === item.subject.toLowerCase()
    );

    if (sameSubject) {
      toast.error("This subject is already added for this class and date.");
      return;
    }

    setRoutineList((previous) => [...previous, item]);
    setRoutineForm(emptyRoutine());
    toast.success(`${item.subject} added to routine.`);
  };

  const removeRoutine = (index: number) => {
    setRoutineList((previous) =>
      previous.filter((_, itemIndex) => itemIndex !== index)
    );
    toast.success("Subject removed from routine.");
  };

  const saveExam = async () => {
    if (!examForm.examName.trim()) {
      toast.error("Exam name is required.");
      return;
    }

    if (!examForm.session.trim()) {
      toast.error("Session is required.");
      return;
    }

    if (
      examForm.startDate &&
      examForm.endDate &&
      examForm.startDate > examForm.endDate
    ) {
      toast.error("End date cannot be before start date.");
      return;
    }

    if (routineList.length === 0) {
      toast.error("Please add at least one subject to the routine.");
      return;
    }

    const invalidRoutine = routineList.find(
      (item) =>
        !item.admissionClass ||
        !item.subject ||
        !item.examDate ||
        !item.startTime ||
        !item.endTime ||
        item.startTime >= item.endTime
    );

    if (invalidRoutine) {
      toast.error(
        `Check the date and times for ${invalidRoutine.subject || "a subject"}.`
      );
      return;
    }

    const payload = {
      examName: examForm.examName.trim(),
      examNameBn: examForm.examNameBn.trim(),
      session: examForm.session.trim(),
      startDate: examForm.startDate || undefined,
      endDate: examForm.endDate || undefined,
      status: examForm.status,
      instructions: [],
      routine: routineList.map((item) => ({
        ...(item._id ? { _id: item._id } : {}),
        admissionClass: item.admissionClass.trim(),
        subject: item.subject.trim(),
        subjectBn: item.subjectBn.trim(),
        examDate: item.examDate,
        startTime: item.startTime,
        endTime: item.endTime,
        room: item.room.trim(),
        note: item.note.trim(),
      })),
    };

    setSaving(true);

    try {
      const url = editingId
        ? `/api/exams/${editingId}`
        : "/api/exams";

      const response = await fetch(url, {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.message || "Failed to save examination."
        );
      }

      toast.success(
        editingId
          ? "Examination updated successfully."
          : "Examination created successfully."
      );

      setShowForm(false);
      setEditingId(null);
      setExamForm(emptyExamForm());
      setRoutineForm(emptyRoutine());
      setRoutineList([]);

      await fetchExams();
    } catch (error) {
      console.error("Save examination error:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to save examination."
      );
    } finally {
      setSaving(false);
    }
  };

  const deleteExam = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this examination?")) {
      return;
    }

    setDeletingId(id);

    try {
      const response = await fetch(`/api/exams/${id}`, {
        method: "DELETE",
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data?.message || "Failed to delete examination.");
      }

      setExams((previous) => previous.filter((exam) => exam._id !== id));
      toast.success("Examination deleted successfully.");
    } catch (error) {
      console.error("Delete examination error:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to delete examination."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const updateRoutineField = <K extends keyof RoutineItem>(
    field: K,
    value: RoutineItem[K]
  ) => {
    setRoutineForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const updateExamField = <K extends keyof ExamForm>(
    field: K,
    value: ExamForm[K]
  ) => {
    setExamForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-7">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-emerald-100 p-3 text-emerald-700">
                <CalendarDays size={24} />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">
                  Examinations
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                  Manage examinations and class-wise examination routines.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => {
                void fetchStudentClasses();
                void fetchExams();
              }}
              disabled={loading || classesLoading}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={
                  loading || classesLoading ? "animate-spin" : ""
                }
              />
              Refresh
            </button>

            <button
              onClick={openNewExam}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-800"
            >
              <Plus size={17} />
              Create Examination
            </button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Total Examinations</p>
            <p className="mt-2 text-3xl font-bold text-slate-900">
              {exams.length}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Active Examinations</p>
            <p className="mt-2 text-3xl font-bold text-emerald-700">
              {exams.filter((exam) => exam.status === "active").length}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Student Classes</p>
            <p className="mt-2 text-3xl font-bold text-slate-900">
              {classesLoading ? "…" : studentClasses.length}
            </p>
          </div>
        </div>

        {showForm && (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-200 p-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {editingId ? "Edit Examination" : "Create Examination"}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Enter exam details and add subjects to the routine.
                </p>
              </div>

              <button
                onClick={closeForm}
                disabled={saving}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-7 p-5">
              <section>
                <h3 className="mb-4 flex items-center gap-2 font-bold text-slate-800">
                  <CalendarPlus size={19} className="text-emerald-700" />
                  Examination Information
                </h3>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-semibold text-slate-700">
                      Examination Name *
                    </span>
                    <input
                      value={examForm.examName}
                      onChange={(e) =>
                        updateExamField("examName", e.target.value)
                      }
                      placeholder="Half Yearly Examination"
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                      required
                    />
                  </label>

                  <label className="block">
                    <span className="mb-1.5 block text-sm font-semibold text-slate-700">
                      Examination Name (Bangla)
                    </span>
                    <input
                      value={examForm.examNameBn}
                      onChange={(e) =>
                        updateExamField("examNameBn", e.target.value)
                      }
                      placeholder="অর্ধবার্ষিক পরীক্ষা"
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                    />
                  </label>

                  <label className="block">
                    <span className="mb-1.5 block text-sm font-semibold text-slate-700">
                      Session *
                    </span>
                    <input
                      value={examForm.session}
                      onChange={(e) =>
                        updateExamField("session", e.target.value)
                      }
                      placeholder="2026"
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                      required
                    />
                  </label>

                  <label className="block">
                    <span className="mb-1.5 block text-sm font-semibold text-slate-700">
                      Start Date
                    </span>
                    <input
                      type="date"
                      value={examForm.startDate}
                      onChange={(e) =>
                        updateExamField("startDate", e.target.value)
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                    />
                  </label>

                  <label className="block">
                    <span className="mb-1.5 block text-sm font-semibold text-slate-700">
                      End Date
                    </span>
                    <input
                      type="date"
                      value={examForm.endDate}
                      min={examForm.startDate || undefined}
                      onChange={(e) =>
                        updateExamField("endDate", e.target.value)
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                    />
                  </label>

                  <label className="block">
                    <span className="mb-1.5 block text-sm font-semibold text-slate-700">
                      Status
                    </span>
                    <select
                      value={examForm.status}
                      onChange={(e) =>
                        updateExamField(
                          "status",
                          e.target.value as "active" | "inactive"
                        )
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </label>
                </div>
              </section>

              <section className="border-t border-slate-100 pt-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-700">
                      <BookOpen size={22} />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900">
                        Class-wise Examination Routine
                      </h3>
                      <p className="text-sm text-slate-500">
                        Select a class from the classes found in Student
                        Management.
                      </p>
                    </div>
                  </div>

                  <span className="rounded-full bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-800">
                    {routineList.length} Subject
                    {routineList.length === 1 ? "" : "s"} Added
                  </span>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 md:p-5">
                  <div className="mb-4">
                    <h4 className="font-bold text-slate-900">
                      Add Subject to Routine
                    </h4>
                    <p className="mt-1 text-sm text-slate-500">
                      Complete the details and add one subject at a time.
                    </p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <label className="block">
                      <span className="mb-1.5 block text-sm font-semibold text-slate-700">
                        Class *
                      </span>
                      <select
                        value={routineForm.admissionClass}
                        onChange={(e) =>
                          updateRoutineField(
                            "admissionClass",
                            e.target.value
                          )
                        }
                        disabled={classesLoading}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 outline-none focus:border-emerald-500 disabled:opacity-60"
                      >
                        <option value="">
                          {classesLoading
                            ? "Loading classes..."
                            : studentClasses.length
                              ? "Select Class"
                              : "No student classes found"}
                        </option>

                        {existingClasses.map((className) => (
                          <option key={className} value={className}>
                            {className}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="block">
                      <span className="mb-1.5 block text-sm font-semibold text-slate-700">
                        Subject *
                      </span>
                      <input
                        value={routineForm.subject}
                        onChange={(e) =>
                          updateRoutineField("subject", e.target.value)
                        }
                        placeholder="Mathematics"
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 outline-none focus:border-emerald-500"
                      />
                    </label>

                    <label className="block">
                      <span className="mb-1.5 block text-sm font-semibold text-slate-700">
                        Subject Bangla
                      </span>
                      <input
                        value={routineForm.subjectBn}
                        onChange={(e) =>
                          updateRoutineField("subjectBn", e.target.value)
                        }
                        placeholder="গণিত"
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 outline-none focus:border-emerald-500"
                      />
                    </label>

                    <label className="block">
                      <span className="mb-1.5 block text-sm font-semibold text-slate-700">
                        Exam Date *
                      </span>
                      <input
                        type="date"
                        value={routineForm.examDate}
                        onChange={(e) =>
                          updateRoutineField("examDate", e.target.value)
                        }
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 outline-none focus:border-emerald-500"
                      />
                    </label>

                    <label className="block">
                      <span className="mb-1.5 block text-sm font-semibold text-slate-700">
                        Start Time *
                      </span>
                      <input
                        type="time"
                        value={routineForm.startTime}
                        onChange={(e) =>
                          updateRoutineField("startTime", e.target.value)
                        }
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 outline-none focus:border-emerald-500"
                      />
                    </label>

                    <label className="block">
                      <span className="mb-1.5 block text-sm font-semibold text-slate-700">
                        End Time *
                      </span>
                      <input
                        type="time"
                        value={routineForm.endTime}
                        min={routineForm.startTime || undefined}
                        onChange={(e) =>
                          updateRoutineField("endTime", e.target.value)
                        }
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 outline-none focus:border-emerald-500"
                      />
                    </label>

                    <label className="block">
                      <span className="mb-1.5 block text-sm font-semibold text-slate-700">
                        Room
                      </span>
                      <input
                        value={routineForm.room}
                        onChange={(e) =>
                          updateRoutineField("room", e.target.value)
                        }
                        placeholder="Room 101"
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 outline-none focus:border-emerald-500"
                      />
                    </label>

                    <label className="block">
                      <span className="mb-1.5 block text-sm font-semibold text-slate-700">
                        Note
                      </span>
                      <input
                        value={routineForm.note}
                        onChange={(e) =>
                          updateRoutineField("note", e.target.value)
                        }
                        placeholder="Bring necessary materials"
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 outline-none focus:border-emerald-500"
                      />
                    </label>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-3">
                    <button
                      onClick={addRoutine}
                      disabled={classesLoading || studentClasses.length === 0}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Plus size={18} />
                      Add Subject
                    </button>

                    <button
                      onClick={() => setRoutineForm(emptyRoutine())}
                      className="rounded-xl bg-white px-5 py-3 font-semibold text-slate-600 hover:bg-slate-100"
                    >
                      Reset Fields
                    </button>
                  </div>
                </div>

                <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200">
                  {routineList.length === 0 ? (
                    <div className="px-5 py-12 text-center">
                      <BookOpen
                        size={36}
                        className="mx-auto text-slate-300"
                      />
                      <p className="mt-3 font-semibold text-slate-700">
                        No subject added yet.
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        Select a class, enter the subject and add it to the
                        routine.
                      </p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[900px] text-left text-sm">
                        <thead className="bg-slate-100 text-xs uppercase text-slate-600">
                          <tr>
                            <th className="px-4 py-3">Class</th>
                            <th className="px-4 py-3">Subject</th>
                            <th className="px-4 py-3">Date</th>
                            <th className="px-4 py-3">Time</th>
                            <th className="px-4 py-3">Room</th>
                            <th className="px-4 py-3 text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {routineList.map((item, index) => (
                            <tr key={`${item.subject}-${index}`}>
                              <td className="px-4 py-3 font-semibold text-slate-800">
                                {item.admissionClass}
                              </td>
                              <td className="px-4 py-3">
                                <p className="font-semibold text-slate-800">
                                  {item.subject}
                                </p>
                                {item.subjectBn && (
                                  <p className="text-xs text-slate-500">
                                    {item.subjectBn}
                                  </p>
                                )}
                              </td>
                              <td className="px-4 py-3 text-slate-600">
                                {formatDate(item.examDate)}
                              </td>
                              <td className="px-4 py-3 text-slate-600">
                                {item.startTime} – {item.endTime}
                              </td>
                              <td className="px-4 py-3 text-slate-600">
                                {item.room || "—"}
                              </td>
                              <td className="px-4 py-3 text-right">
                                <button
                                  onClick={() => removeRoutine(index)}
                                  className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                                  aria-label="Remove subject"
                                >
                                  <Trash2 size={17} />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </section>

              <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-5">
                <button
                  onClick={closeForm}
                  disabled={saving}
                  className="rounded-xl border border-slate-200 px-5 py-3 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  onClick={saveExam}
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-6 py-3 font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
                >
                  {saving ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : (
                    <CheckCircle2 size={18} />
                  )}
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Update Examination"
                      : "Save Examination"}
                </button>
              </div>
            </div>
          </div>
        )}

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Examination List
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                View, edit or delete examinations and their routines.
              </p>
            </div>

            <span className="rounded-full bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-700">
              {exams.length} examination{exams.length === 1 ? "" : "s"}
            </span>
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-3 py-16 text-slate-500">
              <Loader2 size={22} className="animate-spin" />
              Loading examinations...
            </div>
          ) : exams.length === 0 ? (
            <div className="px-5 py-16 text-center">
              <CalendarDays
                size={38}
                className="mx-auto text-slate-300"
              />
              <p className="mt-3 font-semibold text-slate-800">
                No examinations found
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Create an examination to get started.
              </p>
              <button
                onClick={openNewExam}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
              >
                <Plus size={17} />
                Create Examination
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {exams.map((exam) => (
                <article key={exam._id} className="p-5 md:p-6">
                  <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                    <div className="flex min-w-0 gap-3">
                      <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
                        <BookOpen size={22} />
                      </div>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-base font-bold text-slate-900">
                            {exam.examName}
                          </h3>
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                              exam.status === "active"
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {exam.status === "active" ? "Active" : "Inactive"}
                          </span>
                        </div>

                        {exam.examNameBn && (
                          <p className="mt-1 text-sm text-slate-500">
                            {exam.examNameBn}
                          </p>
                        )}

                        <p className="mt-2 text-sm text-slate-500">
                          Session: {exam.session || "—"}
                          {" · "}
                          {Array.isArray(exam.routine)
                            ? exam.routine.length
                            : 0}{" "}
                          subjects
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          {formatDate(exam.startDate)} –{" "}
                          {formatDate(exam.endDate)}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 gap-2">
                      <button
                        onClick={() => openEditExam(exam)}
                        className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <Edit3 size={16} />
                        Edit
                      </button>

                      <button
                        onClick={() => void deleteExam(exam._id)}
                        disabled={deletingId === exam._id}
                        className="inline-flex items-center gap-2 rounded-xl border border-red-100 px-3.5 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                      >
                        {deletingId === exam._id ? (
                          <Loader2 size={16} className="animate-spin" />
                        ) : (
                          <Trash2 size={16} />
                        )}
                        Delete
                      </button>
                    </div>
                  </div>

                  {Array.isArray(exam.routine) && exam.routine.length > 0 && (
                    <div className="mt-5 overflow-x-auto rounded-xl border border-slate-200">
                      <table className="w-full min-w-[700px] text-left text-sm">
                        <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                          <tr>
                            <th className="px-4 py-3">Class</th>
                            <th className="px-4 py-3">Subject</th>
                            <th className="px-4 py-3">Date</th>
                            <th className="px-4 py-3">Time</th>
                            <th className="px-4 py-3">Room</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {exam.routine.map((item, index) => (
                            <tr key={item._id || `${item.subject}-${index}`}>
                              <td className="px-4 py-3 font-medium text-slate-800">
                                {item.admissionClass}
                              </td>
                              <td className="px-4 py-3 text-slate-700">
                                <p>{item.subject}</p>
                                {item.subjectBn && (
                                  <p className="text-xs text-slate-500">
                                    {item.subjectBn}
                                  </p>
                                )}
                              </td>
                              <td className="px-4 py-3 text-slate-600">
                                {formatDate(item.examDate)}
                              </td>
                              <td className="px-4 py-3 text-slate-600">
                                <span className="inline-flex items-center gap-1.5">
                                  <Clock3 size={14} />
                                  {item.startTime} – {item.endTime}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-slate-600">
                                {item.room || "—"}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
