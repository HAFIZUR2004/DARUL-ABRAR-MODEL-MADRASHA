"use client";

import React, {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  UserCog,
  ShieldCheck,
  Trash2,
  Loader2,
  Mail,
  RefreshCw,
  Users,
  ChevronDown,
  Clock,
  CheckCircle2,
} from "lucide-react";

import { toast } from "sonner";

interface User {
  _id: string;
  name: string;
  email: string;
  id: string;
  role: string;
  isApproved: boolean;
  createdAt?: string;
}

export default function UserManagementPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  /* =======================================================
     FETCH
  ======================================================= */
  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);

      const res = await fetch("/api/admin/users", {
        cache: "no-store",
      });

      const result = await res.json();

      if (!res.ok || !result.success) {
        throw new Error(result.message || "User list load failed");
      }

      setUsers(result.data || []);
    } catch (error) {
      console.error("Fetch users error:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "ইউজার লিস্ট লোড করতে সমস্যা হয়েছে"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  /* =======================================================
     UPDATE ROLE (auto-approves)
  ======================================================= */
  const handleRoleUpdate = async (
    userId: string,
    newRole: string
  ) => {
    try {
      setUpdatingId(userId);

      const res = await fetch(`/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: newRole }),
      });

      const result = await res.json();

      if (!res.ok || !result.success) {
        throw new Error(result.message || "Role update failed");
      }

      setUsers((prev) =>
        prev.map((u) =>
          u._id === userId
            ? { ...u, role: newRole, isApproved: true }
            : u
        )
      );

      toast.success("রোল আপডেট ও approve সফল হয়েছে");
    } catch (error) {
      console.error("Role update error:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "রোল আপডেট করা সম্ভব হয়নি"
      );
      fetchUsers();
    } finally {
      setUpdatingId(null);
    }
  };

  /* =======================================================
     DELETE USER
  ======================================================= */
  const handleDeleteUser = async (user: User) => {
    const confirmed = window.confirm(
      `আপনি কি "${user.name}"-কে delete করতে চান?\n\nএই action পরে undo করা যাবে না।`
    );

    if (!confirmed) return;

    try {
      setDeletingId(user._id);

      const res = await fetch(`/api/admin/users/${user._id}`, {
        method: "DELETE",
      });

      const result = await res.json();

      if (!res.ok || !result.success) {
        throw new Error(result.message || "User delete failed");
      }

      setUsers((prev) =>
        prev.filter((item) => item._id !== user._id)
      );

      toast.success("User successfully deleted");
    } catch (error) {
      console.error("Delete user error:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "User delete করা সম্ভব হয়নি"
      );
    } finally {
      setDeletingId(null);
    }
  };

  /* =======================================================
     STYLES
  ======================================================= */
  const getRoleStyle = (role: string) => {
    switch (role.toLowerCase()) {
      case "admin":
        return "bg-red-100 text-red-600";
      case "teacher":
        return "bg-blue-100 text-blue-600";
      case "student":
        return "bg-emerald-100 text-emerald-600";
      case "pending":
        return "bg-amber-100 text-amber-700";
      default:
        return "bg-slate-100 text-slate-600";
    }
  };

  const formatDate = (date?: string) => {
    if (!date) return "-";
    try {
      return new Date(date).toLocaleDateString("en-BD", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    } catch {
      return "-";
    }
  };

  const pendingCount = users.filter(
    (u) => u.role === "pending" || u.isApproved === false
  ).length;

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      {/* HEADER */}
      <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
            <UserCog size={25} />
          </div>

          <div>
            <h2 className="text-2xl font-black text-slate-900 sm:text-3xl">
              User Management
            </h2>
            <p className="text-sm text-slate-500">
              Approve pending users &amp; manage roles
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={fetchUsers}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-black shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* SUMMARY */}
      <div className="mb-6 grid gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Total Users</p>
              <p className="mt-1 text-3xl font-black text-slate-900">
                {users.length}
              </p>
            </div>
            <div className="rounded-xl bg-emerald-100 p-3 text-emerald-600">
              <Users size={22} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Pending</p>
              <p className="mt-1 text-3xl font-black text-amber-600">
                {pendingCount}
              </p>
            </div>
            <div className="rounded-xl bg-amber-100 p-3 text-amber-600">
              <Clock size={22} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Admins</p>
              <p className="mt-1 text-3xl font-black text-red-600">
                {users.filter((u) => u.role === "admin").length}
              </p>
            </div>
            <div className="rounded-xl bg-red-100 p-3 text-red-600">
              <ShieldCheck size={22} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Teachers</p>
              <p className="mt-1 text-3xl font-black text-blue-600">
                {users.filter((u) => u.role === "teacher").length}
              </p>
            </div>
            <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
              <UserCog size={22} />
            </div>
          </div>
        </div>
      </div>

      {/* TABLE */}
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="p-5 text-sm font-bold text-slate-700">
                  User Details
                </th>
                <th className="p-5 text-sm font-bold text-slate-700">
                  Status
                </th>
                <th className="p-5 text-sm font-bold text-slate-700">
                  Created
                </th>
                <th className="p-5 text-right text-sm font-bold text-slate-700">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={4} className="p-14 text-center">
                    <Loader2
                      size={30}
                      className="mx-auto animate-spin text-emerald-600"
                    />
                    <p className="mt-3 text-sm font-medium text-slate-500">
                      Users loading...
                    </p>
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-14 text-center">
                    <Users
                      size={42}
                      className="mx-auto text-slate-300"
                    />
                    <p className="mt-3 font-semibold text-slate-500">
                      কোনো user পাওয়া যায়নি
                    </p>
                  </td>
                </tr>
              ) : (
                users.map((user) => {
                  const isPending =
                    user.role === "pending" ||
                    user.isApproved === false;

                  return (
                    <tr
                      key={user._id}
                      className="border-b border-slate-100 transition hover:bg-slate-50/70"
                    >
                      {/* USER */}
                      <td className="p-5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-100 font-black uppercase text-emerald-700">
                            {user.name?.charAt(0).toUpperCase() || "U"}
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold text-slate-800">
                              {user.name || "Unnamed User"}
                            </div>
                            <div className="mt-1 flex items-center gap-1 text-sm text-slate-500">
                              <Mail size={13} />
                              <span>{user.email}</span>
                            </div>
                            <div className="mt-1 text-xs font-mono text-slate-400">
                              ID: {user.id}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* STATUS (role + approved) */}
                      <td className="p-5">
                        <div className="flex flex-col gap-1">
                          <span
                            className={`inline-flex w-fit rounded-full px-3 py-1 text-xs font-black uppercase ${getRoleStyle(
                              user.role
                            )}`}
                          >
                            {user.role}
                          </span>
                          {user.isApproved ? (
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600">
                              <CheckCircle2 size={12} /> Approved
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600">
                              <Clock size={12} /> Not approved
                            </span>
                          )}
                        </div>
                      </td>

                      {/* CREATED */}
                      <td className="p-5">
                        <span className="text-sm font-medium text-slate-500">
                          {formatDate(user.createdAt)}
                        </span>
                      </td>

                      {/* ACTIONS */}
                      <td className="p-5">
                        <div className="flex items-center justify-end gap-2">
                          <div className="relative">
                            <select
                              value={
                                user.role === "pending"
                                  ? ""
                                  : user.role
                              }
                              disabled={
                                updatingId === user._id ||
                                deletingId === user._id
                              }
                              onChange={(e) =>
                                handleRoleUpdate(
                                  user._id,
                                  e.target.value
                                )
                              }
                              className="appearance-none rounded-xl border border-slate-200 bg-white py-2 pl-3 pr-8 text-sm font-bold text-black outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:opacity-60"
                            >
                              <option value="" disabled>
                                {isPending
                                  ? "Approve as..."
                                  : "Change role..."}
                              </option>
                              <option value="student">Student</option>
                              <option value="teacher">Teacher</option>
                              <option value="admin">Admin</option>
                            </select>

                            <ChevronDown
                              size={15}
                              className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-slate-500"
                            />
                          </div>

                          {updatingId === user._id && (
                            <Loader2
                              size={18}
                              className="animate-spin text-emerald-600"
                            />
                          )}

                          <button
                            type="button"
                            onClick={() => handleDeleteUser(user)}
                            disabled={
                              deletingId === user._id ||
                              updatingId === user._id
                            }
                            title="Delete User"
                            className="flex h-10 w-10 items-center justify-center rounded-xl border border-red-100 bg-red-50 text-red-600 transition hover:bg-red-100 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            {deletingId === user._id ? (
                              <Loader2
                                size={18}
                                className="animate-spin"
                              />
                            ) : (
                              <Trash2 size={18} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}