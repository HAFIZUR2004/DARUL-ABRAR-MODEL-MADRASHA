"use client";

import { useAuth } from "@/context/AuthContext";
import {
  UserCircle,
  Loader2,
  Mail,
  ShieldCheck,
  GraduationCap,
  UserRound,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

interface StudentProfile {
  studentId: string;

  studentNameEn?: string;
  studentNameBn?: string;

  studentPhoto?: string;

  email?: string;

  admissionClass?: string;
  department?: string;

  rollNo?: string;
  section?: string;
}

export default function ProfilePage() {
  const { user } = useAuth();

  const [student, setStudent] =
    useState<StudentProfile | null>(null);

  const [loading, setLoading] =
    useState(true);

  useEffect(() => {
    const loadStudent = async () => {
      try {
        setLoading(true);

        /*
         * Current auth system:
         *
         * user.userId = Student ID
         *
         * Example:
         * STU-2026-002
         */

        const studentId =
          user?.userId?.trim();

        if (!studentId) {
          setLoading(false);
          return;
        }

        const res = await fetch(
          `/api/students/${encodeURIComponent(
            studentId
          )}`,
          {
            cache: "no-store",
          }
        );

        const result =
          await res.json();

        if (
          !res.ok ||
          !result.success
        ) {
          throw new Error(
            result.error ||
              result.message ||
              "Student profile পাওয়া যায়নি"
          );
        }

        setStudent(
          result.data || null
        );
      } catch (error) {
        console.error(
          "Student profile error:",
          error
        );

        toast.error(
          error instanceof Error
            ? error.message
            : "Profile load failed"
        );
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      loadStudent();
    } else {
      setLoading(false);
    }
  }, [user]);

  /*
   * Student ID comes from:
   *
   * 1. students collection
   * 2. fallback to logged-in user's userId
   */

  const studentId =
    student?.studentId ||
    user?.userId;

  const studentName =
    student?.studentNameEn ||
    user?.name ||
    "";

  const studentEmail =
    student?.email ||
    user?.email ||
    "";

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2
          size={32}
          className="animate-spin text-emerald-600"
        />
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      {/* =====================================================
          HEADER
      ===================================================== */}

      <div className="flex items-center gap-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
          <UserCircle size={28} />
        </div>

        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Profile
          </h1>

          <p className="text-sm text-slate-500">
            আপনার ব্যক্তিগত তথ্য
          </p>
        </div>
      </div>

      {/* =====================================================
          PROFILE CARD
      ===================================================== */}

      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        {/* =================================================
            TOP PROFILE SECTION
        ================================================= */}

        <div className="bg-gradient-to-r from-emerald-600 to-teal-600 p-6 text-white sm:p-8">
          <div className="flex flex-col items-center gap-5 sm:flex-row">
            {/* =================================================
                PROFILE PHOTO
            ================================================= */}

            <div className="h-28 w-28 shrink-0 overflow-hidden rounded-3xl border-4 border-white/30 bg-white/20 shadow-lg">
              {student?.studentPhoto ? (
                <img
                  src={student.studentPhoto}
                  alt={
                    studentName ||
                    "Student"
                  }
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center">
                  <UserRound
                    size={48}
                    className="text-white/80"
                  />
                </div>
              )}
            </div>

            {/* =================================================
                NAME
            ================================================= */}

            <div className="text-center sm:text-left">
              <h2 className="text-2xl font-black">
                {studentName ||
                  "Student"}
              </h2>

              {student?.studentNameBn && (
                <p className="mt-1 text-sm text-white/80">
                  {
                    student.studentNameBn
                  }
                </p>
              )}

              <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
                <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold">
                  Student ID:{" "}
                  {studentId || "-"}
                </span>

                {student?.department && (
                  <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold">
                    {
                      student.department
                    }
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* =====================================================
            INFORMATION
        ===================================================== */}

        <div className="p-6 sm:p-8">
          <div className="mb-5">
            <h3 className="text-lg font-bold text-slate-900">
              Personal Information
            </h3>

            <p className="text-sm text-slate-500">
              আপনার account এবং student
              information
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <InfoCard
              icon={
                <UserRound size={18} />
              }
              label="Name"
              value={studentName}
            />

            <InfoCard
              icon={
                <Mail size={18} />
              }
              label="Email"
              value={studentEmail}
            />

            <InfoCard
              icon={
                <GraduationCap
                  size={18}
                />
              }
              label="Student ID"
              value={studentId}
            />

            <InfoCard
              icon={
                <ShieldCheck
                  size={18}
                />
              }
              label="Role"
              value={user?.role}
            />

            <InfoCard
              icon={
                <GraduationCap
                  size={18}
                />
              }
              label="Class"
              value={
                student?.admissionClass
              }
            />

            <InfoCard
              icon={
                <GraduationCap
                  size={18}
                />
              }
              label="Department"
              value={
                student?.department
              }
            />

            <InfoCard
              icon={
                <UserRound size={18} />
              }
              label="Roll No"
              value={
                student?.rollNo
              }
            />

            <InfoCard
              icon={
                <UserRound size={18} />
              }
              label="Section"
              value={
                student?.section
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   INFO CARD
========================================================= */

function InfoCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value?: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-4">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
        {icon}
      </div>

      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-500">
          {label}
        </p>

        <p className="truncate text-sm font-bold text-slate-900">
          {value || "-"}
        </p>
      </div>
    </div>
  );
}