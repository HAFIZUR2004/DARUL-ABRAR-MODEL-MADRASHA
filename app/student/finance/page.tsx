"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Wallet,
  CheckCircle2,
  Loader2,
  RefreshCw,
  FileText,
  Download,
  UserRound,
  CalendarDays,
  CreditCard,
} from "lucide-react";

import { toast } from "sonner";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

/* ========================= TYPES ========================= */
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
  year: string;
  tuitionFee: number;
  examFee: number;
  otherFee: number;
  totalAmount: number;
  paidDate: string;
  paymentMethod?: string;
  transactionId?: string;
  receiptNo?: string;
  note?: string;
  createdAt: string;
}

interface Student {
  studentId: string;
  studentNameEn: string;
  studentNameBn?: string;
  studentPhoto?: string;
  admissionClass?: string;
  department?: string;
  rollNo?: string;
  section?: string;
}

interface Summary {
  totalPaid: number;
  totalRecords: number;
  studentId: string;
}

/* ========================= HELPERS ========================= */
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

const formatDate = (v?: string) => {
  if (!v) return "—";
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? "—" : d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
};

export default function FinancePage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [student, setStudent] = useState<Student | null>(null);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchPayments = useCallback(async (showLoader = true) => {
    try {
      if (showLoader) setLoading(true);

      const res = await fetch("/api/payments/my", { cache: "no-store" });
      const result = await res.json();

      if (!res.ok || !result.success) {
        throw new Error(result.message || "Payment load failed");
      }

      setPayments(result.data || []);
      setStudent(result.student || null);
      setSummary(result.summary || null);
    } catch (error) {
      console.error(error);
      toast.error(error instanceof Error ? error.message : "Payment history load failed");
    } finally {
      if (showLoader) setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPayments(true);
  }, [fetchPayments]);

  const totalPaid = useMemo(
    () => payments.reduce((sum, payment) => sum + Number(payment.totalAmount || 0), 0),
    [payments]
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
          // Logo at top center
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
      let cursorY = 65; // shifted down a bit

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
         🎯 STUDENT CARD (Simple background, no colored blocks)
      --------------------------------------------------- */
      const cardY = cursorY;
      const cardHeight = 32;

      // just a light border, no background fill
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
         🎯 STUDENT INFO (Right of photo)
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
         🎯 FEE BREAKDOWN TABLE (Simple styling)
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
        theme: "plain", // 👈 plain theme for white background
        styles: { 
          font: "helvetica", 
          fontSize: 8, 
          cellPadding: 2.5, 
          textColor: dark, 
          lineColor: border, 
          lineWidth: 0.2 
        },
        headStyles: { 
          fillColor: white, // 👈 white background for header
          textColor: dark, 
          fontStyle: "bold", 
          fontSize: 8,
          lineWidth: 0.2
        },
        columnStyles: { 0: { cellWidth: "auto" }, 1: { halign: "right", cellWidth: 40 } },
      });

      const finalY = (pdf as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY || cursorY + 30;

      /* ---------------------------------------------------
         🎯 TOTAL AMOUNT (No green background, just bold text)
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

  /* =========================================================
     LOADING
  ========================================================= */
  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 size={32} className="animate-spin text-emerald-600" />
      </div>
    );
  }

  /* =========================================================
     UI
  ========================================================= */
  return (
    <div className="space-y-6">
      {/* STUDENT HEADER */}
      {student && (
        <div className="overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-600 to-teal-600 p-5 text-white shadow-lg sm:p-7">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="h-20 w-20 overflow-hidden rounded-2xl border-2 border-white/30 bg-white/10">
                {student.studentPhoto ? (
                  <img src={student.studentPhoto} alt={student.studentNameEn} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center"><UserRound size={35} /></div>
                )}
              </div>
              <div>
                <h1 className="text-xl font-black sm:text-2xl">{student.studentNameEn}</h1>
                {student.studentNameBn && <p className="text-sm text-white/80">{student.studentNameBn}</p>}
                <p className="mt-2 text-sm font-bold">Student ID: {student.studentId}</p>
                <p className="text-xs text-white/75">Class: {student.admissionClass || "N/A"} • Roll: {student.rollNo || "N/A"}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => fetchPayments(true)}
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-xl bg-white/15 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-white/25"
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>
        </div>
      )}

      {/* TOTAL */}
      <div className="rounded-3xl bg-gradient-to-r from-indigo-600 to-purple-600 p-6 text-white shadow-lg sm:p-8">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-white/75">মোট পরিশোধিত</p>
            <h2 className="mt-2 text-4xl font-black">৳ {totalPaid.toLocaleString("en-BD")}</h2>
            <p className="mt-2 text-sm text-white/70">{summary?.totalRecords || 0} টি payment record</p>
          </div>
          <div className="rounded-2xl bg-white/20 p-3"><Wallet size={30} /></div>
        </div>
      </div>

      {/* PAYMENT HISTORY */}
      <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Payment History</h2>
            <p className="text-sm text-slate-500">আপনার payment records</p>
          </div>
          <div className="flex items-center gap-2 text-sm font-semibold text-emerald-600">
            <CheckCircle2 size={17} />
            {payments.length} Payments
          </div>
        </div>

        {payments.length === 0 ? (
          <div className="p-12 text-center">
            <FileText size={42} className="mx-auto text-slate-300" />
            <p className="mt-3 font-semibold text-slate-500">এখনো কোনো payment record নেই।</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {payments.map((payment) => (
              <div key={payment._id} className="p-5 transition hover:bg-slate-50 sm:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                      <CheckCircle2 size={23} />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-bold text-slate-900">{payment.month} {payment.year}</h3>
                        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">PAID</span>
                      </div>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                        <CalendarDays size={13} />
                        {new Date(payment.paidDate).toLocaleDateString("en-BD")}
                      </p>
                      {/* পেমেন্ট মেথড ও TrxID */}
                      <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                        <CreditCard size={13} className="text-slate-400" />
                        {payment.paymentMethod || "Cash"}
                        {payment.transactionId ? ` (TrxID: ${payment.transactionId})` : ""}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <div className="text-right">
                      <p className="text-xl font-black text-emerald-600">৳ {Number(payment.totalAmount).toLocaleString("en-BD")}</p>
                      <p className="text-xs text-slate-400">
                        Tuition ৳{payment.tuitionFee} • Exam ৳{payment.examFee} • Other ৳{payment.otherFee}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => downloadReceipt(payment)}
                      title="Download Receipt"
                      className="rounded-xl bg-slate-100 p-3 text-slate-700 transition hover:bg-emerald-100 hover:text-emerald-700"
                    >
                      <Download size={19} />
                    </button>
                  </div>
                </div>
                {payment.note && (
                  <div className="mt-4 rounded-xl bg-slate-50 p-3 text-sm text-slate-600">
                    <strong>Note:</strong> {payment.note}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}