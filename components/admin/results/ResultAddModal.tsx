"use client";

import React, { useEffect, useState } from "react";
import {
  X,
  Search,
  Loader2,
  Plus,
  Trash2,
  Save,
  User,
  CheckCircle2,
  GraduationCap,
  ChevronDown,
} from "lucide-react";
import { toast } from "sonner";

export interface SubjectMark {
  subjectName: string;
  fullMarks: number;
  obtainedMarks: number;
  grade?: string;
}

export interface ResultData {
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
  department?: string;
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

interface StudentInfo {
  _id: string;
  studentId: string;
  studentNameEn: string;
  studentNameBn: string;
  fatherName: string;
  motherName: string;
  studentPhoto?: string;
  admissionClass: string;
  department?: string;
  section?: string;
  rollNo?: string;
}

interface SubjectOption {
  _id?: string;
  subjectName: string;
  name?: string;
  admissionClass?: string;
  department?: string;
  fullMarks?: number;
}

interface ResultAddModalProps {
  onClose: () => void;
  onAdded: (result: ResultData) => void;
}

const inputClass =
  "w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 sm:px-4";

const labelClass =
  "mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500";

const emptySubject = (): SubjectMark => ({
  subjectName: "",
  fullMarks: 100,
  obtainedMarks: 0,
});

function getArray(data: any): any[] {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.subjects)) return data.subjects;
  if (Array.isArray(data?.data?.subjects)) return data.data.subjects;
  return [];
}

function normalizeSubject(item: any): SubjectOption | null {
  const name = String(
    item?.subjectName ?? item?.name ?? item?.title ?? ""
  ).trim();

  if (!name) return null;

  return {
    _id: item?._id ? String(item._id) : undefined,
    subjectName: name,
    name,
    admissionClass: item?.admissionClass,
    department: item?.department,
    fullMarks: Number(item?.fullMarks) || 100,
  };
}

function getGrade(percentage: number) {
  if (percentage >= 80) return "A+";
  if (percentage >= 70) return "A";
  if (percentage >= 60) return "A-";
  if (percentage >= 50) return "B";
  if (percentage >= 40) return "C";
  if (percentage >= 33) return "D";
  return "F";
}

export default function ResultAddModal({
  onClose,
  onAdded,
}: ResultAddModalProps) {
  const [studentIdInput, setStudentIdInput] = useState("");
  const [searching, setSearching] = useState(false);
  const [student, setStudent] = useState<StudentInfo | null>(null);

  const [examName, setExamName] = useState("");
  const [examYear, setExamYear] = useState(
    String(new Date().getFullYear())
  );

  const [subjects, setSubjects] = useState<SubjectMark[]>([
    emptySubject(),
  ]);

  const [subjectOptions, setSubjectOptions] = useState<SubjectOption[]>([]);
  const [loadingSubjects, setLoadingSubjects] = useState(false);
  const [openSubjectIndex, setOpenSubjectIndex] = useState<number | null>(
    null
  );

  const [showCreateSubject, setShowCreateSubject] = useState(false);
  const [newSubjectName, setNewSubjectName] = useState("");
  const [newSubjectFullMarks, setNewSubjectFullMarks] = useState("100");
  const [savingSubject, setSavingSubject] = useState(false);
  const [saving, setSaving] = useState(false);

  // Student ID search
  const handleSearchStudent = async () => {
    const id = studentIdInput.trim();

    if (!id) {
      toast.error("Student ID লিখুন");
      return;
    }

    try {
      setSearching(true);
      setStudent(null);
      setSubjectOptions([]);
      setSubjects([emptySubject()]);
      setOpenSubjectIndex(null);

      const res = await fetch(
        `/api/students/${encodeURIComponent(id)}`,
        { cache: "no-store" }
      );

      const data = await res.json();

      if (!res.ok || data?.success === false) {
        throw new Error(
          data?.error || data?.message || "Student পাওয়া যায়নি"
        );
      }

      const found = data?.data ?? data?.student ?? data;

      if (!found?.studentId) {
        throw new Error("Student information পাওয়া যায়নি");
      }

      setStudent(found);
      toast.success(`${found.studentNameEn || found.studentId} found`);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Student search failed"
      );
    } finally {
      setSearching(false);
    }
  };

  // Load subjects for selected class and department

const fetchSubjects = async () => {
  try {
    setLoadingSubjects(true);

    // সব Class ও Department-এর Subject load করবে
    const res = await fetch("/api/subjects", {
      cache: "no-store",
    });

    const data = await res.json();

    if (!res.ok || data?.success === false) {
      throw new Error(
        data?.error || data?.message || "Subject load failed"
      );
    }

    const options = getArray(data)
      .map(normalizeSubject)
      .filter(
        (item): item is SubjectOption => item !== null
      );

    // Subject name অনুযায়ী duplicate বাদ দেবে
    const uniqueOptions = Array.from(
      new Map(
        options.map((item) => [
          item.subjectName.trim().toLowerCase(),
          item,
        ])
      ).values()
    );

    setSubjectOptions(uniqueOptions);
  } catch (error) {
    console.error("Subject fetch error:", error);

    toast.error(
      error instanceof Error
        ? error.message
        : "Subject লোড করা যায়নি"
    );
  } finally {
    setLoadingSubjects(false);
  }
};


  useEffect(() => {
    if (student) {
      void fetchSubjects();
    }
    // Fetch subjects when the selected student changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [student?._id]);

  const addSubject = () => {
    setSubjects((prev) => [...prev, emptySubject()]);
  };

  const removeSubject = (index: number) => {
    setSubjects((prev) => prev.filter((_, i) => i !== index));

    setOpenSubjectIndex((current) => {
      if (current === index) return null;
      if (current !== null && current > index) return current - 1;
      return current;
    });
  };

  const updateSubject = (
    index: number,
    field: keyof SubjectMark,
    value: string | number
  ) => {
    setSubjects((prev) =>
      prev.map((subject, i) =>
        i === index ? { ...subject, [field]: value } : subject
      )
    );
  };

  const selectSubject = (index: number, option: SubjectOption) => {
    setSubjects((prev) =>
      prev.map((subject, i) =>
        i === index
          ? {
              ...subject,
              subjectName: option.subjectName,
              fullMarks: option.fullMarks || subject.fullMarks || 100,
            }
          : subject
      )
    );

    setOpenSubjectIndex(null);
  };

  // Create a new subject without nesting another form.
  const handleCreateSubject = async () => {
    if (!student) {
      toast.error("আগে Student select করুন");
      return;
    }

    const name = newSubjectName.trim();
    const fullMarks = Number(newSubjectFullMarks);

    if (!name) {
      toast.error("Subject name লিখুন");
      return;
    }

    if (!Number.isFinite(fullMarks) || fullMarks <= 0) {
      toast.error("Full marks অবশ্যই ০-এর বেশি হতে হবে");
      return;
    }

    const duplicate = subjectOptions.some(
      (item) => item.subjectName.toLowerCase() === name.toLowerCase()
    );

    if (duplicate) {
      toast.error("এই subject আগে থেকেই আছে");
      return;
    }

    try {
      setSavingSubject(true);

      const res = await fetch("/api/subjects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subjectName: name,
          name,
          admissionClass: student.admissionClass,
          department: student.department || "",
          fullMarks,
        }),
      });

      const data = await res.json();

      if (!res.ok || data?.success === false) {
        throw new Error(
          data?.error || data?.message || "Subject save করা যায়নি"
        );
      }

      const createdRaw = data?.data ?? data?.subject ?? data;

      const created = normalizeSubject({
        ...createdRaw,
        subjectName: createdRaw?.subjectName || createdRaw?.name || name,
        fullMarks: Number(createdRaw?.fullMarks) || fullMarks,
        admissionClass: student.admissionClass,
        department: student.department,
      });

      const newOption: SubjectOption = created || {
        subjectName: name,
        name,
        admissionClass: student.admissionClass,
        department: student.department,
        fullMarks,
      };

      setSubjectOptions((prev) => {
        const exists = prev.some(
          (item) =>
            item.subjectName.toLowerCase() ===
            newOption.subjectName.toLowerCase()
        );

        return exists ? prev : [...prev, newOption];
      });

      setSubjects((prev) => {
        const emptyIndex = prev.findIndex(
          (item) => !item.subjectName.trim()
        );

        if (emptyIndex === -1) {
          return [
            ...prev,
            {
              ...emptySubject(),
              subjectName: newOption.subjectName,
              fullMarks,
            },
          ];
        }

        return prev.map((item, index) =>
          index === emptyIndex
            ? {
                ...item,
                subjectName: newOption.subjectName,
                fullMarks,
              }
            : item
        );
      });

      setNewSubjectName("");
      setNewSubjectFullMarks("100");
      setShowCreateSubject(false);

      toast.success("নতুন Subject যোগ হয়েছে");
    } catch (error) {
      console.error("Create subject error:", error);
      toast.error(
        error instanceof Error ? error.message : "Subject save করা যায়নি"
      );
    } finally {
      setSavingSubject(false);
    }
  };

  // Live calculations
  const totalFull = subjects.reduce(
    (sum, subject) => sum + (Number(subject.fullMarks) || 0),
    0
  );

  const totalObtained = subjects.reduce(
    (sum, subject) => sum + (Number(subject.obtainedMarks) || 0),
    0
  );

  const percentage =
    totalFull > 0 ? (totalObtained / totalFull) * 100 : 0;

  // Save result
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!student) {
      toast.error("আগে Student ID দিয়ে search করুন");
      return;
    }

    if (!examName.trim()) {
      toast.error("Exam name দিন");
      return;
    }

    if (!examYear.trim()) {
      toast.error("Exam year দিন");
      return;
    }

    const validSubjects = subjects.filter(
      (subject) => subject.subjectName.trim()
    );

    if (validSubjects.length === 0) {
      toast.error("কমপক্ষে একটি subject select করুন");
      return;
    }

    const seen = new Set<string>();

    for (const subject of validSubjects) {
      const key = subject.subjectName.trim().toLowerCase();

      if (seen.has(key)) {
        toast.error(`"${subject.subjectName}" subject একাধিকবার আছে`);
        return;
      }

      seen.add(key);

      const full = Number(subject.fullMarks);
      const obtained = Number(subject.obtainedMarks);

      if (!Number.isFinite(full) || full <= 0) {
        toast.error(`${subject.subjectName}: Full marks সঠিক নয়`);
        return;
      }

      if (
        !Number.isFinite(obtained) ||
        obtained < 0 ||
        obtained > full
      ) {
        toast.error(
          `${subject.subjectName}: Obtained marks ০ থেকে ${full} এর মধ্যে দিন`
        );
        return;
      }
    }

    const payloadSubjects = validSubjects.map((subject) => {
      const full = Number(subject.fullMarks);
      const obtained = Number(subject.obtainedMarks);

      return {
        subjectName: subject.subjectName.trim(),
        fullMarks: full,
        obtainedMarks: obtained,
        grade: getGrade((obtained / full) * 100),
      };
    });

    try {
      setSaving(true);

      const res = await fetch("/api/results", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: student.studentId,
          examName: examName.trim(),
          examYear: examYear.trim(),
          subjects: payloadSubjects,
        }),
      });

      const data = await res.json();

      if (!res.ok || data?.success === false) {
        throw new Error(
          data?.error || data?.message || "Result save failed"
        );
      }

      if (!data?.data) {
        throw new Error("Result saved response পাওয়া যায়নি");
      }

      toast.success("Result saved successfully");
      onAdded(data.data as ResultData);
    } catch (error) {
      console.error("Save result error:", error);
      toast.error(
        error instanceof Error ? error.message : "Result save failed"
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/60 px-2 pt-2 pb-[calc(5rem+env(safe-area-inset-bottom))] backdrop-blur-sm sm:items-center sm:p-4"
      onMouseDown={(e) => {
        if (
          e.target === e.currentTarget &&
          !saving &&
          !savingSubject
        ) {
          onClose();
        }
      }}
    >
      {/* Modal: leaves room for the mobile bottom navbar */}
      <div className="flex max-h-[calc(100dvh-6rem-env(safe-area-inset-bottom))] min-h-0 w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl sm:max-h-[95vh] sm:rounded-3xl">
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 sm:px-6 sm:py-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 sm:h-11 sm:w-11">
              <GraduationCap size={22} />
            </div>

            <div className="min-w-0">
              <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
                Result Entry
              </h2>
              <p className="text-xs text-slate-500 sm:text-sm">
                Student ID দিয়ে result যোগ করুন
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving || savingSubject}
            className="shrink-0 rounded-xl p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-50"
            aria-label="Close modal"
          >
            <X size={21} />
          </button>
        </div>

        {/* Single form */}
        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col overflow-hidden"
        >
          {/* Scrollable content */}
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-3 pb-5 sm:p-6">
            <div className="space-y-5 sm:space-y-6">
              {/* Student search */}
              <section className="rounded-2xl border border-slate-200 bg-slate-50/60 p-3 sm:p-5">
                <label className={labelClass} htmlFor="result-student-id">
                  Student ID *
                </label>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <div className="relative min-w-0 flex-1">
                    <Search
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      id="result-student-id"
                      value={studentIdInput}
                      onChange={(e) => setStudentIdInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          void handleSearchStudent();
                        }
                      }}
                      placeholder="STU-2026-001"
                      className={`${inputClass} pl-10`}
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => void handleSearchStudent()}
                    disabled={searching}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                  >
                    {searching ? (
                      <Loader2 size={17} className="animate-spin" />
                    ) : (
                      <Search size={17} />
                    )}
                    {searching ? "Searching..." : "Search Student"}
                  </button>
                </div>

                {student && (
                  <div className="mt-4 flex flex-col gap-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 sm:flex-row sm:items-center sm:p-4">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white">
                      {student.studentPhoto ? (
                        <img
                          src={student.studentPhoto}
                          alt={student.studentNameEn}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <User size={26} className="text-slate-300" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="break-words font-bold text-slate-900">
                        {student.studentNameEn}
                      </p>

                      <p className="text-sm text-slate-600">
                        {student.studentNameBn || "-"}
                      </p>

                      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
                        <span>
                          ID: <b>{student.studentId}</b>
                        </span>
                        <span>
                          Class: <b>{student.admissionClass || "-"}</b>
                        </span>
                        <span>
                          Department: <b>{student.department || "-"}</b>
                        </span>
                        <span>
                          Roll: <b>{student.rollNo || "-"}</b>
                        </span>
                      </div>

                      <p className="mt-1 text-xs text-slate-600">
                        Father: <b>{student.fatherName || "-"}</b>
                        {" · "}
                        Mother: <b>{student.motherName || "-"}</b>
                      </p>
                    </div>

                    <CheckCircle2
                      size={22}
                      className="shrink-0 self-start text-emerald-600 sm:self-center"
                    />
                  </div>
                )}
              </section>

              {student && (
                <>
                  {/* Exam details */}
                  <section className="rounded-2xl border border-slate-200 bg-slate-50/60 p-3 sm:p-5">
                    <h3 className="mb-4 font-bold text-slate-900">
                      Exam Information
                    </h3>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className={labelClass} htmlFor="exam-name">
                          Exam Name *
                        </label>
                        <input
                          id="exam-name"
                          value={examName}
                          onChange={(e) => setExamName(e.target.value)}
                          placeholder="Half Yearly Examination"
                          className={inputClass}
                          required
                        />
                      </div>

                      <div>
                        <label className={labelClass} htmlFor="exam-year">
                          Exam Year *
                        </label>
                        <input
                          id="exam-year"
                          value={examYear}
                          onChange={(e) => setExamYear(e.target.value)}
                          placeholder="2026"
                          className={inputClass}
                          required
                        />
                      </div>
                    </div>
                  </section>

                  {/* Subjects and marks */}
                  <section className="rounded-2xl border border-slate-200 bg-slate-50/60 p-3 sm:p-5">
                    <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                      <div>
                        <h3 className="font-bold text-slate-900">
                          Subjects & Marks
                        </h3>
                        <p className="mt-1 text-xs text-slate-500">
                          {student.admissionClass}
                          {student.department
                            ? ` · ${student.department}`
                            : ""}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                        <button
                          type="button"
                          onClick={() => setShowCreateSubject((v) => !v)}
                          className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-50"
                        >
                          <Plus size={15} />
                          New Subject
                        </button>

                        <button
                          type="button"
                          onClick={addSubject}
                          className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                        >
                          <Plus size={15} />
                          Add Marks Row
                        </button>
                      </div>
                    </div>

                    {/* Create subject */}
                    {showCreateSubject && (
                      <div className="mb-5 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-3 sm:p-4">
                        <h4 className="mb-3 text-sm font-bold text-emerald-900">
                          Create New Subject
                        </h4>

                        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_140px_auto]">
                          <div className="min-w-0">
                            <label
                              className={labelClass}
                              htmlFor="new-subject-name"
                            >
                              Subject Name *
                            </label>
                            <input
                              id="new-subject-name"
                              value={newSubjectName}
                              onChange={(e) =>
                                setNewSubjectName(e.target.value)
                              }
                              placeholder="যেমন: Arabic"
                              className={inputClass}
                            />
                          </div>

                          <div>
                            <label
                              className={labelClass}
                              htmlFor="new-subject-full-marks"
                            >
                              Full Marks *
                            </label>
                            <input
                              id="new-subject-full-marks"
                              type="number"
                              min="1"
                              value={newSubjectFullMarks}
                              onChange={(e) =>
                                setNewSubjectFullMarks(e.target.value)
                              }
                              className={inputClass}
                            />
                          </div>

                          <div className="flex items-end">
                            <button
                              type="button"
                              onClick={() => void handleCreateSubject()}
                              disabled={savingSubject}
                              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50 sm:w-auto"
                            >
                              {savingSubject ? (
                                <Loader2
                                  size={16}
                                  className="animate-spin"
                                />
                              ) : (
                                <Save size={16} />
                              )}
                              {savingSubject ? "Saving..." : "Save & Select"}
                            </button>
                          </div>
                        </div>

                        <p className="mt-3 text-xs text-emerald-800">
                          Class: {student.admissionClass}
                          {" · "}
                          Department: {student.department || "-"}
                        </p>
                      </div>
                    )}

                    {loadingSubjects && (
                      <div className="mb-3 flex items-center gap-2 text-sm text-slate-500">
                        <Loader2 size={16} className="animate-spin" />
                        Loading subjects...
                      </div>
                    )}

                    {!loadingSubjects && subjectOptions.length === 0 && (
                      <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                        এই class ও department-এর subject পাওয়া যায়নি।
                        প্রথমে <b>New Subject</b> দিয়ে subject তৈরি করো।
                      </div>
                    )}

                    <div className="space-y-3">
                      {subjects.map((subject, index) => (
                        <div
                          key={index}
                          className="rounded-xl border border-slate-200 bg-white p-3"
                        >
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-[minmax(0,1fr)_115px_125px_42px]">
                            {/* Subject selector */}
                            <div className="relative min-w-0 sm:col-span-2 md:col-span-1">
                              <label
                                className={labelClass}
                                htmlFor={`subject-name-${index}`}
                              >
                                Subject Name *
                              </label>

                              <div className="flex min-w-0">
                                <input
                                  id={`subject-name-${index}`}
                                  value={subject.subjectName}
                                  onChange={(e) =>
                                    updateSubject(
                                      index,
                                      "subjectName",
                                      e.target.value
                                    )
                                  }
                                  placeholder="Subject name"
                                  className={`${inputClass} rounded-r-none`}
                                  autoComplete="off"
                                />

                                <button
                                  type="button"
                                  onClick={() =>
                                    setOpenSubjectIndex((current) =>
                                      current === index ? null : index
                                    )
                                  }
                                  className="inline-flex shrink-0 items-center justify-center rounded-r-xl border border-l-0 border-slate-200 bg-slate-50 px-3 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700"
                                  aria-label="Show available subjects"
                                  title="Show subjects"
                                >
                                  <ChevronDown
                                    size={18}
                                    className={
                                      openSubjectIndex === index
                                        ? "rotate-180 transition"
                                        : "transition"
                                    }
                                  />
                                </button>
                              </div>

                              {openSubjectIndex === index && (
                                <div className="absolute left-0 right-0 top-full z-50 mt-1 max-h-56 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1 shadow-xl">
                                  {subjectOptions.length > 0 ? (
                                    subjectOptions.map((option, optionIndex) => (
                                      <button
                                        key={
                                          option._id ||
                                          `${option.subjectName}-${optionIndex}`
                                        }
                                        type="button"
                                        onClick={() =>
                                          selectSubject(index, option)
                                        }
                                        className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left text-sm hover:bg-emerald-50 ${
                                          subject.subjectName ===
                                          option.subjectName
                                            ? "bg-emerald-50 font-semibold text-emerald-800"
                                            : "text-slate-700"
                                        }`}
                                      >
                                        <span className="min-w-0 break-words">
                                          {option.subjectName}
                                        </span>
                                        <span className="shrink-0 text-xs text-slate-400">
                                          {option.fullMarks || 100} marks
                                        </span>
                                      </button>
                                    ))
                                  ) : (
                                    <p className="px-3 py-3 text-sm text-slate-500">
                                      কোনো subject নেই
                                    </p>
                                  )}

                                  <button
                                    type="button"
                                    onClick={() => {
                                      setOpenSubjectIndex(null);
                                      setShowCreateSubject(true);
                                    }}
                                    className="mt-1 flex w-full items-center gap-2 border-t border-slate-100 px-3 py-2.5 text-left text-sm font-semibold text-emerald-700 hover:bg-emerald-50"
                                  >
                                    <Plus size={15} />
                                    Create New Subject
                                  </button>
                                </div>
                              )}
                            </div>

                            <div>
                              <label
                                className={labelClass}
                                htmlFor={`full-marks-${index}`}
                              >
                                Full Marks *
                              </label>
                              <input
                                id={`full-marks-${index}`}
                                type="number"
                                min="1"
                                value={subject.fullMarks}
                                onChange={(e) =>
                                  updateSubject(
                                    index,
                                    "fullMarks",
                                    e.target.value === ""
                                      ? 0
                                      : Number(e.target.value)
                                  )
                                }
                                className={inputClass}
                                required
                              />
                            </div>

                            <div>
                              <label
                                className={labelClass}
                                htmlFor={`obtained-marks-${index}`}
                              >
                                Obtained Marks *
                              </label>
                              <input
                                id={`obtained-marks-${index}`}
                                type="number"
                                min="0"
                                max={subject.fullMarks}
                                value={subject.obtainedMarks}
                                onChange={(e) =>
                                  updateSubject(
                                    index,
                                    "obtainedMarks",
                                    e.target.value === ""
                                      ? 0
                                      : Number(e.target.value)
                                  )
                                }
                                className={inputClass}
                                required
                              />
                            </div>

                            <div className="flex items-end">
                              <button
                                type="button"
                                onClick={() => removeSubject(index)}
                                disabled={subjects.length === 1}
                                className="inline-flex h-[42px] w-full items-center justify-center rounded-xl border border-red-200 text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-30"
                                title="Remove subject row"
                                aria-label="Remove subject row"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </div>

                          {subject.subjectName.trim() && (
                            <p className="mt-2 text-xs text-slate-500">
                              Subject:{" "}
                              <span className="font-semibold text-slate-700">
                                {subject.subjectName}
                              </span>
                              {" · "}
                              {Number(subject.fullMarks) > 0
                                ? (
                                    (Number(subject.obtainedMarks) /
                                      Number(subject.fullMarks)) *
                                    100
                                  ).toFixed(2) + "%"
                                : "0.00%"}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>

                    {/* Totals */}
                    <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div className="rounded-xl border border-slate-100 bg-white p-3">
                        <p className="text-xs text-slate-500">
                          Total Full Marks
                        </p>
                        <p className="mt-1 text-xl font-bold text-slate-900">
                          {totalFull}
                        </p>
                      </div>

                      <div className="rounded-xl border border-slate-100 bg-white p-3">
                        <p className="text-xs text-slate-500">
                          Total Obtained
                        </p>
                        <p className="mt-1 text-xl font-bold text-slate-900">
                          {totalObtained}
                        </p>
                      </div>

                      <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-3">
                        <p className="text-xs text-emerald-700">
                          Percentage
                        </p>
                        <p className="mt-1 text-xl font-bold text-emerald-800">
                          {percentage.toFixed(2)}%
                        </p>
                      </div>
                    </div>
                  </section>
                </>
              )}
            </div>
          </div>

          {/* Fixed modal footer: remains visible while content scrolls */}
          <div className="relative z-40 flex shrink-0 flex-col-reverse gap-2 border-t border-slate-200 bg-white px-3 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-[0_-4px_12px_rgba(0,0,0,0.04)] sm:flex-row sm:justify-end sm:gap-3 sm:px-6 sm:py-4">
            <button
              type="button"
              onClick={onClose}
              disabled={saving || savingSubject}
              className="inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 sm:w-auto"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving || searching || !student || savingSubject}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              {saving ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={17} />
                  Save Result
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
