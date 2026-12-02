"use client";

import React from "react";
import {
  X,
  User,
  Printer,
  Award,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import type { ResultData } from "./ResultAddModal";

interface ResultViewModalProps {
  result: ResultData;
  onClose: () => void;
}

export default function ResultViewModal({
  result,
  onClose,
}: ResultViewModalProps) {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[95vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
              <Award size={21} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Marksheet
              </h2>
              <p className="text-sm text-slate-500">
                {result.examName} — {result.examYear}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <Printer size={16} />
              Print
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl p-2 text-slate-500 hover:bg-slate-100"
            >
              <X size={21} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="overflow-y-auto p-6">
          {/* Student Info */}
          <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-slate-50/50 p-5 sm:flex-row sm:items-center">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white">
              {result.studentPhoto ? (
                <img
                  src={result.studentPhoto}
                  alt={result.studentNameEn}
                  className="h-full w-full object-cover"
                />
              ) : (
                <User size={30} className="text-slate-300" />
              )}
            </div>
            <div className="flex-1">
              <p className="text-lg font-bold text-slate-900">
                {result.studentNameEn}
              </p>
              <p className="text-sm text-slate-600">
                {result.studentNameBn}
              </p>
              <div className="mt-2 grid grid-cols-2 gap-x-6 gap-y-1 text-xs text-slate-600">
                <p>
                  Student ID: <b>{result.studentId}</b>
                </p>
                <p>
                  Class: <b>{result.admissionClass}</b>
                </p>
                {result.rollNo && (
                  <p>
                    Roll: <b>{result.rollNo}</b>
                  </p>
                )}
                {result.section && (
                  <p>
                    Section: <b>{result.section}</b>
                  </p>
                )}
                <p>
                  Father: <b>{result.fatherName}</b>
                </p>
                <p>
                  Mother: <b>{result.motherName}</b>
                </p>
              </div>
            </div>
          </div>

          {/* Exam Info */}
          <div className="mb-6 grid grid-cols-2 gap-4 text-center">
            <div className="rounded-xl border border-slate-200 bg-white p-3">
              <p className="text-xs text-slate-500">Exam</p>
              <p className="font-semibold text-slate-900">
                {result.examName}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-3">
              <p className="text-xs text-slate-500">Year</p>
              <p className="font-semibold text-slate-900">
                {result.examYear}
              </p>
            </div>
          </div>

          {/* Subjects Table */}
          <div className="overflow-hidden rounded-2xl border border-slate-200">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    #
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Subject
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Full
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Obtained
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Grade
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {result.subjects.map((s, i) => (
                  <tr key={i} className="hover:bg-slate-50">
                    <td className="px-4 py-3 text-sm text-slate-600">
                      {i + 1}
                    </td>
                    <td className="px-4 py-3 text-sm font-medium text-slate-800">
                      {s.subjectName}
                    </td>
                    <td className="px-4 py-3 text-center text-sm text-slate-600">
                      {s.fullMarks}
                    </td>
                    <td className="px-4 py-3 text-center text-sm font-semibold text-slate-900">
                      {s.obtainedMarks}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          s.grade === "F"
                            ? "bg-red-100 text-red-700"
                            : "bg-emerald-100 text-emerald-700"
                        }`}
                      >
                        {s.grade}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-slate-50">
                <tr>
                  <td
                    colSpan={2}
                    className="px-4 py-3 text-right text-sm font-semibold text-slate-700"
                  >
                    Total
                  </td>
                  <td className="px-4 py-3 text-center text-sm font-bold text-slate-900">
                    {result.totalMarks}
                  </td>
                  <td className="px-4 py-3 text-center text-sm font-bold text-slate-900">
                    {result.obtainedTotal}
                  </td>
                  <td className="px-4 py-3 text-center text-sm font-bold text-slate-900">
                    {result.grade}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Summary */}
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl bg-slate-50 p-4 text-center">
              <p className="text-xs text-slate-500">Percentage</p>
              <p className="text-2xl font-bold text-slate-900">
                {result.percentage.toFixed(2)}%
              </p>
            </div>
            <div className="rounded-xl bg-amber-50 p-4 text-center">
              <p className="text-xs text-amber-700">Grade</p>
              <p className="text-2xl font-bold text-amber-700">
                {result.grade}
              </p>
            </div>
            <div
              className={`rounded-xl p-4 text-center ${
                result.status === "pass"
                  ? "bg-emerald-50"
                  : "bg-red-50"
              }`}
            >
              <p
                className={`text-xs ${
                  result.status === "pass"
                    ? "text-emerald-700"
                    : "text-red-700"
                }`}
              >
                Status
              </p>
              <p
                className={`inline-flex items-center gap-1.5 text-2xl font-bold ${
                  result.status === "pass"
                    ? "text-emerald-700"
                    : "text-red-700"
                }`}
              >
                {result.status === "pass" ? (
                  <>
                    <CheckCircle2 size={22} /> Pass
                  </>
                ) : (
                  <>
                    <XCircle size={22} /> Fail
                  </>
                )}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}