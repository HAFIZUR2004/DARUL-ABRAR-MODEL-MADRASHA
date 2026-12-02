"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Search,
  Printer,
  Loader2,
  IdCard,
  CalendarDays,
  Users,
  BookOpen,
  RefreshCw,
  ChevronDown,
  FileDown,
} from "lucide-react";

import { toast } from "sonner";

import {
  downloadSingleAdmitCard,
  downloadBulkAdmitCards,
  type AdmitStudent,
  type AdmitExam,
} from "@/lib/admit-card-pdf";

/* ========================= TYPES ========================= */

interface Student extends AdmitStudent {
  email?: string;
  gender?: string;
  bloodGroup?: string;
  status?: "active" | "inactive";
  createdAt?: string;
}

interface Exam extends AdmitExam {
  status: "active" | "inactive";
}

/* ========================= HELPERS ========================= */

const DEPARTMENT_LABELS: Record<string, string> = {
  noorani: "নূরানী",
  hifz: "হিফজ",
  kitab: "কিতাব",
};

const getDepartmentLabel = (department?: string) =>
  DEPARTMENT_LABELS[String(department || "").toLowerCase()] ||
  department ||
  "—";

const formatDate = (date?: string) => {
  if (!date) return "—";
  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime())
    ? "—"
    : parsed.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
};

const normalizeClass = (value?: string) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/^class[\s-]*/i, "")
    .replace(/^শ্রেণি[\s:-]*/i, "")
    .replace(/\s+/g, " ")
    .trim();

function getClassRoutine(student: Student, exam: Exam) {
  const studentClass = normalizeClass(student.admissionClass);
  if (!studentClass) return [];

  const routine = Array.isArray(exam.routine) ? exam.routine : [];

  return routine
    .filter((item) => normalizeClass(item.admissionClass) === studentClass)
    .sort((a, b) => {
      const dateA = new Date(a.examDate).getTime();
      const dateB = new Date(b.examDate).getTime();
      return (Number.isNaN(dateA) ? 0 : dateA) - (Number.isNaN(dateB) ? 0 : dateB);
    });
}

/* ========================= PAGE ========================= */

export default function AdmitCardsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [selectedExamId, setSelectedExamId] = useState("");
  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [singlePdfId, setSinglePdfId] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);

      const [studentRes, examRes] = await Promise.all([
        fetch("/api/students", { cache: "no-store" }),
        fetch("/api/exams", { cache: "no-store" }),
      ]);

      const [studentData, examData] = await Promise.all([
        studentRes.json(),
        examRes.json(),
      ]);

      if (!studentRes.ok) throw new Error(studentData?.message || "Failed to load students");
      if (!examRes.ok) throw new Error(examData?.message || "Failed to load examinations");

      const studentList: Student[] = Array.isArray(studentData)
        ? studentData
        : studentData?.students || studentData?.data || studentData?.results || [];

      const examList: Exam[] = Array.isArray(examData)
        ? examData
        : examData?.exams || examData?.data || examData?.results || [];

      setStudents(studentList);
      setExams(examList);

      setSelectedExamId((current) => {
        if (current && examList.some((exam) => exam._id === current)) return current;
        return examList.find((exam) => exam.status === "active")?._id || examList[0]?._id || "";
      });
    } catch (error) {
      console.error("ADMIT CARD DATA ERROR:", error);
      setStudents([]);
      setExams([]);
      toast.error(error instanceof Error ? error.message : "Data load failed");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchData();
  }, [fetchData]);

  const selectedExam = useMemo(
    () => exams.find((exam) => exam._id === selectedExamId) || null,
    [exams, selectedExamId],
  );

  const classes = useMemo(
    () =>
      Array.from(
        new Set(
          students
            .map((s) => s.admissionClass)
            .filter((v): v is string => Boolean(v)),
        ),
      ).sort((a, b) =>
        String(a).localeCompare(String(b), undefined, { numeric: true }),
      ),
    [students],
  );

  const departments = useMemo(
    () =>
      Array.from(
        new Set(
          students.map((s) => s.department).filter((v): v is string => Boolean(v)),
        ),
      ),
    [students],
  );

  const eligibleStudents = useMemo(() => {
    if (!selectedExam) return [];
    return students.filter((s) => getClassRoutine(s, selectedExam).length > 0);
  }, [students, selectedExam]);

  const filteredStudents = useMemo(() => {
    const text = search.trim().toLowerCase();
    return students.filter((student) => {
      const matchesSearch =
        !text ||
        [
          student.studentId,
          student.admissionId,
          student.studentNameEn,
          student.studentNameBn,
          student.guardianPhone,
          student.rollNo,
        ].some((v) => String(v || "").toLowerCase().includes(text));

      return (
        matchesSearch &&
        (!classFilter || student.admissionClass === classFilter) &&
        (!departmentFilter || student.department === departmentFilter) &&
        (!statusFilter || student.status === statusFilter)
      );
    });
  }, [students, search, classFilter, departmentFilter, statusFilter]);

  const printableFilteredStudents = useMemo(() => {
    const eligibleIds = new Set(eligibleStudents.map((s) => s._id));
    return filteredStudents.filter((s) => eligibleIds.has(s._id));
  }, [filteredStudents, eligibleStudents]);

  /* ========================= DOWNLOAD HANDLERS ========================= */

  const handleDownloadAllEligible = useCallback(async () => {
    if (!selectedExam) {
      toast.error("প্রথমে একটি examination select করুন");
      return;
    }
    if (!eligibleStudents.length) {
      toast.error("কোনো শিক্ষার্থীর routine পাওয়া যায়নি।");
      return;
    }

    try {
      setPdfLoading(true);
      await downloadBulkAdmitCards(eligibleStudents, selectedExam);
      toast.success(`${eligibleStudents.length}টি Admit Card PDF ডাউনলোড হয়েছে`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "PDF তৈরি ব্যর্থ হয়েছে");
    } finally {
      setPdfLoading(false);
    }
  }, [eligibleStudents, selectedExam]);

  const handleDownloadFiltered = useCallback(async () => {
    if (!selectedExam) {
      toast.error("প্রথমে একটি examination select করুন");
      return;
    }
    if (!printableFilteredStudents.length) {
      toast.error("কোনো শিক্ষার্থীর routine পাওয়া যায়নি।");
      return;
    }

    try {
      setPdfLoading(true);
      await downloadBulkAdmitCards(printableFilteredStudents, selectedExam);
      toast.success(`${printableFilteredStudents.length}টি Admit Card PDF ডাউনলোড হয়েছে`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "PDF তৈরি ব্যর্থ হয়েছে");
    } finally {
      setPdfLoading(false);
    }
  }, [printableFilteredStudents, selectedExam]);

  const handleDownloadSingle = useCallback(
    async (student: Student) => {
      if (!selectedExam) {
        toast.error("প্রথমে একটি examination select করুন");
        return;
      }
      if (!getClassRoutine(student, selectedExam).length) {
        toast.error(
          `${student.admissionClass || "এই"} ক্লাসের জন্য এই পরীক্ষায় routine নেই।`,
        );
        return;
      }

      try {
        setSinglePdfId(student._id);
        await downloadSingleAdmitCard(student, selectedExam);
        toast.success("Admit Card PDF ডাউনলোড হয়েছে");
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "PDF তৈরি ব্যর্থ হয়েছে");
      } finally {
        setSinglePdfId(null);
      }
    },
    [selectedExam],
  );

  const selectClass =
    "rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-primary";

  return (
    <div className="min-h-screen bg-[#F8FAFC] p-4 md:p-6 lg:p-8">
      {/* PAGE HEADER */}
      <div className="mb-6 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <IdCard size={25} />
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-800 md:text-3xl">
              Admit Cards
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              পরীক্ষার জন্য professional Admit Card তৈরি করুন — PDF ডাউনলোড
            </p>
          </div>
        </div>

        <button
          onClick={() => void fetchData()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* EXAM SELECT */}
      <section className="mb-6 rounded-3xl border border-slate-100 bg-white p-5 shadow-sm md:p-6">
        <div className="grid items-end gap-5 lg:grid-cols-[1fr_auto]">
          <div>
            <label className="text-sm font-black text-slate-700">
              Select Examination
            </label>
            <div className="relative mt-2">
              <select
                value={selectedExamId}
                onChange={(e) => setSelectedExamId(e.target.value)}
                className="w-full appearance-none rounded-xl border border-slate-200 bg-white px-4 py-3.5 pr-10 font-semibold outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
              >
                <option value="">Select Examination</option>
                {exams.map((exam) => (
                  <option key={exam._id} value={exam._id}>
                    {exam.examName}
                    {exam.examNameBn ? ` — ${exam.examNameBn}` : ""}
                    {" — "}
                    {exam.session}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                size={18}
              />
            </div>
          </div>

          {selectedExam && (
            <div className="flex flex-wrap gap-2">
              <div className="rounded-xl bg-primary/5 px-4 py-2.5 text-sm font-bold text-primary">
                {selectedExam.examName}
              </div>
              <div className="rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-bold text-slate-700">
                Session {selectedExam.session}
              </div>
              <div className="rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-bold text-slate-700">
                {selectedExam.routine?.length || 0} Routine
              </div>
            </div>
          )}
        </div>

        {selectedExam && (
          <div className="mt-5 grid gap-3 border-t pt-5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl bg-slate-50 p-4">
              <CalendarDays size={18} className="mb-2 text-primary" />
              <p className="text-xs text-slate-500">Exam Period</p>
              <p className="mt-1 font-bold text-slate-800">
                {formatDate(selectedExam.startDate)} - {formatDate(selectedExam.endDate)}
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 p-4">
              <BookOpen size={18} className="mb-2 text-primary" />
              <p className="text-xs text-slate-500">Total Routine</p>
              <p className="mt-1 font-bold text-slate-800">
                {selectedExam.routine?.length || 0}
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 p-4">
              <Users size={18} className="mb-2 text-primary" />
              <p className="text-xs text-slate-500">Students With Routine</p>
              <p className="mt-1 font-bold text-slate-800">
                {eligibleStudents.length}
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 p-4">
              <Printer size={18} className="mb-2 text-primary" />
              <p className="text-xs text-slate-500">Download All</p>
              <button
                disabled={!eligibleStudents.length || pdfLoading}
                onClick={() => void handleDownloadAllEligible()}
                className="mt-1 inline-flex items-center gap-2 text-sm font-black text-primary hover:underline disabled:cursor-not-allowed disabled:opacity-40"
              >
                {pdfLoading ? (
                  <Loader2 size={15} className="animate-spin" />
                ) : (
                  <FileDown size={15} />
                )}
                Download All Eligible
              </button>
            </div>
          </div>
        )}
      </section>

      {/* FILTERS */}
      <section className="mb-6 rounded-3xl border border-slate-100 bg-white p-5 shadow-sm">
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-5">
          <div className="relative lg:col-span-2">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search student name, ID, roll, phone..."
              className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <select value={classFilter} onChange={(e) => setClassFilter(e.target.value)} className={selectClass}>
            <option value="">All Classes</option>
            {classes.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>

          <select value={departmentFilter} onChange={(e) => setDepartmentFilter(e.target.value)} className={selectClass}>
            <option value="">All Departments</option>
            {departments.map((item) => (
              <option key={item} value={item}>{getDepartmentLabel(item)}</option>
            ))}
          </select>

          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={selectClass}>
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </section>

      {/* STUDENT TABLE */}
      <section className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b px-5 py-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-black text-slate-800">Students</h2>
            <p className="mt-1 text-xs text-slate-500">
              {printableFilteredStudents.length} students with routine found
            </p>
          </div>

          <button
            disabled={!selectedExam || !printableFilteredStudents.length || pdfLoading}
            onClick={() => void handleDownloadFiltered()}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 font-bold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {pdfLoading ? (
              <Loader2 size={17} className="animate-spin" />
            ) : (
              <FileDown size={17} />
            )}
            Download All Filtered
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="animate-spin text-primary" size={30} />
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="py-20 text-center">
            <Users className="mx-auto h-12 w-12 text-slate-300" />
            <p className="mt-3 font-bold text-slate-600">No students found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px]">
              <thead className="bg-slate-50">
                <tr>
                  {["Student", "Student ID", "Class", "Department", "Roll", "Action"].map(
                    (heading) => (
                      <th
                        key={heading}
                        className="px-5 py-4 text-left text-xs font-black text-slate-500"
                      >
                        {heading}
                      </th>
                    ),
                  )}
                </tr>
              </thead>

              <tbody>
                {filteredStudents.map((student) => {
                  const routineCount = selectedExam
                    ? getClassRoutine(student, selectedExam).length
                    : 0;

                  return (
                    <tr
                      key={student._id}
                      className="border-t transition hover:bg-slate-50/70"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {student.studentPhoto ? (
                            <img
                              src={student.studentPhoto}
                              alt={student.studentNameEn}
                              className="h-11 w-11 rounded-xl border object-cover"
                            />
                          ) : (
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 font-black text-primary">
                              {student.studentNameEn?.charAt(0) || "S"}
                            </div>
                          )}
                          <div>
                            <p className="font-bold text-slate-800">
                              {student.studentNameEn}
                            </p>
                            {student.studentNameBn && (
                              <p className="text-xs text-slate-500">
                                {student.studentNameBn}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4 font-bold text-primary">
                        {student.studentId}
                      </td>
                      <td className="px-5 py-4 text-sm font-semibold">
                        {student.admissionClass || "—"}
                      </td>
                      <td className="px-5 py-4 text-sm">
                        {getDepartmentLabel(student.department)}
                      </td>
                      <td className="px-5 py-4 text-sm font-bold">
                        {student.rollNo || "—"}
                      </td>

                      <td className="px-5 py-4 text-right">
                        <div className="flex flex-col items-end gap-1">
                          <button
                            disabled={
                              !selectedExam ||
                              routineCount === 0 ||
                              singlePdfId === student._id
                            }
                            onClick={() => void handleDownloadSingle(student)}
                            className="inline-flex items-center gap-2 rounded-xl bg-primary px-3.5 py-2 text-sm font-bold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            {singlePdfId === student._id ? (
                              <Loader2 size={15} className="animate-spin" />
                            ) : (
                              <FileDown size={15} />
                            )}
                            Download
                          </button>

                          {!selectedExam ? (
                            <span className="text-xs text-slate-400">
                              Select an exam
                            </span>
                          ) : routineCount === 0 ? (
                            <span className="text-xs text-red-500">
                              No class routine
                            </span>
                          ) : (
                            <span className="text-xs text-emerald-600">
                              {routineCount} subject(s)
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}