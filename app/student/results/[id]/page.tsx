"use client";

import React, { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Download,
  Printer,
  Loader2,
  User,
} from "lucide-react";
import { toast } from "sonner";

interface SubjectMark {
  subjectName: string;
  fullMarks: number;
  obtainedMarks: number;
  grade?: string;
}

interface ResultData {
  _id: string;
  studentId: string;
  studentNameEn: string;
  studentNameBn: string;
  fatherName: string;
  motherName: string;
  studentPhoto?: string;
  examName: string;
  examYear: string;
  admissionClass: string;
  department?: string;
  section?: string;
  rollNo?: string;
  subjects: SubjectMark[];
  totalMarks: number;
  obtainedTotal: number;
  percentage: number;
  grade: string;
  status: "pass" | "fail";
  publishedAt?: string;
  createdAt?: string;
}

/* =========================================================
   AL HERA COLOR SYSTEM
========================================================= */

const COLORS = {
  green: "#006B3F",
  greenDark: "#005632",
  greenLight: "#EAF6EF",

  lime: "#8BCB3A",
  limeLight: "#F1F9E5",

  red: "#C91F2B",
  redLight: "#FCEBED",

  gold: "#F4C20D",
  goldLight: "#FFF8D9",

  text: "#17251F",
  muted: "#5F6B64",
  border: "#006B3F",
  lightBorder: "#CFE1D7",
  gray: "#F4F7F5",
  white: "#FFFFFF",
};

/* =========================================================
   GPA CALCULATION
========================================================= */

function getGPAFromMarks(
  obtained: number,
  full: number
): {
  gpa: string;
  grade: string;
} {
  const pct = full > 0 ? (obtained / full) * 100 : 0;

  if (pct >= 80) {
    return {
      gpa: "5.00",
      grade: "A+",
    };
  }

  if (pct >= 70) {
    return {
      gpa: "4.00",
      grade: "A",
    };
  }

  if (pct >= 60) {
    return {
      gpa: "3.50",
      grade: "A-",
    };
  }

  if (pct >= 50) {
    return {
      gpa: "3.00",
      grade: "B",
    };
  }

  if (pct >= 40) {
    return {
      gpa: "2.00",
      grade: "C",
    };
  }

  if (pct >= 33) {
    return {
      gpa: "1.00",
      grade: "D",
    };
  }

  return {
    gpa: "0.00",
    grade: "F",
  };
}

function getOverallGPAFromPercentage(
  percentage: number
): string {
  if (percentage >= 80) return "5.00";
  if (percentage >= 70) return "4.00";
  if (percentage >= 60) return "3.50";
  if (percentage >= 50) return "3.00";
  if (percentage >= 40) return "2.00";
  if (percentage >= 33) return "1.00";

  return "0.00";
}

/* =========================================================
   MAIN PAGE
========================================================= */

export default function MarksheetPage() {
  const params = useParams();
  const router = useRouter();

  const [result, setResult] =
    useState<ResultData | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [downloading, setDownloading] =
    useState(false);

  const marksheetRef =
    useRef<HTMLDivElement>(null);

  const id = params?.id as string;

  /* =======================================================
     FETCH RESULT
  ======================================================= */

  useEffect(() => {
    const fetchResult = async () => {
      try {
        setLoading(true);

        const res = await fetch(
          `/api/student/results/${id}`,
          {
            cache: "no-store",
          }
        );

        const data = await res.json();

        if (!res.ok || !data.success) {
          throw new Error(
            data.error ||
              data.message ||
              "Result not found"
          );
        }

        setResult(data.data);
      } catch (error) {
        console.error(
          "Result fetch error:",
          error
        );

        toast.error(
          error instanceof Error
            ? error.message
            : "Failed to load result"
        );

        router.push("/student/results");
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchResult();
    }
  }, [id, router]);

  /* =======================================================
     DOWNLOAD PDF
  ======================================================= */

  const handleDownloadPDF = async () => {
    if (
      !marksheetRef.current ||
      !result
    ) {
      return;
    }

    try {
      setDownloading(true);

      toast.info("PDF generating...");

      const html2pdf =
        (
          await import("html2pdf.js")
        ).default;

      const safeStudentId =
        result.studentId
          ?.replace(/[^a-zA-Z0-9-_]/g, "_") ||
        "student";

      const safeExamName =
        result.examName
          ?.replace(/[^a-zA-Z0-9-_]/g, "_") ||
        "exam";

      const safeExamYear =
        result.examYear
          ?.replace(/[^a-zA-Z0-9-_]/g, "_") ||
        "";

      const fileName =
        `Marksheet_${safeStudentId}_${safeExamName}_${safeExamYear}.pdf`;

      const options = {
        margin: 0,

        filename: fileName,

        image: {
          type: "jpeg" as const,
          quality: 1,
        },

        html2canvas: {
          scale: 3,
          useCORS: true,
          allowTaint: false,
          letterRendering: true,
          backgroundColor: "#ffffff",
          logging: false,
        },

        jsPDF: {
          unit: "mm" as const,
          format: "a4" as const,
          orientation: "portrait" as const,
        },

        pagebreak: {
          mode: [
            "avoid-all",
            "css",
            "legacy",
          ],
        },
      };

      await html2pdf()
        .set(options)
        .from(marksheetRef.current)
        .save();

      toast.success(
        "Marksheet downloaded successfully ✅"
      );
    } catch (error) {
      console.error(
        "PDF generation error:",
        error
      );

      toast.error(
        "PDF download failed"
      );
    } finally {
      setDownloading(false);
    }
  };

  /* =======================================================
     LOADING
  ======================================================= */

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        <div className="flex flex-col items-center gap-3">
          <Loader2
            className="h-10 w-10 animate-spin"
            color={COLORS.green}
          />

          <p className="text-sm font-medium text-slate-500">
            Loading marksheet...
          </p>
        </div>
      </div>
    );
  }

  if (!result) {
    return null;
  }

  /* =======================================================
     OVERALL GPA
  ======================================================= */

  const overallGPA =
    getOverallGPAFromPercentage(
      Number(result.percentage || 0)
    );

  const subjects = Array.isArray(
    result.subjects
  )
    ? result.subjects
    : [];

  /* =======================================================
     MARKSHEET
  ======================================================= */

  return (
    <div className="min-h-screen bg-slate-200 p-4 md:p-6">
      <div className="mx-auto max-w-4xl space-y-4">

        {/* =================================================
            ACTION BUTTONS
        ================================================= */}

        <div className="flex items-center justify-between print:hidden">

          {/* BACK */}

          <button
            type="button"
            onClick={() => router.back()}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            <ArrowLeft size={16} />
            Back
          </button>

          {/* RIGHT ACTIONS */}

          <div className="flex gap-2">

            {/* PRINT */}

            <button
              type="button"
              onClick={() =>
                window.print()
              }
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50"
            >
              <Printer size={16} />
              Print
            </button>

            {/* DOWNLOAD */}

            <button
              type="button"
              onClick={handleDownloadPDF}
              disabled={downloading}
              className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition disabled:cursor-not-allowed disabled:opacity-60"
              style={{
                background: COLORS.green,
              }}
            >
              {downloading ? (
                <>
                  <Loader2
                    size={16}
                    className="animate-spin"
                  />
                  Generating...
                </>
              ) : (
                <>
                  <Download size={16} />
                  Download PDF
                </>
              )}
            </button>
          </div>
        </div>

        {/* =================================================
            A4 MARKSHEET
        ================================================= */}

        <div
          ref={marksheetRef}
          className="marksheet-container mx-auto bg-white"
          style={{
            width: "210mm",
            minHeight: "297mm",
            padding: "8mm",
            fontFamily:
              "'Times New Roman', Times, serif",
            color: COLORS.text,
            boxSizing: "border-box",
            position: "relative",
            overflow: "hidden",
          }}
        >

          {/* =================================================
              CENTER WATERMARK
          ================================================= */}

          <img
            src="/Images/al-hera-logo.png"
            alt=""
            aria-hidden="true"
            className="marksheet-watermark"
            crossOrigin="anonymous"
          />

          {/* =================================================
              MAIN CONTENT
          ================================================= */}

          <div
            style={{
              position: "relative",
              zIndex: 2,
            }}
          >

            {/* =================================================
                OUTER BORDER
            ================================================= */}

            <div
              style={{
                border:
                  `2px solid ${COLORS.green}`,
                padding: "3px",
                minHeight: "100%",
                boxSizing: "border-box",
                position: "relative",
              }}
            >
              <div
                style={{
                  border:
                    `1px solid ${COLORS.red}`,
                  padding: "6mm",
                  minHeight: "100%",
                  boxSizing: "border-box",
                }}
              >

                {/* =================================================
                    HEADER
                ================================================= */}

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent:
                      "space-between",
                    paddingBottom: "4mm",
                    borderBottom:
                      `2px solid ${COLORS.green}`,
                  }}
                >

                  {/* LOGO */}

                  <div
                    style={{
                      width: "72px",
                      height: "72px",
                      flexShrink: 0,
                      display: "flex",
                      alignItems:
                        "center",
                      justifyContent:
                        "center",
                    }}
                  >
                    <img
                      src="/Images/al-hera-logo.png"
                      alt="Al Hera Model Madrasha"
                      crossOrigin="anonymous"
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit:
                          "contain",
                      }}
                    />
                  </div>

                  {/* INSTITUTE INFO */}

                  <div
                    style={{
                      flex: 1,
                      textAlign: "center",
                      padding:
                        "0 10px",
                    }}
                  >
                    <h1
                      style={{
                        fontSize: "22px",
                        fontWeight:
                          "bold",
                        color:
                          COLORS.green,
                        letterSpacing:
                          "0.5px",
                        margin: 0,
                      }}
                    >
                      আল হেরা মডেল মাদ্রাসা
                    </h1>

                    <p
                      style={{
                        fontSize: "13px",
                        fontWeight:
                          "bold",
                        color:
                          COLORS.red,
                        margin:
                          "3px 0 0 0",
                        letterSpacing:
                          "1px",
                      }}
                    >
                      AL HERA MODEL MADRASHA
                    </p>

                    <div
                      style={{
                        width: "80px",
                        height: "3px",
                        background:
                          COLORS.lime,
                        margin:
                          "5px auto 4px",
                        borderRadius:
                          "999px",
                      }}
                    />

                    <p
                      style={{
                        fontSize:
                          "9.5px",
                        color:
                          "#374151",
                        margin:
                          "3px 0 0 0",
                      }}
                    >
                      Arshad Ali Road,
                      Banglabazar,
                      Barishal Sadar,
                      Barishal
                    </p>

                    <p
                      style={{
                        fontSize:
                          "9.5px",
                        color:
                          "#374151",
                        margin:
                          "1px 0 0 0",
                      }}
                    >
                      Phone:
                      +8801715659547
                    </p>

                    <p
                      style={{
                        fontSize: "9px",
                        fontStyle:
                          "italic",
                        color:
                          COLORS.red,
                        margin:
                          "3px 0 0 0",
                      }}
                    >
                      "Education is the
                      Backbone of the Nation"
                    </p>
                  </div>

                  {/* STUDENT PHOTO */}

                  <div
                    style={{
                      width: "68px",
                      height: "82px",
                      border:
                        `2px solid ${COLORS.green}`,
                      overflow:
                        "hidden",
                      flexShrink: 0,
                      background:
                        COLORS.gray,
                    }}
                  >
                    {result.studentPhoto ? (
                      <img
                        src={
                          result.studentPhoto
                        }
                        alt={
                          result.studentNameEn
                        }
                        crossOrigin="anonymous"
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit:
                            "cover",
                        }}
                      />
                    ) : (
                      <div
                        style={{
                          display:
                            "flex",
                          alignItems:
                            "center",
                          justifyContent:
                            "center",
                          height: "100%",
                        }}
                      >
                        <User
                          size={24}
                          color={
                            COLORS.green
                          }
                        />
                      </div>
                    )}
                  </div>
                </div>

                {/* =================================================
                    TITLE
                ================================================= */}

                <div
                  style={{
                    display: "flex",
                    justifyContent:
                      "center",
                    margin:
                      "5mm 0",
                  }}
                >
                  <div
                    style={{
                      background:
                        COLORS.green,
                      color:
                        COLORS.white,
                      padding:
                        "6px 40px",
                      fontSize:
                        "13px",
                      fontWeight:
                        "bold",
                      letterSpacing:
                        "2px",
                      textTransform:
                        "uppercase",
                      clipPath:
                        "polygon(6% 0%, 94% 0%, 100% 50%, 94% 100%, 6% 100%, 0% 50%)",
                    }}
                  >
                    MARK SHEET —{" "}
                    {result.examName}
                  </div>
                </div>

                {/* =================================================
                    STUDENT INFO + GRADE
                ================================================= */}

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns:
                      "1fr 55mm",
                    gap: "5mm",
                    marginBottom:
                      "5mm",
                  }}
                >

                  {/* STUDENT DETAILS */}

                  <div
                    style={{
                      display:
                        "flex",
                      flexDirection:
                        "column",
                      gap: "2.5mm",
                    }}
                  >
                    <InfoLine
                      label="Student Name"
                      value={
                        result.studentNameEn ||
                        "-"
                      }
                    />

                    <InfoLine
                      label="Student Name (Bn)"
                      value={
                        result.studentNameBn ||
                        "-"
                      }
                    />

                    <InfoLine
                      label="Father's Name"
                      value={
                        result.fatherName ||
                        "-"
                      }
                    />

                    <InfoLine
                      label="Mother's Name"
                      value={
                        result.motherName ||
                        "-"
                      }
                    />

                    <InfoLine
                      label="Student ID"
                      value={
                        result.studentId ||
                        "-"
                      }
                    />

                    <InfoLine
                      label="Session"
                      value={
                        result.examYear ||
                        "-"
                      }
                    />

                    <div
                      style={{
                        display:
                          "grid",
                        gridTemplateColumns:
                          "1fr 1fr 1fr",
                        gap: "3mm",
                        marginTop:
                          "1mm",
                      }}
                    >
                      <InfoLine
                        label="Class"
                        value={
                          result.admissionClass ||
                          "-"
                        }
                        compact
                      />

                      <InfoLine
                        label="Roll"
                        value={
                          result.rollNo ||
                          "-"
                        }
                        compact
                      />

                      <InfoLine
                        label="Section"
                        value={
                          result.section ||
                          "-"
                        }
                        compact
                      />
                    </div>
                  </div>

                  {/* GRADE TABLE */}

                  <div>
                    <table
                      style={{
                        width:
                          "100%",
                        borderCollapse:
                          "collapse",
                        fontSize:
                          "9.5px",
                        border:
                          `1.5px solid ${COLORS.green}`,
                      }}
                    >
                      <thead>
                        <tr
                          style={{
                            background:
                              COLORS.green,
                            color:
                              COLORS.white,
                          }}
                        >
                          <th
                            style={{
                              border:
                                `1px solid ${COLORS.green}`,
                              padding:
                                "3px 4px",
                              fontWeight:
                                "bold",
                            }}
                          >
                            Marks Range
                          </th>

                          <th
                            style={{
                              border:
                                `1px solid ${COLORS.green}`,
                              padding:
                                "3px 4px",
                              fontWeight:
                                "bold",
                            }}
                          >
                            GPA
                          </th>

                          <th
                            style={{
                              border:
                                `1px solid ${COLORS.green}`,
                              padding:
                                "3px 4px",
                              fontWeight:
                                "bold",
                            }}
                          >
                            Grade
                          </th>
                        </tr>
                      </thead>

                      <tbody
                        style={{
                          textAlign:
                            "center",
                        }}
                      >
                        <GradeRow
                          range="80-100%"
                          gpa="5.00"
                          grade="A+"
                        />

                        <GradeRow
                          range="70-79%"
                          gpa="4.00"
                          grade="A"
                        />

                        <GradeRow
                          range="60-69%"
                          gpa="3.50"
                          grade="A-"
                        />

                        <GradeRow
                          range="50-59%"
                          gpa="3.00"
                          grade="B"
                        />

                        <GradeRow
                          range="40-49%"
                          gpa="2.00"
                          grade="C"
                        />

                        <GradeRow
                          range="33-39%"
                          gpa="1.00"
                          grade="D"
                        />

                        <GradeRow
                          range="0-32%"
                          gpa="0.00"
                          grade="F"
                        />
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* =================================================
                    SUBJECT TABLE
                ================================================= */}

                <table
                  style={{
                    width: "100%",
                    borderCollapse:
                      "collapse",
                    fontSize:
                      "11px",
                    border:
                      `1.5px solid ${COLORS.green}`,
                  }}
                >
                  <thead>
                    <tr
                      style={{
                        background:
                          COLORS.green,
                        color:
                          COLORS.white,
                      }}
                    >
                      <th
                        style={{
                          border:
                            `1px solid ${COLORS.green}`,
                          padding:
                            "6px 4px",
                          textAlign:
                            "left",
                          width: "10%",
                          fontWeight:
                            "bold",
                        }}
                      >
                        SL
                      </th>

                      <th
                        style={{
                          border:
                            `1px solid ${COLORS.green}`,
                          padding:
                            "6px 8px",
                          textAlign:
                            "left",
                          fontWeight:
                            "bold",
                        }}
                      >
                        Subject Name
                      </th>

                      <th
                        style={{
                          border:
                            `1px solid ${COLORS.green}`,
                          padding:
                            "6px 4px",
                          textAlign:
                            "center",
                          width: "15%",
                          fontWeight:
                            "bold",
                        }}
                      >
                        Total Marks
                      </th>

                      <th
                        style={{
                          border:
                            `1px solid ${COLORS.green}`,
                          padding:
                            "6px 4px",
                          textAlign:
                            "center",
                          width: "15%",
                          fontWeight:
                            "bold",
                        }}
                      >
                        Obtained Marks
                      </th>

                      <th
                        style={{
                          border:
                            `1px solid ${COLORS.green}`,
                          padding:
                            "6px 4px",
                          textAlign:
                            "center",
                          width: "10%",
                          fontWeight:
                            "bold",
                        }}
                      >
                        GPA
                      </th>

                      <th
                        style={{
                          border:
                            `1px solid ${COLORS.green}`,
                          padding:
                            "6px 4px",
                          textAlign:
                            "center",
                          width: "10%",
                          fontWeight:
                            "bold",
                        }}
                      >
                        Grade
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {subjects.length > 0 ? (
                      subjects.map(
                        (
                          subject,
                          index
                        ) => {
                          const {
                            gpa,
                            grade,
                          } =
                            getGPAFromMarks(
                              Number(
                                subject.obtainedMarks
                              ),
                              Number(
                                subject.fullMarks
                              )
                            );

                          return (
                            <tr
                              key={`${subject.subjectName}-${index}`}
                              style={{
                                background:
                                  index %
                                    2 ===
                                  0
                                    ? COLORS.white
                                    : COLORS.greenLight,
                              }}
                            >
                              <td
                                style={{
                                  border:
                                    `1px solid ${COLORS.lightBorder}`,
                                  padding:
                                    "5px 4px",
                                  fontWeight:
                                    "bold",
                                  color:
                                    COLORS.green,
                                }}
                              >
                                {String(
                                  index + 1
                                ).padStart(
                                  2,
                                  "0"
                                )}
                              </td>

                              <td
                                style={{
                                  border:
                                    `1px solid ${COLORS.lightBorder}`,
                                  padding:
                                    "5px 8px",
                                  fontWeight:
                                    500,
                                }}
                              >
                                {
                                  subject.subjectName
                                }
                              </td>

                              <td
                                style={{
                                  border:
                                    `1px solid ${COLORS.lightBorder}`,
                                  padding:
                                    "5px 4px",
                                  textAlign:
                                    "center",
                                }}
                              >
                                {
                                  subject.fullMarks
                                }
                              </td>

                              <td
                                style={{
                                  border:
                                    `1px solid ${COLORS.lightBorder}`,
                                  padding:
                                    "5px 4px",
                                  textAlign:
                                    "center",
                                  fontWeight:
                                    "bold",
                                  color:
                                    COLORS.green,
                                }}
                              >
                                {
                                  subject.obtainedMarks
                                }
                              </td>

                              <td
                                style={{
                                  border:
                                    `1px solid ${COLORS.lightBorder}`,
                                  padding:
                                    "5px 4px",
                                  textAlign:
                                    "center",
                                }}
                              >
                                {gpa}
                              </td>

                              <td
                                style={{
                                  border:
                                    `1px solid ${COLORS.lightBorder}`,
                                  padding:
                                    "5px 4px",
                                  textAlign:
                                    "center",
                                  fontWeight:
                                    "bold",
                                  color:
                                    grade ===
                                    "F"
                                      ? COLORS.red
                                      : COLORS.green,
                                }}
                              >
                                {grade}
                              </td>
                            </tr>
                          );
                        }
                      )
                    ) : (
                      <tr>
                        <td
                          colSpan={6}
                          style={{
                            border:
                              `1px solid ${COLORS.lightBorder}`,
                            padding:
                              "12px",
                            textAlign:
                              "center",
                            color:
                              COLORS.muted,
                          }}
                        >
                          No subject marks
                          available
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>

                {/* =================================================
                    SUMMARY TITLE
                ================================================= */}

                <div
                  style={{
                    display: "flex",
                    justifyContent:
                      "center",
                    marginTop:
                      "8mm",
                  }}
                >
                  <div
                    style={{
                      background:
                        COLORS.red,
                      color:
                        COLORS.white,
                      padding:
                        "5px 40px",
                      fontSize:
                        "12px",
                      fontWeight:
                        "bold",
                      letterSpacing:
                        "2px",
                      textTransform:
                        "uppercase",
                      borderRadius:
                        "999px",
                      borderBottom:
                        `3px solid ${COLORS.gold}`,
                    }}
                  >
                    Summary
                  </div>
                </div>

                {/* =================================================
                    SUMMARY TABLE
                ================================================= */}

                <div
                  style={{
                    display:
                      "flex",
                    justifyContent:
                      "center",
                    marginTop:
                      "4mm",
                  }}
                >
                  <table
                    style={{
                      width: "70%",
                      borderCollapse:
                        "collapse",
                      fontSize:
                        "11px",
                      border:
                        `1.5px solid ${COLORS.green}`,
                    }}
                  >
                    <tbody>
                      <SummaryLine
                        label="Status"
                        value={
                          result.status ===
                          "pass"
                            ? "PASSED"
                            : "FAILED"
                        }
                        valueColor={
                          result.status ===
                          "pass"
                            ? COLORS.green
                            : COLORS.red
                        }
                      />

                      <SummaryLine
                        label="Total Marks"
                        value={String(
                          result.totalMarks ??
                            0
                        )}
                      />

                      <SummaryLine
                        label="Obtained Marks"
                        value={String(
                          result.obtainedTotal ??
                            0
                        )}
                      />

                      <SummaryLine
                        label="GPA"
                        value={
                          overallGPA
                        }
                      />

                      <SummaryLine
                        label="Grade"
                        value={
                          result.grade ||
                          "-"
                        }
                      />

                      <SummaryLine
                        label="Percentage"
                        value={`${Number(
                          result.percentage ||
                            0
                        ).toFixed(
                          2
                        )}%`}
                      />
                    </tbody>
                  </table>
                </div>

                {/* =================================================
                    SIGNATURES
                ================================================= */}

                <div
                  style={{
                    display: "flex",
                    justifyContent:
                      "space-between",
                    alignItems:
                      "flex-end",
                    marginTop:
                      "15mm",
                    padding:
                      "0 8mm",
                  }}
                >

                  {/* CLASS TEACHER */}

                  <div
                    style={{
                      textAlign:
                        "center",
                    }}
                  >
                    <div
                      style={{
                        width: "140px",
                        borderBottom:
                          `1px solid ${COLORS.green}`,
                        marginBottom:
                          "3px",
                        height:
                          "25px",
                      }}
                    />

                    <p
                      style={{
                        fontSize:
                          "10px",
                        fontWeight:
                          "bold",
                        color:
                          COLORS.green,
                        margin: 0,
                      }}
                    >
                      Class Teacher's
                      Signature
                    </p>
                  </div>

                  {/* PRINCIPAL */}

                  <div
                    style={{
                      textAlign:
                        "center",
                    }}
                  >
                    <div
                      style={{
                        width: "140px",
                        borderBottom:
                          `1px solid ${COLORS.green}`,
                        marginBottom:
                          "3px",
                        height:
                          "25px",
                      }}
                    />

                    <p
                      style={{
                        fontSize:
                          "10px",
                        fontWeight:
                          "bold",
                        color:
                          COLORS.green,
                        margin: 0,
                      }}
                    >
                      Principal's
                      Signature
                    </p>
                  </div>
                </div>

                {/* =================================================
                    FOOTER
                ================================================= */}

                <div
                  style={{
                    marginTop:
                      "6mm",
                    textAlign:
                      "center",
                    borderTop:
                      `2px solid ${COLORS.lime}`,
                    paddingTop:
                      "2mm",
                  }}
                >
                  <p
                    style={{
                      fontSize:
                        "8px",
                      color:
                        COLORS.muted,
                      margin: 0,
                    }}
                  >
                    This is a
                    computer-generated
                    marksheet ·
                    Published:{" "}
                    {new Date(
                      result.publishedAt ||
                        result.createdAt ||
                        Date.now()
                    ).toLocaleDateString(
                      "en-GB",
                      {
                        day: "2-digit",
                        month:
                          "long",
                        year:
                          "numeric",
                      }
                    )}
                  </p>
                </div>

              </div>
            </div>
          </div>
        </div>
      </div>

      {/* =====================================================
          PRINT STYLES
      ===================================================== */}

      <style jsx global>{`
        .marksheet-watermark {
          position: absolute;
          width: 145mm;
          height: 145mm;
          object-fit: contain;
          left: 50%;
          top: 50%;
          transform: translate(-50%, -50%);
          opacity: 0.055;
          z-index: 1;
          pointer-events: none;
          user-select: none;
        }

        @media print {
          html,
          body {
            background: white !important;
            margin: 0 !important;
            padding: 0 !important;
          }

          body {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          .print\\:hidden {
            display: none !important;
          }

          .marksheet-container {
            box-shadow: none !important;
            margin: 0 !important;
            width: 210mm !important;
            min-height: 297mm !important;
          }

          .marksheet-watermark {
            opacity: 0.055 !important;
            display: block !important;
          }

          @page {
            size: A4 portrait;
            margin: 0;
          }
        }
      `}</style>
    </div>
  );
}

/* =========================================================
   INFO LINE
========================================================= */

function InfoLine({
  label,
  value,
  compact,
}: {
  label: string;
  value: string;
  compact?: boolean;
}) {
  return (
    <div
      style={{
        display: "flex",
        alignItems:
          "baseline",
        gap: "6px",
        fontSize: compact
          ? "11px"
          : "12px",
      }}
    >
      <span
        style={{
          fontWeight:
            "bold",
          color:
            COLORS.green,
          minWidth:
            compact
              ? "45px"
              : "115px",
          display:
            "inline-block",
        }}
      >
        {label} :
      </span>

      <span
        style={{
          color:
            COLORS.text,
          fontWeight:
            600,
          flex: 1,
        }}
      >
        {value}
      </span>
    </div>
  );
}

/* =========================================================
   GRADE ROW
========================================================= */

function GradeRow({
  range,
  gpa,
  grade,
}: {
  range: string;
  gpa: string;
  grade: string;
}) {
  return (
    <tr>
      <td
        style={{
          border:
            `1px solid ${COLORS.lightBorder}`,
          padding:
            "2px 4px",
          fontWeight: 500,
        }}
      >
        {range}
      </td>

      <td
        style={{
          border:
            `1px solid ${COLORS.lightBorder}`,
          padding:
            "2px 4px",
          fontWeight:
            "bold",
          color:
            COLORS.green,
        }}
      >
        {gpa}
      </td>

      <td
        style={{
          border:
            `1px solid ${COLORS.lightBorder}`,
          padding:
            "2px 4px",
          fontWeight:
            "bold",
          color:
            grade === "F"
              ? COLORS.red
              : COLORS.green,
        }}
      >
        {grade}
      </td>
    </tr>
  );
}

/* =========================================================
   SUMMARY LINE
========================================================= */

function SummaryLine({
  label,
  value,
  valueColor = COLORS.text,
}: {
  label: string;
  value: string;
  valueColor?: string;
}) {
  return (
    <tr>
      <td
        style={{
          border:
            `1px solid ${COLORS.lightBorder}`,
          background:
            COLORS.greenLight,
          padding:
            "5px 12px",
          fontWeight:
            "bold",
          color:
            COLORS.green,
          width: "50%",
        }}
      >
        {label}
      </td>

      <td
        style={{
          border:
            `1px solid ${COLORS.lightBorder}`,
          padding:
            "5px 12px",
          textAlign:
            "center",
          fontWeight:
            "bold",
          color:
            valueColor,
        }}
      >
        {value}
      </td>
    </tr>
  );
}