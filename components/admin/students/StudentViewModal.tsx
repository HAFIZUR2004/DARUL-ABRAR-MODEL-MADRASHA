"use client";

import React from "react";
import {
  X,
  GraduationCap,
  User,
  Phone,
  Mail,
  MapPin,
  Calendar,
  BookOpen,
  Users,
  CreditCard,
  Clock,
} from "lucide-react";

import type { Student } from "@/components/admin/students/StudentEditModal";

function formatDate(date?: string) {
  if (!date) return "-";
  return new Date(date).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function InfoRow({
  label,
  value,
  icon,
}: {
  label: string;
  value?: React.ReactNode;
  icon?: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/50 p-3">
      {icon && (
        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
          {icon}
        </div>
      )}
      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
          {label}
        </p>
        <p className="mt-0.5 break-words text-sm font-medium text-slate-800">
          {value || "-"}
        </p>
      </div>
    </div>
  );
}

export default function StudentViewModal({
  student,
  onClose,
}: {
  student: Student;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
              <GraduationCap size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Student Details
              </h2>
              <p className="text-xs text-slate-500">
                {student.studentId}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto px-6 py-5">
          {/* Profile */}
          <div className="mb-5 flex flex-col items-center gap-4 rounded-2xl bg-gradient-to-br from-emerald-50 to-slate-50 p-5 sm:flex-row sm:items-start">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white text-emerald-600 shadow-sm ring-1 ring-emerald-100">
              {student.studentPhoto ? (
                <img
                  src={student.studentPhoto}
                  alt={student.studentNameEn}
                  className="h-full w-full object-cover"
                />
              ) : (
                <GraduationCap size={32} />
              )}
            </div>
            <div className="text-center sm:text-left">
              <h3 className="text-lg font-bold text-slate-900">
                {student.studentNameEn}
              </h3>
              <p className="text-sm text-slate-600">
                {student.studentNameBn}
              </p>
              <span
                className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                  student.status === "active"
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : "bg-slate-100 text-slate-600 border border-slate-200"
                }`}
              >
                {student.status === "active" ? "Active" : "Inactive"}
              </span>
            </div>
          </div>

          {/* Academic Info */}
          <h4 className="mb-2 text-sm font-bold uppercase tracking-wide text-slate-500">
            Academic Information
          </h4>
          <div className="mb-5 grid gap-2 sm:grid-cols-2">
            <InfoRow
              label="Student ID"
              value={student.studentId}
              icon={<CreditCard size={16} />}
            />
            <InfoRow
              label="Admission ID"
              value={student.admissionId}
              icon={<BookOpen size={16} />}
            />
            <InfoRow
              label="Class"
              value={student.admissionClass}
              icon={<GraduationCap size={16} />}
            />
            <InfoRow
              label="Department"
              value={student.department}
              icon={<BookOpen size={16} />}
            />

            {/* Shift */}
            <InfoRow
              label="Shift"
              value={student.shift}
              icon={<Clock size={16} />}
            />

            <InfoRow
              label="Roll No"
              value={student.rollNo}
              icon={<User size={16} />}
            />
            <InfoRow
              label="Section"
              value={student.section}
              icon={<Users size={16} />}
            />
            <InfoRow
              label="Birth Reg. No"
              value={student.birthRegNo}
              icon={<CreditCard size={16} />}
            />
            <InfoRow
              label="Created"
              value={formatDate(student.createdAt)}
              icon={<Calendar size={16} />}
            />
          </div>

          {/* Guardian Info */}
          <h4 className="mb-2 text-sm font-bold uppercase tracking-wide text-slate-500">
            Guardian Information
          </h4>
          <div className="mb-5 grid gap-2 sm:grid-cols-2">
            <InfoRow
              label="Father's Name"
              value={student.fatherName}
              icon={<User size={16} />}
            />
            <InfoRow
              label="Mother's Name"
              value={student.motherName}
              icon={<User size={16} />}
            />
            <InfoRow
              label="Guardian Phone"
              value={student.guardianPhone}
              icon={<Phone size={16} />}
            />
            <InfoRow
              label="Email"
              value={student.email}
              icon={<Mail size={16} />}
            />
          </div>

          {/* Address */}
          <h4 className="mb-2 text-sm font-bold uppercase tracking-wide text-slate-500">
            Address
          </h4>
          <div className="grid gap-2 sm:grid-cols-2">
            <InfoRow
              label="Present Address"
              value={student.presentAddress}
              icon={<MapPin size={16} />}
            />
            <InfoRow
              label="Permanent Address"
              value={student.permanentAddress}
              icon={<MapPin size={16} />}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-slate-200 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}