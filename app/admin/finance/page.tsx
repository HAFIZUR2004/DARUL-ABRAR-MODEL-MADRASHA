"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Wallet, Search, RefreshCw, Loader2, UserRound, Receipt, Download,
  Trash2, Users, CreditCard, Banknote, X, ChevronDown, Filter,
} from "lucide-react";
import { toast } from "sonner";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

/* ========================= TYPES ========================= */
interface Student {
  _id: string;
  studentId: string;
  studentNameEn: string;
  studentNameBn?: string;
  fatherName?: string;
  guardianPhone?: string;
  studentPhoto?: string;
  admissionClass?: string;
  department?: string;
  section?: string;
  rollNo?: string;
  status?: string;
}

interface Payment {
  _id: string;
  studentId: string;
  studentName: string;
  studentNameBn?: string;
  studentPhoto?: string;
  admissionClass?: string;
  department?: string;
  rollNo?: string;
  section?: string;
  month: string;
  year: number;
  tuitionFee: number;
  examFee: number;
  otherFee: number;
  totalAmount: number;
  paidDate: string;
  paymentMethod?: string;
  transactionId?: string;
  receiptNo: string;
  note?: string;
  createdAt?: string;
}

type FormState = {
  month: string;
  year: string;
  tuitionFee: string;
  examFee: string;
  otherFee: string;
  paidDate: string;
  paymentMethod: string; // ✅ নতুন
  transactionId: string; // ✅ নতুন
  note: string;
};

/* ========================= CONSTANTS ========================= */
const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const QUICK_AMOUNTS = [500, 1000, 1500, 2000, 3000, 5000];

const today = () => new Date().toISOString().slice(0, 10);

const initialForm = (): FormState => ({
  month: MONTHS[new Date().getMonth()],
  year: String(new Date().getFullYear()),
  tuitionFee: "0",
  examFee: "0",
  otherFee: "0",
  paidDate: today(),
  paymentMethod: "Cash", // ✅ ডিফল্ট Cash
  transactionId: "",     // ✅ ডিফল্ট খালি
  note: "",
});

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 disabled:bg-slate-50";

const money = (v: number) =>
  new Intl.NumberFormat("en-BD", { style: "currency", currency: "BDT", maximumFractionDigits: 0 }).format(Number(v || 0));

const formatDate = (v?: string) => {
  if (!v) return "—";
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? "—" : d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
};

/* ========================= HELPER FUNCTIONS (Base64 Converters) ========================= */
const getLogoBase64 = async (): Promise<string | null> => {
  try {
    const res = await fetch("/Images/logoalmuhib.png", { cache: "force-cache" });
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
};

const getImageBase64 = async (url?: string): Promise<string | null> => {
  if (!url) return null;
  try {
    const res = await fetch(url, { cache: "force-cache" });
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
};

/* ========================= SMALL COMPONENTS ========================= */
function StudentAvatar({ src, name, size = "md" }: { src?: string; name: string; size?: "sm" | "md" | "lg" }) {
  const dim = { sm: "h-9 w-9", md: "h-11 w-11", lg: "h-12 w-12" }[size];
  const icon = { sm: 16, md: 19, lg: 21 }[size];
  return (
    <div className={`flex ${dim} shrink-0 items-center justify-center overflow-hidden rounded-xl bg-emerald-50`}>
      {src ? (
        <img src={src} alt={name} className="h-full w-full object-cover" />
      ) : (
        <UserRound size={icon} className="text-emerald-700" />
      )}
    </div>
  );
}

function StatCard({ label, value, icon: Icon, tone }: { label: string; value: React.ReactNode; icon: React.ElementType; tone: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:rounded-3xl sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[11px] font-medium text-slate-500 sm:text-sm">{label}</p>
          <p className="mt-1 truncate text-lg font-bold text-slate-900 sm:text-2xl">{value}</p>
        </div>
        <div className={`rounded-xl p-2 sm:p-3 ${tone}`}>
          <Icon size={18} />
        </div>
      </div>
    </div>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium">
        {label}
        {hint && <span className="ml-1 text-xs text-slate-400">{hint}</span>}
      </label>
      {children}
    </div>
  );
}

function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="px-5 py-16 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100">
        <Receipt size={28} className="text-slate-400" />
      </div>
      <h3 className="mt-4 font-semibold text-slate-800">No payment records found</h3>
      <p className="mt-1 text-sm text-slate-500">Search বা filter পরিবর্তন করুন, অথবা নতুন payment যোগ করুন।</p>
      <button
        type="button"
        onClick={onAdd}
        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-100 px-5 py-2.5 text-sm font-semibold text-black hover:bg-emerald-200"
      >
        <Receipt size={16} /> Add First Payment
      </button>
    </div>
  );
}

/* ========================= MAIN COMPONENT ========================= */
export default function FinancePage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [studentIdInput, setStudentIdInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [monthFilter, setMonthFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [form, setForm] = useState<FormState>(initialForm);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const searchInputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  /* ---------- Derived ---------- */
  const totalAmount = useMemo(
    () => Number(form.tuitionFee || 0) + Number(form.examFee || 0) + Number(form.otherFee || 0),
    [form.tuitionFee, form.examFee, form.otherFee]
  );

  const studentSuggestions = useMemo(() => {
    const q = studentIdInput.trim().toLowerCase();
    if (!q) return [];
    return students
      .filter(
        (s) =>
          s.studentId.toLowerCase().includes(q) ||
          s.studentNameEn?.toLowerCase().includes(q) ||
          s.studentNameBn?.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [students, studentIdInput]);

  const recentStudents = useMemo(() => {
    const seen = new Set<string>();
    const list: Student[] = [];
    for (const p of payments) {
      if (seen.has(p.studentId)) continue;
      const s = students.find((x) => x.studentId === p.studentId);
      if (s) {
        list.push(s);
        seen.add(p.studentId);
      }
      if (list.length >= 4) break;
    }
    return list;
  }, [payments, students]);

  const filteredPayments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return payments.filter((p) => {
      const hay = `${p.studentId} ${p.studentName} ${p.studentNameBn || ""} ${p.receiptNo} ${p.month} ${p.year}`.toLowerCase();
      const matchSearch = !q || hay.includes(q);
      const matchMonth = monthFilter === "All" || p.month === monthFilter;
      return matchSearch && matchMonth;
    });
  }, [payments, searchQuery, monthFilter]);

  const { totalPaid, filteredTotal, uniqueStudents } = useMemo(() => {
    let tp = 0, ft = 0;
    const set = new Set<string>();
    for (const p of payments) {
      tp += Number(p.totalAmount || 0);
      set.add(p.studentId);
    }
    for (const p of filteredPayments) ft += Number(p.totalAmount || 0);
    return { totalPaid: tp, filteredTotal: ft, uniqueStudents: set.size };
  }, [payments, filteredPayments]);

  /* ---------- Data loaders ---------- */
  const loadAllPayments = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/payments", { cache: "no-store" });
      const result = await res.json();
      if (!res.ok || !result.success) throw new Error(result.message || "Payment history load failed");
      setPayments(result.data || []);
    } catch (err) {
      setPayments([]);
      toast.error(err instanceof Error ? err.message : "Payment history load failed");
    } finally {
      setLoading(false);
    }
  }, []);

  const loadStudents = useCallback(async () => {
    try {
      const res = await fetch("/api/students", { cache: "no-store" });
      if (!res.ok) return;
      const result = await res.json();
      if (result.success && Array.isArray(result.data)) setStudents(result.data);
    } catch (err) {
      console.error("LOAD STUDENTS ERROR:", err);
    }
  }, []);

  useEffect(() => {
    void loadAllPayments();
    void loadStudents();
  }, [loadAllPayments, loadStudents]);

  /* ---------- Effects: modal focus & esc ---------- */
  useEffect(() => {
    if (!showPaymentModal) return;
    setTimeout(() => searchInputRef.current?.focus(), 100);
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setShowPaymentModal(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showPaymentModal]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (suggestionsRef.current && !suggestionsRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  /* ---------- Form handlers ---------- */
  const updateForm = useCallback(<K extends keyof FormState>(field: K, value: FormState[K]) => {
    setForm((p) => ({ ...p, [field]: value }));
    setErrors((e) => { if (!e[field as string]) return e; const n = { ...e }; delete n[field as string]; return n; });
  }, []);

  const resetForm = useCallback(() => {
    setForm(initialForm());
    setErrors({});
  }, []);

  /* ---------- Student select & save ---------- */
  const selectStudent = useCallback((s: Student) => {
    setSelectedStudent(s);
    setStudentIdInput(s.studentId);
    setShowSuggestions(false);
    setShowPaymentModal(true);
    setErrors({});
  }, []);

  const searchStudent = useCallback(async () => {
    const id = studentIdInput.trim();
    if (!id) {
      toast.error("Student ID লিখুন");
      return;
    }
    const local = students.find((s) => s.studentId.toLowerCase() === id.toLowerCase());
    if (local) {
      selectStudent(local);
      return;
    }
    setSearching(true);
    try {
      const res = await fetch(`/api/students/${encodeURIComponent(id)}`, { cache: "no-store" });
      const result = await res.json();
      if (!res.ok || !result.success || !result.data) throw new Error(result.error || result.message || "Student পাওয়া যায়নি");
      selectStudent(result.data as Student);
      toast.success("Student পাওয়া গেছে");
    } catch (err) {
      setSelectedStudent(null);
      toast.error(err instanceof Error ? err.message : "Student search failed");
    } finally {
      setSearching(false);
    }
  }, [studentIdInput, students, selectStudent]);

  const validateForm = useCallback(() => {
    const e: Record<string, string> = {};
    if (!form.year || Number(form.year) < 2000) e.year = "Valid year দিন";
    if (totalAmount <= 0) e.total = "Total amount ০ এর বেশি হতে হবে";
    setErrors(e);
    return Object.keys(e).length === 0;
  }, [form.year, totalAmount]);

  const handleSavePayment = useCallback(
    async (ev: React.FormEvent) => {
      ev.preventDefault();
      if (!selectedStudent) return toast.error("আগে Student select করুন");
      if (!validateForm()) return toast.error("Form এ ভুল আছে, চেক করুন");

      setSaving(true);
      try {
        const res = await fetch("/api/payments", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            studentId: selectedStudent.studentId,
            month: form.month,
            year: Number(form.year),
            tuitionFee: Number(form.tuitionFee || 0),
            examFee: Number(form.examFee || 0),
            otherFee: Number(form.otherFee || 0),
            paidDate: form.paidDate,
            paymentMethod: form.paymentMethod,
            transactionId: form.transactionId,
            note: form.note,
          }),
        });
        const result = await res.json();
        if (!res.ok || !result.success) throw new Error(result.message || "Payment save failed");
        toast.success(`Payment saved: ${result.data.receiptNo}`, {
          action: { label: "Receipt", onClick: () => downloadReceipt(result.data) },
        });
        resetForm();
        setSelectedStudent(null);
        setStudentIdInput("");
        setShowPaymentModal(false);
        await loadAllPayments();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Payment save failed");
      } finally {
        setSaving(false);
      }
    },
    [selectedStudent, form, validateForm, resetForm, loadAllPayments]
  );

  /* ---------- Delete ---------- */
  const deletePayment = useCallback(
    async (p: Payment) => {
      if (!window.confirm(`${p.receiptNo} payment record delete করতে চান?`)) return;
      setDeletingId(p._id);
      try {
        const res = await fetch(`/api/payments/${p._id}`, { method: "DELETE" });
        const result = await res.json();
        if (!res.ok || !result.success) throw new Error(result.message || "Delete failed");
        toast.success("Payment record deleted");
        await loadAllPayments();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Payment delete failed");
      } finally {
        setDeletingId(null);
      }
    },
    [loadAllPayments]
  );

  /* =========================================================
     📄 PROFESSIONAL PDF RECEIPT (Minimal White Theme)
  ========================================================= */
  const downloadReceipt = useCallback(async (p: Payment) => {
    try {
      toast.loading("Receipt তৈরি হচ্ছে...", { id: "receipt-gen" });

      const [logoData, photoData] = await Promise.all([
        getLogoBase64(),
        getImageBase64(p.studentPhoto),
      ]);

      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a5" });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 10;

      const green: [number, number, number] = [0, 107, 63];
      const dark: [number, number, number] = [30, 41, 59];
      const muted: [number, number, number] = [100, 116, 139];
      const border: [number, number, number] = [209, 213, 219];
      const white: [number, number, number] = [255, 255, 255];

      const amount = (value: number) =>
        `BDT ${Number(value || 0).toLocaleString("en-BD", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

      /* ---------------------------------------------------
         🎯 WATERMARK LOGO (Background Center)
      --------------------------------------------------- */
      if (logoData) {
        try {
          // @ts-expect-error - jsPDF internal GState
          const gState = new pdf.GState({ opacity: 0.12 }); 
          pdf.setGState(gState);

          const wmWidth = 80;
          const wmHeight = 80;
          const wmX = (pageWidth - wmWidth) / 2;
          const wmY = (pageHeight - wmHeight) / 2;
          
          pdf.addImage(logoData, "PNG", wmX, wmY, wmWidth, wmHeight, undefined, "FAST");
          
          // @ts-expect-error - jsPDF internal GState
          const resetGState = new pdf.GState({ opacity: 1 });
          pdf.setGState(resetGState);
        } catch (e) {
          console.warn("Watermark add failed", e);
        }
      }

      /* ---------------------------------------------------
         🎯 OUTER BORDER
      --------------------------------------------------- */
      pdf.setDrawColor(...border);
      pdf.setLineWidth(0.4);
      pdf.roundedRect(5, 5, pageWidth - 10, pageHeight - 10, 2.5, 2.5);

      /* ---------------------------------------------------
         🎯 HEADER (Simple Text & Logo - No Green BG)
      --------------------------------------------------- */
      if (logoData) {
        try {
          pdf.addImage(logoData, "PNG", (pageWidth - 20) / 2, 12, 20, 20, undefined, "FAST");
        } catch (e) {
          console.warn("Logo add failed", e);
        }
      }

      pdf.setTextColor(...green);
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(16);
      pdf.text("AL MUHIB MODEL MADRASA", pageWidth / 2, 40, { align: "center" });

      pdf.setTextColor(...dark);
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(9);
      pdf.text("Banglabazar, Barishal Sadar", pageWidth / 2, 46, { align: "center" });

      pdf.setFontSize(8);
      pdf.text("STUDENT FEE COLLECTION RECEIPT", pageWidth / 2, 51, { align: "center" });

      /* ---------------------------------------------------
         🎯 RECEIPT TITLE ROW
      --------------------------------------------------- */
      let cursorY = 65;

      pdf.setTextColor(...dark);
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(14);
      pdf.text("MONEY RECEIPT", margin, cursorY);

      // Simple outlined PAID badge
      pdf.setDrawColor(...green);
      pdf.setLineWidth(0.3);
      pdf.roundedRect(pageWidth - 30, cursorY - 6, 20, 7, 1.5, 1.5, "S");
      pdf.setTextColor(...green);
      pdf.setFontSize(8);
      pdf.text("PAID", pageWidth - 20, cursorY - 1.5, { align: "center" });

      /* ---------------------------------------------------
         🎯 RECEIPT META (Receipt No + Date)
      --------------------------------------------------- */
      cursorY += 8;

      pdf.setTextColor(...muted);
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(7);
      pdf.text("RECEIPT NO.", margin, cursorY);
      pdf.text("DATE", pageWidth / 2 + 5, cursorY);

      cursorY += 4.5;

      pdf.setTextColor(...dark);
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(8.5);
      pdf.text(String(p.receiptNo || p._id), margin, cursorY);
      pdf.text(formatDate(p.paidDate), pageWidth / 2 + 5, cursorY);

      pdf.setDrawColor(...border);
      pdf.setLineWidth(0.2);
      pdf.line(margin, cursorY + 3, pageWidth - margin, cursorY + 3);
      cursorY += 8;

      /* ---------------------------------------------------
         🎯 STUDENT CARD
      --------------------------------------------------- */
      const cardY = cursorY;
      const cardHeight = 32;

      pdf.setDrawColor(...border);
      pdf.roundedRect(margin, cardY, pageWidth - margin * 2, cardHeight, 2, 2, "S");

      const photoSize = 24;
      const photoX = margin + 3;
      const photoY = cardY + 4;

      if (photoData) {
        try {
          pdf.addImage(photoData, "JPEG", photoX, photoY, photoSize, photoSize, undefined, "FAST");
        } catch (e) {
          pdf.setDrawColor(...border);
          pdf.roundedRect(photoX, photoY, photoSize, photoSize, 1.5, 1.5);
          pdf.setTextColor(...muted);
          pdf.setFontSize(6);
          pdf.text("NO PHOTO", photoX + photoSize / 2, photoY + photoSize / 2, { align: "center" });
        }
      } else {
        pdf.setDrawColor(...border);
        pdf.roundedRect(photoX, photoY, photoSize, photoSize, 1.5, 1.5);
        pdf.setTextColor(...muted);
        pdf.setFontSize(6);
        pdf.text("NO PHOTO", photoX + photoSize / 2, photoY + photoSize / 2, { align: "center" });
      }

      pdf.setDrawColor(...border);
      pdf.setLineWidth(0.2);
      pdf.roundedRect(photoX, photoY, photoSize, photoSize, 1.5, 1.5);

      /* ---------------------------------------------------
         🎯 STUDENT INFO
      --------------------------------------------------- */
      const infoX = photoX + photoSize + 5;
      const infoWidth = pageWidth - margin - infoX - 3;

      pdf.setTextColor(...dark);
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(10);
      const nameLines = pdf.splitTextToSize(String(p.studentName || "—"), infoWidth);
      pdf.text(nameLines[0], infoX, cardY + 8);

      pdf.setTextColor(...muted);
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(7);
      pdf.text(`Student ID: ${p.studentId || "—"}`, infoX, cardY + 13);

      const miniInfo: [string, string][] = [
        ["Class", p.admissionClass || "—"],
        ["Roll", p.rollNo || "—"],
        ["Department", p.department || "—"],
        ["Section", p.section || "—"],
      ];

      let miniY = cardY + 18;
      miniInfo.forEach(([label, value], idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const x = infoX + col * (infoWidth / 2);
        const y = miniY + row * 5.5;

        pdf.setTextColor(...muted);
        pdf.setFontSize(6.5);
        pdf.text(`${label}:`, x, y);

        pdf.setTextColor(...dark);
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(7);
        const maxW = infoWidth / 2 - 12;
        const lines = pdf.splitTextToSize(String(value), maxW);
        pdf.text(lines[0], x + 13, y);
        pdf.setFont("helvetica", "normal");
      });

      pdf.setTextColor(...muted);
      pdf.setFontSize(6.5);
      pdf.text("Billing Month:", infoX, cardY + 29);
      pdf.setTextColor(...dark);
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(7);
      pdf.text(`${p.month} ${p.year}`, infoX + 20, cardY + 29);

      cursorY = cardY + cardHeight + 6;

      /* ---------------------------------------------------
         🎯 FEE BREAKDOWN TABLE
      --------------------------------------------------- */
      pdf.setTextColor(...dark);
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(9);
      pdf.text("PAYMENT BREAKDOWN", margin, cursorY);

      autoTable(pdf, {
        startY: cursorY + 3,
        margin: { left: margin, right: margin },
        head: [["DESCRIPTION", "AMOUNT (BDT)"]],
        body: [
          ["Tuition Fee", amount(p.tuitionFee)],
          ["Exam Fee", amount(p.examFee)],
          ["Other Fee", amount(p.otherFee)],
        ],
        theme: "plain", // ✅ White background
        styles: { 
          font: "helvetica", 
          fontSize: 8, 
          cellPadding: 2.5, 
          textColor: dark, 
          lineColor: border, 
          lineWidth: 0.2 
        },
        headStyles: { 
          fillColor: white, 
          textColor: dark, 
          fontStyle: "bold", 
          fontSize: 8,
          lineWidth: 0.2
        },
        columnStyles: { 0: { cellWidth: "auto" }, 1: { halign: "right", cellWidth: 40 } },
      });

      const finalY = (pdf as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY || cursorY + 30;

      /* ---------------------------------------------------
         🎯 TOTAL AMOUNT
      --------------------------------------------------- */
      const totalY = finalY + 8;

      pdf.setTextColor(...dark);
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(10);
      pdf.text("TOTAL AMOUNT PAID", margin, totalY);

      pdf.setTextColor(...green);
      pdf.setFontSize(14);
      pdf.text(amount(p.totalAmount), pageWidth - margin, totalY, { align: "right" });

      /* ---------------------------------------------------
         🎯 FOOTER (Method, TrxID, Note)
      --------------------------------------------------- */
      let footerY = totalY + 15;

      pdf.setTextColor(...muted);
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(7);
      pdf.text("PAYMENT METHOD:", margin, footerY);

      pdf.setTextColor(...dark);
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(7);
      pdf.text(String(p.paymentMethod || "Cash"), margin + 32, footerY);

      if (p.transactionId) {
        pdf.setTextColor(...muted);
        pdf.setFont("helvetica", "bold");
        pdf.text("TXN ID:", pageWidth / 2 + 5, footerY);
        pdf.setTextColor(...dark);
        pdf.setFont("helvetica", "normal");
        pdf.text(String(p.transactionId), pageWidth / 2 + 20, footerY);
      }

      footerY += 5;

      if (p.note) {
        pdf.setTextColor(...muted);
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(7);
        pdf.text("NOTE:", margin, footerY);

        pdf.setTextColor(...dark);
        pdf.setFont("helvetica", "normal");
        const noteLines = pdf.splitTextToSize(String(p.note), pageWidth - margin * 2 - 14);
        pdf.text(noteLines, margin + 12, footerY);
        footerY += noteLines.length * 3.5 + 3;
      }

      /* ---------------------------------------------------
         🎯 SIGNATURE & FOOTER TEXT
      --------------------------------------------------- */
      const signatureY = Math.max(footerY + 8, pageHeight - 28);

      pdf.setDrawColor(148, 163, 184);
      pdf.setLineWidth(0.3);
      pdf.line(pageWidth - 50, signatureY, pageWidth - margin, signatureY);

      pdf.setTextColor(...muted);
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(7);
      pdf.text("Authorized Signature", pageWidth - 30, signatureY + 4, { align: "center" });

      pdf.setDrawColor(...border);
      pdf.setLineWidth(0.2);
      pdf.line(margin, pageHeight - 16, pageWidth - margin, pageHeight - 16);

      pdf.setTextColor(...green);
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(7.5);
      pdf.text("Thank you for your payment!", pageWidth / 2, pageHeight - 11, { align: "center" });

      pdf.setTextColor(...muted);
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(6);
      pdf.text("This is a computer-generated receipt.", pageWidth / 2, pageHeight - 7, { align: "center" });

      pdf.save(`${p.receiptNo || p._id}.pdf`);
      toast.success("Receipt ডাউনলোড হয়েছে", { id: "receipt-gen" });
    } catch (err) {
      console.error("RECEIPT PDF ERROR:", err);
      toast.error(err instanceof Error ? err.message : "Receipt তৈরি ব্যর্থ হয়েছে", { id: "receipt-gen" });
    }
  }, []);

  /* ---------- Filter reset ---------- */
  const resetFilters = useCallback(() => {
    setSearchQuery("");
    setMonthFilter("All");
  }, []);

  const openAddPayment = useCallback(() => {
    resetForm();
    setSelectedStudent(null);
    setStudentIdInput("");
    setShowPaymentModal(true);
  }, [resetForm]);

  /* ========================= RENDER ========================= */
  return (
    <div className="min-h-screen overflow-x-hidden bg-slate-50 text-slate-800">
      <div className="mx-auto w-full max-w-[1600px] px-3 py-4 sm:px-5 sm:py-6 lg:px-8 lg:py-8">

        {/* ================= HEADER ================= */}
        <header className="mb-5 flex flex-col gap-4 sm:mb-7 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 sm:h-14 sm:w-14">
              <Wallet size={25} className="sm:h-7 sm:w-7" />
            </div>
            <div className="min-w-0">
              <h1 className="truncate text-xl font-bold text-slate-900 sm:text-2xl lg:text-3xl">Finance & Payments</h1>
              <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">Complete student fee & payment management</p>
            </div>
          </div>
          <button
            type="button"
            onClick={openAddPayment}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-100 px-4 py-3 text-sm font-semibold text-black transition hover:bg-emerald-200 sm:w-auto"
          >
            <Receipt size={18} /> Add Payment
          </button>
        </header>

        {/* ================= STATS ================= */}
        <div className="mb-5 grid grid-cols-2 gap-3 sm:mb-7 lg:grid-cols-4 lg:gap-5">
          <StatCard label="Students Paid" value={uniqueStudents} icon={Users} tone="bg-blue-50 text-blue-600" />
          <StatCard label="Payment Records" value={payments.length} icon={CreditCard} tone="bg-violet-50 text-violet-600" />
          <StatCard label="Total Paid" value={<span className="text-emerald-700">{money(totalPaid)}</span>} icon={Banknote} tone="bg-emerald-50 text-emerald-600" />
          <StatCard label="Filtered Amount" value={money(filteredTotal)} icon={Wallet} tone="bg-orange-50 text-orange-600" />
        </div>

        {/* ================= ADD PAYMENT SEARCH ================= */}
        <section className="mb-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:mb-7 sm:rounded-3xl sm:p-6">
          <div className="mb-4">
            <h2 className="text-base font-bold sm:text-lg">Add Student Payment</h2>
            <p className="mt-1 text-xs text-slate-500 sm:text-sm">Student ID টাইপ করুন — live suggestions থেকে select করুন।</p>
          </div>

          <form onSubmit={(e) => { e.preventDefault(); void searchStudent(); }} className="flex flex-col gap-3 sm:flex-row">
            <div className="relative min-w-0 flex-1" ref={suggestionsRef}>
              <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                ref={searchInputRef}
                value={studentIdInput}
                onChange={(e) => { setStudentIdInput(e.target.value); setShowSuggestions(true); }}
                onFocus={() => setShowSuggestions(true)}
                placeholder="STU-001 বা নাম লিখুন..."
                className={`${inputClass} pl-11`}
                autoComplete="off"
              />
              {showSuggestions && studentSuggestions.length > 0 && (
                <div className="absolute left-0 right-0 top-full z-30 mt-1 max-h-72 overflow-y-auto rounded-xl border border-slate-200 bg-white py-1 shadow-lg">
                  {studentSuggestions.map((s) => (
                    <button
                      key={s._id}
                      type="button"
                      onClick={() => selectStudent(s)}
                      className="flex w-full items-center gap-3 px-3 py-2.5 text-left transition hover:bg-emerald-50"
                    >
                      <StudentAvatar src={s.studentPhoto} name={s.studentNameEn} size="sm" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">{s.studentNameEn}</p>
                        <p className="truncate text-xs text-slate-500">{s.studentId}{s.admissionClass ? ` · Class ${s.admissionClass}` : ""}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button
              type="submit"
              disabled={searching}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-100 px-6 py-3 text-sm font-semibold text-black transition hover:bg-emerald-200 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              {searching ? <Loader2 size={18} className="animate-spin" /> : <Search size={18} />}
              {searching ? "Searching..." : "Find Student"}
            </button>
          </form>

          {recentStudents.length > 0 && (
            <div className="mt-4 border-t border-slate-100 pt-4">
              <p className="mb-2 text-xs font-medium text-slate-500">Recent Students</p>
              <div className="flex flex-wrap gap-2">
                {recentStudents.map((s) => (
                  <button
                    key={s._id}
                    type="button"
                    onClick={() => selectStudent(s)}
                    className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-emerald-400 hover:bg-emerald-50"
                  >
                    <StudentAvatar src={s.studentPhoto} name={s.studentNameEn} size="sm" />
                    {s.studentNameEn}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* ================= FILTER ================= */}
        <section className="mb-5 rounded-2xl border border-slate-200 bg-white shadow-sm sm:mb-7 sm:rounded-3xl">
          <div className="flex flex-col gap-3 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex min-w-0 items-center gap-2">
              <div className="rounded-xl bg-slate-100 p-2"><Filter size={18} /></div>
              <div>
                <h2 className="text-base font-bold">All Payment History</h2>
                <p className="text-xs text-slate-500 sm:text-sm">{filteredPayments.length} records found</p>
              </div>
            </div>
            <div className="flex w-full gap-2 lg:w-auto">
              <div className="relative min-w-0 flex-1 lg:w-72">
                <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Student ID / name / receipt"
                  className={`${inputClass} pl-10`}
                />
              </div>
              <button
                type="button"
                onClick={() => setShowFilters((v) => !v)}
                className="flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-slate-100 px-3 py-2 text-sm font-medium text-black hover:bg-slate-200 sm:px-4"
              >
                <Filter size={17} />
                <span className="hidden sm:inline">Filters</span>
                <ChevronDown size={16} className={`transition ${showFilters ? "rotate-180" : ""}`} />
              </button>
              <button
                type="button"
                onClick={() => void loadAllPayments()}
                disabled={loading}
                className="flex shrink-0 items-center justify-center rounded-xl bg-slate-100 p-3 text-black hover:bg-slate-200"
                title="Refresh"
              >
                <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
              </button>
            </div>
          </div>

          {showFilters && (
            <div className="grid grid-cols-1 gap-3 border-t border-slate-100 p-4 sm:grid-cols-2 sm:p-5">
              <Field label="Month">
                <select value={monthFilter} onChange={(e) => setMonthFilter(e.target.value)} className={inputClass}>
                  <option value="All">All Months</option>
                  {MONTHS.map((m) => <option key={m} value={m}>{m}</option>)}
                </select>
              </Field>
              <div className="flex items-end">
                <button type="button" onClick={resetFilters} className="w-full rounded-xl bg-slate-100 px-4 py-3 text-sm font-semibold text-black hover:bg-slate-200">
                  Reset Filters
                </button>
              </div>
            </div>
          )}
        </section>

        {/* ================= PAYMENT LIST ================= */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm sm:rounded-3xl">
          {loading ? (
            <div className="divide-y divide-slate-100">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4 p-5">
                  <div className="h-11 w-11 animate-pulse rounded-xl bg-slate-100" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 w-1/3 animate-pulse rounded bg-slate-100" />
                    <div className="h-3 w-1/4 animate-pulse rounded bg-slate-100" />
                  </div>
                  <div className="h-8 w-24 animate-pulse rounded-lg bg-slate-100" />
                </div>
              ))}
            </div>
          ) : filteredPayments.length === 0 ? (
            <EmptyState onAdd={openAddPayment} />
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[900px] text-left">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-5 py-4">Student</th>
                      <th className="px-5 py-4">Month</th>
                      <th className="px-5 py-4">Receipt</th>
                      <th className="px-5 py-4">Paid Date</th>
                      <th className="px-5 py-4">Method</th>
                      <th className="px-5 py-4">Total</th>
                      <th className="px-5 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredPayments.map((p) => (
                      <tr key={p._id} className="transition hover:bg-slate-50">
                        <td className="px-5 py-4">
                          <div className="flex min-w-[220px] items-center gap-3">
                            <StudentAvatar src={p.studentPhoto} name={p.studentName} />
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-slate-800">{p.studentName}</p>
                              <p className="truncate text-xs text-slate-500">{p.studentId}</p>
                            </div>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-sm font-medium">{p.month} {p.year}</td>
                        <td className="whitespace-nowrap px-5 py-4 text-sm">{p.receiptNo}</td>
                        <td className="whitespace-nowrap px-5 py-4 text-sm">{formatDate(p.paidDate)}</td>
                        <td className="whitespace-nowrap px-5 py-4 text-sm font-semibold">{p.paymentMethod || "Cash"}</td>
                        <td className="whitespace-nowrap px-5 py-4 font-bold text-emerald-700">{money(p.totalAmount)}</td>
                        <td className="px-5 py-4">
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => downloadReceipt(p)}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-100 px-3 py-2 text-sm font-semibold text-black hover:bg-emerald-200"
                            >
                              <Download size={15} /> Receipt
                            </button>
                            <button
                              type="button"
                              onClick={() => void deletePayment(p)}
                              disabled={deletingId === p._id}
                              className="rounded-lg bg-red-50 p-2 text-red-700 hover:bg-red-100 disabled:opacity-50"
                              title="Delete payment"
                            >
                              {deletingId === p._id ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile cards */}
              <div className="divide-y divide-slate-100 md:hidden">
                {filteredPayments.map((p) => (
                  <div key={p._id} className="p-4 sm:p-5">
                    <div className="flex items-start gap-3">
                      <StudentAvatar src={p.studentPhoto} name={p.studentName} size="lg" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h3 className="truncate font-bold text-slate-900">{p.studentName}</h3>
                            <p className="mt-0.5 truncate text-xs text-slate-500">{p.studentId}</p>
                          </div>
                          <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">{money(p.totalAmount)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-2.5">
                      {[
                        ["Month", `${p.month} ${p.year}`],
                        ["Receipt", p.receiptNo],
                        ["Paid Date", formatDate(p.paidDate)],
                        ["Method", p.paymentMethod || "Cash"],
                      ].map(([k, v]) => (
                        <div key={k} className="rounded-xl bg-slate-50 p-3">
                          <p className="text-[10px] uppercase tracking-wide text-slate-400">{k}</p>
                          <p className="mt-1 truncate text-sm font-semibold text-slate-800">{v}</p>
                        </div>
                      ))}
                    </div>

                    <div className="mt-3 rounded-xl border border-slate-100 bg-white p-3">
                      {[["Tuition", p.tuitionFee], ["Exam", p.examFee], ["Other", p.otherFee]].map(([k, v]) => (
                        <div key={k as string} className="flex items-center justify-between py-1 text-xs">
                          <span className="text-slate-500">{k}</span>
                          <span className="font-medium">{money(v as number)}</span>
                        </div>
                      ))}
                      <div className="mt-2 flex items-center justify-between border-t border-slate-100 pt-2">
                        <span className="font-bold">Total</span>
                        <span className="font-bold text-emerald-700">{money(p.totalAmount)}</span>
                      </div>
                    </div>

                    <div className="mt-3 grid grid-cols-[1fr_auto] gap-2">
                      <button
                        type="button"
                        onClick={() => downloadReceipt(p)}
                        className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-emerald-100 px-4 py-2.5 text-sm font-bold text-black hover:bg-emerald-200"
                      >
                        <Download size={16} /> Download Receipt
                      </button>
                      <button
                        type="button"
                        onClick={() => void deletePayment(p)}
                        disabled={deletingId === p._id}
                        className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-red-50 text-red-700 hover:bg-red-100 disabled:opacity-50"
                      >
                        {deletingId === p._id ? <Loader2 size={18} className="animate-spin" /> : <Trash2 size={18} />}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>

        {/* ================= PAYMENT MODAL ================= */}
        {showPaymentModal && (
          <div
            className="fixed inset-0 z-[100] flex items-end justify-center bg-black/50 backdrop-blur-sm sm:items-center sm:p-4"
            onClick={(e) => { if (e.target === e.currentTarget) setShowPaymentModal(false); }}
          >
            <div className="flex max-h-[96vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:max-h-[92vh] sm:rounded-3xl">
              {/* Modal header */}
              <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-4 py-4 sm:px-6">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                    <Receipt size={19} />
                  </div>
                  <div className="min-w-0">
                    <h2 className="truncate font-bold text-slate-900">
                      {selectedStudent ? "Record Payment" : "Find Student"}
                    </h2>
                    {selectedStudent && (
                      <p className="truncate text-xs text-slate-500">
                        {selectedStudent.studentNameEn} · {selectedStudent.studentId}
                      </p>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPaymentModal(false)}
                  className="rounded-xl bg-slate-100 p-2 text-slate-700 hover:bg-slate-200"
                >
                  <X size={19} />
                </button>
              </div>

              {/* Modal body */}
              <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
                {!selectedStudent ? (
                  // -------- Student picker --------
                  <div>
                    <div className="relative">
                      <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        value={studentIdInput}
                        onChange={(e) => setStudentIdInput(e.target.value)}
                        placeholder="Search by Student ID or name..."
                        className={`${inputClass} pl-11`}
                        autoFocus
                      />
                    </div>
                    <div className="mt-4 max-h-80 space-y-1 overflow-y-auto">
                      {students
                        .filter((s) => {
                          const q = studentIdInput.trim().toLowerCase();
                          if (!q) return true;
                          return s.studentId.toLowerCase().includes(q) || s.studentNameEn?.toLowerCase().includes(q);
                        })
                        .slice(0, 20)
                        .map((s) => (
                          <button
                            key={s._id}
                            type="button"
                            onClick={() => selectStudent(s)}
                            className="flex w-full items-center gap-3 rounded-xl border border-slate-100 px-3 py-2.5 text-left transition hover:border-emerald-300 hover:bg-emerald-50"
                          >
                            <StudentAvatar src={s.studentPhoto} name={s.studentNameEn} size="sm" />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-semibold">{s.studentNameEn}</p>
                              <p className="truncate text-xs text-slate-500">{s.studentId}{s.admissionClass ? ` · ${s.admissionClass}` : ""}</p>
                            </div>
                          </button>
                        ))}
                      {students.length === 0 && (
                        <p className="py-8 text-center text-sm text-slate-500">কোনো student পাওয়া যায়নি</p>
                      )}
                    </div>
                  </div>
                ) : (
                  // -------- Payment form --------
                  <>
                    <div className="mb-5 flex items-center gap-3 rounded-2xl bg-emerald-50 p-3">
                      <StudentAvatar src={selectedStudent.studentPhoto} name={selectedStudent.studentNameEn} size="lg" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-bold">{selectedStudent.studentNameEn}</p>
                        <p className="truncate text-xs text-slate-600">
                          {selectedStudent.studentId} · Class {selectedStudent.admissionClass || "—"}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedStudent(null)}
                        className="rounded-lg bg-white/70 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-white"
                      >
                        Change
                      </button>
                    </div>

                    <form onSubmit={handleSavePayment} className="space-y-4">
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <Field label="Month">
                          <select value={form.month} onChange={(e) => updateForm("month", e.target.value)} className={inputClass}>
                            {MONTHS.map((m) => <option key={m} value={m}>{m}</option>)}
                          </select>
                        </Field>
                        <Field label="Year">
                          <input
                            type="number"
                            min="2000"
                            max="2200"
                            value={form.year}
                            onChange={(e) => updateForm("year", e.target.value)}
                            className={`${inputClass} ${errors.year ? "border-red-400" : ""}`}
                            required
                          />
                        </Field>
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        {([["tuitionFee", "Tuition Fee"], ["examFee", "Exam Fee"], ["otherFee", "Other Fee"]] as const).map(([field, label]) => (
                          <Field key={field} label={`${label} (৳)`}>
                            <input
                              type="number"
                              min="0"
                              step="0.01"
                              value={form[field]}
                              onChange={(e) => updateForm(field, e.target.value)}
                              className={inputClass}
                              required
                            />
                          </Field>
                        ))}
                      </div>

                      <div>
                        <p className="mb-1.5 text-xs text-slate-500">Quick amount</p>
                        <div className="flex flex-wrap gap-2">
                          {QUICK_AMOUNTS.map((amt) => (
                            <button
                              key={amt}
                              type="button"
                              onClick={() => updateForm("tuitionFee", String(amt))}
                              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-emerald-400 hover:bg-emerald-50"
                            >
                              ৳{amt}
                            </button>
                          ))}
                        </div>
                      </div>

                      <Field label="Payment Date">
                        <input
                          type="date"
                          value={form.paidDate}
                          onChange={(e) => updateForm("paidDate", e.target.value)}
                          className={inputClass}
                          required
                        />
                      </Field>

                      {/* ✅ Payment Method & Transaction ID */}
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <Field label="Payment Method">
                          <select
                            value={form.paymentMethod}
                            onChange={(e) => updateForm("paymentMethod", e.target.value)}
                            className={inputClass}
                          >
                            <option value="Cash">Cash</option>
                            <option value="bKash">bKash</option>
                            <option value="Nagad">Nagad</option>
                            <option value="Bank">Bank Transfer</option>
                            <option value="Other">Other</option>
                          </select>
                        </Field>

                        {form.paymentMethod !== "Cash" && (
                          <Field label="Transaction ID *">
                            <input
                              type="text"
                              value={form.transactionId}
                              onChange={(e) => updateForm("transactionId", e.target.value)}
                              placeholder="e.g. 8N7A2B5C9D"
                              className={`${inputClass} ${errors.transactionId ? "border-red-400" : ""}`}
                              required
                            />
                          </Field>
                        )}
                      </div>

                      <Field label="Note" hint="optional">
                        <textarea
                          rows={2}
                          value={form.note}
                          onChange={(e) => updateForm("note", e.target.value)}
                          className={inputClass}
                        />
                      </Field>

                      <div className={`rounded-2xl p-4 ${errors.total ? "bg-red-50" : "bg-emerald-50"}`}>
                        <div className="flex items-center justify-between gap-3">
                          <p className={`text-sm font-medium ${errors.total ? "text-red-800" : "text-emerald-800"}`}>
                            Total Amount {errors.total && `— ${errors.total}`}
                          </p>
                          <p className={`text-xl font-bold sm:text-2xl ${errors.total ? "text-red-900" : "text-emerald-900"}`}>
                            {money(totalAmount)}
                          </p>
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={saving}
                        className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-100 px-5 py-3 font-bold text-black transition hover:bg-emerald-200 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {saving && <Loader2 size={18} className="animate-spin" />}
                        {saving ? "Saving..." : "Save Payment"}
                      </button>
                    </form>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}