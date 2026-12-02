"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  GraduationCap,
  Search,
  RefreshCw,
  UserPlus,
  Pencil,
  Users,
  UserCheck,
  UserX,
  X,
  Eye,
  Trash2,
  Loader2,
  AlertTriangle,
} from "lucide-react";

import { toast } from "sonner";

import StudentAddModal from "@/components/admin/students/StudentAddModal";
import StudentEditModal, {
  Student,
} from "@/components/admin/students/StudentEditModal";
import StudentViewModal from "@/components/admin/students/StudentViewModal";

const inputClass =
  "rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10";

function formatDate(date?: string) {
  if (!date) return "-";

  return new Date(date).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getStatusBadge(status: Student["status"]) {
  if (status === "active") {
    return "bg-emerald-50 text-emerald-700 border border-emerald-200";
  }

  return "bg-slate-100 text-slate-600 border border-slate-200";
}

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("all");
  const [departmentFilter, setDepartmentFilter] =
    useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [showAddStudent, setShowAddStudent] =
    useState(false);

  const [selectedStudent, setSelectedStudent] =
    useState<Student | null>(null);

  const [viewStudent, setViewStudent] =
    useState<Student | null>(null);

  // NEW: delete state
  const [deleteStudent, setDeleteStudent] =
    useState<Student | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchStudents = useCallback(async () => {
    try {
      setLoading(true);

      const response = await fetch("/api/students", {
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result?.success) {
        throw new Error(
          result?.error || "Failed to fetch students"
        );
      }

      setStudents(result.data || []);
    } catch (error) {
      console.error(error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to fetch students"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  const classes = useMemo(() => {
    return Array.from(
      new Set(
        students
          .map((student) => student.admissionClass)
          .filter(Boolean)
      )
    ).sort();
  }, [students]);

  const departments = useMemo(() => {
    return Array.from(
      new Set(
        students
          .map((student) => student.department)
          .filter(Boolean)
      )
    ).sort();
  }, [students]);

  const filteredStudents = useMemo(() => {
    const query = search.trim().toLowerCase();

    return students.filter((student) => {
      const matchesSearch =
        !query ||
        student.studentId
          ?.toLowerCase()
          .includes(query) ||
        student.studentNameEn
          ?.toLowerCase()
          .includes(query) ||
        student.studentNameBn
          ?.toLowerCase()
          .includes(query) ||
        student.email?.toLowerCase().includes(query) ||
        student.fatherName
          ?.toLowerCase()
          .includes(query) ||
        student.motherName
          ?.toLowerCase()
          .includes(query) ||
        student.guardianPhone?.includes(query) ||
        student.admissionId
          ?.toLowerCase()
          .includes(query) ||
        student.birthRegNo
          ?.toLowerCase()
          .includes(query);

      const matchesClass =
        classFilter === "all" ||
        student.admissionClass === classFilter;

      const matchesDepartment =
        departmentFilter === "all" ||
        student.department === departmentFilter;

      const matchesStatus =
        statusFilter === "all" ||
        student.status === statusFilter;

      return (
        matchesSearch &&
        matchesClass &&
        matchesDepartment &&
        matchesStatus
      );
    });
  }, [
    students,
    search,
    classFilter,
    departmentFilter,
    statusFilter,
  ]);

  const stats = useMemo(() => {
    const active = students.filter(
      (student) => student.status === "active"
    ).length;

    const inactive = students.filter(
      (student) => student.status === "inactive"
    ).length;

    return {
      total: students.length,
      active,
      inactive,
    };
  }, [students]);

  const handleStudentAdded = (student: Student) => {
    setStudents((prev) => [student, ...prev]);
    setShowAddStudent(false);
  };

  const handleStudentUpdated = (updated: Student) => {
    setStudents((prev) =>
      prev.map((student) =>
        student._id === updated._id
          ? updated
          : student
      )
    );

    setSelectedStudent(null);
  };

  // NEW: delete handler
  const handleDeleteStudent = async () => {
    if (!deleteStudent) return;

    try {
      setDeleting(true);

      const response = await fetch(
        `/api/students/${deleteStudent._id}`,
        { method: "DELETE" }
      );

      const result = await response.json();

      if (!response.ok || !result?.success) {
        throw new Error(
          result?.error || "Failed to delete student"
        );
      }

      setStudents((prev) =>
        prev.filter(
          (student) => student._id !== deleteStudent._id
        )
      );

      toast.success("Student deleted successfully");
      setDeleteStudent(null);
    } catch (error) {
      console.error(error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to delete student"
      );
    } finally {
      setDeleting(false);
    }
  };

  const clearFilters = () => {
    setSearch("");
    setClassFilter("all");
    setDepartmentFilter("all");
    setStatusFilter("all");
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-6">
      <div className="mx-auto max-w-[1600px] space-y-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
              <GraduationCap size={25} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                Students
              </h1>

              <p className="text-sm text-slate-500">
                Manage all students
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={() => setShowAddStudent(true)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-600 px-4 py-2.5 text-sm font-semibold text-black transition hover:bg-emerald-700"
            >
              <UserPlus size={17} />
              Add Student
            </button>

            <button
              type="button"
              onClick={fetchStudents}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                size={17}
                className={
                  loading ? "animate-spin" : ""
                }
              />
              Refresh
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard
            title="Total Students"
            value={stats.total}
            icon={<Users size={20} />}
          />

          <StatCard
            title="Active"
            value={stats.active}
            icon={<UserCheck size={20} />}
          />

          <StatCard
            title="Inactive"
            value={stats.inactive}
            icon={<UserX size={20} />}
          />
        </div>

        {/* Filters */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="grid gap-3 lg:grid-cols-[1fr_180px_180px_160px_auto]">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
                placeholder="Search student..."
                className={`${inputClass} w-full pl-10`}
              />
            </div>

            <select
              value={classFilter}
              onChange={(e) =>
                setClassFilter(e.target.value)
              }
              className={inputClass}
            >
              <option value="all">All Classes</option>

              {classes.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <select
              value={departmentFilter}
              onChange={(e) =>
                setDepartmentFilter(e.target.value)
              }
              className={inputClass}
            >
              <option value="all">
                All Departments
              </option>

              {departments.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value)
              }
              className={inputClass}
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>

            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              <X size={16} />
              Clear
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-[1350px] w-full">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Student
                  </th>

                  <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Student ID
                  </th>

                  <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Admission ID
                  </th>

                  <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Class
                  </th>

                  <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Roll / Section
                  </th>

                  <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Guardian
                  </th>

                  <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Status
                  </th>

                  <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Created
                  </th>

                  <th className="sticky right-0 z-10 bg-slate-50 px-5 py-4 text-center text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td
                      colSpan={9}
                      className="px-5 py-16 text-center text-sm text-slate-500"
                    >
                      Loading students...
                    </td>
                  </tr>
                ) : filteredStudents.length === 0 ? (
                  <tr>
                    <td
                      colSpan={9}
                      className="px-5 py-16 text-center"
                    >
                      <div className="mx-auto max-w-sm">
                        <Users
                          size={40}
                          className="mx-auto text-slate-300"
                        />

                        <p className="mt-3 font-medium text-slate-700">
                          No students found
                        </p>

                        <p className="mt-1 text-sm text-slate-400">
                          Try changing your search or
                          filters.
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((student) => (
                    <tr
                      key={student._id}
                      className="transition hover:bg-slate-50"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-emerald-50 text-emerald-600">
                            {student.studentPhoto ? (
                              <img
                                src={student.studentPhoto}
                                alt={
                                  student.studentNameEn
                                }
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <GraduationCap
                                size={20}
                              />
                            )}
                          </div>

                          <div className="min-w-0">
                            <p className="truncate font-semibold text-slate-900">
                              {student.studentNameEn}
                            </p>

                            <p className="truncate text-xs text-slate-500">
                              {student.studentNameBn}
                            </p>

                            <p className="truncate text-xs text-slate-400">
                              {student.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-xs font-semibold text-slate-700">
                          {student.studentId}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-600">
                        {student.admissionId || "-"}
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-sm font-medium text-slate-800">
                          {student.admissionClass}
                        </p>

                        <p className="text-xs text-slate-500">
                          {student.department}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-600">
                        {student.rollNo || "-"}
                        {student.section
                          ? ` / ${student.section}`
                          : ""}
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-sm text-slate-700">
                          {student.fatherName}
                        </p>

                        <p className="text-xs text-slate-500">
                          {student.guardianPhone}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusBadge(
                            student.status
                          )}`}
                        >
                          {student.status === "active"
                            ? "Active"
                            : "Inactive"}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-500">
                        {formatDate(student.createdAt)}
                      </td>

                      <td className="sticky right-0 bg-white px-5 py-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setViewStudent(student)
                            }
                            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:border-sky-200 hover:bg-sky-50 hover:text-sky-700"
                          >
                            <Eye size={15} />
                            View
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              setSelectedStudent(student)
                            }
                            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700"
                          >
                            <Pencil size={15} />
                            Edit
                          </button>

                          {/* NEW: Delete */}
                          <button
                            type="button"
                            onClick={() =>
                              setDeleteStudent(student)
                            }
                            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                          >
                            <Trash2 size={15} />
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {!loading && (
            <div className="border-t border-slate-200 px-5 py-4 text-sm text-slate-500">
              Showing{" "}
              <span className="font-semibold text-slate-700">
                {filteredStudents.length}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-slate-700">
                {students.length}
              </span>{" "}
              students
            </div>
          )}
        </div>
      </div>

      {/* Add Student */}
      {showAddStudent && (
        <StudentAddModal
          onClose={() => setShowAddStudent(false)}
          onAdded={handleStudentAdded}
        />
      )}

      {/* Edit Student */}
      {selectedStudent && (
        <StudentEditModal
          student={selectedStudent}
          onClose={() => setSelectedStudent(null)}
          onUpdated={handleStudentUpdated}
        />
      )}

      {/* View Student */}
      {viewStudent && (
        <StudentViewModal
          student={viewStudent}
          onClose={() => setViewStudent(null)}
        />
      )}

      {/* Delete Confirmation */}
      {deleteStudent && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !deleting) {
              setDeleteStudent(null);
            }
          }}
        >
          <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="p-6">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-red-100 text-red-600">
                <AlertTriangle size={24} />
              </div>

              <h2 className="text-lg font-bold text-slate-900">
                Delete Student?
              </h2>

              <p className="mt-2 text-sm text-slate-600">
                Are you sure you want to delete{" "}
                <span className="font-semibold text-slate-900">
                  {deleteStudent.studentNameEn}
                </span>{" "}
                ({deleteStudent.studentId})? This action cannot
                be undone.
              </p>
            </div>

            <div className="flex justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4">
              <button
                type="button"
                onClick={() => setDeleteStudent(null)}
                disabled={deleting}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDeleteStudent}
                disabled={deleting}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deleting ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 size={16} />
                    Delete
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">{title}</p>

          <p className="mt-2 text-2xl font-bold text-slate-900">
            {value}
          </p>
        </div>

        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
          {icon}
        </div>
      </div>
    </div>
  );
}