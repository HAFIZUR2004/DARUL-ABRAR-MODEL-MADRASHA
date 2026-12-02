"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Trash2,
  Eye,
  Loader2,
  Search,
  User,
  Phone,
  BookOpen,
  CheckCircle,
  XCircle,
  X,
  Calendar,
  Mail,
  MapPin,
  Users,
  School,
  Droplet,
  Building,
  Hash,
  Clock,
  GraduationCap,
  CreditCard,
  FileText,
  ShieldCheck,
  RefreshCw,
  UserRound,
  MapPinned,
  CircleDollarSign,
} from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "motion/react";

interface Admission {
  _id: string;

  // =========================
  // Personal Information
  // =========================
  studentNameEn: string;
  studentNameBn: string;
  email: string;
  dob: string;
  gender: string;
  bloodGroup?: string;
  birthRegNo?: string;

  // =========================
  // Guardian Information
  // =========================
  fatherName: string;
  motherName: string;
  guardianPhone: string;

  // =========================
  // Academic Information
  // =========================
  admissionClass: string;
  department: string;
  previousSchool?: string;

  // =========================
  // Address
  // =========================
  presentAddress: string;
  permanentAddress: string;

  // =========================
  // Documents
  // =========================
  studentPhoto?: string;

  // =========================
  // System
  // =========================
  admissionId?: string;
  admissionDate?: string;

  status: "pending" | "approved" | "rejected";

  paymentStatus: "unpaid" | "paid" | "partial";

  adminNote?: string;

  createdAt: string;
  updatedAt?: string;
}

type Status = "pending" | "approved" | "rejected";

type StatusFilter =
  | "all"
  | "pending"
  | "approved"
  | "rejected";

/* =========================================================
   MAIN COMPONENT
========================================================= */

export default function AdminAdmissions() {
  const [admissions, setAdmissions] = useState<Admission[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");

  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("all");

  const [selected, setSelected] =
    useState<Admission | null>(null);

  const [updatingId, setUpdatingId] =
    useState<string | null>(null);

  /* =========================================================
     FETCH ADMISSIONS
  ========================================================= */

  const fetchAdmissions = async (
    showRefresh = false
  ) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const res = await fetch("/api/admission", {
        cache: "no-store",
      });

      const contentType =
        res.headers.get("content-type") || "";

      if (!contentType.includes("application/json")) {
        throw new Error(
          `Server returned ${res.status}. API route missing?`
        );
      }

      const result = await res.json();

      if (result.success) {
        setAdmissions(result.data || []);
      } else {
        toast.error(
          result.error || "ডাটা পাওয়া যায়নি"
        );
      }
    } catch (error) {
      console.error("Fetch Admissions Error:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "সার্ভারের সাথে যোগাযোগ সম্ভব হচ্ছে না"
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAdmissions();
  }, []);

  /* =========================================================
     DELETE
  ========================================================= */

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm(
      "আপনি কি নিশ্চিতভাবে এই শিক্ষার্থীর আবেদনটি ডিলিট করতে চান?"
    );

    if (!confirmed) return;

    try {
      const res = await fetch(
        `/api/admission/${id}`,
        {
          method: "DELETE",
        }
      );

      const result = await res.json();

      if (result.success) {
        setAdmissions((prev) =>
          prev.filter((item) => item._id !== id)
        );

        if (selected?._id === id) {
          setSelected(null);
        }

        toast.success(
          "আবেদনটি সফলভাবে ডিলিট করা হয়েছে"
        );
      } else {
        toast.error(
          result.error ||
            "আবেদনটি ডিলিট করা সম্ভব হয়নি"
        );
      }
    } catch (error) {
      console.error("Delete Error:", error);

      toast.error(
        "ডিলিট করার সময় টেকনিক্যাল সমস্যা হয়েছে"
      );
    }
  };

  /* =========================================================
     UPDATE STATUS
  ========================================================= */

  const handleStatusUpdate = async (
    id: string,
    status: Status
  ) => {
    try {
      setUpdatingId(id);

      const res = await fetch(
        `/api/admission/${id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status,
          }),
        }
      );

      const result = await res.json();

      if (result.success) {
        setAdmissions((prev) =>
          prev.map((item) =>
            item._id === id
              ? {
                  ...item,
                  status,
                }
              : item
          )
        );

        if (selected?._id === id) {
          setSelected({
            ...selected,
            status,
          });
        }

        const statusLabel =
          status === "approved"
            ? "অনুমোদিত"
            : status === "rejected"
            ? "বাতিল"
            : "পেন্ডিং";

        toast.success(
          `স্ট্যাটাস "${statusLabel}" করা হয়েছে`
        );
      } else {
        toast.error(
          result.error ||
            "স্ট্যাটাস আপডেট করা সম্ভব হয়নি"
        );
      }
    } catch (error) {
      console.error(
        "Status Update Error:",
        error
      );

      toast.error(
        "স্ট্যাটাস আপডেট করতে সমস্যা হয়েছে"
      );
    } finally {
      setUpdatingId(null);
    }
  };

  /* =========================================================
     FILTER
  ========================================================= */

  const filteredAdmissions = useMemo(() => {
    const search =
      searchQuery.trim().toLowerCase();

    return admissions.filter((item) => {
      const matchesSearch =
        !search ||
        item.studentNameEn
          ?.toLowerCase()
          .includes(search) ||
        item.studentNameBn
          ?.toLowerCase()
          .includes(search) ||
        item.email
          ?.toLowerCase()
          .includes(search) ||
        item.guardianPhone
          ?.toLowerCase()
          .includes(search) ||
        item.fatherName
          ?.toLowerCase()
          .includes(search) ||
        item.motherName
          ?.toLowerCase()
          .includes(search) ||
        item.department
          ?.toLowerCase()
          .includes(search) ||
        item.admissionClass
          ?.toLowerCase()
          .includes(search) ||
        item.admissionId
          ?.toLowerCase()
          .includes(search);

      const matchesStatus =
        statusFilter === "all" ||
        item.status === statusFilter;

      return (
        matchesSearch &&
        matchesStatus
      );
    });
  }, [
    admissions,
    searchQuery,
    statusFilter,
  ]);

  /* =========================================================
     STATS
  ========================================================= */

  const stats = {
    total: admissions.length,

    pending: admissions.filter(
      (item) =>
        item.status === "pending"
    ).length,

    approved: admissions.filter(
      (item) =>
        item.status === "approved"
    ).length,

    rejected: admissions.filter(
      (item) =>
        item.status === "rejected"
    ).length,

    paid: admissions.filter(
      (item) =>
        item.paymentStatus === "paid"
    ).length,

    unpaid: admissions.filter(
      (item) =>
        item.paymentStatus === "unpaid"
    ).length,

    partial: admissions.filter(
      (item) =>
        item.paymentStatus === "partial"
    ).length,
  };

  return (
    <div className="min-h-screen bg-slate-50/70 p-4 md:p-6 lg:p-8">
      <div className="mx-auto max-w-[1500px] space-y-6">

        {/* =====================================================
            HEADER
        ===================================================== */}

        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">

          <div>
            <div className="mb-2 flex items-center gap-2">

              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-white shadow-lg shadow-primary/20">
                <GraduationCap className="h-5 w-5" />
              </div>

              <span className="rounded-full bg-primary/10 px-3 py-1 text-[10px] font-black tracking-widest text-primary">
                ADMISSION MANAGEMENT
              </span>
            </div>

            <h2 className="text-2xl font-black tracking-tight text-slate-800 md:text-3xl">
              ভর্তি আবেদনসমূহ
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              শিক্ষার্থীদের ভর্তি আবেদন এবং সম্পূর্ণ তথ্য পরিচালনা করুন।
            </p>
          </div>

          <div className="flex w-full flex-col gap-3 sm:flex-row lg:w-auto">

            {/* Search */}
            <div className="relative w-full sm:w-[330px]">

              <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

              <input
                type="text"
                value={searchQuery}
                onChange={(e) =>
                  setSearchQuery(e.target.value)
                }
                placeholder="নাম, ফোন, ইমেইল বা ID..."
                className="h-12 w-full rounded-2xl border border-slate-200 bg-white pl-11 pr-10 text-sm font-medium text-slate-700 outline-none shadow-sm transition-all placeholder:text-slate-400 focus:border-primary focus:ring-4 focus:ring-primary/10"
              />

              {searchQuery && (
                <button
                  onClick={() =>
                    setSearchQuery("")
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:bg-slate-100"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Refresh */}
            <button
              onClick={() =>
                fetchAdmissions(true)
              }
              disabled={refreshing}
              className="flex h-12 items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 text-sm font-bold text-slate-600 shadow-sm transition-all hover:border-primary/30 hover:bg-primary/5 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw
                className={`h-4 w-4 ${
                  refreshing
                    ? "animate-spin"
                    : ""
                }`}
              />
              Refresh
            </button>

          </div>
        </div>

        {/* =====================================================
            STATS
        ===================================================== */}

        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">

          <StatCard
            title="মোট আবেদন"
            value={stats.total}
            icon={Users}
            className="bg-slate-100 text-slate-700"
          />

          <StatCard
            title="পেন্ডিং"
            value={stats.pending}
            icon={Clock}
            className="bg-amber-100 text-amber-700"
          />

          <StatCard
            title="অনুমোদিত"
            value={stats.approved}
            icon={CheckCircle}
            className="bg-emerald-100 text-emerald-700"
          />

          <StatCard
            title="বাতিল"
            value={stats.rejected}
            icon={XCircle}
            className="bg-red-100 text-red-700"
          />

        </div>

        {/* =====================================================
            PAYMENT STATS
        ===================================================== */}

        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">

          <MiniStat
            title="Paid"
            value={stats.paid}
            icon={CircleDollarSign}
            className="bg-emerald-50 text-emerald-600"
          />

          <MiniStat
            title="Unpaid"
            value={stats.unpaid}
            icon={CreditCard}
            className="bg-red-50 text-red-600"
          />

          <MiniStat
            title="Partial"
            value={stats.partial}
            icon={CreditCard}
            className="bg-amber-50 text-amber-600"
          />

        </div>

        {/* =====================================================
            FILTERS
        ===================================================== */}

        <div className="flex flex-wrap gap-2">

          <FilterButton
            active={statusFilter === "all"}
            onClick={() =>
              setStatusFilter("all")
            }
          >
            সব আবেদন
          </FilterButton>

          <FilterButton
            active={
              statusFilter === "pending"
            }
            onClick={() =>
              setStatusFilter("pending")
            }
          >
            পেন্ডিং
          </FilterButton>

          <FilterButton
            active={
              statusFilter === "approved"
            }
            onClick={() =>
              setStatusFilter("approved")
            }
          >
            অনুমোদিত
          </FilterButton>

          <FilterButton
            active={
              statusFilter === "rejected"
            }
            onClick={() =>
              setStatusFilter("rejected")
            }
          >
            বাতিল
          </FilterButton>

        </div>

        {/* =====================================================
            TABLE
        ===================================================== */}

        <div className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm">

          <div className="border-b border-slate-100 px-5 py-4 md:px-6">

            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">

              <div>
                <h3 className="font-black text-slate-800">
                  Admission Applications
                </h3>

                <p className="mt-0.5 text-xs text-slate-400">
                  {filteredAdmissions.length} টি আবেদন
                </p>
              </div>

              {searchQuery && (
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-500">
                  Search: {searchQuery}
                </span>
              )}

            </div>
          </div>

          <div className="overflow-x-auto">

            <table className="w-full min-w-[1100px] text-left">

              <thead className="border-b border-slate-100 bg-slate-50/70">

                <tr>

                  <TableHead>
                    শিক্ষার্থী
                  </TableHead>

                  <TableHead>
                    Admission ID
                  </TableHead>

                  <TableHead>
                    ক্লাস
                  </TableHead>

                  <TableHead>
                    বিভাগ
                  </TableHead>

                  <TableHead>
                    অভিভাবক
                  </TableHead>

                  <TableHead>
                    Payment
                  </TableHead>

                  <TableHead>
                    Status
                  </TableHead>

                  <TableHead align="right">
                    Action
                  </TableHead>

                </tr>

              </thead>

              <tbody className="divide-y divide-slate-100">

                {loading ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="py-24"
                    >
                      <div className="flex flex-col items-center gap-3">

                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/5">
                          <Loader2 className="h-7 w-7 animate-spin text-primary" />
                        </div>

                        <p className="text-sm text-slate-400">
                          আবেদনগুলো লোড হচ্ছে...
                        </p>

                      </div>
                    </td>
                  </tr>
                ) : filteredAdmissions.length > 0 ? (

                  filteredAdmissions.map(
                    (app) => (
                      <AdmissionRow
                        key={app._id}
                        app={app}
                        onView={() =>
                          setSelected(app)
                        }
                        onDelete={() =>
                          handleDelete(
                            app._id
                          )
                        }
                      />
                    )
                  )

                ) : (

                  <tr>
                    <td
                      colSpan={8}
                      className="py-24"
                    >

                      <div className="flex flex-col items-center">

                        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100">
                          <Search className="h-7 w-7 text-slate-400" />
                        </div>

                        <h3 className="font-bold text-slate-700">
                          কোনো আবেদন পাওয়া যায়নি
                        </h3>

                        <p className="mt-1 text-sm text-slate-400">
                          Search অথবা filter পরিবর্তন করে চেষ্টা করুন।
                        </p>

                      </div>

                    </td>
                  </tr>

                )}

              </tbody>

            </table>

          </div>
        </div>
      </div>

      {/* =====================================================
          DETAILS MODAL
      ===================================================== */}

      <AnimatePresence>

        {selected && (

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
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-3 backdrop-blur-md sm:p-5"
            onClick={() =>
              setSelected(null)
            }
          >

            <motion.div
              initial={{
                opacity: 0,
                scale: 0.96,
                y: 20,
              }}
              animate={{
                opacity: 1,
                scale: 1,
                y: 0,
              }}
              exit={{
                opacity: 0,
                scale: 0.96,
                y: 20,
              }}
              onClick={(e) =>
                e.stopPropagation()
              }
              className="flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-[30px] bg-slate-50 shadow-2xl"
            >

              {/* =================================================
                  MODAL TOP HEADER
              ================================================= */}

              <div className="shrink-0 border-b border-slate-100 bg-white">

                <div className="flex items-center justify-between px-5 py-4 sm:px-7">

                  <div>
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">
                      Student Profile
                    </p>

                    <h3 className="mt-1 text-lg font-black text-slate-800">
                      শিক্ষার্থীর সম্পূর্ণ তথ্য
                    </h3>
                  </div>

                  <button
                    onClick={() =>
                      setSelected(null)
                    }
                    className="flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 transition hover:bg-slate-200"
                  >
                    <X className="h-5 w-5" />
                  </button>

                </div>

                {/* =================================================
                    STUDENT PROFILE HEADER
                ================================================= */}

                <div className="relative overflow-hidden px-5 py-6 sm:px-7">

                  <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-indigo-50" />

                  <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">

                    {/* Photo */}

                    <div className="relative shrink-0">

                      {selected.studentPhoto ? (

                        <img
                          src={selected.studentPhoto}
                          alt={
                            selected.studentNameEn
                          }
                          className="h-28 w-28 rounded-[24px] border-4 border-white object-cover shadow-xl ring-1 ring-slate-200 sm:h-32 sm:w-32"
                        />

                      ) : (

                        <div className="flex h-28 w-28 items-center justify-center rounded-[24px] border-4 border-white bg-slate-100 text-slate-400 shadow-xl ring-1 ring-slate-200 sm:h-32 sm:w-32">
                          <User className="h-14 w-14" />
                        </div>

                      )}

                      <div className="absolute -bottom-2 -right-2 flex h-9 w-9 items-center justify-center rounded-xl border-4 border-white bg-emerald-500 text-white shadow-md">
                        <ShieldCheck className="h-4 w-4" />
                      </div>

                    </div>

                    {/* Student Information */}

                    <div className="min-w-0 flex-1">

                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">

                        <div>

                          <h4 className="text-2xl font-black tracking-tight text-slate-900">
                            {
                              selected.studentNameEn
                            }
                          </h4>

                          <p className="mt-1 text-base font-medium text-slate-500">
                            {
                              selected.studentNameBn
                            }
                          </p>

                          <div className="mt-3 flex flex-wrap items-center gap-2">

                            <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-1.5 font-mono text-xs font-bold text-white">
                              <Hash className="h-3.5 w-3.5" />

                              {selected.admissionId ||
                                "N/A"}
                            </span>

                            <StatusBadge
                              status={
                                selected.status
                              }
                            />

                            <PaymentBadge
                              status={
                                selected.paymentStatus
                              }
                            />

                          </div>

                        </div>

                        <div className="sm:text-right">

                          <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                            Application Date
                          </p>

                          <p className="mt-1 text-sm font-bold text-slate-700">
                            {formatDate(
                              selected.createdAt
                            )}
                          </p>

                        </div>

                      </div>

                    </div>

                  </div>

                </div>
              </div>

              {/* =================================================
                  MODAL CONTENT
              ================================================= */}

              <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">

                <div className="space-y-5">

                  {/* =================================================
                      PERSONAL INFORMATION
                  ================================================= */}

                  <DetailSection
                    title="ব্যক্তিগত তথ্য"
                    subtitle="Student personal information"
                    icon={UserRound}
                  >

                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">

                      <InfoItem
                        icon={User}
                        label="শিক্ষার্থীর নাম (English)"
                        value={
                          selected.studentNameEn
                        }
                      />

                      <InfoItem
                        icon={User}
                        label="শিক্ষার্থীর নাম (বাংলা)"
                        value={
                          selected.studentNameBn
                        }
                      />

                      <InfoItem
                        icon={Mail}
                        label="ইমেইল"
                        value={
                          selected.email
                        }
                        href={`mailto:${selected.email}`}
                      />

                      <InfoItem
                        icon={Calendar}
                        label="জন্ম তারিখ"
                        value={
                          selected.dob
                        }
                      />

                      <InfoItem
                        icon={User}
                        label="লিঙ্গ"
                        value={getGenderLabel(
                          selected.gender
                        )}
                      />

                      <InfoItem
                        icon={Droplet}
                        label="রক্তের গ্রুপ"
                        value={
                          selected.bloodGroup ||
                          "তথ্য দেওয়া হয়নি"
                        }
                        highlight={
                          !!selected.bloodGroup
                        }
                      />

                      <InfoItem
                        icon={Hash}
                        label="জন্ম নিবন্ধন নম্বর"
                        value={
                          selected.birthRegNo ||
                          "তথ্য দেওয়া হয়নি"
                        }
                        className="sm:col-span-2 lg:col-span-3"
                      />

                    </div>

                  </DetailSection>

                  {/* =================================================
                      GUARDIAN INFORMATION
                  ================================================= */}

                  <DetailSection
                    title="অভিভাবকের তথ্য"
                    subtitle="Parent / guardian information"
                    icon={Users}
                  >

                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">

                      <InfoItem
                        icon={UserRound}
                        label="পিতার নাম"
                        value={
                          selected.fatherName
                        }
                      />

                      <InfoItem
                        icon={UserRound}
                        label="মাতার নাম"
                        value={
                          selected.motherName
                        }
                      />

                      <InfoItem
                        icon={Phone}
                        label="অভিভাবকের ফোন নম্বর"
                        value={
                          selected.guardianPhone
                        }
                        href={`tel:${selected.guardianPhone}`}
                        highlight
                      />

                    </div>

                  </DetailSection>

                  {/* =================================================
                      ACADEMIC INFORMATION
                  ================================================= */}

                  <DetailSection
                    title="শিক্ষাগত তথ্য"
                    subtitle="Admission & academic information"
                    icon={GraduationCap}
                  >

                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">

                      <InfoItem
                        icon={School}
                        label="ভর্তি ক্লাস"
                        value={
                          selected.admissionClass
                        }
                        highlight
                      />

                      <InfoItem
                        icon={BookOpen}
                        label="ভর্তি বিভাগ"
                        value={getDepartmentLabel(
                          selected.department
                        )}
                        highlight
                      />

                      <InfoItem
                        icon={Building}
                        label="পূর্ববর্তী প্রতিষ্ঠানের নাম"
                        value={
                          selected.previousSchool ||
                          "তথ্য দেওয়া হয়নি"
                        }
                      />

                    </div>

                  </DetailSection>

                  {/* =================================================
                      ADDRESS
                  ================================================= */}

                  <DetailSection
                    title="ঠিকানা"
                    subtitle="Student address information"
                    icon={MapPinned}
                  >

                    <div className="grid gap-4 md:grid-cols-2">

                      <AddressCard
                        title="বর্তমান ঠিকানা"
                        address={
                          selected.presentAddress
                        }
                      />

                      <AddressCard
                        title="স্থায়ী ঠিকানা"
                        address={
                          selected.permanentAddress
                        }
                      />

                    </div>

                  </DetailSection>

                  {/* =================================================
                      ADMISSION INFORMATION
                  ================================================= */}

                  <DetailSection
                    title="ভর্তি ও আবেদন তথ্য"
                    subtitle="Admission application information"
                    icon={FileText}
                  >

                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">

                      <InfoItem
                        icon={Hash}
                        label="Admission ID"
                        value={
                          selected.admissionId ||
                          "N/A"
                        }
                        mono
                      />

                      <InfoItem
                        icon={Calendar}
                        label="Admission Date"
                        value={formatDate(
                          selected.admissionDate
                        )}
                      />

                      <InfoItem
                        icon={CheckCircle}
                        label="Application Status"
                        value={getStatusLabel(
                          selected.status
                        )}
                      />

                      <InfoItem
                        icon={CreditCard}
                        label="Payment Status"
                        value={getPaymentLabel(
                          selected.paymentStatus
                        )}
                      />

                      <InfoItem
                        icon={Calendar}
                        label="Created At"
                        value={formatDateTime(
                          selected.createdAt
                        )}
                      />

                      <InfoItem
                        icon={RefreshCw}
                        label="Updated At"
                        value={formatDateTime(
                          selected.updatedAt
                        )}
                      />

                    </div>

                  </DetailSection>

                  {/* =================================================
                      ADMIN NOTE
                  ================================================= */}

                  <DetailSection
                    title="Admin Note"
                    subtitle="Internal administration note"
                    icon={FileText}
                  >

                    {selected.adminNote ? (

                      <div className="rounded-2xl border border-amber-100 bg-amber-50 p-4">

                        <p className="whitespace-pre-wrap text-sm leading-7 text-amber-900">
                          {
                            selected.adminNote
                          }
                        </p>

                      </div>

                    ) : (

                      <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">

                        <p className="text-sm font-medium text-slate-400">
                          কোনো Admin Note দেওয়া হয়নি।
                        </p>

                      </div>

                    )}

                  </DetailSection>

                  {/* =================================================
                      DATABASE INFORMATION
                  ================================================= */}

                  <DetailSection
                    title="System Information"
                    subtitle="Database & system information"
                    icon={Hash}
                  >

                    <div className="grid gap-3 sm:grid-cols-2">

                      <InfoItem
                        icon={Hash}
                        label="MongoDB ID"
                        value={
                          selected._id
                        }
                        mono
                      />

                      <InfoItem
                        icon={ShieldCheck}
                        label="Current Status"
                        value={getStatusLabel(
                          selected.status
                        )}
                      />

                    </div>

                  </DetailSection>

                  {/* =================================================
                      STATUS OVERVIEW
                  ================================================= */}

                  <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">

                    <div className="mb-4 flex items-center justify-between gap-3">

                      <div>

                        <h4 className="font-black text-slate-800">
                          Application Status
                        </h4>

                        <p className="mt-0.5 text-xs text-slate-400">
                          ভর্তি আবেদনের বর্তমান অবস্থা
                        </p>

                      </div>

                      <StatusBadge
                        status={
                          selected.status
                        }
                      />

                    </div>

                    <div className="grid gap-3 sm:grid-cols-3">

                      <StatusOption
                        active={
                          selected.status ===
                          "approved"
                        }
                        color="green"
                        icon={CheckCircle}
                        title="Approved"
                        description="আবেদন অনুমোদিত"
                      />

                      <StatusOption
                        active={
                          selected.status ===
                          "pending"
                        }
                        color="amber"
                        icon={Clock}
                        title="Pending"
                        description="পর্যালোচনা প্রয়োজন"
                      />

                      <StatusOption
                        active={
                          selected.status ===
                          "rejected"
                        }
                        color="red"
                        icon={XCircle}
                        title="Rejected"
                        description="আবেদন বাতিল"
                      />

                    </div>

                  </div>

                </div>
              </div>

              {/* =================================================
                  FOOTER
              ================================================= */}

              <div className="shrink-0 border-t border-slate-200 bg-white p-4 sm:p-5">

                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

                  <div>

                    <p className="text-[10px] font-black uppercase tracking-[0.15em] text-slate-400">
                      APPLICATION ACTIONS
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      শিক্ষার্থীর আবেদনের বর্তমান স্ট্যাটাস পরিবর্তন করুন।
                    </p>

                  </div>

                  <div className="grid grid-cols-2 gap-2 sm:flex">

                    <ActionButton
                      variant="green"
                      icon={CheckCircle}
                      disabled={
                        updatingId ===
                          selected._id ||
                        selected.status ===
                          "approved"
                      }
                      onClick={() =>
                        handleStatusUpdate(
                          selected._id,
                          "approved"
                        )
                      }
                    >
                      অনুমোদন
                    </ActionButton>

                    <ActionButton
                      variant="amber"
                      icon={Clock}
                      disabled={
                        updatingId ===
                          selected._id ||
                        selected.status ===
                          "pending"
                      }
                      onClick={() =>
                        handleStatusUpdate(
                          selected._id,
                          "pending"
                        )
                      }
                    >
                      পেন্ডিং
                    </ActionButton>

                    <ActionButton
                      variant="red"
                      icon={XCircle}
                      disabled={
                        updatingId ===
                          selected._id ||
                        selected.status ===
                          "rejected"
                      }
                      onClick={() =>
                        handleStatusUpdate(
                          selected._id,
                          "rejected"
                        )
                      }
                    >
                      বাতিল
                    </ActionButton>

                    <button
                      onClick={() =>
                        handleDelete(
                          selected._id
                        )
                      }
                      disabled={
                        updatingId ===
                        selected._id
                      }
                      className="flex h-11 items-center justify-center gap-2 rounded-xl bg-slate-100 px-4 text-sm font-bold text-slate-600 transition-all hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Trash2 className="h-4 w-4" />
                      Delete
                    </button>

                  </div>

                </div>

              </div>

            </motion.div>

          </motion.div>

        )}

      </AnimatePresence>
    </div>
  );
}

/* =========================================================
   STAT CARD
========================================================= */

function StatCard({
  title,
  value,
  icon: Icon,
  className,
}: {
  title: string;
  value: number;
  icon: React.ElementType;
  className: string;
}) {
  return (
    <div className="group rounded-3xl border border-slate-200 bg-white p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md md:p-5">

      <div className="flex items-start justify-between gap-3">

        <div>

          <p className="text-xs font-bold text-slate-400">
            {title}
          </p>

          <p className="mt-2 text-2xl font-black text-slate-800 md:text-3xl">
            {value}
          </p>

        </div>

        <div
          className={`flex h-11 w-11 items-center justify-center rounded-2xl ${className}`}
        >
          <Icon className="h-5 w-5" />
        </div>

      </div>

    </div>
  );
}

/* =========================================================
   MINI STAT
========================================================= */

function MiniStat({
  title,
  value,
  icon: Icon,
  className,
}: {
  title: string;
  value: number;
  icon: React.ElementType;
  className: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">

      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${className}`}
      >
        <Icon className="h-5 w-5" />
      </div>

      <div>

        <p className="text-xs font-semibold text-slate-400">
          {title}
        </p>

        <p className="text-lg font-black text-slate-800">
          {value}
        </p>

      </div>

    </div>
  );
}

/* =========================================================
   FILTER BUTTON
========================================================= */

function FilterButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-xl px-4 py-2.5 text-sm font-bold transition-all ${
        active
          ? "bg-primary text-white shadow-lg shadow-primary/20"
          : "border border-slate-200 bg-white text-slate-600 hover:border-primary/20 hover:bg-primary/5"
      }`}
    >
      {children}
    </button>
  );
}

/* =========================================================
   TABLE HEAD
========================================================= */

function TableHead({
  children,
  align = "left",
}: {
  children: React.ReactNode;
  align?: "left" | "right";
}) {
  return (
    <th
      className={`px-5 py-4 text-[10px] font-black uppercase tracking-[0.15em] text-slate-400 ${
        align === "right"
          ? "text-right"
          : "text-left"
      }`}
    >
      {children}
    </th>
  );
}

/* =========================================================
   ADMISSION ROW
========================================================= */

function AdmissionRow({
  app,
  onView,
  onDelete,
}: {
  app: Admission;
  onView: () => void;
  onDelete: () => void;
}) {
  return (
    <tr className="group transition-colors hover:bg-slate-50/80">

      {/* Student */}

      <td className="px-5 py-4">

        <div className="flex items-center gap-3">

          {app.studentPhoto ? (

            <img
              src={app.studentPhoto}
              alt={app.studentNameEn}
              className="h-11 w-11 shrink-0 rounded-2xl border border-slate-200 object-cover"
            />

          ) : (

            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <User className="h-5 w-5" />
            </div>

          )}

          <div className="min-w-0">

            <p className="max-w-[190px] truncate text-sm font-bold text-slate-800">
              {app.studentNameEn}
            </p>

            <p className="mt-0.5 max-w-[190px] truncate text-xs text-slate-400">
              {app.studentNameBn}
            </p>

          </div>

        </div>

      </td>

      {/* Admission ID */}

      <td className="px-5 py-4">

        <span className="rounded-lg bg-slate-100 px-2.5 py-1.5 font-mono text-xs font-bold text-slate-600">
          {app.admissionId || "N/A"}
        </span>

      </td>

      {/* Class */}

      <td className="px-5 py-4">

        <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-700">

          <School className="h-4 w-4 text-slate-300" />

          {app.admissionClass ||
            "N/A"}

        </div>

      </td>

      {/* Department */}

      <td className="px-5 py-4">

        <span className="rounded-lg bg-primary/5 px-2.5 py-1.5 text-xs font-bold text-primary">

          {getDepartmentLabel(
            app.department
          )}

        </span>

      </td>

      {/* Guardian */}

      <td className="px-5 py-4">

        <div>

          <p className="text-sm font-semibold text-slate-700">
            {app.fatherName}
          </p>

          <a
            href={`tel:${app.guardianPhone}`}
            className="mt-1 flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-primary"
          >
            <Phone className="h-3.5 w-3.5" />
            {app.guardianPhone}
          </a>

        </div>

      </td>

      {/* Payment */}

      <td className="px-5 py-4">

        <PaymentBadge
          status={
            app.paymentStatus
          }
        />

      </td>

      {/* Status */}

      <td className="px-5 py-4">

        <StatusBadge
          status={app.status}
        />

      </td>

      {/* Actions */}

      <td className="px-5 py-4">

        <div className="flex justify-end gap-1">

          <button
            onClick={onView}
            className="rounded-xl p-2.5 text-slate-400 transition-all hover:bg-primary/10 hover:text-primary"
            title="সম্পূর্ণ তথ্য দেখুন"
          >
            <Eye className="h-4 w-4" />
          </button>

          <button
            onClick={onDelete}
            className="rounded-xl p-2.5 text-slate-400 transition-all hover:bg-red-50 hover:text-red-500"
            title="ডিলিট করুন"
          >
            <Trash2 className="h-4 w-4" />
          </button>

        </div>

      </td>

    </tr>
  );
}

/* =========================================================
   DETAIL SECTION
========================================================= */

function DetailSection({
  title,
  subtitle,
  icon: Icon,
  children,
}: {
  title: string;
  subtitle: string;
  icon: React.ElementType;
  children: React.ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">

      <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4">

        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Icon className="h-5 w-5" />
        </div>

        <div>

          <h3 className="text-sm font-black text-slate-800">
            {title}
          </h3>

          <p className="mt-0.5 text-[11px] font-medium text-slate-400">
            {subtitle}
          </p>

        </div>

      </div>

      <div className="p-4 sm:p-5">
        {children}
      </div>

    </section>
  );
}

/* =========================================================
   INFO ITEM
========================================================= */

function InfoItem({
  icon: Icon,
  label,
  value,
  href,
  highlight = false,
  className = "",
  mono = false,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  href?: string;
  highlight?: boolean;
  className?: string;
  mono?: boolean;
}) {
  const content = (
    <div
      className={`group flex min-h-[76px] items-start gap-3 rounded-2xl border p-3.5 transition-all ${
        highlight
          ? "border-primary/10 bg-primary/[0.03] hover:border-primary/20 hover:bg-primary/[0.05]"
          : "border-slate-100 bg-slate-50/60 hover:border-slate-200 hover:bg-white"
      } ${className}`}
    >

      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
          highlight
            ? "bg-primary/10 text-primary"
            : "bg-white text-slate-400 shadow-sm"
        }`}
      >
        <Icon className="h-4 w-4" />
      </div>

      <div className="min-w-0 flex-1">

        <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
          {label}
        </p>

        <p
          className={`mt-1 break-words ${
            mono
              ? "font-mono text-xs text-slate-600"
              : "text-sm font-bold text-slate-700"
          }`}
        >
          {value}
        </p>

      </div>

    </div>
  );

  if (href) {
    return (
      <a
        href={href}
        className="block transition-transform hover:-translate-y-0.5"
      >
        {content}
      </a>
    );
  }

  return content;
}

/* =========================================================
   ADDRESS CARD
========================================================= */

function AddressCard({
  title,
  address,
}: {
  title: string;
  address: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4 transition-all hover:border-primary/10 hover:bg-primary/[0.02]">

      <div className="mb-3 flex items-center gap-2">

        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <MapPin className="h-4 w-4" />
        </div>

        <div>

          <p className="text-xs font-black text-slate-700">
            {title}
          </p>

          <p className="text-[10px] font-medium text-slate-400">
            Address
          </p>

        </div>

      </div>

      <p className="whitespace-pre-wrap text-sm font-medium leading-6 text-slate-600">
        {address ||
          "তথ্য দেওয়া হয়নি"}
      </p>

    </div>
  );
}

/* =========================================================
   STATUS BADGE
========================================================= */

function StatusBadge({
  status,
}: {
  status: Status;
}) {
  const config = {
    approved: {
      label: "অনুমোদিত",
      className:
        "bg-emerald-50 text-emerald-700 border-emerald-100",
      icon: CheckCircle,
    },

    pending: {
      label: "পেন্ডিং",
      className:
        "bg-amber-50 text-amber-700 border-amber-100",
      icon: Clock,
    },

    rejected: {
      label: "বাতিল",
      className:
        "bg-red-50 text-red-700 border-red-100",
      icon: XCircle,
    },
  };

  const item = config[status];

  const Icon = item.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-black ${item.className}`}
    >
      <Icon className="h-3 w-3" />
      {item.label}
    </span>
  );
}

/* =========================================================
   PAYMENT BADGE
========================================================= */

function PaymentBadge({
  status,
}: {
  status:
    | "unpaid"
    | "paid"
    | "partial";
}) {
  const config = {
    paid: {
      label: "Paid",
      className:
        "bg-emerald-50 text-emerald-700 border-emerald-100",
    },

    unpaid: {
      label: "Unpaid",
      className:
        "bg-red-50 text-red-700 border-red-100",
    },

    partial: {
      label: "Partial",
      className:
        "bg-amber-50 text-amber-700 border-amber-100",
    },
  };

  const item = config[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-black ${item.className}`}
    >
      <CreditCard className="h-3 w-3" />
      {item.label}
    </span>
  );
}

/* =========================================================
   STATUS OPTION
========================================================= */

function StatusOption({
  active,
  color,
  icon: Icon,
  title,
  description,
}: {
  active: boolean;
  color:
    | "green"
    | "amber"
    | "red";
  icon: React.ElementType;
  title: string;
  description: string;
}) {
  const colors = {
    green: {
      active:
        "border-emerald-200 bg-emerald-50 text-emerald-700",
      icon:
        "bg-emerald-100 text-emerald-600",
    },

    amber: {
      active:
        "border-amber-200 bg-amber-50 text-amber-700",
      icon:
        "bg-amber-100 text-amber-600",
    },

    red: {
      active:
        "border-red-200 bg-red-50 text-red-700",
      icon:
        "bg-red-100 text-red-600",
    },
  };

  return (
    <div
      className={`rounded-2xl border p-3 transition-all ${
        active
          ? colors[color].active
          : "border-slate-100 bg-slate-50/60"
      }`}
    >

      <div className="flex items-center gap-3">

        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${colors[color].icon}`}
        >
          <Icon className="h-4 w-4" />
        </div>

        <div>

          <p
            className={`text-xs font-black ${
              active
                ? ""
                : "text-slate-600"
            }`}
          >
            {title}
          </p>

          <p
            className={`mt-0.5 text-[10px] ${
              active
                ? "opacity-70"
                : "text-slate-400"
            }`}
          >
            {description}
          </p>

        </div>

      </div>

    </div>
  );
}

/* =========================================================
   ACTION BUTTON
========================================================= */

function ActionButton({
  children,
  icon: Icon,
  variant,
  disabled,
  onClick,
}: {
  children: React.ReactNode;
  icon: React.ElementType;
  variant:
    | "green"
    | "amber"
    | "red";
  disabled?: boolean;
  onClick: () => void;
}) {
  const classes = {
    green:
      "bg-emerald-500 hover:bg-emerald-600 shadow-emerald-500/20",

    amber:
      "bg-amber-500 hover:bg-amber-600 shadow-amber-500/20",

    red:
      "bg-red-500 hover:bg-red-600 shadow-red-500/20",
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`flex h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold text-white shadow-lg transition-all disabled:cursor-not-allowed disabled:opacity-40 ${classes[variant]}`}
    >
      {disabled ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <Icon className="h-4 w-4" />
      )}

      {children}
    </button>
  );
}

/* =========================================================
   HELPERS
========================================================= */

function getDepartmentLabel(
  department?: string
) {
  const labels: Record<
    string,
    string
  > = {
    noorani: "নূরানী",
    hifz: "হিফজ",
    kitab: "কিতাব",
  };

  return (
    labels[department || ""] ||
    department ||
    "তথ্য দেওয়া হয়নি"
  );
}

function getGenderLabel(
  gender?: string
) {
  const labels: Record<
    string,
    string
  > = {
    male: "ছেলে",
    female: "মেয়ে",
    other: "অন্যান্য",
  };

  return (
    labels[gender || ""] ||
    gender ||
    "তথ্য দেওয়া হয়নি"
  );
}

function getStatusLabel(
  status?: Status
) {
  const labels = {
    pending: "পেন্ডিং",
    approved: "অনুমোদিত",
    rejected: "বাতিল",
  };

  return (
    labels[status || "pending"] ||
    "N/A"
  );
}

function getPaymentLabel(
  status?:
    | "unpaid"
    | "paid"
    | "partial"
) {
  const labels = {
    unpaid: "Unpaid",
    paid: "Paid",
    partial: "Partial",
  };

  return (
    labels[status || "unpaid"] ||
    "N/A"
  );
}

function formatDate(
  date?: string
) {
  if (!date) {
    return "N/A";
  }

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
      year: "numeric",
      month: "long",
      day: "numeric",
    }
  );
}

function formatDateTime(
  date?: string
) {
  if (!date) {
    return "N/A";
  }

  const parsed =
    new Date(date);

  if (
    Number.isNaN(
      parsed.getTime()
    )
  ) {
    return date;
  }

  return parsed.toLocaleString(
    "bn-BD",
    {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }
  );
}