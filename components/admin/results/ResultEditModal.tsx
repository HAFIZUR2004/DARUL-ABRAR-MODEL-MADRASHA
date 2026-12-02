"use client";

import React, { useState } from "react";
import {
  X,
  Loader2,
  Plus,
  Trash2,
  Save,
  User,
  Pencil,
} from "lucide-react";
import { toast } from "sonner";
import type { ResultData, SubjectMark } from "./ResultAddModal";

interface ResultEditModalProps {
  result: ResultData;
  onClose: () => void;
  onUpdated: (result: ResultData) => void;
}

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10";

const labelClass =
  "mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500";

export default function ResultEditModal({
  result,
  onClose,
  onUpdated,
}: ResultEditModalProps) {
  const [examName, setExamName] = useState(result.examName || "");
  const [examYear, setExamYear] = useState(result.examYear || "");
  const [subjects, setSubjects] = useState<SubjectMark[]>(
    result.subjects?.length
      ? result.subjects.map((s) => ({ ...s }))
      : [{ subjectName: "", fullMarks: 100, obtainedMarks: 0 }]
  );
  const [saving, setSaving] = useState(false);

  const addSubject = () => {
    setSubjects((prev) => [
      ...prev,
      { subjectName: "", fullMarks: 100, obtainedMarks: 0 },
    ]);
  };

  const removeSubject = (i: number) => {
    setSubjects((prev) => prev.filter((_, idx) => idx !== i));
  };

  const updateSubject = (
    i: number,
    field: keyof SubjectMark,
    value: string | number
  ) => {
    setSubjects((prev) =>
      prev.map((s, idx) =>
        idx === i ? { ...s, [field]: value } : s
      )
    );
  };

  const totalFull = subjects.reduce(
    (sum, s) => sum + (Number(s.fullMarks) || 0),
    0
  );
  const totalObtained = subjects.reduce(
    (sum, s) => sum + (Number(s.obtainedMarks) || 0),
    0
  );
  const percentage =
    totalFull > 0 ? (totalObtained / totalFull) * 100 : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!examName.trim()) {
      toast.error("Exam name দিন");
      return;
    }

    const validSubjects = subjects.filter((s) => s.subjectName.trim());

    if (validSubjects.length === 0) {
      toast.error("কমপক্ষে একটি subject দিন");
      return;
    }

    try {
      setSaving(true);

      const res = await fetch(`/api/results/${result._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          examName,
          examYear,
          subjects: validSubjects,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data?.success) {
        throw new Error(data?.error || "Update failed");
      }

      toast.success("Result updated successfully ✅");
      onUpdated(data.data);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Update failed"
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !saving) onClose();
      }}
    >
      <div className="flex max-h-[95vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
              <Pencil size={21} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Edit Result
              </h2>
              <p className="text-sm text-slate-500">
                {result.studentNameEn} — {result.studentId}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-50"
          >
            <X size={21} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="overflow-y-auto p-6 space-y-6">
            <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-slate-50/50 p-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white">
                {result.studentPhoto ? (
                  <img
                    src={result.studentPhoto}
                    alt={result.studentNameEn}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <User size={26} className="text-slate-300" />
                )}
              </div>
              <div className="flex-1">
                <p className="font-semibold text-slate-900">
                  {result.studentNameEn}
                </p>
                <p className="text-sm text-slate-600">
                  {result.studentNameBn}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  ID: <b>{result.studentId}</b> · Class:{" "}
                  <b>{result.admissionClass}</b>
                </p>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className={labelClass}>Exam Name *</label>
                <input
                  value={examName}
                  onChange={(e) => setExamName(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Exam Year *</label>
                <input
                  value={examYear}
                  onChange={(e) => setExamYear(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-5">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-semibold text-slate-900">
                  Subjects & Marks
                </h3>
                <button
                  type="button"
                  onClick={addSubject}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                >
                  <Plus size={14} /> Add Subject
                </button>
              </div>

              <div className="space-y-3">
                {subjects.map((s, i) => (
                  <div
                    key={i}
                    className="grid gap-3 rounded-xl border border-slate-100 bg-white p-3 md:grid-cols-[1fr_120px_120px_auto]"
                  >
                    <input
                      value={s.subjectName}
                      onChange={(e) =>
                        updateSubject(
                          i,
                          "subjectName",
                          e.target.value
                        )
                      }
                      placeholder="Subject name"
                      className={inputClass}
                    />
                    <input
                      type="number"
                      value={s.fullMarks}
                      onChange={(e) =>
                        updateSubject(
                          i,
                          "fullMarks",
                          Number(e.target.value)
                        )
                      }
                      placeholder="Full"
                      className={inputClass}
                    />
                    <input
                      type="number"
                      value={s.obtainedMarks}
                      onChange={(e) =>
                        updateSubject(
                          i,
                          "obtainedMarks",
                          Number(e.target.value)
                        )
                      }
                      placeholder="Obtained"
                      className={inputClass}
                    />
                    <button
                      type="button"
                      onClick={() => removeSubject(i)}
                      disabled={subjects.length === 1}
                      className="inline-flex items-center justify-center rounded-xl border border-red-200 bg-white px-3 py-2 text-red-600 hover:bg-red-50 disabled:opacity-40"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl bg-white p-3">
                  <p className="text-xs text-slate-500">Total Full</p>
                  <p className="text-lg font-bold text-slate-900">
                    {totalFull}
                  </p>
                </div>
                <div className="rounded-xl bg-white p-3">
                  <p className="text-xs text-slate-500">
                    Total Obtained
                  </p>
                  <p className="text-lg font-bold text-slate-900">
                    {totalObtained}
                  </p>
                </div>
                <div className="rounded-xl bg-blue-50 p-3">
                  <p className="text-xs text-blue-700">Percentage</p>
                  <p className="text-lg font-bold text-blue-700">
                    {percentage.toFixed(2)}%
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 justify-end gap-3 border-t border-slate-200 bg-white px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {saving ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={17} />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}