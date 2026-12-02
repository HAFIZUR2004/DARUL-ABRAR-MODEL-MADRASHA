"use client";

import React, { useState } from "react";
import {
  X,
  UserPlus,
  Upload,
  Loader2,
  User,
  Users,
  GraduationCap,
  MapPin,
  Image as ImageIcon,
} from "lucide-react";
import { toast } from "sonner";

interface Student {
  _id: string;
  studentId: string;
  admissionId?: string;
  studentNameEn: string;
  studentNameBn: string;
  email: string;
  dob: string;
  gender: string;
  bloodGroup?: string;
  birthRegNo?: string;
  fatherName: string;
  motherName: string;
  guardianPhone: string;
  admissionClass: string;
  department: string;
  shift?: string;                 // <-- NEW
  previousSchool?: string;
  presentAddress: string;
  permanentAddress: string;
  studentPhoto?: string;
  rollNo?: string;
  section?: string;
  status: "active" | "inactive";
  createdAt?: string;
  updatedAt?: string;
}

interface StudentAddModalProps {
  onClose: () => void;
  onAdded: (student: Student) => void;
}

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10";

const labelClass =
  "mb-2 block text-sm font-medium text-slate-700";

const sectionClass =
  "rounded-2xl border border-slate-200 bg-slate-50/50 p-5";

export default function StudentAddModal({
  onClose,
  onAdded,
}: StudentAddModalProps) {
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [form, setForm] = useState({
    admissionId: "",
    studentNameEn: "",
    studentNameBn: "",
    email: "",
    dob: "",
    gender: "",
    bloodGroup: "",
    birthRegNo: "",
    fatherName: "",
    motherName: "",
    guardianPhone: "",
    admissionClass: "",
    department: "",
    shift: "1st Shift",          // <-- NEW
    previousSchool: "",
    presentAddress: "",
    permanentAddress: "",
    studentPhoto: "",
    rollNo: "",
    section: "",
    status: "active" as "active" | "inactive",
  });

  const updateField = (
    field: keyof typeof form,
    value: string
  ) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const uploadPhoto = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be less than 5MB");
      return;
    }

    try {
      setUploading(true);

      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();

      if (!response.ok || !result?.url) {
        throw new Error(result?.error || "Image upload failed");
      }

      updateField("studentPhoto", result.url);
      toast.success("Student photo uploaded");
    } catch (error) {
      console.error(error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Image upload failed"
      );
    } finally {
      setUploading(false);
    }
  };

  const validateForm = () => {
    if (!form.studentNameEn.trim()) {
      toast.error("English name is required");
      return false;
    }

    if (!form.studentNameBn.trim()) {
      toast.error("Bangla name is required");
      return false;
    }

    if (!form.email.trim()) {
      toast.error("Email is required");
      return false;
    }

    if (!form.dob) {
      toast.error("Date of birth is required");
      return false;
    }

    if (!form.gender) {
      toast.error("Gender is required");
      return false;
    }

    if (!form.fatherName.trim()) {
      toast.error("Father name is required");
      return false;
    }

    if (!form.motherName.trim()) {
      toast.error("Mother name is required");
      return false;
    }

    if (!form.guardianPhone.trim()) {
      toast.error("Guardian phone is required");
      return false;
    }

    if (!form.admissionClass.trim()) {
      toast.error("Admission class is required");
      return false;
    }

    if (!form.department.trim()) {
      toast.error("Department is required");
      return false;
    }

    if (!form.shift.trim()) {                    // <-- NEW
      toast.error("Shift is required");
      return false;
    }

    if (!form.presentAddress.trim()) {
      toast.error("Present address is required");
      return false;
    }

    if (!form.permanentAddress.trim()) {
      toast.error("Permanent address is required");
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(form.email)) {
      toast.error("Please enter a valid email address");
      return false;
    }

    return true;
  };

  const handleSubmit = async (
    event: React.FormEvent
  ) => {
    event.preventDefault();

    if (!validateForm()) return;

    try {
      setLoading(true);

      const response = await fetch("/api/students", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const result = await response.json();

      if (!response.ok || !result?.success) {
        throw new Error(
          result?.error || "Failed to add student"
        );
      }

      toast.success(
        `Student added successfully — ${result.data.studentId}`
      );

      onAdded(result.data);
    } catch (error) {
      console.error(error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to add student"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !loading) {
          onClose();
        }
      }}
    >
      <div className="flex max-h-[95vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
              <UserPlus size={21} />
            </div>

            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Add New Student
              </h2>

              <p className="text-sm text-slate-500">
                Create a new student profile
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 disabled:opacity-50"
          >
            <X size={21} />
          </button>
        </div>

        {/* Body */}
        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="overflow-y-auto p-6">
            <div className="space-y-6">
              {/* Profile */}
              <section className={sectionClass}>
                <div className="mb-5 flex items-center gap-3">
                  <User size={19} className="text-emerald-600" />

                  <div>
                    <h3 className="font-semibold text-slate-900">
                      Student Profile
                    </h3>

                    <p className="text-xs text-slate-500">
                      Basic student identification
                    </p>
                  </div>
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                  <div>
                    <label className={labelClass}>
                      Admission ID
                    </label>

                    <input
                      value={form.admissionId}
                      onChange={(e) =>
                        updateField(
                          "admissionId",
                          e.target.value
                        )
                      }
                      placeholder="ADM-2026-001"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Roll Number
                    </label>

                    <input
                      value={form.rollNo}
                      onChange={(e) =>
                        updateField("rollNo", e.target.value)
                      }
                      placeholder="001"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Section
                    </label>

                    <input
                      value={form.section}
                      onChange={(e) =>
                        updateField(
                          "section",
                          e.target.value
                        )
                      }
                      placeholder="A"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Status
                    </label>

                    <select
                      value={form.status}
                      onChange={(e) =>
                        updateField(
                          "status",
                          e.target.value
                        )
                      }
                      className={inputClass}
                    >
                      <option value="active">Active</option>
                      <option value="inactive">
                        Inactive
                      </option>
                    </select>
                  </div>
                </div>
              </section>

              {/* Photo */}
              <section className={sectionClass}>
                <div className="mb-5 flex items-center gap-3">
                  <ImageIcon
                    size={19}
                    className="text-emerald-600"
                  />

                  <div>
                    <h3 className="font-semibold text-slate-900">
                      Student Photo
                    </h3>

                    <p className="text-xs text-slate-500">
                      Upload profile image
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-dashed border-slate-300 bg-white">
                    {form.studentPhoto ? (
                      <img
                        src={form.studentPhoto}
                        alt="Student"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <User
                        size={35}
                        className="text-slate-300"
                      />
                    )}
                  </div>

                  <div>
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-100">
                      {uploading ? (
                        <Loader2
                          size={17}
                          className="animate-spin"
                        />
                      ) : (
                        <Upload size={17} />
                      )}

                      {uploading
                        ? "Uploading..."
                        : "Upload Photo"}

                      <input
                        type="file"
                        accept="image/*"
                        onChange={uploadPhoto}
                        disabled={uploading}
                        className="hidden"
                      />
                    </label>

                    <p className="mt-2 text-xs text-slate-400">
                      JPG, PNG or WEBP. Maximum 5MB.
                    </p>
                  </div>
                </div>
              </section>

              {/* Personal */}
              <section className={sectionClass}>
                <div className="mb-5 flex items-center gap-3">
                  <User size={19} className="text-emerald-600" />

                  <div>
                    <h3 className="font-semibold text-slate-900">
                      Personal Information
                    </h3>

                    <p className="text-xs text-slate-500">
                      Student personal details
                    </p>
                  </div>
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                  <div>
                    <label className={labelClass}>
                      Name in English *
                    </label>

                    <input
                      value={form.studentNameEn}
                      onChange={(e) =>
                        updateField(
                          "studentNameEn",
                          e.target.value
                        )
                      }
                      placeholder="Student full name"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Name in Bangla *
                    </label>

                    <input
                      value={form.studentNameBn}
                      onChange={(e) =>
                        updateField(
                          "studentNameBn",
                          e.target.value
                        )
                      }
                      placeholder="শিক্ষার্থীর পূর্ণ নাম"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Email *
                    </label>

                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) =>
                        updateField(
                          "email",
                          e.target.value
                        )
                      }
                      placeholder="student@example.com"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Date of Birth *
                    </label>

                    <input
                      type="date"
                      value={form.dob}
                      onChange={(e) =>
                        updateField("dob", e.target.value)
                      }
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Gender *
                    </label>

                    <select
                      value={form.gender}
                      onChange={(e) =>
                        updateField(
                          "gender",
                          e.target.value
                        )
                      }
                      className={inputClass}
                    >
                      <option value="">
                        Select gender
                      </option>
                      <option value="male">Male</option>
                      <option value="female">
                        Female
                      </option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>
                      Blood Group
                    </label>

                    <select
                      value={form.bloodGroup}
                      onChange={(e) =>
                        updateField(
                          "bloodGroup",
                          e.target.value
                        )
                      }
                      className={inputClass}
                    >
                      <option value="">
                        Select blood group
                      </option>
                      <option value="A+">A+</option>
                      <option value="A-">A-</option>
                      <option value="B+">B+</option>
                      <option value="B-">B-</option>
                      <option value="AB+">AB+</option>
                      <option value="AB-">AB-</option>
                      <option value="O+">O+</option>
                      <option value="O-">O-</option>
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <label className={labelClass}>
                      Birth Registration Number
                    </label>

                    <input
                      value={form.birthRegNo}
                      onChange={(e) =>
                        updateField(
                          "birthRegNo",
                          e.target.value
                        )
                      }
                      placeholder="Birth registration number"
                      className={inputClass}
                    />
                  </div>
                </div>
              </section>

              {/* Guardian */}
              <section className={sectionClass}>
                <div className="mb-5 flex items-center gap-3">
                  <Users
                    size={19}
                    className="text-emerald-600"
                  />

                  <div>
                    <h3 className="font-semibold text-slate-900">
                      Guardian Information
                    </h3>

                    <p className="text-xs text-slate-500">
                      Parent and guardian details
                    </p>
                  </div>
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                  <div>
                    <label className={labelClass}>
                      Father Name *
                    </label>

                    <input
                      value={form.fatherName}
                      onChange={(e) =>
                        updateField(
                          "fatherName",
                          e.target.value
                        )
                      }
                      placeholder="Father's name"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Mother Name *
                    </label>

                    <input
                      value={form.motherName}
                      onChange={(e) =>
                        updateField(
                          "motherName",
                          e.target.value
                        )
                      }
                      placeholder="Mother's name"
                      className={inputClass}
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className={labelClass}>
                      Guardian Phone *
                    </label>

                    <input
                      type="tel"
                      value={form.guardianPhone}
                      onChange={(e) =>
                        updateField(
                          "guardianPhone",
                          e.target.value
                        )
                      }
                      placeholder="01XXXXXXXXX"
                      className={inputClass}
                    />
                  </div>
                </div>
              </section>

              {/* Academic */}
              <section className={sectionClass}>
                <div className="mb-5 flex items-center gap-3">
                  <GraduationCap
                    size={19}
                    className="text-emerald-600"
                  />

                  <div>
                    <h3 className="font-semibold text-slate-900">
                      Academic Information
                    </h3>

                    <p className="text-xs text-slate-500">
                      Class and academic details
                    </p>
                  </div>
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                  <div>
                    <label className={labelClass}>
                      Admission Class *
                    </label>

                    <input
                      value={form.admissionClass}
                      onChange={(e) =>
                        updateField(
                          "admissionClass",
                          e.target.value
                        )
                      }
                      placeholder="Class 6"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Department *
                    </label>

                    <input
                      value={form.department}
                      onChange={(e) =>
                        updateField(
                          "department",
                          e.target.value
                        )
                      }
                      placeholder="General"
                      className={inputClass}
                    />
                  </div>

                  {/* NEW: Shift */}
                  <div>
                    <label className={labelClass}>
                      Shift *
                    </label>

                    <select
                      value={form.shift}
                      onChange={(e) =>
                        updateField(
                          "shift",
                          e.target.value
                        )
                      }
                      className={inputClass}
                    >
                      <option value="1st Shift">1st Shift</option>
                      <option value="2nd Shift">2nd Shift</option>
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>
                      Previous School
                    </label>

                    <input
                      value={form.previousSchool}
                      onChange={(e) =>
                        updateField(
                          "previousSchool",
                          e.target.value
                        )
                      }
                      placeholder="Previous school name"
                      className={inputClass}
                    />
                  </div>
                </div>
              </section>

              {/* Address */}
              <section className={sectionClass}>
                <div className="mb-5 flex items-center gap-3">
                  <MapPin
                    size={19}
                    className="text-emerald-600"
                  />

                  <div>
                    <h3 className="font-semibold text-slate-900">
                      Address Information
                    </h3>

                    <p className="text-xs text-slate-500">
                      Current and permanent address
                    </p>
                  </div>
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                  <div>
                    <label className={labelClass}>
                      Present Address *
                    </label>

                    <textarea
                      value={form.presentAddress}
                      onChange={(e) =>
                        updateField(
                          "presentAddress",
                          e.target.value
                        )
                      }
                      placeholder="Present address"
                      rows={4}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Permanent Address *
                    </label>

                    <textarea
                      value={form.permanentAddress}
                      onChange={(e) =>
                        updateField(
                          "permanentAddress",
                          e.target.value
                        )
                      }
                      placeholder="Permanent address"
                      rows={4}
                      className={inputClass}
                    />
                  </div>
                </div>
              </section>
            </div>
          </div>

          {/* Footer */}
          <div className="flex shrink-0 items-center justify-end gap-3 border-t border-slate-200 bg-white px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading || uploading}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-black shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2
                    size={17}
                    className="animate-spin"
                  />
                  Creating...
                </>
              ) : (
                <>
                  <UserPlus size={17} />
                  Add Student
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}